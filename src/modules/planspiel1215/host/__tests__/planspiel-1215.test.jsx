// ============================================================
//  PLANSPIEL 1215 — clé concept:planspiel_1215 (le Planspiel du Zwilling dans « Mein Zwilling »).
//   ① AUS (absente / « aus » / « AN » / vide) : « Mein Zwilling » d'hier, au caractère près ;
//   ② AN, profil du bureau : deux onglets ; « Mein Zwilling » ouvert d'abord, l'écran d'hier dessous ;
//   ③ AN sans profil du bureau (Mitarbeiter, compte inconnu) et AN « eingebettet » (Lage) : l'écran d'hier ;
//   ④ à l'import du module généré, RIEN ne s'exécute (aucune variable globale posée) ; la ville ne démarre que par
//      planspielStarten ;
//   ⑤ le module généré : aucun eval, aucune fonction construite, aucun appel réseau dans l'app (fichiers embarqués),
//      aucun import du moteur de faisabilité ; ses styles sont tous sous .ps1215 ;
//   ⑥ les profils : les 15 du bureau (roles.js DROLE_ORDER + master) ; régler : chefin et master seulement ;
//   ⑦ les valeurs de la Zwilling-Steuerung (Soll, Fristen du Betrieb, Selbstständigkeit) → les clés de la ville ; une
//      lecture en échec n'invente rien.
//  Aucune donnée réelle, aucun nom, aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const KEY = "concept:planspiel_1215";

const Gestern = (p) => h("div", { "data-anker": "mein-zwilling", "data-e": p && p.eingebettet ? "ja" : "nein" }, "Mein digitaler Zwilling");
async function tor(karte, drole) {
  vi.resetModules();
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const { mitPlanspiel } = await import("../PlanspielTor.jsx");
  return mitPlanspiel(Gestern, { akteur: () => (drole ? { name: "Person A", drole } : null), starten: () => {} });
}

describe("① AUS : Mein Zwilling d'hier", () => {
  it("clé absente, « aus », « AN », vide : même HTML que le composant seul", async () => {
    const gestern = r(h(Gestern, {}));
    for (const k of [{}, { [KEY]: "aus" }, { [KEY]: "AN" }, { [KEY]: "" }]) {
      const T = await tor(k, "einsatzleiter");
      expect(r(h(T, {}))).toBe(gestern);
    }
  });
});

