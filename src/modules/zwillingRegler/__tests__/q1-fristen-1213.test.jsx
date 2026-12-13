// ============================================================
//  Z1 · HF2 · CONTRE-AUDIT Q1, CHANTIER ② « FRISTEN » (13.12.2026) — PARTIEL #65, #66, #68, #70, sous zwilling:q1_konzept_1213
//  (AUS par défaut ; les Fristen réglées n'agissent que si zwilling:fristen_wirken_1213 est allumée aussi, comme hier).
//   ① clé AUS : catalogue d'hier, TÜV / Führerschein à 30 jours, horizon Nachweis des Stammdaten, Nachtrag à 14 jours,
//      « veraltet » à 24 h, aucun bloc « Durchspielen » — même avec des Fristen réglées.
//   ② #65 / #70 : l'avance d'alerte des documents se règle et AGIT (TÜV, Führerschein, Nachweis) ; la validité, jamais.
//   ③ #66 : « Erinnerung » (Nachtrag nachfassen) et « Veraltet nach » (âge d'une mesure) ont leur Frist connue et leur lecteur.
//   ④ #68 : avant « Speichern », l'effet : rejeu serveur des Schritte (4 semaines), Soll de la chaîne pour les Ziele qui la fixent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as K from "./hotfix-kette-1213.welt.js";

const LS = "zwilling:leitstand_voll_1213";
const FR = "zwilling:fristen_wirken_1213";
const Q1 = "zwilling:q1_konzept_1213";
const JETZT = new Date("2026-12-13T08:00:00.000Z");
vi.setConfig({ testTimeout: 180000 });

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

const GESETZT = [
  { art: "vorwarnung", element: "fuhrpark", portee: "firma", wert: 60, einheit: "tage" },
  { art: "vorwarnung", element: "nachweis", portee: "firma", wert: 45, einheit: "tage" },
  { art: "relance", element: "nachtrag", portee: "firma", wert: 21, einheit: "tage" },
  { art: "veraltet", element: "messung", portee: "firma", wert: 48, einheit: "stunden" },
];
const FZ = [{ id: "f1", kennzeichen: "XX-Q 1", tuevBis: "2027-01-27" }];   // 45 jours après le 13.12
const tab = async (ReglerVoll) => r(h(ReglerVoll.FristenTab, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {} }));

describe("① clé AUS : chaque lecteur d'hier, même avec des Fristen réglées", () => {
  for (const wert of [undefined, "aus", "AN"]) {
    it(`clé ${wert === undefined ? "absente" : `« ${wert} »`}`, async () => {
      await lade({ [FR]: "an", [LS]: "an", ...(wert === undefined ? {} : { [Q1]: wert }) });
      const W = await import("../leitstand/fristenWirken.js");
      W.fristenSetzen(GESETZT);
      expect(W.fristenKatalog()).toBe(W.FRISTEN_KATALOG);
      expect(W.q1FristWirkt("vorwarnung", "fuhrpark", 30, { einheit: "tage" })).toBe(30);
      const { fahrzeugTuevQuelle } = await import("../../../lib/vorschau/fuhrpark.js");
      expect(fahrzeugTuevQuelle({ fahrzeuge: FZ, jetzt: JETZT })).toEqual([]);
      const { ablaufVorschau } = await import("../../../lib/vorschauAblauf.js");
      expect(ablaufVorschau({ weeks: [], qualis: [], jetzt: JETZT }).horizont.tage).toBe(30);
      expect(ablaufVorschau({ weeks: [], qualis: [], sd: { vorschauHorizontTage: 20 }, jetzt: JETZT }).horizont.tage).toBe(20);
      const { modellParameter } = await import("../../projekte/nachtragModell.js");
      expect(modellParameter({}).nachfassenTage).toBe(14);
      const { frische } = await import("../stundenKette.js");
      expect(frische("2026-12-12T02:00:00.000Z", JETZT).stufe).toBe("veraltet");   // 30 h > 24 h
      const html = await tab(await import("../leitstand/ReglerVoll.jsx"));
      expect(html).not.toContain("relance:nachtrag");
      const D = (await import("../q1Konzept/FristDurchspielen.jsx")).default;
      expect(r(h(D, { art: "schritt", element: "aufnahme#1", wert: 3, P: {} }))).toBe("");
    });
  }
});

