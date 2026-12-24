// ============================================================
//  V2 · LAGE · concept:v2_fuenf_fragen_1220 (C3 ordre n°70, L1, 20.12.2026) — concept 1.1 (l.94-100) : le premier écran
//  aide à répondre à cinq questions, dans cet ordre.
//  ① clé AN : le bloc « Fünf Fragen » rend les 5 questions dans l'ordre du concept, chacune avec une réponse tirée de la Lage
//     ou « nicht gelesen » ; aucune réponse inventée (Lage non lue → 5 × « nicht gelesen ») ;
//  ② le moteur pur lageFuenfFragen : réponses, premier obstacle, « Kein Hindernis » ;
//  ③ clé AUS (absente, « aus », « AN », « »)  : la référence = le même écran, clé ABSENTE, dans le même processus (aucun git,
//     aucun fichier) ; « aus », « AN », « », un lecteur qui lève et une clé qui lève lui sont égaux À L'OCTET ; preuve pure (AUS = même
//     objet ou même valeur) ; contre-épreuves : AN ≠ référence, un octet changé rougit. (COORD3 04:23Z, règle 03:02Z)
//  Données INVENTÉES (copie de référence 17.2 et une chaîne fabriquée).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { lageFuenfFragen, erstesHindernis } from "../fuenfFragen1220.js";
import { fuenfFragenDazu } from "../FuenfFragen.jsx";
import { FRAGEN } from "../../../versprechen/versprechen.js";

const K = "concept:v2_fuenf_fragen_1220";
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
afterEach(() => schalterLeserSetzen(null));

const echt = (o) => ({ verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: "2026-12-18", kopf: null, quellen: {}, ...o });
const kopie = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-14", kopf: { datum: "2026-12-14" }, quellen: {} });
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 }, { nr: 4, gemessen: false }, { nr: 5, gemessen: false }, { nr: 7, gemessen: false }] };
const bild = (karte, p) => { schalterLeserSetzen(() => karte); return r(h(LageVollAnsicht, { heute: "2026-12-18", ...p })); };
const block = (html) => (html.match(/<div class="v2e-karte" data-v2l-fragen="">[\s\S]*?<\/dl><\/div>/) || [""])[0];
const fragenAus = (html) => [...block(html).matchAll(/<dt>(\d) · ([^<]*)<\/dt><dd data-frage="([a-z]+)" data-zustand="([a-z ]+)">([^<]*)<\/dd>/g)].map((m) => ({ nr: Number(m[1]), frage: m[2], key: m[3], zustand: m[4], antwort: m[5] }));

