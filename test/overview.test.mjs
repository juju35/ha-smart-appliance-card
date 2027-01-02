// The overview in a real page: which devices and in which order, its header, its buttons, the unfolded card, no redraw
// for nothing, a single device, and the editor. Needs Chromium (`npx playwright install chromium`).
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { source } from "./source.mjs";

let browser = null;
try {
  const { chromium } = await import("playwright");
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
} catch {}
after(() => browser?.close());

const TAG = "smart-appliance-overview-card";
const state = (id, value, name, attributes = {}, min = 60) => {
  const at = new Date(Date.now() - min * 60000).toISOString();
  return [id, { entity_id: id, state: value, attributes: { friendly_name: name, ...attributes }, last_changed: at, last_updated: at }];
};
const PROGRAMS = { options: ["dishcare_dishwasher_program_eco_50"] };
const STATES = [
  state("sensor.dish_state", "run", "Dishwasher State"),
  state("sensor.dish_progress", "40", "Dishwasher Progress", { unit_of_measurement: "%" }),
  state("sensor.dish_end", new Date(Date.now() + 48 * 60000).toISOString(), "Dishwasher End", { device_class: "timestamp" }),
  state("select.dish_program", "dishcare_dishwasher_program_eco_50", "Dishwasher Program", PROGRAMS),
  state("button.dish_pause", "unknown", "Dishwasher Pause"),
  state("sensor.wash_state", "ready", "Washer State"),
  state("select.wash_program", "laundry_care_washer_program_cotton", "Washer Program", { options: ["laundry_care_washer_program_cotton"] }),
  state("select.wash_active", "unknown", "Washer Active program", { options: ["laundry_care_washer_program_cotton"] }),
  state("sensor.oven_state", "inactive", "Oven State"),
  state("select.oven_program", "cooking_oven_program_heating_mode_hot_air", "Oven Program", { options: ["cooking_oven_program_heating_mode_hot_air"] }),
  state("switch.oven_power", "off", "Oven Power"),
];
const ENTITIES = {
  "sensor.dish_state": ["living", "dish", "operation_state"], "sensor.dish_progress": ["living", "dish", "program_progress"], "sensor.dish_end": ["living", "dish", "program_finish_time"],
  "select.dish_program": ["living", "dish", "selected_program"], "button.dish_pause": ["living", "dish", "pause_program"],
  "sensor.wash_state": ["hall", "wash", "operation_state"], "select.wash_program": ["hall", "wash", "selected_program"], "select.wash_active": ["hall", "wash", "active_program"],
  "sensor.oven_state": ["hall", "oven", "operation_state"], "select.oven_program": ["hall", "oven", "selected_program"], "switch.oven_power": ["hall", "oven", "power"],
};
const home = () => ({
  states: Object.fromEntries(STATES),
  entities: Object.fromEntries(Object.entries(ENTITIES).map(([id, [area, device, key]]) => [id, { entity_id: id, area_id: area, device_id: device ?? id, platform: "home_connect", translation_key: key ?? null }])),
  devices: { dish: { id: "dish", name: "Dishwasher" }, wash: { id: "wash", name: "Washer" }, oven: { id: "oven", name: "Oven" } },
  areas: { living: { area_id: "living", name: "Living room" }, hall: { area_id: "hall", name: "Hall" } },
  language: "en",
  locale: { language: "en" },
  themes: { darkMode: false },
  config: { unit_system: { temperature: "°C" } },
});

