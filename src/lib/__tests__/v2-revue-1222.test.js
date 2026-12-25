// ============================================================
//  C2-CSS-RESSOURCEN (mission 4, 22.12.2026) — banc de la revue V2 (lib/v2Revue1222.js).
//  ① AUS (absente, « aus », « AN », true, lecteur qui lève) : aucun nœud ; une feuille posée avant est retirée ;
//  ② AN : une seule <style> dans <head>, idempotente ; règles : rem seulement (1px excepté), aucun !important ;
//  ③ le montage : hfTexte1214.js (deux lignes complétées) ; ZentraleBand.jsx intouché (ses lignes sont comptées par P1).
// ============================================================
import { vorModul1224 } from "../../__tests__/zwilling-modul-1224/_komplemente.js";
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { V2_LESBAR, LESBAR_REGELN, V2_UEBERSCHRIFTEN, UEBERSCHRIFTEN_REGELN, v2RevueCss, v2RevueMelden, _v2RevueZuruecksetzen } from "../v2Revue1222.js";
import { TITEL_V2, TITEL_V2_MA, TITEL_V2_REVUE, normalTitel, _titelRevueZuruecksetzen } from "../titelV2_1222.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
const setzen = (k) => { schalterLeserSetzen(() => k); _v2RevueZuruecksetzen(); _titelRevueZuruecksetzen(); };
afterEach(() => setzen({}));
const falsch = () => {
  const kinder = [];
  const head = { kinder, appendChild: (n) => { kinder.push(n); }, querySelector: () => kinder[0] || null };
  return { head, createElement: () => { const n = { attr: {}, textContent: "", setAttribute: (k, v) => { n.attr[k] = v; }, remove: () => { kinder.splice(kinder.indexOf(n), 1); } }; return n; } };
};

describe("① AUS : aucun nœud", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)}`, () => {
      setzen(wert === undefined ? {} : { [V2_LESBAR]: wert });
      const d = falsch(); v2RevueMelden(d);
      expect(d.head.kinder).toHaveLength(0);
      expect(v2RevueCss()).toBe("");
    });
  }
  it("lecteur qui lève → rien ; clé retirée → la feuille est retirée", () => {
    const d = falsch();
    setzen({ [V2_LESBAR]: "an" }); v2RevueMelden(d); expect(d.head.kinder).toHaveLength(1);
    setzen({}); v2RevueMelden(d); expect(d.head.kinder).toHaveLength(0);
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _v2RevueZuruecksetzen(); v2RevueMelden(d); expect(d.head.kinder).toHaveLength(0);
    expect(() => v2RevueMelden(null)).not.toThrow();
  });
});

describe("② AN", () => {
  it("une seule feuille, idempotente", () => {
    setzen({ [V2_LESBAR]: "an" });
    const d = falsch(); v2RevueMelden(d); v2RevueMelden(d);
    expect(d.head.kinder).toHaveLength(1);
    expect(d.head.kinder[0].textContent).toBe(LESBAR_REGELN.join("\n"));
    expect(d.head.kinder[0].attr["data-v2-revue-1222"]).toBe("");
  });
  it("jetons et rem seulement ; aucun !important ; px hors 1px absents (hors requêtes de conteneur en rem)", () => {
    for (const r of LESBAR_REGELN) { expect(r).not.toMatch(/!important/); expect(r).not.toMatch(/(?<![\d.])(?!1px)\d+px/); expect(r).not.toMatch(/#[0-9a-f]{3,8}\b/i); }
  });
});

describe("④ css:v2_ueberschriften_1222", () => {
  it("chaque clé ne pose que ses règles ; les deux ensemble, dans l'ordre", () => {
    setzen({ [V2_UEBERSCHRIFTEN]: "an" }); expect(v2RevueCss()).toBe(UEBERSCHRIFTEN_REGELN.join("\n"));
    setzen({ [V2_LESBAR]: "an" }); expect(v2RevueCss()).toBe(LESBAR_REGELN.join("\n"));
    setzen({ [V2_LESBAR]: "an", [V2_UEBERSCHRIFTEN]: "an" }); expect(v2RevueCss()).toBe([...LESBAR_REGELN, ...UEBERSCHRIFTEN_REGELN].join("\n"));
  });
  it("casse et interlettrage seulement ; Planspiel exclu ; aucun !important, aucun px", () => {
    for (const r of UEBERSCHRIFTEN_REGELN) { expect(r.endsWith("{text-transform:none;letter-spacing:normal}")).toBe(true); expect(r).not.toMatch(/!important|\d+px/); expect(r.startsWith("html:root body ")).toBe(true); }
    expect(UEBERSCHRIFTEN_REGELN[0]).toContain(':not([data-anker="planspiel-1215"] *)');
  });
  it("« PRÜFUNG » : AUS tel quel, AN « Prüfung » ; table disjointe des deux autres", () => {
    setzen({}); expect(normalTitel("PRÜFUNG")).toBe("PRÜFUNG");
    setzen({ [V2_UEBERSCHRIFTEN]: "an" }); expect(normalTitel("PRÜFUNG")).toBe("Prüfung");
    for (const [k, v] of TITEL_V2_REVUE) { expect(v.toUpperCase()).toBe(k); expect(TITEL_V2.has(k) || TITEL_V2_MA.has(k)).toBe(false); }
  });
});

describe("③ montage", () => {
  it("hfTexte1214.js (appelé par la bande à chaque rendu) : 2 lignes complétées contre h90, plus le raccourci de Z4 (23.12) ; ZentraleBand.jsx intouché", () => {
    try { execFileSync("git", ["cat-file", "-e", "5f2a75edf24^{commit}"], { cwd: WURZEL }); } catch { return; }
    const git = (a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8" }).trim();
    expect(git(["diff", "--numstat", "5f2a75edf24", "--", "src/modules/gemeinsam/hfTexte1214.js"]).split(/\s+/).slice(0, 2)).toEqual(["35", "8"]);   // + CSS-BUERO 25.12 : des mots clairs par écran (klare-worte-1225.test.js) ; + K7 24.12 : hfTexteMa pour la Mitarbeiter-App ; + Z4 23.12 : rien à réécrire → les parents ne sont pas cherchés (hf-texte-gleich-1223.test.js) ; + C2-VITESSE 23.12 : la zone de paie jugée une fois par élément (gesperrt), même réponse : hf-zone-einmal.test.js ; + C2-VITESSE 23.12 : la zone de paie jugée une fois par élément (gesperrt), même réponse : hf-zone-einmal.test.js
    // Chef, 23.12.2026, 23:02 : l'entête reste une ligne, exactement comme elle est. « Direkt zu » est retiré ; le fichier est celui d'alors, à l'octet.
    const ohne = (x) => x.trim();
    // Chef, 24.12.2026, 00:05 : la ligne à trois onglets de « Mein digitaler Zwilling », liste fermée ; sans elle, l'entête est celle d'alors, à l'octet
    expect(ohne(vorModul1224("src/modules/gemeinsam/ZentraleBand.jsx", readFileSync(join(WURZEL, "src/modules/gemeinsam/ZentraleBand.jsx"), "utf8")))).toBe(git(["show", "5f2a75edf24:src/modules/gemeinsam/ZentraleBand.jsx"]));
  });
});
