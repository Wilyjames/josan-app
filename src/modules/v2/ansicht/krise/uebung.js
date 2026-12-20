// ============================================================
//  V2 · KRISE COMPLÈTE · uebung.js (plan 1217, V2-TERRAIN LOT 4 / Lot D-1) — l'exercice chiffré du ch. 09 sur les VRAIS
//  moteurs (szenario/krise.js : guenstigsterPlan, planeVergleichen, chronik, entscheidungsBild, ablehnen).
//  Monde : ansicht/kriseWelt.js (FICTIF). Prix : ceux de l'exemple du concept, marqués « Testdaten » et nommés comme tels
//  à l'écran (PREISQUELLE) — l'app n'a pas de prix pour le renfort ni la location (CONTRAT §0, lot H) : sur données réelles,
//  rien de ceci n'est montré. Aucune réservation, aucun envoi, aucune écriture : `schreibt: false`. PUR.
// ============================================================
import { guenstigsterPlan, planBild, planeVergleichen, chronik, entscheidungsBild, ablehnen } from "../../szenario/krise.js"; import { euroSatz } from "../../../../lib/format.js";
import { kriseWelt, OPTIONEN } from "../kriseWelt.js"; import { NAME as OPTION_NAME } from "./sprache.js";   /* fenêtre C lot LANGUE : « Mietwagen V-L erhalten. » */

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
  const minuten = Object.fromEntries(kriseWelt().engagements.map((e) => [e.engagementId, (e.segment.bis - e.segment.von) * e.posten.reduce((n, p) => n + p.anzahl, 0)]));   // Std. de l'équipe (R + SI), comme le concept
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

// ------------------------------------------------------------
//  D1-2 · la chronologie du dossier (9.5, E1-342 à E1-349)
// ------------------------------------------------------------
import { dossierOeffnen } from "../../dossier/entscheidung.js";
import { schichtSegment } from "../../kern/index.js";
import { EREIGNISSE } from "../krise.js";

const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");
const MIN_1600 = NACHT.von - 6 * 60;
/** Chaque confirmation, avec sa stelle responsable et sa limite de validité (E1-344). Le concept ne nomme que la Disposition
 *  pour l'accord de E-A (16:20) ; les autres restent « nicht festgelegt » (rien d'inventé). La limite : le début du service,
 *  qui est la `gueltigBis` du mandat du dossier. */
const FRIST = "spätestens Dienstbeginn Mo 14.12., 22:00";
export const BEDINGUNGEN = Object.freeze([
  { option: "E-A", was: "Zusage der Verstärkung E-A", verantwortlich: "Disposition", frist: FRIST },
  { option: "V-L", was: "Mietwagen V-L", verantwortlich: "nicht festgelegt", frist: FRIST },
  { option: "Bett-C", was: "Bett C für die Nacht 15./16.12.", verantwortlich: "nicht festgelegt", frist: FRIST },
]);

const TEXT = {
  stoerungen: () => "Ein Dossier für die Entscheidung, mit vier getrennten Ereignissen als Quelle.",
  varianten: (v) => `Drei Pläne gerechnet: ${v.text}. P1 ist der günstigste mit C. Nichts ist gebucht.`,
  entscheidung: () => "P1 unter Bedingungen gewählt: jede Zusage hat eine verantwortliche Stelle und eine Frist; der Rückfall P0 ist erlaubt.",
  bestaetigt: (v, e) => (e.option === "E-A" ? "Zusage von E-A erfasst. Die Bestätigungspflicht ist nur für diesen Posten erfüllt; die anderen Prüfungen bleiben offen." : `${OPTION_NAME[e.option] || e.option} erhalten.`),
  gescheitert: () => "Mietwagen erhalten, Bett C gescheitert: der Teilstand ist sichtbar. Vor einem Rückzug die Stornogebühren des Mietwagens prüfen.",
  angebot: (v, e) => `Neues Angebot für Bett C: ${euroSatz(e.betrag)} statt ${euroSatz(ANGEBOT.vorher)}. Abweichung und Freigabe werden vor jedem weiteren Schritt gezeigt.`,
  alle_bestaetigt: () => "Das Team ist bereit. Die Nacht und der Nachweis bleiben zu beobachten: eine Handlung ist noch kein Ergebnis.",
  ergebnis: (v, e, s) => (s.nachweis ? s.nachweis.text : "Nachweis nicht gelesen."),
};

/** La journée du dossier : un dossier (id stable), ses 4 événements sources, et chaque étape avec ce qui est acquis / ouvert. */
export function chronikBild({ hypothese = "unbekannt" } = {}) {
  const vergleich = plaeneRechnen();
  const plan = p1Dossier(vergleich);
  if (!plan) return null;
  const d = dossierOeffnen({
    mandat: { objekt: "Krise A · B · C", verantwortlich: "Disposition", ziel: "A und B schützen, C annehmen, wenn gedeckt", geschuetzt: ["A", "B"], umfang: "Nacht 14./15.12.", gueltigBis: NACHT.von, kostenGrenze: MANDAT.betrag },
    ausgang: { stichtag: MIN_1600, versionen: { Kopie: "ch09" }, quellen: { Wochenplan: "gelesen", Fahrzeuge: "gelesen", "Unterkünfte": "gelesen" } },
  });
  const ev = ereignisse((STORNO[hypothese] || STORNO.unbekannt).storno);
  const verlauf = chronik(plan, ev);
  const schritte = verlauf.map((s, i) => {
    const e = ev[i];
    return { i, zeit: e.zeit === "Di" ? "Di 15.12." : `Mo 14.12., ${e.zeit}`, art: e.art, option: e.option || null, text: TEXT[e.art] ? TEXT[e.art](vergleich, e, s) : "",
      erhalten: s.erhalten, offen: s.offen, gescheitert: s.gescheitert, teil: s.teil, bereit: s.bereit, reprise: s.reprise, nachweis: s.nachweis,
      geste: e.art === "bestaetigt" ? "Zusage erfasst" : "Weiter" };
  });
  return { dossierId: d.id, phase: d.phase, quellen: EREIGNISSE.map((x) => ({ ...x })), bedingungen: BEDINGUNGEN.map((b) => ({ ...b })), schritte, kopie: true, schreibt: false };
}

