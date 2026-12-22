// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — INTÉRIEUR « FINANZEN » : Kunden, Rechnungen, Erlöse (clé planspiel:innen_finanzen_1218, AUS).
//  Cliquer Finanzen, Bilanz, Monat, Quartal, Rentabilität ou le Bahnhof « Freigegeben / Bilanz » ouvre : chaque facture
//  sortante du Rechnungsausgang, son état (offen, überfällig, bezahlt, storniert, Gutschrift), ses montants de facture,
//  son client, sa Baustelle, ses Objekte (A-Nummern), les Abläufe en cours et les gestes existants pour la régler.
//  Module PUR (contrat : ./_innen.js).
//
//  RÈGLE STRICTE (COORD 18.12 19:41) : aucun élément de paie — ni Lohn, ni Lohnabzug, ni Vorschuss, ni Stundenlohn, ni
//  Konten des Mitarbeiter, ni bewegungen —, même agrégé. Seules les factures et les recettes clients / projets, avec leur
//  statut. C'est pourquoi ce lecteur NE réutilise PAS src/lib/geld.js ni src/modules/ln/rechnung.js : tous deux importent
//  src/lib/lohn.js. Les deux règles nécessaires (Storno, Gutschrift) sont recopiées ligne à ligne de geld.js (l.21, l.84-88).
//
//  QUELLEN (noms exacts du code) — toutes facultatives ; absente → « nicht gelesen » :
//   · rechnreg    = le Rechnungsausgang tel que l'app le garde ({ stand, rows }, lu par FinanzenView / RechnungAbgleich ;
//                   lignes de parseRegister, lib/excel.js, et registerV5.js) : LUS par ligne : nr, datum, anr, von, bis,
//                   zeitraumText, netto, brutto, eingB, offen, kunde, baustelle, faellig, status, ersatzNr, nichtMehrImRegister.
//   · baustellen  = les Baustellen des Stammdaten [{ id, name }] : le nom de la ligne → baustelleId.
//   · signale     = la file des signaux de la Lage : [{ code|regel|typ, objektId?, rechnungNr? }].
//  Aucun Mitarbeiter, aucun nom de personne : une facture n'en porte pas ici.
// ============================================================
import {
  NICHT_GELESEN, leerWort, txt, liste, istObj, istFehler, darfInnen, verweigert, baustellenIndex,
  katalogAblaeufe, ablaeufeBauen, gestenBauen, signaleBauen, nachId, nachLink, isoTag, standBauen, nichtGelesenEintrag,
} from "./_innen.js";
import { mitKw, tagVon, standTag } from "./_kw.js";   // la semaine (option kw, ordre COORD 22:52)

export const DOMAENE = "finanzen";
export const INNEN_FINANZEN_SCHALTER = "planspiel:innen_finanzen_1218";
export const INNEN_SCHLUESSEL = INNEN_FINANZEN_SCHALTER;
/** Les écrans qui montrent déjà les factures ou les recettes : l'un d'eux ouvre l'intérieur. */
export const ANSICHTEN = Object.freeze(["finanzen", "rentab", "bilanz", "monat", "quartal"]);
export const QUELLEN = Object.freeze(["rechnreg", "baustellen", "signale"]);

export const ABLAUF_IDS = Object.freeze([
  "d2_ln_rechnung", "d2_ln_rechnung_bestaetigen", "d2_ln_zahlungseingang", "d2_ln_erloes", "d2_ln_nachtrag_abrechnen",
  "d1_app_rechnung_register", "d1_app_rechnung_manuell", "d1_app_manuelle_rechnung", "d1_app_erloes_zuordnen",
  "d1_app_woche_abrechnen", "d4_statistik_leistungszeitraum",
]);
export const SIGNALE = Object.freeze({ rechnung_fehlt: "Rechnung fehlt" });

