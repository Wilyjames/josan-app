// ============================================================
//  S8 — LE MONDE INVENTÉ DES BANCS DU JOSAN-ASSISTENT.
//  « Musterstadt », client « Musterbahn » ; « Adel Muster », « Stefan
//  Beispiel », « Ion Muster », « Malik Beispiel », et « Gerda Beispiel » pour
//  le refus de la porte. Aucune donnée réelle.
//
//  La semaine KW 40/2026 (lundi 28.09). La question ① porte sur le vendredi
//  2 octobre, 22 h → 6 h :
//   · Adel     — Sakra valable, « plus » déclaré, libre        → compatible
//   · Stefan   — Sakra valable, Schicht le samedi à 13 h         → 7 h de repos
//   · Ion      — Sakra échu le 01.09                              → pièce échue
//   · Malik    — Sakra valable, aucune déclaration                → à demander
//   · Gerda    — Urlaub approuvé du 01.10 au 05.10                → la porte refuse
// ============================================================
import { planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";

export const MONTAG = () => new Date(2026, 8, 28);

const leer7 = () => Array.from({ length: 7 }, () => ({}));

/** Un Kasten : un titre, un client, des jours actifs et leurs personnes. */
function kasten(titel, kunde, anr, tage) {
  const titles = Array(7).fill("");
  const days = leer7();
  const zeilen = [];
  for (const [d, { uhrzeit, pers, ap = "" }] of Object.entries(tage)) {
    titles[d] = titel;
    days[d] = { uhrzeit, kunde, anr, ln: "", status: "", ap };
    pers.forEach(([name, funktion], i) => {
      if (!zeilen[i]) zeilen[i] = { perDay: leer7() };
      zeilen[i].perDay[d] = { gemeldet: name, funktion, abgerechnet: "", maId: "" };
    });
  }
  return { addr: `${titel}, 76870 Musterstadt`, rechnr: "", titles, days, pers: zeilen };
}

export function woche() {
  return {
    tag: "KW40", monday: MONTAG(),
    blocks: [
      kasten("Musterstadt Nord", "Musterbahn", "A-1", {
        0: { uhrzeit: "07:00-15:00", pers: [["Adel Muster", "150 SA"]] },
        1: { uhrzeit: "07:00-15:00", pers: [["Adel Muster", "150 SA"]] },
        2: { uhrzeit: "07:00-15:00", pers: [["Adel Muster", "150 SA"]] },
      }),
      kasten("Musterstadt Süd", "Musterbahn", "A-2", {
        5: { uhrzeit: "13:00-21:00", pers: [["Stefan Beispiel", "150 SA"]] },
      }),
      kasten("Musterstadt West", "Musterbahn", "A-3", {
        2: { uhrzeit: "22:00-06:00", ap: "Bauüberwachung Beispiel",
          pers: [["Malik Beispiel", "150 SA"], ["Ion Muster", "200 ARB"]] },
      }),
      kasten("Beispielhof", "Beispielbau", "B-1", {
        1: { uhrzeit: "08:00-16:00", pers: [["Gerda Beispiel", "100 SI"]] },
      }),
    ],
  };
}

export const MITARBEITER = [
  { id: "ma-adel", name: "Adel Muster", start: "Hauptstraße 1, 76870 Musterstadt" },
  { id: "ma-stefan", name: "Stefan Beispiel", start: "Bahnweg 2, 76871 Beispieldorf" },
  { id: "ma-ion", name: "Ion Muster", start: "" },
  { id: "ma-malik", name: "Malik Beispiel", start: "Ringstraße 3, 76870 Musterstadt" },
  { id: "ma-gerda", name: "Gerda Beispiel", start: "Feldweg 4, 76870 Musterstadt" },
];

export const QUALIS = [
  { maId: "ma-adel", name: "Sakra-Schein", ablauf: "2027-12-31" },
  { maId: "ma-stefan", name: "Sakra-Schein", ablauf: "2027-12-31" },
  { maId: "ma-ion", name: "Sakra-Schein", ablauf: "2026-09-01" },
  { maId: "ma-malik", name: "Sakra-Schein", ablauf: "2027-12-31" },
];

export const VERF = { "ma-adel": { "2026-10-02": "plus" } };

export const ANTRAEGE = [
  { id: "u1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-gerda", name: "Gerda Beispiel",
    von: "2026-10-01", bis: "2026-10-05" },
];

/** `state:ln` : Nord accepté, Süd retour reçu, West brouillon. */
export const LN_STATE = {
  "KW40|0|0": { st: "geprueft" }, "KW40|0|1": { st: "geprueft" }, "KW40|0|2": { st: "geprueft" },
  "KW40|1|5": { st: "rueckgabe" },
  "KW40|2|2": { phase: "entwurf" },
};

/** Le Zeitbefund du mercredi de West : présent, heures réelles absentes. */
export const ZEITBEFUNDE = [
  { id: "zb-west-malik", tag: "2026-09-30", person: { name: "Malik Beispiel", maId: "ma-malik" },
    ort: { weekTag: "KW40", bi: 2, d: 2, pi: 0 },
    praesenz: { status: "anwesend", grund: null, quelle: null },
    durchfuehrung: { status: "durchgefuehrt", grundId: null, notiz: null, quelle: null },
    ist: null, korrekturen: [] },
];

/** Le monde tel que l'HÔTE le tiendrait : le plan, et le contexte du
 *  Planungsassistent construit comme `assistCtx` d'App.jsx. */
export function welt(extra = {}) {
  const sd = { mitarbeiter: MITARBEITER.map((m) => ({ ...m })) };
  const data = { weeks: [woche()], stammdaten: sd };
  const tuerKontext = planungsKontext({ stammdaten: sd, antraege: ANTRAEGE, verfuegbarkeit: VERF, qualis: QUALIS });
  const iso = (dd) => `${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, "0")}-${String(dd.getDate()).padStart(2, "0")}`;
  const ctxFuer = (dd) => ({
    stammdaten: sd, sd, qualis: QUALIS, monatsMinuten: {}, wochenMinuten: {}, arbzg: {},
    verfuegbar: (n) => { const m = sd.mitarbeiter.find((x) => x.name === n); return m ? ((VERF[m.id] || {})[iso(dd)] || "") : ""; },
    tuerKontext,
  });
  return { data, ctxFuer, verfuegbarGelesen: true, lnState: LN_STATE, zeitbefunde: ZEITBEFUNDE, ...extra };
}

export const EINSATZLEITUNG = { drole: "einsatzleiter", person: { name: "Erika Muster", maId: "ma-erika" }, sprache: "de" };
export const LN_MANAGEMENT = { drole: "lnb", person: { name: "Lena Beispiel", maId: "ma-lena" }, sprache: "de" };
export const MALIK = { drole: null, person: { name: "Malik Beispiel", maId: "ma-malik" }, sprache: "de" };

/** La même question dans les six langues de l'app. */
export const FRAGE_1 = {
  de: "Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?",
  fr: "Qui peut faire la SA le 2 octobre de 22 h à 6 h à Musterstadt ?",
  en: "Who can do the SA on 2 October from 22 to 6 in Musterstadt?",
  tr: "2 Ekim'de 22'den 6'ya kadar Musterstadt'ta SA'yı kim yapabilir?",
  pl: "Kto może 2 października od 22 do 6 w Musterstadt zrobić SA?",
  ro: "Cine poate face SA pe 2 octombrie de la 22 la 6 în Musterstadt?",
};
export const FRAGE_2 = {
  de: "Bereite den LN der KW 40 für Musterbahn vor",
  fr: "Prépare les LN de Musterbahn pour la KW 40",
  en: "Prepare the LN for Musterbahn for week 40",
  tr: "Musterbahn için KW 40 LN hazırla",
  pl: "Przygotuj LN dla Musterbahn na KW 40",
  ro: "Pregătește LN pentru Musterbahn pentru KW 40",
};
export const FRAGE_3 = {
  de: "Was fehlt für meine Schicht?",
  fr: "Qu'est-ce qui manque pour terminer ma vacation ?",
  en: "What is missing for my shift?",
  tr: "Vardiyam için ne eksik?",
  pl: "Czego brakuje do mojej zmiany?",
  ro: "Ce lipsește pentru tura mea?",
};
