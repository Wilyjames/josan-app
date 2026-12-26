// ============================================================
//  26.12.2026 · JUMEAU-2 — BESTÄTIGTE SCHICHTEN, DIE DER LOHN NICHT ZAHLT : NENNEN UND IN EINEM GRIFF FESTSTELLEN.
//
//  Seit dem 01.10. zahlt der Lohn eine vergangene Schicht nur mit Feststellung oder freigegebener Ist-Zeit (lib/lohn.js,
//  konstatOffen). Der Lohn-Monat nannte nur die Zahl ; der Weg führte in die Durchführung der gerade offenen Woche.
//  Hier : dieselbe Tür wie die Zahl (zaehltMit, konstatOffen), nach Wochen, und das Feststellen in einem Griff.
//  Nichts läuft von selbst. Wer laut Antrag abwesend war, wird nie mitgenommen ; was in einem abgeschlossenen Monat liegt
//  oder abgesagt ist, lässt das Repository der Durchführung liegen und sagt es.
//  Schlüssel `lohn:konstat_monat_1226`, AUS. Fiche : docs/schalter/lohn-konstat-monat-1226.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { konstatOffen } from "../../lib/lohn.js";
import { berlinTagPlus, isoDay } from "../../lib/dates.js";
import { zaehltMit, normLohnKonfig } from "./logic.js";
import { karteOder } from "../zeitbefund/leser.js";
import { dsKey } from "../durchfuehrung/logic.js";
import { planRefVon } from "../durchfuehrung/planTor.js";

export const KONSTAT_MONAT_SCHALTER = "lohn:konstat_monat_1226";
export const konstatMonatAn = () => { try { return schalterAn(KONSTAT_MONAT_SCHALTER) === true; } catch { return false; } };

/** Die Schichten hinter der Zahl `konstatOffenImMonat` : dieselbe Tür, dieselbe Menge. Ohne `monat` : alle Monate. */
export function konstatOffenListe({ einsaetze = [], konfig = null, ist = {}, befund = null, monat = null, statusMap = null } = {}) {
  const K = normLohnKonfig(konfig), karte = karteOder(befund, { ist });
  return (einsaetze || []).filter((e) => e && e.date && (!monat || isoDay(e.date).slice(0, 7) === monat) && zaehltMit(e, K, statusMap) && konstatOffen(e, karte.istFuer(e), e.date));
}

/** Nach Wochen, älteste zuerst. `abwesend` : (e) => Antrag | null ; diese Schichten stehen getrennt und gehen nie im Griff mit. */
export function konstatWochen(liste, abwesend = () => null) {
  const w = new Map();
  for (const e of liste) {
    if (!w.has(e.weekTag)) w.set(e.weekTag, { tag: e.weekTag, monday: e.monday, da: [], weg: [], minuten: 0 });
    const x = w.get(e.weekTag); (abwesend(e) ? x.weg : x.da).push(e); x.minuten += Number.isFinite(+e.net) ? +e.net : 0;
  }
  return [...w.values()].sort((a, b) => Math.min(...[...a.da, ...a.weg].map((e) => +new Date(e.date))) - Math.min(...[...b.da, ...b.weg].map((e) => +new Date(e.date))));
}

/** « Alba Testmann (4), Bruno Probe (2) » */
export function namenMitZahl(l) {
  const n = new Map(); for (const e of l) n.set(e.name, (n.get(e.name) || 0) + 1);
  return [...n].sort((a, b) => String(a[0]).localeCompare(String(b[0]), "de")).map(([k, v]) => `${k} (${v})`).join(", ");
}

/** Schreibt Woche für Woche durch die Tür der Durchführung. Rendert, was wirklich steht : gelesen, nicht gezählt. */
export async function konstatFeststellen({ wochen, maIdVon = () => null, akteur, repo }) {
  const posten = [], zu = [], abgesagt = [], geaendert = []; let fehler = "";
  for (const w of wochen) {
    if (!w.da.length) continue;
    const eintraege = w.da.map((e) => ({ name: e.name, maId: e.maId || maIdVon(e.name), schichtKey: dsKey(e), datum: e.date, baustelle: e.baustelle, planRef: planRefVon({ ...e, datum: e.date }), gesehen: "offen" }));
    try {
      const r = await repo.alleDurchgefuehrt({ tag: w.tag, eintraege, akteur });
      zu.push(...(r.uebersprungen || [])); abgesagt.push(...(r.abgesagt || [])); geaendert.push(...(r.geaendert || []));
      const liegt = new Set([...(r.uebersprungen || []), ...(r.abgesagt || []), ...(r.geaendert || [])].map((z) => `${z.name}|${z.schichtKey}`));
      posten.push(...eintraege.filter((z) => !liegt.has(`${z.name}|${z.schichtKey}`)).map((z) => ({ ...z, tag: w.tag })));
    } catch (e) { fehler = (e && e.message) || "Fehlgeschlagen"; break; }
  }
  return { posten, zu, abgesagt, geaendert, fehler };
}

