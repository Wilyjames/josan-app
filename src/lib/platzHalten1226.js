// 26.12.2026 (A5) : was PlatzHalter.jsx frei hält. Die Karte meldet, was aus ihr geworden ist ; das Gerät merkt sich nur ihre Höhe in Pixeln, je Breite.
const stand = new Map(), hoerer = new Set(), breit = () => { try { return window.innerWidth >= 900 ? "breit" : "schmal"; } catch { return "breit"; } }, key = (name) => `josan:platz:${name}:${breit()}`;
/** Erster Besuch : die Höhe der zugeklappten Karte, am Bildschirm gemessen. */
export const ERSTE_HOEHE = Object.freeze({ scheine: { breit: 120, schmal: 273 } });
export const platzHoeren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** "" solange niemand etwas weiß, dann "karte" oder "nichts". */
export const platzStand = (name) => stand.get(name) || "";
export function platzHoehe(name) {
  try { const x = localStorage.getItem(key(name)), n = Number(x); if (x !== null && Number.isFinite(n) && n >= 0 && n < 900) return n; } catch { /* kein Speicher : die erste Höhe */ }
  return (ERSTE_HOEHE[name] || {})[breit()] || 0;
}
/** Die Karte steht (mit ihrer Höhe), oder es gibt keine. `hoehe` null : nicht merken (die Lesung ist gescheitert). */
export function platzMelden(name, was, hoehe = null) {
  if (hoehe !== null) try { localStorage.setItem(key(name), String(Math.round(hoehe))); } catch { /* nur die Höhe fürs nächste Mal */ }
  if (stand.get(name) === was) return; stand.set(name, was); for (const f of [...hoerer]) f();
}
/** Nur für Bänke. */
export const _platzVergessen = () => stand.clear();
