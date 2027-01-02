// ── Overview: the appliances of a room, of a list or of the home ──────────────
import { HC_ART, HC_KINDS, HC_PROFILES, HC_STATE_COLORS, hcDeviceRoles, hcKindOf, hcPicture } from "./appliance-profiles.js";
import { hcEsc, hcLang, hcT } from "./i18n-helpers.js";
import { HC_BANNER_STYLE, hcSceneOf } from "./illustrated-header.js";
import { ROOM_TYPES, roomTypeOf } from "./room-scene.js";
import { HC_PICTURE_STYLE } from "./shadow-dom-patching.js";
import { OvCard } from "./overview-base.js";
import { ovEditor } from "./overview-editor.js";

const REST = "var(--secondary-text-color, #9e9e9e)";
const WARN = "var(--warning-color, #ffa600)";
const RANKS = { error: 6, aborting: 6, actionrequired: 5, finished: 4, run: 3, pause: 3, delayedstart: 2 };
// The labels the full card's editor already has.
const OWN_LABELS = { illustration: "ed_illustration", animations: "ed_animations", illustration_theme: "ed_illustration_theme", room_type: "ed_room_type", ov_none: "no_device" };
const icon = (name) => `<ha-icon icon="${hcEsc(name)}"></ha-icon>`;
// The words of a chip, drawn as HTML by the card.
const wordsOf = (chip) => {
  const el = document.createElement("template");
  el.innerHTML = chip;
  return el.content.textContent.trim();
};

export class ApplianceOverviewCard extends OvCard {
  static tag = "smart-appliance-overview-card";
  static full = "smart-appliance-card";
  static defaults = { illustration: true, animations: true, illustration_theme: "auto", room_type: "default", columns: 2 };
  static styles = `${HC_PICTURE_STYLE}${HC_BANNER_STYLE.replace(/<\/?style>/g, "")}
    ha-icon { display: inline-flex; }
    .pic .picture { width: 41px; height: 48px; --hc-color: var(--t); }
    .pic .pbadge { min-width: 16px; right: -7px; }
    .counts { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 0 0; }
    .cnt { --k: var(--secondary-text-color, #727272); display: inline-flex; align-items: center; gap: 5px; padding: 1px 9px; border-radius: 12px; font-size: 12px; font-weight: 500; line-height: 20px;
           background: color-mix(in srgb, var(--k) 14%, transparent); color: color-mix(in srgb, var(--k) 45%, var(--primary-text-color)); }
    .cnt i { width: 7px; height: 7px; border-radius: 50%; background: var(--k); }
    .cnt.fault { --k: var(--error-color, #db4437); } .cnt.upkeep { --k: var(--warning-color, #ffa600); }
    .tile.na .txt small { white-space: normal; -webkit-line-clamp: none; display: block; }
    .banner > .ground { display: none; }
    .banner .wall { position: absolute; inset: 0; background: #eef3f4; }
    .banner .wall.sc-laundry { background: #e9f3f7; } .banner .wall.in-room { background: #f6ecdf; }
    .banner.night .wall { background: #283040; } .banner.night .wall.sc-laundry { background: #25313a; } .banner.night .wall.in-room { background: #2a2521; }
    .banner .bart { --hc-color: var(--c); right: 14px; }
    .banner:has(> .acts) .bart { right: 42px; }`;

  // The drawings a device of `entities` can have, for a page that lets them be chosen (see the editor).
  static pictures(asked) {
    return ApplianceOverviewCardEditor.pictures(asked);
  }

