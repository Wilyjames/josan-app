// ============================================================
//  A26 (CORRECTIONS-AUDIT, DOSSIER 17.3f, PILOT-COHERENCE E1) — une population pilote qui nomme un profil INCONNU
//  devient INVALIDE (« rien n'est complété », concept l. 1334). Avant : le profil inconnu était retiré en silence,
//  `gueltig` restait vrai, et « profile=mitarbeiter;konten=k » devenait « konten=k » seul = PLUS LARGE que l'écrit.
//  Clé AUS = octet : concept:v2_population_1219 AUS → la porte = profilSchalter.sichtbarFuer à l'identique ; aucun
//  fichier de l'app n'importe population.js (banc population-1219 ⑤).
// ============================================================
import { describe, it, expect } from "vitest";
import { PROFILE, SCHLUESSEL } from "../plan.js";
import { sichtbarFuer } from "../profilSchalter.js";
import { POPULATION_SCHALTER, POPULATION_WERT, populationSchluessel, populationLesen, populationTrifft, sichtbarFuerKontext,
  bildschirmFuer, populationStand } from "../population.js";

const HEUTE = "2026-12-22";
const LAGE = "concept:v2_ecran_lage_1217";
const ZEIT = "von=2026-12-21;bis=2026-12-27";

describe("A26 · profil inconnu → population invalide", () => {
  it("un profil inconnu rend la population invalide, avec la raison en allemand", () => {
    for (const p of ["mitarbeiter", "Chefin", "sakra", "lohn2", "x"]) {
      const pop = populationLesen(`profile=${p},chefin;${ZEIT}`);
      expect(pop.gueltig).toBe(false);
      expect(pop.gruende).toContain(`Unbekanntes Profil: ${p}`);
      expect(pop.unbekannteProfile).toEqual([p]);
      expect(populationTrifft(pop, { profil: "chefin" }, HEUTE).drin).toBe(false);
    }
    const obj = populationLesen({ profile: ["chefin", "gast"], von: "2026-12-21", bis: "2026-12-27" });
    expect(obj.gueltig).toBe(false);
    expect(obj.gruende).toEqual(["Unbekanntes Profil: gast"]);
  });
  it("le cas qui s'élargissait : un profil inconnu + un compte n'ouvre plus l'écran au compte seul", () => {
    const k = { [POPULATION_SCHALTER]: "an", [LAGE]: POPULATION_WERT, [populationSchluessel(LAGE)]: `profile=mitarbeiter;konten=k-chefin;${ZEIT}` };
    expect(sichtbarFuerKontext(LAGE, { profil: "chefin", konto: "k-chefin" }, k, HEUTE)).toBe(false);
    expect(bildschirmFuer(LAGE, { profil: "chefin", konto: "k-chefin" }, k, HEUTE)).toBe(false);
    const st = populationStand(k, HEUTE).eintraege.find((e) => e.key === LAGE);
    expect(st.laeuft).toBe(false);
    expect(st.population.gruende).toEqual(["Unbekanntes Profil: mitarbeiter"]);
  });
  it("les 15 profils du bureau restent valides, sans raison ajoutée", () => {
    const pop = populationLesen(`profile=${PROFILE.join(",")};${ZEIT}`);
    expect(pop.gueltig).toBe(true);
    expect(pop.gruende).toEqual([]);
    expect(pop.unbekannteProfile).toEqual([]);
    const k = { [POPULATION_SCHALTER]: "an", [LAGE]: POPULATION_WERT, [populationSchluessel(LAGE)]: `profile=chefin;konten=k-chefin;${ZEIT}` };
    expect(bildschirmFuer(LAGE, { profil: "chefin", konto: "k-chefin" }, k, HEUTE)).toBe(true);
  });
  it("clé maître AUS : la porte = sichtbarFuer à l'identique, pour toute clé, tout profil, profil inconnu ou non", () => {
    for (const maitre of [undefined, "aus", "AN", ""]) {
      const k = {}; if (maitre !== undefined) k[POPULATION_SCHALTER] = maitre;
      SCHLUESSEL.forEach((s, i) => { k[s.key] = ["an", "pilot", POPULATION_WERT, "aus"][i % 4]; k[populationSchluessel(s.key)] = `profile=mitarbeiter,chefin;konten=ma-1;${ZEIT}`; });
      for (const s of SCHLUESSEL) for (const p of [...PROFILE, "mitarbeiter", undefined]) {
        expect(sichtbarFuerKontext(s.key, { profil: p, konto: "ma-1" }, k, HEUTE)).toBe(sichtbarFuer(s.key, p, k));
      }
    }
  });
});
