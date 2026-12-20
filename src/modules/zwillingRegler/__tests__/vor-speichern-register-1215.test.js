// ============================================================
//  AUTO-LN (15.12.2026) — #202, register.js l.34 « plan_wirkung_vor_speichern » (GO DOK, base 1134baef47).
//  Sous la clé EXISTANTE concept:impakt_vor_speichern_1214 (vorSpeichern/WirkungVorab.jsx, monté App.jsx:10948) :
//   ① AUS (absente, « aus », « AN ») : codiert faux, la phrase d'hier au caractère près ;
//   ② AN : codiert vrai, la même clé que WirkungVorab, fichier et montage réels, la phrase honnête (un seul geste) ;
//   ③ AN : Leitfäden reste codiert:false, le Speicher ne bouge pas ;
//   ④ register.js ne charge aucun .jsx (scripts node), aucune ligne ajoutée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";

const CLE = "concept:impakt_vor_speichern_1214";
const HIER = "Wirkung jeder Änderung vor dem Speichern (der Wochenplan speichert Zelle für Zelle, ohne Vorschau unter diesem Schalter)";
const NEU = "Wirkung vor dem Speichern beim Hinzufügen einer Person (+ Mitarbeiter); andere Änderungen zeigen ihre Wirkung erst nach dem Speichern";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return import("../verhalten/register.js");
}
afterEach(() => { vi.resetModules(); });

describe("① AUS = aujourd'hui", () => {
  it("clé absente / « aus » / « AN » : codiert faux, phrase d'hier", async () => {
    for (const karte of [{}, { [CLE]: "aus" }, { [CLE]: "AN" }]) {
      const R = await lade(karte);
      const v = R.VERHALTEN.plan_wirkung_vor_speichern;
      expect(v.codiert, JSON.stringify(karte)).toBe(false);
      expect(v.text, JSON.stringify(karte)).toBe(HIER);
    }
  });
});

describe("② AN : un fait, et seulement ce qui est codé", () => {
  it("codiert vrai, même clé que WirkungVorab, fichier et montage réels, phrase honnête", async () => {
    const R = await lade({ [CLE]: "an" });
    const v = R.VERHALTEN.plan_wirkung_vor_speichern;
    expect(v.codiert).toBe(true);
    expect(v.text).toBe(NEU);
    expect(v.schalter).toBe(CLE);
    expect(lies(v.datei)).toContain(`IMPAKT_VOR_SPEICHERN_SCHALTER = "${CLE}"`);
    expect(v.montiert).toEqual(["src/legacy/App.jsx"]);
    const app = lies(v.montiert[0]);
    expect(app).toContain('import WirkungVorab from "../modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx"');
    expect(app).toContain("<WirkungVorab ");
  });
});

describe("③ AN : le reste ne bouge pas", () => {
  it("Leitfäden reste codiert:false ; le Speicher suit sa propre clé", async () => {
    const R = await lade({ [CLE]: "an" });
    expect(R.VERHALTEN.dokumentation_leitfaeden.codiert).toBe(false);
    expect(R.VERHALTEN.speicher_rueckgaengig.codiert).toBe(false);
    const R2 = await lade({ [CLE]: "an", "concept:verhalten_rest_1214": "an" });
    expect(R2.VERHALTEN.speicher_rueckgaengig.codiert).toBe(true);
    expect(R2.VERHALTEN.dokumentation_leitfaeden.codiert).toBe(false);
  });
});

describe("④ register.js", () => {
  it("aucun .jsx importé (scripts node) ; 162 lignes ; la clé lue l.14, l'entrée l.34", () => {
    const src = lies("src/modules/zwillingRegler/verhalten/register.js");
    const z = src.split("\n");
    expect(z.length - 1).toBe(162);
    expect(/from\s+"[^"]+\.jsx"/.test(src)).toBe(false);
    expect(z[13]).toContain(`IMPAKT_VOR_SPEICHERN_SCHALTER = "${CLE}"`);
    expect(z[33]).toContain("plan_wirkung_vor_speichern:");
  });
});
