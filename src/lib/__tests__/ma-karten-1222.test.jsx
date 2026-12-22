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
import { PARCOURS_KOMPLEMENTE } from "../../__tests__/c2-parcours-1222/_komplemente.js";
import { HAND_APP } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";
import { LESEJOURNAL_APP } from "../../__tests__/c2-konzept-rechte-1222/_komplementeLesejournal.js";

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
    // … et C2-KONZEPT-RECHTE P2 (concept:v2_lesejournal_1222) quatre, par ses compléments nommés : sans eux, la ligne est celle de h88 (emoji compris)
    const roh = git(["diff", "-U0", "dbfa2a166c2", "--", "src/legacy/App.jsx"]).split("\n"), h88 = new Set(roh.filter((z) => z.startsWith("-") && !z.startsWith("---")).map((z) => z.slice(1)));
    // 22.12 (réunion de h94) : + les compléments nommés de « Übernehmen » (HAND_APP) et des Wege (PARCOURS_KOMPLEMENTE), mot pour mot
    const BEKANNT = [...LESEJOURNAL_APP.map((k) => [k, ""]), [HAND_APP.imp, ""], [`${HAND_APP.auf}<MeinZwilling/>${HAND_APP.zu}`, "<MeinZwilling/>"], ...PARCOURS_KOMPLEMENTE["src/legacy/App.jsx"]];
    const journal = (z) => { const o = BEKANNT.reduce((t, [neu, alt]) => t.replace(neu, () => alt), z.slice(1)); return o !== z.slice(1) && h88.has(o); };
    const app = roh.filter((z) => z.startsWith("+") && !z.startsWith("+++") && !journal(z));
    expect(app.every((z) => /reiterEmoji/.test(z)) && app.length <= 6).toBe(true);
    const num = git(["diff", "--numstat", "dbfa2a166c2", "--", "src/modules/ma-design/MaKopfTor.jsx"]).trim();
    expect(num).not.toBe("");
    const [plus, moins] = num.split(/\s+/).map(Number);
    expect([plus, moins]).toEqual([4, 4]);   // 2 lignes de P7b, 2 de P8 (css:v2_titel_normal_ma_1222)
    const neu = git(["diff", "-U0", "dbfa2a166c2", "--", "src/modules/ma-design/MaKopfTor.jsx"]).split("\n").filter((z) => z.startsWith("+") && !z.startsWith("+++"));
    expect(neu.every((z) => /maKartenStil|titelMaCss/.test(z))).toBe(true);
  });
});
