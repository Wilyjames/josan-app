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
//  FUSION prod → essai (SELBST 19.12, COORD2 11:01Z « aucun correctif ne régresse ») : la prod (R2, QUELLEN NULL-STATT-0) rend
//  la ligne du total (l.89) SANS clé : data-v2l-gesamt et « nicht gelesen » quand la Lage n'est pas lue, partout. La clé ne
//  porte plus que l.84 (« » → „ “). ① et ③ le NOMMENT : sous AUS, le total suit la prod ; ③ compare à d5ad28b54b après avoir
//  ôté le seul attribut data-v2l-gesamt="" (Lage lue : même texte). ④ : la clé lue sur UNE ligne.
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
    expect(html).toContain('data-v2l-gesamt="">nicht gelesen · Prognose<');   // fusion prod : la ligne du total suit la prod (hors clé)
    expect(total(html)).toBe("nicht gelesen · Prognose");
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
        expect(r(h(LageVollAnsicht, p)).replace(' data-v2l-gesamt=""', ""), `${JSON.stringify(karte)} · ${startModus}`).toBe(r(h(alt.LageVollAnsicht, p)));   // fusion prod : seul l'attribut de la ligne du total (hors clé) diffère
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
  it("V2LageVoll.jsx : 157 lignes, la clé lue sur la seule ligne 84 (la ligne du total est passée hors clé avec la prod)", () => {
    const src = fs.readFileSync(path.join(WURZEL, HOST), "utf8");
    expect(src.split("\n").length - 1).toBe(157);   // C3 n°70 (COORD3 02:41Z) : 156 → 157 par 4a7d93629a (K-SELBST-LESEN, « const selbst = useSelbstStand(stand, leser) », exprès, sous fix:v2_selbst_lesen_1219, fiche fix-v2-selbst-lesen-1219.md) ; compte exact
    expect(src.split("\n").filter((z) => z.includes(`schalterAn("${K}")`)).length).toBe(1);
  });
});
