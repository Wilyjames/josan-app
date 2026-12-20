// ============================================================
//  V2 · LAGE · fix:v2_lage_zu_pruefen_1220 (C3 ordre n°70, L2, 20.12.2026) — concept 1.2 (l.107) « Tenir le service » :
//  les équipes sont prêtes, fragiles, empêchées OU À VÉRIFIER, avec un chemin de résolution.
//  ① clé AN : quatre groupes (blockiert, zu prüfen, fragil, bereit) ; un état inconnu ou non lu tombe en « zu prüfen » (avant :
//     dans AUCUN groupe) ; la somme des groupes = le total ; le volet dit le « Lösungsweg », sans id technique ;
//  ② sans aucune mesure des points isolés : « fragil » dit « nicht gemessen », jamais 0 ;
//  ③ le moteur pur dienstGruppen / wegText ;
//  ④ clé AUS (absente, « aus », « AN », « ») × fermeture AN/AUS : l'écran = V2LageVoll.jsx + modell.js de la prod 437ee538df,
//     À L'OCTET ; contre-épreuve : clé AN ≠ base.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { einsatzListe } from "../modell.js";
import { dienstGruppen, wegText, DIENST_GRUPPEN } from "../zuPruefen1220.js";

const K = "fix:v2_lage_zu_pruefen_1220";
const F = "fix:v2_fermeture_1219";
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "437ee538df";
const DIR = "src/modules/v2/ansicht/lage";
afterEach(() => schalterLeserSetzen(null));

const JETZT = 29923200;
const seg = (h0) => ({ von: JETZT + 60 * h0, bis: JETZT + 60 * (h0 + 8) });
const V = (id, zustand, o = {}) => ({ id, kurz: "", baustelle: `B-${id}`, tag: "Mo", team: "", segment: seg(2), zustand, fehlend: [], gruende: [], quellen: { Wochenplan: "gelesen" }, ...o });
const VERDIKTE = [
  V("v1", "nicht_moeglich", { fehlend: ["1 × SIPO"] }),
  V("v2", "zu_bestaetigen", { gruende: ["Bestätigung von zwei Personen offen"] }),
  V("v3", "bereit", { einzelpunkte: ["RES-GEHEIM-7"] }),
  V("v4", "bereit", { einzelpunkte: [] }),
  V("v5", "unbekannt"),
];
const echt = (verdikte, o = {}) => ({ verdikte, kopie: false, jetzt: JETZT, bis: null, stand: "2026-12-18", kopf: null, quellen: { Wochenplan: "gelesen" }, ...o });
const kopie = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-14", kopf: { datum: "2026-12-14" }, quellen: {} });
const bild = (karte, p) => { schalterLeserSetzen(() => karte); return r(h(LageVollAnsicht, { heute: "2026-12-18", kette: null, ...p })); };
const zaehler = (html) => Object.fromEntries([...html.matchAll(/data-v2l-zaehler="([a-z_]+)">([^<]*)</g)].map((m) => [m[1], m[2]]));
const gruppenFolge = (html) => [...html.matchAll(/class="v2l-gruppe" data-gruppe="([a-z_]+)"/g)].map((m) => m[1]);

