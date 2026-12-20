// ============================================================
//  hf-ios (14.12.2026, prod 4bc171abc4) — src/lib/hotfixTexte1214.js:35 `ZAHL_H` portait un lookbehind « (?<!…) » :
//  SyntaxError au parse sur Safari/iOS < 16.4, le morceau entier tombait (TagesberichteTeam, netzLinien, netzCockpit, hfTexte1214).
//  Réécrit sans lookbehind : le caractère d'avant est CAPTURÉ (^|[^\p{L}\p{N}_.,:]) et rendu dans le remplacement.
//  Preuve : stdEinheit d'hier (regex d'hier, recopiée ICI seulement — un banc n'est pas livré) et celle d'aujourd'hui rendent
//  la même chaîne, au caractère près, sur ① les phrases des bancs hf-texte, ② les nombres collés par un seul séparateur
//  (le /g ne doit en perdre aucun), ③ 40 000 chaînes tirées d'un alphabet piège (graine fixe), chacune avec et sans `vorher`.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { stdEinheit } from "../../lib/hotfixTexte1214.js";

// ---- la fonction d'HIER, mot pour mot (src/lib/hotfixTexte1214.js @ 4bc171abc4, l.35-57), regex à lookbehind comprise ----
const ZAHL_H_ALT = new RegExp("(?<![\\p{L}\\p{N}_.,:])(\\d(?:[\\d.,:]*\\d)?)([ \\u00a0\\u202f]?)h(?![\\p{L}\\p{N}_-])(\\.(?!\\d))?", "gu");
const KOPF_H = /^([ \u00a0\u202f]?)h(?![\p{L}\p{N}_-])(\.(?!\d))?/u;
const UHR_NULL = /^0\d:\d{2}$/;
const UHR_WORT = /(?:^|[^\p{L}])(?:um|ab|bis|gegen|Treff(?:punkt)?|Beginn|Start|Ende|Schichtbeginn|Uhrzeit|Abfahrt|Ankunft)\s*:?\s*$/iu;
const istUhrzeit = (zahl, davor) => /^\d{1,2}:\d{2}$/.test(zahl) && (UHR_NULL.test(zahl) || UHR_WORT.test(davor));
const STD_PUNKT = /\bStd\.\.(?!\.)/g;
function stdEinheitAlt(text, vorher = "") {
  if (typeof text !== "string" || (!text.includes("h") && !text.includes("."))) return text;
  let t = text.replace(STD_PUNKT, "Std.").replace(ZAHL_H_ALT, (m, z, sp, _p, off, ganz) => (istUhrzeit(z, String(vorher || "") + ganz.slice(0, off)) ? m : `${z}${sp || " "}Std.`));
  const vz = typeof vorher === "string" ? /(\d(?:[\d.,:]*\d)?)[ \u00a0\u202f]?$/.exec(vorher) : null;
  if (vz && !istUhrzeit(vz[1], vorher.slice(0, vz.index)) && /(?:^|[^\p{L}\p{N}_])[\d.,:\u2212-]*\d[ \u00a0\u202f]?$/u.test(vorher)) {
    t = t.replace(KOPF_H, (_, sp) => `${/[ \u00a0\u202f]$/.test(vorher) ? "" : sp || " "}Std.`);
  }
  if (typeof vorher === "string" && /\bStd\.$/.test(vorher)) t = t.replace(/^\.(?!\.)/, "");
  return t;
}

const VORHER = ["", "um ", "ab", "Treffpunkt ", "Beginn: ", "7", "7,5 ", "Std.", "x", "−3", "12:00 "];

describe("hf-ios · ZAHL_H sans lookbehind, sortie identique au caractère", () => {
  it("le module ne contient plus de lookbehind", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/lib/hotfixTexte1214.js"), "utf8");
    expect(src).not.toMatch(/\(\?<[!=]/);
  });
  it("① les phrases des bancs hf-texte (littéraux contenant un chiffre et « h »)", () => {
    const dir = path.resolve(process.cwd(), "src/__tests__/hf-texte-1214");
    const saetze = new Set();
    for (const f of fs.readdirSync(dir)) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      for (const m of s.matchAll(/"((?:[^"\\\n]|\\.){1,200})"|'((?:[^'\\\n]|\\.){1,200})'|`([^`$\n]{1,200})`/g)) {
        const x = m[1] ?? m[2] ?? m[3];
        if (/\d/.test(x) && /h|\./.test(x)) saetze.add(x);
      }
    }
    expect(saetze.size).toBeGreaterThan(20);
    for (const s of saetze) for (const v of VORHER) expect(stdEinheit(s, v), JSON.stringify([s, v])).toBe(stdEinheitAlt(s, v));
  });
  it("② /g : deux nombres collés par un seul séparateur sont traités tous les deux", () => {
    const faelle = ["2h 3h", "2h/3h", "2h,3h", "7,5h;8h", "1 h·2 h", "4h)5h", "6h–7h", "8 h 9 h 10 h", "11h\u00a012h", "3h-4h", "1h2h", "2h.3h", "2h:3h", "(5h)(6h)"];
    for (const s of faelle) for (const v of VORHER) expect(stdEinheit(s, v), JSON.stringify([s, v])).toBe(stdEinheitAlt(s, v));
    expect(stdEinheit("2h 3h")).toBe("2 Std. 3 Std.");
    expect(stdEinheit("2h/3h")).toBe("2 Std./3 Std.");
    expect(stdEinheit("7,5h;8h")).toBe("7,5 Std.;8 Std.");
    expect(stdEinheit("8 h 9 h 10 h")).toBe("8 Std. 9 Std. 10 Std.");
  });
  it("③ 40 000 chaînes d'un alphabet piège (graine fixe), avec et sans `vorher`", () => {
    const ALPHA = ["0", "1", "7", "9", " ", "\u00a0", "\u202f", ".", ",", ":", "h", "h", "h", "H", "-", "_", "/", "a", "Ä", "S", "td", "Std.", "(", ")", "\u2212", "²", "um ", "ab "];
    let x = 1214;
    const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
    let n = 0;
    for (let i = 0; i < 40000; i++) {
      const len = 1 + Math.floor(rnd() * 14);
      let s = "";
      for (let j = 0; j < len; j++) s += ALPHA[Math.floor(rnd() * ALPHA.length)];
      const v = VORHER[Math.floor(rnd() * VORHER.length)];
      const a = stdEinheitAlt(s, v), b = stdEinheit(s, v);
      if (a !== b) expect(b, JSON.stringify([s, v])).toBe(a);
      if (a !== s) n++;
    }
    expect(n).toBeGreaterThan(1000);   // le corpus touche vraiment la règle
  });
});
