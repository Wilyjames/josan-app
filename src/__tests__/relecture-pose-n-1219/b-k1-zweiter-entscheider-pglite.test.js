// ============================================================
//  C2-RELECTURE-POSE-N (F49) — candidat B K1 @dcd5d96544, migration 20261218550000_v2_dossier_zweiter.sql.
//  Le monde PGlite de l'arbre, puis les 4 migrations du dossier LUES AU COMMIT du candidat (490000, 540000, 540100, 550000).
//  BUG : l'en-tête ② dit « le premier responsable (qui a stocké OU décidé le dossier) … le second est un compte du Büro, AUTRE
//  QUE LE PREMIER ». zwilling_entscheidung_zweiter_setzen ne compare p_zweiter qu'à erstellt_von : la personne qui a DÉCIDÉ
//  (entschieden_von) peut être nommée « second responsable ». Le dossier n'a alors aucun second responsable réel, et
//  zwilling_entscheidungen_meine la classe « erster » : la nomination est invisible (concept 17.1 L6 « un second responsable
//  retrouve le dossier »).
//  CORRIGÉ par 20261218570000 (fenêtre DOSSIER) : les deux bancs du bug sont des `it` verts (le monde de l'arbre porte 570000).
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";
import { ausCommit } from "./_aus-commit.js";

const SHA = "dcd5d96544";
const IT = it;   // CORRIGÉ par 20261218570000_v2_dossier_zweiter_entscheider.sql (fenêtre DOSSIER, 18.12) : it.fails → it
const MIGS = ["20261218490000_v2_entscheidungsdossier.sql", "20261218540000_v2_dossier_wohnort.sql", "20261218540100_v2_dossier_messung.sql", "20261218550000_v2_dossier_zweiter.sql"];
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, w]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const S = (k) => KONTEN[k].sub;
const A = "ent-00000000000000d1";

beforeAll(async () => {
  db = await weltAufbauen();
  for (const f of MIGS) {
    if ((await q("select to_regprocedure('public.zwilling_entscheidung_zweiter_setzen(text,uuid)') is not null as da"))[0].da) break;   // déjà dans l'arbre (pose n)
    await db.exec(ohneSupabaseExtension(ausCommit(SHA, `supabase/migrations/${f}`)));
  }
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218", "v2audit:k1_zweiter_1218"]) await schalter(k, "an");
  await als("teamleiter", "select public.zwilling_entscheidung_speichern($1, 'Baustelle D', '{}'::jsonb, '{}'::jsonb, $2::jsonb) r", [A, J([{ id: "var-a", geste: "zeuge.erinnern" }])]);
  await als("einsatzleiter", "select public.zwilling_entscheidung_entscheiden($1, 'var-a', 'nichts') r", [A]);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("B K1 · 550000 · le second responsable doit être une autre personne que le premier", () => {
  it("le décor : stocké par teamleiter, décidé par einsatzleiter", async () => {
    const d = (await als("teamleiter", "select public.zwilling_entscheidungen_lesen($1) r", [A]))[0];
    expect([d.phase, d.erstellt_von, d.entschieden_von]).toEqual(["entschieden", S("teamleiter"), S("einsatzleiter")]);
    expect(await als("teamleiter", "select public.zwilling_entscheidung_zweiter_setzen($1, $2::uuid) r", [A, S("teamleiter")])).toBe("22023");   // celui qui a stocké : refusé (comme le banc du candidat)
  });
  IT("celui qui a DÉCIDÉ ne peut pas être nommé second responsable (22023)", async () => {
    expect(await als("teamleiter", "select public.zwilling_entscheidung_zweiter_setzen($1, $2::uuid) r", [A, S("einsatzleiter")])).toBe("22023");
  });
  IT("conséquence : une nomination acceptée doit se voir chez le second (« meine » : rolle zweiter)", async () => {
    const z = await als("teamleiter", "select public.zwilling_entscheidung_zweiter_setzen($1, $2::uuid) r", [A, S("einsatzleiter")]);
    if (typeof z === "string") return expect(z).toBe("22023");   // corrigé : refusé, rien à voir
    const m = await als("einsatzleiter", "select public.zwilling_entscheidungen_meine() r");
    expect(m.map((d) => [d.id, d.rolle])).toEqual([[A, "zweiter"]]);   // candidat : [[A, "erster"]]
  });
});
