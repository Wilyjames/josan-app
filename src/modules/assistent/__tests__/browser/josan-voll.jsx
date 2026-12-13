// ============================================================
//  Z1 (13.12.2026) — SCÈNE « Josan voll » (clé josan:wissen_voll_1213). DONNÉES INVENTÉES, aucun réseau.
//  Le VRAI écran « Josan-Assistent » (AssistentFrage gross) sous la VRAIE feuille (styles.js).
//  Le monde réunit les fixtures inventées des bancs gruppe-*-1213 (noms « Muster », « Beispiel »).
//  Les sources réelles (useWissenQuellen) sont remplacées par une source vide (import map de josan-voll.html).
//  ?f=<Frage>   posée à l'ouverture (setter natif + input, puis clic sur « Fragen »)
//  ?rolle=chefin (défaut) · ?rolle=ma : le Mitarbeiter (drole null, sa personne) · ?rolle=unterkunft …
//  ?dark=1 · ?an=0 : clé éteinte (l'écran d'hier)
//  ?premium=1 : D16 (13.12.2026) — allume josan:antwort_premium_1213 (cartes à chiffres)
//  ?breit=1 : J3 (13.12.2026) — allume josan:antwort_breit_1213 (la carte sur la largeur du moniteur, deux colonnes)
//  ?kette=1 : J2 (13.12.2026) — allume aussi josan:wissen_kette_1213 et Mein Regelkreis (zwilling:profil_regelkreis_1213) :
//             « Was ist der Engpass? », « Wie steht mein Regelkreis? », « Warum ist Nachgewiesen rot? »…
//  ?voll=1 : + clé josan:voll_handeln_1213 (gestes d'Aufträge, autonomie, scénarios) · ?stufe3=1 : la ligne « Erinnern » réglée au niveau 3
//            J3 : + KW52, numéros de commande sur Gleis Beispiel, la Pension liée à Gleis Beispiel (stopp, personne qui fait défaut)
//  Source volontairement NON lue : kfProjekte (« Welche Projekte laufen gerade? » → « noch nicht gelesen »).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import AssistentFrage from "../../components/AssistentFrage.jsx";

const q = new URLSearchParams(location.search);
const AN = q.get("an") !== "0";
const VOLL = q.get("voll") === "1";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:stundenkette_1213": "an",
  "zwilling:ablauf_kontrolle_1213": "an", "zwilling:ein_zustand_1213": "an", "zwilling:katalog_verteilung_1213": "an", "zwilling:regler_1213": "an",
  ...(AN ? { "josan:wissen_voll_1213": "an" } : {}),
  ...(AN && q.get("kette") === "1" ? { "josan:wissen_kette_1213": "an", "zwilling:profil_regelkreis_1213": "an" } : {}),
  ...(VOLL ? { "josan:voll_handeln_1213": "an", "josan:buero_auftraege_1121": "an", "josan.antrag_arten": "ein", "josan.handeln": "ein" } : {}),
  ...(q.get("premium") === "1" ? { "josan:antwort_premium_1213": "an" } : {}),
  ...(q.get("breit") === "1" ? { "josan:antwort_breit_1213": "an" } : {}), ...(q.get("skala") === "1" ? { "josan:eine_skala_1213": "an" } : {}) };   // J3 (13.12.2026) : la carte sur la largeur du moniteur   // D16 (13.12.2026) : la réponse en carte à chiffres
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

// ---------- le monde inventé ----------
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const leer = () => ({ uhrzeit: "", kunde: "", status: "" });
// KW50 (07.12) : la semaine passée (banc zwilling) ; KW51 (14.12) : cette semaine (banc betrieb).
const KW50 = { tag: "KW50", monday: "2026-12-07", blocks: [{ titles: ["Baustelle Muster", "", "", "", "", "", ""],
  days: tage((d) => (d === 0 ? { uhrzeit: "06:00-14:00", kunde: "Kunde Muster", status: "" } : leer())),
  pers: ["Muster A", "Muster B", "Muster C"].map((n) => ({ perDay: tage((d) => (d === 0 ? { gemeldet: n, funktion: "150" } : {})) })) }] };
