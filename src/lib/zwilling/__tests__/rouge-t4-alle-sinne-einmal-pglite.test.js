// ============================================================
//  rouge-t4 (13.12) — 20261213122000 : LA CLÉ zwilling:alle_sinne_1213 LUE UNE FOIS PAR INSTRUCTION.
//  Depuis 20261213120000 (Z1 fix 4), netz_motor_stufe appelait zwilling_alle_sinne_an() pour CHAQUE élément au-dessus
//  du niveau 1 (relecture d'app_config à chaque appel : netz-echt-schutz voyait 746 lectures au lieu de 14).
//  Monde : toutes les migrations. Ce banc juge :
//   ① les corps posés = ceux de 122000 ; netz_motor_stufe = le corps de 120000 à UNE ligne près (_an → _tx) ;
//      netz_schutz_cache = le corps de 000480, plus la colonne de la clé dans la MÊME requête (lignes nommées)
//   ② zwilling_alle_sinne_tx() = zwilling_alle_sinne_an() sous chaque forme de la clé, et suit un changement de la clé
//      dans la même transaction
//   ③ 500 appels dans une instruction : UNE lecture d'app_config (compteur josan.netz_schutz_lesungen)
//   ④ droits : service_role seulement ; ⑤ inverse : les corps de 120000 et 000480 à l'octet, rien d'effacé
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const CLE = "zwilling:alle_sinne_1213";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const M122 = lies("supabase/migrations/20261213122000_rouge_t4_alle_sinne_einmal.sql");
const M120 = lies("supabase/migrations/20261213120000_zwilling_alle_sinne.sql");
const M480 = lies("supabase/migrations/20261202000480_netz_schutz_erweitert.sql");
const INV = lies("supabase/rollback/20261213122000_rouge_t4_alle_sinne_einmal_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const nur = (a, b) => a.split("\n").filter((l) => !b.split("\n").includes(l));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const quelle = async (name) => (await eins("select prosrc from pg_proc where oid = $1::regprocedure", [name])).prosrc;
const setzen = (w) => (w === undefined
  ? q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE])
  : q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
       on conflict (key) do update set value = public.app_config.value || excluded.value`, [CLE, w]));

beforeAll(async () => { db = await weltAufbauen({ ohne: ["20261214120100_autopilot_netz.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql"] }); }, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① les corps", () => {
  it("netz_motor_stufe = 120000 à une ligne près : zwilling_alle_sinne_an() → zwilling_alle_sinne_tx()", () => {
    const alt = korpus(M120, "netz_motor_stufe"); const neu = korpus(M122, "netz_motor_stufe");
    expect(neu.split("\n")).toHaveLength(alt.split("\n").length);
    const weg = nur(alt, neu); const dazu = nur(neu, alt);
    expect(weg).toHaveLength(1); expect(dazu).toHaveLength(1);
    expect(dazu[0].split("--")[0].replace("zwilling_alle_sinne_tx()", "zwilling_alle_sinne_an()")).toBe(weg[0].split("--")[0]);
    expect(neu.split("\n").map((l) => l.split("--")[0]).join("\n")).not.toContain("zwilling_alle_sinne_an()");   // hors commentaires « hier : »
  });
  it("netz_schutz_cache = 000480 + la colonne de la clé dans la même requête (aucune requête de plus)", () => {
    const alt = korpus(M480, "netz_schutz_cache"); const neu = korpus(M122, "netz_schutz_cache");
    expect(nur(alt, neu).map((l) => l.trim())).toEqual([
      "select coalesce(value->>'netz:schutz_erweitert_1202', '') = 'an', coalesce(value->>'netz:stufen_1201' = 'an', false)",
      "into v_an, v_st from public.app_config where key='read_from';",
    ]);
    expect(nur(neu, alt).map((l) => l.split("--")[0].trim())).toEqual([
      "v_zw boolean;",
      "select coalesce(value->>'netz:schutz_erweitert_1202', '') = 'an', coalesce(value->>'netz:stufen_1201' = 'an', false),",
      "coalesce(value->>'zwilling:alle_sinne_1213', '') = 'an'",
      "into v_an, v_st, v_zw from public.app_config where key='read_from';",
      "perform set_config('josan.zwilling_alle_sinne', v_stempel || '#' || case when coalesce(v_zw, false) then 't' else 'f' end, true);",
    ]);
    expect((neu.match(/from public\.app_config/g) || []).length).toBe((alt.match(/from public\.app_config/g) || []).length);
  });
  it("le monde porte les corps de 122000", async () => {
    expect(await quelle("public.netz_motor_stufe(text,text,int,text,boolean)")).toBe(korpus(M122, "netz_motor_stufe"));
    expect(await quelle("public.netz_schutz_cache(boolean)")).toBe(korpus(M122, "netz_schutz_cache"));
    expect(await quelle("public.zwilling_alle_sinne_tx()")).toBe(korpus(M122, "zwilling_alle_sinne_tx"));
  });
});

describe("② même réponse que la lecture d'hier", () => {
  for (const w of [undefined, "aus", "AN", "true", "", "an"]) {
    it(`clé ${w === undefined ? "absente" : `« ${w} »`}`, async () => {
      await setzen(w);
      const r = await eins("select public.zwilling_alle_sinne_tx() tx, public.zwilling_alle_sinne_an() an");
      expect(r.tx).toBe(r.an);
      expect(r.tx).toBe(w === "an");
    });
  }
  it("la clé change dans la transaction : la réponse suit à l'instruction suivante", async () => {
    await setzen(undefined);
    await db.exec("begin");
    try {
      const a = (await eins("select public.zwilling_alle_sinne_tx() r")).r;
      await setzen("an");
      const b = (await eins("select public.zwilling_alle_sinne_tx() r")).r;
      await setzen("aus");
      const c = (await eins("select public.zwilling_alle_sinne_tx() r")).r;
      expect([a, b, c]).toEqual([false, true, false]);
    } finally { await db.exec("rollback"); }
  });
});

describe("③ une lecture par instruction", () => {
  for (const w of ["an", "aus"]) {
    it(`500 appels, clé « ${w} » : une seule lecture d'app_config`, async () => {
      await setzen(w);
      await db.exec("begin");
      try {
        await q("select set_config('josan.netz_schutz_lesungen', '0', true)");
        const r = await eins("select count(*) filter (where public.zwilling_alle_sinne_tx())::int n from generate_series(1, 500)");
        const l = (await eins("select current_setting('josan.netz_schutz_lesungen', true) l")).l;
        expect(r.n).toBe(w === "an" ? 500 : 0);
        expect(l).toBe("1");
      } finally { await db.exec("rollback"); }
    });
  }
});

