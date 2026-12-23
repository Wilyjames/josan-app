// ============================================================
//  N4 · 13.12.2026 — 20261213730000_n4_zwilling_objekt_material, sur l'arbre ENTIER des migrations (PGlite).
//  Ligne 189 du tableau final (M4.2), part matériel. Clé zwilling:material_objekt_1213 (AUS par défaut).
//   ① le fichier : aucune table créée ni vidée, aucune ligne écrite ; seule la contrainte objekt_art est remplacée ;
//      les deux portes sont les corps les plus récents à la seule clause « material » près
//   ② AUS : objekt_art « material » devient null (fakten_melden) / est refusé 22023 (ereignis_melden), comme hier
//   ③ AN : le fait est rattaché à l'article (« material ») ; les objets d'hier passent comme hier
//   ④ inverse : les corps d'avant 730000 (ereignis_melden = celui de 661000, INV 13.12), refus 55000 sous 730700, rien d'effacé
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261213730000_n4_zwilling_objekt_material.sql");
const INV = lies("supabase/rollback/20261213730000_n4_zwilling_objekt_material_inverse.sql");
const ALT_FM = lies("supabase/migrations/20261213050000_zwilling_ein_zustand.sql");
const ALT_EM = lies("supabase/migrations/20261213110500_zwilling_ausfall.sql");
const ZUSTAND = "zwilling:ein_zustand_1213";
const CLE = "zwilling:material_objekt_1213";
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
const melden = (H, k, fakten) => H.als(k, "select public.zwilling_fakten_melden('assistent', array['material_nachbestell_radar'], $1::jsonb) r", [J(fakten)]);
const fakt = (ref, art = "material") => ({ id: `artikel:${ref}`, herkunft: "material_nachbestell_radar", regel: "bestand_niedrig",
  objekt_art: art, objekt_ref: ref, titel: "Nachbestellen · Artikel", inhaber: ["material"] });
const objektVon = async (H, ref) => (await H.q("select objekt_art from public.zwilling_fakten where id = $1", [`assistent:artikel:${ref}`]))[0];
const EREIGNIS = (art, ref) => `select public.zwilling_ereignis_melden('planaenderung', '${art}', '${ref}', 'x', null) r`;

/** Le corps d'une fonction (de « create or replace function public.<nom>( » à « $$; »). */
const koerper = (sql, name) => { const i = sql.indexOf(`create or replace function public.${name}(`); return sql.slice(i, sql.indexOf("\n$$;", i) + 4); };
// INV (13.12, décision Z1) : le corps qui PRÉCÈDE 730000 dans l'ordre de pose est celui de 661000 (N3 A5)
const M661 = lies("supabase/migrations/20261213661000_n3_ereignis_start.sql");
const NACH = "20261213730700_n4_zwilling_ereignis_n3_material";   // posée par-dessus 730000 (redéfinit zwilling_ereignis_melden)
/** L'inverse rend-il fidèlement les deux corps d'avant 730000 ? [] = oui ; sinon les écarts. */
function inverseTreu(inv) {
  const fehler = [];
  if (koerper(inv, "zwilling_fakten_melden") !== koerper(ALT_FM, "zwilling_fakten_melden")) fehler.push("zwilling_fakten_melden ≠ corps de 050000");
  const em = koerper(inv, "zwilling_ereignis_melden");
  if (em !== koerper(M661, "zwilling_ereignis_melden")) fehler.push("zwilling_ereignis_melden ≠ corps de 661000");
  if (!/perform public\.n3_ereignis_start\(v_id\);/.test(em)) fehler.push("zwilling_ereignis_melden sans « perform public.n3_ereignis_start(v_id) »");
  return fehler;
}

