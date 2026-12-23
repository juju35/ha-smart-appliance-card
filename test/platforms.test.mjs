import assert from "node:assert/strict";
import { test } from "node:test";
import { loadCard } from "./load.mjs";

const { SmartApplianceCard, SmartApplianceMiniCard, hcKindOf, hcNormState, hcBrand, hcPhaseArt, hcPhaseOf, customElements } = loadCard("smart-appliance-card.js", [
  "SmartApplianceCard",
  "SmartApplianceMiniCard",
  "hcKindOf",
  "hcNormState",
  "hcBrand",
  "hcPhaseArt",
  "hcPhaseOf",
]);

const st = (state, attributes = {}) => ({ state, attributes });
// Calls are recorded from inside the card's sandbox: compare them as plain data.
const plain = (v) => JSON.parse(JSON.stringify(v));

// One device built from [entity_id, state, attributes, registry extras] rows, as an integration exposes it.
function device(platform, devInfo, rows) {
  const states = {};
  const entities = {};
  const calls = [];
  for (const [id, state, attributes = {}, extra = {}] of rows) {
    states[id] = st(state, attributes);
    entities[id] = { entity_id: id, device_id: "a1", platform, ...extra };
  }
  return {
    language: "en",
    states,
    entities,
    devices: { a1: { name: "Appliance", ...devInfo } },
    callService: (domain, service, data) => {
      calls.push([domain, service, data]);
      return Promise.resolve();
    },
    calls,
  };
}

function render(hass, config = {}, Card = SmartApplianceCard) {
  const card = new Card();
  card.setConfig(config);
  card.hass = hass;
  return { card, html: card.shadowRoot.innerHTML };
}

const inMinutes = (m) => new Date(Date.now() + m * 60000).toISOString();

const miele = (status = "in_use") =>
  device("miele", { manufacturer: "Miele", model: "Washing machine" }, [
    ["sensor.washing_machine", status, { options: ["off", "on", "in_use", "pause", "program_ended", "not_connected"] }, { translation_key: "status" }],
    ["sensor.washing_machine_program", "cottons", {}, { translation_key: "program_id" }],
    ["sensor.washing_machine_program_phase", "main_wash", {}, { translation_key: "program_phase" }],
    ["sensor.washing_machine_remaining_time", "30", { unit_of_measurement: "min" }, { translation_key: "remaining_time" }],
    ["sensor.washing_machine_elapsed_time", "90", { unit_of_measurement: "min" }, { translation_key: "elapsed_time" }],
    ["binary_sensor.washing_machine_door", "off", { device_class: "door" }],
    ["button.washing_machine_start", "unknown", {}, { translation_key: "start" }],
    ["button.washing_machine_pause", "unknown", {}, { translation_key: "pause" }],
    ["button.washing_machine_stop", "unknown", {}, { translation_key: "stop" }],
    ["switch.washing_machine_power", "on", {}, { translation_key: "power" }],
  ]);

test("Miele: type from the model, progress from elapsed and remaining time, Pause button pressed", async () => {
  const hass = miele();
  assert.equal(hcKindOf(hass, "a1"), "washer");
  const { card, html } = render(hass);
  assert.match(html, /75<small> %<\/small>/, "90 min elapsed, 30 left");
  assert.match(html, /Main wash/, "the phase says more than Running");
  assert.match(html, /Door closed/);
  assert.match(html, /title="Miele"/, "Miele badge");
  card._send("pause");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.washing_machine_pause" }]);
});

test("Miele: paused resumes with Start, not connected is offline", async () => {
  const paused = render(miele("pause")).html;
  assert.match(paused, /data-action="resume"/);
  const off = render(miele("not_connected")).html;
  assert.match(off, /Unavailable/);
});

// Miele@LAN (tiehfood/ha-miele-at-lan): Miele's states, its own keys, times in minutes, remote control as an enum sensor.
const MIELE_LAN_STATUS = ["autocleaning", "default", "failure", "idle", "in_use", "locked", "not_connected", "off", "on", "pause",
  "program_ended", "program_interrupted", "programmed", "reserved", "rinse_hold", "service", "superfreezing", "waiting_to_start", "unknown"];
const REMOTE = { device_class: "enum", options: ["disabled", "enabled_but_not_possible", "full", "unknown"] };
const mieleLanWasher = (status = "in_use", extra = []) =>
  device("miele_lan", { name: "WCI660", manufacturer: "Miele", model: "Washing Machine", model_id: "WCI660" }, [
    ["sensor.wci660_status", status, { device_class: "enum", options: MIELE_LAN_STATUS }, { translation_key: "status" }],
    ["sensor.wci660_program_id", "cottons", {}, { translation_key: "program_id" }],
    ["sensor.wci660_program_phase", "rinses", {}, { translation_key: "program_phase" }],
    ["sensor.wci660_remaining", "45", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "remaining_minutes" }],
    ["sensor.wci660_elapsed", "15", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "elapsed_minutes" }],
    ["sensor.wci660_progress", "25", { unit_of_measurement: "%" }, { translation_key: "progress" }],
    ["sensor.wci660_finish_time", inMinutes(45), { device_class: "timestamp" }, { translation_key: "finish_time" }],
    ["sensor.wci660_spin_speed", "1400", { unit_of_measurement: "rpm" }, { translation_key: "spin_speed" }],
    ["sensor.wci660_remote_control", "full", REMOTE, { translation_key: "remote_control", entity_category: "diagnostic" }],
    ["sensor.wci660_wifi_signal", "-60", { unit_of_measurement: "dBm" }, { translation_key: "wifi_signal", entity_category: "diagnostic" }],
    ["binary_sensor.wci660_door", "off", { device_class: "door" }, { translation_key: "door_open" }],
    ["binary_sensor.wci660_mobile_start", "on", {}, { translation_key: "mobile_start" }],
    ["binary_sensor.wci660_running", "on", { device_class: "running" }, { translation_key: "running" }],
    ["button.wci660_wake", "unknown", {}, { translation_key: "wake" }],
    ["button.wci660_start", "unknown", {}, { translation_key: "start_process" }],
    ["button.wci660_stop_remote", "unknown", {}, { translation_key: "stop_process" }],
    ...extra,
  ]);

test("Miele@LAN washer: type from the model, its keys found, the Wake button left alone", () => {
  const hass = mieleLanWasher();
  assert.equal(hcKindOf(hass, "a1"), "washer");
  const { card, html } = render(hass);
  const ent = card._r.ent;
  assert.equal(card._r.platform, "miele_lan");
  assert.equal(ent.operation_state, "sensor.wci660_status");
  assert.equal(ent.remaining, "sensor.wci660_remaining");
  assert.equal(ent.elapsed, "sensor.wci660_elapsed");
  assert.equal(ent.finish_time, "sensor.wci660_finish_time");
  assert.equal(ent.start, "button.wci660_start");
  assert.equal(ent.stop, "button.wci660_stop_remote");
  assert.equal(ent.remote_start, "binary_sensor.wci660_mobile_start");
  assert.equal(ent.remote_control, "sensor.wci660_remote_control");
  assert.equal(ent.door, "binary_sensor.wci660_door");
  assert.equal(ent.pause, undefined, "no Pause on a washer");
  assert.equal(ent.power, undefined, "no power switch before its DOP2 read");
  assert.equal(ent.progress, undefined, "progress worked out as for Miele");
  assert.match(html, /25<small> %<\/small>/, "15 min elapsed, 45 left");
  assert.match(html, /Rinses/, "the phase says more than Running");
  assert.match(html, /Door closed/);
  assert.match(html, /title="Miele"/, "Miele badge");
  assert.doesNotMatch(html, /data-action="pause"/);
  assert.doesNotMatch(html, /wake/i);
});

test("Miele@LAN washer: drawn exactly as the same Miele washer", () => {
  // The Miele fixture's entities, keyed the Miele@LAN way, with its extra entities (Wake, diagnostics, progress…).
  const lanKeys = { remaining_time: "remaining_minutes", elapsed_time: "elapsed_minutes", start: "start_process", stop: "stop_process",
    pause: "pause_process", power: "power_switch" };
  for (const status of ["in_use", "pause", "program_ended", "off"]) {
    const m = miele(status);
    const lan = miele(status);
    for (const e of Object.values(lan.entities)) {
      e.platform = "miele_lan";
      if (lanKeys[e.translation_key]) e.translation_key = lanKeys[e.translation_key];
    }
    const extra = [
      ["sensor.washing_machine_progress", "75", { unit_of_measurement: "%" }, { translation_key: "progress" }],
      ["sensor.washing_machine_remote_control", "full", REMOTE, { translation_key: "remote_control", entity_category: "diagnostic" }],
      ["sensor.washing_machine_wifi_signal", "-60", { unit_of_measurement: "dBm" }, { translation_key: "wifi_signal", entity_category: "diagnostic" }],
      ["button.washing_machine_wake", "unknown", {}, { translation_key: "wake" }],
    ];
    for (const [id, state, attributes, extraReg] of extra) {
      lan.states[id] = st(state, attributes);
      lan.entities[id] = { entity_id: id, device_id: "a1", platform: "miele_lan", ...extraReg };
    }
    lan.devices.a1.model = "Washing Machine";
    // Each card numbers its SVG gradients: the only difference allowed.
    const html = (h) => render(h).html.replace(/\bhc\d+-/g, "hc-");
    assert.equal(html(lan), html(m), status);
  }
});

test("Miele@LAN: states folded like Miele's, Start and Stop pressed, Mobile Start off greys Start", async () => {
  for (const [raw, norm] of [["in_use", "run"], ["program_ended", "finished"], ["programmed", "ready"], ["waiting_to_start", "delayedstart"],
    ["pause", "pause"], ["rinse_hold", "actionrequired"], ["failure", "error"], ["not_connected", "unavailable"], ["locked", "ready"], ["off", "off"]]) {
    assert.equal(hcNormState("miele_lan", raw), norm, raw);
    assert.equal(hcNormState("miele_lan", raw), hcNormState("miele", raw), `${raw} as for Miele`);
  }
  const ready = mieleLanWasher("programmed");
  const { card } = render(ready);
  card._send("start");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(ready.calls[0]), ["button", "press", { entity_id: "button.wci660_start" }]);
  const running = mieleLanWasher();
  render(running).card._send("stop");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(running.calls[0]), ["button", "press", { entity_id: "button.wci660_stop_remote" }]);
  const noMobile = mieleLanWasher("programmed");
  noMobile.states["binary_sensor.wci660_mobile_start"] = st("off");
  assert.match(render(noMobile).html, /data-action="start" disabled/);
  assert.match(render(mieleLanWasher("not_connected")).html, /Unavailable/);
});

test("Miele@LAN: times in hours too, remote control disabled read as local control", () => {
  const hass = mieleLanWasher("in_use");
  hass.states["sensor.wci660_remaining"] = st("0.75", { unit_of_measurement: "h", device_class: "duration" });
  hass.states["sensor.wci660_elapsed"] = st("0.25", { unit_of_measurement: "h", device_class: "duration" });
  assert.match(render(hass).html, /25<small> %<\/small>/);
  const { card } = render(mieleLanWasher());
  assert.equal(card._localControl(card._r.ent), false, "full remote control");
  for (const v of ["disabled", "enabled_but_not_possible"]) {
    const h = mieleLanWasher();
    h.states["sensor.wci660_remote_control"] = st(v, REMOTE);
    const c = render(h).card;
    assert.equal(c._localControl(c._r.ent), true, v);
  }
});

const mieleLanDishwasher = (status = "in_use") =>
  device("miele_lan", { name: "G7655", manufacturer: "Miele", model: "Dishwasher", model_id: "G7655" }, [
    ["sensor.g7655_status", status, { device_class: "enum", options: MIELE_LAN_STATUS }, { translation_key: "status" }],
    ["sensor.g7655_program_id", "eco", {}, { translation_key: "program_id" }],
    ["sensor.g7655_program_phase", "main_wash", {}, { translation_key: "program_phase" }],
    ["sensor.g7655_remaining", "60", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "remaining_minutes" }],
    ["sensor.g7655_elapsed", "60", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "elapsed_minutes" }],
    ["binary_sensor.g7655_door", "off", { device_class: "door" }, { translation_key: "door_open" }],
    ["button.g7655_wake", "unknown", {}, { translation_key: "wake" }],
    ["button.g7655_start", "unknown", {}, { translation_key: "start_process" }],
    ["button.g7655_stop", "unknown", {}, { translation_key: "stop_process" }],
    ["button.g7655_pause", "unknown", {}, { translation_key: "pause_process" }],
    ["button.g7655_resume", "unknown", {}, { translation_key: "resume_process" }],
    ["switch.g7655_power", "on", {}, { translation_key: "power_switch" }],
  ]);

test("Miele@LAN dishwasher: Pause and Resume buttons pressed, power switch found", async () => {
  const hass = mieleLanDishwasher();
  assert.equal(hcKindOf(hass, "a1"), "dishwasher");
  const { card, html } = render(hass);
  assert.equal(card._r.ent.power, "switch.g7655_power");
  assert.match(html, /50<small> %<\/small>/);
  card._send("pause");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.g7655_pause" }]);
  const paused = mieleLanDishwasher("pause");
  const p = render(paused);
  assert.match(p.html, /data-action="resume"/);
  p.card._send("resume");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(paused.calls[0]), ["button", "press", { entity_id: "button.g7655_resume" }]);
});

test("Miele@LAN: types from its model labels", () => {
  const kind = (model) => hcKindOf(device("miele_lan", { manufacturer: "Miele", model }, [
    ["sensor.x_status", "off", { options: MIELE_LAN_STATUS }, { translation_key: "status" }]]), "a1");
  assert.equal(kind("Washer-Dryer"), "washer_dryer");
  assert.equal(kind("Tumble Dryer"), "dryer");
  assert.equal(kind("Dishwasher"), "dishwasher");
  assert.equal(kind("Oven"), "oven");
  assert.equal(kind("Combi Steam Oven"), "oven");
  assert.equal(kind("Microwave"), "microwave");
  assert.equal(kind("Hob with Extractor"), "hob");
  assert.equal(kind("Coffee System"), "coffee_maker");
  assert.equal(kind("Hood"), "hood");
  assert.equal(kind("Fridge-Freezer"), "fridge");
  assert.equal(kind("Freezer"), "freezer");
  assert.equal(kind("Wine Cabinet"), "wine_cooler");
});

