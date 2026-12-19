// C2-RELECTURE-POSE-M-FINAL (F51, 19.12.2026) — HOTFIX iOS 1118ecc255, InnenAnsicht.jsx ZUSTAND_TON « gefahr ».
// L'ancienne expression (lookbehind « teilweise ») et la réécriture (on efface « teilweise gestoppt » puis on teste)
// NE donnent PAS le même verdict quand un mot « gefahr » finissant par « t » est collé à « teilweise gestoppt » :
// l'effacement mange aussi son « t » final (fehlt, gesperrt, defekt, storniert, gestoppt). Fuzz : 2 236 écarts sur 300 000,
// tous de cette forme. Gravité : mineure (texte collé, non rencontré en allemand courant) ; ne bloque pas la prod.
// C2-PATCH-BLOQUANT-M (I43) : réécriture exactement égale (boucle sur « gestoppt », les 10 caractères d'avant comparés à
// « teilweise » sous /i) ; banc passé en it, plus un fuzz de 60 000 chaînes (0 écart ; 300 000 hors banc : 0 écart).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const LB = "(?<" + "!";
const ALT = new RegExp(`${LB}teilweise )gestoppt|nicht möglich|nicht verfügbar|abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler`, "i");
const zeile = fs.readFileSync(path.resolve(process.cwd(), "src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx"), "utf8").split("\n").find((z) => z.includes('"gefahr"]'));
const NEU = new Function(`return ${zeile.slice(zeile.indexOf("{ test:"), zeile.indexOf(', "gefahr"]'))};`)();

describe("F51 · InnenAnsicht « gefahr » : réécriture sans lookbehind = ancienne expression", () => {
  it("même verdict sur les mots « …t » collés à « teilweise gestoppt »", () => {
    const S = ["fehlteilweise gestoppt", "gesperrteilweise gestoppt", "defekteilweise gestoppt", "stornierteilweise gestoppt", "gestoppteilweise gestoppt"];
    expect(S.map((s) => [s, NEU.test(s)])).toEqual(S.map((s) => [s, ALT.test(s)]));
  });
  it("fuzz : 60 000 chaînes autour de « teilweise » / « gestoppt » / casse / Unicode, 0 écart", () => {
    const T = ["teilweise ", "Teilweise ", "TEILWEISE ", "teilweise", "eilweise ", "gestoppt", "GESTOPPT", "gestopp", "fehlt", "fehl", "gesperrt", "defekt", "nicht möglich", " ", "t", "x", "ü", "İ", "K", "ſ", "\u0000", "teilweise gestoppt", "e"];
    let seed = 4711; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
    const ecarts = [];
    for (let i = 0; i < 60000; i++) { let s = ""; const k = 1 + rnd(6); for (let j = 0; j < k; j++) s += T[rnd(T.length)]; if (NEU.test(s) !== ALT.test(s)) ecarts.push(s); }
    for (const v of [null, undefined, 0, ""]) if (NEU.test(v) !== ALT.test(v)) ecarts.push(String(v));
    expect(ecarts).toEqual([]);
  });
});
