// ============================================================
//  M40-I7 (05.12) — intégration 7 (décision 111) : la CHAÎNE entière après la fusion de T3-bis, T6a-bis, T15-bis.
//  PGlite, monde entier (m2-s-droits/_welt). Aucune donnée de personne, aucune donnée de paie.
//   ① les fichiers : une migration par numéro sur toute la chaîne ; les 7 migrations des lots présentes une fois, dans
//      l'ordre int6 → 202100…202140 (T15-bis) → 202210/202220 (T6a-bis) ; chacune a son inverse ;
//      201910 = la version de l'int6 (int5 finale) À L'OCTET (md5 du fichier), pas l'ancienne que portaient les lots
//   ② la chaîne se joue en entier (weltAufbauen, aucune migration ne tombe)
//   ③ chaque inverse refuse en 55000 sous sa clé AN (netz:signale_server_plan_1204 ; zwilling:signal_regler_1204 ;
//      netz:material_lage_1204) et ne change rien
//   ④ aller-retour : clés AUS, les 7 inverses À REBOURS (202220, 202210, 202140 … 202100) → les fonctions publiques
//      (signature, md5 du corps, definer, config, droits) = un monde construit SANS les 7 migrations ; puis les 7
//      migrations rejouées dans l'ordre → = la chaîne entière d'avant, à l'octet
//   ⑤ (D43) hors ordre : 202110⁻¹, 202120⁻¹, 202130⁻¹ refusent en 55000 tant que le corps de netz_plan_server_fakten porte
//      la marque « -- lot T15-bis (Sxx, 2021x0) » d'une règle posée plus tard ; rien ne change
//      4e cas (M40-I7B, 05.12, R1 de R17) : 202100⁻¹ refuse lui aussi en 55000 tant que le corps porte la marque S57, S90, S70
//      ou S80 — sinon il supprimait netz_plan_server_fakten et ses auxiliaires, et S57 à S80 étaient perdues sans un mot
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const T15BIS = ["20261204202100_netz_signale_server_plan", "20261204202110_netz_signale_server_plan_s57",
  "20261204202120_netz_signale_server_plan_s90", "20261204202130_netz_signale_server_plan_s70",
  "20261204202140_netz_signale_server_plan_s80"];
const T6ABIS = ["20261204202210_netz_signal_regler_waechter_tage", "20261204202220_netz_material_rueckgabe_lage"];
const NEU = [...T15BIS, ...T6ABIS];
// M40-P8 (06.12, réponse M10 Q3) : posée APRÈS l'int7, elle redéfinit netz_plan_s80_fakten (202140). Elle fait partie de la chaîne
// jouée ici : absente du monde SANS, inverse jouée EN PREMIER à rebours, rejouée EN DERNIER. Les 7 et leurs exigences ne changent pas.
// rot-m (11.12, PIN) : 20261208003400 (LN Offenbach ④) exige netz_plan_js_wahr de 202100 (garde P0001 « doit être posée avant ») :
// un monde SANS la chaîne ne peut pas la poser. Elle est donc traitée comme 100000 : absente du monde SANS, inverse jouée EN
// PREMIER à rebours (refuse 55000 sous sa clé ln:offenbach_signal_1208), rejouée EN DERNIER. Les 7 et leurs exigences ne changent pas.
const APRES_I7 = ["20261206100000_netz_s80_objet_stable", "20261208003400_ln_offenbach_signal"];
const CHAINE = [...NEU, ...APRES_I7];
// P1 (24.12) : 20261223144100 lit netz_plan_berlin_tag (202110) et 20261223158400 lit netz_plan_js_wahr (202100). Sans la chaîne elles ne se
// posent pas : elles restent dehors dans LES DEUX mondes, sinon la comparaison compte leurs 16 fonctions comme un reste de la chaîne.
const DEHORS = ["20261223649000_plan_fakten_gemerkt_1223.sql", /* ce banc juge le corps d\'avant ; le nouveau a son banc (c2-plan-fakten-1223) */ "20261223144100_zuordnung_suchen_server_1223.sql", "20261223158400_zwilling_fenster_serveur_1223.sql"];
const CLE = Object.fromEntries([...T15BIS.map((m) => [m, "netz:signale_server_plan_1204"]),
  [T6ABIS[0], "zwilling:signal_regler_1204"], [T6ABIS[1], "netz:material_lage_1204"]]);
CLE[APRES_I7[0]] = "netz:signale_server_plan_1204";   // M40-P8 (06.12) : l'inverse de 20261206100000 refuse sous la même clé
CLE[APRES_I7[1]] = "ln:offenbach_signal_1208";   // rot-m (11.12) : l'inverse de 20261208003400 refuse sous sa propre clé
const MIG = (m) => `supabase/migrations/${m}.sql`;
const INV = (m) => `supabase/rollback/${m}_inverse.sql`;
// 201910 : blob 11a631ab65 de l'int6 (= int5 finale) ; l'ancienne (a35f9cdcdb) ne doit pas revenir
const E201910 = "supabase/migrations/20261204201910_netz_eskalation_ablauf.sql";
const MD5_201910 = "bcd0d915a40d9fd0ddc82d3a627b7235";   // git cat-file -p 11a631ab65 | md5sum
const MD5_201910_ALT = "ff61ff964d2d9451d6210c6e2a144664";   // a35f9cdcdb (T6a-bis, T15-bis)