test("Miele@LAN hob: its zone powers are the zones, off and residual heat not cooking", () => {
  const hob = device("miele_lan", { name: "Hob", manufacturer: "Miele", model: "Hob" }, [
    ["sensor.hob_status", "in_use", { options: MIELE_LAN_STATUS }, { translation_key: "status" }],
    ["sensor.hob_plate_1_step", "4", { friendly_name: "Hob Cooking zone 1 power" }, { translation_key: "plate_1_step" }],
    ["sensor.hob_plate_2_step", "off", { friendly_name: "Hob Cooking zone 2 power" }, { translation_key: "plate_2_step" }],
    ["sensor.hob_plate_3_step", "residual_heat_low", { friendly_name: "Hob Cooking zone 3 power" }, { translation_key: "plate_3_step" }],
  ]);
  const { card, html } = render(hob);
  assert.equal(card._r.ent.zones.length, 3);
  assert.match(html, /<span class="zv">4<\/span>/);
  assert.equal(card._r.ent.zones.filter((z) => card._zoneOn(z)).length, 1);
});

test("Miele@LAN hob: each zone timer joins its zone by plate number, residual heat left alone", () => {
  const hob = device("miele_lan", { name: "Hob", manufacturer: "Miele", model: "Hob" }, [
    ["sensor.hob_status", "in_use", { options: MIELE_LAN_STATUS }, { translation_key: "status" }],
    ...[[1, "4", "12"], [2, "off", "unknown"], [3, "7", "25"]].flatMap(([n, step, mins]) => [
      [`sensor.hob_cooking_zone_${n}_power`, step, { friendly_name: `Hob Cooking zone ${n} power` }, { translation_key: `plate_${n}_step` }],
      [`sensor.hob_cooking_zone_${n}_timer_remaining`, mins, { friendly_name: `Hob Cooking zone ${n} timer remaining`,
        device_class: "duration", unit_of_measurement: "min" }, { translation_key: `plate_${n}_remaining_minutes` }],
      [`sensor.hob_cooking_zone_${n}_residual_heat`, n === 2 ? "medium" : "none", { friendly_name: `Hob Cooking zone ${n} residual heat`,
        options: ["none", "low", "medium", "high"] }, { translation_key: `plate_${n}_remaining_heat` }],
    ]),
  ]);
  const { card, html } = render(hob);
  const zones = card._r.ent.zones;
  assert.equal(zones.length, 3);
  assert.deepEqual(plain(zones.map((z) => z.timer)), [1, 2, 3].map((n) => `sensor.hob_cooking_zone_${n}_timer_remaining`));
  assert.ok(zones.every((z) => !z.state && !z.ids.some((id) => id.endsWith("_residual_heat"))));
  assert.match(html, /data-tick="zone"[^>]*>.*12 min left/);
  assert.match(html, /data-tick="zone"[^>]*>.*25 min left/);
  assert.equal((html.match(/data-tick="zone"/g) || []).length, 2);
});

const OP_OPTIONS = ["inactive", "ready", "delayedstart", "run", "pause", "actionrequired", "finished", "error", "aborting"];
const hcLocal = (op = "run", door = "off") =>
  device("homeconnect_ws", { manufacturer: "Bosch", model: "Dishwasher" }, [
    ["sensor.bosch_dishwasher_operation_state", op, { options: OP_OPTIONS }, { translation_key: "sensor_operation_state" }],
    ["binary_sensor.bosch_dishwasher_door", door, { device_class: "door" }, { translation_key: "binary_sensor_door_state" }],
    ["sensor.bosch_dishwasher_program_progress", "40", { unit_of_measurement: "%" }, { translation_key: "sensor_program_progress" }],
    ["sensor.bosch_dishwasher_remaining_program_time", "1.5", { unit_of_measurement: "h", device_class: "duration" },
      { translation_key: "sensor_remaining_program_time" }],
    ["select.bosch_dishwasher_program", "dishcare_dishwasher_program_eco50",
      { options: ["dishcare_dishwasher_program_auto2", "dishcare_dishwasher_program_eco50"] }, { translation_key: "select_program" }],
    ["sensor.bosch_dishwasher_active_program", op === "run" ? "dishcare_dishwasher_program_eco50" : "unknown", {},
      { translation_key: "sensor_active_program" }],
    ["button.bosch_dishwasher_start_program", "unknown", {}, { translation_key: "button_start_program" }],
    ["button.bosch_dishwasher_abort_program", "unknown", {}, { translation_key: "button_abort_program" }],
    ["switch.bosch_dishwasher_power_state", "on", {}, { translation_key: "switch_power_state" }],
    ["select.bosch_dishwasher_power_state", "on", { options: ["on", "off"] }, { translation_key: "select_power_state" }],
    ["switch.bosch_dishwasher_child_lock", "off", {}, { translation_key: "switch_child_lock" }],
    ["switch.bosch_dishwasher_half_load", "off", {}, { translation_key: "switch_half_load" }],
    ["select.bosch_dishwasher_water_hardness", "h2", { options: ["h1", "h2"] }, { translation_key: "select_water_hardness", entity_category: "config" }],
    ["sensor.bosch_dishwasher_salt", "nearly_empty", { options: ["empty", "nearly_empty", "full"] }, { translation_key: "sensor_salt" }],
    ["sensor.bosch_dishwasher_rinse_aid", "full", { options: ["empty", "nearly_empty", "full"] }, { translation_key: "sensor_rinse_aid" }],
  ]);

test("Home Connect Local: type from the model, door binary sensor, time left in hours, salt alert, Stop pressed", async () => {
  const hass = hcLocal();
  assert.equal(hcKindOf(hass, "a1"), "dishwasher");
  const { card, html } = render(hass);
  assert.match(html, /40<small> %<\/small>/);
  assert.match(html, /Door closed/);
  assert.match(html, /1 hr 30 min/, "1.5 h left");
  // The pill says "Running": beside the percentage, the time left; the finish time alone under the bar.
  assert.match(html, /40<small> %<\/small><\/span><span class="state pill-echo">Running<\/span><span class="state" data-tick="left">1 hr 30 min left<\/span>/);
  assert.match(html, /<div class="time" data-tick="ends">Ends at [^<·]*<\/div>/);
  assert.match(html, /Salt/i);
  assert.doesNotMatch(html, /Rinse aid/i, "rinse aid full is no alert");
  assert.match(html, /title="Bosch"/);
  card._send("stop");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.bosch_dishwasher_abort_program" }]);
});

test("Home Connect Local: the program phase is the status while it runs, and the illustration follows it (#156)", () => {
  const at = (phase, op = "run", key = "sensor_program_phase") => {
    const hass = hcLocal(op);
    hass.states["sensor.bosch_dishwasher_program_phase"] = st(phase, { options: ["none", "prerinse", "mainwash", "finalrinse", "drying"] });
    hass.entities["sensor.bosch_dishwasher_program_phase"] = {
      entity_id: "sensor.bosch_dishwasher_program_phase", device_id: "a1", platform: "homeconnect_ws", translation_key: key,
    };
    return hass;
  };
  const pill = (html) => html.match(/<span class="stt">([^<]*)</)[1];
  for (const [phase, label, cls] of [["prerinse", "Prerinse", "ph-rinse"], ["mainwash", "Mainwash", "ph-wash"], ["finalrinse", "Finalrinse", "ph-rinse"], ["drying", "Drying", "ph-dry"]]) {
    const { html } = render(at(phase));
    assert.equal(pill(html), label);
    assert.match(html, new RegExp(`class="picture st-run running ${cls}"`));
    assert.match(render(at(phase), {}, SmartApplianceMiniCard).html, new RegExp(`class="picture st-run running ${cls}"`), "mini card");
  }
  const none = render(at("none")).html;
  assert.equal(pill(none), "Running");
  assert.match(none, /class="picture st-run running"/);
  assert.equal(pill(render(at("unavailable")).html), "Running");
  assert.equal(pill(render(at("drying", "finished")).html), "Finished", "a phase left over once finished");
  assert.doesNotMatch(render(at("drying", "finished")).html, /class="picture[^"]*ph-/);
  assert.equal(pill(render(hcLocal()).html), "Running", "no phase sensor");
  // Set by hand: a sensor the card doesn't know.
  const own = render(at("drying", "run", "some_other_key"), { device_id: "a1", entities: { phase: "sensor.bosch_dishwasher_program_phase" } }).html;
  assert.equal(pill(own), "Drying");
});

test("the program phases of every integration, as what the illustration plays", () => {
  const cases = [
    ["dishwasher", "ado_drying", "dry"], ["dishwasher", "main_wash", "wash"], ["dishwasher", "3", ""], ["washer", "spinningfinal", "spin"], ["washer", "rinsingsoftener", "rinse"],
    ["washer", "Rinse", "rinse"], ["washer", "heating", ""], ["washer_dryer", "drying", "dry"], ["dryer", "drying", ""], ["washer", undefined, ""],
    ["washer", "laundryrefreshing", ""], ["washer_dryer", "laundry_drying", "dry"], ["washer", "nophase", ""],
  ];
  for (const [kind, phase, want] of cases) assert.equal(hcPhaseArt(kind, phase), want, `${kind} ${phase}`);
});

test("the step played by the illustration: phase sensor, state, hOn's numbers, else the progress", () => {
  const cases = [
    [["lg_thinq", "washer", undefined, "spinning"], "spin"], [["lg_thinq", "dishwasher", undefined, "rinsing"], "rinse"],
    [["lg_thinq", "washer", undefined, "softening"], "rinse"], [["lg_thinq", "washer", undefined, "running", 90], ""],
    [["whirlpool", "washer", undefined, "cycle_rinsing"], "rinse"], [["smartthings", "washer", "air_wash", "run"], "dry"],
    [["hon", "washer", "3", "2"], "spin"], [["hon", "dishwasher", "3", "2"], "rinse"], [["hon", "dishwasher", "4", "2"], "dry"], [["hon", "washer", "26", "2", 90], ""],
    [["ha_washdata", "washer", "Rinse", "running"], "rinse"], [["matter", "dishwasher", "pre-soak", "running"], "wash"],
    [["home_connect", "dishwasher", undefined, "run", 30], "wash"], [["home_connect", "dishwasher", undefined, "run", 70], "rinse"],
    [["home_connect", "dishwasher", undefined, "run", 90], "dry"], [["home_connect", "dishwasher", undefined, "run", 90, "dishcare_dishwasher_program_pre_rinse"], "rinse"],
    [["home_connect", "washer", undefined, "run", 90], "spin"], [["home_connect", "washer", undefined, "run", 10, "laundry_care_washer_program_spin_spin_drain"], "spin"],
    [["home_connect", "washer", undefined, "run", null], ""], [["home_connect", "washer_dryer", undefined, "run", 90], ""], [["home_connect", "dryer", undefined, "run", 90], ""],
    // A phase sensor naming no step is not guessed over.
    [["homeconnect_ws", "dishwasher", "none", "run", 90], ""],
  ];
  for (const [args, want] of cases) assert.equal(hcPhaseOf(...args), want, args.join(" "));
});

test("Home Connect: the illustration follows the progress, the status stays Running", () => {
  const at = (progress) => {
    const hass = device("home_connect", { manufacturer: "BOSCH", name: "Dishwasher", model: "SMV6" }, [
      ["sensor.dishwasher_operation_state", "run", {}, { translation_key: "operation_state" }],
      ["sensor.dishwasher_program_progress", progress, { unit_of_measurement: "%" }, { translation_key: "program_progress" }],
      ["select.dishwasher_active_program", "dishcare_dishwasher_program_eco_50", { options: ["dishcare_dishwasher_program_eco_50"] }, { translation_key: "active_program" }],
    ]);
    return hass;
  };
  for (const [progress, cls] of [["20", "ph-wash"], ["70", "ph-rinse"], ["90", "ph-dry"]]) {
    for (const Card of [SmartApplianceCard, SmartApplianceMiniCard]) {
      const { html } = render(at(progress), {}, Card);
      assert.match(html, new RegExp(`class="picture st-run running ${cls}"`));
      assert.match(html, /Running/);
    }
  }
  assert.match(render(at("unavailable")).html, /class="picture st-run running"/);
});

test("Home Connect Local: a delayed start set by its end (finish in) shows when it starts and ends", () => {
  const hass = hcLocal("delayedstart");
  // Set 10 min ago to end in 7 h; the program lasts 1.5 h: it ends in 6 h 50 and starts in 5 h 20 min.
  const at = Date.now() - 600000;
  hass.states["sensor.bosch_dishwasher_finish_in"] = { ...st("7", { unit_of_measurement: "h", device_class: "duration" }), last_changed: new Date(at).toISOString() };
  hass.entities["sensor.bosch_dishwasher_finish_in"] = {
    entity_id: "sensor.bosch_dishwasher_finish_in", device_id: "a1", platform: "homeconnect_ws", translation_key: "sensor_finish_in",
  };
  const clock = (ms) => new Date(ms).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });
  const { html } = render(hass);
  assert.ok(html.includes(`data-tick="start">Starts at ${clock(at + 330 * 60000)} · in 5 hr 20 min<`), "starts the duration before the end");
  assert.ok(html.includes(`data-tick="ends">Ends at ${clock(at + 420 * 60000)}<`), "ends when the appliance says");
  assert.doesNotMatch(html, /class="pct"/, "no progress bar before it starts");
  assert.doesNotMatch(html, /1 hr 30 min left/);
});

test("Home Connect Local: a delayed start shows when it starts and ends after its whole duration", () => {
  const hass = hcLocal("delayedstart");
  // Starts in 1.85 h (1 h 51 min); the program lasts 1.5 h: it ends 3 h 21 min from now, not 1 h 30 min
  hass.states["sensor.bosch_dishwasher_start_in"] = st("1.85", { unit_of_measurement: "h", device_class: "duration" });
  hass.entities["sensor.bosch_dishwasher_start_in"] = {
    entity_id: "sensor.bosch_dishwasher_start_in", device_id: "a1", platform: "homeconnect_ws", translation_key: "sensor_start_in",
  };
  const clock = (m) => new Date(Date.now() + m * 60000).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });
  const { html } = render(hass);
  assert.match(html, /data-tick="start">Starts at [^<]* · in 1 hr 51 min</);
  assert.ok(html.includes(`data-tick="ends">Ends at ${clock(111 + 90)}<`), "ends after the start plus the duration");
  assert.doesNotMatch(html, /class="pct"/, "no progress bar before it starts");
  assert.doesNotMatch(html, /1 hr 30 min left/);
  // The mini card too: the start line, the end, no bar at 0 %.
  const mini = render(hass, {}, SmartApplianceMiniCard).html;
  assert.match(mini, /data-tick="start">Starts at [^<]* · in 1 hr 51 min</);
  assert.ok(mini.includes(`data-tick="ends">Ends at ${clock(111 + 90)}<`), "mini: ends after the start plus the duration");
  assert.doesNotMatch(mini, /class="mbar"/, "mini: no progress bar before it starts");
});