describe("④ droits", () => {
  it("zwilling_alle_sinne_tx : service_role seulement", async () => {
    for (const r of ["anon", "authenticated", "public"]) {
      const x = await eins("select has_function_privilege($1, 'public.zwilling_alle_sinne_tx()', 'execute') d", [r]);
      expect(x.d, r).toBe(false);
    }
    expect((await eins("select has_function_privilege('service_role', 'public.zwilling_alle_sinne_tx()', 'execute') d")).d).toBe(true);
  });
});

describe("⑤ inverse", () => {
  it("rend les corps de 120000 et 000480 à l'octet ; n'efface rien ; aucune table touchée", async () => {
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect(await quelle("public.netz_motor_stufe(text,text,int,text,boolean)")).toBe(korpus(M120, "netz_motor_stufe"));
      expect(await quelle("public.netz_schutz_cache(boolean)")).toBe(korpus(M480, "netz_schutz_cache"));
      await setzen("an");
      const r = await eins("select public.zwilling_alle_sinne_tx() tx, public.zwilling_alle_sinne_an() an");
      expect(r).toEqual({ tx: true, an: true });
    } finally { await db.exec("rollback"); }
    expect(await quelle("public.netz_motor_stufe(text,text,int,text,boolean)")).toBe(korpus(M122, "netz_motor_stufe"));
  });
});