const KW51 = { tag: "KW51", monday: "2026-12-14T00:00:00.000Z", blocks: [
  { titles: tage((d) => (d < 5 ? "Bahnhof Muster" : "")), spur: "F",
    days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", status: d === 1 ? "Problem" : "", tp: "Tor Nord", kunde: "Muster AG" } : {})),
    pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Muster Anna", funktion: "SAKRA" } : {})) },
      { perDay: tage((d) => (d < 5 ? { funktion: "SAKRA" } : {})) }] },
  { titles: tage((d) => (d < 5 ? "Gleis Beispiel" : "")), spur: "N",
    days: tage((d) => (d < 5 ? { uhrzeit: "22:00-06:00", ...(VOLL ? { anr: d < 3 ? "5001" : "5002" } : {}) } : {})),   // J3 : les numéros de commande (LV) d'un stopp
    pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Beispiel Ben", funktion: "SIPO" } : {})) }] },
] };
// J3 (?voll=1) : la semaine prochaine, pour les 4 semaines d'un stopp ou d'une personne qui fait défaut
const KW52 = { tag: "KW52", monday: "2026-12-21", blocks: [{ titles: tage((d) => (d < 3 ? "Gleis Beispiel" : "")), days: tage((d) => (d < 3 ? { uhrzeit: "22:00-06:00", anr: "5002" } : {})),
  pers: [{ perDay: tage((d) => (d < 3 ? { gemeldet: "Beispiel Ben", funktion: "SIPO" } : {})) }, { perDay: tage((d) => (d < 3 ? { gemeldet: "Muster Anna", funktion: "SAKRA" } : {})) }] }] };
const JETZT = new Date("2026-12-16T10:00:00");