test("Home Connect Local: the delay before a start, kept by the card and sent with Start (finish in / start in)", async () => {
  const half = 1800000;
  const clock = (ms) => new Date(ms).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });
  const secsOf = (d) => (d.hours || 0) * 3600 + (d.minutes || 0) * 60 + (d.seconds || 0);
  const finishIn = (hass, value) => {
    hass.states["number.bosch_dishwasher_finish_in"] = st(String(value), { min: 0, max: 86400, step: 60, unit_of_measurement: "s", device_class: "duration" });
    hass.entities["number.bosch_dishwasher_finish_in"] = {
      entity_id: "number.bosch_dishwasher_finish_in", device_id: "a1", platform: "homeconnect_ws", translation_key: "number_finish_in",
    };
    hass.services = { homeconnect_ws: { start_program: {} } };
    return hass;
  };
  // No start_program service (older Home Connect Local), or no program length to count the end from: no row.
  const noService = finishIn(hcLocal("ready", "off"), 9600);
  delete noService.services;
  assert.doesNotMatch(render(noService).html, /stepper delay/, "no row without start_program");
  assert.doesNotMatch(render(finishIn(hcLocal("ready", "off"), 0)).html, /stepper delay/, "no row without the program's length");
  // Finish in: 9600 s, the program's 2 h 40 min. Starts now, ends in 2 h 40 (in the title); nothing earlier.
  const hass = finishIn(hcLocal("ready", "off"), 9600);
  const { card, html } = render(hass);
  assert.match(html, /class="stepper delay"/);
  assert.match(html, /class="sl">Starts at</);
  assert.ok(html.includes(`class="sv" data-tick="delay" title="Ends at ${clock(Date.now() + 9600000)}">Now<`), "starts now, the end in its title");
  assert.match(html, /data-dir="-1" title="Earlier" aria-label="Earlier" disabled/, "not before now");
  // + + moves the start to the second half hour, in the card only: the appliance refuses it as an option change.
  card._stepDelay(1);
  card._stepDelay(1);
  // Less than a minute before a half hour, the first + skips it.
  const now = Date.now(), first = Math.floor(now / half) * half + half, next = (first - now < 60000 ? first + half : first) + half;
  assert.equal(hass.calls.length, 0, "nothing sent before Start");
  assert.ok(card.shadowRoot.innerHTML.includes(`>${clock(next)}<`), "the new start time");
  assert.ok(card.shadowRoot.innerHTML.includes(`Ends at ${clock(next + 9600000)}`), "and its end");
  // - comes back one half hour at each press, then to Now.
  card._stepDelay(-1);
  assert.equal(card._delayAt, next - half);
  card._stepDelay(1);
  assert.equal(card._delayAt, next);
  // Start sends it with the start: Home Connect Local's start_program service, delay + length in whole minutes.
  await card._start();
  const [domain, service, data] = plain(hass.calls[0]);
  assert.deepEqual([domain, service, data.device_id], ["homeconnect_ws", "start_program", "a1"]);
  assert.ok(Math.abs(secsOf(data.finish_in) - (Math.round((next - now) / 60000) * 60 + 9600)) <= 60);
  assert.equal(secsOf(data.finish_in) % 60, 0);
  // Nothing chosen: Start presses the start button as before.
  const plainStart = finishIn(hcLocal("ready", "off"), 9600);
  const p = render(plainStart);
  await p.card._start();
  assert.deepEqual(plain(plainStart.calls[0]), ["button", "press", { entity_id: "button.bosch_dishwasher_start_program" }]);
  // Running: no delay row.
  assert.doesNotMatch(render(finishIn(hcLocal("run"), 9600)).html, /stepper delay/);
  // Remote start off: Start is disabled, so no delay row either.
  const remoteOff = finishIn(hcLocal("ready", "off"), 9600);
  remoteOff.states["binary_sensor.bosch_dishwasher_remote_start"] = st("off");
  remoteOff.entities["binary_sensor.bosch_dishwasher_remote_start"] = {
    entity_id: "binary_sensor.bosch_dishwasher_remote_start", device_id: "a1", platform: "homeconnect_ws", translation_key: "binary_remote_start_allowed",
  };
  assert.doesNotMatch(render(remoteOff).html, /stepper delay/, "no row while remote start is off");
  // A time less than a minute away is still the time chosen: Start sends a one-minute delay, not a start right away.
  const soon = finishIn(hcLocal("ready", "off"), 9600);
  const s = render(soon);
  s.card._delayAt = Date.now() + 30000;
  await s.card._start();
  assert.equal(secsOf(plain(soon.calls[0])[2].finish_in), 60 + 9600);
  // The mini card drops the time chosen when it folds back: its compact Start doesn't show it.
  const mini = render(finishIn(hcLocal("ready", "off"), 9600), {}, SmartApplianceMiniCard).card;
  mini._setZoom(true);
  mini._stepDelay(1);
  assert.ok(mini._delayAt != null);
  mini._setZoom(false);
  assert.equal(mini._delayAt, null);

  // Start in at 0: "Now", nothing earlier; + then Start sends start_in.
  const dw = hcLocal("ready", "off");
  dw.services = { homeconnect_ws: { start_program: {} } };
  dw.states["number.bosch_dishwasher_start_in"] = st("0", { min: 0, max: 86400, step: 60, unit_of_measurement: "s", device_class: "duration" });
  dw.entities["number.bosch_dishwasher_start_in"] = {
    entity_id: "number.bosch_dishwasher_start_in", device_id: "a1", platform: "homeconnect_ws", translation_key: "number_start_in",
  };
  const d = render(dw);
  assert.match(d.html, /class="sl">Starts at</);
  assert.match(d.html, /class="sv" data-tick="delay" title="">Now</);
  assert.match(d.html, /data-dir="-1" title="Earlier" aria-label="Earlier" disabled/);
  d.card._stepDelay(1);
  const n2 = Date.now(), at0 = Math.floor(n2 / half) * half + half, at = at0 - n2 < 60000 ? at0 + half : at0;
  await d.card._start();
  const c2 = plain(dw.calls[0]);
  assert.deepEqual(c2.slice(0, 2), ["homeconnect_ws", "start_program"]);
  assert.ok(Math.abs(secsOf(c2[2].start_in) - Math.round((at - n2) / 60000) * 60) <= 60);
});

// Home Connect (core, cloud): a dishwasher or a washer ready, its delay number ("start in" / "finish in") before a start.
const hcCloud = (kind, op = "ready", delay = "0") => {
  const dw = kind === "dishwasher", p = dw ? "dw" : "wm";
  const program = dw ? "dishcare_dishwasher_program_eco_50" : "laundry_care_washer_program_cotton";
  const tk = dw ? "start_in_relative" : "finish_in_relative";
  const hass = device("home_connect", { manufacturer: "Siemens", model: dw ? "SN658X06TE" : "WM14T790" }, [
    [`sensor.${p}_operation_state`, op, { options: ["inactive", "ready", "delayedstart", "run", "pause", "finished"] }, { translation_key: "operation_state" }],
    [`select.${p}_selected_program`, program, { options: [program] }, { translation_key: "selected_program" }],
    [`select.${p}_active_program`, op === "ready" ? "unknown" : program, { options: [program] }, { translation_key: "active_program" }],
    [`sensor.${p}_program_progress`, "0", { unit_of_measurement: "%" }, { translation_key: "program_progress" }],
    [`sensor.${p}_program_finish_time`, "unknown", { device_class: "timestamp" }, { translation_key: "program_finish_time" }],
    [`switch.${p}_power`, "on", {}, { translation_key: "power" }],
    [`binary_sensor.${p}_remote_start`, "on", {}, { translation_key: "remote_start" }],
    [`button.${p}_stop_program`, "unknown", {}, { translation_key: "stop_program" }],
    [`number.${p}_${tk}`, delay, { min: 0, max: 86400, step: dw ? 1 : 60, unit_of_measurement: "s", device_class: "duration" }, { translation_key: tk }],
  ]);
  hass.services = { home_connect: { start_selected_program: {}, set_program_and_options: {} } };
  return hass;
};

const clockOf = (ms) => new Date(ms).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });

test("Home Connect (core): the delay before a start, sent with start_selected_program (#127)", async () => {
  // Dishwasher, start in at 0: Now, then + and Start sends the delay in seconds.
  const dw = hcCloud("dishwasher");
  const d = render(dw);
  assert.match(d.html, /class="stepper delay"/);
  assert.match(d.html, /class="sv" data-tick="delay" title="">Now</);
  // Nothing chosen: Start selects the active program, as before.
  await d.card._start();
  assert.deepEqual(plain(dw.calls[0]).slice(0, 2), ["select", "select_option"]);
  d.card._stepDelay(1);
  const wait = Math.ceil((d.card._delayAt - Date.now()) / 60000) * 60;
  await d.card._start();
  assert.deepEqual(plain(dw.calls[1]), ["home_connect", "start_selected_program",
    { device_id: "a1", b_s_h_common_option_start_in_relative: wait }]);
  // A washer ("finish in", #133): the program's length while ready, Start sends the wait plus that length, in whole minutes.
  const wm = hcCloud("washer", "ready", "3900");
  const w = render(wm);
  assert.match(w.html, /class="stepper delay"/);
  w.card._stepDelay(1);
  // The time shown is the half hour chosen, the end in the tooltip that start plus the program's length.
  const wInfo = w.card._delayInfo();
  assert.equal(wInfo.value, clockOf(w.card._delayAt));
  assert.ok(wInfo.title.endsWith(clockOf(w.card._delayAt + 3900000)), wInfo.title);
  assert.equal(wInfo.secs % 60, 0);
  await w.card._start();
  const sent = plain(wm.calls[0]);
  assert.deepEqual(sent.slice(0, 2), ["home_connect", "start_selected_program"]);
  // wait + length, as worked out just before (a minute later at most, if one ticked over in between)
  assert.ok([wInfo.secs, wInfo.secs - 60].includes(sent[2].b_s_h_common_option_finish_in_relative));
  assert.equal(sent[2].device_id, "a1");
  // A number in half-hour steps: the end shown is the one sent, rounded up to the step.
  const coarse = hcCloud("washer", "ready", "3900");
  coarse.states["number.wm_finish_in_relative"].attributes.step = 1800;
  const cc = render(coarse);
  cc.card._stepDelay(1);
  const info = cc.card._delayInfo();
  assert.ok(info.secs >= info.wait + info.length && info.secs - (info.wait + info.length) < 1800, "rounded up to the step");
  assert.equal(info.secs % 1800, 0);
  // The start shown and the end in the tooltip are the ones sent: the end is the start plus the program's length.
  const shownStart = Date.now() + (info.secs - info.length) * 1000;
  assert.ok([clockOf(shownStart), clockOf(shownStart - 60000)].includes(info.value), info.value);
  assert.ok(info.title.endsWith(clockOf(shownStart + 3900000)) || info.title.endsWith(clockOf(shownStart + 3840000)), info.title);
  // Never above the number's maximum, once rounded: + stops before it.
  const capped = hcCloud("washer", "ready", "3900");
  capped.states["number.wm_finish_in_relative"].attributes.step = 1800;
  capped.states["number.wm_finish_in_relative"].attributes.max = 8000;
  const cp = render(capped);
  for (let i = 0; i < 6; i++) cp.card._stepDelay(1);
  const cInfo = cp.card._delayInfo();
  assert.ok(cInfo.secs <= 7200, `${cInfo.secs} within the maximum`);
  assert.match(cp.card._delayHtml(), /data-dir="1"[^>]*disabled/, "+ off at the maximum");
  // Capped by the longest delay, the start sits on a whole minute: the time shown does not move from one minute to the next.
  assert.equal(cp.card._delayAt % 60000, 0);
  // A longest delay that is not whole minutes (a dishwasher's number in seconds): + stops at the last whole minute.
  const odd = hcCloud("dishwasher", "ready", "0");
  odd.states["number.dw_start_in_relative"].attributes.max = 3630;
  const od = render(odd);
  for (let i = 0; i < 4; i++) od.card._stepDelay(1);
  const plusOff = (html) => /data-dir="1"[^>]*disabled/.test(html);
  assert.ok(plusOff(od.card._delayHtml()), "+ disabled at the capped minute");
  // Back to ready after a cancelled delayed start: the number changed before (the old countdown), no row
  const cancelled = hcCloud("washer", "ready", "5000");
  cancelled.states["number.wm_finish_in_relative"].last_changed = new Date(Date.now() - 120000).toISOString();
  cancelled.states["sensor.wm_operation_state"].last_changed = new Date(Date.now() - 30000).toISOString();
  assert.doesNotMatch(render(cancelled).html, /stepper delay/);
  // The program's length set again (a program chosen, switched off and on): the row is back
  cancelled.states["number.wm_finish_in_relative"].last_changed = new Date(Date.now() - 10000).toISOString();
  assert.match(render(cancelled).html, /stepper delay/);
  // Both restored at a restart of Home Assistant, the number a few seconds first: still offered
  cancelled.states["number.wm_finish_in_relative"].last_changed = new Date(Date.now() - 33000).toISOString();
  assert.match(render(cancelled).html, /stepper delay/);
  // After a program the number keeps the old delay until the washer is switched off and on: no row while finished.
  assert.doesNotMatch(render(hcCloud("washer", "finished", "4560")).html, /stepper delay/);
  // No start_selected_program (older Home Assistant), remote start off or no delay number: no row.
  const old = hcCloud("dishwasher");
  old.services = {};
  assert.doesNotMatch(render(old).html, /stepper delay/);
  const remoteOff = hcCloud("dishwasher");
  remoteOff.states["binary_sensor.dw_remote_start"] = st("off");
  assert.doesNotMatch(render(remoteOff).html, /stepper delay/);
  const noNumber = hcCloud("dishwasher");
  delete noNumber.states["number.dw_start_in_relative"];
  assert.doesNotMatch(render(noNumber).html, /stepper delay/);
  // No Start button (no active program select): no delay row either.
  const noStart = hcCloud("dishwasher");
  delete noStart.states["select.dw_active_program"];
  delete noStart.entities["select.dw_active_program"];
  const ns = render(noStart).html;
  assert.doesNotMatch(ns, /data-action="start"/);
  assert.doesNotMatch(ns, /stepper delay/);
});

