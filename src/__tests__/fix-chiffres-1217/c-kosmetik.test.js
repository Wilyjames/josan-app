// ============================================================
//  FIX-CHIFFRES LOT 11 (REPRISE C8, 17.12.2026) — clé hotfix:chiffres_c_1217. DONNÉES INVENTÉES.
//   ① AUS (absente, « aus », « AN », « ja ») : chaque appelant garde l'écran d'hier ;
//   ② AN : les helpers rendent le chiffre juste, à l'allemande (C3, C4, C6, C7, C8, C9, C11, C12).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { chiffresC1217An, deZahl, deStd, berlinTagAus, heuteBerlin, zeitraumKurz, sollEinheitText, signalGewicht, nieErreichtText } from "../../lib/hotfixChiffresC1217.js";
import { tag, alterText, aeltesterFall } from "../../modules/zwillingRegler/q6/alter.js";

const CLE = "hotfix:chiffres_c_1217";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); });

describe("hotfix:chiffres_c_1217", () => {
  it("① AUS : clé éteinte, l'âge Q6 garde slice(0,10)", () => {
    for (const v of [undefined, "aus", "AN", "ja"]) {
      karte(v === undefined ? {} : { [CLE]: v });
      expect(chiffresC1217An()).toBe(false);
      expect(tag("2026-12-15T23:30:00Z")).toBe("2026-12-15");
    }
  });
  it("② AN : les chiffres à l'allemande", () => {
    karte({ [CLE]: "an" });
    expect(chiffresC1217An()).toBe(true);
    expect(deZahl(1234.56, 1)).toBe("1.234,6");
    expect(deZahl(2.5, 2)).toBe("2,5");
    expect(deZahl(null)).toBe("—");
    expect(deStd(7.833333333333333, 2)).toBe("7,83 Std.");
    expect(sollEinheitText(3, "faelle")).toBe("3 Fälle");
    expect(sollEinheitText(1, "faelle")).toBe("1 Fall");
    expect(sollEinheitText(7.5, "stunden")).toBe("7,5 Std.");
    expect(sollEinheitText(2, "werktage")).toBe(null);
    expect(zeitraumKurz("2026-11-18", "2026-12-16")).toBe("18.11.–16.12.");
    expect(zeitraumKurz("2026-12-28", "2027-01-04")).toBe("28.12.2026–04.01.2027");
    expect(zeitraumKurz("", "2026-12-16")).toBe("");
    expect(signalGewicht(0)).toBe(0);
    expect(signalGewicht(undefined)).toBe(1);
    expect(signalGewicht(3)).toBe(3);
    expect(nieErreichtText(11)).toBe("Soll seit 11 Wochen nie erreicht");
    // C11 : 00:30 à Berlin le 16.12 = 23:30Z le 15.12
    expect(berlinTagAus("2026-12-15T23:30:00Z")).toBe("2026-12-16");
    expect(berlinTagAus("2026-12-15T23:30:00+00:00")).toBe("2026-12-16");
    expect(berlinTagAus("2026-12-15")).toBe("2026-12-15");
    expect(berlinTagAus("kein Datum")).toBe(null);
    expect(tag("2026-12-15T23:30:00Z")).toBe("2026-12-16");
    expect(alterText(aeltesterFall([{ regel: "r", seit: "2026-12-15T23:30:00Z" }], "r"), "2026-12-16")).toBe(alterText("2026-12-16", "2026-12-16"));
    // C7 : 23:30Z le 15.12 = déjà le 16.12 à Berlin, quel que soit le fuseau de l'appareil
    expect(heuteBerlin(new Date("2026-12-15T23:30:00Z"))).toBe("2026-12-16");
  });
});
