// JUMEAU-2 (24.12.2026, ordre du Chef : « le système doit avoir accès aux données et pouvoir lire ») — Lage › « Mein Regelkreis » d'un profil hors direction.
// Mesuré sur le banc : l'écran demande bien la mesure du profil connecté (dans l'appel groupé) ; le serveur rendait « anpassung » sans « leer », parce que le
// magasin des contrats n'existait pas encore. Migration 20261224010700 : absent = lu et vide. Et le titre ne dit plus « nicht gemessen » pour une source lue et vide.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { ohneZahlWort } from "../../modules/zwillingRegler/messung/ziele.js";

describe("le mot du titre de « Mein Regelkreis » quand il n'y a pas de nombre", () => {
  it("une source pas lue : « nicht gemessen »", () => {
    expect(ohneZahlWort([{ stand: "erreicht" }, { stand: "nicht_gemessen" }])).toBe("nicht gemessen");
    expect(ohneZahlWort([{ stand: "nicht_gemessen", leerGelesen: true }, { stand: "nicht_gemessen" }])).toBe("nicht gemessen");
  });
  it("toutes les sources lues et vides : « noch nichts zu messen »", () => {
    expect(ohneZahlWort([{ stand: "erreicht" }, { stand: "nicht_gemessen", leerGelesen: true }, { stand: "nicht_gemessen", leerGelesen: true }])).toBe("noch nichts zu messen");
  });
  it("aucun objectif sans mesure : rien (le « nichts überfällig » d'hier)", () => {
    expect(ohneZahlWort([{ stand: "erreicht" }])).toBeNull(); expect(ohneZahlWort(null)).toBeNull();
  });
  it("l'objectif d'une source lue et vide le porte (leitstand/ziele.js), les deux écrans s'en servent", () => {
    expect(fs.readFileSync("src/modules/zwillingRegler/leitstand/ziele.js", "utf8")).toContain('stand: "nicht_gemessen", leerGelesen: true, grund: `${nochKeineMessung(m.seit)}');
    for (const f of ["leitstand/ProfilZieleVoll.jsx", "premium/ProfilZieleVollPremium.jsx"]) expect(fs.readFileSync("src/modules/zwillingRegler/" + f, "utf8")).toContain("ohneZahlWort(r.ziele)");
  });
});
describe("migration 20261224010700 : le magasin des contrats absent = lu et vide", () => {
  const m = fs.readFileSync("supabase/migrations/20261224010700_messung_leer_ohne_vertraege_1224.sql", "utf8"), inv = fs.readFileSync("supabase/rollback/20261224010700_messung_leer_ohne_vertraege_1224_inverse.sql", "utf8");
  it("remplacement contrôlé, rejouable, avec son inverse ; un magasin présent mais illisible reste « nicht gemessen »", () => {
    expect(m).toContain("pg_get_functiondef('public.zwilling_messung_q_leer(text)'::regprocedure)");
    expect(m).toContain("if c <> 1 then raise exception"); expect(m).toContain("déjà posée");
    expect(m).toContain("if v_v is null and not exists (select 1 from public.app_state s where s.key = ''state:unterkunft_vertraege'')");
    expect(inv).toContain("execute replace(d, n, '')");
  });
});