test("Home Connect (core): a delayed start shows when it starts from its delay number, not 0 % (#127)", () => {
  const clock = (ms) => new Date(ms).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });
  const dw = hcCloud("dishwasher", "delayedstart", "3600");
  const set = Date.now() - 600000;
  dw.states["number.dw_start_in_relative"].last_changed = new Date(set).toISOString();
  const { html } = render(dw);
  assert.doesNotMatch(html, /<small> %<\/small>/, "no bar at 0 %");
  assert.ok(html.includes(`data-tick="start">Starts at ${clock(set + 3600000)}`), "starts an hour after it was set");
  assert.doesNotMatch(html, /stepper delay/, "no delay row while it waits");
  // The same delay sent again: the number kept its value (and its old last_changed), the appliance went into delayed
  // start 10 minutes ago — that is when it was set.
  const again = hcCloud("dishwasher", "delayedstart", "3600");
  again.states["number.dw_start_in_relative"].last_changed = new Date(Date.now() - 86400000).toISOString();
  again.states["sensor.dw_operation_state"].last_changed = new Date(set).toISOString();
  assert.ok(render(again).html.includes(`data-tick="start">Starts at ${clock(set + 3600000)}`), "counted from the delayed start");
  // The mini card too: when it starts, no bar at 0 %.
  const m = render(dw, {}, SmartApplianceMiniCard).html;
  assert.doesNotMatch(m, /class="mbar"/);
  assert.ok(m.includes(`data-tick="start">Starts at ${clock(set + 3600000)}`));
  // A washer set by its end (#133): its "finish in" counts down to the end while it waits — when it ends, no bar at 0 %.
  const wm = hcCloud("washer", "delayedstart", "5580");
  const wSet = Date.now() - 30000;
  wm.states["number.wm_finish_in_relative"].last_changed = new Date(wSet).toISOString();
  const w = render(wm).html;
  assert.doesNotMatch(w, /<small> %<\/small>/);
  assert.ok(w.includes(`data-tick="ends">Ends at ${clock(wSet + 5580000)}`), "ends when its countdown does");
  assert.doesNotMatch(w, /stepper delay/);
  // Just gone into delayed start, the number not refreshed yet (still the program's length, changed before): no end.
  // The card still shows the wait, not a bar at 0 % (full and mini card).
  const stale = hcCloud("washer", "delayedstart", "3900");
  stale.states["number.wm_finish_in_relative"].last_changed = new Date(Date.now() - 600000).toISOString();
  stale.states["sensor.wm_operation_state"].last_changed = new Date(Date.now() - 5000).toISOString();
  const sh = render(stale).html;
  assert.doesNotMatch(sh, /data-tick="ends">Ends at/);
  assert.doesNotMatch(sh, /<small> %<\/small>/, "no bar while the end is not known yet");
  assert.match(sh, /Delayed start/);
  assert.doesNotMatch(render(stale, {}, SmartApplianceMiniCard).html, /class="mbar"/);
  // Not even from a finish time sensor still giving the program's length from now (full and mini card).
  stale.states["sensor.wm_program_finish_time"] = st(new Date(Date.now() + 3900000).toISOString(), { device_class: "timestamp" });
  assert.doesNotMatch(render(stale).html, /Ends at/);
  assert.doesNotMatch(render(stale, {}, SmartApplianceMiniCard).html, /Ends at/);
  // Changed more than a second before the state: an earlier value, not the countdown yet.
  const early = hcCloud("washer", "delayedstart", "3900");
  const eSet = Date.now() - 20000;
  early.states["number.wm_finish_in_relative"].last_changed = new Date(eSet).toISOString();
  early.states["sensor.wm_operation_state"].last_changed = new Date(eSet + 1500).toISOString();
  assert.doesNotMatch(render(early).html, /Ends at/);
  // Changed within a second before the state (both events of the same update): it counts.
  const near = hcCloud("washer", "delayedstart", "5580");
  const nSet = Date.now() - 20000;
  near.states["number.wm_finish_in_relative"].last_changed = new Date(nSet).toISOString();
  near.states["sensor.wm_operation_state"].last_changed = new Date(nSet + 500).toISOString();
  assert.ok(render(near).html.includes(`data-tick="ends">Ends at ${clock(nSet + 5580000)}`));
  // A countdown that has not ticked for a while (a missed update): the end it gives still holds.
  const old = hcCloud("washer", "delayedstart", "5580");
  const oSet = Date.now() - 300000;
  old.states["number.wm_finish_in_relative"].last_changed = new Date(oSet).toISOString();
  old.states["sensor.wm_operation_state"].last_changed = new Date(oSet - 60000).toISOString();
  assert.ok(render(old).html.includes(`data-tick="ends">Ends at ${clock(oSet + 5580000)}`));
  // A finish time sensor still giving the program's length from now: the number's end wins while it waits.
  const sensor = hcCloud("washer", "delayedstart", "5580");
  sensor.states["number.wm_finish_in_relative"].last_changed = new Date(wSet).toISOString();
  sensor.states["sensor.wm_program_finish_time"] = st(new Date(Date.now() + 3900000).toISOString(), { device_class: "timestamp" });
  assert.ok(render(sensor).html.includes(`data-tick="ends">Ends at ${clock(wSet + 5580000)}`));
  // The mini card too: when it ends, no bar at 0 %.
  const wmini = render(wm, {}, SmartApplianceMiniCard).html;
  assert.doesNotMatch(wmini, /class="mbar"/);
  assert.ok(wmini.includes(`Ends at ${clock(wSet + 5580000)}`));
  // The number gone while it waits (remote start switched off): the wait, no end from the finish time sensor, no bar
  const gone = hcCloud("washer", "delayedstart", "5580");
  gone.states["number.wm_finish_in_relative"] = { ...gone.states["number.wm_finish_in_relative"], state: "unavailable" };
  gone.states["sensor.wm_program_finish_time"] = st(new Date(Date.now() + 3900000).toISOString(), { device_class: "timestamp" });
  const gh = render(gone).html;
  assert.doesNotMatch(gh, /Ends at/);
  assert.doesNotMatch(gh, /<small> %<\/small>/);
  assert.doesNotMatch(render(gone, {}, SmartApplianceMiniCard).html, /class="mbar"/);
  // Running, the number stays at the old delay: the end is the finish time sensor's, not one read from the number.
  const run = hcCloud("washer", "run", "4560");
  run.states["number.wm_finish_in_relative"].last_changed = new Date(Date.now() - 3600000).toISOString();
  const rEnd = Date.now() + 1800000;
  run.states["sensor.wm_program_finish_time"] = st(new Date(rEnd).toISOString(), { device_class: "timestamp" });
  const rh = render(run).html;
  assert.ok(rh.includes(clock(rEnd)), "the finish time sensor's end");
  assert.ok(!rh.includes(clock(Date.now() - 3600000 + 4560000)) || clock(rEnd) === clock(Date.now() - 3600000 + 4560000));
});

test("Home Connect Local: ready shows the program picker and options, Start presses its button", async () => {
  const hass = hcLocal("ready", "on");
  const { card, html } = render(hass);
  assert.match(html, /data-select="select.bosch_dishwasher_program"/);
  assert.match(html, /data-toggle="switch.bosch_dishwasher_half_load"/);
  assert.doesNotMatch(html, /child_lock|water_hardness/, "appliance settings are not program options");
  assert.doesNotMatch(html, /data-select="select.bosch_dishwasher_power_state"/, "the power select repeats the On/Off button");
  // More than two power states: no power switch, the select is the only way to set them and stays an option
  const fridge = device("homeconnect_ws", { manufacturer: "Siemens", model: "Refrigerator" }, [
    ["sensor.fridge_operation_state", "ready", { options: OP_OPTIONS }, { translation_key: "sensor_operation_state" }],
    ["select.fridge_power_state", "on", { options: ["standby", "mainsoff", "on", "off"] }, { translation_key: "select_power_state" }],
  ]);
  assert.match(render(fridge).html, /data-select="select.fridge_power_state"/);
  assert.match(html, /Door open/);
  card._start();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.bosch_dishwasher_start_program" }]);
});

test("LG ThinQ: type in the model, step as status, Start through the operation select", async () => {
  const hass = device("lg_thinq", { manufacturer: "LGE", model: "DLEX4000 (DEVICE_DRYER)" }, [
    ["sensor.dryer_current_status", "initial", { options: ["power_off", "initial", "drying", "end"] }, { translation_key: "current_state" }],
    ["sensor.dryer_remaining_time", inMinutes(20), { device_class: "timestamp" }, { translation_key: "remain" }],
    ["select.dryer_operation", "stop", { options: ["start", "stop", "power_off"] }, { translation_key: "operation_mode" }],
    ["binary_sensor.dryer_remote_start", "on", {}, { translation_key: "remote_control_enabled" }],
  ]);
  assert.equal(hcKindOf(hass, "a1"), "dryer");
  const { card, html } = render(hass);
  assert.match(html, /data-action="start"/);
  card._start();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["select", "select_option", { entity_id: "select.dryer_operation", option: "start" }]);
  hass.states["sensor.dryer_current_status"] = st("drying", { options: ["power_off", "initial", "drying", "end"] });
  const running = render(hass).html;
  assert.match(running, /class="picture st-run running"/);
  assert.match(running, /data-action="stop"/, "Stop is the select's stop option");
  assert.equal(hcNormState("lg_thinq", "end"), "finished");
  assert.equal(hcNormState("lg_thinq", "power_off"), "off");
});

test("LG ThinQ dryer: on while its state says so, power switch stuck off, write-only operation select (#149)", async () => {
  const ops = { options: ["start", "stop", "power_off", "wake_up"] };
  const hass = device("lg_thinq", { manufacturer: "LGE", model: "RH90V9_WW (DEVICE_DRYER)" }, [
    ["sensor.dryer_current_status", "running", { options: ["power_off", "initial", "running", "end"] }, { translation_key: "current_state" }],
    ["sensor.dryer_remaining_time", inMinutes(40), { device_class: "timestamp" }, { translation_key: "remain" }],
    ["sensor.dryer_total", "150", { unit_of_measurement: "min" }, { translation_key: "total" }],
    ["select.dryer_operation", "unknown", ops, { translation_key: "operation_mode" }],
    ["switch.dryer_power", "off", {}, { translation_key: "operation_power" }],
    ["binary_sensor.dryer_remote_start", "on", {}, { translation_key: "remote_control_enabled" }],
  ]);
  const { card, html } = render(hass);
  assert.match(html, /class="power on"/, "on while a program runs, whatever the switch says");
  assert.match(html, /data-action="stop"/, "Stop through the write-only select");
  card._power();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["switch", "turn_off", { entity_id: "switch.dryer_power" }]);
  hass.states["sensor.dryer_current_status"] = st("initial", { options: ["power_off", "initial", "running", "end"] });
  const ready = render(hass);
  assert.match(ready.html, /data-action="start"/, "Start through the write-only select");
  ready.card._start();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[1]), ["select", "select_option", { entity_id: "select.dryer_operation", option: "start" }]);
  hass.states["select.dryer_operation"] = st("unavailable", ops);
  assert.doesNotMatch(render(hass).html, /data-action="start"/, "not while the select is unavailable");
  hass.states["sensor.dryer_current_status"] = st("power_off", { options: ["power_off", "initial", "running", "end"] });
  assert.match(render(hass).html, /class="power"/, "off when its state says power_off and the switch is off");
  hass.states["switch.dryer_power"] = st("on");
  const lag = render(hass);
  assert.match(lag.html, /class="power on"/, "on as soon as the switch is, the state lagging behind");
  lag.card._power();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls.at(-1)), ["switch", "turn_off", { entity_id: "switch.dryer_power" }]);
});

const electrolux = (state = "running", rows = []) =>
  device("electrolux", { name: "Dishwasher", manufacturer: "ELECTROLUX", model: "911434654" }, [
    ["sensor.dishwasher_appliance_state", state,
      { device_class: "enum", options: ["alarm", "delayed_start", "end_of_cycle", "idle", "off", "paused", "ready_to_start", "running"] },
      { translation_key: "appliance_state" }],
    ["sensor.dishwasher_cycle_phase", "mainwash", { device_class: "enum", options: ["prewash", "mainwash", "hotrinse", "ado_drying"] },
      { translation_key: "cycle_phase" }],
    ["sensor.dishwasher_remote_control", "enabled", { device_class: "enum", options: ["disabled", "enabled", "temporary_locked"] },
      { translation_key: "remote_control" }],
    ["select.dishwasher_program", "eco", { options: ["eco", "auto", "intensive", "quick"] }, { translation_key: "care_program" }],
    ["binary_sensor.dishwasher_connection_state", "on", { device_class: "connectivity" }, { translation_key: "connection_state", entity_category: "diagnostic" }],
    ["binary_sensor.dishwasher_door_state", "off", { device_class: "door" }, { translation_key: "door_state" }],
    ["button.dishwasher_start", "unknown", {}, { translation_key: "start" }],
    ["button.dishwasher_pause", "unknown", {}, { translation_key: "pause" }],
    ["button.dishwasher_resume", "unknown", {}, { translation_key: "resume" }],
    ["button.dishwasher_stop", "unknown", {}, { translation_key: "stop" }],
    ...rows,
  ]);

