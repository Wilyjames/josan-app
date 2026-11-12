// ============================================================
//  SMART · MESURE (CH14, PLAN-SMART-1112) — LE MONDE DE BANC.
//  Tout est inventé : aucune personne, aucun chantier réels. Chaque liste
//  est présente (donc LUE) ; plusieurs portent un fait, pour que chaque
//  dimension de la file ait de quoi parler.
// ============================================================
export const JETZT = "2026-09-21T09:00:00.000Z";

const fall = (i, extra = {}) => ({
  sid: `s${i}-erfunden`, baustelle: `Musterstadt ${i} (erfunden)`, titel: "AC23",
  tag: "2026-09-22", beginn: "2026-09-22T06:00:00.000Z",
  person: `M. Muster ${i} (erfunden)`, autor: "Dispo (erfunden)",
  zeit: "2026-09-20T17:30:00.000Z", ...extra,
});

export const WELT = Object.freeze({
  jetzt: JETZT,
  problemSchichten: [], lnFehlt: [fall(1)], lnAbgelehnt2x: [], schichtUnbestaetigt: [fall(2)],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [fall(3)], kontrolleOffen: [], abwesenheitOffen: [],
  materialNichtBereit: [fall(4)], unterkunftFehlt: [fall(5)], fahrtNachPlanaenderung: [fall(6)],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [fall(7, { kennzeichen: "XX-0000 (erfunden)" })],
  fuehrerscheinLaeuftAb: [], materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [fall(8)], todosBlockiert: [], lohnAbrechnungUngesehen: [],
  nkWirksamkeitOffen: [fall(9)], nkFristUeberschritten: [], dokumentAuffaelligkeiten: [],
});

/** Les sources que la coque passe à la Lage (App.jsx, `lageFuer(…, {quellen})`)
 *  et, sous CH1, à la bande (`bandSieben(…, {quellen})`). Formes réelles :
 *  leçon = `lektionenFuerLage`, chaîne/variante = `lageQuellenAus`, ordre =
 *  livre des ordres, Vorschau = `ablaufVorschau`. */
export const QUELLEN = Object.freeze({
  auftraege: [{ id: "a1-erfunden", stand: "offen", titel: "Auftrag (erfunden)", zeit: "2026-09-21T07:00:00.000Z" }],
  lektionen: [{ id: "l1-erfunden", stand: "treffen", text: "Lektion (erfunden)", baustelle: "" }],
  ketten: [{ id: "k1-erfunden", stand: "laeuft", titel: "Ersatz (erfunden)" }],
  varianten: [{ id: "v1-erfunden", status: "erfasst", name: "Variante B (erfunden)", projektId: "p1-erfunden" }],
  vorschau: { dossiers: [{ person: { name: "M. Muster 10 (erfunden)" }, stueck: { name: "G25 (erfunden)", stand: "ja", befristet: true } }] },
});
