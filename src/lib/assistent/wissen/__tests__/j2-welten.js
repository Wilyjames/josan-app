// J2 (Z1, 13.12.2026) — LES MONDES DU BANC « Josan lit vraiment ». Pas un banc : les données réalistes que les bancs
// j2-*.test.js donnent aux 66 domaines et au groupe de la chaîne. Noms inventés seulement (« Muster », « Beispiel »).
// Chaque groupe garde son jour (`jetzt`) ; les formes sont celles que l'hôte remplit (welt.data, welt.file, welt.wissen).
import { leererTag } from "../../../woche.js";
import { dwKey } from "../../../../modules/durchfuehrung/logic.js";

const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));

// ------------------------------------------------------------------ betrieb (mercredi 16.12.2026, KW51)
const WOCHE_51 = {
  tag: "KW51", monday: "2026-12-14T00:00:00.000Z",
  blocks: [
    { titles: tage((d) => (d < 5 ? "Bahnhof Muster" : "")), spur: "F",
      days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", status: d === 1 ? "Problem" : "", tp: "Tor Nord" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Muster Anna", funktion: "SAKRA" } : {})) },
        { perDay: tage((d) => (d < 5 ? { funktion: "SAKRA" } : {})) }] },
    { titles: tage((d) => (d < 5 ? "Gleis Beispiel" : "")), spur: "N",
      days: tage((d) => (d < 5 ? { uhrzeit: "22:00-06:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Beispiel Ben", funktion: "SIPO" } : {})) }] },
  ],
};
export const betriebWelt = () => ({
  jetzt: "2026-12-16T10:00:00",
  data: { weeks: [JSON.parse(JSON.stringify(WOCHE_51))], stammdaten: {} },
  antraege: [
    { id: "u1", typ: "urlaub", name: "Muster Anna", von: "2026-12-21", bis: "2026-12-23", status: "eingereicht" },
    { id: "u2", typ: "urlaub", name: "Beispiel Ben", von: "2026-12-16", bis: "2026-12-18", status: "genehmigt" },
    { id: "k1", typ: "krank", name: "Muster Carl", von: "2026-12-15", bis: "2026-12-17", status: "eingereicht", grund: "GEHEIMER-GRUND" },
    { id: "z1", typ: "reklamation", name: "Muster Anna", datum: "2026-12-10", status: "eingereicht" },
    { id: "z2", typ: "nachmeldung", name: "Beispiel Ben", datum: "2026-12-12", status: "eingereicht" },
  ],
  file: {
    schichtUnbestaetigt: [{ sid: "s1", name: "Muster Anna", baustelle: "Bahnhof Muster", tag: "2026-12-17" }],
    problemSchichten: [{ name: "Bahnhof Muster", tag: 1 }],
    einweisungFehlt: 2, todosUeberfaellig: 1,
  },
  wissen: {
    betriebDurchfuehrung: { [dwKey("KW51", "Muster Anna")]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } },
    betriebZeitbefunde: {
      a: { tag: "2026-12-15", person: { name: "Muster Anna" }, praesenz: { status: "anwesend" }, ist: null, ort: null, durchfuehrung: { status: "offen" } },
      b: { tag: "2026-12-14", person: { name: "Beispiel Ben" }, praesenz: { status: "anwesend" }, ist: { von: "07:00", bis: "19:00", abgleich: "offen" }, plan: { von: "07:00", bis: "15:00" }, ort: null },
    },
    betriebSonstigeAntraege: [
      { id: "t1", typ: "tausch", status: "beantragt", name: "Muster Anna" },
      { id: "v1", typ: "vorschuss", status: "pruefung", name: "Beispiel Ben", betrag: 777 },
    ],
    betriebKoordination: {
      todos: [
        { id: "x1", titel: "Muster prüfen", status: "offen", besitzerRolle: "chefin", deadline: "2026-12-10" },
        { id: "x2", titel: "Beispiel klären", status: "blockiert", besitzerRolle: "teamleiter" },
      ],
      berichte: [{ id: "b1", abteilung: "verwaltung", titel: "Wochenbericht Muster", status: "neu" }],
    },
    betriebBautagebuch: [{ id: "bt1", week_tag: "KW51", block: 0, tag_index: 0, behinderungen: [{ art: "Gleissperrung verschoben" }] }],
    betriebTagesbericht: { tage: [{ datum: "2026-12-01", status: "einsatz", eintraege: [{ erledigt: "Muster" }] }], zuordnungen: [{ gueltig_ab: "2026-01-01", art: "haupt" }] },
    betriebMitteilungen: { ungelesen: 3 },
    betriebPostfach: { ungelesen: 1 },
    betriebGlocke: { ungelesen: 4, kritisch: 1, wichtig: 2 },
  },
});

