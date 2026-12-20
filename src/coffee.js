// ── Coffee machine consumption ───────────────────────────────────────────────
// The cups of the day and of the week, read from the machine's cup counter in the recorder, the descaling countdown
// and its pace. Days are Home Assistant's (its time zone), not the browser's.

// The time zone days are counted in: Home Assistant's, unless the user's profile asks for the browser's.
export function hcZone(hass) {
  return hass?.locale?.time_zone === 'local' ? undefined : hass?.config?.time_zone || undefined;
}

// Year, month (0-11), day and hour of `t` in `tz`.
export var hcPartsFmt = new Map();
export function hcParts(t, tz) {
  var key = tz || '';
  var fmt = hcPartsFmt.get(key);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric' });
    } catch (_) {
      fmt = new Intl.DateTimeFormat('en-US', { hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric' });
    }
    hcPartsFmt.set(key, fmt);
  }
  var p = {};
  fmt.formatToParts(new Date(t)).forEach((x) => { p[x.type] = Number(x.value); });
  return { y: p.year, mo: p.month - 1, d: p.day, h: p.hour % 24 };
}

// The instant of midnight, day `d` of month `mo` (overflow allowed) of year `y`, in `tz`.
export function hcWall(y, mo, d, tz) {
  var guess = Date.UTC(y, mo, d);
  for (var i = 0; i < 2; i++) {
    var p = hcParts(guess, tz);
    var shown = Date.UTC(p.y, p.mo, p.d, p.h);
    guess += Date.UTC(y, mo, d) - shown;
  }
  return guess;
}

// The start of the day of `t` in `tz`, `add` days later (earlier when negative).
export function hcDayStart(t, tz, add) {
  var p = hcParts(t, tz);
  return hcWall(p.y, p.mo, p.d + (add || 0), tz);
}

// The cups of each of the last `n` days, the oldest first and today last, from the counter's history rows (oldest
// first, compressed `s` / `lu` in seconds) and its value now. A drop counts as a reset (the counter started again),
// its new value used since. A day before the first reading is null.
export function hcCoffeeDays(rows, current, now, tz, n) {
  var at = (r) => ((r.lu ?? r.lc) != null ? (r.lu ?? r.lc) * 1000 : Date.parse(r.last_updated || r.last_changed));
  var pts = (rows || []).map((r) => ({ t: at(r), v: Number(r.s ?? r.state) })).filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v));
  if (Number.isFinite(current)) pts.push({ t: now, v: current });
  pts.sort((a, b) => a.t - b.t);
  var out = [];
  for (var k = n - 1; k >= 0; k--) {
    var start = hcDayStart(now, tz, -k), end = hcDayStart(now, tz, -k + 1);
    var prev = null, used = 0, seen = false;
    pts.forEach((p) => {
      if (p.t < start) prev = p.v;
      else if (p.t < end) {
        if (prev != null) used += p.v >= prev ? p.v - prev : p.v;
        prev = p.v;
        seen = true;
      }
    });
    out.push(prev == null ? null : (seen ? used : 0));
  }
  return out;
}

// The cups a day at the user's pace: the mean of the full days known (today left out), null without any.
export function hcCoffeePace(days) {
  var full = days.slice(0, -1).filter((v) => v != null);
  if (!full.length) return null;
  var sum = full.reduce((a, v) => a + v, 0);
  return sum > 0 ? sum / full.length : null;
}

// The grams in one unit of a bean counter (g by default, kg too).
export function hcGrams(unit) {
  return String(unit || 'g').trim().toLowerCase() === 'kg' ? 1000 : 1;
}