const WELT = {
  jetzt: JETZT,
  data: { weeks: VOLL ? [KW50, KW51, KW52] : [KW50, KW51], stammdaten: {
    mitarbeiter: [{ id: "m1", name: "Max Muster", funktionen: ["100"] }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Muster Anna" }, { id: "m4", name: "Beispiel Ben" }],
    kunden: ["Muster AG", "Kunde Muster"], baustellenAdr: { "Bahnhof Muster": "Musterstraße 1" } } },
  antraege: [
    { id: "u1", typ: "urlaub", name: "Muster Anna", von: "2026-12-21", bis: "2026-12-23", status: "eingereicht" },
    { id: "u2", typ: "urlaub", name: "Beispiel Ben", von: "2026-12-16", bis: "2026-12-18", status: "genehmigt" },
    { id: "z1", typ: "reklamation", name: "Muster Anna", datum: "2026-12-10", status: "eingereicht" },
  ],
  lnState: { "KW51|0|0": { st: "abgelehnt" }, "KW51|0|1": { st: "hochgeladen" } },
  file: {
    schichtUnbestaetigt: [{ sid: "s1", name: "Muster Anna", baustelle: "Bahnhof Muster", tag: "2026-12-17" }],
    problemSchichten: [{ name: "Bahnhof Muster", tag: 1 }], einweisungFehlt: 2, todosUeberfaellig: 1,
    unterkunftFehlt: [{ person: "Erika Beispiel", baustelle: "Bahnhof Muster", tag: "2026-12-17", grund: "Kein Bett für diese Baustelle" }],
    fahrtNachPlanaenderung: [{ baustelle: "Bahnhof Muster", tag: "2026-12-17", grund: "Nicht mehr eingeplant: Erika Beispiel", treffpunkt: "Musterplatz" }],
    materialNichtBereit: [], materialRueckgabeUeberfaellig: [{ name: "Warnbake", baustelle: "Bahnhof Muster", frist: "2026-12-11" }],
    pflichtVorEinsatz: [{ person: "Max Muster", titel: "Sipo-Schein", tag: "2026-12-17", grund: "Der Nachweis ist abgelaufen." }],
    dokumentAuffaelligkeiten: [{ name: "Dublette Musterplan", grund: "Zusammenführen" }],
    fuehrerscheinLaeuftAb: [{ person: "Max Muster", stand: "abgelaufen", frist: "2026-11-01" }],
    fahrzeugBedarf: [], maNichtPlanbar: 1,
    lnLeistungOhneNachweis: [{ baustelle: "Bahnhof Muster", tag: "2026-12-15" }, { baustelle: "Gleis Beispiel", tag: "2026-12-14" }], lnAbgelehnt2x: [],
    lnFreigabeOhneEmpfaenger: [{ titel: "Bahnhof Muster" }],
    monatNichtAbschliessbar: [{ name: "2026-12", betroffen: [{ label: "LN unvollständig", anzahl: 2 }] }],
  },
  wissen: {
    // groupe betrieb
    betriebDurchfuehrung: {},
    betriebZeitbefunde: {
      a: { tag: "2026-12-15", person: { name: "Muster Anna" }, praesenz: { status: "anwesend" }, ist: null, ort: null, durchfuehrung: { status: "offen" } },
      b: { tag: "2026-12-14", person: { name: "Beispiel Ben" }, praesenz: { status: "anwesend" }, ist: { von: "07:00", bis: "19:00", abgleich: "offen" }, plan: { von: "07:00", bis: "15:00" }, ort: null },
    },
    betriebSonstigeAntraege: [{ id: "t1", typ: "tausch", status: "beantragt", name: "Muster Anna" }],
    betriebKoordination: {
      todos: [{ id: "x1", titel: "Musterplan prüfen", status: "offen", besitzerRolle: "chefin", deadline: "2026-12-10" },
        { id: "x2", titel: "Beispiel klären", status: "blockiert", besitzerRolle: "teamleiter" }],
      berichte: [{ id: "b1", abteilung: "verwaltung", titel: "Wochenbericht Muster", status: "neu" }],
    },
    betriebBautagebuch: [],
    betriebTagesbericht: { tage: [{ datum: "2026-12-15", status: "einsatz", eintraege: [{ erledigt: "Muster" }] }], zuordnungen: [{ gueltig_ab: "2026-01-01", art: "haupt" }] },
    betriebMitteilungen: { ungelesen: 3 }, betriebPostfach: { ungelesen: 1 }, betriebGlocke: { ungelesen: 4, kritisch: 1, wichtig: 2 },
    // groupe ressourcen
    r_fuhrpark: {
      fahrzeuge: [{ id: "f1", kennzeichen: "MU-ST 1", name: "Sprinter", status: "verfuegbar", tuevBis: "2026-12-01", mitarbeiterId: "m1" },
        { id: "f2", kennzeichen: "MU-ST 2", name: "Kleinbus", status: "werkstatt", tuevBis: "2027-01-10" },
        { id: "f3", kennzeichen: "MU-ST 3", name: "Pritsche", status: "verfuegbar", tuevBis: "2027-09-01" }],
      zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", von: "2026-12-01" }],
      fuehrerscheine: { m1: { nummer: "X1", gueltigBis: "2026-11-01" } },
      fahrzeugAnfragen: [{ id: "a1", maName: "Erika Beispiel", status: "offen", createdAt: "2026-12-10" }], ereignisse: [],
    },
    r_kraftstoff: { anfragen: [{ id: "k1", name: "Max Muster", status: "eingereicht", createdAt: "2026-12-12" },
      ...(VOLL ? [{ id: "k2", maId: "m2", name: "Erika Beispiel", status: "angenommen", createdAt: "2026-12-01", transaktion: { id: "t2", betrag: 40 }, schichtInfo: { datum: "2026-12-02", baustelle: "Bahnhof Muster" } }] : [])] },
    r_unterkuenfte: [{ id: "u1", name: "Haus Muster", plaetze: 4, belegungen: [{ maId: "m1", name: "Max Muster", von: "2026-12-01", bett: "B1" }] },
      { id: "u2", name: "Pension Beispiel", plaetze: 2, ...(VOLL ? { baustelle: "Gleis Beispiel" } : {}), belegungen: [{ maId: "m3", name: "Muster Anna", von: "2026-12-10", bett: "1" }, { maId: "m4", name: "Beispiel Ben", von: "2026-12-10", bett: "2" }] }],
    r_fahrgemeinschaften: [{ id: "g1", datum: "2026-12-17", baustelle: "Bahnhof Muster", status: "Bestätigt", fahrer: { name: "Max Muster" },
      mitfahrer: [{ name: "Erika Beispiel" }], plaetze: 3, treffpunkt: "Musterplatz" }],
    r_material: { inventar: [{ id: "i1", name: "Warnbake", bestand: 10, mindest: 5 }],
      bewegungen: [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 7, baustelle: "Bahnhof Muster", empfaenger: "Max Muster", ts: "2026-12-10T08:00:00Z" }],
      rueckgaben: [], nichtErhalten: [] },
    r_verwaltung: { dokumentTypen: [{ id: "t1", name: "Sipo-Schein", kategorie: "schein" }],
      maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } }], maFunktionen: {} },
    r_postfachOffen: 2, r_postfachStatus: { x: { status: "in_bearbeitung" } },
    // groupe kaufmaennisch (kfProjekte volontairement absent : « noch nicht gelesen »)
    kfProjektierung: [{ id: "x1", nummer: "PJ-1", zustand: "zur_pruefung", geltung: { bis: "2026-12-18" } }],
    kfAnforderungen: { anforderungen: [{ id: "a1", typ: "ln_anfordern", gesamt: 3, erledigt: 1, ueberfaellig: 1, faelligkeit: { etikett: "seit gestern" } }] },
    kfLnPruefscore: [{ titel: "LN prüfen · Bahnhof Muster · 2 Abweichungen", anzahl: 2, stufe: "kritisch" }],
    kfAbschluss: { "2026-11": { status: "offen" } },
    kfNotation: { vorschlaege: [{ quelle: "puenktlichkeit" }], stellungnahmen: [], schuldfragen: 0 },
    kfAuditProbe: [{ bezeichnung: "Bahnhof Muster", gedeckt: 4, gesamt: 6, luecken: 2, score: 67 }],
    kfVerlauf: [{ ts: "2026-12-15T10:00:00Z", domaene: "projekte", aktion: "projekt_angelegt", akteur: "Muster" }],
    // groupe zwilling
    zwillingSoll: { soll: [], stand: "2026-12-16T09:00:00Z" },
    zwillingAblaufKontrolle: { gelesen: true, befunde: [{ art: "verspaetet", kette_id: "k1", name: "Ersatz-Ablauf", nr: 2, anzahl: 4, titel: "Ersatz bestätigen", tage: 3,
      traeger: { art: "profil", profil: "einsatzleiter" }, ursachen: [{ art: "frist", am: "2026-12-13" }] }], stand: "2026-12-16T09:00:00Z" },
    zwillingZustand: { fakten: [], ich: ["chefin"], gelesenAm: "2026-12-16T09:58:00Z" },
    zwillingKatalog: { zeilen: [], vertreten: [{ profil: "lnb", durch: "chefin" }], gelesenAm: "2026-12-16T09:58:00Z" },
    zwillingMeineAblaeufe: { gelesen: true, schritte: [{ kette_id: "k9", nr: 1, anzahl: 3, name: "Neuer Auftrag", titel: "Material planen", frist: "2026-12-15" }] },
    zwillingRegler: { ziele: [{ modell: "m1", name: "Ersatz-Ablauf", ist: { quote: 70 }, soll: null }], szenarien: [{ id: "s1", titel: "Übung", modus: "entwurf" }], darf_regeln: true },
    ...(q.get("skala") === "1" ? { zwillingEineSkala: { zeilen: [{ id: "8636d4653c", netz: 2, stufe: 4, quelle: "netz" }] } } : {}),   // J2 13.12 (tableau C l. 350) : l'échelle unique — Erinnern sur « Auto mit Einspruch » dans le Netz
    zwillingAutonomie: { zeilen: [...(q.get("stufe3") === "1" ? [{ id: "8636d4653c", e: "Erinnern / Nachricht senden", stufe: 3, grenze: 4 }] : []), { id: "a1", e: "Ersatz bestätigen", b: "Plan", m: "Einsatzsteuerung", stufe: 2, grenze: 4, verlauf: { ausgefuehrt: 3, korrigiert: 1, fehler: 0 } }] },
    zwillingMeinZwilling: { heute: "2026-12-16", funktionen: [{ name: "Disposition" }], schritte: [], signale: [{ typ: "ln_fehlt", funktion: "Disposition" }],
      auftraege: [{ id: "t1", titel: "Rückruf Kunde", funktion: "Disposition", frist: "2026-12-17" }], vertretung: { ich_vertrete: [], mich_vertreten: [] } },
    zwillingLehren: [{ id: "l1", bereich: "ln", text: "Zugang erst ab 7 Uhr", geltung: { kunde: "Muster AG" } }],
    zwillingKetten: [{ id: "k1", kette: "baustellenende", kontext: { baustelle: "Bahnhof Muster" }, schritte: [], stand: "laeuft" }],
    zwillingBilanzWochen: [{ woche: "2026-W51", kw: 51, montag: "2026-12-14", zeit: "2026-12-14T08:00:00Z", file: [{ id: "x_regel:1", regel: "x_regel", text: "Fall Muster" }] }],
  },
};

