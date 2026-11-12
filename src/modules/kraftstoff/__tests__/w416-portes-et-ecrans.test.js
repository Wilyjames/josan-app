// ============================================================
//  CLAUSES 416 ET 419 . LES PORTES ET LES ECRANS.
//  ③ « Liste fermée plus « Sonstiges » avec texte (Recommandé) » ;
//  ④ « Alerte au-delà d'un seuil réglable, et entrée au Prüfassistent
//  (Recommandé) » (le propriétaire, CEO, 07.10.2026). La porte du magasin redit ce
//  que l ecran dit ; les ecrans sont montes par leurs hotes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { PRUEF_URSACHE, pruefGruppen, lohnBlocker } from "../../lohn/pruefassistent.js";
import { VERBRAUCH_PRUEF_TYP } from "../verbrauchSchaetzung.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("lot C . la porte du motif", () => {
  const basis = { maId: "m1", name: "M", besonderheit: true, startAdresse: "A", zielAdresse: "B", hinRueck: true, umwege: [] };
  it("Sonstiges sans mot est refuse, avec son motif", async () => {
    await expect(kraftstoffRepository.einreichen({ ...basis, motiv: "sonstiges", besonderheitGrund: "" }))
      .rejects.toThrow(/Sonstiges/);
  });
  it("un motif hors liste est refuse", async () => {
    await expect(kraftstoffRepository.einreichen({ ...basis, motiv: "urlaub", besonderheitGrund: "x" }))
      .rejects.toThrow(/Liste/);
  });
  it("un motif de la liste passe, et voyage avec la demande", async () => {
    await kraftstoffRepository.einreichen({ ...basis, motiv: "werkstatt", besonderheitGrund: "Werkstatt" });
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.anfragen[0].motiv).toBe("werkstatt");
  });
  it("une demande sans motif (ancienne, rejeu) passe comme avant", async () => {
    await kraftstoffRepository.einreichen({ ...basis, besonderheitGrund: "Material vom Lager" });
    expect((await kraftstoffRepository.uebersicht("m1")).anfragen).toHaveLength(1);
  });
});

describe("lot D . le seuil reglable", () => {
  it("defaut 20 %", async () => {
    expect((await kraftstoffRepository.verbrauchRegeln()).schwelleProzent).toBe(20);
  });
  it("le Kraftstoff-Manager le regle ; le second clic est nomme, sans seconde ecriture", async () => {
    const r = await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: "25", akteur: "Ercan", rolle: "kraftstoff" });
    expect(r.schwelleProzent).toBe(25);
    expect(MEM[FUELREQ_KEY].verbrauchRegeln.schwelleProzent).toBe(25);
    const zwei = await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 25, akteur: "Ercan", rolle: "kraftstoff" });
    expect(zwei.unveraendert).toBe(true);
    expect((await kraftstoffRepository.verbrauchRegeln()).schwelleProzent).toBe(25);
  });
  it("hors bornes : refuse, avec son motif", async () => {
    await expect(kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 0, rolle: "kraftstoff" })).rejects.toThrow(/Schwelle/);
    await expect(kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 900, rolle: "kraftstoff" })).rejects.toThrow(/Schwelle/);
  });
  it("un profil sans le droit Kraftstoff est refuse", async () => {
    await expect(kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 30, rolle: "material" })).rejects.toThrow();
  });
});

describe("lot D . le Pruefassistent nomme la cause, sans bloquer", () => {
  it("la cause a sa phrase et son responsable", () => {
    expect(PRUEF_URSACHE[VERBRAUCH_PRUEF_TYP]).toMatchObject({ satz: "Kraftstoff über der Wochenschätzung", verantwortlich: ["kraftstoff"] });
  });
  it("un depassement ne compte pas dans ce qui bloque la cloture", () => {
    const a = [{ typ: VERBRAUCH_PRUEF_TYP, name: "Anna", schwere: "mittel", text: "Kraftstoff über der Wochenschätzung" }];
    expect(lohnBlocker({ rows: [] }, a).gesamt).toBe(0);
    expect(pruefGruppen(a, "ursache")[0]).toMatchObject({ blockiert: false, satz: "Kraftstoff über der Wochenschätzung" });
  });
});

describe("lots B, D, E . les ecrans sont montes par leurs hotes", () => {
  it("le Leitstand porte le volet et l alerte", () => {
    const src = lies("../components/KraftstoffLeitstand.jsx");
    expect(src).toContain("<VerbrauchWoche ");
    expect(src).toContain("<VerbrauchAlarm ");
    expect(src).toContain('data-anker="kraftstoff.reiter-verbrauch"');
  });
  it("le profil du Mitarbeiter porte sa ligne", () => {
    expect(lies("../components/KraftstoffBereich.jsx")).toContain("<VerbrauchMeineWoche me={me} name={name} sd={sd} />");
  });
  it("l etape ① propose la Schicht du jour et range le motif", () => {
    const src = lies("../components/KraftstoffAnfrage.jsx");
    expect(src).toContain('data-anker="kraftstoff.schicht-heute"');
    expect(src).toContain("schichtDesTages(schichten, heuteIso())");
    expect(src).toMatch(/motiv: entwurf\.besonderheit \? motivDerAnfrage/);
  });
  it("le Lohn passe les semaines estimees au Pruefassistent", () => {
    const src = lies("../../lohn/components/LohnBereich.jsx");
    expect(src).toContain("kraftstoffVerbrauch={kraftstoffVerbrauch}");
    expect(src).toContain("verbrauchPruefPunkte(verbrauchWochen || [], mk)");
  });
  it("l hote App donne les domiciles au Leitstand", () => {
    expect(lies("../../../legacy/App.jsx")).toContain("mitarbeiter={(props.data.stammdaten||{}).mitarbeiter||[]}");
  });
  it("la feuille : apres « fin WORTLAUT 437 », jetons seulement, ni accent grave ni couleur en dur", () => {
    const css = lies("../../../styles.js");
    const a = css.indexOf("CLAUSES 416 ET 419 . 07.10.2026");
    const b = css.indexOf("/* ---- fin CLAUSES 416 ET 419 ---- */");
    expect(a).toBeGreaterThan(css.indexOf("/* ---- fin WORTLAUT 437 ---- */"));
    expect(b).toBeGreaterThan(a);
    const bloc = css.slice(a, b);
    expect(bloc.includes(String.fromCharCode(96))).toBe(false);
    expect(/#[0-9a-fA-F]{3,6}\b|rgba?\(/.test(bloc)).toBe(false);
  });
});