const live = (name, tag, config, run) =>
  test(name, { skip: !browser && "no Chromium" }, async () => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1600 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent('<div id="root" style="width: 440px"></div>');
    await page.evaluate(() => customElements.define("ha-card", class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = "<style>:host { display: block }</style><slot></slot>";
      }
    }));
    await page.addScriptTag({ content: source });
    await page.evaluate(([t, c, hass]) => {
      Object.assign(window, { calls: [], sent: [] });
      Object.assign(hass, { callService: async (...a) => void window.calls.push(a), callWS: async () => ({}), callApi: async () => [] });
      const el = document.createElement(t);
      window.el = el;
      el.addEventListener("config-changed", (ev) => window.sent.push(ev.detail.config));
      el.setConfig({ type: `custom:${t}`, ...c });
      document.querySelector("#root").append(el);
      el.hass = hass;
    }, [tag, config, home()]);
    try {
      await run(page);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
const ids = (page) => page.evaluate(() => window.el._items.map((x) => x.id));
const calls = (page) => page.evaluate(() => window.calls.splice(0));

live("the devices found, what is active first, an illustrated header unless told otherwise", TAG, {}, async (page) => {
  assert.deepEqual(await ids(page), ["sensor.dish_state", "sensor.wash_state", "sensor.oven_state"]);
  assert.equal(await page.locator(".banner").count(), 1);
  assert.equal(await page.locator(".tile").count(), 3);
  assert.equal(await page.locator(".pill").first().innerText(), "1 running");
});

live("the order of the list, names of their own, hidden and unknown ones left out", TAG, { illustration: false, entities: [{ entity: "sensor.oven_state", name: "Mine <b>", picture: "oven" }, "sensor.nowhere", { entity: "sensor.wash_state", hidden: true }, "sensor.dish_state"] }, async (page) => {
  assert.deepEqual(await ids(page), ["sensor.oven_state", "sensor.dish_state"]);
  assert.equal(await page.locator(".banner").count(), 0);
  assert.equal(await page.locator(".txt b").first().innerText(), "Mine <b>");
});

live("its buttons act without unfolding anything", TAG, { illustration: false }, async (page) => {
  const button = (id, act) => page.locator(`.tile[data-id="${id}"] [data-act="${act}"]`);
  await button("sensor.dish_state", "pause").click();
  assert.deepEqual((await calls(page)).map((c) => c.slice(0, 3)), [["button", "press", { entity_id: "button.dish_pause" }]]);
  await button("sensor.oven_state", "power").click();
  assert.deepEqual((await calls(page)).map((c) => c.slice(0, 3)), [["switch", "turn_on", { entity_id: "switch.oven_power" }]]);
  // Starting takes two taps.
  await button("sensor.wash_state", "start").dblclick();
  assert.deepEqual(await calls(page), []);
  // The second click of a double click is not a second tap.
  await page.waitForTimeout(450);
  await button("sensor.wash_state", "start").click();
  assert.deepEqual((await calls(page)).map((c) => c.slice(0, 3)), [["select", "select_option", { entity_id: "select.wash_active", option: "laundry_care_washer_program_cotton" }]]);
  assert.match(await page.locator('.tile[data-id="sensor.dish_state"]').innerText(), /48 min left/);
  assert.equal(await page.locator(".ovpanel").count(), 0);
});

live("a tap unfolds the full card, kept through the updates; the cross, Escape or a click elsewhere folds it back", TAG, {}, async (page) => {
  const hit = page.locator(".tile .hit").nth(1);
  await hit.click();
  const kept = await page.evaluate(() => {
    const card = window.el.shadowRoot.querySelector(".ovpanel > *");
    window.el.hass = { ...window.el.hass };
    return card === window.el.shadowRoot.querySelector(".ovpanel > *") && card.localName;
  });
  assert.equal(kept, "smart-appliance-card");
  await page.locator(".ovclose").click();
  assert.equal(await page.locator(".ovpanel").count(), 0);
  await hit.press("Enter");
  assert.equal(await page.locator(".ovpanel").count(), 1);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".ovpanel").count(), 0);
  await hit.click();
  await page.mouse.click(900, 1500);
  assert.equal(await page.locator(".ovpanel").count(), 0);
});

live("nothing is drawn again when nothing shown has changed", TAG, {}, async (page) => {
  const drawn = await page.evaluate(() => {
    let n = 0;
    const draw = window.el._draw;
    window.el._draw = (...a) => {
      n++;
      return draw.apply(window.el, a);
    };
    for (let i = 0; i < 5; i++) window.el.hass = { ...window.el.hass };
    return n;
  });
  assert.equal(drawn, 0);
});

live("a single device is the card itself, unfolded under its own header", TAG, { entities: ["sensor.oven_state"] }, async (page) => {
  assert.equal(await page.locator(".tile").count(), 0);
  assert.equal(await page.locator(".title").first().innerText(), "Oven");
  await page.locator(".hit").click({ position: { x: 20, y: 20 } });
  assert.equal(await page.locator(".ovpanel").count(), 1);
});

