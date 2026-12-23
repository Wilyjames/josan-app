// ------------------------------------------------------------
//  12.08 · DÉFAUT n°76 — UNE CATÉGORIE S'AFFICHAIT PAR SA CLÉ.
//
//  Mesuré à l'écran en simulant un coût de chaque sorte : l'inventaire
//  du Statistiker affichait
//
//      unterkunft — 1 pos · 666,00 €
//
//  …en minuscules, au milieu de « Leasing & Miete » et « PSA & Kleidung ».
//  `unterkunft` manquait à cette table, et `katLabel` retombe sur la clé
//  brute. Or le formulaire de la Verwaltung PROPOSE cette catégorie : on
//  pouvait donc la choisir et la voir revenir sous son nom de code.
//
//  `fremdleistung` et `verwaltung` — deux catégories d'`EIGEN_KATEGORIEN` —
//  étaient dans le même cas, sans qu'on les ait encore employées. Les
//  trois entrent, et un banc interdit désormais qu'une catégorie
//  choisissable n'ait pas son mot.
// ------------------------------------------------------------
export const KAT_LABEL = {
  steuern: "Steuern & Versicherungen (Kfz)",
  psa_kleidung: "PSA & Kleidung",
  verpflegung: "Verpflegung",
  ausbildung: "Ausbildung & Schulungen",
  leasing: "Leasing & Miete",
  unterkunft: "Unterkunft & Miete",
  material: "Material",
  fremdleistung: "Fremdleistung",
  verwaltung: "Verwaltung",
  kraftstoff: "Kraftstoff (tatsächlich ausgezahlt)",
  frei: "Freie Kategorien",
};

// mod-statistik 13 (11.11.2026) — LES MOTS DE L'ÉCRAN « WIRTSCHAFT » ET DU COCKPIT. Ils affichaient les CLÉS du
// magasin (« IN_ARBEIT », « lnb », « hotel_statt_fahrten », « erloes », « kostenposition ») — même famille que
// W5/W8 du Wirtschaftsbuch. Une clé inconnue reste lisible telle quelle (jamais vide).
export const BEFUND_STATUS_WORT = { offen: "Offen", in_arbeit: "In Arbeit", abgeschlossen: "Abgeschlossen", zurueckgenommen: "Zurückgenommen" };
export const SZENARIO_WORT = { hotel_statt_fahrten: "Hotel statt Fahrten", stundensatz: "Stundensatz", fehlende_rechnung: "Fehlende Rechnung", frei: "Freies Szenario" };
export const BEREICH_WORT = { lohn: "Lohn", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", unterkunft: "Unterkunft", material: "Material", erloes: "Erlös", sonstiges: "Sonstiges" };
export const BELEG_ART_WORT = { rechnung: "Rechnung", rechnung_fehlt: "Rechnung fehlt", kosten: "Kosten", kostenposition: "Kostenposition", rentabilitaet: "Rentabilität",
  erloes_fakturiert: "Erlös fakturiert", erloes_eingegangen: "Erlös eingegangen", erbracht: "Erbracht, nicht fakturiert", baustelle: "Baustelle",
  geschaetzt: "Geschätzt", punktuell: "Punktuell", nicht_zugeordnet: "Nicht zugeordnet", betrag_unbekannt: "Betrag unbekannt", regel_fehlt: "Regel fehlt",
  bestaetigt: "Bestätigt", hypothese: "Hypothese", einsatz: "Einsatz", schaetzung: "Schätzung", eigene: "Eigene Kosten" };
/** Le mot d'une clé dans une table, sinon la clé elle-même. */
export const wortAus = (tabelle, schluessel) => (tabelle && Object.prototype.hasOwnProperty.call(tabelle, schluessel) ? tabelle[schluessel] : (schluessel || ""));
/** mod-statistik 9b — le mot d'une liste de décisions VIDE : « aucune » seulement quand la liste a été LUE ; une lecture en échec le dit (avant : « Noch keine Entscheidung » sur une panne de lecture). */
export const entscheidungenLeerWort = (q) => (q && q.isError && q.data === undefined ? "Entscheidungen nicht gelesen — die Liste konnte nicht geladen werden."
  : q && q.data === undefined ? "Entscheidungen werden geladen …" : "Noch keine Entscheidung. Steht eine Baustelle auf Rot, ist eine Entscheidung Pflicht.");

/** A6 · 23.12.2026 — les écritures DATEV restées sans compte, dites avec les mots des réglages (« erloes », « kraftstoff »
 *  étaient des clés internes). Une dépense saisie avec son propre mot (« Material », « Sonstiges ») n'est pas la catégorie du
 *  même nom : elle est nommée comme telle, sinon « Material » semblerait sans compte alors que le compte est réglé. */
export function datevOhneKontoText(ohneKonto, tt = (s) => s) {
  return (ohneKonto || []).map((o) => `${datevKategorieWort(o.kategorie, tt)} (${o.anzahl})`).join(", ");
}
export function datevKategorieWort(k, tt = (s) => s) {
  return k === "erloes" ? tt("Erlöse (Rechnungen)") : KAT_LABEL[k] ? tt(KAT_LABEL[k]) : k === "—" ? tt("ohne Kategorie") : `${tt("Ausgabe")} „${k}“`;
}
/** « 7 Ausgaben ohne DATEV-Konto, nicht in der Datei » — la même phrase avant et après l'export ; "" quand tout a son compte. */
export function datevOhneKontoSatz(ohneKonto, tt = (s) => s) {
  const zahl = (nur) => (ohneKonto || []).filter((o) => (o.kategorie === "erloes") === nur).reduce((n, o) => n + o.anzahl, 0);
  const r = zahl(true), a = zahl(false);
  const teile = [r ? `${r} ${tt(r === 1 ? "Rechnung" : "Rechnungen")}` : "", a ? `${a} ${tt(a === 1 ? "Ausgabe" : "Ausgaben")}` : ""].filter(Boolean);
  return teile.length ? `${teile.join(` ${tt("und")} `)} ${tt("ohne DATEV-Konto, nicht in der Datei")}` : "";
}
