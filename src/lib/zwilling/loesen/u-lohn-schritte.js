// ============================================================
//  DER ZWILLING LÖST · DIE SCHRITTE DES LOHN-MONATS (Z4, 25.12.2026). PUR. Jeder Schritt, der auf den Lohn wartet, hat hier seine eigene Lösung ; Stunden, Freigabe und Klärung stehen in u-lohn.js.
//  Ding : lohnschritt:<id> (modules/lohn/kette1223/kette.js, SCHRITTE), mit dem Grund, den die Zeile zeigt. Türen : u-lohn-schritte-tueren.js.
//  `bestaetigen` : die App fragt bei Geld und beim Abschluss schon heute nach. Kein Knopf nennt einen Betrag oder einen Namen.
// ============================================================
import { ids } from "./vertrag.js"; import { lohnDing, sagt } from "./u-lohn.js";

export const LOHN_SCHRITT_TUER = Object.freeze({ SATZ: "lohnSatzEintragen", SATZ_JE: "lohnSatzJePerson", SATZ_WAHL: "lohnOhneSatzWahl", ABZUG: "lohnAbzuegeEntscheiden", VOR: "lohnVorschussEntscheiden", VOR_AB: "lohnVorschussAbziehen", ABSCHLUSS: "lohnMonatSchliessen", DATEV: "lohnDatevErstellen", PNR: "lohnPnrEintragen", AUFFAELLIG: "lohnAuffaelligAnsehen", PNR_WAHL: "lohnOhnePnrWahl", BEZAHLT: "lohnBezahltBestaetigen", NAME: "lohnNameZuordnen", NAME_WAHL: "lohnNameWahl", NAME_MONAT: "lohnNameImMonat", NAMEN: "lohnNamenOhnePerson" });
const T = LOHN_SCHRITT_TUER, bei = (schritt, re = null) => (d) => { const x = lohnDing(d); return x.art === "schritt" && x.schluessel === schritt && (!re || sagt(d, re)); };
const LOHN = { ursache: "lohn", recht: ["lohn"], haupt: false, einzeln: true }, args = (mehr = {}) => (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), ...mehr, ...(typeof eingabe === "string" ? { grund: eingabe } : eingabe) });

/** « lohnschritt:satz:<Person>:2026-10-01 » → { maId, ab } : dieser Person fehlt der Stundensatz seit diesem Monat ; sonst null. */
export function satzDing(d) { const m = /^lohnschritt:satz:(.+):(\d{4}-\d{2}-01)$/u.exec(String((d && typeof d === "object" ? d.id : d) || "")); return m ? { maId: m[1], ab: m[2] } : null; }
/** « lohnschritt:satzperson:<Name im Plan> » → der Name, den das Personal nicht kennt ; sonst "". */
export const nameDing = (d) => (/^lohnschritt:satzperson:(.+)$/u.exec(String((d && typeof d === "object" ? d.id : d) || "")) || [])[1] || "";