  _t(key, vars = {}) {
    const lang = hcLang(this._config?.language || this._hass?.language || document.documentElement.lang);
    return String(hcT(lang, OWN_LABELS[key] || key)).replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all);
  }

  // The entity that stands for an appliance: its state, else its switch, else any of its roles.
  _found() {
    const h = this._hass;
    const { area } = this._config;
    return Object.keys(h.devices || {})
      .filter((id) => hcKindOf(h, id))
      .map((id) => {
        const { roles } = hcDeviceRoles(h, id);
        return [roles.operation_state, roles.power, ...Object.values(roles)].find((e) => typeof e === "string" && h.states[e]);
      })
      .filter((id) => id && (!area || this._areaOf(id)?.area_id === area));
  }

  // The full card, never shown: it reads the appliance, sends its commands and draws it.
  _reader(conf) {
    const { hidden, ...rest } = conf;
    const { language, room_type, illustration_theme, animations } = this._config;
    const config = { type: "custom:smart-appliance-card", language, room_type, illustration_theme, animations, ...rest, show_energy: false, show_water: false, show_settings: false, icon: undefined };
    const key = JSON.stringify(config);
    const readers = (this._readers ||= new Map());
    let card = readers.get(conf.entity);
    if (card?._ovKey !== key) {
      card = document.createElement("smart-appliance-card");
      // Just after the card picker was open, a new card waits to be on screen before it reads anything: this one never is.
      card._plRelease?.();
      card.setConfig(config);
      card._ovKey = key;
      readers.set(conf.entity, card);
    }
    // The last alert of an appliance that is offline comes later, from the recorder.
    card._onRead = () => this.isConnected && this._update();
    card.hass = this._hass;
    return card;
  }

  _item(conf) {
    const card = this._reader(conf);
    const v = card._view;
    if (!v) {
      // Not read (an older copy of the card loaded beside this one): what Home Assistant says of it, never « unavailable » for nothing.
      const st = this._hass.states[conf.entity];
      const na = !st || st.state === "unavailable";
      const label = na ? this._t("st_unavailable") : this._hass.formatEntityState?.(st) || st.state;
      return { id: conf.entity, conf, fullName: conf.name || st?.attributes?.friendly_name || conf.entity, pic: "", tone: REST, na, state: label, label };
    }
    const { ent } = card._r;
    const warnings = v.chips.filter((c) => c.includes("chip warn")).map(wordsOf);
    const extras = v.online && HC_PROFILES[v.kind].simple ? v.chips.filter((c) => c.includes("chip extra")).map(wordsOf).filter((w) => w !== this._t("remote_on")).slice(0, 2) : [];
    const runs = v.running && v.state !== "delayedstart";
    const time = runs && v.finish ? card._leftText(v.finish) : v.startAt ? card._startsText(v.startAt) : "";
    const error = card._error ? this._t(card._error.key) : "";
    const alert = error || (v.tone ? v.status : "") || warnings[0] || "";
    const waits = v.state === "finished" && warnings.length;
    const last = v.last ? this._t("last_alert").replace("{a}", v.last) : "";
    const calm = !RANKS[v.state];
    const actions = [];
    const button = (k, name, key, more = {}) => ({ k, icon: icon(name), label: this._t(key), ...more });
    if (v.online && conf.show_controls !== false) {
      if (v.state === "run" && !HC_PROFILES[v.kind].simple && card._cmd("pause")) actions.push(button("pause", "mdi:pause", "pause"));
      else if (v.state === "pause" && card._cmd("resume")) actions.push(button("resume", "mdi:play", "resume"));
      else if (v.state === "ready" && v.powerOn && card._cmd("start") && card._actionButtons(ent, v.state, false, true).remoteOk) actions.push(button("start", "mdi:play", "start", { sure: true, off: !!card._starting }));
      else if (v.state === "off" && ent.power && conf.show_power !== false) actions.push(button("power", "mdi:power", "power", { off: card._pending.has(ent.power) }));
    }
    const what = error || waits ? alert : [runs && v.program ? v.program : v.statusText, time || (calm && alert) || last || extras.join(" · ")].filter(Boolean).join(" · ");
    return {
      id: conf.entity,
      conf,
      card,
      v,
      runs,
      time,
      ticks: !!(v.finish && v.running) || !!v.startAt || !!waits,
      alert: v.online ? alert : "",
      // A fault, a care it asks for, or out of reach: one of them, the gravest that is sure.
      count: !v.online ? "off" : v.faults || error ? "fault" : v.upkeep ? "upkeep" : "",
      area: this._areaOf(conf.entity),
      fullName: v.name,
      state: what,
      label: v.statusText,
      sub: last || [waits || error ? alert : v.program, time, !waits && calm ? alert : "", extras.join(" · ")].filter(Boolean).join(" · ") || this._areaOf(conf.entity)?.name || "",
      tone: error ? HC_STATE_COLORS.error : calm ? (alert && v.online ? WARN : REST) : HC_STATE_COLORS[v.state],
      on: v.online && (!calm || !!alert),
      na: !v.online,
      // An error, or something it waits for.
      urgent: v.online && RANKS[v.state] > 4,
      rank: v.online ? RANKS[v.state] || (alert ? 1 : 0) : 0,
      whole: (runs && v.progress != null) || !!last,
      kindName: this._t(v.look),
      pic: hcPicture(this._ownIds(v.art, conf.entity), v.state, true, card._lit, card._phase),
      actions,
      bar: runs && v.progress != null ? { level: Math.round(v.progress) / 100 } : null,
    };
  }

  // A drawing whose gradients have ids of their own: several appliances are drawn in the same card.
  _ownIds(art, id) {
    return String(art).replace(/(id="|url\(#)hc-/g, `$1hct-${id.replace(/\W/g, "-")}-`);
  }

  _summary(items) {
    const n = (test) => items.filter(test).length;
    const runs = n((x) => x.runs);
    const done = n((x) => x.v?.state === "finished");
    // What neither is wrong nor asks for a care: a door left open, a program that waits for something.
    const alerts = n((x) => x.alert && !x.count && x.v?.state !== "finished");
    const wrong = items.find((x) => x.rank > 4);
    const lead = wrong || items.find((x) => x.runs) || items.find((x) => x.v?.state === "finished");
    return {
      icon: icon(items.length === 1 ? items[0].v?.icon || "mdi:dishwasher" : "mdi:washing-machine"),
      status: wrong ? wrong.label : runs ? this._t("ov_n_run", { n: runs }) : done ? this._t("ov_n_done", { n: done }) : this._t("ov_idle"),
      tone: lead ? lead.tone : REST,
      sub: [this._t("ov_n_items", { n: items.length }), alerts ? this._t("ov_n_check", { n: alerts }) : ""].filter(Boolean).join(" · "),
      counts: items.length > 1 ? ["fault", "upkeep", "off"].map((k) => [k, n((x) => (x.count || (!x.v && x.na ? "off" : "")) === k)]).filter(([, c]) => c) : [],
    };
  }

  // Under the header, the three told apart: what is wrong, what asks for a care, what is out of reach.
  _head(h) {
    const counts = h.sum.counts || [];
    if (!counts.length) return super._head(h);
    return `${super._head(h)}<div class="counts">${counts.map(([k, c]) => `<span class="cnt ${k}"><i></i>${hcEsc(this._t(`ov_n_${k}`, { n: c }))}</span>`).join("")}</div>`;
  }

  // The appliance that asks for something, else the one that runs, in its room.
  _scene(items) {
    const x = items.filter((i) => i.v).sort((a, b) => b.rank - a.rank)[0];
    if (!x) return "";
    const o = { kind: x.v.look, art: x.v.art, state: x.v.state };
    return `<div class="wall ${roomTypeOf(this._config) ? "in-room" : `sc-${hcSceneOf(o.kind)}`}">${x.card._place(o)}${x.card._subject(o)}</div>`;
  }

  // The time left goes on between two updates.
  _draw(items, sum) {
    super._draw(items, sum);
    clearInterval(this._clock);
    this._clock = this.isConnected && items.some((x) => x.ticks) ? setInterval(() => !this._busy && !document.hidden && this._tick(), 30000) : null;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._clock);
  }

  // The readers are off the page: a progress worked out from the clock is theirs to redo.
  _tick() {
    for (const { card } of this._items || []) card?._tick();
    this._update();
  }

  // Through the full card: the same commands, tries and messages.
  async _act({ card }, k) {
    const done = k === "start" ? card._start() : k === "power" ? card._power() : card._send(k);
    this._update();
    await done;
    if (this.isConnected) this._update();
  }

  _full({ conf }) {
    return conf;
  }
}

