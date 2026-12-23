// ============================================================
//  N3 · reste Q2 (13.12.2026), contre-audit 6.T2 — L'IMPACT D'UN ANTRAG, CALCULÉ SUR LA CARTE QUI DÉCIDE (clé
//  n3:q2_reste_1213).
//   ① AUS : la carte du bureau d'hier — aucune section d'impact (le manque : la Schicht, les heures, la couverture et
//      les remplaçants restaient à chercher dans le Wochenplan)
//   ② AN : la carte annonce le calcul ; Vorschuss → « keine geplante Schicht betroffen », sans montant ; santé exclue
//   ③ la règle : heures du plan, couverture avant/après (Soll, ou Besetzung planifiée), collègue nommé = couverture tenue
//   ④ les remplaçants : candidats du Planungsassistent rangés par effet (raccord-36), demandeur exclu ; source non lue
//      → « nicht ermittelbar » avec la source nommée, jamais une liste inventée
//   ⑤ le rendu : chips, besoin, remplaçants rangés, conséquences (6.P1) ; pas de doublon quand le volet d'impact les porte
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { AntragKarte } from "../../modules/antraege/components/SonstigeAntraegeBereich.jsx";
import EinreichenImpakt, { EinreichenImpaktKarte } from "../../modules/antraege/components/EinreichenImpakt1213.jsx";
import { einreichenImpakt, deckungNachTausch, istGesundheit, kopfTon } from "../../modules/antraege/einreichenImpakt1213.js";
import { einreichenImpaktLaden } from "../../modules/antraege/einreichenImpaktLesen1213.js";
import { planSchicht } from "../../modules/zwillingRegler/q2rest/impaktFolgen.js";

afterEach(() => F._readFromFuerBank({}));
const AN = { "n3:q2_reste_1213": "an" };

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (d, name, fn, maId) => ({ perDay: Array.from({ length: 7 }, (_, t) => (t === d ? { funktion: fn, gemeldet: name, abgerechnet: "", auto: "", maId, abMaId: "" } : leer())) });
const woche = ({ soll = [{ funktion: "300 SAS", anzahl: 2 }], pflicht = false, uhrzeit = "06:00-14:00" } = {}) => ({ tag: "KW51", monday: "2026-12-14", blocks: [{
  titles: ["", "", "Bf Talheim", "", "", "", ""], addr: "Bahnhofstr. 1, 74388 Talheim",
  days: Array.from({ length: 7 }, (_, d) => (d === 2 ? { uhrzeit, ...(pflicht ? { z: { einweisung: { pflicht: true } } } : {}) } : {})), ...(soll ? { soll } : {}),
  pers: [zeile(2, "Lio Fenn", "300 SAS", "t-lio"), zeile(2, "Ina Kessler", "300 SAS", "t-ina")], mat: [] }] });
const T = { id: "t1", typ: "tausch", status: "beantragt", name: "Lio Fenn", mitarbeiterId: "t-lio", grund: "Familienfeier", schichtRef: { weekTag: "KW51", block: 0, tag: 2, pi: 0 } };
const MIT = { ...T, zielMitarbeiterId: "t-ole", zielName: "Ole Brandt", kollegeAntwort: "ja" };
const SD = { mitarbeiter: [{ id: "t-lio", name: "Lio Fenn", funktionen: ["300 SAS"], start: "74388 Talheim" }, { id: "t-ina", name: "Ina Kessler", funktionen: ["300 SAS"] },
  { id: "t-ole", name: "Ole Brandt", funktionen: ["300 SAS"], start: "74388 Talheim" }, { id: "t-mia", name: "Mia Roth", funktionen: ["300 SAS"], start: "10115 Berlin" }] };
const LESER = (x = {}) => ({ woche: async () => woche(), unterkuenfte: async () => [], stammdaten: async () => SD, antraege: async () => [], verf: async () => ({}), qualis: async () => [],
  verwaltung: async () => ({ maDokumente: [], dokumentTypen: [], schulungen: [], maFunktionen: {} }), distanz: async () => ({ eintraege: [] }), ...x });
const karte = (a = T, drole = "einsatzleiter") => r(h(AntragKarte, { a, sa: {}, drole, toast: null, mitarbeiter: [] }));

describe("① AUS — la carte d'hier", () => {
  it("aucune section d'impact, ni pour un Tausch ni pour un Vorschuss", () => {
    expect(karte()).not.toContain("antrag.impakt");
    expect(karte({ ...T, typ: "vorschuss", betrag: 80 }, "lohn")).not.toContain("antrag.impakt");
    expect(karte()).not.toContain("Wirkung auf den Plan");
  });
});

describe("② AN — la carte annonce le calcul", () => {
  it("Tausch ouvert : « wird berechnet » ; demande tranchée ou lecteur sans droit : rien", () => {
    F._readFromFuerBank(AN);
    expect(karte()).toContain('data-anker="antrag.impakt"');
    expect(karte()).toContain("Wirkung auf den Plan wird berechnet");
    expect(karte({ ...T, status: "genehmigt" })).not.toContain("antrag.impakt");
  });
  it("Vorschuss : aucune Schicht, aucun montant", () => {
    F._readFromFuerBank(AN);
    const html = r(h(EinreichenImpakt, { a: { ...T, typ: "vorschuss", betrag: 80 } }));
    expect(html).toContain("keine geplante Schicht betroffen");
    expect(html.replace(/<style>[\s\S]*?<\/style>/g, "")).not.toMatch(/€|\b80\b/);
  });
  it("santé exclue : un type Krank / Unfall ne se chiffre jamais", () => {
    expect(istGesundheit({ typ: "krank" })).toBe(true);
    expect(einreichenImpakt({ antrag: { typ: "krank" } })).toBeNull();
    expect(einreichenImpakt({ antrag: { typ: "unfall" } })).toBeNull();
    expect(einreichenImpakt({ antrag: { typ: "urlaub" } })).toBeNull();
  });
});