export const LOESUNGEN = Object.freeze([
  { ...LOHN, id: "lohn-satz", porte: T.SATZ, passt: bei("pruefung", /Stundensatz/u), kurz: "Stundensatz",
    knopf: () => "Stundensatz eintragen", wirkung: () => "Der Stundensatz gilt ab dem Ersten dieses Lohn-Monats. Die Schichten sind danach gerechnet.",
    eingabe: [{ id: "person", art: "wahl", wort: "Person ohne Stundensatz", quelle: T.SATZ_WAHL }, { id: "satz", art: "zahl", wort: "Euro je Stunde" }], args: args() },
  // Z2 25.12 (Statistik) : die Person steht schon da, mit dem Ersten des Monats, in dem ihr der Satz zuerst fehlt ; « lohn-satz » oben kennt nur den Lohn-Monat, an dem der Lohn gerade arbeitet
  { ...LOHN, id: "lohn-satz-person", haupt: true, porte: T.SATZ_JE, passt: (d) => !!satzDing(d), kurz: "Stundensatz eintragen",
    knopf: (n) => (n === 1 ? "Stundensatz eintragen" : `Allen ${n} denselben Stundensatz geben`), wirkung: (n, dinge = []) => { const tage = [...new Set(dinge.map((d) => (satzDing(d) || {}).ab).filter(Boolean))]; return `${n === 1 ? "Er gilt" : "Er gilt bei jeder Person"} ab ${tage.length === 1 ? `dem ${tage[0].split("-").reverse().join(".")}` : "dem Ersten des Monats, in dem er zum ersten Mal fehlt"}. Ein abgeschlossener Monat ändert sich nicht.`; },
    eingabe: { art: "zahl", wort: "Euro je Stunde" }, args: (dinge, { eingabe = "" } = {}) => ({ dinge: ids(dinge), satz: eingabe, namen: Object.fromEntries(dinge.map((d) => [d.id, d.name || ""])) }) },
  // Z2 25.12 : im Plan steht ein Name, den das Personal nicht kennt. Ist er einer Person fast gleich, reicht ein Druck ; sonst wählt man sie. Danach rechnen Lohn und Statistik jede Schicht mit diesem Namen bei ihr (lib/namenAusPlan1225.js).
  { ...LOHN, id: "lohn-name-ja", haupt: true, porte: T.NAME, passt: (d) => !!nameDing(d) && d.grund === "Name anders geschrieben", kurz: "Das stimmt",
    knopf: () => "Ja, das ist dieselbe Person", wirkung: () => "Alle Schichten mit diesem Namen zählen dann bei ihr, im Lohn und in der Statistik. Der Plan ändert sich nicht.", args: args() },
  { ...LOHN, id: "lohn-name-wahl", haupt: true, porte: T.NAME, passt: (d) => !!nameDing(d) && d.grund !== "Firma", kurz: "Person wählen",
    knopf: () => "Person zuordnen", wirkung: () => "Alle Schichten mit diesem Namen zählen dann bei ihr, im Lohn und in der Statistik. Der Plan ändert sich nicht.",
    eingabe: [{ id: "person", art: "wahl", wort: "Person", quelle: T.NAME_WAHL }], args: args() },
  // JUMEAU-2 25.12 : vom ganzen Monat aus. « Nächsten Schritt erledigen » sagte nur « 165 Schichten haben keinen Stundensatz » und blieb stehen ; hier trägt derselbe Druck ihn ein. Fehlt keiner, ist die Auswahl leer und der Knopf fällt weg.
  { ...LOHN, id: "lohn-satz-monat", haupt: true, porte: T.SATZ, passt: (d) => lohnDing(d).art === "monat", kurz: "Stundensatz",
    knopf: () => "Fehlenden Stundensatz eintragen", wirkung: () => "Der Stundensatz gilt ab dem Ersten dieses Lohn-Monats. Die Schichten sind danach gerechnet.",
    eingabe: [{ id: "person", art: "wahl", wort: "Person ohne Stundensatz", quelle: T.SATZ_WAHL }, { id: "satz", art: "zahl", wort: "Euro je Stunde" }], args: args() },
  { ...LOHN, id: "lohn-name-monat", porte: T.NAME_MONAT, passt: bei("pruefung", /nicht im Personal/u), kurz: "Zuordnen",
    knopf: () => "Name aus dem Plan zuordnen", wirkung: () => "Alle Schichten mit diesem Namen zählen dann bei der Person, im Lohn und in der Statistik. Der Plan ändert sich nicht.",
    eingabe: [{ id: "name", art: "wahl", wort: "Name im Plan", quelle: T.NAMEN }, { id: "person", art: "wahl", wort: "Person", quelle: T.NAME_WAHL }], args: args() },
  { ...LOHN, id: "lohn-auffaellig", porte: T.AUFFAELLIG, passt: bei("pruefung", /Auffälligkeit/u), kurz: "Ansehen",
    knopf: () => "Schwere Auffälligkeiten ansehen", wirkung: () => "Nennt jede mit ihrem Grund und führt zu der Stelle, an der du sie klärst.", args: args() },
  { ...LOHN, id: "lohn-abzug-ja", porte: T.ABZUG, passt: bei("abzuege"), kurz: "Bestätigen", bestaetigen: "Alle offenen Abzüge für diesen Lohn-Monat bestätigen? Sie gehen vom Lohn ab.",
    knopf: () => "Offene Abzüge bestätigen", wirkung: () => "Kraftstoff, Schäden und Material, die noch niemand entschieden hat, gehen vom Lohn der Person ab.", args: args({ wahl: "ja" }) },
  { ...LOHN, id: "lohn-abzug-nein", porte: T.ABZUG, passt: bei("abzuege"), kurz: "Ablehnen", eingabe: { art: "text", wort: "Grund" },
    knopf: () => "Offene Abzüge ablehnen", wirkung: () => "Nichts davon geht vom Lohn ab. Der Grund steht dabei.", args: args({ wahl: "nein" }) },
  { ...LOHN, id: "lohn-vorschuss-ab", recht: ["lohn_abzuege"], porte: T.VOR_AB, passt: bei("vorschuss", /nicht abgezogen/u), kurz: "Abziehen", bestaetigen: "Die genehmigten Vorschüsse jetzt vom Lohn abziehen? Jede Person bekommt eine Nachricht.",
    knopf: () => "Genehmigte Vorschüsse abziehen", wirkung: () => "Jeder genehmigte Vorschuss geht mit seinem offenen Rest vom fälligen Lohn ab. Gibt ein Lohn das nicht her, bleibt er offen und sagt warum.", args: args() },
  { ...LOHN, id: "lohn-vorschuss-ja", porte: T.VOR, passt: bei("vorschuss", /nicht entschieden/u), kurz: "Genehmigen", bestaetigen: "Alle offenen Vorschüsse dieses Lohn-Monats genehmigen? Jede Person bekommt eine Nachricht.",
    knopf: () => "Offene Vorschüsse genehmigen", wirkung: () => "Genehmigt genau die beantragten Beträge. Die App überweist kein Geld.", args: args({ wahl: "ja" }) },
  { ...LOHN, id: "lohn-vorschuss-nein", porte: T.VOR, passt: bei("vorschuss", /nicht entschieden/u), kurz: "Ablehnen", eingabe: { art: "text", wort: "Grund, wenn du willst", frei: true },
    knopf: () => "Offene Vorschüsse ablehnen", wirkung: () => "Jede Person bekommt Bescheid, mit deinem Grund, wenn du einen schreibst.", args: args({ wahl: "nein" }) },
  { ...LOHN, id: "lohn-abschluss", recht: ["abschluss"], porte: T.ABSCHLUSS, passt: bei("abschluss"), kurz: "Abschließen", bestaetigen: "Den Lohn-Monat abschließen? Danach sind Stunden, Sätze und Zuschläge gesperrt.",
    knopf: () => "Lohn-Monat abschließen", wirkung: () => "Schließt den Monat, wenn nichts mehr offen ist. Sonst steht hier, was noch fehlt.", args: args() },
  { ...LOHN, id: "lohn-datev", porte: T.DATEV, passt: bei("datev"), kurz: "Erstellen",
    knopf: () => "DATEV-Datei erstellen", wirkung: () => "Die Datei mit allen freigegebenen Löhnen kommt auf dieses Gerät. Sie geht an niemanden.", args: args() },
  { ...LOHN, id: "lohn-pnr", porte: T.PNR, passt: bei("datev"), kurz: "Nummer",
    knopf: () => "Personalnummer eintragen", wirkung: () => "Ohne DATEV-Personalnummer gibt es keine Datei. Jede Nummer gehört genau einer Person.",
    eingabe: [{ id: "person", art: "wahl", wort: "Person ohne gültige Nummer", quelle: T.PNR_WAHL }, { id: "nummer", art: "zahl", wort: "DATEV-Personalnummer" }], args: args() },
  { ...LOHN, id: "lohn-bezahlt", recht: null, darf: (wer) => !!wer && wer.drole === "master", porte: T.BEZAHLT, passt: bei("auszahlung"), kurz: "Bezahlt", bestaetigen: "Sind diese Löhne wirklich überwiesen? Dann steht heute als Tag der Auszahlung da.",
    knopf: () => "Löhne als bezahlt eintragen", wirkung: () => "Die App überweist kein Geld. Sie hält fest, dass bezahlt ist, wann und von wem.", args: args() },
].map(Object.freeze));
