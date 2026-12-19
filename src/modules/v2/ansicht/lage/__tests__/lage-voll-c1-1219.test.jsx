// ============================================================
//  V2 · LAGE COMPLÈTE · fix:lage_voll_c1_1219 (19.12.2026, V2-SELBST, ordre COORD (6)) — deux changements C1 faits HORS clé
//  sur V2LageVoll.jsx sont mis sous clé : l.84 (0f091c6ddc C LANGUE : « Schichten prüfen » → „Schichten prüfen“) et l.89
//  (a131179421 NULL-STATT-0 : total « nicht gelesen » quand la Lage n'est pas lue, attribut data-v2l-gesamt).
//  ① AUS (absente, « aus », « AN », « ») : le texte et le total d'avant, aucun data-v2l-gesamt ;
//  ② AN : „Schichten prüfen“, total « nicht gelesen » si non lue, le vrai 0 si lue ;
//  ③ AUS = le V2LageVoll.jsx d'AVANT ces deux commits (d5ad28b54b), à l'octet, pour chaque mode, Lage réelle LUE et copie —
//     même preuve que liste-karte-1219, sans rien reporter dans la base. Limite dite : Lage réelle NON lue, les autres hunks
//     de a131179421 (compteurs, Zeitleiste, texte vide, garde de plantage) restent hors clé (non demandés : « nicht gelesen »
//     au lieu de 0, et pas de plantage) ;
//  ④ aucune ligne ajoutée à l'hôte (156 lignes).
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

const K = "fix:lage_voll_c1_1219";
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
const WURZEL = path.resolve(__dirname, "../../../../../..");
const HOST = "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
afterEach(() => schalterLeserSetzen(null));
const echt = (o) => ({ verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: "Fr 18.12.2026", kopf: null, quellen: {}, ...o });
const bild = (karte, q, extra = {}) => { schalterLeserSetzen(() => karte); return r(h(LageVollAnsicht, { quelle: q, kette: null, ...extra })); };
const total = (html) => (html.match(/<span class="v2e-leise"(?: data-v2l-gesamt="")?>([^<]*)</) || [])[1];

describe("① clé AUS : l'écran d'avant", () => {
  for (const karte of AUS) it(JSON.stringify(karte), () => {
    const html = bild(karte, echt());
    expect(html).toContain("Stornos stehen in « Schichten prüfen »");
    expect(html).not.toContain("„Schichten prüfen“");
    expect(html).not.toContain("data-v2l-gesamt");
    expect(total(html)).toBe("0 · Prognose");
  });
});

describe("② clé AN : les deux changements C1", () => {
  it("non lue : „Schichten prüfen“, total « nicht gelesen » ; lue : le vrai 0", () => {
    const html = bild({ [K]: "an" }, echt());
    expect(html).toContain("Stornos stehen in „Schichten prüfen“");
    expect(html).not.toMatch(/[«»]/);
    expect(html).toContain('data-v2l-gesamt="">nicht gelesen · Prognose<');
    expect(bild({ [K]: "an" }, echt({ quellen: { Wochenplan: "gelesen" } }))).toContain('data-v2l-gesamt="">0 · Prognose<');
  });
});

describe("③ clé AUS = le V2LageVoll.jsx d'avant (d5ad28b54b), à l'octet", () => {
  it("absente, « aus », « AN », « » × trois modes × réelle lue, copie", async () => {
    const tmp = path.join(WURZEL, "src/modules/v2/ansicht/lage/.basis-lage-voll-c1-1219.tmp.jsx");
    fs.writeFileSync(tmp, execFileSync("git", ["show", `d5ad28b54b:${HOST}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8"));
    try {
      const alt = await import(/* @vite-ignore */ tmp);
      const KETTE = { glieder: [1, 2, 3, 4, 5, 7].map((nr) => ({ nr, gemessen: false })) };
      const QS = [echt({ quellen: { Wochenplan: "gelesen" } }), { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-18", kopf: { datum: "2026-12-17" }, quellen: {} }];
      let n = 0;
      for (const karte of AUS) for (const startModus of ["prognose", "festgestellt", "simulation"]) for (const q of QS) {
        schalterLeserSetzen(() => karte);
        const p = { quelle: q, kette: KETTE, heute: "2026-12-18", startModus };
        expect(r(h(LageVollAnsicht, p)), `${JSON.stringify(karte)} · ${startModus}`).toBe(r(h(alt.LageVollAnsicht, p)));
        n += 1;
      }
      expect(n).toBe(24);
    } finally { fs.rmSync(tmp, { force: true }); }
  });
  it("contre-épreuve : clé AN ≠ l'écran d'avant", async () => {
    const html = bild({ [K]: "an" }, echt());
    expect(html).toContain("„Schichten prüfen“");
  });
});

describe("④ l'hôte", () => {
  it("V2LageVoll.jsx : 156 lignes, la clé lue sur les deux lignes seulement", () => {
    const src = fs.readFileSync(path.join(WURZEL, HOST), "utf8");
    expect(src.split("\n").length - 1).toBe(156);
    expect(src.split("\n").filter((z) => z.includes(`schalterAn("${K}")`)).length).toBe(2);
  });
});
