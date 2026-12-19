// ============================================================
//  C2-403-SCAN (F46) — le banc de scripts/c2-403/scan.mjs.
//  ① la lecture du front (rpc direct / indirect, tables et opérations, storage écarté) ;
//  ② la paie n'est jamais ouverte (filtre sur le chemin, avant toute lecture) ;
//  ③ le classement et le code HTTP (403 connecté, 401 anon) ;
//  ④ les DEUX refus réels de la prod du 18.12 (zwilling_schutz_regler_lesen, zwilling_ablauf_stufen_lesen :
//     403 pour Mitarbeiter et compte sans profil, garde zwilling_regler_garde) sortent de l'outil, dans le monde
//     PGlite de toutes les migrations ; le bureau (15 profils) passe.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { aufrufeAusText, istLohnPfad, frontDateien, urteil, httpVon, korrektur, scannen, bericht, BUERO, KONTEN_SCAN } from "../scan.mjs";

describe("C2-403-SCAN ① lecture du front", () => {
  it("rpc direct, rpc indirect (enveloppe), table avec opérations, storage écarté", () => {
    const txt = [
      'const a = await supabase.rpc("fn_direkt", {});',
      'const rpc = (n, x) => supabase.rpc(n, x);',
      'const b = await rpc("fn_indirekt", {});',
      'await supabase.from("tab_a").select("id, name").eq("id", 1);',
      'await supabase.from("tab_b").upsert(z);',
      'await supabase.storage.from("bucket_x").upload(f);',
    ].join("\n");
    const r = aufrufeAusText("x.js", txt, new Set(["fn_direkt", "fn_indirekt"]));
    expect(r.filter((a) => a.art === "rpc").map((a) => [a.name, a.weg, a.zeile])).toEqual([["fn_direkt", "direkt", 1], ["fn_indirekt", "indirekt", 3]]);
    const t = r.filter((a) => a.art === "tabelle");
    expect(t.map((a) => [a.name, a.ops.join("+"), a.spalten])).toEqual([["tab_a", "select", "id, name"], ["tab_b", "upsert", null]]);
  });
  it("un nom de fonction en littéral ne compte pas dans un fichier sans rpc", () => {
    expect(aufrufeAusText("y.js", 'const k = "fn_direkt";', new Set(["fn_direkt"]))).toEqual([]);
  });
});

describe("C2-403-SCAN ② la paie n'est jamais ouverte", () => {
  it("chemins de paie reconnus (règle PROMPT-COMPTE-2 §2)", () => {
    for (const p of ["src/lib/lohnsaetze.js", "src/modules/lohn/x.jsx", "src/x/lohnPruefung.js", "src/lib/woche.js", "src/a/AbwesenheitenView.jsx", "src/b/vertretungQuelle.js", "src/lib/lohnKern.js"]) expect(istLohnPfad(p), p).toBe(true);
    for (const p of ["src/lib/vernetzung/leserRpc.js", "src/modules/abwesenheit/x.js", "src/lib/wochen.js"]) expect(istLohnPfad(p), p).toBe(false);
  });
  it("aucun fichier de paie dans la liste lue, aucun banc", () => {
    const liste = frontDateien(process.cwd());
    expect(liste.length).toBeGreaterThan(100);
    expect(liste.filter(istLohnPfad)).toEqual([]);
    expect(liste.filter((p) => /__tests__|\.test\./.test(p))).toEqual([]);
  });
});

describe("C2-403-SCAN ③ classement", () => {
  const vek = (ab, anon = true) => Object.fromEntries([...KONTEN_SCAN, "anon"].map((k) => [k, { http: k === "anon" ? (anon ? 401 : null) : ab.includes(k) ? 403 : null }]));
  it("42501 → 403 connecté, 401 anon ; autre code → rien", () => {
    expect([httpVon("42501", "ma"), httpVon("42501", "anon"), httpVon("55000", "ma"), httpVon("ok", "chefin")]).toEqual([403, 401, null, null]);
    // C2-MUTATION-BANCS (I44) : 28000 (refus d'autorisation) compte comme 42501 — retiré, le banc restait vert
    expect([httpVon("28000", "ma"), httpVon("28000", "anon")]).toEqual([403, 401]);
  });
  it("bureau seulement / une partie du bureau / tout le bureau / libre", () => {
    expect(urteil(vek(["ma", "ohne"])).klasse).toBe("nur-buero");
    expect(urteil(vek(["qm", "ma"])).klasse).toBe("profil");
    expect(urteil(vek([...BUERO])).klasse).toBe("alle");
    // C2-MUTATION-BANCS (I44) : tout le bureau SAUF un profil = « profil », pas « alle » (seuil relâché : restait vert)
    for (const sauf of BUERO) expect(urteil(vek(BUERO.filter((b) => b !== sauf))).klasse, sauf).toBe("profil");
    expect(urteil(vek([], false))).toEqual({ klasse: "frei", abgelehnt: [], anon401: false });
  });
  it("correctif : grant manquant → grant execute", () => {
    const a = { art: "rpc", name: "f", sig: "p_x text", proKonto: { ma: { http: 403, ursache: { typ: "grant", text: "permission denied for function f" } } }, urteil: { klasse: "nur-buero", abgelehnt: ["ma"] } };
    expect(korrektur(a)).toBe("grant execute on function public.f(p_x text) to authenticated;");
  });
});

describe("C2-403-SCAN ④ les deux refus réels de la prod (18.12)", () => {
  let res;
  beforeAll(async () => {
    const { weltAufbauen, KONTEN } = await import("../../../src/__tests__/m2-s-droits/_welt.js");
    // ROUGES 403 (18.12) : le monde de la PROD du 18.12 — sans 20261218560000_fix_403_rest.sql (qui, clé « an », rend la forme vide ;
    // son effet est jugé par src/__tests__/rouges-403-1218/fix-403-rest-pglite.test.js).
    const db = await weltAufbauen({ ohne: ["20261218560000_fix_403_rest.sql"] });
    res = await scannen({ root: process.cwd(), db, konten: KONTEN, nur: ["zwilling_schutz_regler_lesen", "zwilling_ablauf_stufen_lesen"] });
  }, 240000);
  for (const name of ["zwilling_schutz_regler_lesen", "zwilling_ablauf_stufen_lesen"]) {
    it(`${name} : 403 pour Mitarbeiter et sans profil, le bureau passe, anon 401`, () => {
      const z = res.ziele.find((e) => e.name === name);
      expect(z, name).toBeTruthy();
      expect(z.urteil.klasse).toBe("nur-buero");
      expect([...z.urteil.abgelehnt].sort()).toEqual(["ma", "ohne"]);
      expect(z.urteil.anon401).toBe(true);
      expect(z.proKonto.ma.ursache.typ).toBe("garde");
      expect(z.proKonto.ma.ursache.text).toBe("Nur für das Büro");
      for (const b of BUERO) expect(z.proKonto[b].http, b).toBe(null);
      expect(z.orte.some((o) => o.startsWith("src/lib/vernetzung/leser"))).toBe(true);
    });
  }
  it("le rapport les nomme dans « bureau seulement »", () => {
    const md = bericht(res, { basis: "banc" });
    const teil = md.split("## bureau seulement")[1].split("## refusé à une partie")[0];
    expect(teil).toContain("rpc zwilling_schutz_regler_lesen");
    expect(teil).toContain("rpc zwilling_ablauf_stufen_lesen");
  });
  it("l'outil n'écrit rien dans le dépôt", () => {
    expect(fs.existsSync(path.join(process.cwd(), "docs/plan-1217/audit/AUDIT-403.md.tmp"))).toBe(false);
  });
});