const choice = (values, label) => ({ select: { mode: "dropdown", options: values.map((value) => ({ value, label: label(value) })) } });

export const ApplianceOverviewCardEditor = ovEditor({
  card: ApplianceOverviewCard,
  domains: ["sensor", "switch", "binary_sensor", "select"],
  options: ["picture"],
  styles: `${HC_PICTURE_STYLE} .picture { --hc-color: var(--info-color, #039be5); } .art .picture { width: 36px; height: 42px; } .pick .picture { width: 44px; height: 52px; }`,
  choices: (card, _x, tr) => HC_KINDS.map((value) => ({ option: "picture", value, label: tr(value), art: hcPicture(card._ownIds(HC_ART[value], value), "ready", true, false, "") })),
  fields: (tr) => [
    { name: "title", selector: { text: {} } },
    { name: "area", selector: { area: {} } },
    { name: "sort", selector: choice(["config", "state", "name"], (v) => tr(`ov_sort_${v}`)) },
    { name: "columns", selector: { number: { min: 1, max: 4, mode: "slider" } } },
    { name: "illustration", selector: { boolean: {} } },
    { name: "animations", selector: { boolean: {} } },
    { name: "illustration_theme", selector: choice(["auto", "day", "night"], (v) => tr(`theme_${v}`)) },
    { name: "room_type", selector: choice(["default", ...ROOM_TYPES], (v) => tr(`room_${v}`)) },
  ],
});