test("Electrolux dishwasher: state, phase, finish time, Start / Pause / Resume, Stop only when paused (#148)", async () => {
  const hass = electrolux("running", [
    ["sensor.dishwasher_end_at", inMinutes(95), { device_class: "timestamp" }, { translation_key: "end_at" }],
  ]);
  assert.equal(hcKindOf(hass, "a1"), "dishwasher");
  assert.equal(hcBrand(hass.devices.a1).name, "Electrolux");
  const { card, html } = render(hass);
  assert.equal(card._r.platform, "electrolux");
  assert.match(html, /class="picture st-run running ph-wash"/);
  assert.match(html, /<span class="state-big">Mainwash<\/span>/, "the cycle phase while it runs");
  assert.match(html, /data-tick="time">Ends at [^<]*1 hr 3[45] min left</, "the finish time");
  assert.doesNotMatch(html, /<small> %/, "no progress without a reliable one");
  assert.match(html, /data-action="pause"/);
  assert.doesNotMatch(html, /data-action="stop"/, "Electrolux only stops a paused program");
  hass.states["sensor.dishwasher_appliance_state"] = st("paused", hass.states["sensor.dishwasher_appliance_state"].attributes);
  const paused = render(hass);
  assert.match(paused.html, /data-action="resume"/);
  assert.match(paused.html, /data-action="stop"/);
  // Ready, remote control enabled: Start presses its button.
  hass.states["sensor.dishwasher_appliance_state"] = st("ready_to_start", hass.states["sensor.dishwasher_appliance_state"].attributes);
  const ready = render(hass);
  assert.match(ready.html, /data-select="select.dishwasher_program"/, "the program picker");
  assert.match(ready.html, /data-action="start"(?![^>]*disabled)/);
  ready.card._start();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls.at(-1)), ["button", "press", { entity_id: "button.dishwasher_start" }]);
  // Finished: no Start, Electrolux only starts a ready appliance.
  hass.states["sensor.dishwasher_appliance_state"] = st("end_of_cycle", hass.states["sensor.dishwasher_appliance_state"].attributes);
  assert.doesNotMatch(render(hass).html, /data-action="start"/);
  hass.states["sensor.dishwasher_appliance_state"] = st("ready_to_start", hass.states["sensor.dishwasher_appliance_state"].attributes);
  // Remote control disabled or temporarily locked: no command, the hint says why.
  for (const rc of ["disabled", "temporary_locked"]) {
    hass.states["sensor.dishwasher_remote_control"] = st(rc, hass.states["sensor.dishwasher_remote_control"].attributes);
    assert.match(render(hass).html, /data-action="start" disabled/, rc);
  }
  hass.states["sensor.dishwasher_appliance_state"] = st("paused", hass.states["sensor.dishwasher_appliance_state"].attributes);
  const locked = render(hass).html;
  assert.match(locked, /data-action="resume" disabled/);
  assert.match(locked, /data-action="stop" disabled/);
  assert.match(locked, /class="hint">.*Remote start disabled/);
  hass.states["sensor.dishwasher_remote_control"] = st("enabled", hass.states["sensor.dishwasher_remote_control"].attributes);
  // Disconnected.
  hass.states["binary_sensor.dishwasher_connection_state"] = st("off", { device_class: "connectivity" });
  assert.doesNotMatch(render(hass).html, /data-action="start"/);
});

test("Electrolux: a delayed start shows its start, Pause cancels it (#148)", () => {
  const hass = electrolux("delayed_start", [
    ["sensor.dishwasher_start_at", inMinutes(120), { device_class: "timestamp" }, { translation_key: "start_at" }],
    ["sensor.dishwasher_time_left", "1.5", { device_class: "duration", unit_of_measurement: "h" }, { translation_key: "time_left" }],
  ]);
  const { card, html } = render(hass);
  assert.match(html, /data-tick="start">Starts at /);
  assert.match(html, /data-action="pause"/, "Pause, then Stop, cancels the delayed start");
  assert.doesNotMatch(html, /data-action="stop"/);
  const end = card._tickInfo.finish.getTime() - Date.now();
  assert.ok(Math.abs(end - 210 * 60000) < 5000, `it ends its time left after the start (${end / 60000})`);
});

test("Electrolux: finish time from the time left in hours, states, laundry types (#148)", () => {
  const hass = electrolux("running", [
    ["sensor.dishwasher_time_left", "1.5", { device_class: "duration", unit_of_measurement: "h" }, { translation_key: "time_left" }],
  ]);
  const { card } = render(hass);
  const left = card._tickInfo.finish.getTime() - Date.now();
  assert.ok(Math.abs(left - 90 * 60000) < 5000, "1.5 h left");
  const map = { off: "off", idle: "ready", ready_to_start: "ready", delayed_start: "delayedstart", running: "run",
    paused: "pause", end_of_cycle: "finished", alarm: "error" };
  for (const [raw, norm] of Object.entries(map)) assert.equal(hcNormState("electrolux", raw), norm, raw);
  const laundry = (rows) => device("electrolux", { manufacturer: "AEG", model: "914550713" }, rows);
  const temp = ["select.washer_temperature", "40_celsius", { options: ["cold", "40_celsius"] }, { translation_key: "temperature" }];
  assert.equal(hcKindOf(laundry([temp]), "a1"), "washer");
  assert.equal(hcKindOf(laundry([temp, ["sensor.washer_cycle_phase", "wash", { options: ["wash", "spin", "dry"] }, { translation_key: "cycle_phase" }]]), "a1"), "washer_dryer");
  assert.equal(hcKindOf(laundry([["sensor.dryer_cycle_phase", "dry", { options: ["dry", "cool", "anticrease"] }, { translation_key: "cycle_phase" }]]), "a1"), "dryer");
  assert.equal(hcKindOf(laundry([["select.dw_program", "eco", { options: ["eco", "auto"] }, { translation_key: "care_program" }]]), "a1"), "dishwasher");
  assert.equal(hcKindOf(laundry([["select.td_program", "cotton", { options: ["cotton", "eco"] }, { translation_key: "care_program" }]]), "a1"), "dryer");
  assert.equal(hcKindOf(laundry([["select.x_program", "eco", { options: ["eco"] }, { translation_key: "care_program" }],
    ["sensor.x_cycle_phase", "wash", { options: ["wash", "spin"] }, { translation_key: "cycle_phase" }]]), "a1"), null, "phases saying neither: `kind` decides");
  assert.equal(hcKindOf(laundry([["select.oven_program", "bake", { options: ["bake"] }, { translation_key: "oven_program" }]]), "a1"), null, "ovens left out");
  assert.equal(hcBrand({ manufacturer: "AEG" }).name, "AEG");
});

test("SmartThings: machine and job states, start, pause and stop on the operating state select", async () => {
  const hass = device("smartthings", { manufacturer: "Samsung Electronics", model: "WW90T" }, [
    ["sensor.washer_machine_state", "run", { options: ["pause", "run", "stop"] }, { translation_key: "washer_machine_state" }],
    ["sensor.washer_job_state", "rinse", {}, { translation_key: "washer_job_state" }],
    ["sensor.washer_completion_time", inMinutes(45), { device_class: "timestamp" }, { translation_key: "completion_time" }],
    ["sensor.washer_progress", "40", { unit_of_measurement: "%" }, { translation_key: "washer_progress" }],
    ["select.washer", "run", { options: ["run", "pause", "stop"] }, { translation_key: "operating_state" }],
    ["binary_sensor.washer_remote_control", "on", {}, { translation_key: "remote_control" }],
  ]);
  assert.equal(hcKindOf(hass, "a1"), "washer");
  const { card, html } = render(hass);
  assert.match(html, /40<small> %/);
  assert.match(html, /Rinse/);
  assert.match(html, /title="Samsung"/);
  assert.match(html, /data-action="pause"/);
  card._send("pause");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["select", "select_option", { entity_id: "select.washer", option: "pause" }]);
  assert.equal(hcNormState("smartthings", "stop", "finish"), "finished");
  assert.equal(hcNormState("smartthings", "run", "delay_wash"), "delayedstart");
});

const localOven = (machine = "active", cavity = "cooking", finish = "unknown") =>
  device("localthings", { manufacturer: "Samsung", model: "NV7B4445VAK", name: "Samsung Oven (NV7B4445VAK)" }, [
    ["sensor.samsung_oven_machine_state", machine, { device_class: "enum", options: ["idle", "active", "pause"] }, { translation_key: "machine_state" }],
    ["sensor.samsung_oven_cavity_state", cavity, { device_class: "enum", options: ["ready", "preheat", "cooking", "finish"] }, { translation_key: "oven_state" }],
    ["sensor.samsung_oven_progress", "1", { unit_of_measurement: "%" }, { translation_key: "progress_percentage" }],
    ["sensor.samsung_oven_finish_time", finish, { device_class: "timestamp" }, { translation_key: "finish_time" }],
    ["sensor.samsung_oven_temperature", "180", { device_class: "temperature", unit_of_measurement: "°C" }, { translation_key: "current_temp_c" }],
    ["number.samsung_oven_setpoint", "200", { device_class: "temperature", unit_of_measurement: "°C" }, { translation_key: "oven_setpoint" }],
    ["select.samsung_oven_mode", "Convection", { options: ["NoOperation", "Bake", "Convection"] }, { translation_key: "oven_mode" }],
    ["binary_sensor.samsung_oven_door", "off", { device_class: "door" }, { translation_key: "door_open" }],
    ["binary_sensor.samsung_oven_remote_control", "on", { device_class: "connectivity" }, { translation_key: "remote_control" }],
    ["button.samsung_oven_stop", "unknown", {}, { translation_key: "stop" }],
    ["switch.samsung_oven_lamp", "off", {}, { translation_key: "lamp" }],
    ["switch.samsung_oven_sound", "on", {}, { translation_key: "sound", entity_category: "config" }],
  ]);

test("LocalThings oven: type from the device name, cavity state as status, no percentage without a timer, Stop pressed", async () => {
  const hass = localOven();
  assert.equal(hcKindOf(hass, "a1"), "oven");
  const { card, html } = render(hass);
  assert.match(html, /class="picture st-run running"/);
  assert.match(html, /Cooking/);
  assert.doesNotMatch(html, /<small> %/, "the stuck percentage is not shown");
  assert.match(html, /Door closed/);
  assert.match(html, /title="Samsung"/);
  card._send("stop");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.samsung_oven_stop" }]);
});

test("LocalThings oven: a timed cook shows its progress, finish is held, settings are no options", () => {
  const timed = localOven("active", "cooking", inMinutes(30));
  timed.states["sensor.samsung_oven_progress"] = st("50", { unit_of_measurement: "%" });
  assert.match(render(timed).html, /50<small> %/);
  const done = localOven("idle", "finish");
  assert.equal(hcNormState("localthings", "idle", "finish"), "finished");
  const { html } = render(done);
  assert.match(html, /st-finished/);
  const ready = render(localOven("idle", "ready")).html;
  assert.match(ready, /data-select="select.samsung_oven_mode"/);
  assert.match(ready, /data-toggle="switch.samsung_oven_lamp"/);
  assert.doesNotMatch(ready, /switch.samsung_oven_sound/, "config switches are settings, not options");
  assert.doesNotMatch(ready, /data-action="settings"/, "the Settings window is for washers and dryers only (#137)");
});

test("LocalThings washer: cycle select keyed by its table, progress step, pause, resume with Start", async () => {
  const hass = device("localthings", { manufacturer: "Samsung", model: "WW90T", name: "Samsung Washer (WW90T)" }, [
    ["sensor.washer_machine_state", "pause", { options: ["idle", "active", "pause"] }, { translation_key: "machine_state" }],
    ["sensor.washer_progress", "rinse", { device_class: "enum" }, { translation_key: "progress" }],
    ["sensor.washer_progress_percentage", "40", { unit_of_measurement: "%" }, { translation_key: "progress_percentage" }],
    ["sensor.washer_finish_time", inMinutes(45), { device_class: "timestamp" }, { translation_key: "finish_time" }],
    ["sensor.washer_completion_minutes", "45", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "completion_minutes" }],
    ["select.washer_cycle", "1C", { options: ["1B", "1C"] }, { translation_key: "washer_cycle_table_02" }],
    ["button.washer_start", "unknown", {}, { translation_key: "start" }],
    ["button.washer_pause", "unknown", {}, { translation_key: "pause" }],
    ["button.washer_stop", "unknown", {}, { translation_key: "stop" }],
  ]);
  assert.equal(hcKindOf(hass, "a1"), "washer");
  const { card, html } = render(hass);
  assert.match(html, /40<small> %/);
  assert.match(html, /data-action="resume"/);
  card._send("resume");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.washer_start" }]);
  hass.states["sensor.washer_machine_state"] = st("active", { options: ["idle", "active", "pause"] });
  assert.match(render(hass).html, /Rinse/);
  assert.equal(hcNormState("localthings", "active", "delaywash"), "delayedstart");
});

// LocalThings washer with auto dosing (#137): program options and settings both `config`, water meter, dosing alerts.
const localWasher = (machine = "idle", extra = []) =>
  device("localthings", { manufacturer: "Samsung", model: "WW11BB944", name: "Samsung Washer (WW11BB944)" }, [
    ["sensor.washer_machine_state", machine, { options: ["idle", "active", "pause"] }, { translation_key: "machine_state" }],
    ["select.washer_cycle", "1C", { options: ["1B", "1C"] }, { translation_key: "washer_cycle_table_02", entity_category: "config" }],
    ["switch.washer_power", "on", {}, { translation_key: "power_switch" }],
    ["button.washer_start", "unknown", {}, { translation_key: "start" }],
    ["select.washer_wash_temperature", "40", { options: ["cold", "40", "60"] }, { translation_key: "wash_temperature", entity_category: "config" }],
    ["select.washer_spin_speed", "1200", { options: ["800", "1200"] }, { translation_key: "spin_speed", entity_category: "config" }],
    ["select.washer_rinse_cycles", "2", { options: ["1", "2", "3"] }, { translation_key: "rinse_cycles", entity_category: "config" }],
    ["switch.washer_pre_wash", "off", {}, { translation_key: "pre_wash" }],
    ["switch.washer_bubble_soak", "on", {}, { translation_key: "bubble_soak" }],
    ["select.washer_detergent_quantity", "Standard", { options: ["Less", "Standard", "More"] }, { translation_key: "detergent_quantity", entity_category: "config" }],
    ["select.washer_softener_quantity", "Standard", { options: ["Less", "Standard", "More"] }, { translation_key: "softener_quantity", entity_category: "config" }],
    ["switch.washer_auto_detergent", "on", {}, { translation_key: "auto_detergent", entity_category: "config" }],
    ["sensor.washer_water_consumption", "1200.5", { device_class: "water", unit_of_measurement: "L", state_class: "total_increasing" }, { translation_key: "water_liters" }],
    ["binary_sensor.washer_detergent_low", "off", { device_class: "problem" }, { translation_key: "detergent_low" }],
    ["binary_sensor.washer_softener_low", "off", { device_class: "problem" }, { translation_key: "softener_low" }],
    ["sensor.washer_alarm_code", "none", {}, { translation_key: "alarm_code", entity_category: "diagnostic" }],
    ...extra,
  ]);