// ------------------------------------------------------------------ ressourcen (dimanche 13.12.2026)
export const ressourcenWelt = () => ({
  jetzt: "2026-12-13T10:00:00Z",
  data: { weeks: [JSON.parse(JSON.stringify(WOCHE_51))], stammdaten: {
    mitarbeiter: [{ id: "m1", name: "Max Muster", funktionen: ["100"], tel: "4900000099", start: "Musterweg 9, Musterstadt" },
      { id: "m2", name: "Erika Beispiel", tel: "4900000098" }],
    kunden: ["Musterkunde"], baustellenAdr: { Musterbahnhof: "Musterstraße 1" } } },
  file: {
    unterkunftFehlt: [{ person: "Erika Beispiel", baustelle: "Musterbahnhof", tag: "2026-12-14", grund: "Kein Bett für diese Baustelle" }],
    fahrtNachPlanaenderung: [{ baustelle: "Musterbahnhof", tag: "2026-12-14", grund: "Nicht mehr eingeplant: Erika Beispiel", treffpunkt: "Musterplatz" }],
    materialNichtBereit: [{ name: "Warnbake", baustelle: "Musterbahnhof", tag: "2026-12-15" }], materialRueckgabeUeberfaellig: [{ name: "Warnbake", baustelle: "Musterbahnhof", frist: "2026-12-11" }],
    pflichtVorEinsatz: [{ person: "Erika Beispiel", titel: "Bahnarzt-Untersuchung", tag: "2026-12-14", grund: "Der Nachweis fehlt." },
      { person: "Max Muster", titel: "Sipo-Schein", tag: "2026-12-15", grund: "Der Nachweis ist abgelaufen." }],
    dokumentAuffaelligkeiten: [{ name: "Dublette Musterplan", grund: "Zusammenführen" }],
    fuehrerscheinLaeuftAb: [{ person: "Max Muster", stand: "abgelaufen", frist: "2026-11-01" }],
    fahrzeugBedarf: [], maNichtPlanbar: 1,
  },
  wissen: {
    r_fuhrpark: {
      fahrzeuge: [{ id: "f1", kennzeichen: "MU-ST 1", name: "Sprinter", status: "verfuegbar", tuevBis: "2026-12-01", mitarbeiterId: "m1" },
        { id: "f2", kennzeichen: "MU-ST 2", name: "Kleinbus", status: "werkstatt", tuevBis: "2027-12-01" }],
      zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", von: "2026-12-01" }],
      fuehrerscheine: { m1: { nummer: "X1", gueltigBis: "2026-11-01" } },
      fahrzeugAnfragen: [{ id: "a1", maName: "Erika Beispiel", status: "offen", createdAt: "2026-12-10" }], ereignisse: [],
    },
    r_kraftstoff: { anfragen: [{ id: "k1", name: "Max Muster", status: "eingereicht", betragVorschlag: 150, createdAt: "2026-12-12" },
      { id: "k2", name: "Erika Beispiel", status: "ausgezahlt", createdAt: "2026-11-20", transaktion: { betrag: 60, ts: "2026-11-21T10:00:00Z", datum: "2026-11-21" }, beleg: { status: "fehlt" } }] },
    r_unterkuenfte: [{ id: "u1", name: "Haus Muster", plaetze: 4, belegungen: [{ maId: "m1", name: "Max Muster", von: "2026-12-01", bett: "B1" }] }],
    r_fahrgemeinschaften: [{ id: "g1", datum: "2026-12-14", baustelle: "Musterbahnhof", status: "Bestätigt", fahrer: { name: "Max Muster" },
      mitfahrer: [{ name: "Erika Beispiel" }], plaetze: 3, treffpunkt: "Musterplatz" }],
    r_material: { inventar: [{ id: "i1", name: "Warnbake", bestand: 4, mindest: 5 }],
      bewegungen: [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 7, baustelle: "Musterbahnhof", empfaenger: "Max Muster", ts: "2026-12-10T08:00:00Z" }],
      rueckgaben: [], nichtErhalten: [] },
    r_verwaltung: { dokumentTypen: [{ id: "t1", name: "Sipo-Schein", kategorie: "schein" }, { id: "t2", name: "Aufenthaltstitel", kategorie: "aufenthalt_arbeit" }],
      maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } },
        { id: "d2", mitarbeiterId: "m2", typId: "t2", ablaufAm: "2026-12-20", pruefung: { status: "geprueft" } }], maFunktionen: {} },
    r_postfachOffen: 2, r_postfachStatus: { x: { status: "in_bearbeitung" } },
  },
});