describe("① clé AN : cinq questions, dans l'ordre du concept", () => {
  it("copie (lue) : 1 → 5, réponses de la Lage ; 4 « nicht gelesen »", () => {
    const f = fragenAus(bild({ [K]: "an" }, { quelle: kopie(), kette: KETTE }));
    expect(f.map((x) => x.nr)).toEqual([1, 2, 3, 4, 5]);
    expect(f.map((x) => x.frage)).toEqual(FRAGEN.map((x) => x.frage));
    expect(f.map((x) => x.frage)).toEqual(["Was müssen wir sicherstellen?", "Was können wir zusammen halten?", "Was kann den Plan noch scheitern lassen?", "Was ändert jede Option?", "Was ist wirklich passiert?"]);
    const n = kopieVerdikte().filter((v) => v.segment && v.segment.von > KOPIE_JETZT).length;   // Prognose : les Einsätze à venir
    expect(f[0].antwort).toBe(`Geplant: 280,5 Std. · ${n} ${n === 1 ? "Einsatz" : "Einsätze"} · Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen`);
    expect(f[1].antwort).toMatch(/^Einsätze: \d+ nicht möglich · \d+ fragil · \d+ bereit$/);
    expect(f[2].antwort).toMatch(/^Baustelle [^·]+ · /);
    expect(f[3]).toMatchObject({ key: "optionen", zustand: "gelesen", antwort: "Wird gerechnet, sobald du unten bei einem Einsatz „Varianten öffnen“ wählst." });   // LAGE KLAR 23.12
    expect(f[4]).toMatchObject({ key: "ergebnis", zustand: "gelesen", antwort: "69 Std. noch zu klären · 211,5 von 280,5 Std. bestätigt · Durchführung nicht gemessen · Nachweis nicht gemessen" });
  });
  it("Lage réelle NON lue, chaîne non mesurée : les cinq « nicht gelesen », aucun chiffre", () => {
    const html = bild({ [K]: "an" }, { quelle: echt(), kette: null });
    const f = fragenAus(html);
    expect(f.map((x) => x.key)).toEqual(["zusichern", "zusammen", "hindernis", "optionen", "ergebnis"]);
    for (const x of f) expect(x).toMatchObject({ zustand: "nicht gelesen", antwort: "nicht gelesen" });
    expect(block(html)).not.toMatch(/\d+ (blockiert|bereit|Einsätze)/);
  });
  it("Lage réelle lue, vide : « 0 Einsätze » (vrai 0) et « Kein Hindernis in diesem Umfang »", () => {
    const f = fragenAus(bild({ [K]: "an" }, { quelle: echt({ quellen: { Wochenplan: "gelesen" } }), kette: null }));
    expect(f[0].antwort).toBe("Geplant: nicht gemessen · 0 Einsätze · Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen");
    expect(f[1].antwort).toBe("Einsätze: 0 nicht möglich · 0 fragil · 0 bereit");
    expect(f[2].antwort).toBe("Kein Hindernis in diesem Umfang");
    expect(f[4].antwort).toBe("nicht gelesen");
  });
  it("règles d'écran : aucun id technique, aucune date ISO, « Std. » jamais « h », aucun code de fichier", () => {
    const b = block(bild({ [K]: "an" }, { quelle: kopie(), kette: KETTE }));
    expect(b).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(b).not.toMatch(/\d h\b/);
    expect(b).not.toMatch(/\.js|modell\/|kern\//);
    for (const v of kopieVerdikte()) expect(b).not.toContain(v.id);
  });
});

describe("② moteur pur", () => {
  it("sans liste ni chaîne : 5 × « nicht gelesen », dans l'ordre", () => {
    const f = lageFuenfFragen();
    expect(f.map((x) => x.nr)).toEqual([1, 2, 3, 4, 5]);
    expect(f.every((x) => x.antwort === "nicht gelesen")).toBe(true);
  });
  it("le premier obstacle suit l'ordre des groupes, « bereit » n'en est pas un", () => {
    const a = { id: "a" }, b = { id: "b" };
    expect(erstesHindernis({ gruppen: [{ key: "blockiert", eintraege: [] }, { key: "fragil", eintraege: [a, b] }, { key: "bereit", eintraege: [b] }] })).toBe(a);
    expect(erstesHindernis({ gruppen: [{ key: "bereit", eintraege: [b] }] })).toBe(null);
    expect(erstesHindernis(null)).toBe(null);
  });
  it("groupe non mesuré : pas montré, jamais 0 (LAGE KLAR 23.12)", () => {
    const f = lageFuenfFragen({ gelesen: true, liste: { gesamt: 1, gruppen: [{ key: "bereit", text: "bereit", eintraege: [{}] }, { key: "fragil", text: "fragil", gemessen: false, eintraege: [] }] } });
    expect(f[1].antwort).toBe("Einsätze: 1 bereit");
  });
});


/** Les variantes AUS de la clé, comparées à la référence = la même carte SANS la clé (même processus, aucun fichier, aucun git). */
const varianten = (ctx) => [
  ["« aus »", () => ({ ...ctx, [K]: "aus" })], ["« AN »", () => ({ ...ctx, [K]: "AN" })], ["« »", () => ({ ...ctx, [K]: "" })],
  ["lecteur qui lève", () => { throw new Error("carte illisible"); }],
  ["clé qui lève", () => new Proxy({ ...ctx }, { get: (t, k) => { if (k === K) throw new Error("clé illisible"); return t[k]; } })],
];
const rendu = (leser, p) => { schalterLeserSetzen(leser); return r(h(LageVollAnsicht, p)); };

describe("③ clé AUS = la référence clé ABSENTE, à l'octet (même processus)", () => {
  it("« aus », « AN », « », lecteur qui lève, clé qui lève = la référence (clé ABSENTE), à l'octet, sur chaque scène", () => {
    const SZENEN = [];
    for (const startModus of ["prognose", "festgestellt", "simulation"]) for (const quelle of [echt(), echt({ quellen: { Wochenplan: "gelesen" } }), kopie()]) for (const kette of [null, KETTE])
      SZENEN.push({ quelle, kette, heute: "2026-12-18", startModus });
    let n = 0;
    for (const ctx of [{}]) for (const p of SZENEN) {
      const ref = rendu(() => ({ ...ctx }), p);
      for (const [name, leser] of varianten(ctx)) { expect(rendu(leser, p), `${name} · ${JSON.stringify(ctx)} · ${p.startModus}`).toBe(ref); n += 1; }
    }
    expect(n).toBe(90);
  });
  it("pur : AUS → fuenfFragenDazu rend null sans rien calculer, pour chaque variante", () => {
    for (const [, leser] of [["absente", () => ({})], ...varianten({})]) {
      schalterLeserSetzen(leser);
      expect(fuenfFragenDazu({ kopf: null, liste: null, glieder: [], gelesen: true, entscheidung: () => { throw new Error("appelé"); } })).toBe(null);
    }
  });
  it("contre-épreuves : clé AN change le rendu ; un octet changé dans la référence rougit", () => {
    const p = { quelle: kopie(), kette: KETTE, heute: "2026-12-18" };
    const ref = rendu(() => ({}), p);
    expect(ref).not.toContain("data-v2l-fragen");
    expect(rendu(() => ({ [K]: "an" }), p)).not.toBe(ref);
    expect(rendu(() => ({ [K]: "aus" }), p)).not.toBe(ref.replace(/>([^<])/, ">#"));
  });
});