describe("② #65 / #70 · l'avance d'alerte des documents se règle et agit", () => {
  it("TÜV : 45 jours, Frist « fuhrpark » 60 → l'alerte part (bald) ; sans Frist réglée, 30 comme hier", async () => {
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    const { fahrzeugTuevQuelle } = await import("../../../lib/vorschau/fuhrpark.js");
    W.fristenSetzen([]);
    expect(fahrzeugTuevQuelle({ fahrzeuge: FZ, jetzt: JETZT })).toEqual([]);
    W.fristenSetzen(GESETZT);
    expect(fahrzeugTuevQuelle({ fahrzeuge: FZ, jetzt: JETZT })).toEqual([expect.objectContaining({ id: "f1", stand: "bald", frist: "2027-01-27" })]);
    expect(fahrzeugTuevQuelle({ fahrzeuge: [{ ...FZ[0], tuevBis: "2027-03-01" }], jetzt: JETZT })).toEqual([]);   // 78 jours : au-delà de 60
  });

  it("le texte de la règle TÜV dit l'avance qui agit ; clé AUS : le texte d'hier à l'octet", async () => {
    const HIER = "Der TÜV eines Fahrzeugs im Einsatz ist abgelaufen oder läuft in den nächsten 30 Tagen ab.";
    const ursache = async () => (await import("../../../lib/entscheidungen.js")).ENTSCHEIDUNG_REGELN.find((x) => x.regel === "fahrzeug_tuev_laeuft_ab").ursache;
    for (const karte of [{}, { [FR]: "an" }, { [Q1]: "an" }]) {
      await lade(karte);
      (await import("../leitstand/fristenWirken.js")).fristenSetzen(GESETZT);
      expect(await ursache()).toBe(HIER);
    }
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    W.fristenSetzen([]);
    expect(await ursache()).toBe(HIER);
    W.fristenSetzen(GESETZT);
    expect(await ursache()).toBe("Der TÜV eines Fahrzeugs im Einsatz ist abgelaufen oder läuft in den nächsten 60 Tagen ab.");
    W.fristenSetzen([{ art: "vorwarnung", element: "fuhrpark", portee: "firma", wert: 1, einheit: "tage" }]);
    expect(await ursache()).toBe("Der TÜV eines Fahrzeugs im Einsatz ist abgelaufen oder läuft bis morgen ab.");
  });
  it("Führerschein : l'horizon des Schichten regardées suit la même Frist", async () => {
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    const { fuehrerscheinQuelle } = await import("../../../lib/vorschau/fuhrpark.js");
    // une Schicht planifiée le 4 février 2027 (53 jours) d'une personne qui conduit, permis expiré
    const weeks = [{ tag: "KW05", monday: "2027-02-01", blocks: [{ titles: ["", "", "", "Baustelle", "", "", ""],
      days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d === 3 ? "06:00-14:30 P30" : "", status: "", sid: `s${d}` })),
      pers: [{ perDay: { 3: { gemeldet: "Fahrer Erfunden", funktion: "150" } } }] }] }];
    const args = { weeks, mitarbeiter: [{ id: "m1", name: "Fahrer Erfunden" }], fuehrerscheine: { m1: { gueltigBis: "2027-01-01" } },
      zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-01-01", bis: "2027-12-31" }], jetzt: JETZT };
    W.fristenSetzen([]);
    const vorher = fuehrerscheinQuelle(args);
    W.fristenSetzen(GESETZT);
    const nachher = fuehrerscheinQuelle(args);
    expect(vorher).toEqual([]);
    expect(nachher.length).toBe(1);
    expect(nachher[0].betroffen[0]).toMatchObject({ tag: "2027-02-04" });
  });
  it("Nachweis : la Frist du Regler passe devant les Stammdaten ; un horizon passé par l'appelant reste le sien", async () => {
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    const { ablaufVorschau } = await import("../../../lib/vorschauAblauf.js");
    W.fristenSetzen(GESETZT);
    expect(ablaufVorschau({ weeks: [], qualis: [], sd: { vorschauHorizontTage: 20 }, jetzt: JETZT }).horizont.tage).toBe(45);
    expect(ablaufVorschau({ weeks: [], qualis: [], horizontTage: 10, jetzt: JETZT }).horizont.tage).toBe(10);
    W.fristenSetzen([]);
    expect(ablaufVorschau({ weeks: [], qualis: [], sd: { vorschauHorizontTage: 20 }, jetzt: JETZT }).horizont.tage).toBe(20);
  });
  it("la validité d'un document ne se règle toujours pas : aucune Frist connue ne la porte", async () => {
    await lade({ [FR]: "an", [Q1]: "an", [LS]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    expect(W.fristenKatalog().filter((f) => f.art === "vorwarnung").map((f) => f.element)).toEqual(["abfahrt", "nachweis", "fuhrpark"]);
    expect(text(await tab(await import("../leitstand/ReglerVoll.jsx")))).not.toMatch(/Gültigkeit|TÜV-Datum|Ablaufdatum/);
  });
});

