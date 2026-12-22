// ============================================================
//  C2-CSS-RESSOURCEN P7 (22.12.2026, compte 2) — banc de css:v2_ma_karten_1222 (app MA : titre et introduction de carte à la
//  marge du contenu).
//  ① AUS (absente, « aus », « AN », true, vide, lecteur qui lève) : maKartenStil() → null ;
//  ② AN : une seule <style data-ma-karten-1222> ;
//  ③ la feuille : chaque règle sous .maapp (jamais le bureau) ; rem seulement, aucun px, aucun !important, aucune liste
//    déroulante, rien que des marges/retraits ;
//  ④ le montage : MaKopfTor.jsx (en-tête MA, sur chaque onglet), deux lignes complétées (import ; fragment rendu), aucune ligne
//    ajoutée ni retirée (contre h88) ; legacy/App.jsx intouché (épinglé par une dizaine de gardes).
//  La vraie app : scripts/c2-css-ressourcen/releve.mjs --rollen mitarbeiter --probe (bord gauche du titre = bord du contenu).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { MA_KARTEN, maKartenStil, maKartenCss, MA_KARTEN_REGELN } from "../maKarten1222.jsx";
import { zeileOhneAu82 } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // hotfix h93c (22.12, AU-8.2) : la 2e liste fermée, six compléments d'App.jsx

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
  it("legacy/App.jsx : seulement les 6 lignes sans emoji ; MaKopfTor.jsx (en-tête MA) : 4 lignes complétées contre h88, aucune ajoutée", () => {
    const git = (args) => execFileSync("git", args, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
    try { git(["cat-file", "-e", "dbfa2a166c2^{commit}"]); } catch { return; }   // clone sans h88
    // C2-CSS-RESSOURCEN P6c (css:v2_reiter_ohne_emoji_1222) a complété 6 lignes d'App.jsx : aucune autre
    // hotfix h93c (22.12, AU-8.2) : six autres lignes d'App.jsx sont complétées par la liste fermée AU82_HOTE. Une ligne « + » qui, ses
    // compléments AU-8.2 retirés mot pour mot, redevient une ligne « - » du même diff n'a rien d'autre de changé : elle n'est pas comptée.
    const appDiff = git(["diff", "-U0", "dbfa2a166c2", "--", "src/legacy/App.jsx"]).split("\n");
    const appMinus = appDiff.filter((z) => z.startsWith("-") && !z.startsWith("---")).map((z) => z.slice(1));
    const app = appDiff.filter((z) => z.startsWith("+") && !z.startsWith("+++")).filter((z) => { const v = zeileOhneAu82(z.slice(1), "src/legacy/App.jsx"); return !(v !== z.slice(1) && appMinus.includes(v)); });
    expect(app.every((z) => /reiterEmoji/.test(z)) && app.length <= 6).toBe(true);
    const num = git(["diff", "--numstat", "dbfa2a166c2", "--", "src/modules/ma-design/MaKopfTor.jsx"]).trim();
    expect(num).not.toBe("");
    const [plus, moins] = num.split(/\s+/).map(Number);
    expect([plus, moins]).toEqual([4, 4]);   // 2 lignes de P7b, 2 de P8 (css:v2_titel_normal_ma_1222)
    const neu = git(["diff", "-U0", "dbfa2a166c2", "--", "src/modules/ma-design/MaKopfTor.jsx"]).split("\n").filter((z) => z.startsWith("+") && !z.startsWith("+++"));
    expect(neu.every((z) => /maKartenStil|titelMaCss/.test(z))).toBe(true);
  });
});