describe("① clé AN : quatre groupes et le chemin de résolution", () => {
  it("blockiert · zu prüfen · fragil · bereit ; l'état inconnu tombe en « zu prüfen » ; somme = total", () => {
    const html = bild({ [K]: "an" }, { quelle: echt(VERDIKTE) });
    expect(gruppenFolge(html)).toEqual(["blockiert", "zu_pruefen", "fragil", "bereit"]);
    expect(zaehler(html)).toEqual({ blockiert: "1", zu_pruefen: "2", fragil: "1", bereit: "1" });
    expect(html).toContain('data-v2l-gesamt="">5 · Prognose<');
    expect(html).toContain(">zu prüfen <");
    expect(html).not.toContain("RES-GEHEIM-7");
  });
  it("le volet dit le Lösungsweg du premier Einsatz (le plus grave d'abord), sans id", () => {
    const html = bild({ [K]: "an" }, { quelle: echt(VERDIKTE) });
    expect(html).toContain('<p class="v2e-leise" data-v2l-weg="">Lösungsweg: Fehlt: 1 × SIPO – Ersatz suchen oder Zusage neu verhandeln</p>');
    expect((html.match(/data-v2l-weg=/g) || []).length).toBe(1);
  });
  it("Lage non lue : compteurs « nicht gelesen », jamais 0", () => {
    const html = bild({ [K]: "an" }, { quelle: echt([], { quellen: {} }) });
    expect(zaehler(html)).toEqual({ blockiert: "nicht gelesen", zu_pruefen: "nicht gelesen", fragil: "nicht gelesen", bereit: "nicht gelesen" });
  });
  it("copie : les quatre groupes, la somme = le total", () => {
    const html = bild({ [K]: "an" }, { quelle: kopie(), startModus: "simulation" });
    const z = zaehler(html);
    expect(Object.keys(z)).toEqual(["blockiert", "zu_pruefen", "fragil", "bereit"]);
    const n = Number((html.match(/data-v2l-gesamt="">(\d+) ·/) || [])[1]);
    expect(Object.values(z).filter((x) => x !== "nicht gemessen").reduce((s, x) => s + Number(x), 0)).toBe(n);
  });
  it("AN prime sur fix:v2_fermeture_1219 AN (même écran que la clé seule)", () => {
    expect(bild({ [K]: "an", [F]: "an" }, { quelle: echt(VERDIKTE) })).toBe(bild({ [K]: "an" }, { quelle: echt(VERDIKTE) }));
  });
  it("avec concept:v2_fuenf_fragen_1220 AN : la question 2 compte les quatre groupes", () => {
    const html = bild({ [K]: "an", "concept:v2_fuenf_fragen_1220": "an" }, { quelle: echt(VERDIKTE) });
    expect(html).toContain('data-frage="zusammen" data-zustand="gelesen">1 blockiert · 2 zu prüfen · 1 fragil · 1 bereit<');
  });
});

describe("② points isolés non mesurés", () => {
  it("aucun Einsatz ne porte einzelpunkte : « fragil » = « nicht gemessen »", () => {
    const html = bild({ [K]: "an" }, { quelle: echt(VERDIKTE.map(({ einzelpunkte, ...v }) => v)) });
    expect(zaehler(html)).toEqual({ blockiert: "1", zu_pruefen: "2", fragil: "nicht gemessen", bereit: "2" });
  });
});