let db, ohne;
const fotoSql = `select p.oid::regprocedure::text sig, md5(p.prosrc) k, p.prosecdef d, coalesce(p.proconfig::text, '') c,
    coalesce(p.proacl::text, '') a, p.provolatile v
  from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
const foto = async (x) => (await x.query(fotoSql)).rows;
const schalter = (k, w) => db.exec(w == null
  ? `update public.app_config set value = value - '${k}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${k}": "${w}"}'::jsonb)
       on conflict (key) do update set value = public.app_config.value || '{"${k}": "${w}"}'::jsonb`);
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } };

describe("M40-I7 · intégration 7 — la chaîne entière", () => {
  beforeAll(async () => {
    db = await weltAufbauen({ ohne: DEHORS });
    ohne = await weltAufbauen({ ohne: [...DEHORS, ...CHAINE.map((m) => `${m}.sql`)] });
  }, 900_000);
  afterAll(async () => { await db?.close(); await ohne?.close(); });

  it("① une migration par numéro ; les 7 des lots une fois, dans l'ordre, avec leur inverse ; 201910 = int6 à l'octet", () => {
    const alle = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort();
    const nummern = alle.map((f) => f.slice(0, 14));
    expect(new Set(nummern).size).toBe(nummern.length);
    for (const m of NEU) {
      expect(alle.filter((f) => f === `${m}.sql`)).toHaveLength(1);
      expect(fs.existsSync(INV(m))).toBe(true);
    }
    const pos = NEU.map((m) => alle.indexOf(`${m}.sql`));
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    // rien de l'int6 entre les lots : 202100 suit la dernière migration 2021xx de l'int6 (201990)
    // M40-P8 (05.12, décision (a) de M3 23:41Z) : C (équipe Offenbach) porte 3 migrations numérotées entre 201990 et
    // 202100 et posées APRÈS l'int7 (pose fichier par fichier, sans contrainte d'ordre croissant). Elles sont nommées ici ;
    // hors d'elles, 202100 suit toujours 201990, et rien d'autre ne peut se glisser entre les deux.
    const C_OFFENBACH = ["20261204202010_ln_mail_verlauf_1204.sql", "20261204202020_ln_mail_signatur_1204.sql",
      "20261204202030_ln_nummer_geburt_rolle_1204.sql"];
    const ohneC = alle.filter((f) => !C_OFFENBACH.includes(f));
    expect(ohneC[ohneC.indexOf(`${NEU[0]}.sql`) - 1]).toBe("20261204201990_netz_schritt_ende_greffe.sql");
    const i1990 = alle.indexOf("20261204201990_netz_schritt_ende_greffe.sql");
    expect(alle.slice(i1990 + 1, pos[0])).toEqual(C_OFFENBACH);   // entre 201990 et 202100 : exactement les 3 de C
    const t = lies(E201910);
    expect(md5(t)).toBe(MD5_201910);
    expect(md5(t)).not.toBe(MD5_201910_ALT);
    expect(t).toContain("Décision M10 n° 82");   // la marque d'A1b que l'ancienne n'a pas
    expect((t.match(/-- lot A1b/g) || []).length).toBeGreaterThan(5);
  });

  it("② la chaîne se joue en entier : les objets neufs des deux lots sont là", async () => {
    const r = (await db.query(`select to_regprocedure('public.netz_plan_server_fakten(date)') is not null a,
      to_regprocedure('public.netz_signal_regler_waechter_tage()') is not null b,
      to_regprocedure('public.netz_material_lage_an()') is not null c`)).rows[0];
    expect(r).toEqual({ a: true, b: true, c: true });
  });

  it("③ chaque inverse refuse en 55000 sous sa clé AN, et ne change rien", async () => {
    const vor = await foto(db);
    for (const m of [...CHAINE].reverse()) {   // M40-P8 (06.12) : + l'inverse de 20261206100000, sous la même clé
      await schalter(CLE[m], "an");
      expect(await code(db.exec(ohneSupabaseExtension(lies(INV(m)))))).toBe("55000");
      await schalter(CLE[m], null);
    }
    expect(await foto(db)).toEqual(vor);
  }, 120_000);

  // D43 (décision 108 à l'intérieur de T15-bis) : un inverse joué HORS ORDRE, alors qu'une règle posée plus tard est en
  // vigueur, refuse en 55000 et ne change rien (hier : 202120⁻¹ passait et retirait S70 et S80 de netz_plan_server_fakten).
  it("⑤ hors ordre : 202100⁻¹, 202110⁻¹, 202120⁻¹, 202130⁻¹ refusent en 55000 tant qu'une règle plus tardive est posée, sans rien changer", async () => {
    const vor = await foto(db);
    for (const m of T15BIS.slice(1, 4)) {
      expect(await code(db.exec(ohneSupabaseExtension(lies(INV(m)))))).toBe("55000");
    }
    // 4e cas (M40-I7B, R1 de R17) : 202100⁻¹ hors ordre
    expect(await code(db.exec(ohneSupabaseExtension(lies(INV(T15BIS[0])))))).toBe("55000");
    expect(await foto(db)).toEqual(vor);
  }, 120_000);

  it("④ aller-retour : inverses à rebours = monde SANS les 7 ; migrations rejouées = la chaîne d'avant à l'octet", async () => {
    const vor = await foto(db);
    for (const m of [...CHAINE].reverse()) await db.exec(ohneSupabaseExtension(lies(INV(m))));
    expect(await foto(db)).toEqual(await foto(ohne));
    for (const m of CHAINE) await db.exec(ohneSupabaseExtension(lies(MIG(m))));
    expect(await foto(db)).toEqual(vor);
  }, 300_000);
});
