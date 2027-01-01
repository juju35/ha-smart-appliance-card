import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { loadCard } from "./load.mjs";

const { HomeConnectWasherCard } = loadCard("smart-appliance-card.js", ["HomeConnectWasherCard"]);

const st = (state, attributes = {}) => ({ state, attributes });
const BAD_REQUEST =
  "Error starting program LaundryCare.Washer.Program.Cotton: HomeAppliance reported an error (BSH.Common.Error.400.BadRequest)";

// A washer waiting to start, as the Home Connect integration exposes it (French entity ids, like on a French install).
function mockHass({ deviceId = "d2", power = "on", remoteControl = "on", options = "on", responses = [] } = {}) {
  const states = {
    "select.wm_programme_selectionne": st("laundry_care_washer_program_cotton", {
      options: ["laundry_care_washer_program_cotton", "laundry_care_washer_program_mix"],
    }),
    "select.wm_programme_actif": st("unknown", { options: ["laundry_care_washer_program_cotton", "laundry_care_washer_program_mix"] }),
    "sensor.wm_etat": st("ready", { options: ["inactive", "ready", "run", "pause", "finished"] }),
    "switch.wm_alimentation": st(power),
    "binary_sensor.wm_demarrage_a_distance": st("on"),
    "binary_sensor.wm_controle_a_distance": st(remoteControl),
    "select.wm_temperature": st(options === "on" ? "laundry_care_washer_enum_type_temperature_g_c_40" : "unavailable", {
      options: ["laundry_care_washer_enum_type_temperature_g_c_30", "laundry_care_washer_enum_type_temperature_g_c_40"],
    }),
    "switch.wm_vario_perfect": st(options === "on" ? "off" : "unavailable"),
  };
  const keys = {
    "select.wm_programme_selectionne": "selected_program",
    "select.wm_programme_actif": "active_program",
    "sensor.wm_etat": "operation_state",
    "switch.wm_alimentation": "power",
    "binary_sensor.wm_demarrage_a_distance": "remote_start",
    "binary_sensor.wm_controle_a_distance": "remote_control",
  };
  const entities = {};
  for (const id of Object.keys(states)) entities[id] = { entity_id: id, device_id: deviceId, translation_key: keys[id] };
  const calls = [];
  return {
    language: "fr",
    states,
    entities,
    devices: { [deviceId]: { name: "Lave-linge" } },
    calls,
    callService(domain, service, data, target, notifyOnError) {
      calls.push({ domain, service, data, target, notifyOnError });
      const next = responses.shift();
      return next ? Promise.reject({ code: "home_assistant_error", message: next }) : Promise.resolve();
    },
  };
}

function card(hass) {
  const c = new HomeConnectWasherCard();
  c.setConfig({ device_id: Object.keys(hass.devices)[0] });
  c.hass = hass;
  return c;
}

// Clicks a button by its data-action, as the shadow root listener receives it, unless the rendered button is disabled.
function click(c, action) {
  const m = c.shadowRoot.innerHTML.match(new RegExp(`<button[^>]*data-action="${action}"[^>]*>`));
  assert.ok(m, `no ${action} button`);
  c._onClick({ composedPath: () => [{ dataset: { action }, disabled: / disabled[ >]/.test(m[0]) }] });
}

// Lets pending service call promises settle (setImmediate isn't mocked).
const flush = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => mock.timers.enable({ apis: ["setTimeout"] }));
afterEach(() => mock.timers.reset());

