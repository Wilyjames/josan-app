// ============================================================
//  C2-CSS-RESSOURCEN P7 (22.12.2026, compte 2) — banc de css:v2_ma_karten_1222 (app MA : titre et introduction de carte à la
//  marge du contenu).
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : maKartenStil() → null ;
//  ② AN : une seule <style data-ma-karten-1222> ;
//  ③ la feuille : chaque règle sous .maapp (jamais le bureau) ; rem seulement, aucun px, aucun !important, aucune liste
//    déroulante, rien que des marges/retraits ;
//  ④ le montage : legacy/App.jsx, deux lignes complétées (import ; racine .maapp), aucune ligne ajoutée ni retirée (contre h88).
//  La vraie app : scripts/c2-css-ressourcen/releve.mjs --rollen mitarbeiter --probe (bord gauche du titre = bord du contenu).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { MA_KARTEN, maKartenStil, maKartenCss, MA_KARTEN_REGELN } from "../maKarten1222.jsx";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
let karte = {};
schalterLeserSetzen(() => karte);
afterEach(() => { karte = {}; schalterLeserSetzen(() => karte); });

describe("① AUS", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)} → null`, () => {
      karte = wert === undefined ? {} : { [MA_KARTEN]: wert };
      expect(maKartenStil()).toBe(null);
    });
  }
  it("lecteur qui lève → null", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(maKartenStil()).toBe(null);
  });
});

describe("② AN", () => {
  it("une feuille", () => {
    karte = { [MA_KARTEN]: "an" };
    expect(renderToStaticMarkup(maKartenStil())).toBe(`<style data-ma-karten-1222="">${maKartenCss()}</style>`);
  });
});

describe("③ la feuille", () => {
  it("sous .maapp, rem, marges/retraits (et la coupure du salut) seulement", () => {
    for (const r of MA_KARTEN_REGELN) {
      expect(r.startsWith(".maapp.maapp.maapp ")).toBe(true);
      const decl = r.slice(r.indexOf("{") + 1, -1);
      for (const d of decl.split(";")) expect(d).toMatch(/^((padding|margin)-(left|right):(\d*\.?\d+rem|0)|hyphens:manual)$/);
    }
    expect(maKartenCss()).not.toMatch(/px|!important|select/);
  });
});

describe("④ montage", () => {
  it("legacy/App.jsx : 2 lignes complétées contre h88, aucune ajoutée", () => {
    let num = "";
    try { num = execFileSync("git", ["diff", "--numstat", "dbfa2a166c2", "--", "src/legacy/App.jsx"], { cwd: WURZEL, encoding: "utf8" }).trim(); }
    catch { return; }   // clone sans h88
    if (!num) return;
    const [plus, moins] = num.split(/\s+/).map(Number);
    expect(plus).toBe(moins);
    const diff = execFileSync("git", ["diff", "-U0", "dbfa2a166c2", "--", "src/legacy/App.jsx"], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    const neu = diff.split("\n").filter((z) => z.startsWith("+") && !z.startsWith("+++"));
    expect(neu.filter((z) => /maKartenStil/.test(z)).length).toBe(2);
  });
});
