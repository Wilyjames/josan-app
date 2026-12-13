// ============================================================
//  HF2 · Q1 #21 (13.12.2026) — 20261213740200_zwilling_q1_soll_garde, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : seules zwilling_q1_konzept_an (neuve, lecture de la clé) et zwilling_soll_setzen (corps de 060000 + un bloc
//      sous la clé) ; aucune table, aucun DELETE / DROP ; droits redits ; l'inverse rend le corps de 060000 et n'efface rien
//   ② clé AUS : l'onglet Ziele (zwilling_soll_setzen direct) pose un Soll sur un maillon non mesuré et sur une Bedingung — comme hier
//   ③ clé AN : maillon non mesuré → 23514 ; mesuré (semaine récente) → posé ; « gesamt » sans chaîne mesurée → 23514 ;
//      bedingung:* → 23514 (aucune mesure serveur) ; « zuruecksetzen » toujours permis ; la porte du Leitstand aussi ; rien écrit au refus
//   ④ inverse : la garde tombe, les Soll posés restent
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213740200_zwilling_q1_soll_garde.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ALT = lies("supabase/migrations/20261213060000_zwilling_soll.sql");
const KETTE = "zwilling:stundenkette_1213";
const LEIT = "zwilling:leitstand_voll_1213";
const Q1 = "zwilling:q1_konzept_1213";
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};
const setzen = (ziel, geste = "ersetzen", wert = 0.9) => `select public.zwilling_soll_setzen('${ziel}', '${geste}', ${wert == null ? "null" : wert}, ${wert == null ? "null" : "'anteil'"}) r`;
const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const korpus = (s) => { const a = s.indexOf("create or replace function public.zwilling_soll_setzen"); return s.slice(a, s.indexOf("$$;", a) + 3); };

beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("deux fonctions, aucune table, rien d'effacé ; le corps de 060000 plus un seul bloc sous la clé ; l'inverse = 060000", () => {
    const code = ohneKommentar(MIG);
    expect([...code.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1])).toEqual(["zwilling_q1_konzept_an", "zwilling_soll_setzen"]);
    expect(code).not.toMatch(/\b(create|alter|drop) table\b|\bdelete\s+from\b|\btruncate\b|\bdrop\s+(function|policy)\b/i);
    const alt = korpus(ALT), neu = korpus(MIG);
    const a = neu.indexOf("  -- HF2 · Q1 #21"), e = neu.indexOf("  end if;\n  v_profil :=");
    expect(a).toBeGreaterThan(0);
    expect(neu.slice(0, a) + neu.slice(e + "  end if;\n".length)).toBe(alt);   // hors du bloc : le corps d'hier au caractère près
    expect(neu.slice(a, e)).toContain("public.zwilling_q1_konzept_an()");
    expect(korpus(INV)).toBe(alt);
    expect(ohneKommentar(INV)).not.toMatch(/\b(delete|drop|truncate)\b/i);
    expect(MIG).toContain("grant execute on function public.zwilling_soll_setzen(text, text, numeric, text, jsonb) to authenticated, service_role;");
  });
});

