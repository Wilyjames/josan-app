// ============================================================
//  FIX-CHIFFRES C5 (REPRISE B, 18.12.2026) — clé hotfix:chiffres_c5_1217. DONNÉES INVENTÉES (monde de Musterstadt).
//   ① AUS (absente, « aus », « AN », « ja ») : la formule du Erlös de la Machbarkeit reste celle d'hier, à l'octet ;
//   ② AN : « 5 × 2 × 7,83 Std. × 40,00 € » — 2 décimales au plus, virgule, « Std. » ; jamais « h » ;
//   ③ le montant, les heures et le reste du résultat ne changent pas (seul le texte de la formule) ;
//   ④ formelStunden : helper pur, jamais d'exception.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { chiffresC5An, formelStunden, CHIFFRES_C5_1217_SCHALTER } from "../../lib/hotfixChiffresC51217.js";
import { machbarkeit } from "../../lib/zwilling/machbarkeit.js";
import { welt } from "../../lib/zwilling/__tests__/_musterstadt-welt.js";

const CLE = "hotfix:chiffres_c5_1217";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); });
const erloes = (r) => r.wirtschaft.spalten.pendeln.zeilen.find((z) => z.feld === "erloes").posten;
const ohneFormel = (r) => JSON.stringify(r, (k, v) => (k === "formel" && typeof v === "string" && v.includes(" × ") && /\d+: /.test(v) ? "·" : v));

describe("hotfix:chiffres_c5_1217", () => {
  it("la clé porte le bon nom", () => { expect(CHIFFRES_C5_1217_SCHALTER).toBe(CLE); });

  it("① AUS : la formule d'hier, à l'octet (absente, aus, AN, ja)", () => {
    karte({});
    const hier = erloes(machbarkeit(welt())).formel;
    expect(hier).toMatch(/\d+: \d+ × \d+ × [\d,]+ h × /);
    for (const v of [undefined, "aus", "AN", "ja"]) {
      karte(v === undefined ? {} : { [CLE]: v });
      expect(chiffresC5An()).toBe(false);
      expect(erloes(machbarkeit(welt())).formel).toBe(hier);
    }
  });

  it("② AN : 2 décimales au plus, virgule, « Std. », jamais « h »", () => {
    karte({ [CLE]: "an" });
    expect(chiffresC5An()).toBe(true);
    const f = erloes(machbarkeit(welt())).formel;
    expect(f).not.toMatch(/ h /);
    for (const t of f.split(" + ")) expect(t).toMatch(/^\d+: \d+ × \d+ × \d+(,\d{1,2})? Std\. × [\d.]+,\d{2} €$/);
  });

  it("③ seul le texte change : montant, heures et tout le reste identiques", () => {
    karte({});
    const aus = machbarkeit(welt());
    karte({ [CLE]: "an" });
    const an = machbarkeit(welt());
    expect(erloes(an).wert).toBe(erloes(aus).wert);
    expect(erloes(an).stunden).toBe(erloes(aus).stunden);
    expect(ohneFormel(an)).toBe(ohneFormel(aus));
  });

  it("④ formelStunden : AUS « 7,833333333333333 h », AN « 7,83 Std. », « 8 Std. »", () => {
    karte({});
    expect(formelStunden(47 / 6)).toBe("7,833333333333333 h");
    expect(formelStunden(8)).toBe("8 h");
    karte({ [CLE]: "an" });
    expect(formelStunden(47 / 6)).toBe("7,83 Std.");
    expect(formelStunden(8)).toBe("8 Std.");
    expect(formelStunden(7.5)).toBe("7,5 Std.");
    expect(formelStunden(1234.567)).toBe("1.234,57 Std.");
  });
});
