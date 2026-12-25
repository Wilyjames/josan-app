// ============================================================
//  25.12.2026 · A4 (CONCEPTS-100-1225, concept 1 n° 1) — VOR JEDER GESTE · FUHRPARK, KRAFTSTOFF, MATERIAL. Frisch lesen, die Geste spielen (hausMaterial, hausFuhrpark, hausTank), sagen was sich ändert.
//  Der Druck geht durch die Türen des Zwillings (loesen/ausfuehren.js) : dieselben Rechte, dieselben Prüfungen, derselbe Weg zurück. Nicht gelesen, kein Recht am Plan : die Zeile schweigt.
// ============================================================
import { berlinTag } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import { merken } from "./getan.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), still = (p) => p.catch((e) => { console.warn("[folgen] nicht gelesen", e && e.message); return null; });
/** Was gelesen wird (Bänke : eigenes, nie die echte Datenbank). */
export const QUELLEN = {
  wohnen: async () => (await import("../../lib/zwilling/loesen/u-wohnen-fahrt-tueren.js")).WF_HAUS.welt(),
  fgs: async () => (await import("../../lib/zwilling/loesen/u-fahrt-tueren.js")).FA_HAUS.welt(),
  haus: async () => (await import("../../lib/zwilling/loesen/u-ressourcen-tueren.js")).RS_HAUS,
  stamm: async () => (await import("../../lib/lohnsaetze.js")).stammdatenLesen(),
  fahrten: async () => (await import("../../lib/zwilling/loesen/freiesFahrzeug.js")).fahrten(),
  todos: async () => (await (await QUELLEN.haus()).koord()).uebersicht().then((u) => (u && !u.leseFehler ? u.todos : [])),
};
/** Wer tippt, liest nicht bei jedem Zeichen neu : acht Sekunden gilt, was gelesen ist ; nach einer Lösung sofort wieder frisch. */
const MERK = new Map(); export const frischLesen = () => MERK.clear();
const einmal = (k, f) => { const m = MERK.get(k); if (m && Math.abs(Date.now() - m.am) < 8000) return m.p; const p = f().catch((e) => { MERK.delete(k); throw e; }); MERK.set(k, { am: Date.now(), p }); return p; };
const ART = { mat: "hausMaterial.js", fz: "hausFuhrpark.js", kf: "hausTank.js" };
/** Unterkunft, Fahrgemeinschaft, Abweichung, Rechnung (hausVier.js, JUMEAU-2) : Abweichung und Rechnung hält der Schirm schon in der Hand. */
const VIER = new Set(["uk", "fg", "nk", "re"]);
async function vier(art, was, daten, { jetzt, Q }) {
  const V = await import("./hausVier.js"), heute = berlinTag(jetzt); if (art === "nk" || art === "re") return V.vierFolge(was, daten, { heute });
  if (art === "uk") { const W = await still(einmal("wohnen", () => Q.wohnen())); return W ? V.vierFolge(was, daten, { ...W, heute }) : null; }
  const [weeks, F] = await Promise.all([still(einmal("plan", async () => (await Q.haus()).plan())), was === "fg_fahrer" ? still(einmal("fgs", () => Q.fgs())) : null]); return weeks ? V.vierFolge(was, daten, { weeks, fgs: F && F.fgs, hand: F && F.hand, scheine: F && F.fuhr ? F.fuhr.fuehrerscheine || {} : null, heute }) : null;
}
/** @returns sicht für FolgenZeile (+ schritte, knopf, statt) oder null */
export async function hausRechnen(was, daten, { jetzt = new Date(), Q = QUELLEN } = {}) {
  const art = was.split("_")[0]; if (VIER.has(art)) return vier(art, was, daten, { jetzt, Q }); if (!ART[art]) return null; const H = await Q.haus(), heute = berlinTag(jetzt), weeks = await still(einmal("plan", () => H.plan())); if (!weeks) return null;
  if (art === "mat") { const [M, lager, todos] = await Promise.all([import("./hausMaterial.js"), still(einmal("mat", () => H.lesen("rsMaterial"))), still(einmal("todos", () => Q.todos()))]); return lager ? M.materialFolge(was, daten, { weeks, lager, todos, heute }) : null; }
  if (art === "fz") { const [F, fuhr, stammdaten, fahrten] = await Promise.all([import("./hausFuhrpark.js"), still(einmal("fz", () => H.lesen("rsFuhrpark"))), still(einmal("stamm", () => Q.stamm())), still(einmal("fahrten", () => Q.fahrten()))]); return fuhr && stammdaten ? F.fuhrparkFolge(was, daten, { weeks, stammdaten, fuhr, fahrten: L(fahrten), heute, jetzt }) : null; }
  const [T, tank, fuhr] = await Promise.all([import("./hausTank.js"), still(einmal("kf", () => H.lesen("rsKraftstoff"))), was === "kf_nein" ? still(einmal("fz", () => H.lesen("rsFuhrpark"))) : null]); return tank ? T.tankFolge(was, daten, { weeks, tank, fuhr, heute, jetzt }) : null;
}
/** Die Schritte, die dieses Profil schreiben darf. Fehlt das Recht für einen, der zur Lösung gehört, so steht kein Knopf da ; ein Schritt mit `extra` fällt einfach weg. */
export async function duerfen(schritte) {
  const [{ alleLoesungen, darf, loesungMit }, { werJetzt }, { darfPlanen, nurPlaner }] = await Promise.all([import("../../lib/zwilling/loesen/register.js"), import("../../lib/zwilling/loesen/ausfuehren.js"), import("../../lib/zwilling/planungNur1225.js")]), wer = werJetzt(), alle = alleLoesungen();
  const geht = (s) => { const l = alle.find((x) => x.id === s.loesung) || (loesungMit(s.loesung, s.ursache, s.dinge, wer) || {}).loesung; return !!l && darf(l, wer); }; const l = L(schritte);
  // wer wohin geht, entscheidet die Einsatzleitung (planungNur1225.js) : aus der Lösung wird ihre Aufgabe
  const zu = (s) => { const x = alle.find((y) => y.id === s.loesung); return !darfPlanen(wer.drole) && !!x && nurPlaner(x.porte, wer.schreibRechte || undefined); }; if (l.some((s) => !s.extra && zu(s))) { const g = l.filter((s) => !s.extra && zu(s)).map((s) => ({ ursache: s.ursache, loesung: `aufgabe-${s.ursache}`, dinge: s.dinge, einsatzleitung: true })); return g.every((s) => loesungMit(s.loesung, s.ursache, s.dinge, wer)) ? g : []; }
  return l.every((s) => s.extra || geht(s)) ? l.filter(geht) : [];
}
const satzVon = (l) => l.map((t) => txt(t).replace(/\.$/u, "")).filter(Boolean).join(". ") + ".";
/** Die gewählte Lösung, Schritt für Schritt. Was sie getan hat, steht mit « Rückgängig » im Band der App. `tat` : die Geste des Schirms davor ; sie hat ihren eigenen Rückweg, also sagt der Knopf, dass nur die Lösung zurückgeht (JUMEAU-2 25.12.). */
export async function wegGehen(schritte, { tat = "", tun = null, zeigen = null, id = `haus-${Date.now()}` } = {}) {
  const A = tun || (await import("../../lib/zwilling/loesen/ausfuehren.js")), erg = [], texte = []; frischLesen(); merken(id, { art: "band", text: tt("Wird eingetragen …") }); (zeigen || (await import("./GetanBand.jsx")).bandZeigen)();
  for (const s of L(schritte)) { let r; try { r = await A.ausfuehren(s); } catch (e) { r = { ok: false, getan: [], nicht: [["", txt(e && e.message)]] }; } if (r.ok) { texte.push([r.text, L(r.namen).join(", "), r.hinweis].filter(Boolean).join(": ")); if (r.zurueck) erg.push({ zurueck: r.zurueck, getan: r.getan }); } else texte.push((L(r.nicht)[0] || [])[1] || r.text || "Das wurde nicht gespeichert."); }
  const alles = erg.length > 0 && erg.length === texte.length, nur = L(schritte).every((s) => /^aufgabe-/u.test(txt(s.loesung))) ? "Aufgabe" : "Lösung";
  merken(id, { art: "band", text: satzVon(texte), erg: alles ? erg : null, knopf: tat ? `${nur} zurücknehmen` : "Rückgängig", ...(tat ? { danach: `${tt(`Die ${nur} ist zurückgenommen.`)} „${tt(tat)}“ ${tt("bleibt.")}` } : {}), zurueck: alles ? async (l) => { const nein = []; for (const x of [...l].reverse()) { const r = await A.zuruecknehmen(x.zurueck, x.getan); if (!r.ok) nein.push(r.text); } return nein; } : null });
  return { id, erg };
}
