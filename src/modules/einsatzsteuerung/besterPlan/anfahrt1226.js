// SMART-2 · 26.12.2026 (Schalter zwilling:leitstand_1226) — « Bester Plan » nach der Anfahrt, wie die Stadt (seite/anfahrt.js). PUR.
// Der Rechenkern kennt nur gelesene Fahrzeiten. Sind nur Entfernungen da, tat er so, als stünde der Ersatz sofort auf der Baustelle : « +106,5 Std. » in Smart, während die Stadt abzog, was niemand mehr erreicht.
// Eine Regel für alle : Abfahrt nie vor jetzt, Ankunft = Abfahrt + Fahrzeit, das Team beginnt mit der letzten Person. Kommt sie nach dem Ende, verlässt die Schicht den Plan mit allen ihren Schritten.
// Fehlt eine Entfernung, wird nichts abgezogen und nichts geraten.
// Dasselbe beim Bett : Ohne gelesene Fahrzeit verlangt der Rechenkern an einer Baustelle mit Bett für jede Person eins. Ist die Fahrt bekannt und kurz, braucht sie keins (seine eigene Regel, und die der Stadt).
import { stundenText } from "../../v2/kern/zeit.js";
import { ankunft, arbeitAb } from "./anfahrtZeit1226.js";
import { segmentWort } from "../../planspiel1215/host/plan1222/simkern/worte.js";
import { optionTitel } from "../../planspiel1215/host/plan1222/simkern/optionen.js";
import { ART } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { FAHRT_REGEL } from "../../fahrgemeinschaft/fahrzeit.js";