describe("② AN, profil du bureau : deux onglets", () => {
  it("« Mein Zwilling » ouvert d'abord, l'écran d'hier dessous ; « Planspiel » à côté", async () => {
    for (const p of ["chefin", "master", "einsatzleiter", "kraftstoff", "lohn", "statistiker"]) {
      const T = await tor({ [KEY]: "an" }, p);
      const html = r(h(T, {}));
      expect(html).toContain('data-anker="planspiel-1215.tor"');
      expect(html).toContain('data-geste="planspiel-reiter-planspiel"');
      expect(html).toMatch(/aria-selected="true"[^>]*data-geste="planspiel-reiter-zwilling"[^>]*>Mein Zwilling</);
      expect(html).toContain('data-anker="mein-zwilling"');
      expect(html).not.toContain('data-anker="planspiel-1215"');
      expect(html).not.toMatch(/<select|type="date"|type="time"|undefined|NaN|\[object/);
    }
  });
});

describe("③ AN sans profil du bureau, ou dans la Lage : l'écran d'hier", () => {
  it("Mitarbeiter, sans acteur, profil inconnu, eingebettet", async () => {
    for (const p of ["mitarbeiter", null, "xyz"]) {
      const T = await tor({ [KEY]: "an" }, p);
      expect(r(h(T, {}))).toBe(r(h(Gestern, {})));
    }
    const T = await tor({ [KEY]: "an" }, "chefin");
    expect(r(h(T, { eingebettet: true }))).toBe(r(h(Gestern, { eingebettet: true })));
  });
});

describe("④ à l'import, rien ne s'exécute", () => {
  it("aucune variable globale de la ville après l'import du module généré", async () => {
    vi.resetModules();
    const m = await import("../planspiel.gen.js");
    expect(typeof m.planspielStarten).toBe("function");
    expect(typeof m.PS_CSS).toBe("string");
    for (const g of ["PL", "PL_BEREIT", "PL_LAEUFT", "PL_DATEI", "PL_GEN", "ZS", "PlanspielAdapter"]) expect(globalThis[g]).toBeUndefined();
  });
});

describe("⑤ le module généré", () => {
  const src = fs.readFileSync(path.join(HIER, "../planspiel.gen.js"), "utf8");
  it("aucun eval, aucune fonction construite, aucun import, aucun appel au moteur de faisabilité", () => {
    expect(src).not.toMatch(/\beval\s*\(|new Function\s*\(|^\s*import\s/m);
    expect(src).not.toMatch(/import\s*\(\s*["'][^"']*machbarkeit/);
  });
  it("les fichiers sont embarqués : chaque fetch de la page passe d'abord par PL_DATEI", () => {
    expect(src).toContain("window.PL_DATEI = {");
    for (const f of ["daten.json", "element-motor.json", "stadt.json", "zahlen-register.json", "katalog-1213.json"]) expect(src).toContain(JSON.stringify(f) + ":");
  });
  it("tous les styles sont sous .ps1215 (rien ne déborde sur l'app)", async () => {
    const { PS_CSS } = await import("../planspiel.gen.js");
    const regeln = PS_CSS.replace(/@(media|supports)[^{]*\{/g, "").split("}").map((x) => x.split("{")[0].trim()).filter((x) => x && !/^(from|to|\d+%)/.test(x) && !/^@/.test(x));
    expect(regeln.length).toBeGreaterThan(200);
    for (const s of regeln) for (const t of s.split(/,(?![^(]*\))/)) expect(t.trim().startsWith(".ps1215")).toBe(true);
  });
});

describe("⑥ profils et droits", () => {
  it("15 profils du bureau ; régler : chefin et master", async () => {
    const S = await import("../schalter.js");
    const { DROLE_ORDER } = await import("../../../../lib/roles.js");
    expect([...S.PLANSPIEL_PROFILE].sort()).toEqual([...DROLE_ORDER, "master"].sort());
    expect([...S.PLANSPIEL_LEITUNG]).toEqual(["chefin", "master"]);
    expect(S.PLANSPIEL_SCHALTER).toBe(KEY);
  });
});

describe("⑦ les valeurs de la Zwilling-Steuerung", () => {
  it("Soll en %, Fristen du Betrieb, Selbstständigkeit ; rien d'inventé", async () => {
    const { werteAus, werteLesen } = await import("../werte.js");
    const w = werteAus({
      soll: { soll: [{ ziel: "gesamt", wert: 0.92, einheit: "anteil" }, { ziel: "glied:3", wert: 0.97, einheit: "anteil" }, { ziel: "bedingung:fahrt", wert: 6, einheit: "stunden" }, { ziel: "glied:9", wert: 1 }, { ziel: "gesamt", wert: null }] },
      regler: { fristen: [{ art: "objektiv", element: "ln_3t", portee: "firma", wert: 4, aktiv: true }, { art: "objektiv", element: "ln_3t", portee: "profil", wert: 9 }, { art: "relance", element: "netz:leitung", portee: "firma", wert: 2 }, { art: "veraltet", element: "messung", wert: "x" }] },
      selbst: { global: 3, bereiche: [{ bereich: "planung", stufe: 4 }, { bereich: "geld", stufe: null }] },
    });
    expect(w).toEqual({ "soll.gesamt": 92, "soll.glied.3": 97, "soll.bedingung.fahrt": 6, "frist.objektiv.ln_3t": 4, "frist.relance.netz:leitung": 2, "selbst.global": 3, "selbst.bereich.planung": 4 });
    expect(werteAus({})).toEqual({});
    expect(werteAus({ selbst: { fehler: true, global: 5 } })).toEqual({});
    const fehl = () => Promise.reject(new Error("aus"));
    expect(await werteLesen({ soll: fehl, regler: async () => ({ fehler: true }), selbst: async () => null })).toEqual({});
    expect(await werteLesen({ soll: async () => ({ soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }] }), regler: fehl, selbst: fehl })).toEqual({ "soll.gesamt": 90 });
  });
});
