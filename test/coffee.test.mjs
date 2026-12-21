import assert from "node:assert/strict";
import { test } from "node:test";
import { loadCard } from "./load.mjs";

const { SmartApplianceCard, SmartApplianceMiniCard, hcCoffeeDays, hcCoffeePace, hcDayStart } = loadCard("smart-appliance-card.js", [
  "SmartApplianceCard",
  "SmartApplianceMiniCard",
  "hcCoffeeDays",
  "hcCoffeePace",
  "hcDayStart",
]);

const st = (state, attributes = {}) => ({ state, attributes });
const plain = (v) => JSON.parse(JSON.stringify(v));
const H = 3600000;
const settle = () => new Promise((r) => setTimeout(r));

// A Home Connect coffee machine, ready, with the rows given (entity_id, state, attributes, registry extras).
function machine(rows, history = {}) {
  const base = [
    ["select.coffee_selected_program", "consumer_products_coffee_maker_program_beverage_espresso",
      { options: ["consumer_products_coffee_maker_program_beverage_espresso"] }, { translation_key: "selected_program" }],
    ["sensor.coffee_operation_state", "ready", { options: ["inactive", "ready", "run", "finished"] }, { translation_key: "operation_state" }],
  ];
  const states = {};
  const entities = {};
  const calls = [];
  const ws = [];
  for (const [id, state, attributes = {}, extra = {}] of [...base, ...rows]) {
    states[id] = st(state, attributes);
    entities[id] = { entity_id: id, device_id: "a1", platform: "home_connect", ...extra };
  }
  return {
    language: "en",
    locale: { language: "en" },
    config: { time_zone: "Europe/Paris" },
    states,
    entities,
    devices: { a1: { name: "Coffee <machine>", manufacturer: "Siemens" } },
    callService: (domain, service, data) => {
      calls.push([domain, service, data]);
      return Promise.resolve();
    },
    callWS: (msg) => {
      ws.push(msg);
      return Promise.resolve(history);
    },
    calls,
    history,
    ws,
  };
}

async function render(hass, config = {}, Card = SmartApplianceCard) {
  const card = new Card();
  card.setConfig(config);
  card.hass = hass;
  await settle();
  return { card, html: card.shadowRoot.innerHTML };
}

// Counter readings: `perDay` cups each day of the last six days, `today` cups this morning (the last value is now).
function counterRows(perDay, today, tz = "Europe/Paris") {
  const now = Date.now();
  const rows = [];
  let v = 1000;
  for (let k = 7; k >= 1; k--) {
    const start = hcDayStart(now, tz, -k);
    rows.push({ s: String(v), lu: (start + 6 * H) / 1000 });
    v += perDay;
    rows.push({ s: String(v), lu: (start + 18 * H) / 1000 });
  }
  return { rows, now: v + today };
}

test("hcCoffeeDays: daily rises in the time zone, a reset counted from zero, null before the first reading", () => {
  const tz = "Europe/Paris";
  const now = Date.parse("2026-10-24T08:00:00Z");
  const day = (k, h) => (hcDayStart(now, tz, -k) + h * H) / 1000;
  const rows = [
    { s: "100", lu: day(3, 8) },
    { s: "104", lu: day(3, 20) },
    { s: "3", lu: day(2, 9) }, // the counter was reset
    { s: "6", lu: day(1, 0.5) }, // just after Paris midnight (still the previous day in UTC)
  ];
  assert.deepEqual(plain(hcCoffeeDays(rows, 8, now, tz, 5)), [null, 4, 3, 3, 2]);
  assert.deepEqual(plain(hcCoffeeDays([], 8, now, tz, 3)), [null, null, 0]);
  assert.equal(hcCoffeePace([null, 4, 3, 5, 1]), 4, "today left out");
  assert.equal(hcCoffeePace([null, 0, 9]), null);
});