// ------------------------------------------------------------
//  D1-3 · l'épreuve de résistance (9.4, E1-336 à E1-341)
// ------------------------------------------------------------
import { stresstest, expositionPruefen, mitOptionen } from "../../szenario/krise.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";

export const STOERUNGEN = Object.freeze([
  { id: "ea-weg", titel: "E-A sagt ab", ohneOptionen: ["E-A"] },
  { id: "vl-weg", titel: "Der Mietwagen fällt weg", ohneOptionen: ["V-L"] },
  { id: "bett-material", titel: "Zweites Bett und Funkgerät fehlen bei C" },
  { id: "s1-weg", titel: "S1 ist nicht verfügbar", ohneRessourcen: ["S1"] },
  { id: "vr-weg", titel: "V-R ist nicht verfügbar", ohneFahrzeuge: ["V-R"] },
  { id: "c-abgelehnt", titel: "C wird abgelehnt" },
]);

const plaeneText = (v) => v.zeilen.map((z) => ({ id: z.id, anwendbar: z.anwendbar, kosten: z.anwendbar ? z.kosten : null, gegenReferenz: z.anwendbar ? z.gegenReferenz : null, optionen: z.anwendbar ? z.optionen : [], fahrzeuge: z.anwendbar ? z.fahrzeuge : {} }));

/** Une perturbation rejouée sur la copie : plans recalculés, plans périmés, et la phrase qui dit ce qui change. */
export function belastung(id) {
  const st = STOERUNGEN.find((x) => x.id === id);
  if (!st) return null;
  const welt = kriseWelt();
  const opt = uebungOptionen();
  const vorher = plaeneRechnen(welt);
  if (id === "bett-material") {
    const basis = mitOptionen(welt, opt.filter((o) => ["E-A", "V-L"].includes(o.id)));
    basis.engagements = basis.engagements.map((e) => (e.engagementId === "C" ? { ...e, material: [{ name: "Funkgerät", menge: 1 }] } : e));
    basis.material = { artikel: [{ id: "F", name: "Funkgerät", imLager: 0, jeBaustelle: {} }] };
    const e = expositionPruefen(basis, "C", [opt.find((o) => o.id === "Bett-C"), { id: "Material-C", aendern: (x) => { x.material.artikel[0].imLager = 1; } }]);
    return { id, titel: st.titel, art: "exposition", text: e.text, satz: "Nur das Bett zu beheben macht das Team nicht bereit.", exposition: e, veraltet: [], plaene: plaeneText(vorher) };
  }
  if (id === "c-abgelehnt") {
    const p1 = guenstigsterPlan(welt, { ...SUCHE.P1, optionen: opt });
    const r = ablehnen({ zuteilungen: p1 ? p1.ergebnis.zuteilungen : [] }, "C", { gebucht: ["V-L"], ressourcen: [{ id: "V-L", eigenschaften: { preis: T(PREIS["V-L"]) } }] });
    return { id, titel: st.titel, art: "ablehnen", text: `Nur die vorläufigen Zusagen für C fallen weg: ${r.freigegeben.filter((x) => !x.startsWith("bett:")).join(", ")}. ${r.erhalten.join(" und ")} bleiben.`,
      satz: r.bereitsAusgegeben.map((a) => a.text).join(" "), ablehnen: r, veraltet: [], plaene: plaeneText(vorher) };
  }
  const r = stresstest(welt, { optionen: opt, plaene: SUCHE, referenz: "P0", vorher }, st);
  const z = Object.fromEntries(r.vergleich.zeilen.map((x) => [x.id, x]));
  let satz = "";
  if (id === "ea-weg") satz = `A und B zu schützen kostet jetzt ${euroSatz(z.P0.kosten)}; P2 liegt ${z.P2.gegenReferenz >= 0 ? "+" : "−"}${euroSatz(Math.abs(z.P2.gegenReferenz))} über der neuen Referenz.`;
  if (id === "vl-weg") satz = `P1 und P2 sind nicht mehr anwendbar. V-R bleibt bei B; für C eine andere Fahrt prüfen.`;
  if (id === "s1-weg") satz = `A und B: ${euroSatz(z.P0.kosten)} für Verstärkungen; mit C, Mietwagen und Bett: ${euroSatz(z.P1.kosten)}.`;
  if (id === "vr-weg") {
    const x = mitOptionen(welt, opt.filter((o) => o.id !== "E-B"));
    x.fahrzeug.fahrzeuge = x.fahrzeug.fahrzeuge.filter((f) => f.id !== "V-R");
    const g = gesamtPruefen(x);
    const c = g.jeEngagement.find((e) => e.engagementId === "C");
    satz = `B ist ohne Fahrzeug nicht gedeckt, bis eine andere Lösung belegt ist. ${c && c.domaene.fahrzeug && c.domaene.fahrzeug.fahrzeugId === "V-L" ? "V-L ist nur für C zulässig." : ""}`.trim();
  }
  return { id, titel: st.titel, art: "plaene", text: r.vergleich.text, satz, veraltet: r.veraltet, plaene: plaeneText(r.vergleich) };
}
