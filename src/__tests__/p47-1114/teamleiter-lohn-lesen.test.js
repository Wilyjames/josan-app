// ============================================================
//  P47 (42) · M2.a2-droits, 14.11.2026 — TEAMLEITER ET PAIE : LECTURE SEULE
//  (décision du propriétaire, 07:01Z), derrière read_from["lohn:teamleiter_lesen"]="an" (la clé d'A11, 433690).
//
//  Règle : roles.js#ansichtenVon (ansichtenLive).
//   ① AUS : le menu du Teamleiter est celui d'aujourd'hui (aucune vue de paie) ;
//   ② EIN : les 4 vues de la paie (lohnauto, lohnmonat, lohn, loehne) entrent au menu ;
//   ③ EIN : aucun des 5 domaines d'écriture de la paie ne s'ouvre au Teamleiter ;
//   ④ EIN : les autres profils ne bougent pas ;
//   ⑤ EIN + lohn-04 (rollen:loehne_nur_saetze_lesen) : « loehne » reste soumis au droit de lire les taux.
//  Mutant : tlLohnSicht qui rend `l` tel quel → ② tombe.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { ansichtenVon, setRollenSchalter, darfSchreiben, TL_LOHN_SICHTEN, TL_LOHN_LESEN, ALLE_PROFILE } from "../../lib/roles.js";

const PAIE_DOMAINES = ["abschluss", "buero", "lohn", "lohn_abzuege", "lohn_export"];
const karte = (k) => setRollenSchalter(() => k);
const lohnSichten = (d) => ansichtenVon(d).filter((v) => TL_LOHN_SICHTEN.includes(v));

afterEach(() => setRollenSchalter(null));

describe("P47 · Teamleiter, paie en lecture seule", () => {
  it("① AUS : aucune vue de paie au menu du Teamleiter", () => {
    karte({});
    expect(lohnSichten("teamleiter")).toEqual([]);
  });
  it("② EIN : les 4 vues de la paie", () => {
    karte({ [TL_LOHN_LESEN]: "an" });
    expect(lohnSichten("teamleiter")).toEqual(["lohnauto", "lohnmonat", "lohn", "loehne"]);
  });
  it("③ EIN : aucun domaine d'écriture de la paie", () => {
    karte({ [TL_LOHN_LESEN]: "an" });
    for (const b of PAIE_DOMAINES) expect(darfSchreiben(b, "teamleiter"), b).toBe(false);
  });
  it("④ EIN : les autres profils gardent leur menu", () => {
    const vorher = Object.fromEntries(ALLE_PROFILE.filter((p) => p !== "teamleiter").map((p) => [p, ansichtenVon(p)]));
    karte({ [TL_LOHN_LESEN]: "an" });
    for (const [p, l] of Object.entries(vorher)) expect(ansichtenVon(p), p).toEqual(l);
  });
  it("⑥ la clé est celle d'A11, et « ein » ne l'allume pas", () => {
    expect(TL_LOHN_LESEN).toBe("lohn:teamleiter_lesen");
    karte({ [TL_LOHN_LESEN]: "ein" });
    expect(lohnSichten("teamleiter")).toEqual([]);
  });
  it("⑤ EIN + lohn-04 : « loehne » suit le droit de lire les taux", () => {
    karte({ [TL_LOHN_LESEN]: "an", "rollen:loehne_nur_saetze_lesen": "ein" });
    expect(lohnSichten("teamleiter")).toEqual(["lohnauto", "lohnmonat", "lohn"]);
  });
});
