// ============================================================
//  24.12.2026 (Chef, par COORD, 17:46) — « IN DIESEN KOSTEN FEHLT … » : ce qui ne peut pas être dans la somme, dit avant qu'on lise le Gewinn.
//  Mesuré en production : Material sans prix, Unterkunft et Fuhrpark jamais saisis ; Kosten, Gewinn et Marge paraissaient complets.
//  Pur : aucun montant n'est calculé ni changé. Une ligne par source : le mot, la raison, l'écran où on la saisit.
//  · une source sans AUCUNE ligne : « nichts erfasst » ; des lignes ailleurs, aucune dans le mois, trimestre ou année montré : « in diesem Zeitraum nichts erfasst » ;
//  · une source non lue n'est pas une source vide : « nicht gelesen », et rien d'autre.
// ============================================================
import { inPeriode, expandRecurring, kostenHorizont, echteKraftstoffMonate } from "./logic.js"; import { istBezahlt } from "./kraftstoffBezahlt1224.js";
import { arbeitgeberSatz } from "./arbeitgeberAnteil1224.js";
import { berlinTag, isoDay } from "../../lib/dates.js"; import { clean } from "../../lib/format.js";

const FUHRPARK = new Set(["fuhrpark_kosten", "fuhrpark_ereignis"]), ECHT = /^kraftstoff_/;
const istFahrzeug = (p) => FUHRPARK.has(p.quelle), istVersicherung = (p) => p.quelle === "fuhrpark_versicherung", istUnterkunft = (p) => p.kategorie === "unterkunft";
const istAusgabe = (p) => !istFahrzeug(p) && !istVersicherung(p) && !istUnterkunft(p) && p.kategorie !== "material" && !ECHT.test(String(p.quelle || ""));
/** [clé, mot, quelles positions, Spalte de quellenGelesen1224, écran, onglet] */
const QUELLEN = [["unterkunft", "Unterkunft", istUnterkunft, "unterkunft", "unterkunft"], ["fuhrpark", "Fuhrpark", istFahrzeug, "sonstige", "fzkosten"],
  ["versicherung", "Versicherung", istVersicherung, "sonstige", "fzversicherung"], ["ausgaben", "Weitere Ausgaben", istAusgabe, "sonstige", "finanzen"]];
const datumDe = (iso) => iso.split("-").reverse().join(".");

/** Ce que la collecte sait et qu'une position ne dit pas : les sorties de Material sans prix (déjà rendues : aucune), et le Material qui a bougé. */
export const materialErfassung = (material, positionenOhnePreis) => ({ bewegungen: ((material && material.bewegungen) || []).length + ((material && material.miete) || []).length,
  ohnePreis: (positionenOhnePreis || []).filter((p) => !(+p.betrag > 0)).map((p) => p.datum || null) });

/**
 * → [{ key, wort, grund, zahl?, view, tab?, wochen?, personen? }]   `personen` : [{ id, name }], donné seulement à qui a « Stundenlöhne » au menu
 * `st` : useStatistik ; `geld` : buildGeld ; `weeks` : le plan ; `sd` : Stammdaten ; `agregatTs` : date de la somme de Lohn lue à la place des taux (null : calculée ici) ;
 * `lohnFehlt` : ni taux ni somme ; `ohneSatz` : personnes sans Lohnsatz ; `mieteOhnePreis` : location sans droit au prix ; `quellenUngelesen` : absences ou Büro non lus.
 */