test("start: a transient BadRequest is retried once after 3 s, without an error message", async () => {
  const hass = mockHass({ responses: [BAD_REQUEST] });
  const c = card(hass);
  click(c, "start");
  await flush();
  assert.equal(hass.calls.length, 1);
  assert.equal(hass.calls[0].notifyOnError, false);
  assert.deepEqual({ ...hass.calls[0].data }, { entity_id: "select.wm_programme_actif", option: "laundry_care_washer_program_cotton" });
  // Waiting for the retry: the button says so and doesn't send twice.
  assert.match(c.shadowRoot.innerHTML, /data-action="start" disabled>.*Démarrage…/);
  c._onClick({ composedPath: () => [{ dataset: { action: "start" }, disabled: false }] });
  mock.timers.tick(2999);
  await flush();
  assert.equal(hass.calls.length, 1);
  mock.timers.tick(1);
  await flush();
  assert.equal(hass.calls.length, 2);
  assert.deepEqual({ ...hass.calls[1].data }, { ...hass.calls[0].data });
  assert.doesNotMatch(c.shadowRoot.innerHTML, /class="error"/);
  assert.match(c.shadowRoot.innerHTML, /data-action="start">.*Démarrer</);
});

test("start: two rejections show a readable error in the card after exactly 2 calls", async () => {
  const hass = mockHass({ responses: [BAD_REQUEST, BAD_REQUEST] });
  const c = card(hass);
  click(c, "start");
  await flush();
  mock.timers.tick(3000);
  await flush();
  assert.equal(hass.calls.length, 2);
  const html = c.shadowRoot.innerHTML;
  assert.match(html, /class="error"[^>]*title="[^"]*BSH\.Common\.Error\.400\.BadRequest\)"/);
  assert.match(html, /L&#39;appareil a refusé le démarrage/);
  assert.ok(html.indexOf('class="error"') < html.indexOf('class="controls"'));
  mock.timers.tick(10000);
  await flush();
  assert.equal(hass.calls.length, 2);
  assert.doesNotMatch(c.shadowRoot.innerHTML, /class="error"/);
});