test("LocalThings washer (#137): program options inline, dosing and other settings in the Settings window", async () => {
  const hass = localWasher();
  const { card, html } = render(hass);
  for (const id of ["select.washer_wash_temperature", "select.washer_spin_speed", "select.washer_rinse_cycles"]) {
    assert.match(html, new RegExp(`data-select="${id}"`), `${id} is a program option`);
  }
  assert.match(html, /data-toggle="switch.washer_pre_wash"/);
  assert.match(html, /data-toggle="switch.washer_bubble_soak"/);
  assert.doesNotMatch(html, /washer_detergent_quantity|washer_auto_detergent/, "settings stay out of the options");
  assert.doesNotMatch(html, /data-select="select.washer_cycle"[^>]*>[\s\S]*data-select="select.washer_cycle"/, "the cycle picker is not repeated");
  assert.match(html, /data-action="settings"/);
  assert.doesNotMatch(html, /role="dialog"/);

  card._onClick({ composedPath: () => [{ dataset: { action: "settings" } }] });
  const open = card.shadowRoot.innerHTML;
  const sheet = open.slice(open.indexOf('role="dialog"'));
  assert.match(sheet, /data-select="select.washer_detergent_quantity"/);
  assert.match(sheet, /data-select="select.washer_softener_quantity"/);
  assert.match(sheet, /data-toggle="switch.washer_auto_detergent"/);
  assert.doesNotMatch(sheet, /washer_wash_temperature|washer_cycle"|washer_power/, "only settings in the window");
  card._onChange({ target: { dataset: { select: "select.washer_detergent_quantity" }, value: "More", blur() {} } });
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls.at(-1)), ["select", "select_option", { entity_id: "select.washer_detergent_quantity", option: "More" }]);

  card._onClick({ composedPath: () => [{ dataset: { action: "settings_close" } }] });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /role="dialog"/);
  // Leaving the page closes it.
  card._onClick({ composedPath: () => [{ dataset: { action: "settings" } }] });
  card.disconnectedCallback();
  card.hass = hass;
  assert.doesNotMatch(card.shadowRoot.innerHTML, /role="dialog"/);
  // Hidden with show_settings: false, and while a cycle runs.
  assert.doesNotMatch(render(localWasher(), { show_settings: false }).html, /data-action="settings"/);
  assert.doesNotMatch(render(localWasher("active")).html, /data-action="settings"/);
});

test("LocalThings washer (#137): dosing alerts, alarm codes, and the water a cycle used", async () => {
  const hass = localWasher("idle");
  assert.doesNotMatch(render(hass).html, /Detergent low|Softener low|Alarm:/);
  hass.states["binary_sensor.washer_detergent_low"] = st("on", { device_class: "problem" });
  hass.states["binary_sensor.washer_softener_low"] = st("on", { device_class: "problem" });
  hass.states["sensor.washer_alarm_code"] = st("DispenserOpen, DoorA_Opened");
  const html = render(hass).html;
  assert.match(html, /Detergent low/);
  assert.match(html, /Softener low/);
  assert.match(html, /Alarm: Dispenser open, Door A opened/);

  const now = Date.now() / 1000;
  const calls = [];
  const washing = localWasher("active");
  washing.callWS = (msg) => {
    calls.push(msg);
    return Promise.resolve({
      "sensor.washer_machine_state": [{ s: "idle", lu: now - 9000 }, { s: "active", lu: now - 3600 }],
      "sensor.washer_water_consumption": [{ s: "1150", lu: now - 7200 }, { s: "1180", lu: now - 1800 }],
    });
  };
  const { card } = render(washing);
  await new Promise((r) => setTimeout(r));
  const m = card.shadowRoot.innerHTML.match(/mdi:water"><\/ha-icon>([^<]*)/);
  assert.equal(m?.[1].trim(), "This cycle: 51 L");
  assert.deepEqual([...calls[0].entity_ids], ["sensor.washer_machine_state", "sensor.washer_water_consumption"]);
  assert.doesNotMatch(render(localWasher("active"), { show_water: false }).html, /mdi:water"/);
});

test("LocalThings fridge (#137): no Settings window, its rapid fridge and rapid freezing switches are super modes", () => {
  const hass = ltFridge();
  hass.config = { unit_system: { temperature: "°C" } };
  const add = (id, state, tk) => {
    hass.states[id] = st(state);
    hass.entities[id] = { entity_id: id, device_id: "a1", platform: "localthings", translation_key: tk, entity_category: "config" };
  };
  add("switch.fridge_rapid_fridge", "on", "rapid_fridge");
  add("switch.fridge_rapid_freezing", "off", "rapid_freezing");
  add("switch.fridge_vacation_mode", "off", "vacation_mode");
  const html = render(hass).html;
  assert.doesNotMatch(html, /data-action="settings"/);
  assert.doesNotMatch(html, /fridge_vacation_mode/, "its other settings stay out of the card");
  assert.match(html, /data-toggle="switch.fridge_rapid_fridge"/);
  assert.match(html, /data-toggle="switch.fridge_rapid_freezing"/);
  assert.match(html, /Super cooling/, "rapid fridge on: the fridge is at work");
});

test("Settings window (#137): Tab and Shift+Tab go round its own controls", () => {
  const { card } = render(localWasher());
  card._settingsOpen = true;
  const focused = [];
  const el = (name) => ({ name, focus() { focused.push(name); } });
  const close = el("close"), qty = el("qty"), auto = el("auto"), behind = el("start");
  card.shadowRoot.querySelector = (sel) => (sel === ".sheet" ? { querySelectorAll: () => [close, qty, auto] } : null);
  const tab = (shiftKey, active) => {
    card.shadowRoot.activeElement = active;
    let prevented = false;
    card._trapFocus({ key: "Tab", shiftKey, preventDefault() { prevented = true; } });
    return prevented;
  };
  assert.equal(tab(false, auto), true);
  assert.equal(tab(true, close), true);
  assert.equal(tab(false, behind), true);
  assert.deepEqual(focused, ["close", "auto", "close"]);
  assert.equal(tab(false, qty), false, "inside, the browser moves on by itself");
});

test("Whirlpool: washer cycle steps run, no controls, brand option for a Maytag", () => {
  const hass = device("whirlpool", { manufacturer: "Whirlpool" }, [
    ["sensor.washer_state", "cycle_spinning", {}, { translation_key: "washer_state" }],
    ["sensor.washer_end_time", inMinutes(12), { device_class: "timestamp" }, { translation_key: "end_time" }],
    ["binary_sensor.washer_door", "off", { device_class: "door" }],
  ]);
  assert.equal(hcKindOf(hass, "a1"), "washer");
  const { html } = render(hass, { brand: "maytag" });
  assert.match(html, /class="picture st-run running ph-spin"/);
  assert.doesNotMatch(html, /data-action="(start|pause|stop)"/);
  assert.match(html, /title="Maytag"/);
  assert.equal(hcNormState("whirlpool", "complete"), "finished");
  assert.equal(hcNormState("whirlpool", "delay_countdown"), "delayedstart");
});

test("Matter: operational state and buttons; the card's kind when nothing gives the type away", async () => {
  const hass = device("matter", { manufacturer: "Acme" }, [
    ["sensor.dishwasher_operational_state", "running", {}, { translation_key: "operational_state" }],
    ["sensor.dishwasher_estimated_end_time", inMinutes(30), { device_class: "timestamp" }, { translation_key: "estimated_end_time" }],
    ["button.dishwasher_pause", "unknown", {}, { translation_key: "pause" }],
    ["button.dishwasher_stop", "unknown", {}, { translation_key: "stop" }],
  ]);
  assert.equal(hcKindOf(hass, "a1"), null);
  const { card, html } = render(hass, { device_id: "a1", kind: "dishwasher" });
  assert.match(html, /mdi:dishwasher/);
  assert.match(html, /data-action="pause"/);
  card._send("stop");
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.dishwasher_stop" }]);
});

test("Home Connect fridge: no program, setpoints as chips, super mode runs the animation and stays a setting", () => {
  const rows = (superOn) => [
    ["number.fridge_refrigerator_temperature", "4", { unit_of_measurement: "°C" }, { translation_key: "refrigerator_setpoint_temperature" }],
    ["number.fridge_freezer_temperature", "-18", { unit_of_measurement: "°C" }, { translation_key: "freezer_setpoint_temperature" }],
    ["switch.fridge_super_mode", superOn ? "on" : "off", {}, { translation_key: "refrigerator_super_mode" }],
    ["binary_sensor.fridge_connectivity", "on", { device_class: "connectivity" }],
  ];
  const idle = device("home_connect", { manufacturer: "BOSCH", model: "KGN39" }, rows(false));
  assert.equal(hcKindOf(idle, "a1"), "fridge");
  const html = render(idle).html;
  assert.match(html, /mdi:fridge/);
  assert.match(html, /mdi:snowflake/, "the freezer setpoint gets a snowflake");
  assert.match(html, /data-toggle="switch.fridge_super_mode"/, "super mode can be switched from the card");
  assert.doesNotMatch(html, /class="picture[^"]*running/);
  assert.match(html, /title="Bosch"/);
  const busy = render(device("home_connect", { manufacturer: "BOSCH" }, rows(true))).html;
  assert.match(busy, /class="picture st-run running"/);
  assert.match(busy, /Super cooling/);
});

test("Home Connect programs give oven, coffee machine, hood, dryer and washer-dryer apart", () => {
  const kind = (opt) =>
    hcKindOf(device("home_connect", {}, [["select.x_selected_program", opt, { options: [opt] }, { translation_key: "selected_program" }]]), "a1");
  assert.equal(kind("cooking_oven_program_heating_mode_hot_air"), "oven");
  assert.equal(kind("cooking_oven_program_microwave_600_watt"), "microwave");
  assert.equal(kind("consumer_products_coffee_maker_program_beverage_espresso"), "coffee_maker");
  assert.equal(kind("cooking_common_program_hood_venting"), "hood");
  assert.equal(kind("laundry_care_dryer_program_cotton"), "dryer");
  assert.equal(kind("laundry_care_washer_dryer_program_cotton"), "washer_dryer");
});

test("Home Connect hob: no program, told apart by its event sensors; a zone on shows it cooking", () => {
  const states = ["inactive", "ready", "delayedstart", "run", "pause", "actionrequired", "finished", "error", "aborting"];
  const event = ["off", "present", "confirmed"];
  const rows = (op, extra = []) => [
    ["sensor.hob_operation_state", op, { device_class: "enum", options: states }, { translation_key: "operation_state" }],
    ["sensor.hob_alarm_clock_elapsed", "off", { device_class: "enum", options: event }, { translation_key: "alarm_clock_elapsed" }],
    ["sensor.hob_preheat_finished", "off", { device_class: "enum", options: event }, { translation_key: "preheat_finished" }],
    ["sensor.hob_favorite_short_press", "off", { device_class: "enum", options: event }, { translation_key: "favorite_short_press" }],
    ["sensor.hob_favorite_long_press", "off", { device_class: "enum", options: event }, { translation_key: "favorite_long_press" }],
    ...extra,
  ];
  const hob = device("home_connect", { manufacturer: "SIEMENS", model: "EX877LYV5E" }, rows("ready"));
  assert.equal(hcKindOf(hob, "a1"), "hob");
  assert.match(render(hob).html, /mdi:induction/);
  const cooking = render(device("home_connect", { manufacturer: "SIEMENS" }, rows("run"))).html;
  assert.match(cooking, /class="picture st-run running"/);
  assert.match(cooking, /Cooking/);
  // A hood shares the favorite keys and an oven the preheat and alarm clock events: neither is a hob.
  const fav = rows("ready").filter(([id]) => id.includes("favorite"));
  const cookEvents = rows("ready").filter(([id]) => id.includes("preheat") || id.includes("alarm"));
  assert.notEqual(hcKindOf(device("home_connect", {}, fav), "a1"), "hob");
  assert.notEqual(hcKindOf(device("home_connect", {}, cookEvents), "a1"), "hob");
});

test("LG ThinQ hob: one tile per zone, its level out of the max, its timer; cooking while a zone is on", () => {
  const zone = (slug, label, level, timer) => [
    [`number.hob_${slug}_power_level`, String(level), { friendly_name: `Hob ${label} power level`, max: 9 }, { translation_key: "power_level_for_location" }],
    [`sensor.hob_${slug}_current_status`, level ? "cook" : "power_off", { friendly_name: `Hob ${label} current status` },
      { translation_key: "current_state_for_location" }],
    [`sensor.hob_${slug}_remaining_time`, timer ? inMinutes(timer) : "unknown", { friendly_name: `Hob ${label} remaining time`, device_class: "timestamp" },
      { translation_key: "remain_for_location" }],
  ];
  // No device-wide state: the first zone's (off) is the operation state, yet the hob cooks.
  const hob = device("lg_thinq", { name: "Hob", manufacturer: "LGE", model: "CT (DEVICE_COOKTOP)" }, [
    ...zone("left_front", "Left front", 0), ...zone("right_rear", "Right rear", 6, 20),
    ["binary_sensor.hob_remote_control", "on", {}, { translation_key: "remote_control_enabled" }],
  ]);
  const { html } = render(hob, { kind: "hob" });
  assert.equal((html.match(/class="zone[ "]/g) || []).length, 2);
  assert.match(html, /<span class="zn">Left front<\/span><span class="zv">Off<\/span>/);
  assert.match(html, /<span class="zn">Right rear<\/span><span class="zv">6<small> \/ 9<\/small><\/span>/);
  assert.match(html, /data-tick="zone"[^>]*>.*20 min left/);
  assert.match(html, /1 of 2 on/);
  assert.match(html, /Remote control/);
  assert.match(html, /class="picture st-run running"|class="banner[^"]*st-run/);
  // A power switch: on a hob it alone decides, its state sensor being one zone's (#149 is for appliances with a program).
  hob.states["switch.hob_power"] = st("on");
  hob.entities = { ...hob.entities, "switch.hob_power": { entity_id: "switch.hob_power", device_id: "a1", platform: "lg_thinq", translation_key: "operation_power" } };
  assert.match(render(hob, { kind: "hob" }).html, /class="power on"/);
  hob.states["switch.hob_power"] = st("off");
  hob.states["sensor.hob_left_front_current_status"] = st("cook", { friendly_name: "Hob Left front current status" });
  assert.match(render(hob, { kind: "hob" }).html, /class="power"/);
});