/** Rückgängig : jede Feststellung dieses Griffs wieder offen. Was seither jemand anders geändert hat, bleibt. */
export async function konstatZuruecknehmen({ posten, akteur, grund, repo }) { const r = await repo.alleZuruecknehmen({ posten, akteur, grund }); return { n: r.anzahl, nicht: r.nicht }; }

/** Welche Monate haben noch bestätigte Schichten ohne Feststellung ? Älteste zuerst, ohne die abgeschlossenen : [{ monat, n }]. */
export function konstatMonate(liste, abschluesse = {}, ohneZusage = []) {   // `ohneZusage` zählt mit, bestimmt aber nicht den Einstieg (`k` = nur Feststellungen)
  const n = new Map(), zaehle = (e, feld) => { const m = isoDay(e.date).slice(0, 7); if (((abschluesse || {})[m] || {}).status === "geschlossen") return; const x = n.get(m) || { monat: m, n: 0, k: 0 }; x.n += 1; x[feld] += 1; n.set(m, x); };
  for (const e of liste) zaehle(e, "k"); for (const e of ohneZusage) zaehle(e, "z");
  return [...n.values()].map(({ monat, n: alle, k }) => ({ monat, n: alle, k })).sort((a, b) => a.monat.localeCompare(b.monat));
}
/** Womit der Lohn-Monat aufgeht : der älteste vergangene Monat, in dem noch etwas festzustellen ist. null : wie bisher. */
export const startMonat = (monate, jetzt) => (monate.find((m) => m.monat < jetzt && (m.k ?? m.n) > 0) || {}).monat || null;
/** Die Tür liest eine Woche auf einmal : der Monat in Wochenstücken [{ ab, bis }]. */
export function wochenStuecke(ab, bis) { const aus = []; for (let a = ab; a <= bis;) { const so = berlinTagPlus(a, (7 - new Date(`${a}T12:00:00Z`).getUTCDay()) % 7), b = so > bis ? bis : so; aus.push({ ab: a, bis: b }); a = berlinTagPlus(b, 1); } return aus; }

/** Dieselben Schichten über alle Monate, ohne Absagen : für die Liste der offenen Monate. */
export const ohneZusageAlle = ({ einsaetze = [], statusMap = null, heute }) => (einsaetze || []).filter((e) => e && e.unbestaetigt && e.date && isoDay(e.date) < heute && ((statusMap && statusMap.get(e.id)) || {}).st !== "abgelehnt");

/** Vergangene Schichten im Plan, die ohne gültige Zusage nicht in den Lohn zählen (`unbestaetigt` setzt lib/woche.js, hier wird nicht neu geurteilt).
 *  Je Woche und Person ; `nein` : wer abgesagt hat, steht getrennt. */
export function ohneZusageWochen({ einsaetze = [], monat, statusMap = null, heute }) {
  const w = new Map(), nein = [];
  for (const e of einsaetze || []) {
    if (!e || !e.unbestaetigt || !e.date) continue;
    const iso = isoDay(e.date); if (iso.slice(0, 7) !== monat || iso >= heute) continue;
    if (((statusMap && statusMap.get(e.id)) || {}).st === "abgelehnt") { nein.push(e); continue; }
    if (!w.has(e.weekTag)) w.set(e.weekTag, { tag: e.weekTag, ab: iso, personen: new Map() });
    const x = w.get(e.weekTag), k = e.maId || e.name; if (iso < x.ab) x.ab = iso;
    if (!x.personen.has(k)) x.personen.set(k, []); x.personen.get(k).push(e);
  }
  return { nein, wochen: [...w.values()].sort((a, b) => a.ab.localeCompare(b.ab)).map((x) => ({ tag: x.tag, personen: [...x.personen.values()].map((l) => ({ name: l[0].name, l })).sort((a, b) => String(a.name).localeCompare(String(b.name), "de")) })) };
}
