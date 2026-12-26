// SMART-2 · 26.12.2026 (Schalter zwilling:leitstand_1226) — « Bester Plan » zählt ab jetzt, wie die Stadt. PUR.
// Der Rechenkern zählt die ganze Woche. Eine Schicht vom Montag, die niemand hatte, stand deshalb am Samstag noch unter « blieben offen », während die Stadt « nichts mehr offen » sagte.
// Hier fällt aus den Summen heraus, was schon zu Ende ist. Die Pläne selbst, ihre Reihenfolge und was sie retten bleiben, wie der Rechner sie gab. Smart, Team, Wily und « Plan senden » lesen alle dieses Ergebnis.
import { stundenText } from "../../v2/kern/zeit.js";

const L = (x) => (Array.isArray(x) ? x : []);
/** Offene Minuten und Schichten einer Woche, die noch nicht zu Ende sind ; vorbei : was davon schon vorüber ist. null : die Woche ist nicht einzeln gelesen. */
export function offenAbJetzt(woche, jetzt) {
  if (!Array.isArray(woche) || !Number.isFinite(jetzt) || woche.some((s) => !s || !s.segment || !Number.isFinite(s.segment.bis))) return null;
  const vorn = woche.filter((s) => s.segment.bis > jetzt), summe = (l) => l.reduce((n, s) => n + (s.minutenOffen || 0), 0);
  return { min: summe(vorn), vorbei: summe(woche) - summe(vorn), schichten: vorn.filter((s) => s.zustand === "offen").length };
}
const mitStunden = (x, a) => ({ ...x, minutenOffen: a.min, stunden: { ...x.stunden, offen: stundenText(a.min) } });
const lageAb = (l, a) => ({ ...mitStunden(l, a), schichtenOffen: a.schichten });

/** Das Ergebnis von `vorschlagen`, mit den Summen ab jetzt. Nichts Vergangenes offen, oder nicht einzeln gelesen : dasselbe Objekt. */
export function planAbJetzt(V) {
  if (!V || V.gelesen !== true || !V.lage || !V.lage.danach) return V;
  const jetzt = (V.gerechnetFuer || {}).jetzt, a = offenAbJetzt(V.woche, jetzt); if (!a || !a.vorbei) return V;
  const optionen = L(V.optionen).map((o) => { const b = offenAbJetzt(o.woche, jetzt); return b ? { ...mitStunden(o, b), ...(o.lage ? { lage: lageAb(o.lage, b) } : {}) } : o; }), o = optionen[0];
  const ueberblick = !a.min ? "Ab jetzt ist diese Woche jede Stunde besetzt. Nichts zu tun." : o ? `${stundenText(a.min)} sind ab jetzt offen. Der beste Weg rettet ${o.stunden.gerettet}, ${o.minutenOffen ? `${o.stunden.offen} bleiben offen` : "nichts bleibt offen"}.`
    : `${stundenText(a.min)} sind ab jetzt offen. ${V.ohneOption ? V.ohneOption.text : "Bisher keine Lösung."}`;
  return { ...V, optionen, ueberblick, lage: { ...V.lage, danach: lageAb(V.lage.danach, a) }, vorbeiOffen: a.vorbei };
}
