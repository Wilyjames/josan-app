// ============================================================
//  V2 · LAGE · fix:v2_lage_zu_pruefen_1220 (C3 ordre n°70, L2, 20.12.2026) — concept 1.2 (l.107) « Tenir le service » :
//  les équipes sont prêtes, fragiles, empêchées OU À VÉRIFIER, avec un chemin de résolution.
//  ① clé AN : quatre groupes (blockiert, zu prüfen, fragil, bereit) ; un état inconnu ou non lu tombe en « zu prüfen » (avant :
//     dans AUCUN groupe) ; la somme des groupes = le total ; le volet dit le « Lösungsweg », sans id technique ;
//  ② sans aucune mesure des points isolés : « fragil » n'est pas montré, jamais 0 (LAGE KLAR 23.12) ;
//  ③ le moteur pur dienstGruppen / wegText ;
//  ④ clé AUS (absente, « aus », « AN », « ») × fermeture AN/AUS  : la référence = le même écran, clé ABSENTE, dans le même processus (aucun git,
//     aucun fichier) ; « aus », « AN », « », un lecteur qui lève et une clé qui lève lui sont égaux À L'OCTET ; preuve pure (AUS = même
//     objet ou même valeur) ; contre-épreuves : AN ≠ référence, un octet changé rougit. (COORD3 04:23Z, règle 03:02Z)
//  Données INVENTÉES.
// ============================================================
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
  it("copie (points isolés non mesurés : sans « fragil », LAGE KLAR 23.12) : la somme = le total", () => {
    const html = bild({ [K]: "an" }, { quelle: kopie(), startModus: "simulation" });
    const z = zaehler(html);
    expect(Object.keys(z)).toEqual(["blockiert", "zu_pruefen", "bereit"]);
    const n = Number((html.match(/data-v2l-gesamt="">(\d+) ·/) || [])[1]);
    expect(Object.values(z).filter((x) => x !== "nicht gemessen").reduce((s, x) => s + Number(x), 0)).toBe(n);
  });
  it("AN prime sur fix:v2_fermeture_1219 AN (même écran que la clé seule)", () => {
    expect(bild({ [K]: "an", [F]: "an" }, { quelle: echt(VERDIKTE) })).toBe(bild({ [K]: "an" }, { quelle: echt(VERDIKTE) }));
  });
  it("avec concept:v2_fuenf_fragen_1220 AN : la question 2 compte les quatre groupes", () => {
    const html = bild({ [K]: "an", "concept:v2_fuenf_fragen_1220": "an" }, { quelle: echt(VERDIKTE) });
    expect(html).toContain('data-frage="zusammen" data-zustand="gelesen">Einsätze: 1 nicht möglich · 2 zu prüfen · 1 fragil · 1 bereit<');
  });
});

describe("② points isolés non mesurés", () => {
  it("aucun Einsatz ne porte einzelpunkte : le groupe « fragil » n'est pas montré, jamais 0 (LAGE KLAR 23.12)", () => {
    const html = bild({ [K]: "an" }, { quelle: echt(VERDIKTE.map(({ einzelpunkte, ...v }) => v)) });
    expect(zaehler(html)).toEqual({ blockiert: "1", zu_pruefen: "2", bereit: "2" });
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


/** Les variantes AUS de la clé, comparées à la référence = la même carte SANS la clé (même processus, aucun fichier, aucun git). */
const varianten = (ctx) => [
  ["« aus »", () => ({ ...ctx, [K]: "aus" })], ["« AN »", () => ({ ...ctx, [K]: "AN" })], ["« »", () => ({ ...ctx, [K]: "" })],
  ...(Object.keys(ctx).length ? [] : [["lecteur qui lève", () => { throw new Error("carte illisible"); }]]),   // une carte illisible perd aussi le contexte : comparée seulement à la référence vide
  ["clé qui lève", () => new Proxy({ ...ctx }, { get: (t, k) => { if (k === K) throw new Error("clé illisible"); return t[k]; } })],
];
const rendu = (leser, p) => { schalterLeserSetzen(leser); return r(h(LageVollAnsicht, p)); };

describe("④ clé AUS = la référence clé ABSENTE, à l'octet (même processus), fermeture AN et AUS", () => {
  it("« aus », « AN », « », lecteur qui lève, clé qui lève = la référence (clé ABSENTE), à l'octet, sur chaque scène", () => {
    const SZENEN = [];
    for (const startModus of ["prognose", "festgestellt", "simulation"]) for (const quelle of [echt([], { quellen: {} }), echt(VERDIKTE), echt(VERDIKTE.map(({ einzelpunkte, ...v }) => v)), kopie()])
      SZENEN.push({ quelle, kette: null, heute: "2026-12-18", startModus });
    let n = 0;
    for (const ctx of [{}, { [F]: "an" }]) for (const p of SZENEN) {
      const ref = rendu(() => ({ ...ctx }), p);
      for (const [name, leser] of varianten(ctx)) { expect(rendu(leser, p), `${name} · ${JSON.stringify(ctx)} · ${p.startModus}`).toBe(ref); n += 1; }
    }
    expect(n).toBe(108);   // 12 scènes × (5 variantes sans contexte + 4 avec fermeture AN)
  });
  it("pur : AUS → einsatzListe = la référence (clé absente), fermeture AN et AUS ; aucun Lösungsweg", () => {
    for (const fermeture of [false, true]) {
      schalterLeserSetzen(() => ({}));
      const ref = einsatzListe(VERDIKTE, { jetzt: JETZT, fermeture });
      for (const [, leser] of varianten({})) {
        schalterLeserSetzen(leser);
        const l = einsatzListe(VERDIKTE, { jetzt: JETZT, fermeture });
        expect(l).toEqual(ref);
        expect(l.gruppen.flatMap((g) => g.eintraege).some((v) => "weg" in v)).toBe(false);
      }
    }
  });
  it("contre-épreuves : clé AN change le rendu ; un octet changé dans la référence rougit", () => {
    const p = { quelle: echt(VERDIKTE), kette: null, heute: "2026-12-18" };
    const ref = rendu(() => ({}), p);
    expect(ref).not.toContain("data-v2l-weg");
    expect(rendu(() => ({ [K]: "an" }), p)).not.toBe(ref);
    expect(rendu(() => ({ [K]: "aus" }), p)).not.toBe(ref.replace(/>([^<])/, ">#"));
  });
});
