// ============================================================
//  T44 · P4 SM-04 — la bande de l'écran visé porte aussi les Vorwarnungen.
//  ÉTEINT : `josan.vorwarnen` vaut « aus » en prod et RESTE AUS ; sans elle,
//  la bande est rendue TELLE QUELLE (même référence, pas une copie).
//  ROUGE sur la base 8b2c35a640 : `bandMitVorwarnen` n'y existe pas et la
//  coque ne l'appelle pas.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { bandMitVorwarnen } from "../bandVorwarnen.js";
import { setJosanSchalterLeser, JOSAN_SCHALTER } from "../josanSchalter.js";

const AN = () => ({ [JOSAN_SCHALTER.VORWARNEN]: "ein" });   // le lecteur rend la carte, « ein » = allumé
const AUS = () => ({});

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const bande = (saetze = [], x = {}) => ({ gelesen: true, grund: "alt", saetze, weitere: 0, anderswo: 0, dringend: 0, stumm: 0, ...x });
const semaine = { tag: "16.11-22.11.26", monday: "2026-11-15T23:00:00.000Z", blocks: [] };

afterEach(() => setJosanSchalterLeser(null));

describe("SM-04 · la bande et les Vorwarnungen", () => {
  it("ÉTEINT : la bande revient TELLE QUELLE, la même référence", () => {
    setJosanSchalterLeser(AUS);
    const b = bande([{ id: "a" }]);
    expect(bandMitVorwarnen(b, "monat", { drole: "teamleiter", week: semaine })).toBe(b);
  });

  it("ALLUMÉ mais rien à dire : la bande revient telle quelle", () => {
    setJosanSchalterLeser(AN);
    const b = bande([{ id: "a" }]);
    expect(bandMitVorwarnen(b, "monat", { drole: "teamleiter", week: null })).toBe(b);
  });

  it("une bande non lue n'est jamais touchée", () => {
    setJosanSchalterLeser(AN);
    const b = bande([], { gelesen: false });
    expect(bandMitVorwarnen(b, "monat", { drole: "teamleiter", week: semaine })).toBe(b);
  });

  it("ALLUMÉ : seules les phrases qui VISENT cet écran entrent, sans doublon, dans la borne de la bande", () => {
    setJosanSchalterLeser(AN);
    const ici = { id: "x:1", ziel: { view: "monat" } }, ailleurs = { id: "x:2", ziel: { view: "plan" } };
    const r = bandMitVorwarnen(bande([{ id: "deja" }]), "monat", { saetze: [ici, ailleurs] });
    expect(r.saetze.map((s) => s.id)).toEqual(["deja", "x:1"]);
    expect(r.grund).toBe(null);
  });

  it("un id déjà dans la bande n'y entre pas deux fois ; au-delà de 3, le surplus va dans « weitere »", () => {
    setJosanSchalterLeser(AN);
    const r = bandMitVorwarnen(bande([{ id: "deja" }, { id: "b" }]), "monat", { saetze: [
      { id: "deja", ziel: { view: "monat" } }, { id: "n1", ziel: { view: "monat" } },
      { id: "n2", ziel: { view: "monat" } }, { id: "n3", ziel: { view: "monat" } }] });
    expect(r.saetze.map((s) => s.id)).toEqual(["deja", "b", "n1"]);
    expect(r.weitere).toBe(2);
  });

  it("la coque appelle bien la fonction, et lui passe l'écran regardé", () => {
    expect(APP).toContain("bandMitVorwarnen(beifahrerFuer(");
    expect(APP).toContain("}),view,{drole,week,jetzt:new Date().toISOString(),...vorwarnQuellen({drole})});const josanBeifahrer=");   // M13 05.12 F3 (décision M3 08:20Z) : la coque passe aussi les sources lues (assistent/vorwarnQuellen.js)
    expect(APP).toContain('import { bandMitVorwarnen } from "../modules/assistent/bandVorwarnen.js";');
  });
});
