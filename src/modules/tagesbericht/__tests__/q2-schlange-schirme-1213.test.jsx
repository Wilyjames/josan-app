// ============================================================
//  Z1 · Q2 ligne 144 (13.12.2026) — « Mein Zwilling » et le Netz-Cockpit lisent les FAITS dans la file unique ; ils gardent
//  leur propre lecture pour ce que la file ne porte pas (Aufträge, Signale, Vertretung ; propositions, validations).
//  Aucun geste retiré. Clé zwilling:q2_konzept_1213 avec zwilling:ein_zustand_1213. Données inventées.
//   ① le calcul pur : étape portée par la file → titre, Frist, ordre de la file, même aufgabe_id ; étape hors file gardée
//      après ; fait de la file hors de ma fonction non ajouté ; file non lue → la réponse telle quelle (même objet) ;
//   ② Mein Zwilling, rendu réel : AUS (q2 absente, q2 seule, file absente) = l'écran d'hier à l'octet ; AN = la Frist et
//      l'ordre de la file, Aufträge et Vertretung inchangés, les deux gestes de chaque étape présents ;
//   ③ Netz-Cockpit, rendu réel : AUS à l'octet ; AN = « Jetzt » de l'Ablauf porté par la file, les autres d'hier,
//      « Wartet auf dich » (propositions, validations : lecture propre) inchangé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import MeinZwilling from "../components/MeinZwilling.jsx";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { cockpitSicht } from "../netzCockpit.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";
import { ZUSTAND_SCHALTER, zustandSetzen, _zustandZuruecksetzen } from "../../zwillingZustand/zustand.js";
import { meinZwillingAusSchlange, cockpitAusSchlange, netzSchritt } from "../../zwillingRegler/q2/schlangeSchirme.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT } from "./_netz-cockpit-daten.js";

const karte = (k) => { schalterLeserSetzen(k === undefined ? null : () => k); _readFromFuerBank(k === undefined ? {} : k); };
afterEach(() => { karte(undefined); _zustandZuruecksetzen(); });