describe("③ la règle — heures, couverture", () => {
  it("sans collègue : la case se vide, le Soll n'est plus tenu → gefahr", () => {
    const i = einreichenImpakt({ antrag: T, week: woche(), unterkuenfte: [] });
    expect(i.schichten[0]).toMatchObject({ datum: "2026-12-16", baustelle: "Bf Talheim", stunden: 8, funktion: "300 SAS" });
    expect(i.stundenSatz).toBe("8 Std. laut Plan (ohne Pause)");
    expect(i.deckung).toMatchObject({ ton: "gefahr", sinkt: true, text: "Nach Genehmigung unter Bedarf: es fehlt 1 × 300 SAS (Soll 2 × 300 SAS)." });
  });
  it("collègue nommé : la couverture tient", () => {
    const i = einreichenImpakt({ antrag: MIT, week: woche(), unterkuenfte: [] });
    expect(i.deckung.ton).toBe("ok");
    expect(i.deckung.text).toContain("Bedarf bleibt gedeckt (Soll 2 × 300 SAS)");
  });
  it("sans Soll : la Besetzung planifiée tient lieu de besoin ; heure illisible → « Stunden nicht im Plan »", () => {
    const i = einreichenImpakt({ antrag: T, week: woche({ soll: null, uhrzeit: "" }), unterkuenfte: [] });
    expect(i.deckung.text).toBe("Besetzung sinkt von 2 auf 1 Personen — kein Soll im Plan, die geplante Besetzung gilt als Bedarf.");
    expect(i.stunden).toBeNull();
    expect(i.stundenSatz).toBe("Stunden nicht im Plan");
  });
  it("déjà sous le besoin : dit, sans l'imputer au Tausch ; plan non lu → non calculé", () => {
    const w = woche({ soll: [{ funktion: "300 SAS", anzahl: 3 }] });
    const dk = deckungNachTausch(w, MIT, planSchicht(w, 0, 2));
    expect(dk.sinkt).toBe(false);
    expect(einreichenImpakt({ antrag: MIT, week: w }).deckung.ton).toBe("warn");
    expect(einreichenImpakt({ antrag: T, week: null })).toMatchObject({ gelesen: false });
  });
});

describe("④ les remplaçants — la maison, rangée par effet", () => {
  it("candidats du Planungsassistent, demandeur et personnes déjà posées exclus, rangés (raccord-36)", async () => {
    const i = await einreichenImpaktLaden(T, { leser: LESER() });
    expect(i.ersatz.liste.map((x) => x.name)).toEqual(["Ole Brandt", "Mia Roth"]);
    expect(i.ersatz.liste[0]).toMatchObject({ rang: 1, grund: expect.stringContaining("Kurzer Weg") });
    expect(i.ersatz.liste.some((x) => x.name === "Lio Fenn" || x.name === "Ina Kessler")).toBe(false);
  });
  it("collègue nommé : exclu aussi de la liste", async () => {
    const i = await einreichenImpaktLaden(MIT, { leser: LESER() });
    expect(i.ersatz.liste.map((x) => x.name)).toEqual(["Mia Roth"]);
  });
  it("source non lue → « nicht ermittelbar », la source nommée", async () => {
    const i = await einreichenImpaktLaden(T, { leser: LESER({ distanz: async () => { throw new Error("weg"); }, qualis: async () => null }) });
    expect(i.ersatz.liste).toBeUndefined();
    expect(i.ersatz.grund).toBe("Ersatz nicht ermittelbar — nicht gelesen: Nachweise, Entfernungen.");
    expect(i.deckung.ton).toBe("gefahr");   // le reste se calcule quand même
  });
  it("un Vorschuss ne lit rien", async () => {
    let gelesen = 0;
    const i = await einreichenImpaktLaden({ ...T, typ: "vorschuss" }, { leser: LESER({ woche: async () => { gelesen++; return woche(); } }) });
    expect(i).toEqual({ typ: "vorschuss", keineSchicht: true });
    expect(gelesen).toBe(0);
  });
});

describe("⑤ le rendu", () => {
  it("chips, besoin, remplaçants rangés, conséquences ; aucun texte technique", async () => {
    const i = await einreichenImpaktLaden(T, { leser: LESER({ woche: async () => woche({ pflicht: true }) }) });
    expect(kopfTon(i)).toBe("gefahr");
    const html = r(h(EinreichenImpaktKarte, { i }));
    for (const s of ["Wirkung auf den Plan", "eine Schicht wird frei", "16.12.", "Bf Talheim", "06:00-14:00", "8 Std. laut Plan", "Unter Bedarf",
      "es fehlt 1 × 300 SAS", "Wer ersetzen könnte", "nach Wirkung geordnet", "Ole Brandt", "Unterkunft, Einweisung, Material", "Einweisung Pflicht"]) expect(html).toContain(s);
    expect(html).toContain('data-ton="gefahr"');
    expect(html).not.toMatch(/<select|type="date"|undefined|NaN|\[object|€/);
  });
  it("le volet d'impact du Tausch (modul_band) porte déjà lit/Einweisung/matériel : pas de doublon", async () => {
    const i = await einreichenImpaktLaden(T, { leser: LESER({ woche: async () => woche({ pflicht: true }) }) });
    expect(r(h(EinreichenImpaktKarte, { i, folgenImVolet: true }))).not.toContain("antrag.impakt.folgen");
    F._readFromFuerBank({ ...AN, "zwilling:modul_band_1213": "an" });
    expect(r(h(EinreichenImpakt, { a: T, daten: i }))).not.toContain("antrag.impakt.folgen");
  });
});