const SCHIRME = [
  [/^src\/modules\/ln\//, { view: "ln" }],
  [/^src\/modules\/statistik\//, { view: "statzuord" }],
  [/./, null],
];

// Recopiées de src/lib/geld.js (l.21 et l.84-88), sans l'importer (geld.js tire lohn.js).
const istStorno = (s) => String(s || "").toLowerCase().startsWith("storn");
function istGutschrift(row) {
  const s = String(row.status || "").toLowerCase();
  if (/gutschr|avoir|gut\.?\s|storno-?gut/.test(s)) return true;
  return Number(row.netto) < 0 || Number(row.eingNetto) < 0 || Number(row.brutto) < 0;
}
const betrag = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? NICHT_GELESEN : Math.round(Number(v) * 100) / 100);
const anrTeile = (s) => String(s || "").split(/[,;/\s]+/).map((x) => txt(x).toUpperCase()).filter(Boolean);
const ZUSTAND_TEXT = Object.freeze({ storniert: "storniert", gutschrift: "Gutschrift", bezahlt: "bezahlt", offen: "offen",
  ueberfaellig: "überfällig", unbekannt: NICHT_GELESEN });

/** L'état d'une facture d'après sa ligne (offen = montant encore dû, faellig = échéance). */
function zustandVon(row, heute) {
  if (istStorno(row.status)) return "storniert";
  if (istGutschrift(row)) return "gutschrift";
  // F43 B5 : Number("") et Number(null) valent 0 — une colonne « offen » vide ou absente n'est PAS « bezahlt » (nicht gelesen)
  const offen = row.offen == null || txt(row.offen) === "" ? NaN : Number(row.offen);
  if (!Number.isFinite(offen)) return txt(row.status) ? txt(row.status).toLowerCase() : "unbekannt";
  if (offen <= 0.005) return "bezahlt";
  const f = isoTag(row.faellig);
  return f && heute && f < heute ? "ueberfaellig" : "offen";
}

function lesenInnenFinanzenOhneKw(quellen = {}, { profil = null, heute = null, rechte = null } = {}) {
  if (!darfInnen(rechte, ANSICHTEN)) return verweigert(DOMAENE);
  void profil;
  const q = istObj(quellen) ? quellen : {};
  const leer = leerWort(q);
  const tag = isoTag(heute) || null;
  const R = istObj(q.rechnreg) && !istFehler(q.rechnreg) && Array.isArray(q.rechnreg.rows) ? q.rechnreg : null;
  const nichtGelesen = [];
  if (!R) nichtGelesen.push(nichtGelesenEintrag("rechnreg"));
  const bauId = baustellenIndex(q.baustellen);
  if (!bauId) nichtGelesen.push(nichtGelesenEintrag("baustellen"));
  if (!Array.isArray(q.signale)) nichtGelesen.push(nichtGelesenEintrag("signale"));

  const objekte = [], links = [];
  const imAblauf = new Map(ABLAUF_IDS.map((id) => [id, R ? [] : null]));
  const add = (ab, id) => { const l = imAblauf.get(ab); if (l && !l.includes(id)) l.push(id); };
  const gesehen = new Set();
  const summe = { offen: 0, ueberfaellig: 0, bezahlt: 0, storniert: 0, gutschrift: 0 };

  for (const row of liste(R && R.rows)) {
    if (!istObj(row) || !txt(row.nr)) continue;
    const nr = txt(row.nr);
    if (gesehen.has(nr)) continue;
    gesehen.add(nr);
    const id = `rechnung:${nr}`, z = zustandVon(row, tag);
    if (summe[z] != null) summe[z] += 1;
    const von = isoTag(row.von), bis = isoTag(row.bis);
    objekte.push({ id, art: "rechnung", titel: `Rechnung ${nr}`, zustand: z,
      zustandText: (ZUSTAND_TEXT[z] || z) + (row.nichtMehrImRegister ? " · nicht mehr im Register" : "") + (istStorno(row.status) && txt(row.ersatzNr) ? ` (Ersatz ${txt(row.ersatzNr)})` : ""),
      stand: isoTag(row.datum) || NICHT_GELESEN,
      werte: { datum: leer(isoTag(row.datum), row, "datum"), faellig: leer(isoTag(row.faellig), row, "faellig"),
        leistungszeitraum: txt(row.zeitraumText) || (von || bis ? [von, bis].filter(Boolean).join(" – ") : leer("", row, "zeitraumText")),
        netto: leer(betrag(row.netto), row, "netto"), brutto: leer(betrag(row.brutto), row, "brutto"), eingegangen: leer(betrag(row.eingB), row, "eingB"), offen: leer(betrag(row.offen), row, "offen"),
        kunde: leer(txt(row.kunde), row, "kunde") },
      innen: null });
    const b = txt(row.baustelle) && bauId ? bauId(row.baustelle) : null;
    if (b) links.push({ von: id, nach: `baustelle:${b}`, art: "fuer_baustelle" });
    if (txt(row.kunde)) links.push({ von: id, nach: `kunde:${txt(row.kunde)}`, art: "an_kunde" });
    for (const a of anrTeile(row.anr)) links.push({ von: id, nach: `auftrag:${a}`, art: "objekt" });
    if (z === "offen" || z === "ueberfaellig") add("d2_ln_zahlungseingang", id);
  }
  for (const id of ABLAUF_IDS) if (id !== "d2_ln_zahlungseingang") imAblauf.set(id, null);

  const kat = katalogAblaeufe(ABLAUF_IDS, quellen);
  const objVon = (aid) => imAblauf.get(aid);
  const signalObjekt = (e) => (txt(e.rechnungNr) ? `rechnung:${txt(e.rechnungNr)}` : txt(e.objektId) || null);

  return {
    domaene: DOMAENE, titel: "Finanzen",
    stand: { ...standBauen(q, QUELLEN, tag), registerStand: R ? txt(R.stand) || NICHT_GELESEN : NICHT_GELESEN,
      rechnungen: R ? { anzahl: gesehen.size, ...summe } : NICHT_GELESEN },
    objekte: objekte.sort(nachId),
    links: links.sort(nachLink),
    ablaeufe: ablaeufeBauen(kat, objVon),
    signale: signaleBauen(Array.isArray(q.signale) ? q.signale : null, SIGNALE, signalObjekt),
    gesten: gestenBauen(kat, SCHIRME, objVon),
    nichtGelesen,
  };
}

/** La semaine (option `kw`, contrat de ./_kw.js) : Rechnungsdatum (passé), échéance d'une facture encore due (futur). Aucune donnée de paie : jamais lue ici. */
export const KW_REGEL = Object.freeze({
  datum: (o) => (o.art === "rechnung" ? tagVon(o.werte && o.werte.datum) : standTag(o)),
  plan: (o) => (o.art === "rechnung" && (o.zustand === "offen" || o.zustand === "ueberfaellig") ? tagVon(o.werte && o.werte.faellig) : null),
});
/** L'intérieur ; `kw` absent → la sortie d'aujourd'hui, même référence. */
export function lesenInnenFinanzen(quellen = {}, opts = {}) {
  return mitKw(lesenInnenFinanzenOhneKw(quellen, opts), opts, KW_REGEL);
}
