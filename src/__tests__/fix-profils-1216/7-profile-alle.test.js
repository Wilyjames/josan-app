// ============================================================
//  FIX-PROFILS (REPRISE C7, 17.12.2026) — clé fix:profile_alle_1217 : « Mein digitaler Zwilling » MONTRE tous les profils
//  portés. DONNÉES INVENTÉES.  ① AUS (absente, « aus », « AN », « ja ») : "" — la phrase d'hier ;
//  ② AN : chaque profil porté, en clair, dans l'ordre du compte ; un seul profil → « Dein Profil » ; aucun → "".
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { profileAlleAn, profileZeile, profileNamen } from "../../lib/fixProfileAlle1217.js";

const CLE = "fix:profile_alle_1217";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); setVerlaufAkteur(null); });
const VIER = { drole: "chefin", droles: ["chefin", "einsatzleiter", "qm", "fuhrpark"] };

describe("fix:profile_alle_1217", () => {
  it("① AUS : rien n'est ajouté", () => {
    for (const v of [undefined, "aus", "AN", "ja"]) {
      karte(v === undefined ? {} : { [CLE]: v });
      expect(profileAlleAn()).toBe(false);
      expect(profileZeile(VIER)).toBe("");
      expect(profileZeile()).toBe("");
    }
  });
  it("② AN : tous les profils portés, en clair", () => {
    karte({ [CLE]: "an" });
    expect(profileZeile(VIER)).toBe(" Deine Profile: Geschäftsführung · Einsatzleitung · Qualitätsmanagement · Fuhrpark.");
    expect(profileZeile({ drole: "material" })).toBe(" Dein Profil: Materialwirtschaft.");
    expect(profileZeile(null)).toBe("");
    expect(profileNamen({ droles: ["x_neu"] })).toEqual(["x_neu"]);
    setVerlaufAkteur({ name: "Testperson", drole: "lohn", droles: ["lohn", "verwaltung"] });
    expect(profileZeile()).toBe(" Deine Profile: Lohnbuchhaltung · Verwaltung.");
  });
});
