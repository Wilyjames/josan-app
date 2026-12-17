// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ③ : aucune nouvelle fonction serveur, aucun appel direct en base.
//  · chaque `.rpc("nom")` de src/modules/planspiel1215/** nomme une fonction qui existait dans supabase/migrations
//    à 6346443653 (relevé figé `fixtures/fonctions-serveur-6346443653.json`, écrit par CE fichier avec PSG_DUMP=1
//    sur 6346443653) ; un nom non littéral échoue ; jamais une fonction de paie ;
//  · aucun `.from(…).insert|update|delete|upsert` (ni upload/remove de stockage), aucune route /rest/v1 ;
//  · aucune migration « planspiel » (C20 : dans le nom ou le code SQL, pas dans un commentaire ni une donnée).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht, serverFunktionen, WURZEL } from "./_garde.js";
import { regelServer } from "./_regeln.js"; import { migrationPlanspiel } from "./_migrationsRegel.js";   // C20 : règle resserrée (témoin : garde-serveur-temoin.test.js)

const FIX = new URL("./fixtures/fonctions-serveur-6346443653.json", import.meta.url);
const MIG = path.join(WURZEL, "supabase/migrations");
const migrationen = () => fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();

if (process.env.PSG_DUMP) {
  const s = [...serverFunktionen(migrationen().map((f) => fs.readFileSync(path.join(MIG, f), "utf8")))].sort();
  fs.writeFileSync(FIX, `${JSON.stringify({ basis: "6346443653", migrationen: migrationen().length, funktionen: s }, null, 0)}\n`);
}
const REF = JSON.parse(fs.readFileSync(FIX, "utf8"));
const FUNKTIONEN = new Set(REF.funktionen);

const F = "src/modules/planspiel1215/gesten/soll.js";
describe("H4 ③ serveur — la règle mord", () => {
  it("le relevé figé : celui de 6346443653", () => {
    expect(REF.basis).toBe("6346443653");
    expect(FUNKTIONEN.size).toBeGreaterThan(2000);
    expect(FUNKTIONEN.has("tagesbericht_mein_zwilling_lesen")).toBe(true);
  });
  it("le lecteur des migrations : public. et guillemets compris, autre schéma exclu", () => {
    const s = serverFunktionen(['create or replace function public.a_b(x int)', 'CREATE FUNCTION "c_d" ()', 'create function private.geheim()', 'create function e_f\n(']);
    expect([...s].sort()).toEqual(["a_b", "c_d", "e_f"]);
  });
  it(".rpc : existante passe ; inconnue, calculée ou de paie échoue, fichier nommé", () => {
    expect(regelServer(F, 'await supabase.rpc("tagesbericht_mein_zwilling_lesen", {});', FUNKTIONEN)).toEqual([]);
    expect(regelServer(F, 'const N = "tagesbericht_mein_zwilling_lesen"; await sb.rpc(N);', FUNKTIONEN)).toEqual([]);
    for (const q of ['await supabase.rpc("planspiel_1215_setzen", {});', "await supabase.rpc(`planspiel_neu`);", "await supabase.rpc(name, {});", 'await supabase?.rpc("planspiel_x");']) {
      const b = regelServer(F, q, FUNKTIONEN);
      expect(b.length, q).toBe(1);
      expect(bericht(b)).toContain(F);
    }
    const lohn = [...FUNKTIONEN].find((n) => /lohn/.test(n));
    expect(regelServer(F, `await supabase.rpc("${lohn}");`, FUNKTIONEN).length).toBe(1);
  });
  it("écriture directe : vue sur chaque verbe, même enchaînée", () => {
    for (const v of ["insert", "update", "delete", "upsert"]) {
      expect(regelServer(F, `await supabase.from("zwilling_soll").${v}({ a: 1 });`, FUNKTIONEN).length, v).toBe(1);
      expect(regelServer(F, `await supabase.from("t").select("id").eq("a", 1).${v}({});`, FUNKTIONEN).length, `${v} chaîné`).toBe(1);
    }
    expect(regelServer(F, 'await supabase.storage.from("b").upload("p", f);', FUNKTIONEN).length).toBe(1);
    expect(regelServer(F, 'fetch(`${URL}/rest/v1/zwilling_soll`, { method: "POST" });', FUNKTIONEN).length).toBe(1);
    expect(regelServer(F, "const l = liste.filter(Boolean); m.delete(k); s.update(x);", FUNKTIONEN)).toEqual([]);
  });
});

describe("H4 ③ serveur — tout src/modules/planspiel1215/**", () => {
  it("aucun .rpc vers une fonction absente à 6346443653, aucune écriture directe en base", () => { expect(bericht(pruefeAlle((d, q) => regelServer(d, q, FUNKTIONEN)))).toBe(""); });
  it("aucune migration du Planspiel (aucune fonction serveur créée ni appelée ; commentaire et donnée ne comptent pas — C20)", () => {
    const neu = migrationen().map((f) => [f, migrationPlanspiel(f, fs.readFileSync(path.join(MIG, f), "utf8"))]).filter(([, g]) => g.length);
    expect(neu.map(([f, g]) => `supabase/migrations/${f} [migration] le Planspiel n'ajoute aucune fonction serveur (${g.join(" ; ")})`).join("\n")).toBe("");
  });
});
