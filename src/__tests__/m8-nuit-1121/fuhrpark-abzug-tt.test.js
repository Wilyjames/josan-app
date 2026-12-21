// ============================================================
//  NUIT 21.11 · n°238 suite (M6 ez3p, M3 tqls) — le suffixe de glockeHinweis passe par tt(),
//  comme tout texte d'écran du Lohn, AVANT tout allumage de lohn:fuhrpark_abzug_glocke_1121.
//  Texte accepté par M3 : inchangé, mot pour mot. tt() rend l'allemand tel quel : sous AN la
//  phrase affichée est identique ; sous AUS, rien (l'app d'hier).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { glockeHinweis } from "../../modules/lohn/abzugGlocke.js";

const K = "lohn:fuhrpark_abzug_glocke_1121";
const TEXT = "Benachrichtigung nicht zugestellt — bitte selbst Bescheid geben";
const SRC = readFileSync("src/modules/lohn/abzugGlocke.js", "utf8");
const karte = (v) => _readFromFuerBank(v === undefined ? {} : { [K]: v });
beforeEach(() => karte(undefined));

describe("n°238-tt : glockeHinweis passe par tt()", () => {
  it("abzugGlocke.js importe tt de i18n.js", () => {
    expect(SRC).toMatch(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js";/);
  });
  it("le texte accepté est enveloppé dans tt(), mot pour mot, et n'apparaît plus nu", () => {
    expect(SRC).toContain(`tt("${TEXT}")`);
    expect(SRC.split(TEXT).length - 1).toBe(1);
  });
  it("clé AN + cloche perdue : la phrase affichée est celle acceptée par M3", () => {
    karte("an");
    expect(glockeHinweis({ glocke: "verloren" })).toBe(` · ${TEXT}`);
    expect(glockeHinweis({ glocke: "gesendet" })).toBe("");
  });
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`témoin : clé = ${JSON.stringify(v)} → aucun suffixe`, () => {
      karte(v);
      expect(glockeHinweis({ glocke: "verloren" })).toBe("");
    });
  }
});