describe("② ③ la garde", () => {
  it("clé AUS : l'onglet Ziele pose sans mesure, Bedingung comprise — comme hier", async () => {
    const H = helfer(W);
    await H.schalter({ [KETTE]: "an" });
    await H.ohne(Q1);
    expect(await H.als("chefin", setzen("glied:6"))).toMatchObject({ ziel: "glied:6" });
    expect(await H.als("chefin", setzen("bedingung:unterkunft"))).toMatchObject({ ziel: "bedingung:unterkunft" });
    // Z1 13.12 (t6 q7c) : zwilling_q1_konzept_an est réservée à service_role (lue par zwilling_soll_setzen, security definer)
    expect(await H.q("select public.zwilling_q1_konzept_an() r").then((r) => r[0].r)).toBe(false);
    expect(await H.q("select has_function_privilege('authenticated', 'public.zwilling_q1_konzept_an()', 'execute') r").then((r) => r[0].r)).toBe(false);
  });

  it("clé AN : non mesuré → 23514, rien écrit ; mesuré → posé ; gesamt ; bedingung:* → 23514 ; zuruecksetzen permis ; le Leitstand aussi", async () => {
    const H = helfer(W);
    await H.schalter({ [KETTE]: "an", [Q1]: "an", [LEIT]: "an" });
    const zeilen = async () => (await H.q("select count(*)::int n from public.zwilling_soll_verlauf"))[0].n;
    const vor = await zeilen();
    expect(await H.als("chefin", setzen("glied:4"))).toBe("23514");
    expect(await H.als("master", setzen("glied:2", "bestaetigen", 0.95))).toBe("23514");
    expect(await H.als("chefin", setzen("gesamt"))).toBe("23514");
    for (const b of ["bedingung:unterkunft", "bedingung:fahrzeug", "bedingung:system"]) expect(await H.als("chefin", setzen(b)), b).toBe("23514");
    expect(await zeilen()).toBe(vor);
    // les droits passent AVANT la mesure : un profil sans droit de régler reste 42501, une valeur fausse 22023
    expect(await H.als("einsatzleiter", setzen("glied:4"))).toBe("42501");
    expect(await H.als("chefin", setzen("glied:4", "ersetzen", 1.5))).toBe("22023");
    // une semaine mesurée (dans les 5 dernières) : le maillon 4 se pose ; une mesure vieille (> 5 semaines) ne compte pas
    const mo = (await H.q("select public.zwilling_montag_heute()::text m"))[0].m;
    await H.q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date - 7, 4, 120), ($1::date - 70, 3, 80)", [mo]);
    expect(await H.als("chefin", setzen("glied:4"))).toMatchObject({ ziel: "glied:4", geste: "ersetzen" });
    expect(await H.als("chefin", setzen("glied:3"))).toBe("23514");
    // gesamt : maillon 1 (> 0) et un maillon ≥ 5 mesurés
    await H.q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date - 7, 1, 200), ($1::date - 7, 5, 150)", [mo]);
    expect(await H.als("chefin", setzen("gesamt"))).toMatchObject({ ziel: "gesamt" });
    // « zuruecksetzen » toujours permis, même sans mesure (Bedingung posée clé AUS)
    expect(await H.als("chefin", setzen("bedingung:unterkunft", "zuruecksetzen", null))).toMatchObject({ geste: "zuruecksetzen" });
    expect(await H.als("chefin", setzen("glied:6", "zuruecksetzen", null))).toMatchObject({ geste: "zuruecksetzen" });
    // la porte du Leitstand passe par la même garde : bedingung:* refusé aussi par elle
    expect(await H.als("chefin", "select public.zwilling_leitstand_soll_setzen('bedingung:material', 'ersetzen', 0.9, 'anteil', null) r")).toBe("23514");
    expect(await H.als("chefin", "select public.zwilling_leitstand_soll_setzen('glied:4', 'ersetzen', 0.8, 'anteil', null) r")).toMatchObject({ ziel: "glied:4" });
    // la lecture de la clé : aucun appel anonyme
    expect(await H.q("select has_function_privilege('anon', 'public.zwilling_q1_konzept_an()', 'execute') r").then((r) => r[0].r)).toBe(false);
  });
});

describe("④ inverse", () => {
  it("la garde tombe (corps de 060000) ; les Soll posés restent", async () => {
    const H = helfer(W);
    await H.schalter({ [KETTE]: "an", [Q1]: "an" });
    const n = (await H.q("select count(*)::int n from public.zwilling_soll"))[0].n;
    await W.exec(INV);
    expect(await H.als("chefin", setzen("bedingung:material"))).toMatchObject({ ziel: "bedingung:material" });
    expect((await H.q("select count(*)::int n from public.zwilling_soll"))[0].n).toBe(n + 1);
    await W.exec(MIG);   // rejouable
    expect(await H.als("chefin", setzen("bedingung:fahrt"))).toBe("23514");
  });
});