test("Miele hob: its plates are the zones, a plate step read as the level", () => {
  const hob = device("miele", { name: "Hob", manufacturer: "Miele", model: "Hob" }, [
    ["sensor.hob", "in_use", { options: ["off", "on", "in_use"] }, { translation_key: "status" }],
    ["sensor.hob_plate_1", "plate_step_4", { friendly_name: "Hob Plate 1" }, { translation_key: "plate" }],
    ["sensor.hob_plate_2", "plate_step_0", { friendly_name: "Hob Plate 2" }, { translation_key: "plate" }],
  ]);
  const { html } = render(hob, { kind: "hob" });
  assert.match(html, /<span class="zn">Plate 1<\/span><span class="zv">4<\/span>/);
  assert.match(html, /<span class="zn">Plate 2<\/span><span class="zv">Off<\/span>/);
});

test("brands: Home Connect manufacturers, LGE and an unknown maker", () => {
  assert.equal(hcBrand({ manufacturer: "SIEMENS" }).name, "Siemens");
  assert.equal(hcBrand({ manufacturer: "LGE" }).name, "LG");
  assert.equal(hcBrand({ manufacturer: "Acme" }).key, "other");
  assert.equal(hcBrand({}), null);
});

test("single card and mini card registered, former Home Connect types still defined", () => {
  for (const t of ["smart-appliance-card", "smart-appliance-mini-card", "home-connect-dishwasher-card", "home-connect-washer-card",
    "home-connect-dishwasher-mini-card", "home-connect-washer-mini-card"]) {
    assert.ok(customElements.get(t), t);
  }
  assert.equal(customElements.get("smart-appliance-mini-card"), SmartApplianceMiniCard);
  assert.deepEqual({ ...SmartApplianceCard.getStubConfig(miele()) }, { device_id: "a1" });
});

test("Home Connect washer: i-Dos fill level alerts while present or confirmed", () => {
  const washer = (one, two) =>
    device("home_connect", { manufacturer: "Siemens" }, [
      ["select.washer_selected_program", "laundry_care_washer_program_cotton", { options: ["laundry_care_washer_program_cotton"] }, { translation_key: "selected_program" }],
      ["sensor.washer_operation_state", "ready", { options: ["inactive", "ready", "run", "finished"] }, { translation_key: "operation_state" }],
      ["sensor.washer_poor_i_dos_1_fill_level", one, { options: ["off", "present", "confirmed"] }, { translation_key: "poor_i_dos_1_fill_level" }],
      ["sensor.washer_poor_i_dos_2_fill_level", two, { options: ["off", "present", "confirmed"] }, { translation_key: "poor_i_dos_2_fill_level" }],
    ]);
  const { html } = render(washer("present", "off"));
  assert.match(html, /i-Dos 1 low/);
  assert.doesNotMatch(html, /i-Dos 2 low/);
  assert.match(render(washer("off", "confirmed")).html, /i-Dos 2 low/);
  assert.doesNotMatch(render(washer("present", "off"), { show_alerts: false }).html, /i-Dos 1 low/);
});

test("Home Connect coffee machine: descaling and cleaning recommended", () => {
  const coffee = (descale, clean) =>
    device("home_connect", { manufacturer: "Siemens" }, [
      ["select.coffee_selected_program", "consumer_products_coffee_maker_program_beverage_espresso",
        { options: ["consumer_products_coffee_maker_program_beverage_espresso"] }, { translation_key: "selected_program" }],
      ["sensor.coffee_operation_state", "ready", { options: ["inactive", "ready", "run", "finished"] }, { translation_key: "operation_state" }],
      ["sensor.coffee_descale", descale, { options: ["off", "present", "confirmed"] }, { translation_key: "device_should_be_descaled" }],
      ["sensor.coffee_clean", clean, { options: ["off", "present", "confirmed"] }, { translation_key: "device_should_be_cleaned" }],
    ]);
  const { html } = render(coffee("present", "confirmed"));
  assert.match(html, /Descaling recommended/);
  assert.match(html, /Cleaning recommended/);
  assert.doesNotMatch(render(coffee("off", "off")).html, /recommended/);
});

test("alerts of your own: on-like or listed states, name, icon, mini card too, escaped", () => {
  const hass = device("home_connect", { manufacturer: "Siemens" }, [
    ["select.washer_selected_program", "laundry_care_washer_program_cotton", { options: ["laundry_care_washer_program_cotton"] }, { translation_key: "selected_program" }],
    ["sensor.washer_operation_state", "ready", { options: ["inactive", "ready", "run", "finished"] }, { translation_key: "operation_state" }],
  ]);
  hass.states["binary_sensor.dispenser_due"] = st("on", { friendly_name: "Dispenser <due>" });
  hass.states["input_select.brewing_unit"] = st("due", {});
  hass.states["binary_sensor.leak"] = st("off", {});
  const alerts = [
    { entity: "binary_sensor.dispenser_due" },
    { entity: "input_select.brewing_unit", name: "Clean the brewing unit", icon: "mdi:coffee-maker-outline", state: ["due", "overdue"] },
    "binary_sensor.leak",
  ];
  const { card, html } = render(hass, { device_id: "a1", alerts });
  assert.match(html, /Dispenser &lt;due&gt;/);
  assert.match(html, /mdi:coffee-maker-outline"><\/ha-icon>Clean the brewing unit/);
  assert.match(html, /data-entity="input_select.brewing_unit"/);
  assert.doesNotMatch(html, /data-entity="binary_sensor.leak"/, "off is no alert");
  hass.states = { ...hass.states, "binary_sensor.leak": st("on", {}) };
  card.hass = { ...hass };
  assert.match(card.shadowRoot.innerHTML, /data-entity="binary_sensor.leak"/, "a change of the alert entity redraws the card");
  assert.match(render(hass, { device_id: "a1", alerts }, SmartApplianceMiniCard).html, /Clean the brewing unit/);
  assert.doesNotMatch(render(hass, { device_id: "a1", alerts, show_alerts: false }).html, /Clean the brewing unit/);
});

const liebherr = (fridgeTemp = "6", freezerTemp = "-18") =>
  device("liebherr", { manufacturer: "Liebherr", model: "CBNsdc 5753" }, [
    ["sensor.liebherr_top_zone", fridgeTemp, { unit_of_measurement: "°C", device_class: "temperature" }, { translation_key: "top_zone" }],
    ["sensor.liebherr_bottom_zone", freezerTemp, { unit_of_measurement: "°C", device_class: "temperature" }, { translation_key: "bottom_zone" }],
    ["number.liebherr_top_zone_setpoint", "4", { unit_of_measurement: "°C", min: 2, max: 9, step: 1, friendly_name: "Appliance Top zone setpoint" },
      { translation_key: "setpoint_temperature_top_zone" }],
    ["number.liebherr_bottom_zone_setpoint", "-18", { unit_of_measurement: "°C", min: -26, max: -15, step: 1, friendly_name: "Appliance Bottom zone setpoint" },
      { translation_key: "setpoint_temperature_bottom_zone" }],
    ["switch.liebherr_top_zone_supercool", "off", {}, { translation_key: "super_cool" }],
    ["switch.liebherr_bottom_zone_superfrost", "off", {}, { translation_key: "super_frost" }],
    ["switch.liebherr_party_mode", "off", {}, { translation_key: "party_mode" }],
    ["switch.liebherr_night_mode", "off", {}, { translation_key: "night_mode" }],
  ]);

test("Liebherr: a fridge-freezer, each compartment's temperature with its setpoint, super modes and settings", () => {
  const hass = liebherr();
  assert.equal(hcKindOf(hass, "a1"), "fridge");
  const { card, html } = render(hass);
  assert.match(html, /data-entity="sensor.liebherr_top_zone"[^>]*><ha-icon icon="mdi:thermometer"><\/ha-icon>6 °C → 4 °C</);
  assert.match(html, /data-entity="sensor.liebherr_bottom_zone"[^>]*><ha-icon icon="mdi:snowflake"><\/ha-icon>-18 °C → -18 °C</, "a setpoint below zero is a freezer");
  assert.match(html, /title="[^"]*Setpoint 4 °C"/);
  assert.doesNotMatch(html, /Too warm/);
  assert.match(html, /data-toggle="switch.liebherr_party_mode"/);
  assert.equal(card._r.ent.boost, "switch.liebherr_top_zone_supercool");
  assert.equal(hcBrand(hass.devices.a1).name, "Liebherr");
  // A single-zone freezer: one temperature beside one setpoint.
  const freezer = device("liebherr", { manufacturer: "Liebherr" }, [
    ["sensor.freezer", "-19", { unit_of_measurement: "°C", device_class: "temperature" }],
    ["number.freezer_setpoint", "-20", { unit_of_measurement: "°C", min: -26, max: -15, step: 1 }, { translation_key: "setpoint_temperature" }],
    ["switch.freezer_superfrost", "off", {}, { translation_key: "super_frost" }],
  ]);
  assert.equal(hcKindOf(freezer, "a1"), "freezer");
  assert.match(render(freezer).html, /-19 °C → -20 °C/);
});

test("Liebherr: − / + change the setpoint within its range", async () => {
  const hass = liebherr();
  const { card, html } = render(hass);
  assert.match(html, /class="stepper"/);
  assert.match(html, /data-step="number.liebherr_top_zone_setpoint" data-dir="1"/);
  const click = (id, dir) => card._onClick({ composedPath: () => [{ dataset: { step: id, dir: String(dir) } }] });
  click("number.liebherr_top_zone_setpoint", 1);
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["number", "set_value", { entity_id: "number.liebherr_top_zone_setpoint", value: 5 }]);
  // At its maximum: the + button is disabled and nothing is sent.
  hass.states["number.liebherr_bottom_zone_setpoint"] = st("-15", { unit_of_measurement: "°C", min: -26, max: -15, step: 1 });
  card.hass = { ...hass };
  assert.match(card.shadowRoot.innerHTML, /data-step="number.liebherr_bottom_zone_setpoint" data-dir="1"[^>]* disabled/);
  click("number.liebherr_bottom_zone_setpoint", 1);
  await new Promise((r) => setTimeout(r));
  assert.equal(hass.calls.length, 1);
  assert.doesNotMatch(render(hass, {}, SmartApplianceMiniCard).html, /class="stepper"/, "not in the compact view");
});

