// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE FAIT EN DEUX MOTS, pour la ligne de Wily au pied de la première carte :
//  « Wily · Rechnung offen: Verwaltung fragen » — le fait, puis le geste, sur UNE ligne. PUR.
//  La phrase entière reste dans la liste (l'onglet « Heute ») ; ici, la règle de la chose dit son nom court. Une règle qui n'est pas
//  dans la table garde ses propres mots (kern/kurz.js), sans le lieu ni l'article, coupés à la longueur de la ligne.
// ============================================================
const ZUSAGE = ["Zusage offen", "Zusagen offen"], POSTEN = ["Posten offen", "Posten offen"], NACHWEIS = ["Nachweis fehlt", "Nachweise fehlen"], ANFORDERUNG = ["Anfrage überfällig", "Anfragen überfällig"], AUSFALL = ["Ausfall offen", "Ausfälle offen"];
const FAKT = Object.freeze({
  schicht_unbestaetigt: ZUSAGE, anforderung_ueberfaellig_bestaetigung: ZUSAGE, anforderung_ueberfaellig: ANFORDERUNG,
  anforderung_ueberfaellig_ln: ["LN fehlt", "LN fehlen"], anforderung_ueberfaellig_kraftstoff: ["Tankbeleg fehlt", "Tankbelege fehlen"], anforderung_ueberfaellig_verfuegbarkeit: ANFORDERUNG, anforderung_ueberfaellig_anschlaege: ANFORDERUNG, anforderung_ueberfaellig_checkliste: ANFORDERUNG,
  posten: POSTEN, niemand: POSTEN, besetzung_abweichung: POSTEN, ausfall: AUSFALL, abgesagt: AUSFALL, absage_gemeldet: AUSFALL, abwesend: AUSFALL, krankmeldung: AUSFALL,
  schicht_problem: ["Schicht mit Problem", "Schichten mit Problem"], abwesenheit_offen: ["Abwesenheit offen", "Abwesenheiten offen"], einweisung_fehlt: ["Einweisung fehlt", "Einweisungen fehlen"],
  problem_gemeldet: ["Problem gemeldet", "Probleme gemeldet"], tausch_offen: ["Tausch offen", "Tausche offen"],
  ln_fehlt: ["LN fehlt", "LN fehlen"], ln_abgelehnt: ["LN abgelehnt", "LN abgelehnt"], ln_unterschrift_fehlt: ["Unterschrift fehlt", "Unterschriften fehlen"], ln_ruecklauf_zu_pruefen: ["LN zu prüfen", "LN zu prüfen"],
  ln_zuordnung_abweichung: ["LN passt nicht", "LN passen nicht"], ln_korrektur_angefordert: ["LN-Korrektur offen", "LN-Korrekturen offen"], ln_freigabe_ohne_empfaenger: ["LN ohne Empfänger", "LN ohne Empfänger"],
  rechnung_ueberfaellig: ["Rechnung offen", "Rechnungen offen"], rechnung_fehlt: ["Rechnung fehlt", "Rechnungen fehlen"], monat_nicht_abschliessbar: ["Monat noch offen", "Monat noch offen"], schicht_offen: ["Ist-Zeit fehlt", "Ist-Zeiten fehlen"],
  beleg_fehlt: ["Tankbeleg fehlt", "Tankbelege fehlen"], kraftstoff_offen: ["Tankanfrage offen", "Tankanfragen offen"],
  nachweis_laeuft_ab: ["Nachweis läuft ab", "Nachweise laufen ab"], nachweis_ablauf: ["Nachweis läuft ab", "Nachweise laufen ab"], ma_nicht_planbar: NACHWEIS, pflicht_vor_einsatz: NACHWEIS,
  material_rueckgabe_ueberfaellig: ["Rückgabe überfällig", "Rückgaben überfällig"], material_nicht_bereit: ["Material fehlt", "Material fehlt"], bestand_niedrig: ["Bestand niedrig", "Bestand niedrig"],
  fuehrerschein_laeuft_ab: ["Führerschein prüfen", "Führerscheine prüfen"], fahrt_nach_planaenderung: ["Fahrt zu prüfen", "Fahrten zu prüfen"], unterkunft_fehlt: ["Bett fehlt", "Betten fehlen"],
  dokument_auffaelligkeit: ["Dokument auffällig", "Dokumente auffällig"], lv_alarm: ["LV-Budget knapp", "LV-Budgets knapp"], stunden_ohne_lv: ["Stunden ohne LV", "Stunden ohne LV"], nachtrag_wartet: ["Nachtrag ohne Antwort", "Nachträge ohne Antwort"], bg_anzeige_frist: ["Unfallanzeige offen", "Unfallanzeigen offen"],
});
/** Ce qui tient sur la ligne, après « Wily · » (carte de 358 px à 1440, écriture normale). */
export const FAKT_MAX = 36;

/** « Testdorf BÜ: ein Sicherungsposten fehlt » → « Sicherungsposten fehlt » : le lieu et l'article tombent, « ist »/« sind » aussi. */
const entkleidet = (t) => String(t || "").trim().replace(/^[^:]{2,60}: (?=\S)/u, "").replace(/^(ein|eine|der|die|das)\s+/iu, "").replace(/\s(ist|sind|wurde|wurden)\s/u, " ").replace(/^\p{Ll}/u, (c) => c.toUpperCase());
/** Coupé au mot entier, avec « … ». */
function kuerzen(t, max) {
  if (t.length <= max) return t;
  const stueck = t.slice(0, Math.max(1, max - 1)), luecke = stueck.lastIndexOf(" ");
  return `${(luecke > 3 ? stueck.slice(0, luecke) : stueck).replace(/[\s,;:·]+$/u, "")} …`;
}

/** Le fait d'une chose de la liste, à la longueur qui reste à côté du geste (`wort`). */
export function kurzerFakt(e, wort = "", max = FAKT_MAX) {
  const paar = e && Object.hasOwn(FAKT, String(e.regel || "")) ? FAKT[e.regel] : null;
  return kuerzen(paar ? paar[(Number(e.anzahl) || 1) > 1 ? 1 : 0] : entkleidet((e && (e.kurz || e.was)) || ""), Math.max(8, max - String(wort).length - 2));
}