export function fehltInKosten({ st = {}, geld = null, fuelwk = null, weeks = null, sd = null, periode, anker, agregatTs = null, lohnFehlt = false, ohneSatz = 0, personen = null, mieteOhnePreis = false, quellenUngelesen = [], schaetzungFehlt = false, heute = berlinTag(new Date()) } = {}) {
  const aus = [], dazu = (key, wort, grund, view, mehr = {}) => aus.push({ key, wort, grund, view, ...mehr });
  const ankerIso = anker instanceof Date ? berlinTag(anker) : anker, gross = ["monat", "quartal", "jahr"].includes(periode), drin = (d) => !!d && inPeriode(d, periode, ankerIso);
  const alle = expandRecurring(st.alleKosten || [], { bis: kostenHorizont(periode, ankerIso), jeMonat: true }), ungelesen = st.ungelesen || {};
  // Lohn
  if (lohnFehlt) dazu("lohn", "Lohn", "für diesen Zeitraum keine Summe da", "lohnauto", { tab: "monat" });
  else {
    const tag = agregatTs && berlinTag(new Date(agregatTs)); if (tag && tag < heute) dazu("lohnstand", "Lohn", "Stand {datum}", "lohnauto", { tab: "monat", zahl: datumDe(tag), platz: "{datum}" });
    if (+ohneSatz > 0) dazu("lohnsatz", "Lohnsätze", +ohneSatz === 1 ? "{n} Person ohne Satz" : "{n} Personen ohne Satz", "loehne", { zahl: +ohneSatz, ...(personen && personen.length ? { personen } : {}) });
  }
  for (const k of quellenUngelesen || []) dazu(`ungelesen:${k}`, k, "nicht gelesen", "lohnauto", { tab: "monat" });
  if (sd && !arbeitgeberSatz(sd, ankerIso)) dazu("arbeitgeber", "Arbeitgeberanteile", "nicht enthalten", "lohnauto", { tab: "konditionen" });
  // Material
  const m = st.erfassung && st.erfassung.material;
  if (ungelesen.material) dazu("material", "Material", "nicht gelesen", "material");
  else if (m) {
    const n = m.ohnePreis.filter(drin).length, da = alle.some((p) => p.kategorie === "material");
    if (n) dazu("material", "Material", n === 1 ? "{n} Ausgabe ohne Preis" : "{n} Ausgaben ohne Preis", "material", { zahl: n });
    else if (!m.bewegungen && !da) dazu("material", "Material", "nichts erfasst", "material");
    if (mieteOhnePreis) dazu("miete", "Mietmaterial", "für dieses Profil nicht sichtbar", "material");
  }
  // Kraftstoff : payé, ou estimé semaine par semaine ; une semaine à venir ne manque pas encore
  if (ungelesen.kraftstoff || schaetzungFehlt) dazu("kraftstoff", "Kraftstoff", "nicht gelesen", "fuel");
  else if (geld && Array.isArray(geld.all)) {
    const echt = st.echterKraftstoff || new Set(), karte = echteKraftstoffMonate(st.alleKosten || [], echt), wochen = new Set(), ohneRoute = new Set();
    for (const e of geld.valid || geld.all) { const w = (weeks || [])[e && e.wi]; if (w && e.auto && e.wirk && e.wirk.fuel && (!(fuelwk || {})[w.tag] || fuelwk[w.tag].fails > 0) && !istBezahlt(karte, echt, clean(e.baustelle), isoDay(e.date)) && e.date && isoDay(e.date) <= heute && drin(isoDay(e.date))) ((fuelwk || {})[w.tag] ? ohneRoute : wochen).add(w.tag); }
    if (wochen.size) dazu("kraftstoff", "Kraftstoff", wochen.size === 1 ? "{n} Woche nicht berechnet" : "{n} Wochen nicht berechnet", "fuel", { zahl: wochen.size, wochen: [...wochen] });
    // 25.12.2026 : eine berechnete Woche kann Fahrten ohne Route haben (`fails`, lib/geld.js#calcFuelWeek) ; sie zählen mit 0 € und fehlten hier
    if (ohneRoute.size) dazu("strecken", "Strecken", ohneRoute.size === 1 ? "{n} Woche mit Fahrten ohne Route" : "{n} Wochen mit Fahrten ohne Route", "fuel", { zahl: ohneRoute.size, wochen: [...ohneRoute] });
  }
  for (const [key, wort, passt, spalte, view] of QUELLEN) {
    if (ungelesen[spalte]) { if (!aus.some((x) => x.wort === wort)) dazu(key, wort, "nicht gelesen", view); continue; }
    const l = alle.filter(passt);
    if (!l.length) dazu(key, wort, "nichts erfasst", view); else if (gross && !l.some((p) => drin(p.datum))) dazu(key, wort, "in diesem Zeitraum nichts erfasst", view);
  }
  if (st.erfassung && st.erfassung.abzuegeUngelesen) dazu("lohnabzug", "Lohnabzüge für Bußgeld und Selbstbeteiligung", "nicht gelesen", "lohnauto", { tab: "monat" });
  return aus;
}
/** Combien de coûts n'ont pas de date (règle du Chef du 11.11. : ils comptent dans chaque période). Les coûts qui reviennent chaque mois en ont une. */
export const kostenOhneDatum = (st) => ((st && st.alleKosten) || []).filter((p) => p && !p.datum && +p.betrag !== 0).length;
/** [["2026-10", 2]] : geschlossene Monate des Zeitraums, deren Kosten sich danach geändert haben (nachAbschluss1224.js). */
export function geaendertNachAbschluss(st, periode, anker) {
  const iso = anker instanceof Date ? berlinTag(anker) : String(anker || ""), gross = ["monat", "quartal", "jahr"].includes(periode);
  return Object.entries((st && st.erfassung && st.erfassung.nachAbschluss) || {}).filter(([m, n]) => n > 0 && (gross ? inPeriode(`${m}-15`, periode, iso) : m === iso.slice(0, 7))).sort();
}
/** « 13 Ausgaben ohne Preis », dans la langue de l'écran. */
export const grundText = (x, t = (s) => s) => t(x.grund).replace(x.platz || "{n}", x.zahl ?? "");
/** La phrase entière, pour CSV, PDF, Excel et Wily. */
export const fehltSatz = (l, t = (s) => s) => (l.length ? `${t("In diesen Kosten fehlt:")} ${l.map((x) => `${t(x.wort)} (${grundText(x, t)})`).join(", ")}.` : "");