test("start: any other error is shown without a retry, and goes away when the state changes", async () => {
  const hass = mockHass({ responses: ["Program not found"] });
  const c = card(hass);
  click(c, "start");
  await flush();
  mock.timers.tick(3000);
  await flush();
  assert.equal(hass.calls.length, 1);
  assert.match(c.shadowRoot.innerHTML, /Le programme n&#39;a pas pu démarrer/);
  hass.states["sensor.wm_etat"] = st("run", hass.states["sensor.wm_etat"].attributes);
  c.hass = { ...hass, states: { ...hass.states } };
  assert.doesNotMatch(c.shadowRoot.innerHTML, /class="error"/);
});

test("options: while the appliance is set locally, Load options is disabled and nothing reloads on its own", async () => {
  const hass = mockHass({ remoteControl: "off", options: "unavailable" });
  const c = card(hass);
  let html = c.shadowRoot.innerHTML;
  assert.match(html, /Réglage en cours sur l&#39;appareil : options indisponibles/);
  assert.match(html, /data-action="reload_options" disabled/);
  click(c, "reload_options");
  await flush();
  assert.equal(hass.calls.length, 0);
  // Remote control is back but the options are still unavailable: the button comes back, no automatic reload.
  hass.states["binary_sensor.wm_controle_a_distance"] = st("on");
  c.hass = { ...hass, states: { ...hass.states } };
  html = c.shadowRoot.innerHTML;
  assert.match(html, /Options non chargées pour ce programme/);
  assert.match(html, /data-action="reload_options">/);
  await flush();
  assert.equal(hass.calls.length, 0);
});

test("options: a failed reload restores the original program and shows a message", async () => {
  const hass = mockHass({ options: "unavailable", responses: [null, "Timeout", "Timeout"] });
  const c = card(hass);
  click(c, "reload_options");
  await flush();
  mock.timers.tick(3000);
  await flush();
  const options = hass.calls.map((x) => x.data.option);
  assert.deepEqual(options, ["laundry_care_washer_program_mix", "laundry_care_washer_program_cotton", "laundry_care_washer_program_cotton"]);
  assert.ok(hass.calls.every((x) => x.notifyOnError === false));
  assert.match(c.shadowRoot.innerHTML, /Le programme d&#39;origine n&#39;a pas pu être rétabli/);
});

test("power: an appliance that can't be turned off gets a message, then no button while on", async () => {
  const hass = mockHass({ deviceId: "d-power", responses: ["Lave-linge does not support turning off or entering standby mode"] });
  const c = card(hass);
  click(c, "power");
  await flush();
  assert.equal(hass.calls.length, 1);
  let html = c.shadowRoot.innerHTML;
  assert.match(html, /Cet appareil ne peut pas être éteint à distance\./);
  assert.doesNotMatch(html, /data-action="power"/);
  c._power();
  await flush();
  assert.equal(hass.calls.length, 1);
  // Turning it on still works.
  hass.states["switch.wm_alimentation"] = st("off");
  c.hass = { ...hass, states: { ...hass.states } };
  html = c.shadowRoot.innerHTML;
  assert.match(html, /data-action="power"/);
  assert.doesNotMatch(html, /data-action="power"[^>]* disabled/);
  click(c, "power");
  await flush();
  assert.equal(hass.calls.length, 2);
  assert.deepEqual({ ...hass.calls[1] }, { domain: "switch", service: "turn_on", data: hass.calls[1].data, target: undefined, notifyOnError: false });
  assert.equal(hass.calls[1].data.entity_id, "switch.wm_alimentation");
});

test("power: a refusal is remembered after a reload, an error that only names the standby mode is not", async () => {
  const kept = new Map();
  const localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
  const page = () => loadCard("smart-appliance-card.js", ["HomeConnectWasherCard", "hcNoPowerOff", "hcRefusedOff"], { localStorage });
  const first = page();
  assert.equal(first.hcNoPowerOff.size, 0);
  // Another tab wrote its own since
  page().hcRefusedOff("d-other");
  first.hcRefusedOff("d-kept");
  assert.deepEqual([...page().hcNoPowerOff].sort(), ["d-kept", "d-other"]);
  // What can't be read is as nothing
  for (const bad of ["{", "null", "{}"]) {
    kept.set([...kept.keys()][0], bad);
    assert.equal(page().hcNoPowerOff.size, 0);
  }

  const hass = mockHass({ deviceId: "d-unsure", responses: ["Unable to turn off Lave-linge because its support for turning off or entering standby mode could not be determined"] });
  const c = card(hass);
  click(c, "power");
  await flush();
  assert.match(c.shadowRoot.innerHTML, /data-action="power"/);
  assert.doesNotMatch(c.shadowRoot.innerHTML, /ne peut pas être éteint à distance/);
});

// A service call that stays pending until the test settles it.
function pendingCall(hass) {
  let settle;
  hass.callService = (domain, service, data) => {
    hass.calls.push({ domain, service, data });
    return new Promise((resolve) => {
      settle = resolve;
    });
  };
  return () => settle();
}

test("power: turn_off / turn_on from the state shown, the button disabled until the appliance answers", async () => {
  const hass = mockHass({ deviceId: "d-power-guard" });
  const done = pendingCall(hass);
  const c = card(hass);
  click(c, "power");
  assert.deepEqual(hass.calls.map((x) => [x.service, x.data.entity_id]), [["turn_off", "switch.wm_alimentation"]]);
  assert.match(c.shadowRoot.innerHTML, /data-action="power"[^>]* disabled>/);
  // A second click while the first is on its way sends nothing (a toggle would have undone it).
  c._power();
  assert.equal(hass.calls.length, 1);
  done();
  await flush();
  assert.doesNotMatch(c.shadowRoot.innerHTML, /data-action="power"[^>]* disabled/);
});

test("option pills: turn_on / turn_off from the state shown, disabled while the command runs", async () => {
  const hass = mockHass();
  const done = pendingCall(hass);
  const c = card(hass);
  const id = "switch.wm_vario_perfect";
  const pill = () => c.shadowRoot.innerHTML.match(new RegExp(`<button[^>]*data-toggle="${id}"[^>]*>`))[0];
  c._onClick({ composedPath: () => [{ dataset: { toggle: id }, disabled: false }] });
  assert.deepEqual(hass.calls.map((x) => [x.domain, x.service, x.data.entity_id]), [["switch", "turn_on", id]]);
  assert.match(pill(), / disabled>/);
  c._optionSwitch(id);
  assert.equal(hass.calls.length, 1);
  done();
  await flush();
  assert.doesNotMatch(pill(), / disabled/);
  hass.states[id] = st("on");
  c.hass = { ...hass, states: { ...hass.states } };
  c._onClick({ composedPath: () => [{ dataset: { toggle: id }, disabled: false }] });
  assert.equal(hass.calls[1].service, "turn_off");
});

test("sensors, watts and commands of your own: chips, a forced power sensor, and drop-downs, pills and buttons (#116)", async () => {
  const hass = mockHass();
  Object.assign(hass.states, {
    "sensor.plug_power": st("82.5", { unit_of_measurement: "W", device_class: "power" }),
    "sensor.cellar_humidity": st("64", { unit_of_measurement: "%", friendly_name: "Cellar humidity" }),
    "input_select.fridge_program": st("Holiday", { options: ["Normal", "Holiday", "Party"], friendly_name: "Fridge program" }),
    "input_boolean.eco_night": st("off", { friendly_name: "Eco night" }),
    "button.fridge_send_json": st("unknown", { friendly_name: "Send program" }),
    "script.fridge_reset": st("off", { friendly_name: "Reset" }),
  });
  const c = new HomeConnectWasherCard();
  c.setConfig({
    device_id: "d2",
    entities: { watts: "sensor.plug_power" },
    sensors: ["sensor.cellar_humidity", { entity: "sensor.plug_power", name: "Plug", icon: "mdi:power-plug" }],
    commands: ["input_select.fridge_program", "input_boolean.eco_night", "button.fridge_send_json", "script.fridge_reset", "sensor.missing"],
  });
  c.hass = hass;
  const h = c.shadowRoot.innerHTML;
  // The forced power sensor's chip, and the sensors' chips (a name given goes first).
  assert.match(h, /data-entity="sensor.plug_power"><ha-icon icon="mdi:flash"><\/ha-icon>82.5 W/);
  assert.match(h, /data-entity="sensor.cellar_humidity" title="Cellar humidity"><ha-icon icon="mdi:information-outline"><\/ha-icon>64 %/);
  assert.match(h, /title="Plug"><ha-icon icon="mdi:power-plug"><\/ha-icon>Plug 82.5 W/);
  // The commands section: a drop-down, a pill, two buttons (a button never pressed is not disabled).
  assert.match(h, /<select data-select="input_select.fridge_program">.*<option value="Holiday" selected>/);
  assert.match(h, /data-cmd-toggle="input_boolean.eco_night" aria-pressed="false">/);
  assert.match(h, /<button class="btn" data-cmd-press="button.fridge_send_json">/);
  assert.match(h, /<button class="btn" data-cmd-press="script.fridge_reset">/);
  c._onChange({ target: { dataset: { select: "input_select.fridge_program" }, value: "Party", blur() {} } });
  c._onClick({ composedPath: () => [{ dataset: { cmdToggle: "input_boolean.eco_night" } }] });
  await flush();
  c._onClick({ composedPath: () => [{ dataset: { cmdPress: "button.fridge_send_json" } }] });
  await flush();
  c._onClick({ composedPath: () => [{ dataset: { cmdPress: "script.fridge_reset" } }] });
  await flush();
  assert.deepEqual(
    hass.calls.map((x) => [x.domain, x.service, x.data.entity_id, x.data.option]),
    [
      ["input_select", "select_option", "input_select.fridge_program", "Party"],
      ["input_boolean", "turn_on", "input_boolean.eco_night", undefined],
      ["button", "press", "button.fridge_send_json", undefined],
      ["script", "turn_on", "script.fridge_reset", undefined],
    ],
  );
});