// ------------------------------------------------------------------ kaufmännisch (jeudi 10.12.2026, KW50)
const ktag = (u) => ({ uhrzeit: u, kunde: "Muster AG", status: "" });
const WOCHE_50_KF = { tag: "KW50", monday: "2026-12-07", blocks: [{ titles: ["Musterbaustelle", "Musterbaustelle", "", "", "", "", ""],
  days: [ktag("07:00-15:00"), ktag("07:00-15:00"), {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ gemeldet: "Max Muster", funktion: "SAKRA" }, { gemeldet: "Max Muster", funktion: "SAKRA" }, {}, {}, {}, {}, {}] }] }] };
export const kfWelt = () => ({
  jetzt: "2026-12-10T12:00:00Z",
  data: { weeks: [JSON.parse(JSON.stringify(WOCHE_50_KF))] },
  lnState: { "KW50|0|0": { st: "abgelehnt" }, "KW50|0|1": { st: "hochgeladen" } },
  file: {
    lnLeistungOhneNachweis: [{ baustelle: "Musterbaustelle", tag: "2026-12-08" }], lnAbgelehnt2x: [],
    lnFreigabeOhneEmpfaenger: [{ titel: "Musterbaustelle" }],
    monatNichtAbschliessbar: [{ name: "2026-12", betroffen: [{ label: "LN unvollständig", anzahl: 2 }] }],
    lohnIstAbweichung: [{ name: "Max Muster", minuten: 120 }], lohnAbrechnungUngesehen: [],
    einweisungFehlt: [{ person: "Max Muster", baustelle: "Musterbaustelle", tag: "2026-12-11" }],
  },
  wissen: {
    kfProjekte: { projekte: [{ id: "p1", titel: "Musterprojekt", kunde: "Muster AG", zeitraum: { von: "2026-12-01", bis: "2026-12-20" } }],
      nachtraege: [{ id: "n1", projektId: "p1", status: "genehmigt", betreff: "Mehrstunden", genehmigtTs: "2026-11-01", betrag: 1234 }] },
    kfProjektierung: [{ id: "x1", nummer: "PJ-1", zustand: "zur_pruefung", geltung: { bis: "2026-12-12" } }],
    kfAnforderungen: { anforderungen: [{ id: "a1", typ: "ln_anfordern", gesamt: 3, erledigt: 1, ueberfaellig: 1, faelligkeit: { etikett: "seit gestern" } }] },
    kfLnPruefscore: [{ titel: "LN prüfen · Musterbaustelle · 2 Abweichungen", anzahl: 2, stufe: "kritisch" }],
    kfAbschluss: { "2026-11": { status: "offen" } },
    kfNotation: { vorschlaege: [{ quelle: "puenktlichkeit" }], stellungnahmen: [], schuldfragen: 0 },
    kfAuditProbe: [{ bezeichnung: "Musterbaustelle", gedeckt: 4, gesamt: 6, luecken: 2, score: 67 }],
    kfVerlauf: [{ ts: "2026-12-09T10:00:00Z", domaene: "projekte", aktion: "projekt_angelegt", akteur: "Muster" }],
  },
});