live("none: says so", TAG, { area: "nowhere" }, async (page) => {
  assert.equal(await page.locator(".none").innerText(), "No appliance found");
});

live("the editor: another picture, the order, hidden, then automatic again", `${TAG}-editor`, {}, async (page) => {
  const last = () => page.evaluate(() => window.sent.at(-1).entities);
  assert.equal(await page.locator(".txt b").first().innerText(), "Dishwasher");
  await page.locator('[data-act="pick"]').first().click();
  await page.locator('[data-value="microwave"]').first().click();
  assert.deepEqual((await last())[0], { entity: ["sensor.dish_state", "sensor.wash_state", "sensor.oven_state"][0], picture: "microwave" });
  await page.locator(".grip").first().press("ArrowDown");
  assert.equal((await last())[1].entity, ["sensor.dish_state", "sensor.wash_state", "sensor.oven_state"][0]);
  await page.locator('[data-act="eye"]').first().click();
  assert.equal((await last())[0].hidden, true);
  await page.locator(".reset").click();
  assert.equal(await last(), undefined);
});

live("a tile near the end of the page unfolds under its row: the page never goes up, nor when it is folded back", TAG, {}, async (page) => {
  await page.setViewportSize({ width: 1000, height: 420 });
  await page.evaluate(() => {
    // As in Safari, nothing keeps in place what is on screen.
    document.documentElement.style.overflowAnchor = "none";
    for (const where of ["afterbegin", "beforeend"]) document.body.insertAdjacentHTML(where, '<div style="height: 900px"></div>');
  });
  const id = await page.locator(".tile").last().getAttribute("data-id");
  const tile = page.locator(`.tile[data-id="${id}"]`);
  const at = () => page.evaluate((id) => {
    const root = window.el.shadowRoot;
    const of = (n) => n?.getBoundingClientRect();
    return { y: Math.round(window.scrollY), tile: of(root.querySelector(`.tile[data-id="${id}"]`)).bottom, panel: of(root.querySelector(".ovpanel"))?.top };
  }, id);
  await page.evaluate((id) => {
    const box = window.el.shadowRoot.querySelector(`.tile[data-id="${id}"]`).getBoundingClientRect();
    window.scrollTo(0, window.scrollY + box.bottom - 300);
  }, id);
  const before = await at();
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(700);
  const open = await at();
  assert.ok(open.y >= before.y, `${before.y} -> ${open.y}`);
  assert.ok(open.panel >= open.tile && open.panel - open.tile < 40, JSON.stringify(open));
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(100);
  const folded = await at();
  assert.equal(folded.panel, undefined);
  assert.equal(folded.y, open.y);
  assert.ok(Math.abs(folded.tile - open.tile) < 1);
});

live("a device that changes keeps its place under the finger, then takes its own", TAG, {}, async (page) => {
  const places = await page.evaluate(() => {
    const order = () => window.el._items.map((x) => x.id).join();
    const change = (patch) => {
      const { hass } = window.el;
      window.el.hass = { ...hass, states: { ...hass.states, "sensor.oven_state": { ...hass.states["sensor.oven_state"], ...patch } } };
    };
    const before = order();
    window.el.shadowRoot.querySelector("ha-card").dispatchEvent(new Event("pointermove", { bubbles: true, composed: true }));
    change({ state: "run" });
    const held = order();
    window.el._settled = 0;
    window.el.hass = { ...window.el.hass };
    return { before, held, after: order() };
  });
  assert.equal(places.held, places.before);
  assert.notEqual(places.after, places.before);
});

live("the editor configures the card it draws with once, not at each update", `${TAG}-editor`, {}, async (page) => {
  const times = await page.evaluate(() => {
    let n = 0;
    const probe = window.el._card;
    const set = probe.setConfig;
    probe.setConfig = (...a) => {
      n++;
      return set.apply(probe, a);
    };
    for (let i = 0; i < 5; i++) window.el.hass = { ...window.el._hass };
    return n;
  });
  assert.equal(times, 0);
});

