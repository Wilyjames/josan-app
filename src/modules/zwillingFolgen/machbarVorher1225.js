// ============================================================
//  WAR DAS NICHT SCHON BEREIT? (JUMEAU-3, 25.12.2026 ; concept 7.9 et 18.6) — die Machbarkeit wurde bei jedem Öffnen neu gerechnet, und niemand sah, dass die Antwort eine andere war.
//  Die letzte Antwort je Schicht bleibt auf diesem Gerät, je Konto : das Wort und die Uhrzeit, sonst nichts. Ist die neue anders, steht die alte daneben ; ist sie schlechter, geht das Signal « Machbarkeitsnachweis neu prüfen ».
//  « Nicht geprüft » zählt nicht : eine Quelle, die schweigt, ist keine Antwort.
// ============================================================
import { ANTWORT_WORT, schlimmste } from "../../lib/zwilling/dossierMachbarkeit1225.js";
import { nachweisId, nachweisMelden, schichtVon, signalWeg } from "../../lib/zwilling/loesen/bereitSignal1225.js";
import { kontoVon } from "../../lib/zwilling/loesen/konto-liste.js";
import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { uhr } from "../../lib/zwilling/loesen/vertrag.js";

const HOECHSTENS = 200, FACH = "josan:zwilling:machbar-vorher", ort = () => { const k = kontoVon(null); return k ? `${FACH}@konto:${k}` : null; };
const lesen = (o) => { try { const x = JSON.parse(globalThis.localStorage.getItem(o) || "{}"); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch { return {}; } };
const wann = (am, jetzt) => { const d = new Date(am), t = berlinTag(d); return `${t === berlinTag(jetzt) ? "heute" : `am ${anzeigeTag(t)}`} um ${uhr(d)}`; };
/** Dieselbe Schicht mit und ohne die Person des vollen Knopfs : zwei Fragen, zwei Antworten. */
const fachVon = (id, s) => (s && s[id] && s[id].mit ? `${id}+` : id);
/** PUR. `alt` : { [Schlüssel]: { a, am, vor?: { a, am } } } → { neu, m (mit dem Satz von vorher), schlechter: [id], gut: [id] }. */
export function vergleichen(m, alt = {}, jetzt = new Date(), s = null) {
  const neu = { ...alt }, je = { ...m.je }, schlechter = [], gut = [], am = jetzt.toISOString();
  for (const [id, x] of Object.entries(m.je || {})) {
    if (!ANTWORT_WORT[x.antwort] || x.antwort === "ungeprueft") continue; const fach = fachVon(id, s), da = alt[fach]; let vor = null;
    if (da && da.a !== x.antwort) { vor = { a: da.a, am: da.am }; if (schlimmste([da.a, x.antwort]) === x.antwort) schlechter.push(id); } else if (da) vor = da.vor || null;
    if (x.antwort === "bereit") gut.push(id); if (vor && vor.a === x.antwort) vor = null;
    neu[fach] = { a: x.antwort, am, ...(vor ? { vor } : {}) };
    if (vor) je[id] = { ...x, vorher: { wort: ANTWORT_WORT[vor.a], am: vor.am }, satz: `${String(x.satz || "").trim()} War ${wann(vor.am, jetzt)} „${ANTWORT_WORT[vor.a]}“.`.trim() };
  }
  const l = Object.values(je); return { neu: Object.fromEntries(Object.entries(neu).sort((a, b) => String(b[1].am).localeCompare(String(a[1].am))).slice(0, HOECHSTENS)), m: { ...m, je, ...(l.length === 1 ? { satz: l[0].satz } : {}) }, schlechter, gut };
}
/** Merken, danebenstellen, melden. Ohne Konto oder ohne Gerätespeicher : dieselbe Antwort wie immer. `s` : { [id]: { schicht: « schicht:… », ort, weekTag, mit: mit der Person des vollen Knopfs } }. */
export function mitVorher(m, s, jetzt = new Date()) {
  const o = m && m.je ? ort() : null; if (!o) return m;
  try {
    const alt = lesen(o), r = vergleichen(m, alt, jetzt, s), A = (id) => alt[fachVon(id, s)]; globalThis.localStorage.setItem(o, JSON.stringify(r.neu));
    const mit = (id) => { const x = s[id], t = x && schichtVon(x.schicht, jetzt); return t ? { s: t, ort: x.ort, weekTag: x.weekTag, vor: { wort: ANTWORT_WORT[A(id).a], am: A(id).am }, wort: ANTWORT_WORT[m.je[id].antwort] } : null; };
    const l = r.schlechter.map(mit).filter(Boolean), weg = r.gut.filter((id) => A(id) && A(id).a !== "bereit").map((id) => s[id] && schichtVon(s[id].schicht, jetzt)).filter(Boolean).map(nachweisId);
    if (l.length) nachweisMelden(l, jetzt); if (weg.length) signalWeg(weg); return r.m;
  } catch (e) { console.warn("[machbar-vorher]", e && e.message); return m; }
}