describe("③ moteur pur", () => {
  it("dienstGruppen : quatre clés dans l'ordre, chaque Einsatz une fois, avec son weg", () => {
    const g = dienstGruppen(VERDIKTE);
    expect(g.map((x) => x.key)).toEqual(DIENST_GRUPPEN.map((x) => x.key));
    expect(g.flatMap((x) => x.eintraege.map((v) => v.id)).sort()).toEqual(["v1", "v2", "v3", "v4", "v5"]);
    expect(g.find((x) => x.key === "zu_pruefen").eintraege.map((v) => v.weg)).toEqual(["Bestätigung von zwei Personen offen – Bestätigung einholen", "Zustand nicht gelesen: Daten prüfen"]);
    expect(g.find((x) => x.key === "fragil").eintraege[0].weg).toBe("Hängt an einer einzelnen Ressource: Reserve oder Ersatz vorsehen");
    expect(g.find((x) => x.key === "bereit").eintraege[0].weg).toBe("Nichts zu tun");
  });
  it("wegText : verhindert sans fehlend, zu prüfen sans gründe, plusieurs points isolés", () => {
    expect(wegText({ zustand: "nicht_moeglich" }, "verhindert")).toBe("Nicht möglich: Ersatz suchen oder Zusage neu verhandeln");
    expect(wegText({ zustand: "zu_bestaetigen" }, "zu_pruefen")).toBe("Bestätigung fehlt: einholen");
    expect(wegText({ zustand: "bereit", einzelpunkte: ["a", "b", "a"] }, "fragil")).toBe("Hängt an 2 einzelnen Ressourcen: Reserve oder Ersatz vorsehen");
  });
  it("einsatzListe : clé AUS → les groupes d'avant (fermeture ou GRUPPEN), inchangés ; AN → les quatre groupes, fermeture ou non", () => {
    expect(einsatzListe(VERDIKTE, { jetzt: JETZT }).gruppen.map((g) => g.key)).toEqual(["blockiert", "fragil", "bereit"]);
    expect(einsatzListe(VERDIKTE, { jetzt: JETZT, fermeture: true }).gruppen.map((g) => g.key)).toEqual(["blockiert", "zu_pruefen", "fragil", "bereit"]);
    schalterLeserSetzen(() => ({ [K]: "an" }));
    for (const fermeture of [false, true]) expect(einsatzListe(VERDIKTE, { jetzt: JETZT, fermeture }).zaehler).toEqual({ blockiert: 1, zu_pruefen: 2, fragil: 1, bereit: 1 });
  });
});

/** La base 437ee538df : V2LageVoll.jsx + modell.js, écrits à côté sous des noms temporaires. */
async function basisLaden(tag) {
  const zeigen = (f) => execFileSync("git", ["show", `${BASIS}:${DIR}/${f}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  const m = path.join(WURZEL, DIR, `.basis-modell-${tag}.tmp.js`), j = path.join(WURZEL, DIR, `.basis-voll-${tag}.tmp.jsx`);
  const jsx = zeigen("V2LageVoll.jsx");
  expect(jsx.split('from "./modell.js"').length).toBe(2);
  fs.writeFileSync(m, zeigen("modell.js"));
  fs.writeFileSync(j, jsx.replace('from "./modell.js"', `from "./.basis-modell-${tag}.tmp.js"`));
  return { mod: await import(/* @vite-ignore */ j), weg: () => { fs.rmSync(m, { force: true }); fs.rmSync(j, { force: true }); } };
}

describe("④ clé AUS = V2LageVoll.jsx + modell.js de la prod 437ee538df, à l'octet", () => {
  it("absente, « aus », « AN », « » × fermeture AN/AUS × 3 modes × 4 sources", async () => {
    const b = await basisLaden("zp");
    try {
      const QS = [echt([], { quellen: {} }), echt(VERDIKTE), echt(VERDIKTE.map(({ einzelpunkte, ...v }) => v)), kopie()];
      let n = 0;
      for (const aus of AUS) for (const ferm of [{}, { [F]: "an" }]) for (const startModus of ["prognose", "festgestellt", "simulation"]) for (const quelle of QS) {
        const karte = { ...aus, ...ferm };
        schalterLeserSetzen(() => karte);
        const p = { quelle, kette: null, heute: "2026-12-18", startModus };
        const neu = r(h(LageVollAnsicht, p));
        expect(neu, `${JSON.stringify(karte)} · ${startModus}`).toBe(r(h(b.mod.LageVollAnsicht, p)));
        expect(neu).not.toContain("data-v2l-weg");
        n += 1;
      }
      expect(n).toBe(96);
    } finally { b.weg(); }
  });
  it("contre-épreuve : clé AN ≠ base", async () => {
    const b = await basisLaden("zpk");
    try {
      schalterLeserSetzen(() => ({ [K]: "an" }));
      const p = { quelle: echt(VERDIKTE), kette: null, heute: "2026-12-18" };
      expect(r(h(LageVollAnsicht, p))).not.toBe(r(h(b.mod.LageVollAnsicht, p)));
    } finally { b.weg(); }
  });
});
