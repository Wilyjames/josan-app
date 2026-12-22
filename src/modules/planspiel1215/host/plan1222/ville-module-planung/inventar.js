// ============================================================
//  PLANSPIEL 1222 · VILLE-MODULE PLANUNG & TERRAIN (K1) — LA PART DE K1 DANS L'INVENTAIRE COMMUN (audit AU-5.9, AU-5.10).
//  Même forme que ville-module-ln-geld/inventar.js (K2). Tiré des définitions (module.js) ; écrit ici seulement ce qu'elles ne portent
//  pas : l'objet, l'étape de la chaîne (null = traverse toutes les étapes), les lectures. Les lectures sont MESURÉES par le banc
//  (chaque module est lu avec des portes qui notent ce qu'on leur demande). Jamais chargé par l'app.
//  Généré avec les autres parts : node scripts/c4-inventar/gemeinsam.mjs
// ============================================================
import { MODULE } from "./module.js";

const f = Object.freeze;
const z = (objekt, etappe, ...lectures) => f({ objekt, etappe, lectures: f(lectures) });
export const ZUSATZ = f({
  einsatzsteuerung: z("Schicht", "g2", "wochen", "stammdaten", "antraege", "conf", "conf2", "erinner", "wa", "qualis", "verf", "verwaltung", "freigaben", "ln", "fahrgemeinschaften", "unterkuenfte"),
  bestaetigung: z("Schicht einer Person", "g3", "wochen", "conf", "conf2", "wa", "erinner"),
  durchfuehrung: z("Schicht einer Person", "g4", "wochen", "durchfuehrung", "ist", "anwesen"),
  zeitbefund: z("Schicht einer Person", "g6", "wochen", "durchfuehrung", "ist", "anwesen", "conf2", "antraege", "sonstige", "ln"),
  zeitMeldung: z("gemeldete Zeit", "g6", "wochen", "antraege"),
  abwesenheit: z("Abwesenheit", "g2", "wochen", "stammdaten", "antraege", "verwaltung", "freigaben", "ln", "fahrgemeinschaften", "unterkuenfte"),
  antraege: z("Tausch oder Vorschuss", "g2", "wochen", "stammdaten", "sonstige", "verwaltung"),
  dispoteam: z("Nachricht", null, "msgs", "wochen", "stammdaten"),
  ma_heute: z("Tag einer Person", "g4", "wochen", "stammdaten", "conf", "conf2", "verwaltung", "fahrgemeinschaften", "anforderungen", "anschlaege", "lesungen", "unterweisungenOffen"),
  ma_einreichen: z("Einreichung", "g2", "wochen", "antraege", "sonstige"),
  ma_profil: z("Nachweis einer Person", null, "wochen", "stammdaten", "verwaltung"),
  ma_kraftstoff: z("Tankanfrage", "g4", "wochen", "stammdaten", "kraftstoff", "fahrzeuge", "distanzen", "verbrauchRegeln", "unterkuenfte"),
  ma_fahrgemeinschaft: z("Fahrt", "g4", "wochen", "fahrgemeinschaften", "fgVorschlaege"),
  ma_lesen: z("Checkliste, Unterweisung, Aushang", "g3", "wochen", "stammdaten", "verwaltung", "anforderungen", "anschlaege", "lesungen", "unterweisungenOffen"),
  anforderungen: z("Anforderung", null, "anforderungen"),
  arbeitsunfall: z("Unfallmeldung", "g4", "unfaelle"),
  bautagebuch: z("Eintrag im Bautagebuch", "g4", "bautagebuch"),
});

/** Lecture (portenBauen) → d'où elle vient dans l'app, et son mot. */
const q = (wort, herkunft) => f({ wort, herkunft });
export const HERKUNFT = f({
  wochen: q("Wochenplan", "data/repositories/planung.js"), stammdaten: q("Stammdaten", "app:stammdaten"), conf: q("Bestätigungen", "state:conf"), conf2: q("Antworten der Mitarbeiter", "state:conf2"),
  wa: q("Planversand", "state:wa"), erinner: q("Erinnerungen", "state:erinner"), durchfuehrung: q("Durchführung", "state:durchfuehrung"), ist: q("Ist-Zeiten", "state:ist"), anwesen: q("Präsenz", "state:anwesen"),
  antraege: q("Anträge", "state:antraege"), sonstige: q("Tausch, Vorschuss, Check-in", "state:sonstige_antraege"), ln: q("Leistungsnachweise", "state:ln"), msgs: q("Nachrichten", "state:msgs"),
  qualis: q("Qualifikationen", "state:qualis"), verf: q("Verfügbarkeit", "state:verf"), verwaltung: q("Nachweise und Schulungen", "state:verwaltung"), freigaben: q("Freigaben", "modules/verwaltung/repository.js"),
  fahrgemeinschaften: q("Fahrgemeinschaften", "modules/fahrgemeinschaft/repository.js"), fgVorschlaege: q("Fahrgemeinschaft-Vorschläge", "modules/fahrgemeinschaft/repository.js"),
  unterkuenfte: q("Unterkünfte", "modules/unterkunft/repository.js"), kraftstoff: q("Kraftstoff-Anfragen", "modules/kraftstoff/repository.js"), fahrzeuge: q("Fahrzeuge", "modules/kraftstoff/repository.js"),
  verbrauchRegeln: q("Regeln Kraftstoff", "modules/kraftstoff/repository.js"), distanzen: q("Entfernungen", "modules/einsatzsteuerung/repository.js"), anforderungen: q("Anforderungen", "modules/anforderungen/anforderungen.js"),
  anschlaege: q("Aushänge", "modules/anschlaege/repository.js"), lesungen: q("Lesebestätigungen", "modules/anschlaege/repository.js"), unterweisungenOffen: q("Unterweisungen im Team", "modules/chat/gruppen.js"),
  unfaelle: q("Unfallmeldungen", "lib/verlauf.js"), bautagebuch: q("Bautagebuch", "modules/bautagebuch/repository.js"),
});

/** `innen(id)` : le lieu a un intérieur (lesen/innen/zuordnung.gen.json). Aucune rue n'écrit : le geste se fait dans l'écran. */
export const inventar = (innen, module = MODULE) => module.map((m) => ({
  id: `vm.${m.id}`, name: m.name, paket: "K1", schalter: "planspiel:ville_module_planung_1222",
  haus: m.haus, orte: m.orte.filter((o) => o !== m.haus && innen(o)), nurFiche: m.orte.filter((o) => !innen(o)), etappe: ZUSATZ[m.id].etappe, objekt: ZUSATZ[m.id].objekt, ordner: [...m.ordner],
  quellen: ZUSATZ[m.id].lectures.map((id) => ({ id, ...HERKUNFT[id] })), liestAuch: [],
  rueckweg: m.ansicht, sichtbar: [...m.ansichten],
  kann: { lesen: true, faelle: true, grund: true, oeffnen: !!m.ansicht, schreiben: false }, nurFortschritt: false,
  ...(m.nurProfile ? { nurProfile: [...m.nurProfile] } : {}),
}));