beforeAll(async () => {
  W = await weltAufbauen();
  // 20261213730700 (correctif N4) pose le corps de N3 661000, qui appelle n3_ereignis_start. Sur une branche sans 661000,
  // une doublure neutre (rend null, comme la clé N3 AUS) ; sur l'arbre fusionné, la vraie fonction reste.
  if (!(await W.query("select to_regprocedure('public.n3_ereignis_start(text)') is not null as da")).rows[0].da)
    await W.exec("create function public.n3_ereignis_start(p_fakt_id text) returns jsonb language sql as $$ select null::jsonb $$");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : ni table créée ni vidée, aucune ligne écrite ; seule la contrainte objekt_art est remplacée", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(create|drop|truncate)\s+table\b/i);
    expect(code).not.toMatch(/\bdelete\s+from\b|\binsert\s+into\s+public\.(?!zwilling_fakten as z)/i);
    expect([...code.matchAll(/alter table ([\w.]+) (\w+) constraint (?:if exists )?(\w+)/gi)].map((m) => `${m[1]} ${m[2]} ${m[3]}`))
      .toEqual(["public.zwilling_fakten drop zwilling_fakten_objekt_art_check", "public.zwilling_fakten add zwilling_fakten_objekt_art_check"]);
    const inv = INV.replace(/--[^\n]*/g, "");
    expect(inv).not.toMatch(/\b(delete|truncate)\b|\bdrop\s+(table|constraint|column)\b|\balter\s+table\b/i);
  });
  // Correction Z1 · HF1 (13.12, avant pose, sens validé par Z1) : dans zwilling_fakten_melden, les profils du témoin passent par
  // zwilling_verteil_profile (règle « profil principal seulement » de HF2 121300 ; AUS = zwilling_konto_profile, comme hier).
  it("les deux portes : le corps le plus récent, à la clause « material » près (et, pour fakten_melden, les profils du témoin par la règle du profil principal)", () => {
    expect(koerper(MIG, "zwilling_fakten_melden")).toMatch(/meine := public\.zwilling_verteil_profile\(ich\);/);
    expect(koerper(MIG, "zwilling_fakten_melden")).not.toMatch(/zwilling_konto_profile\(/);
    const ohneMaterial = (s) => s.replace(/meine := public\.zwilling_verteil_profile\(ich\);[^\n]*/, "meine := public.zwilling_konto_profile(ich);").replace(/\n\s+or \(f ->> 'objekt_art' = 'material' and public\.zwilling_material_objekt_an\(\)\)/, "")
      .replace(/or \(p_objekt_art not in (\([^)]*\))\n\s+and not \(p_objekt_art = 'material' and public\.zwilling_material_objekt_an\(\)\)\) then/, "or p_objekt_art not in $1 then");
    expect(ohneMaterial(koerper(MIG, "zwilling_fakten_melden"))).toBe(koerper(ALT_FM, "zwilling_fakten_melden"));
    expect(ohneMaterial(koerper(MIG, "zwilling_ereignis_melden"))).toBe(koerper(ALT_EM, "zwilling_ereignis_melden"));
    expect(koerper(INV, "zwilling_fakten_melden")).toBe(koerper(ALT_FM, "zwilling_fakten_melden"));
    // INV (13.12, décision Z1) : cette assertion épinglait un DÉFAUT — l'inverse rendait le corps de 110500, alors que 661000
    // (N3 A5) précède 730000 dans l'ordre de pose : joué, il effaçait en silence « perform public.n3_ereignis_start(v_id) ».
    // Un inverse est fidèle : il rend le corps EN PLACE avant 730000, celui de 661000 (contre-épreuve plus bas).
    expect(inverseTreu(INV)).toEqual([]);
    // aucune migration plus récente ne redéfinit l'une des deux portes (sinon : partir de celle-là)
    const dir = path.join(process.cwd(), "supabase", "migrations");
    const spaeter = fs.readdirSync(dir).filter((f) => f > "20261213730000_n4_zwilling_objekt_material.sql").filter((f) => /function public\.zwilling_(fakten|ereignis)_melden\(/.test(fs.readFileSync(path.join(dir, f), "utf8")));
    // 20261213730700 : le correctif N4 (corps de N3 661000 + la même clause), prouvé par material-objekt-730700-pglite
    // 20261218200000 (V2-TERRAIN R8, 18.12) : corps de 730000 + les lignes « ende » et le pouls, prouvé par ueberwachung-r8-pglite (son inverse rend 730000 à l'octet, garde md5)
    // 20261218595600 (C2-PATCHS-SQL, 19.12, F44) : corps de 730700 + la frist qui ne recule pas, prouvé par c2-patchs-sql/f44-ereignis-frist-pglite (inverse = 730700 à l'octet)
    expect(spaeter).toEqual(["20261213730700_n4_zwilling_ereignis_n3_material.sql", "20261218200000_v2_ueberwachung.sql", "20261218595600_zwilling_ereignis_frist_vorwaerts.sql"]);
  });
});

describe("① bis — l'inverse est fidèle (INV 13.12, décision Z1)", () => {
  it("CONTRE-ÉPREUVE : l'ancien inverse (corps de 110500, sans « perform n3_ereignis_start ») fait rougir le contrôle", () => {
    const alt = INV.replace(koerper(INV, "zwilling_ereignis_melden"), koerper(ALT_EM, "zwilling_ereignis_melden"));
    expect(alt).not.toBe(INV);
    expect(inverseTreu(alt)).toEqual(["zwilling_ereignis_melden ≠ corps de 661000", "zwilling_ereignis_melden sans « perform public.n3_ereignis_start(v_id) »"]);
  });
  it("témoin : les md5 de la garde 55000 sont ceux des corps du fichier 730000 (posé) et des corps rendus (cible)", () => {
    const md5 = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex");
    const prosrc = (sql, name) => { const i = sql.lastIndexOf(`create or replace function public.${name}(`); const a = sql.indexOf("as $$", i) + 5; return sql.slice(a, sql.indexOf("$$;", a)); };
    for (const name of ["zwilling_fakten_melden", "zwilling_ereignis_melden"]) {
      expect(INV, `${name} posé`).toContain(`'${md5(prosrc(MIG, name))}'`);
      expect(INV, `${name} cible`).toContain(`'${md5(prosrc(INV, name))}'`);
    }
  });
});