const L = (x) => (Array.isArray(x) ? x : []), klein = (x) => String(x ?? "").trim().toLowerCase();
const mitte = (l) => { const s = [...l].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
/** WEGE { km, kmMatrix, kmh, bett } → (Person, Baustelle) → { km, min } | null : eigene Tankanfrage, sonst gemessen, sonst das Mittel der Kollegen. */
export function wegLeser(W) {
  const eigen = new Map(), gemessen = new Map(), je = new Map(), kmh = Number(W && W.kmh) || 0;
  for (const [p, b, km] of L(W && W.km)) { const o = klein(b); eigen.set(`${p}|${o}`, Number(km)); if (!je.has(o)) je.set(o, []); je.get(o).push(Number(km)); }
  for (const [p, b, km] of L(W && W.kmMatrix)) gemessen.set(`${p}|${klein(b)}`, Number(km));
  return (p, b) => { const o = klein(b), k = `${p}|${o}`, km = eigen.get(k) ?? gemessen.get(k) ?? (je.has(o) ? mitte(je.get(o)) : null); return km == null || !kmh ? null : { km, min: Math.round(km / kmh * 60) }; };
}

/** « … für „Ort“, Mo 28.12.2026, 22:00–06:00 Uhr » : Ort und Zeit. Aus dem Satz, denn der Plan nennt auch Schichten nach Sonntag, die nicht in der Woche stehen. */
const ortZeit = (t) => (/„[^“]+“, .*? Uhr/.exec(String(t || "")) || [""])[0];
const istBett = (s) => /^Bett /.test(String(s.text || ""));
const titelAus = (schritte, alt) => {
  const t = optionTitel({ wahl: schritte.map((s) => ({ zustand: "bereit", besetzung: s.fahrzeugId || !s.personId ? [] : [{ personId: s.personId, neu: !istBett(s), unterkunft: istBett(s) ? { art: "frei" } : null }], fahrzeug: s.fahrzeugId ? { art: "neu", fahrzeugId: s.fahrzeugId } : null })) });
  return /, Nacharbeiten$/.test(alt || "") && t !== "Nacharbeiten" ? `${t}, Nacharbeiten` : t;
};

const BETT = Object.freeze({ km: 400, min: 180 });
function optionNach(o, vor, { weg: wegVon, bett, jetzt, puffer }) {
  if (!Array.isArray(o.woche)) return o;
  const weg = new Set(); let ab = 0, sicherAb = 0;
  const woche = o.woche.map((z) => {
    const v = vor.get(z.schichtId), g = v ? v.minutenOffen - z.minutenOffen : 0, { von, bis } = z.segment || {}; if (!(g > 0) || !(bis > von)) return z;
    const fahrt = [...new Set(L(o.schritte).filter((s) => s.schichtId === z.schichtId && s.personId && !s.fahrzeugId && !istBett(s)).map((s) => s.personId))].map((p) => (wegVon(p, z.baustelle) || { min: null }).min); if (!fahrt.length || fahrt.includes(null)) return z;
    const an = Math.max(...fahrt.map((m) => ankunft(von, jetzt, m, puffer))), ganz = arbeitAb(von, bis, Math.max(von, jetzt)), mach = an >= bis ? 0 : Math.min(g, Math.round((ganz > 0 ? g / ganz : 1) * arbeitAb(von, bis, an))); if (mach === g) return z;
    ab += g - mach; if (z.zustand === "gedeckt") sicherAb += g - mach; if (!mach) { weg.add(z.schichtId); return v; }
    return { ...z, minutenOffen: z.minutenOffen + g - mach };
  });
  const kurz = (s) => { const ort = istBett(s) ? /„([^“]+)“/.exec(s.text) : null, w = ort ? wegVon(s.personId, ort[1]) : null; return !!w && w.km < bett.km && w.min < bett.min; }, ohneBett = L(o.schritte).some(kurz);
  if (!ab && !ohneBett) return o;
  const schritte = L(o.schritte).filter((s) => !weg.has(s.schichtId) && !kurz(s)), bettWer = new Set(schritte.filter(istBett).map((s) => String(s.personId))), bettWo = new Set(schritte.filter(istBett).map((s) => ortZeit(s.text))), leute = new Set(schritte.filter((s) => !s.fahrzeugId).map((s) => String(s.personId))), wagen = new Set(schritte.map((s) => s.fahrzeugId).filter(Boolean).map(String));
  const wo = (l) => l.map((z) => `„${z.baustelle}“, ${segmentWort(z.segment)}`), fort = wo(o.woche.filter((z) => weg.has(z.schichtId))), da = new Set(wo(woche.filter((z) => !weg.has(z.schichtId) && schritte.some((s) => s.schichtId === z.schichtId))));
  let aktionen = L(o.aktionen).filter((a) => { const w = a.werte || {}; return a.art === ART.ersatz ? !weg.has(a.objekt && a.objekt.id) : a.art === ART.belegen ? bettWer.has(String(w.maId)) : a.art === ART.mitfahren ? leute.has(String(w.maId)) : a.art === ART.fahrzeug ? wagen.has(String(w.fahrzeugId)) : true; });
  const ersatz = aktionen.filter((a) => a.art === ART.ersatz); aktionen = aktionen.filter((a) => a.art !== ART.planSenden || ersatz.some((e) => e.werte.weekTag === a.werte.weekTag));
  const handarbeit = L(o.handarbeit).filter((h) => (/^Zuerst die Abwesenheit/.test(h.text) ? ersatz.length > 0 : /^Unterkunft suchen für „/.test(h.text) ? bettWo.has(ortZeit(h.text)) : !fort.some((t) => h.text.includes(t) && !da.has(t))));
  const gerettet = o.minutenGerettet - ab, sicher = Math.max(0, (o.minutenSicher || 0) - sicherAb), offen = o.minutenOffen + ab, zahl = { minutenOffen: offen, stunden: { ...o.stunden, gerettet: stundenText(gerettet), sicher: stundenText(sicher), offen: stundenText(offen) } };
  return { ...o, ...zahl, minutenGerettet: gerettet, minutenSicher: sicher, woche, schritte, aktionen, handarbeit, titel: weg.size || ohneBett ? titelAus(schritte, o.titel) : o.titel, ...(ab ? { satz: `${stundenText(gerettet)} gerettet, die Anfahrt ist abgezogen.`, anfahrt: { minuten: ab, unerreichbar: weg.size } } : {}),
    effekte: L(o.effekte).filter((e) => !L(e.schichtIds).length || e.schichtIds.some((id) => !weg.has(id))),
    ...(o.lage ? { lage: { ...o.lage, minutenOffen: offen, stunden: { ...o.lage.stunden, offen: stundenText(offen) }, schichtenOffen: woche.filter((z) => z.zustand === "offen").length } } : {}) };
}

/** Das Ergebnis von `vorschlagen` nach der Anfahrt. `um` : die echte Minute, wenn eine kommende Woche ab ihrem Montag gerechnet ist. Ohne Entfernungen, oder kommt jeder rechtzeitig : dasselbe Objekt. */
export function planNachAnfahrt(V, wege, { puffer = FAHRT_REGEL.puffer, um = null } = {}) {
  const jetzt = V && V.gelesen === true ? um ?? (V.gerechnetFuer || {}).jetzt : null; if (!wege || !Number.isFinite(jetzt) || !Array.isArray(V.woche) || !L(V.optionen).length) return V;
  const vor = new Map(V.woche.map((z) => [z.schichtId, z])), weg = wegLeser(wege), bett = { ...BETT, ...(wege.bett || {}) }, neu = V.optionen.map((o) => optionNach(o, vor, { weg, bett, jetzt, puffer })); if (neu.every((o, i) => o === V.optionen[i])) return V;
  const optionen = neu.filter((o) => o.minutenGerettet > 0), o = optionen[0], offen = V.lage && V.lage.danach ? V.lage.danach.minutenOffen : 0;
  return { ...V, optionen, ueberblick: `${stundenText(offen)} sind offen. ${o ? `Der beste Weg rettet ${o.stunden.gerettet}, ${o.minutenOffen ? `${o.stunden.offen} bleiben offen` : "nichts bleibt offen"}.` : UNERREICHBAR}`, ...(o ? {} : { ohneOption: { text: UNERREICHBAR, gruende: [] } }) };
}
const UNERREICHBAR = "Niemand käme noch vor dem Ende der Schicht an.";
