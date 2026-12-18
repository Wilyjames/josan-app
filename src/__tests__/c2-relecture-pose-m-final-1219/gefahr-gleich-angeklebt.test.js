// C2-RELECTURE-POSE-M-FINAL (F51, 19.12.2026) — HOTFIX iOS 1118ecc255, InnenAnsicht.jsx ZUSTAND_TON « gefahr ».
// L'ancienne expression (lookbehind « teilweise ») et la réécriture (on efface « teilweise gestoppt » puis on teste)
// NE donnent PAS le même verdict quand un mot « gefahr » finissant par « t » est collé à « teilweise gestoppt » :
// l'effacement mange aussi son « t » final (fehlt, gesperrt, defekt, storniert, gestoppt). Fuzz : 2 236 écarts sur 300 000,
// tous de cette forme. Gravité : mineure (texte collé, non rencontré en allemand courant) ; ne bloque pas la prod.
// Banc it.fails : il passe tant que l'écart existe ; il devient rouge le jour où la réécriture est exactement égale.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const LB = "(?<" + "!";
const ALT = new RegExp(`${LB}teilweise )gestoppt|nicht möglich|nicht verfügbar|abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler`, "i");
const zeile = fs.readFileSync(path.resolve(process.cwd(), "src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx"), "utf8").split("\n").find((z) => z.includes('"gefahr"]'));
const NEU = new Function(`return ${zeile.slice(zeile.indexOf("{ test:"), zeile.indexOf(', "gefahr"]'))};`)();

describe("F51 · InnenAnsicht « gefahr » : réécriture sans lookbehind = ancienne expression", () => {
  it.fails("même verdict sur les mots « …t » collés à « teilweise gestoppt »", () => {
    const S = ["fehlteilweise gestoppt", "gesperrteilweise gestoppt", "defekteilweise gestoppt", "stornierteilweise gestoppt", "gestoppteilweise gestoppt"];
    expect(S.map((s) => [s, NEU.test(s)])).toEqual(S.map((s) => [s, ALT.test(s)]));
  });
});
