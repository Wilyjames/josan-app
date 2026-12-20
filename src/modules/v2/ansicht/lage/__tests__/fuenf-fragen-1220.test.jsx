// ============================================================
//  V2 · LAGE · concept:v2_fuenf_fragen_1220 (C3 ordre n°70, L1, 20.12.2026) — concept 1.1 (l.94-100) : le premier écran
//  aide à répondre à cinq questions, dans cet ordre.
//  ① clé AN : le bloc « Fünf Fragen » rend les 5 questions dans l'ordre du concept, chacune avec une réponse tirée de la Lage
//     ou « nicht gelesen » ; aucune réponse inventée (Lage non lue → 5 × « nicht gelesen ») ;
//  ② le moteur pur lageFuenfFragen : réponses, premier obstacle, « Kein Hindernis » ;
//  ③ clé AUS (absente, « aus », « AN », « ») : l'écran = le V2LageVoll.jsx de la prod 437ee538df, À L'OCTET
//     (3 modes × réelle lue / non lue / copie) ; contre-épreuve : clé AN ≠ base.
//  Données INVENTÉES (copie de référence 17.2 et une chaîne fabriquée).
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
import { lageFuenfFragen, erstesHindernis } from "../fuenfFragen1220.js";
import { FRAGEN } from "../../../versprechen/versprechen.js";

const K = "concept:v2_fuenf_fragen_1220";
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "437ee538df";
const HOST = "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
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
    expect(f[1].antwort).toMatch(/^\d+ blockiert · \d+ fragil · \d+ bereit$/);
    expect(f[2].antwort).toMatch(/^Baustelle [^·]+ · /);
    expect(f[3]).toMatchObject({ key: "optionen", zustand: "nicht gelesen", antwort: "nicht gelesen" });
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
    expect(f[1].antwort).toBe("0 blockiert · 0 fragil · 0 bereit");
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
  it("groupe non mesuré : « nicht gemessen », jamais 0", () => {
    const f = lageFuenfFragen({ gelesen: true, liste: { gesamt: 1, gruppen: [{ key: "fragil", text: "fragil", gemessen: false, eintraege: [] }] } });
    expect(f[1].antwort).toBe("nicht gemessen fragil");
  });
});

describe("③ clé AUS = le V2LageVoll.jsx de la prod 437ee538df, à l'octet", () => {
  it("absente, « aus », « AN », « » × 3 modes × réelle lue / non lue / copie", async () => {
    const tmp = path.join(WURZEL, "src/modules/v2/ansicht/lage/.basis-fuenf-fragen-1220.tmp.jsx");
    fs.writeFileSync(tmp, execFileSync("git", ["show", `${BASIS}:${HOST}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8"));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      const QS = [echt(), echt({ quellen: { Wochenplan: "gelesen" } }), kopie()];
      let n = 0;
      for (const karte of AUS) for (const startModus of ["prognose", "festgestellt", "simulation"]) for (const quelle of QS) for (const kette of [null, KETTE]) {
        schalterLeserSetzen(() => karte);
        const p = { quelle, kette, heute: "2026-12-18", startModus };
        const neu = r(h(LageVollAnsicht, p));
        expect(neu, `${JSON.stringify(karte)} · ${startModus}`).toBe(r(h(alt.LageVollAnsicht, p)));
        expect(neu).not.toContain("data-v2l-fragen");
        n += 1;
      }
      expect(n).toBe(72);
    } finally { fs.rmSync(tmp, { force: true }); }
  });
  it("contre-épreuve : clé AN ≠ base", async () => {
    const tmp = path.join(WURZEL, "src/modules/v2/ansicht/lage/.basis-fuenf-fragen-1220-k.tmp.jsx");
    fs.writeFileSync(tmp, execFileSync("git", ["show", `${BASIS}:${HOST}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8"));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      schalterLeserSetzen(() => ({ [K]: "an" }));
      const p = { quelle: kopie(), kette: KETTE, heute: "2026-12-18" };
      expect(r(h(LageVollAnsicht, p))).not.toBe(r(h(alt.LageVollAnsicht, p)));
    } finally { fs.rmSync(tmp, { force: true }); }
  });
});
