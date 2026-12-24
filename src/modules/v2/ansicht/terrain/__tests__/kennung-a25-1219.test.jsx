// ============================================================
//  V2-TERRAIN · A25 (19.12.2026) — la carte Leitung : la Kennung d'un Mitarbeiter à la place de son nom.
//  Constaté par V2 (recette-an-c1-1218) : « Team besetzbar, aber noch zu bestätigen: <Kennung> » pour les 15 profils du bureau.
//  ① clé AUS (absente, « aus », « AN », « true », vide) : le crochet rend null, la carte d'hier à l'octet (même HTML).
//  ② clé AN, règle des noms chargée : les 15 profils du bureau (rôles de role_permissions → drole, ROLLE_ZU_DROLE) lisent
//     le vrai nom ; le Mitarbeiter, aucun nom (« eine Person ») ; avec selbst, « Du » pour lui ; jamais la Kennung.
//  ③ clé AN, règle pas encore chargée (premier rendu) : « eine Person », jamais la Kennung.
//  ④ bords : mot entier seulement (« m1 » dans « m10 » reste) ; clé « name:… » et Kürzel ; aucun lookbehind dans le fichier.
//  Horloge figée au 19.12.2026 09:00Z. Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { ROLLE_ZU_DROLE } from "../../../../../lib/rechteSpeicher.js";
import { namenRegel } from "../../../../planspiel1215/lesen/innen/_innen.js";
import { heuteKarten } from "../leitungModell.js";
import { TerrainLeitungKarten } from "../V2TerrainLeitung.jsx";
import { KENNUNG_SCHALTER, EINE_PERSON, kennungAn, kennungTafel, kennungErsetzen, verdikteMitNamen, useKennungNamen } from "../kennungNamen.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const karte = (k) => schalterLeserSetzen(() => k);
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-19T09:00:00Z")); });
afterAll(() => vi.useRealTimers());
afterEach(() => schalterLeserSetzen(null));

const ID_A = "6f0c1e2a-0b7d-4c55-9a3e-1d2f3a4b5c6d", ID_B = "m1";
const LEUTE = [{ id: ID_A, name: "Frida Feldmann" }, { id: ID_B, name: "Gero Gleisner" }, { id: "m10", name: "Hanna Hoch", kuerzel: "HH" }];
const VERDIKTE = [{ id: "v2·a25", kurz: "a25", zustand: "zu_bestaetigen", baustelle: "Baustelle A", tag: "19.12.",
  gruende: [`Team besetzbar, aber noch zu bestätigen: ${ID_A} (300: Nachweis offen)`, `${ID_B} und name:gero gleisner, HH`], quellen: {} }];
const BUERO = [...new Set(Object.values(ROLLE_ZU_DROLE))].filter((d) => d !== "mitarbeiter");
const html = (verdikte) => r(h(TerrainLeitungKarten, { karten: heuteKarten(verdikte, { heute: null }), kopie: false, online: true, onGehZu: null, ort: null }));

describe("① clé AUS : rien ne change", () => {
  for (const w of [undefined, "aus", "AN", "true", ""]) it(`valeur ${JSON.stringify(w)} → kennungAn faux, crochet null, carte d'hier`, () => {
    karte({ [KENNUNG_SCHALTER]: w });
    expect(kennungAn()).toBe(false);
    let kn = "pas rendu";
    const Probe = () => { kn = useKennungNamen(); return null; };
    r(h(Probe));
    expect(kn).toBe(null);
    expect(html(VERDIKTE)).toContain(ID_A);   // le défaut d'hier, tel quel (AUS = octet)
  });
});

describe("② clé AN, règle chargée : les 15 profils du bureau + le Mitarbeiter, à 390 et 1280", () => {
  it("les profils du bureau viennent de la table des rôles (15, sans mitarbeiter)", () => { expect(BUERO.length).toBe(15); expect(BUERO).not.toContain("mitarbeiter"); });
  for (const breite of [390, 1280]) {
    for (const p of BUERO) it(`${breite} · ${p} : le vrai nom, jamais la Kennung`, () => {
      karte({ [KENNUNG_SCHALTER]: "an" });
      globalThis.innerWidth = breite;
      const t = html(verdikteMitNamen(VERDIKTE, { profil: p, mitarbeiter: LEUTE, namenRegel }));
      expect(t).toContain("noch zu bestätigen: Frida Feldmann (Funktion 300: Nachweis offen)");
      expect(t).not.toContain(ID_A);
      expect(t).not.toContain(EINE_PERSON);
    });
    it(`${breite} · mitarbeiter (sans selbst) : aucun nom, aucune Kennung`, () => {
      const v = verdikteMitNamen(VERDIKTE, { profil: "mitarbeiter", mitarbeiter: LEUTE, namenRegel });
      const t = JSON.stringify(v);
      for (const x of [ID_A, "Frida", "Gero", "Hanna", "name:gero"]) expect(t).not.toContain(x);
      expect(v[0].gruende[0]).toBe("Team besetzbar, aber noch zu bestätigen: eine Person (300: Nachweis offen)");
    });
    it(`${breite} · mitarbeiter avec selbst : « Du » pour lui, aucun autre nom`, () => {
      const v = verdikteMitNamen(VERDIKTE, { profil: "mitarbeiter", selbst: ID_A, mitarbeiter: LEUTE, namenRegel });
      expect(v[0].gruende[0]).toBe("Team besetzbar, aber noch zu bestätigen: Du (300: Nachweis offen)");
      expect(v[0].gruende[1]).toBe("eine Person und eine Person, eine Person");
    });
  }
});

describe("③ clé AN, règle pas encore chargée", () => {
  it("premier rendu (le crochet, sans effet côté serveur) : « eine Person », jamais la Kennung", () => {
    karte({ [KENNUNG_SCHALTER]: "an" });
    let kn = null;
    const Probe = () => { kn = useKennungNamen(); return null; };
    r(h(Probe));
    expect(typeof kn).toBe("function");
    const v = verdikteMitNamen(VERDIKTE, { profil: "chefin", mitarbeiter: LEUTE, namenRegel: null });
    expect(JSON.stringify(v)).not.toContain(ID_A);
    expect(v[0].gruende[0]).toContain("eine Person");
  });
  it("sans Stammdaten lues : le texte reste tel quel (aucune Kennung connue à remplacer)", () => {
    expect(verdikteMitNamen(VERDIKTE, { profil: "chefin", mitarbeiter: null, namenRegel })[0].gruende).toEqual(VERDIKTE[0].gruende);
  });
});

describe("④ bords", () => {
  const tafel = kennungTafel(LEUTE);
  const wort = (id) => `<${id}>`;
  it("mot entier : m1 ≠ m10, m1x reste", () => {
    expect(kennungErsetzen("m1, m10, m1x, (m1)", { tafel, wort })).toBe("<m1>, <m10>, m1x, (<m1>)");
  });
  it("clé « name:… » et Kürzel", () => {
    expect(kennungErsetzen("name:gero gleisner / HH / HHX", { tafel, wort })).toBe("<m1> / <m10> / HHX");
  });
  it("le fichier n'a ni lookbehind ni drapeau v (iOS 15)", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/terrain/kennungNamen.js"), "utf8");
    expect(s).not.toMatch(/\(\?<[!=]/);
  });
  it("la règle des noms n'est pas importée statiquement (catalogue ≈ 2 Mo hors de la carte)", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/terrain/kennungNamen.js"), "utf8");
    expect(s).not.toMatch(/^import[^\n]*_innen\.js/m);
  });
});