test("too warm: default thresholds per compartment, configurable, off with false", () => {
  assert.match(render(liebherr("9")).html, /mdi:thermometer-alert"><\/ha-icon>Too warm · 9 °C/);
  assert.match(render(liebherr("6", "-10")).html, /Too warm · -10 °C/, "the freezer compartment above −12 °C");
  assert.doesNotMatch(render(liebherr("9"), { temperature_alert: 10 }).html, /Too warm/);
  assert.match(render(liebherr("6"), { temperature_alert: 5 }).html, /Too warm · 6 °C/);
  assert.doesNotMatch(render(liebherr("9", "-5"), { temperature_alert: false, freezer_temperature_alert: false }).html, /Too warm/);
  assert.doesNotMatch(render(liebherr("9"), { show_alerts: false }).html, /Too warm/);
  assert.match(render(liebherr("9"), {}, SmartApplianceMiniCard).html, /Too warm/, "on the mini card too");
});

// hOn (gvigroux/hon): entities named after the appliance, a few with a translation key, no start or stop button.
const hon = (mode = "2", phase = "3", rows = []) =>
  device("hon", { manufacturer: "haier", model: "HW90-B14959S8U1", name: "Washing Machine" }, [
    ["sensor.washing_machine_mode", mode, {}, { translation_key: "wash_mode" }],
    ["sensor.washing_machine_program_phase", phase, {}, { translation_key: "wash_program_phase" }],
    ["sensor.washing_machine_program_name", "cotton", {}, { translation_key: "programs_wm" }],
    ["sensor.washing_machine_remaining_time", "45", { unit_of_measurement: "min", device_class: "duration" }],
    ["sensor.washing_machine_end_time", inMinutes(45), { device_class: "timestamp" }],
    ["sensor.washing_machine_program_duration", "90", { unit_of_measurement: "min", device_class: "duration" }],
    ["sensor.washing_machine_spin_speed", "1400", { unit_of_measurement: "rpm" }],
    ["binary_sensor.washing_machine_status", "on", { device_class: "power" }],
    ["binary_sensor.washing_machine_door_status", "off", { device_class: "door" }],
    ["binary_sensor.washing_machine_remote_control", "on", { device_class: "connectivity" }],
    ...rows,
  ]);

test("hOn: a Haier washing machine — type, state, step, finish time and progress against the program duration", () => {
  const hass = hon();
  assert.equal(hcKindOf(hass, "a1"), "washer");
  hass.formatEntityState = (s, v = s.state) => ({ 3: "Spin", 0: "Ready" })[v] ?? v;
  const { html } = render(hass);
  assert.match(html, /title="Haier"/, "Haier badge");
  assert.match(html, /Spin/, "the program phase while it runs");
  assert.match(html, /50<small> %<\/small>/, "45 min left of 90");
  assert.match(html, /Door closed/);
  assert.doesNotMatch(html, /data-action="(start|stop|pause)"/, "hOn has no buttons for them");
});

test("hOn: machine modes folded into the card's states, a dishwasher numbering its own way", () => {
  assert.equal(hcNormState("hon", "0"), "off");
  assert.equal(hcNormState("hon", "1"), "ready");
  assert.equal(hcNormState("hon", "3"), "pause");
  assert.equal(hcNormState("hon", "4"), "delayedstart");
  assert.equal(hcNormState("hon", "7"), "finished");
  assert.equal(hcNormState("hon", "3", undefined, "dishwasher"), "delayedstart");
  assert.equal(hcNormState("hon", "5", undefined, "dishwasher"), "ready");
  assert.match(render(hon("3", "0")).html, /data-state="pause"|Paused/);
  assert.match(render(hon("7", "0")).html, /Finished/);
});

test("hOn: a phase it has no name for never shows as a bare number", () => {
  const pill = (html) => html.match(/<span class="stt">([^<]*)</)[1];
  const dw = (phase) => device("hon", { manufacturer: "candy", name: "Dish Washer" }, [
    ["sensor.dish_washer_mode", "2", {}, { translation_key: "dishwasher_mode" }],
    ["sensor.dish_washer_program_phase", phase],
  ]);
  for (const [phase, label, cls] of [["1", "Prewash", "ph-wash"], ["2", "Washing", "ph-wash"], ["3", "Rinsing", "ph-rinse"], ["4", "Drying", "ph-dry"], ["6", "Hot rinse", "ph-rinse"]]) {
    const { html } = render(dw(phase));
    assert.equal(pill(html), label);
    assert.match(html, new RegExp(`class="picture st-run running ${cls}"`));
  }
  for (const phase of ["0", "5", "9"]) assert.equal(pill(render(dw(phase)).html), "Running", phase);
  const named = dw("3");
  named.formatEntityState = (s) => (s.state === "3" ? "Rinse (hOn)" : s.state);
  assert.equal(pill(render(named).html), "Rinse (hOn)", "hOn's own name first");
  const washer = hon("2", "22");
  washer.formatEntityState = (s) => s.state;
  assert.equal(pill(render(washer).html), "Running", "a washer's unnamed phase");
});

test("hOn: dishwasher and tumble dryer told apart, salt and rinse aid alerts, ovens and air conditioners left out", () => {
  const dw = device("hon", { manufacturer: "candy", name: "Dish Washer" }, [
    ["sensor.dish_washer_mode", "3", {}, { translation_key: "dishwasher_mode" }],
    ["sensor.dish_washer_program_name", "No program", {}, { translation_key: "programs_dw" }],
    ["binary_sensor.dish_washer_salt", "on", { device_class: "presence" }],
    ["binary_sensor.dish_washer_rinse_aid", "off", { device_class: "presence" }],
  ]);
  assert.equal(hcKindOf(dw, "a1"), "dishwasher");
  const html = render(dw, { show_alerts: true }).html;
  assert.match(html, /title="Candy"/);
  assert.match(html, /mdi:shaker-outline/, "salt low");
  assert.doesNotMatch(html, /mdi:water-alert-outline/, "rinse aid fine");
  // Without any translation key: the entities only a tumble dryer has.
  const td = device("hon", { manufacturer: "hoover", name: "Tumble Dryer" }, [
    ["sensor.tumble_dryer_mode", "2"],
    ["sensor.tumble_dryer_dry_level", "3"],
  ]);
  assert.equal(hcKindOf(td, "a1"), "dryer");
  const oven = device("hon", { manufacturer: "candy", name: "Oven" }, [["sensor.oven_program_name", "No program", {}, { translation_key: "programs_ov" }]]);
  assert.equal(hcKindOf(oven, "a1"), null);
  const ac = device("hon", { manufacturer: "haier", name: "Climate" }, [["sensor.climate_mode", "1", {}, { translation_key: "climate_mode" }]]);
  assert.equal(hcKindOf(ac, "a1"), null);
});

// LocalThings fridge-freezer (#125): renamed device, per-compartment entities, a setpoint select, two doors.
const ltFridge = (door1 = "off", door2 = "off") =>
  device("localthings", { manufacturer: "Samsung", model: "RB38A", name: "Kitchen fridge" }, [
    ["sensor.fridge_cooler_temperature", "4", { unit_of_measurement: "°C", device_class: "temperature" }, { translation_key: "instance_temperature" }],
    ["sensor.fridge_freezer_temperature", "-18", { unit_of_measurement: "°C", device_class: "temperature" }, { translation_key: "instance_temperature" }],
    ["number.fridge_freezer_setpoint", "-19", { unit_of_measurement: "°C", min: -23, max: -15, step: 1 }, { translation_key: "instance_setpoint" }],
    ["select.fridge_cooler_temperature_setpoint", "3", { options: ["1", "2", "3", "4", "7"] }, { translation_key: "cooler_temperature_setpoint", entity_category: "config" }],
    ["binary_sensor.fridge_door", door1 === "on" || door2 === "on" ? "on" : "off", { device_class: "door" }, { translation_key: "door_open" }],
    ["binary_sensor.fridge_cooler_door", door1, { device_class: "door", friendly_name: "Kitchen fridge Cooler door" }, { translation_key: "instance_open" }],
    ["binary_sensor.fridge_freezer_door", door2, { device_class: "door", friendly_name: "Kitchen fridge Freezer door" }, { translation_key: "instance_open" }],
    ["switch.fridge_autofill", "off", {}, { translation_key: "autofill" }],
  ]);

test("LocalThings fridge: found by its entities, setpoint select with − / +, one chip per open door", async () => {
  const hass = { ...ltFridge(), config: { unit_system: { temperature: "°C" } } };
  assert.equal(hcKindOf(hass, "a1"), "fridge");
  const { card, html } = render(hass);
  assert.match(html, /4 °C → 3 °C/, "the fridge setpoint given as a select");
  assert.match(html, /-18 °C → -19 °C/);
  assert.match(html, /data-step="select.fridge_cooler_temperature_setpoint" data-dir="1"/);
  assert.doesNotMatch(html, /data-select="select.fridge_cooler_temperature_setpoint"/, "not a program option");
  assert.match(html, /Door closed/);
  const click = (id, dir) => card._onClick({ composedPath: () => [{ dataset: { step: id, dir: String(dir) } }] });
  click("select.fridge_cooler_temperature_setpoint", 1);
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(plain(hass.calls[0]), ["select", "select_option", { entity_id: "select.fridge_cooler_temperature_setpoint", option: "4" }]);
  // The freezer door open: its own chip, by its name.
  // An oven's temperature select stays a program option, never a temperature chip
  const oven = device("localthings", { manufacturer: "Samsung", name: "Samsung Oven (NV7B)" }, [
    ["sensor.oven_machine_state", "idle", {}, { translation_key: "machine_state" }],
    ["select.oven_temperature_setpoint", "180", { options: ["160", "180", "200"] }, { translation_key: "oven_temperature_setpoint" }],
  ]);
  const ovenCard = render(oven).card;
  assert.ok(ovenCard._r.ent.option_selects.includes("select.oven_temperature_setpoint"));
  assert.ok(!ovenCard._r.ent.temps.includes("select.oven_temperature_setpoint"));
  const open = render({ ...ltFridge("off", "on"), config: hass.config }).html;
  assert.match(open, /Freezer door · Door open/);
  assert.doesNotMatch(open, /Cooler door · Door open/);
  assert.doesNotMatch(open, /Door closed/);
});

// WashData (3dg1luk43/ha_washdata, #143): a plug-monitored appliance, its type only in the state sensor's icon.
const washdata = (state = "running", icon = "mdi:washing-machine", devInfo = {}, rows = []) =>
  device("ha_washdata", { manufacturer: "WashData", name: "Washer", ...devInfo }, [
    ["sensor.washer_state", state, { icon, device_class: "enum" }, { translation_key: "washer_state" }],
    ["sensor.washer_program", "Cotton 40", { device_class: "enum" }, { translation_key: "washer_program" }],
    ["sensor.washer_current_phase", "Rinse", {}, { translation_key: "current_phase" }],
    ["sensor.washer_progress", "40", { unit_of_measurement: "%" }, { translation_key: "cycle_progress" }],
    ["sensor.washer_time_remaining", "54", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "time_remaining" }],
    ["sensor.washer_total_duration", "90", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "total_duration" }],
    ["sensor.washer_current_power", "1900", { unit_of_measurement: "W", device_class: "power" }, { translation_key: "current_power" }],
    ["sensor.washer_last_cycle_energy", "0.9", { unit_of_measurement: "kWh", device_class: "energy" }, { translation_key: "last_cycle_energy" }],
    ["sensor.washer_energy_total", "120.4", { unit_of_measurement: "kWh", device_class: "energy" }, { translation_key: "energy_total" }],
    ["button.washer_pause_cycle", "unknown", {}, { translation_key: "pause_cycle" }],
    ["button.washer_resume_cycle", "unavailable", {}, { translation_key: "resume_cycle" }],
    ["button.washer_force_end_cycle", "unknown", {}, { translation_key: "force_end_cycle" }],
    ["select.washer_cycle_program", "auto", { options: ["auto", "Cotton 40"] }, { translation_key: "program_select" }],
    ...rows,
  ]);

test("WashData: a plug-monitored washing machine — type, state, phase, program, progress, finish time, no start", () => {
  const hass = washdata();
  assert.equal(hcKindOf(hass, "a1"), "washer");
  const { html } = render(hass);
  assert.match(html, /Rinse/, "the phase while it runs");
  assert.match(html, /Cotton 40/, "the program WashData recognised");
  assert.match(html, /40<small> %<\/small>/);
  assert.match(html, /data-tick="finish"|Ends at|Finishes/, "finish time from the time left");
  assert.doesNotMatch(html, /data-action="start"/, "nothing to start remotely");
  assert.doesNotMatch(html, /title="WashData"/, "no WashData badge: it is not the appliance's brand");
  assert.match(render(hass, { brand: "bosch" }).html, /title="Bosch"/, "the brand option gives one");
  assert.equal(hcBrand(null, undefined), null);
  assert.doesNotMatch(html, /select\.washer_cycle_program|Cycle program/, "its cycle-labelling select is no program option");
  assert.doesNotMatch(html, /mdi:lightning-bolt"/, "no energy chip while a cycle runs: its total only grows once it is stored");
});

test("WashData: the last cycle's energy once it is over, and the Clean reminder from when it ended", () => {
  const ended = Date.now() - 50 * 60000;
  const hass = washdata("clean", "mdi:washing-machine", {}, [
    ["sensor.washer_last_cycle_start", new Date(ended - 90 * 60000).toISOString(), { device_class: "timestamp" }, { translation_key: "last_cycle_start" }],
    ["sensor.washer_last_cycle_duration", "90", { unit_of_measurement: "min", device_class: "duration" }, { translation_key: "last_cycle_duration" }],
  ]);
  // Restarted since: the state's last change says nothing of when the cycle ended.
  hass.states["sensor.washer_state"].last_changed = new Date().toISOString();
  const { card, html } = render(hass, { show_alerts: true, show_energy: true });
  assert.match(html, /Last cycle: 0[.,]9 kWh/);
  assert.equal(Math.round((Date.now() - card._tickInfo.waiting.getTime()) / 60000), 50, "50 min since the cycle ended");
});

test("WashData: pause and force end through its buttons, resume once paused", async () => {
  const hass = washdata();
  const { card, html } = render(hass);
  assert.match(html, /data-action="pause"/, "pause while it runs");
  card._send("pause");
  card._send("stop");
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(plain(hass.calls[0]), ["button", "press", { entity_id: "button.washer_pause_cycle" }]);
  assert.deepEqual(plain(hass.calls[1]), ["button", "press", { entity_id: "button.washer_force_end_cycle" }]);
  const paused = washdata("user_paused");
  paused.states["button.washer_resume_cycle"] = st("unknown");
  assert.match(render(paused).html, /data-action="resume"/);
  assert.match(render(hass).html, /data-action="stop"/, "force end as Stop");
});

test("WashData: cycle states folded, Clean shown as finished with the load-still-inside reminder", () => {
  assert.equal(hcNormState("ha_washdata", "idle"), "ready");
  assert.equal(hcNormState("ha_washdata", "starting"), "run");
  assert.equal(hcNormState("ha_washdata", "ending"), "run");
  assert.equal(hcNormState("ha_washdata", "paused"), "pause");
  assert.equal(hcNormState("ha_washdata", "user_paused"), "pause");
  assert.equal(hcNormState("ha_washdata", "delay_wait"), "delayedstart");
  assert.equal(hcNormState("ha_washdata", "clean"), "finished");
  assert.equal(hcNormState("ha_washdata", "anti_wrinkle"), "finished");
  assert.equal(hcNormState("ha_washdata", "force_stopped"), "ready");
  const hass = washdata("clean");
  hass.states["sensor.washer_state"].last_changed = new Date(Date.now() - 20 * 60000).toISOString();
  hass.formatEntityState = (s, v = s.state) => ({ clean: "Clean" })[v] ?? v;
  const { html } = render(hass, { show_alerts: true });
  assert.match(html, /Clean/, "WashData's own word for it");
  assert.match(html, /mdi:bell-ring-outline/, "the load is still inside");
  assert.doesNotMatch(render(washdata("finished"), { show_alerts: true }).html, /mdi:bell-ring-outline/);
});

test("WashData: dryer, dishwasher and washer-dryer told apart, pumps left out, kind has the last word", () => {
  assert.equal(hcKindOf(washdata("idle", "mdi:tumble-dryer"), "a1"), "dryer");
  assert.equal(hcKindOf(washdata("idle", "mdi:dishwasher"), "a1"), "dishwasher");
  assert.equal(hcKindOf(washdata("idle", "mdi:washing-machine", { name: "Washer dryer" }), "a1"), "washer_dryer");
  assert.equal(hcKindOf(washdata("idle", "mdi:washing-machine", { name: "Lave-linge séchant" }), "a1"), "washer_dryer");
  const pump = washdata("idle", "mdi:water-pump", {}, [["sensor.washer_pump_runs_today", "3", {}, { translation_key: "pump_runs_today" }]]);
  assert.equal(hcKindOf(pump, "a1"), null);
  // An icon set by hand: a washing machine, WashData's default type.
  assert.equal(hcKindOf(washdata("idle", "mdi:washing-machine-alert"), "a1"), "washer");
  // `kind: washer_dryer` finds a WashData washer, and draws it as a washer-dryer.
  const unnamed = () => washdata("running", "mdi:washing-machine", { name: "" });
  const wd = render(unnamed(), { kind: "washer_dryer" });
  assert.equal(wd.card._deviceId(), "a1");
  assert.match(wd.html, />Washer-dryer</, "drawn as a washer-dryer");
  assert.doesNotMatch(render(unnamed()).html, />Washer-dryer</, "a washer without it");
  assert.equal(render(washdata("running"), { kind: "dishwasher" }).card._deviceId(), undefined, "not another type");
});