// ------------------------------------------------------------------ zwilling (jeudi 10.12.2026) : la chaîne de l'heure
function zwWoche(tag, monday, ln) {
  const t = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`${tag}-s${i}`) }));
  for (let i = 0; i < 5; i++) { t[i].uhrzeit = "06:00-14:00"; t[i].kunde = "Kunde Muster"; }
  const pers = ["Muster A", "Muster B"].map((n) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i < 5 ? { gemeldet: n, funktion: "150" } : {})) }));
  const w = { tag, monday, blocks: [{ titles: Array.from({ length: 7 }, (_, i) => (i < 5 ? "Baustelle Muster" : "")), days: t, pers }] };
  return { w, ln: Object.fromEntries(ln.map((d) => [`${tag}|0|${d}`, { st: "akzeptiert" }])) };
}
const ZW50 = zwWoche("KW50-erfunden", "2026-12-07", [0, 1]);   // lundi et mardi prouvés, mercredi et jeudi non : la preuve est le goulot
const ZW49 = zwWoche("KW49-erfunden", "2026-11-30", [0, 1, 2, 3, 4]);
export const ZWILLING_FILE = () => ({
  lnLeistungOhneNachweis: [{ sid: "KW50-erfunden-s2", baustelle: "Baustelle Muster", tag: "2026-12-09" }],
  problemSchichten: [{ name: "Baustelle Muster", tag: 3 }],
  fahrtNachPlanaenderung: [{ baustelle: "Baustelle Muster", tag: "2026-12-10", grund: "Gruppe ohne Fahrer" }],
  pflichtVorEinsatz: [{ person: "Muster A", titel: "Sipo-Schein", tag: "2026-12-10", grund: "Der Nachweis ist abgelaufen." }],
  lohnIstAbweichung: [{ name: "Muster B", minuten: 90, text: "GEHEIM-LOHN Muster" }],
  akten: [],
});
export const zwillingWelt = () => ({
  jetzt: "2026-12-10T10:00:00Z",
  data: { weeks: [JSON.parse(JSON.stringify(ZW49.w)), JSON.parse(JSON.stringify(ZW50.w))], stammdaten: { mitarbeiter: [] } },
  lnState: { ...ZW49.ln, ...ZW50.ln },
  file: ZWILLING_FILE(),
  wissen: {
    zwillingSoll: { soll: [{ ziel: "glied:5", einheit: "anteil", wert: 0.9, stand: "2026-12-01T08:00:00Z" }], stand: "2026-12-10T09:00:00Z" },
    zwillingAblaufKontrolle: { gelesen: true, befunde: [{ art: "verspaetet", kette_id: "k1", name: "Ersatz-Ablauf", nr: 2, anzahl: 4, titel: "Ersatz bestätigen", tage: 3,
      traeger: { art: "profil", profil: "einsatzleiter" }, ursachen: [{ art: "frist", am: "2026-12-07" }] }], stand: "2026-12-10T09:00:00Z" },
    zwillingZustand: { fakten: [], ich: ["chefin"], gelesenAm: "2026-12-10T09:58:00Z" },
    zwillingKatalog: { zeilen: [], vertreten: [{ profil: "lnb", durch: "chefin" }], gelesenAm: "2026-12-10T09:58:00Z" },
    zwillingMeineAblaeufe: { gelesen: true, schritte: [{ kette_id: "k9", nr: 1, anzahl: 3, name: "Neuer Auftrag", titel: "Material planen", frist: "2026-12-09" }] },
    zwillingRegler: { ziele: [{ modell: "m1", name: "Ersatz-Ablauf", ist: { quote: 70 }, soll: null }, { modell: "m2", name: "Baustellenende", ist: { quote: 96 }, soll: 90 }],
      szenarien: [{ id: "s1", titel: "Übung", modus: "entwurf" }], darf_regeln: true },
    zwillingAutonomie: { zeilen: [{ id: "a1", e: "Ersatz bestätigen", b: "Plan", m: "Einsatzsteuerung", stufe: 2, grenze: 4, verlauf: { ausgefuehrt: 3, korrigiert: 1, fehler: 0 } }] },
    zwillingMeinZwilling: { heute: "2026-12-10", funktionen: [{ name: "Disposition" }], schritte: [], signale: [{ typ: "ln_fehlt", funktion: "Disposition" }],
      auftraege: [{ id: "t1", titel: "Rückruf Kunde", funktion: "Disposition", frist: "2026-12-11" }], vertretung: { ich_vertrete: [{ funktion: "Lager", datum: "2026-12-10", titular: "Muster Z" }], mich_vertreten: [] } },
    zwillingLehren: [{ id: "l1", bereich: "ln", text: "Zugang erst ab 7 Uhr", geltung: { kunde: "Kunde Muster" } }],
    zwillingKetten: [{ id: "k1", kette: "baustellenende", kontext: { baustelle: "Baustelle Muster" }, schritte: [{ schritt: "material_zurueck", status: "wartet", fuer: ["chefin"], seit: "2026-12-08T08:00:00Z" }], stand: "laeuft" }],
    zwillingBilanzWochen: [{ woche: "2026-W50", kw: 50, montag: "2026-12-07", zeit: "2026-12-07T08:00:00Z", file: [{ id: "x_regel:1", regel: "x_regel", text: "Fall Muster" }] }],
  },
});

// ------------------------------------------------------------------ outils du banc
export function holen(o, pfad) { return pfad.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o); }
export function setzen(o, pfad, wert) {
  const teile = pfad.split("."); const letzter = teile.pop();
  const ziel = teile.reduce((x, k) => (x[k] == null ? (x[k] = {}) : x[k]), o);
  if (wert === undefined) delete ziel[letzter]; else ziel[letzter] = wert;
  return o;
}
/** La même source, lue mais vide : listes vides, comptes à zéro, texte gardé. */
export function leeren(v) {
  if (Array.isArray(v)) return [];
  if (typeof v === "number") return 0;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, leeren(x)]));
  return v;
}