describe("② ③ la clé", () => {
  it("AUS : « material » devient null, l'événement est refusé (comme hier)", async () => {
    const H = helfer(W);
    await H.schalter({ [ZUSTAND]: "an" }); await H.ohne(CLE);
    expect(await melden(H, "material", [fakt("a1b2c3")])).toMatchObject({ neu: 1 });
    expect(await objektVon(H, "a1b2c3")).toEqual({ objekt_art: null });
    expect(await H.als("einsatzleiter", EREIGNIS("material", "a1b2c3"))).toBe("22023");
  });
  it("AN : le fait est rattaché à l'article ; les objets d'hier passent comme hier", async () => {
    const H = helfer(W);
    await H.schalter({ [ZUSTAND]: "an", [CLE]: "an" });
    expect(await melden(H, "material", [fakt("d4e5f6"), fakt("b0b0b0", "baustelle"), fakt("c0c0c0", "gibtsnicht")])).toMatchObject({ neu: 3 });
    expect(await objektVon(H, "d4e5f6")).toEqual({ objekt_art: "material" });
    expect(await objektVon(H, "b0b0b0")).toEqual({ objekt_art: "baustelle" });
    expect(await objektVon(H, "c0c0c0")).toEqual({ objekt_art: null });
    const r = await H.als("einsatzleiter", EREIGNIS("material", "d4e5f6"));
    expect(r.id).toBe("ereignis:planaenderung:material:d4e5f6");
    expect((await H.q("select objekt_art from public.zwilling_fakten where id = $1", [r.id]))[0]).toEqual({ objekt_art: "material" });
    // la fonction de clé n'est pas appelable par un compte
    expect(await H.als("chefin", "select public.zwilling_material_objekt_an() r")).toBe("42501");
  });
});

describe("④ l'inverse", () => {
  it("les corps d'hier ; les faits rattachés restent ; plus aucun nouveau « material »", async () => {
    const H = helfer(W);
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten where objekt_art = 'material'"))[0].n;
    expect(vorher).toBeGreaterThan(0);
    // INV (13.12) : 730700 est posée par-dessus → 55000, rien d'écrit ; puis l'ordre inverse strict : 730700⁻¹, puis 730000⁻¹
    const em = async () => (await H.q("select md5(prosrc) m from pg_proc where proname = 'zwilling_ereignis_melden'"))[0].m;
    await W.exec(lies("supabase/rollback/20261223623000_zwilling_fakten_melden_auf_einmal_1223_inverse.sql"));   // SRV2-SCHNELL (23.12) posée par-dessus R8 : son inverse d'abord
    if (fs.existsSync(path.join(process.cwd(), "supabase/rollback/20261218200000_v2_ueberwachung_inverse.sql"))) await W.exec(lies("supabase/rollback/20261218200000_v2_ueberwachung_inverse.sql"));   // R8 (18.12) posée par-dessus : son inverse d'abord
    if (fs.existsSync(path.join(process.cwd(), `supabase/migrations/${NACH}.sql`))) {
      const davor = await em();
      await W.exec("begin");
      try { await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("redéfini") }); } finally { await W.exec("rollback"); }
      expect(await em()).toBe(davor);
      await W.exec(lies(`supabase/rollback/${NACH}_inverse.sql`));
    }
    await W.exec(INV);
    expect((await H.q("select prosrc from pg_proc where proname = 'zwilling_ereignis_melden'"))[0].prosrc).toContain("perform public.n3_ereignis_start(v_id);");   // le corps de 661000, fidèle
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where objekt_art = 'material'"))[0].n).toBe(vorher);
    await H.schalter({ [ZUSTAND]: "an", [CLE]: "an" });
    expect(await melden(H, "material", [fakt("d4e5f6"), fakt("e7e7e7")])).toMatchObject({ neu: 1, bestaetigt: 1 });
    expect(await objektVon(H, "e7e7e7")).toEqual({ objekt_art: null });
    expect(await objektVon(H, "d4e5f6")).toEqual({ objekt_art: "material" });   // la ligne gardée n'est pas réécrite
    expect(await H.als("einsatzleiter", EREIGNIS("material", "e7e7e7"))).toBe("22023");
  });
});
