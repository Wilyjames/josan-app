// ============================================================
//  V2 · KRISE COMPLÈTE · uebung.js (plan 1217, V2-TERRAIN LOT 4 / Lot D-1) — l'exercice chiffré du ch. 09 sur les VRAIS
//  moteurs (szenario/krise.js : guenstigsterPlan, planeVergleichen, chronik, entscheidungsBild, ablehnen).
//  Monde : ansicht/kriseWelt.js (FICTIF). Prix : ceux de l'exemple du concept, marqués « Testdaten » et nommés comme tels
//  à l'écran (PREISQUELLE) — l'app n'a pas de prix pour le renfort ni la location (CONTRAT §0, lot H) : sur données réelles,
//  rien de ceci n'est montré. Aucune réservation, aucun envoi, aucune écriture : `schreibt: false`. PUR.
// ============================================================
import { guenstigsterPlan, planBild, planeVergleichen, chronik, entscheidungsBild, ablehnen } from "../../szenario/krise.js";
import { kriseWelt, OPTIONEN } from "../kriseWelt.js";

export const PREISQUELLE = "Beispielpreise aus dem Konzept (Testdaten), keine Preise aus der App";
const PREIS = Object.freeze({ "E-A": 320, "E-B": 400, "V-L": 90, "Bett-C": 55 });
const T = (betrag) => ({ betrag, quelle: "Testdaten" });

/** Les options de l'exercice, avec le prix de l'exemple (« Testdaten »). */
export const uebungOptionen = () => OPTIONEN.map((o) => ({ ...o, kosten: T(PREIS[o.id]) }));

/** Les trois plans du ch. 09 : P0 tenir A et B ; P1 accepter C ; P2 accepter C sans E-A. */
export const SUCHE = Object.freeze({
  P0: { engagements: ["A", "B"] },
  P1: { engagements: ["A", "B", "C"] },
  P2: { engagements: ["A", "B", "C"], ohne: ["E-A"] },
});

export function plaeneRechnen(welt = kriseWelt()) {
  const opt = uebungOptionen();
  const plaene = Object.entries(SUCHE).map(([id, p]) => planBild(id, guenstigsterPlan(welt, { ...p, optionen: opt }), p.engagements));
  return planeVergleichen(plaene, { referenz: "P0" });
}

export const MANDAT = Object.freeze({ betrag: 470, quelle: "Testdaten" });
export const ANGEBOT = Object.freeze({ option: "Bett-C", vorher: PREIS["Bett-C"], jetzt: 70 });

/** Les trois hypothèses sur les frais de sortie de la location (E1-352) : inconnus (défaut), gratuits, dus. */
export const STORNO = Object.freeze({
  unbekannt: { text: "Storno nicht gemessen", storno: { id: "V-L-Storno" } },
  frei: { text: "Storno kostenlos", storno: { id: "V-L-Storno", betrag: 0, quelle: "Testdaten" } },
  faellig: { text: "90 € auch bei Storno fällig", storno: { id: "V-L-Storno", betrag: 90, quelle: "Testdaten" } },
});

/** La journée du dossier (9.5), dans l'ordre : 16:00 → mardi. */
export const ereignisse = (storno) => [
  { zeit: "16:00", art: "stoerungen" }, { zeit: "16:02", art: "varianten" }, { zeit: "16:12", art: "entscheidung" },
  { zeit: "16:20", art: "bestaetigt", option: "E-A" },
  { zeit: "16:25", art: "bestaetigt", option: "V-L", storno }, { zeit: "16:25", art: "gescheitert", option: "Bett-C" },
  { zeit: "16:40", art: "angebot", option: ANGEBOT.option, betrag: ANGEBOT.jetzt, quelle: "Testdaten" },
  { zeit: "17:00", art: "alle_bestaetigt" },
  { zeit: "Di", art: "ergebnis", nachgewiesen: { A: true, B: true, C: false } },
];

const posten = (ids, ersatz = {}) => ids.map((id) => ({ id, ...T(ersatz[id] != null ? ersatz[id] : PREIS[id]) }));

/** Le plan P1 tel que décidé à 16:12 (postes, référence P0, mandat, minutes par engagement). */
export function p1Dossier(vergleich = plaeneRechnen()) {
  const z = Object.fromEntries(vergleich.zeilen.map((x) => [x.id, x]));
  const p1 = z.P1, p0 = z.P0;
  if (!p1 || !p1.anwendbar || !p0 || !p0.anwendbar) return null;
  const minuten = Object.fromEntries(kriseWelt().engagements.map((e) => [e.engagementId, e.segment.bis - e.segment.von]));
  return { id: "P1", posten: posten(p1.optionen), referenz: posten(p0.optionen), initial: posten(p1.optionen), mandat: { ...MANDAT }, minuten, volumenMinuten: p1.volumenMinuten, optionen: p1.optionen };
}

/** L'écran de 16:40 (9.6) : les données du moteur + les quatre commandes, chacune préparée SUR LA COPIE. */
export function bild1640({ hypothese = "unbekannt" } = {}) {
  const vergleich = plaeneRechnen();
  const dossier = p1Dossier(vergleich);
  if (!dossier) return null;
  const h = STORNO[hypothese] ? hypothese : "unbekannt";
  const lauf = (k) => chronik(dossier, ereignisse(STORNO[k].storno));
  const schritt = lauf(h).find((x) => x.zeit === "16:40");
  const z = Object.fromEntries(vergleich.zeilen.map((x) => [x.id, x]));
  const p2 = z.P2 && z.P2.anwendbar ? { id: "P2", optionen: z.P2.optionen, kosten: z.P2.kosten + (z.P2.optionen.includes(ANGEBOT.option) ? ANGEBOT.jetzt - ANGEBOT.vorher : 0) } : null;
  const bild = entscheidungsBild(schritt, { geschuetzt: ["A", "B"], neu: "C", alternative: p2 });
  const varianten = Object.keys(STORNO).map((k) => { const s = lauf(k).find((x) => x.zeit === "16:40"); return { id: k, text: STORNO[k].text, rueckzug: s.kosten.rueckzugJetzt, vermeidbar: s.kosten.vermeidbarJetzt }; });
  const p1Plan = guenstigsterPlan(kriseWelt(), { ...SUCHE.P1, optionen: uebungOptionen() });
  const rueckzug = ablehnen({ zuteilungen: p1Plan ? p1Plan.ergebnis.zuteilungen : [] }, "C",
    { gebucht: schritt.erhalten.filter((id) => id === "V-L"), ressourcen: [{ id: "V-L", eigenschaften: { preis: T(PREIS["V-L"]) } }] });
  return {
    zeit: "Mo 14.12., 16:40", hypothese: h, bild, schritt, dossier, varianten, p2, rueckzug,
    p1: { stunden: dossier.volumenMinuten, kosten: schritt.kosten.plan.bekannt, gegenOhneC: schritt.kosten.gegenInitialEntscheidung, erhoehung: schritt.kosten.erhoehung },
    angebot: { ...ANGEBOT, plus: ANGEBOT.jetzt - ANGEBOT.vorher },
    preisquelle: PREISQUELLE, kopie: true, schreibt: false,
  };
}