live("a new alert takes its place ten seconds after the card was touched, by itself", TAG, {}, async (page) => {
  const places = await page.evaluate(async () => {
    const { el } = window;
    const at = () => el._items.findIndex((x) => x.id === "sensor.oven_state");
    const before = at();
    el.shadowRoot.querySelector("ha-card").dispatchEvent(new Event("pointermove", { bubbles: true, composed: true }));
    el._settled = Date.now() - 9700;
    const { hass } = el;
    el.hass = { ...hass, states: { ...hass.states, "sensor.oven_state": { ...hass.states["sensor.oven_state"], ...{ state: "error" } } } };
    const held = at();
    await new Promise((r) => setTimeout(r, 600));
    return { before, held, after: at() };
  });
  assert.ok(places.before > 0);
  assert.equal(places.held, places.before);
  assert.equal(places.after, 0);
});

live("the button of a tile is round and its icon in its middle, on a phone too", TAG, {}, async (page) => {
  const seen = await page.evaluate(async () => {
    const out = [];
    for (const width of [800, 440, 360]) {
      document.querySelector("#root").style.width = document.body.style.width = `${width}px`;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const b of window.el.shadowRoot.querySelectorAll(".tile .act")) {
        const [box, icon] = [b, b.querySelector("svg, ha-icon")].map((n) => n.getBoundingClientRect());
        out.push([box.width, box.height, Math.abs(icon.x + icon.width / 2 - box.x - box.width / 2) < 1, Math.abs(icon.y + icon.height / 2 - box.y - box.height / 2) < 1].join());
      }
    }
    return out;
  });
  assert.ok(seen.length >= 3);
  assert.deepEqual([...new Set(seen)], ["40,40,true,true"]);
});

live("the card folds on its header, by itself when nothing is on in it", TAG, { illustration: false, fold: "auto" }, async (page) => {
  const now = () => page.evaluate(() => [window.el.hasAttribute("folded"), window.el.shadowRoot.querySelector(".ovfold")?.getAttribute("aria-expanded"), !!window.el.shadowRoot.querySelector(".tile")?.getBoundingClientRect().height]);
  // Something is on, open or running there
  assert.deepEqual(await now(), [false, "true", true]);
  // A press anywhere on the header, which nothing else takes
  await page.locator(".ovfold").click({ position: { x: 4, y: 4 } });
  assert.deepEqual(await now(), [true, "false", false]);
  await page.evaluate(() => {
    window.el.hass = { ...window.el.hass ?? window.el._hass, themes: { darkMode: true } };
  });
  assert.deepEqual(await now(), [true, "false", false], "as it was left");
  assert.equal(await page.evaluate(() => window.el._awake([{}, {}])), false);
  const set = (fold) => page.evaluate((f) => window.el.setConfig({ ...window.el._config, fold: f }), fold);
  await set(true);
  assert.deepEqual(await now(), [true, "false", false]);
  await set(false);
  assert.deepEqual(await now(), [false, "true", true]);
  await set(undefined);
  assert.deepEqual(await now(), [false, undefined, true], "nothing to fold unless asked");
});

live("drawn just after the card picker was open, the appliances are read all the same", TAG, {}, async (page) => {
  const seen = await page.evaluate(async (tag) => {
    const { hass } = document.querySelector(tag);
    // The picker asks each card for its example: the next ones made wait to be on screen
    for (let i = 0; i < 3; i++) customElements.get("smart-appliance-card").getStubConfig(hass);
    const el = document.createElement(tag);
    el.setConfig({ type: `custom:${tag}`, entities: ["sensor.dish_state", "sensor.wash_state"] });
    document.body.append(el);
    el.hass = hass;
    await new Promise((r) => setTimeout(r, 50));
    return el._items.map((x) => [x.na, !!x.v, !!x.pic]);
  }, TAG);
  assert.deepEqual(seen, [[false, true, true], [false, true, true]]);
});

live("a list of one keeps the header of the lists with `fold`, and its own without", TAG, { illustration: false }, async (page) => {
  const read = (fold) => page.evaluate(([tag, more]) => {
    const { hass, _items } = window.el;
    const one = document.createElement(tag);
    one.setConfig({ type: `custom:${tag}`, title: "The list", illustration: false, entities: [_items[0].id], ...more });
    document.body.append(one);
    one.hass = hass;
    const $ = (s) => one.shadowRoot.querySelector(s);
    const seen = [!!$(".lone"), !!$(".ovfold"), $(".head .title")?.textContent ?? null, one.shadowRoot.querySelectorAll(".tile.wide").length, $(".head .sub")?.textContent === one._items[0].name];
    one.remove();
    return seen;
  }, [TAG, fold == null ? {} : { fold }]);
  assert.deepEqual(await read(false), [false, true, "The list", 1, true]);
  assert.deepEqual((await read()).slice(0, 2), [true, false]);
});