describe("③ #66 · « Erinnerung » et « Veraltet nach » ont leur Frist et leur lecteur", () => {
  it("Nachtrag : le réglage du projet, sinon la Frist du Regler, sinon 14 jours", async () => {
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    const { modellParameter } = await import("../../projekte/nachtragModell.js");
    W.fristenSetzen(GESETZT);
    expect(modellParameter({}).nachfassenTage).toBe(21);
    expect(modellParameter({ nachfassenTage: 7 }).nachfassenTage).toBe(7);
    W.fristenSetzen([]);
    expect(modellParameter({}).nachfassenTage).toBe(14);
  });
  it("une mesure de 30 h : « veraltet » à 24 h (Standard), « frisch » avec 48 h réglées", async () => {
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    const { frische } = await import("../stundenKette.js");
    W.fristenSetzen([]);
    expect(frische("2026-12-12T02:00:00.000Z", JETZT).stufe).toBe("veraltet");
    W.fristenSetzen(GESETZT);
    expect(frische("2026-12-12T02:00:00.000Z", JETZT).stufe).toBe("frisch");
    expect(frische("2026-12-12T02:00:00.000Z", JETZT, 12).stufe).toBe("veraltet");   // un seuil passé par l'appelant reste le sien
  });
  it("les cinq sortes ont maintenant chacune une Frist connue, dans les deux onglets", async () => {
    await lade({ [FR]: "an", [Q1]: "an", [LS]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    expect([...new Set(W.fristenKatalog().map((f) => f.art))].sort()).toEqual(["objektiv", "relance", "schritt", "veraltet", "vorwarnung"]);
    const html = await tab(await import("../leitstand/ReglerVoll.jsx"));
    for (const k of ["relance:nachtrag", "veraltet:messung", "vorwarnung:nachweis", "vorwarnung:fuhrpark"]) expect(html).toContain(`data-frist="${k}"`);
    expect(html).not.toMatch(/<select|type="date"/);
    const { fristenZeilen } = await import("../reglerPremium/modellVoll.js");
    expect(fristenZeilen([]).map((z) => `${z.art}:${z.element}`)).toEqual(expect.arrayContaining(["relance:nachtrag", "veraltet:messung"]));
  });
});

describe("④ #68 · avant « Speichern », l'effet", () => {
  it("Schritt : l'entrée du rejeu serveur (4 semaines) et sa réponse ; refus → aucune phrase technique", async () => {
    await lade({ [Q1]: "an", [LS]: "an" });
    const M = await import("../q1Konzept/FristDurchspielen.jsx");
    expect(M.schrittRejeuEingabe("aufnahme#2", 5)).toEqual({ fristen: [{ modell: "aufnahme", nr: 2, wert: 5 }] });
    expect(M.schrittRejeuEingabe("aufnahme", 5)).toBeNull();
    expect(M.schrittRejeuEingabe("aufnahme#2", 400)).toBeNull();
    const heute = { anzahl: 20, spaet: 3, quote: 85 }, simuliert = { anzahl: 20, spaet: 1, quote: 95 };
    expect(M.rejeuErgebnis({ art: "frist", modelle: [{ modell: "aufnahme", heute, simuliert }], tage: 28 })).toEqual({ heute, simuliert });
    expect(M.rejeuErgebnis({ fehler: true, code: "42501" })).toEqual({ fehler: true });
    const html = r(h(M.default, { art: "schritt", element: "aufnahme#2", wert: 5, P: {} }));
    expect(html).toContain('data-anker="zwilling.regler.frist.durchspielen"');
    expect(html).toContain('data-geste="frist-durchspielen"');
    expect(text(html)).toContain("letzten vier Wochen nachgespielt");
  });
  it("Ziel « plan_bestaetigt » / « ln_3t » : le Soll du maillon aujourd'hui, valeur actuelle contre valeur proposée", async () => {
    await lade({ [Q1]: "an", [LS]: "an", [FR]: "an" });
    const W = await import("../leitstand/fristenWirken.js");
    W.fristenSetzen([]);
    const { fristWirkungKette } = await import("../q1Konzept/rechnen.js");
    const daten = { weeks: K.wochen(), lnState: K.lnState(), istState: {}, projekte: [], stand: K.JETZT };
    const b = fristWirkungKette("plan_bestaetigt", 9, daten, "2026-12-03");
    expect(b.glied).toBe(3);
    expect(b.neu.wert).toBeGreaterThan(b.alt.wert);   // 9 jours avant : plus d'heures déjà dues
    const l = fristWirkungKette("ln_3t", 1, daten, "2026-12-08");
    expect(l.glied).toBe(5);
    expect(l.alt.wert).toBe(0);                         // KW49 : LN dus le 09.12 (3 jours ouvrés)
    expect(l.neu.wert).toBeGreaterThan(0);              // 1 jour ouvré : dus le 07.12
    expect(fristWirkungKette("ruecklauf_2t", 1, daten, "2026-12-08")).toBeNull();
  });
  it("autres sortes : la phrase honnête, jamais un chiffre ; valeur invalide : rien", async () => {
    await lade({ [Q1]: "an", [LS]: "an" });
    const D = (await import("../q1Konzept/FristDurchspielen.jsx")).default;
    expect(text(r(h(D, { art: "vorwarnung", element: "fuhrpark", wert: 60, P: {} })))).toContain("noch kein Nachspielen");
    expect(r(h(D, { art: "vorwarnung", element: "fuhrpark", wert: null, P: {} }))).toBe("");
    expect(text(r(h(D, { art: "objektiv", element: "ln_3t", wert: 2, P: {}, lesen: async () => null })))).toContain("wird gelesen");
  });
  it("les deux onglets montent le bloc entre la valeur et « Speichern »", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    for (const f of ["leitstand/ReglerVoll.jsx", "reglerPremium/FristenPremium.jsx"]) {
      const s = fs.readFileSync(path.resolve(__dirname, "..", f), "utf8");
      const i = s.indexOf("<FristDurchspielen"), j = s.indexOf('data-geste="frist-speichern"');
      expect(i, f).toBeGreaterThan(0);
      expect(i, f).toBeLessThan(j);
    }
  });
});

describe("⑤ #67 · trois portées : les lecteurs passent profil et projet (clé AN) ; la plus précise l'emporte", () => {
  const L = [
    { art: "vorwarnung", element: "abfahrt", portee: "firma", portee_ref: "", wert: 72, einheit: "stunden" },
    { art: "vorwarnung", element: "abfahrt", portee: "projekt", portee_ref: "Projekt A", wert: 200, einheit: "stunden" },
    { art: "schritt", element: "aufnahme#1", portee: "firma", portee_ref: "", wert: 5, einheit: "werktage" },
    { art: "schritt", element: "aufnahme#1", portee: "profil", portee_ref: "einsatzleiter", wert: 1, einheit: "werktage" },
    { art: "relance", element: "nachtrag", portee: "firma", portee_ref: "", wert: 21, einheit: "tage" },
    { art: "relance", element: "nachtrag", portee: "projekt", portee_ref: "p-7", wert: 3, einheit: "tage" },
    { art: "objektiv", element: "ln_3t", portee: "projekt", portee_ref: "P-1", wert: 9, einheit: "werktage" },
  ];
  it("q1Portee : clé AUS {} (firma seule) ; clé AN profil et clés de projet sans doublon", async () => {
    await lade({ [FR]: "an" });
    let W = await import("../leitstand/fristenWirken.js");
    expect(W.q1Portee({ profil: "lnb", projekt: ["a"] })).toEqual({});
    await lade({ [FR]: "an", [Q1]: "an" });
    W = await import("../leitstand/fristenWirken.js");
    expect(W.q1Portee({ profil: "lnb", projekt: ["a", "a", null, " b "] })).toEqual({ profil: "lnb", projekt: ["a", "b"] });
    expect(W.fristGefunden("vorwarnung", "abfahrt", { projekt: ["x", "Projekt A"] }, L).wert).toBe(200);
    expect(W.fristGefunden("vorwarnung", "abfahrt", { projekt: "Projekt A" }, L).wert).toBe(200);   // une chaîne, comme hier
  });
  it("la file : la fenêtre d'urgence du projet de la Schicht (clé AN) ; AUS : celle de la firme", async () => {
    const e = { beginn: "2026-12-20T06:00:00Z", impakt: "termin", baustelle: "Projekt A" };   // 166 h avant
    await lade({ [FR]: "an" });
    let W = await import("../leitstand/fristenWirken.js"); W.fristenSetzen(L);
    let { entscheidungRang } = await import("../../../lib/entscheidungen.js");
    const aus = entscheidungRang(e, "2026-12-13T08:00:00Z");
    await lade({ [FR]: "an", [Q1]: "an" });
    W = await import("../leitstand/fristenWirken.js"); W.fristenSetzen(L);
    ({ entscheidungRang } = await import("../../../lib/entscheidungen.js"));
    expect(entscheidungRang(e, "2026-12-13T08:00:00Z")).toBeGreaterThan(aus);   // 166 h < 200 h du projet
    expect(entscheidungRang({ ...e, baustelle: "Projekt B" }, "2026-12-13T08:00:00Z")).toBe(aus);
  });
  it("Abläufe : la Frist d'étape du profil de l'étape (clé AN) ; AUS : celle de la firme", async () => {
    const kette = { id: "k-q1", kontext: { folge: { modell: { id: "aufnahme", name: "Aufnahme" }, schritte: [{ nr: 1, titel: "Ersatz", frist_werktage: 2, profil: "einsatzleiter" }] } } };
    await lade({ [FR]: "an" });
    let W = await import("../leitstand/fristenWirken.js"); W.fristenSetzen(L);
    let { folgeAufgabeEntwurf } = await import("../../tagesbericht/ablauf.js");
    expect(folgeAufgabeEntwurf({ kette, nr: 1, empfaengerId: "k1", heute: "2026-12-14" }).deadline).toBe("2026-12-21");   // firma : 5 jours ouvrés
    await lade({ [FR]: "an", [Q1]: "an" });
    W = await import("../leitstand/fristenWirken.js"); W.fristenSetzen(L);
    ({ folgeAufgabeEntwurf } = await import("../../tagesbericht/ablauf.js"));
    expect(folgeAufgabeEntwurf({ kette, nr: 1, empfaengerId: "k1", heute: "2026-12-14" }).deadline).toBe("2026-12-15");   // profil : 1 jour ouvré
  });
  it("Nachtrag : la Frist du projet (id ou titre) ; les objectifs de profil : la Frist du projet du fait", async () => {
    await lade({ [FR]: "an", [Q1]: "an" });
    const W = await import("../leitstand/fristenWirken.js"); W.fristenSetzen(L);
    const { modellParameter, modellStand } = await import("../../projekte/nachtragModell.js");
    expect(modellParameter({ fristPortee: { projekt: ["p-7"] } }).nachfassenTage).toBe(3);
    expect(modellParameter({}).nachfassenTage).toBe(21);
    expect(modellStand({ id: "p-7", titel: "Sieben", lose: [] }, {}, { heute: "2026-12-13" }).param.nachfassenTage).toBe(3);
    const { fristFuer, schwelleFuer } = await import("../leitstand/ziele.js");
    expect(fristFuer(L, "lnb", "ln_3t")).toBeNull();                                  // sans projet : rien, comme hier
    expect(fristFuer(L, "lnb", "ln_3t", ["P-1"])).toMatchObject({ wert: 9 });
    expect(schwelleFuer("lnb", "ln_3t", L, ["P-1"])).toMatchObject({ wert: 9, quelle: "leitung" });
  });
});
