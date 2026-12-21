// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ③, RÉDUITE le 21.12.2026 (RETRAIT DES GARDES, ordre du Chef : « S'il y a une protection
//  de n'importe quoi, tu m'enlèves les bêtises. Ça ne vient pas de moi. »).
//  Retiré : la liste fermée des fonctions serveur (relevé figé 6346443653 + nachtrag), l'interdit de migration « planspiel »
//  et l'interdit de fonction de paie. Le Planspiel appelle les fonctions serveur dont le concept a besoin.
//  Gardé (donnée réelle) : aucune écriture DIRECTE en base depuis src/modules/planspiel1215/** — ni
//  `.from(…).insert|update|delete|upsert`, ni upload/remove de stockage, ni route /rest/v1 : un réglage du Planspiel
//  passe par une fonction serveur, jamais par la table.
// ============================================================
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht } from "./_garde.js";
import { regelServer } from "./_regeln.js";

const F = "src/modules/planspiel1215/gesten/soll.js";
describe("H4 ③ serveur (réduite) — la règle mord", () => {
  it(".rpc est libre : toute fonction serveur passe, même calculée", () => {
    expect(regelServer(F, 'await sb.rpc("v2_praeferenz_setzen", { a: 1 });')).toEqual([]);
    expect(regelServer(F, "await sb.rpc(name);")).toEqual([]);
  });
  it("écriture directe : vue sur chaque verbe, même enchaînée", () => {
    for (const v of ["insert", "update", "delete", "upsert"]) {
      expect(regelServer(F, `await supabase.from("t").${v}({});`).length, v).toBe(1);
      expect(regelServer(F, `await supabase.from("t").select("id").eq("a", 1).${v}({});`).length, `${v} chaîné`).toBe(1);
    }
    expect(regelServer(F, 'await supabase.storage.from("b").upload("p", f);').length).toBe(1);
    expect(regelServer(F, 'fetch(`${URL}/rest/v1/zwilling_soll`, { method: "POST" });').length).toBe(1);
    expect(regelServer(F, "const l = liste.filter(Boolean); m.delete(k); s.update(x);")).toEqual([]);
  });
});

describe("H4 ③ serveur (réduite) — tout src/modules/planspiel1215/**", () => {
  it("aucune écriture directe en base", () => { expect(bericht(pruefeAlle((d, q) => regelServer(d, q)))).toBe(""); });
});