live("the drawings of a device, for a page that lets them be chosen: those of the editor, whatever is set", TAG, {}, async (page) => {
  const r = await page.evaluate((entity) => {
    const el = document.querySelector("#root").firstElementChild;
    const read = (more) => el.constructor.pictures({ hass: el._hass, entry: { entity, name: "Here", ...more }, language: "en" });
    const { options, auto, list } = read();
    return { options, auto, list, same: read({ picture: list.at(-1).value }).auto };
  }, "sensor.dish_state");
  assert.deepEqual(r.options, ["picture"]);
  assert.ok(r.auto);
  assert.equal(r.same, r.auto, "the one it has by itself, whatever is set");
  assert.ok(r.list.length > 5 && r.list.every((x) => r.options.includes(x.option) && x.value && x.label && /<(svg|img)/.test(x.art)));
});

live("overview: a fault, a care and an appliance offline are counted apart, its last alert kept (#179)", TAG, {}, async (page) => {
  const read = () => page.evaluate(() => {
    const r = window.el.shadowRoot;
    return { counts: [...r.querySelectorAll(".cnt")].map((x) => `${x.className} ${x.textContent}`), tiles: [...r.querySelectorAll(".tile")].map((x) => [x.dataset.id, x.className.includes("na"), x.querySelector("small").textContent]) };
  });
  assert.deepEqual((await read()).counts, []);
  await page.evaluate(() => {
    const h = window.el.hass ?? window.el._hass;
    const s = (id, state) => ({ entity_id: id, state, attributes: { friendly_name: id }, last_changed: new Date().toISOString(), last_updated: new Date().toISOString() });
    const ent = (id, device, key) => ({ entity_id: id, area_id: "hall", device_id: device, platform: "home_connect", translation_key: key });
    const off = Date.parse("2026-01-01T20:14:00Z") / 1000;
    window.asked = 0;
    const next = {
      ...h,
      states: { ...h.states, "sensor.wash_state": s("sensor.wash_state", "error"), "sensor.dish_state": s("sensor.dish_state", "unavailable"), "sensor.dish_salt": s("sensor.dish_salt", "unavailable"), "sensor.dish_progress": s("sensor.dish_progress", "unavailable") },
      entities: { ...h.entities, "sensor.dish_salt": ent("sensor.dish_salt", "dish", "salt_nearly_empty") },
      callWS: async (m) => {
        if (m.type !== "history/history_during_period") return {};
        window.asked++;
        return { "sensor.dish_state": [{ s: "ready", lu: off - 9000 }, { s: "unavailable", lu: off + 60 }], "sensor.dish_salt": [{ s: "off", lu: off - 9000 }, { s: "present", lu: off }, { s: "unavailable", lu: off + 60 }] };
      },
    };
    window.el.hass = next;
    window.next = next;
  });
  await page.waitForTimeout(150);
  const out = await read();
  assert.deepEqual(out.counts, ["cnt fault Fault: 1", "cnt off Offline: 1"]);
  const dish = out.tiles.find(([id]) => id.includes("dish"));
  assert.equal(dish[1], true);
  assert.match(dish[2], /^Unavailable · Last known alert: Salt nearly empty · .*Jan/);
  // Read once; back, only what it sends counts.
  const asked = await page.evaluate(() => {
    window.el.hass = { ...window.next };
    return window.asked;
  });
  assert.equal(asked, 1);
  await page.evaluate(() => {
    const s = structuredClone(window.next.states);
    s["sensor.dish_state"].state = "ready";
    s["sensor.dish_salt"].state = "present";
    window.el.hass = { ...window.next, states: s };
  });
  const back = await read();
  assert.deepEqual(back.counts, ["cnt fault Fault: 1", "cnt upkeep Maintenance: 1"]);
  assert.doesNotMatch(back.tiles.find(([id]) => id.includes("dish"))[2], /Last known/);
});