test("coffee machine: cups, beans and water of the day, estimated from the cups without counters", async () => {
  const { rows, now } = counterRows(4, 3);
  const hass = machine([["sensor.coffee_counter", String(now), { state_class: "total_increasing" }, { translation_key: "coffee_counter" }]],
    { "sensor.coffee_counter": rows });
  const { html } = await render(hass);
  assert.equal(hass.ws[0].type, "history/history_during_period");
  assert.deepEqual([...hass.ws[0].entity_ids], ["sensor.coffee_counter"]);
  assert.match(html, /<span class="cf-l">Cups today<\/span><span class="cf-v">3<\/span><span class="cf-s">3 long<\/span><\/div>/);
  assert.match(html, /≈ 21 g<\/span><span class="cf-s">estimated/, "7 g a cup");
  assert.match(html, /≈ 0\.[45] L<\/span><span class="cf-s">estimated/, "0.15 L a cup");
  assert.match(html, /Cups · 7 days.*27 cups · 189 g beans/s, "six days of 4 and today's 3, 7 g a cup");
  assert.equal((html.match(/class="cf-day/g) || []).length, 7);
  assert.match(html, /class="cf-day now"/);
  const own = await render(machine([["sensor.coffee_counter", String(now), {}, { translation_key: "coffee_counter" }]],
    { "sensor.coffee_counter": rows }), { bean_dose: 10, water_dose: 0.2 });
  assert.match(own.html, /≈ 30 g/);
  assert.match(own.html, /≈ 0\.6 L/);
});

test("coffee machine: the machine's own bean and water counters win over the estimate", async () => {
  const { rows, now } = counterRows(4, 3);
  const beans = rows.map((r, i) => ({ ...r, s: String(i * 30) }));
  const hass = machine([
    ["sensor.coffee_counter", String(now), {}, { translation_key: "coffee_counter" }],
    ["sensor.coffee_beans_used", String(14 * 30 - 30 + 21), { unit_of_measurement: "g" }, { translation_key: "beans_consumed" }],
  ], { "sensor.coffee_counter": rows, "sensor.coffee_beans_used": beans });
  hass.entities["sensor.coffee_beans_used"].translation_key = undefined;
  const { html } = await render(hass, { entities: { beans_used: "sensor.coffee_beans_used" } });
  assert.match(html, /<span class="cf-v">21 g<\/span><span class="cf-s">today/);
});

test("coffee machine: a gauge per container that exists, low or nearly full marked", async () => {
  const { html } = await render(machine([
    ["sensor.coffee_bean_level", "15", { unit_of_measurement: "%" }, { translation_key: "bean_container_level" }],
    ["sensor.coffee_grounds_level", "85", { unit_of_measurement: "%" }, { translation_key: "grounds_container_level" }],
  ]));
  assert.match(html, /cf-g warn.*Bean hopper.*15 %.*refill/s);
  assert.match(html, /cf-g alert.*Grounds.*85 %.*empty soon/s);
  assert.doesNotMatch(html, /Water tank/, "no water level entity");
  const cap = await render(machine([
    ["sensor.coffee_bean_level", "35", {}, { translation_key: "bean_container_level" }],
    ["sensor.coffee_water_tank_level", "60", {}, { translation_key: "water_tank_level" }],
  ]), { hopper_capacity: 520, bean_dose: 13, tank_capacity: 1.8 });
  assert.match(cap.html, /cf-g beans.*35 %.*≈ 14 cups/s);
  assert.match(cap.html, /cf-g water.*60 %.*1\.1 L/s);
  assert.doesNotMatch(html, /Cups · 7 days/, "no cup counter");
});

test("coffee machine: descaling in cups and days at the user's pace, last date in Home Assistant's zone, due", async () => {
  const { rows, now } = counterRows(4, 3);
  const descale = (left) => [
    ["sensor.coffee_counter", String(now), {}, { translation_key: "coffee_counter" }],
    ["sensor.coffee_cups_until_descaling", String(left), {}, { translation_key: "cups_until_descaling" }],
    ["sensor.coffee_last_descaling", "2026-09-30T22:30:00+00:00", { device_class: "timestamp" }, { translation_key: "last_descaling" }],
  ];
  const { html } = await render(machine(descale(120), { "sensor.coffee_counter": rows }), { descale_every: 400 });
  assert.match(html, /Descaling/);
  assert.match(html, /In 120 cups/);
  assert.match(html, /≈ 30 days/, "4 cups a day");
  assert.match(html, /Last on Oct 1 · every 400 cups/, "00:30 in Paris");
  assert.match(html, /cf-track big"><span style="width:70%/);
  const due = await render(machine(descale(0), { "sensor.coffee_counter": rows }));
  assert.match(due.html, /cf-box alert.*Descale now/s);
  assert.doesNotMatch(due.html, /≈ \d+ days/);
});

test("coffee machine: descale and grounds buttons pressed, only when they exist", async () => {
  const hass = machine([
    ["button.coffee_start_descaling", "unknown", {}, { translation_key: "start_descaling" }],
    ["button.coffee_grounds_emptied", "unknown", {}, { translation_key: "grounds_emptied" }],
  ]);
  const { card, html } = await render(hass);
  assert.match(html, /data-cmd-press="button.coffee_start_descaling".*Start descaling/s);
  assert.match(html, /data-cmd-press="button.coffee_grounds_emptied".*Grounds emptied/s);
  card._ownCommand("button.coffee_grounds_emptied", true);
  await settle();
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.coffee_grounds_emptied" }]);
  assert.doesNotMatch((await render(machine([]))).html, /class="section cf"/, "nothing to show");
});

test("coffee machine: entities overridden in YAML, names escaped, French, absent on other appliances", async () => {
  const hass = machine([]);
  hass.states["sensor.my_cups"] = st("42");
  hass.states["sensor.my_water"] = st("8", { unit_of_measurement: "%" });
  hass.language = "fr";
  hass.locale = { language: "fr" };
  const { html } = await render(hass, { entities: { cups: "sensor.my_cups", water_level: "sensor.my_water" } });
  assert.match(html, /Tasses aujourd/);
  assert.match(html, /Réservoir d(&#39;|')eau.*à remplir/s);
  assert.doesNotMatch(html, /<machine>/);
  const washer = machine([]);
  washer.states["select.coffee_selected_program"] = st("laundry_care_washer_program_cotton", { options: ["laundry_care_washer_program_cotton"] });
  washer.states["sensor.coffee_level"] = st("10");
  const other = await render(washer, { entities: { water_level: "sensor.coffee_level" } });
  assert.doesNotMatch(other.html, /class="section cf"/);
});

test("coffee machine: entities of other integrations found by their names (De'Longhi, Melitta, Jura…)", async () => {
  const { html } = await render(machine([
    ["sensor.primadonna_total_coffees", "812"],
    ["sensor.primadonna_beans_level", "50", { unit_of_measurement: "%" }],
    ["sensor.primadonna_grounds_level", "30", { unit_of_measurement: "%" }],
    ["sensor.primadonna_cups_until_descaling", "120"],
    ["button.primadonna_start_descaling", "unknown"],
  ]));
  assert.match(html, /data-entity="sensor.primadonna_total_coffees"/);
  assert.match(html, /cf-g beans.*50 %/s);
  assert.match(html, /cf-g idle.*30 %/s);
  assert.match(html, /In 120 cups/);
  assert.match(html, /data-cmd-press="button.primadonna_start_descaling"/);
});

test("coffee machine header: state and today's cups under the title, the pill amber when descaling nears", async () => {
  const { rows, now } = counterRows(4, 3);
  const descale = (left) => machine([
    ["sensor.coffee_counter", String(now), {}, { translation_key: "coffee_counter" }],
    ["sensor.coffee_cups_until_descaling", String(left), {}, { translation_key: "cups_until_descaling" }],
  ], { "sensor.coffee_counter": rows });
  const soon = (await render(descale(38))).html;
  assert.match(soon, /<div class="sub" title="Ready · 3 cups today">/);
  assert.match(soon, /<span class="st warn" title="Descale soon">/);
  const far = (await render(descale(150))).html;
  assert.match(far, /<span class="st" title="Ready">/, "150 cups at 4 a day: over a month");
  assert.match((await render(descale(0))).html, /<span class="st alert" title="Descale now">/);
  const mini = await render(descale(38), {}, SmartApplianceMiniCard);
  assert.match(mini.html, /<span class="st warn" title="Descale soon">.*Ready · 3 cups today/s, "the mini card too");
});

test("coffee machine: hopper, tank and descaling interval have defaults, the YAML wins", async () => {
  const rows = [
    ["sensor.coffee_bean_level", "35", {}, { translation_key: "bean_container_level" }],
    ["sensor.coffee_water_tank_level", "60", {}, { translation_key: "water_tank_level" }],
    ["sensor.coffee_cups_until_descaling", "38", {}, { translation_key: "cups_until_descaling" }],
  ];
  const def = (await render(machine(rows))).html;
  assert.match(def, /35 %.*≈ 12 cups/s, "35 % of 250 g at 7 g a cup");
  assert.match(def, /60 %.*1\.1 L/s, "60 % of 1.8 L");
  assert.match(def, /every 200 cups/);
  assert.match(def, /cf-track big"><span style="width:81%/);
  const own = (await render(machine(rows), { hopper_capacity: 500, tank_capacity: 1, descale_every: 100 })).html;
  assert.match(own, /≈ 25 cups/);
  assert.match(own, /0\.6 L/);
  assert.match(own, /every 100 cups/);
});

test("coffee machine: today's drinks by kind from the beverage counters, nothing without them", async () => {
  const { rows, now } = counterRows(4, 4);
  const day = Date.now() - 2 * 3600000;
  const at = (v) => [{ s: String(v), lu: (day - 86400000) / 1000 }];
  const hass = machine([
    ["sensor.coffee_counter", String(now), {}, { translation_key: "total_cups" }],
    ["sensor.coffee_ristretto_espresso_counter", "102", {}, { translation_key: "ristretto_espresso_counter" }],
    ["sensor.coffee_lungo_counter", "52", { state_class: "total_increasing" }],
    ["sensor.coffee_hot_milk_counter", "9", {}, { translation_key: "hot_milk_counter" }],
    ["sensor.coffee_cleaning_counter", "4", {}, { translation_key: "cleaning_counter" }],
  ], {
    "sensor.coffee_counter": rows,
    "sensor.coffee_ristretto_espresso_counter": at(100),
    "sensor.coffee_lungo_counter": at(50),
    "sensor.coffee_hot_milk_counter": at(9),
    "sensor.coffee_cleaning_counter": at(3),
  });
  const { html } = await render(hass);
  assert.match(html, /<span class="cf-v">4<\/span><span class="cf-s">2 espresso · 2 long<\/span>/);
  assert.doesNotMatch(html, /milk/, "no milk today");
  assert.ok(!hass.ws.at(-1).entity_ids.includes("sensor.coffee_cleaning_counter"), "a cleaning counter is no drink");
});

test("Home Connect sums drinks but estimates beans only for freshly ground coffee", async () => {
  const sensors = [], history = {};
  function add(key, daily, today) {
    const id = "sensor.automat_" + sensors.length;
    const { rows, now } = counterRows(daily, today);
    sensors.push([id, String(now), {}, { translation_key: key + "_counter" }]);
    history[id] = rows;
  }
  add("coffee", 1, 0);
  add("coffee_and_milk", 2, 3);
  add("ristretto_espresso", 1, 1);
  add("hot_water", 500, 300);
  const first = await render(machine(sensors, history));
  assert.match(first.html, /4 cups today/i);
  assert.match(first.html, /3 latte · 1 espresso/);
  assert.match(first.html, /28 cups · 196 g beans/);

  add("powder_coffee", 1, 1);
  add("hot_milk", 0, 1);
  add("frothy_milk", 0, 1);
  const second = await render(machine(sensors, history));
  assert.match(second.html, /7 cups today/i);
  assert.match(second.html, /≈ 28 g/);
  assert.match(second.html, /37 cups · 196 g beans/);
});

function homeConnectDrinks({ plain = true, offline = false } = {}) {
  const sensors = [], history = {};
  function drink(id, translation_key, daily, today, unavailable = false) {
    const { rows, now } = counterRows(daily, today);
    sensors.push([id, unavailable ? "unavailable" : String(now), {}, { translation_key }]);
    if (unavailable) rows.push({ s: String(now), lu: Date.now() / 1000 });
    history[id] = rows;
  }
  if (plain) drink("sensor.kaffees", "coffee_counter", 0, 0);
  drink("sensor.milch", "coffee_and_milk_counter", 3, 3, offline);
  drink("sensor.espresso", "ristretto_espresso_counter", 1, 1);
  drink("sensor.wasser", "hot_water_counter", 500, 300);
  return machine(sensors, history);
}

test("a latte alone refreshes the full and mini cards", async () => {
  for (const Card of [SmartApplianceCard, SmartApplianceMiniCard]) {
    const hass = homeConnectDrinks();
    const { card, html } = await render(hass, {}, Card);
    assert.match(html, /4 cups today/);
    const latte = st(String(Number(hass.states["sensor.milch"].state) + 1));
    card.hass = { ...hass, states: { ...hass.states, "sensor.milch": latte } };
    await settle();
    assert.match(card.shadowRoot.innerHTML, /5 cups today/);
    assert.equal(hass.ws.length, 2);
    if (Card === SmartApplianceCard) {
      assert.match(card.shadowRoot.innerHTML, /29 cups · 203 g beans/);
      assert.match(card.shadowRoot.innerHTML, /4 latte · 1 espresso/);
    }
  }
});

test("Home Connect totals work without plain coffee and never link to just one drink", async () => {
  for (const plain of [false, true]) {
    const hass = homeConnectDrinks({ plain });
    const { html } = await render(hass);
    assert.match(html, /4 cups today/);
    assert.match(html, /28 cups · 196 g beans/);
    assert.match(html, /<div class="cf-tile"><span class="cf-l">Cups today/);
    assert.ok(!hass.ws[0].entity_ids.includes("sensor.wasser"));
  }
});

test("unavailable drinks still contribute recorded readings and mark totals as partial", async () => {
  const hass = homeConnectDrinks({ offline: true });
  const { html } = await render(hass);
  assert.ok(hass.ws[0].entity_ids.includes("sensor.milch"));
  assert.match(html, /≥ 4 cups today/);
  assert.match(html, /≥ 28 cups · 196 g beans/);
  assert.match(html, /3 latte · 1 espresso/);
});

test("a separate YAML total remains clickable and is not added to Home Connect drinks", async () => {
  const hass = homeConnectDrinks();
  const total = counterRows(6, 8);
  hass.states["sensor.total"] = st(String(total.now));
  hass.history["sensor.total"] = total.rows;
  const { html } = await render(hass, { entities: { cups: "sensor.total" } });
  assert.match(html, /8 cups today/);
  assert.ok(!hass.ws[0].entity_ids.includes("sensor.wasser"));
  assert.match(html, /data-entity="sensor.total"><span class="cf-l">Cups today/);
});