const rolle = q.get("rolle") || "chefin";
const KONTEXT = rolle === "ma"
  ? { drole: null, schreibRechte: {}, person: { name: "Muster Anna", maId: "" } }
  : { drole: rolle, schreibRechte: {}, person: { name: "Muster Anna", maId: "" }, kontoId: "k-muster" };
const tueren = { sende: async () => ({ id: "n1" }), logEreignis: async () => {}, gehZu: (z) => { window.__geoeffnet = z; },
  ...(VOLL ? { empfaengerFuer: async (n) => (n ? "ma:m2" : null), ketteStarten: () => ({ ok: true }), veilleSetzen: () => ({ ok: true, wache: "w1" }), unterkunftEntscheiden: () => ({ ok: true }) } : {}) };

createRoot(document.getElementById("root")).render(
  <main className="main">
    <div className="content">
      <AssistentFrage welt={WELT} kontext={KONTEXT} sprache="de" gross tueren={tueren} jetzt={JETZT} speicher={null} />
    </div>
  </main>,
);

// ---------- la question de l'URL, posée comme une personne ----------
const frage = q.get("f");
function fragen(versuch = 0) {
  const feld = document.querySelector('[data-anker="assistent.eingabe"]');
  const knopf = document.querySelector('[data-anker="assistent.fragen"]');
  if (!feld || !knopf) { if (versuch < 100) setTimeout(() => fragen(versuch + 1), 50); return; }
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(feld), "value").set;
  setter.call(feld, frage);
  feld.dispatchEvent(new Event("input", { bubbles: true }));
  setTimeout(() => { knopf.click(); setTimeout(() => { window.__bereit = true; }, 300); }, 50);
}
if (frage) setTimeout(fragen, 100); else setTimeout(() => { window.__bereit = true; }, 400);