const DATEN = {   // la réponse du banc mein-zwilling-1205 (mêmes données inventées)
  heute: "2026-12-09",
  funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }, { funktion_id: "vw", name: "Verwaltung", als: "vertretung" }],
  schritte: [{ kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
    name: "Fuhrpark-Check", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-11",
    naechster: { nr: 2, funktion_id: "vw", name: "Verwaltung" } }],
  schritte_gelesen: true,
  auftraege: [{ id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null },
    { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", funktion: "Verwaltung", als: "vertretung", frist: "2026-12-12T10:00:00Z", empfang: { art: "uebernommen", von_mir: true } }],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }],
  vertretung: { ich_vertrete: [{ funktion_id: "vw", funktion: "Verwaltung", datum: "2026-12-09", rang: 1, titular: "Titular Verwaltung" }],
    mich_vertreten: [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Vertreter Fuhrpark", heute: false }] },
};
/** Ma réponse : deux étapes (fuhrpark, puis lager) ; la file porte lager AVANT fuhrpark, avec une autre Frist. */
const ZWEI = { ...DATEN, schritte: [
  DATEN.schritte[0],
  { kette_id: "funktion_folge:lager_check:B7", aufgabe_id: "kette:funktion_folge:lager_check:B7:folge_2", ablauf_id: "lager_check",
    name: "Lager-Check", nr: 2, anzahl: 2, titel: "Bestand zählen", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-15", naechster: null },
  { kette_id: "funktion_folge:vertretung_x:v1", aufgabe_id: "kette:funktion_folge:vertretung_x:v1:folge_1", ablauf_id: "vertretung_x",
    name: "Vertretung X", nr: 1, anzahl: 1, titel: "In Vertretung prüfen", funktion_id: "vw", funktion: "Verwaltung", frist: null, naechster: null, via: "vertretung" },
] };
const FILE = { ich: ["fuhrpark"], gelesenAm: "t", fakten: [
  { id: "netz:funktion_folge:lager_check:b7#2", quelle: "netz", titel: "Bestand zählen (Lager Nord)", daten: { name: "Lager-Check", nr: "2", anzahl: 2 }, frist: "2026-12-10", schwere: "info" },
  { id: "netz:funktion_folge:fuhrpark_check:a1#1", quelle: "netz", titel: "Fahrzeug prüfen", daten: { name: "Fuhrpark-Check", nr: "1", anzahl: 3 }, frist: "2026-12-11", schwere: "info" },
  { id: "netz:funktion_folge:fuhrpark_check:a1#2", quelle: "netz", titel: "Freigabe Verwaltung", daten: { name: "Fuhrpark-Check", nr: "2", anzahl: 3 }, frist: null, schwere: "info" },
  { id: "kompass:aufgabe_ueberfaellig", quelle: "kompass", titel: "Aufgabe überfällig", daten: {}, frist: null, schwere: "rot" },
] };
const AN = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", [ZUSTAND_SCHALTER]: "an", [Q2_SCHALTER]: "an" };
const ohne = (o, k) => { const c = { ...o }; delete c[k]; return c; };
const mz = (k, daten = ZWEI) => { karte(k); return renderToStaticMarkup(createElement(MeinZwilling, { start: daten, heute: "2026-12-09", ich: { kontoId: "k", name: "", drole: "disposition" } })); };

describe("① le calcul pur", () => {
  it("l'identifiant du fait du Netz → l'objet (minuscules), rien pour un autre fait", () => {
    expect(netzSchritt(FILE.fakten[0])).toEqual({ kette: "funktion_folge:lager_check:b7", nr: 2, aufgabe: "kette:funktion_folge:lager_check:b7:folge_2" });
    expect(netzSchritt(FILE.fakten[3])).toBe(null);
    expect(netzSchritt({ id: "netz:kette:aufnahme:0a1b#1", quelle: "netz" })).toBe(null);
  });
  it("étapes de la file : titre, Frist, ordre de la file, même aufgabe_id ; hors file gardée après ; rien d'ajouté", () => {
    const r = meinZwillingAusSchlange(ZWEI, FILE);
    expect(r.schritte.map((z) => z.aufgabe_id)).toEqual([ZWEI.schritte[1].aufgabe_id, ZWEI.schritte[0].aufgabe_id, ZWEI.schritte[2].aufgabe_id]);
    expect(r.schritte[0]).toMatchObject({ titel: "Bestand zählen (Lager Nord)", frist: "2026-12-10", ausSchlange: true, naechster: null });
    expect(r.schritte[1]).toMatchObject({ frist: "2026-12-11", naechster: ZWEI.schritte[0].naechster });
    expect(r.schritte[2]).toBe(ZWEI.schritte[2]);
    expect(r.auftraege).toBe(ZWEI.auftraege); expect(r.vertretung).toBe(ZWEI.vertretung); expect(r.signale).toBe(ZWEI.signale);
    expect(r.schritte.some((z) => /Freigabe Verwaltung/.test(z.titel))).toBe(false);   // la file la porte, pas à ma fonction : la Lage la montre
  });
  it("file non lue, profil hors compte, lecture tombée, aucune étape commune : la réponse telle quelle", () => {
    for (const s of [null, { fakten: FILE.fakten, ich: [] }, { fakten: null, ich: ["x"] }]) expect(meinZwillingAusSchlange(ZWEI, s)).toBe(ZWEI);
    const tombe = { fehler: "x" }; expect(meinZwillingAusSchlange(tombe, FILE)).toBe(tombe);
    const nichtGelesen = { ...ZWEI, schritte_gelesen: false }; expect(meinZwillingAusSchlange(nichtGelesen, FILE)).toBe(nichtGelesen);
    expect(meinZwillingAusSchlange(ZWEI, { ich: ["p"], fakten: [FILE.fakten[3]] })).toBe(ZWEI);
  });
});

describe("② Mein Zwilling, rendu réel", () => {
  it("AUS (q2 absente, q2 seule sans la file, file non lue) : l'écran d'hier à l'octet", () => {
    const hier = mz(ohne(ohne(AN, Q2_SCHALTER), ZUSTAND_SCHALTER));
    zustandSetzen(FILE);
    expect(mz(ohne(AN, Q2_SCHALTER))).toBe(hier);
    expect(mz({ ...AN, [Q2_SCHALTER]: "AN" })).toBe(hier);
    expect(mz(ohne(AN, ZUSTAND_SCHALTER))).toBe(hier);
    _zustandZuruecksetzen();
    expect(mz(AN)).toBe(hier);
  });
  it("AN, file lue : la Frist et l'ordre de la file ; chaque étape garde ses deux gestes ; Aufträge et Vertretung d'hier", () => {
    const hier = mz(ohne(AN, Q2_SCHALTER));
    zustandSetzen(FILE);
    const h = mz(AN);
    expect(h).not.toBe(hier);
    const i1 = h.indexOf("Bestand zählen (Lager Nord)"), i2 = h.indexOf("Fahrzeug prüfen"), i3 = h.indexOf("In Vertretung prüfen");
    expect(i1).toBeGreaterThan(-1); expect(i1).toBeLessThan(i2); expect(i2).toBeLessThan(i3);
    expect(h).toContain("Frist 10.12.");
    const gesten = (s) => (s.match(/<button/g) || []).length;
    expect(gesten(h)).toBe(gesten(hier));
    for (const t of ["Reifen bestellen", "Akte nachreichen", "Titular Verwaltung", "Vertreter Fuhrpark"]) expect(h).toContain(t);
    expect(h).not.toContain("Freigabe Verwaltung");
    expect(h.replace(/<[^>]*>/g, " ")).not.toMatch(/netz:|kette:|folge_/);   // le texte visible (data-aufgabe porte l'objet depuis le 05.12)
  });
});

describe("③ Netz-Cockpit, rendu réel", () => {
  const KN = { "tagesbericht:modul": "an", "netz:cockpit_1202": "an", [ZUSTAND_SCHALTER]: "an", [Q2_SCHALTER]: "an" };
  const START = { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, versionen: VERSIONEN, echt: ECHT };
  const NF = { ich: ["chefin"], gelesenAm: "t", fakten: [
    { id: "netz:funktion_folge:urlaubsantrag:k1#3", quelle: "netz", titel: "Lohn vormerken (Woche 50)", daten: {}, frist: null, schwere: "info" },
    { id: "netz:funktion_folge:urlaubsantrag:k1#2", quelle: "netz", titel: "Einsatz planen (Woche 50)", daten: {}, frist: null, schwere: "info" },
  ] };
  const nc = (k) => { karte(k); return renderToStaticMarkup(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, ich: { name: "Leitung", drole: "chefin" },
    an: { netz: true, leitung: true, steuerung: true, echt: true }, start: START, jetzt: JETZT })); };
  it("le calcul : « Jetzt » = la plus petite étape ouverte de la file ; un Ablauf hors file inchangé ; « warten » inchangé", () => {
    const s = cockpitSicht({ laufend: LAUFEND, modelle: M, funktionen: F, heute: "2026-12-02", ...START });
    const r = cockpitAusSchlange(s, NF);
    expect(r.laufen.find((l) => l.ketteId.endsWith(":k1")).schritt).toBe("Einsatz planen (Woche 50)");
    expect(r.laufen.find((l) => l.ketteId.endsWith(":k2"))).toBe(s.laufen.find((l) => l.ketteId.endsWith(":k2")));
    expect(r.warten).toBe(s.warten); expect(r.zahlen).toBe(s.zahlen); expect(r.probleme).toBe(s.probleme);
    expect(cockpitAusSchlange(s, null)).toBe(s); expect(cockpitAusSchlange(s, { ich: ["x"], fakten: [] })).toBe(s);
  });
  it("AUS à l'octet ; AN : « Jetzt » lu dans la file, les gestes d'hier", () => {
    const hier = nc(ohne(KN, Q2_SCHALTER));
    zustandSetzen(NF);
    expect(nc(ohne(KN, Q2_SCHALTER))).toBe(hier);
    expect(nc(ohne(KN, ZUSTAND_SCHALTER))).toBe(hier);
    const h = nc(KN);
    expect(h).toContain("Einsatz planen (Woche 50)");
    expect(h.replace("Einsatz planen (Woche 50)", "Einsatz planen")).toBe(hier);
  });
});
