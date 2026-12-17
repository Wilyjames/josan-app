// ============================================================
//  VERNETZUNG V1 (17.12.2026) — 20261217120000_vernetzung_stufe.sql dans le monde PGlite (toutes les migrations) :
//   ① le fichier est additif (aucune table, aucun DELETE, aucune clé lue) ; l'inverse retire les deux fonctions
//   ② les 17 cas COMMUNS (_faelle-v1.js) rendent au serveur exactement ce que rend le lecteur client
//   ③ droits : fermé à anon et authenticated
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { stufeFuer } from "../stufe.js";
import { FAELLE, SELBST, DOMAENEN, quellenVon } from "./_faelle-v1.js";

const MIG = "supabase/migrations/20261217120000_vernetzung_stufe.sql";
const INV = "supabase/rollback/20261217120000_vernetzung_stufe_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [b, s] of SELBST) await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ($1, $2, 900, 'banc V1')", [b, s]);
  for (const f of FAELLE) {
    for (const z of f.netz || []) await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ($1, $2, 'alle', $3)
      on conflict (art, element, aktion) do update set stufe = excluded.stufe`, [z.art, z.element, z.stufe]);
    if (f.katalog) {
      const k = f.katalog;
      await q(`insert into public.zwilling_katalog (id, domaene, modul, eintrag, art, profile, profile_vorschlag, herkunft)
               values ($1, $2, $3, 'Banc V1 (erfunden)', $4, '{chefin}', '{chefin}', 'vorschlag')`, [k.id, k.domaene, k.modul, k.art]);
      if (k.stufe != null) await q("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, $2)", [k.id, k.stufe]);
    }
  }
  // V4 (17.12) : l'héritage de chaîne (cas 10) et la ligne propre d'un Ablauf n'agissent que sous vernetzung:kette_1217 —
  // les cas communs décrivent le lecteur entier, la clé est donc posée ici (sans ligne zwilling_ablauf_stufe : rien d'autre ne change).
  await q(`insert into public.app_config (key, value) values ('read_from', '{"concept:vernetzung_1217": "an", "vernetzung:kette_1217": "an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V1 · migration 20261217120000", () => {
  it("① additif : deux fonctions, aucune table, aucun DELETE ni UPDATE, aucune clé lue ; l'inverse ne retire que ces deux fonctions", () => {
    const t = lies(MIG).replace(/--.*$/gm, "");
    expect(t.match(/create or replace function public\.(\w+)/g)).toEqual(["create or replace function public.vernetzung_netz_zu_stufe", "create or replace function public.vernetzung_stufe"]);
    expect(/create table|alter table|delete from|update public|insert into|app_config|read_from/i.test(t)).toBe(false);
    expect(lies(INV).replace(/--.*$/gm, "").match(/drop function if exists public\.\w+/g)).toEqual(["drop function if exists public.vernetzung_stufe", "drop function if exists public.vernetzung_netz_zu_stufe"]);
  });
  it("les lignes Netz stockées sont celles des cas (stufe, et Schutz posé par le serveur)", async () => {
    for (const f of FAELLE) for (const z of f.netz || []) {
      const r = (await q("select stufe, schutz from public.netz_motor_stufen where art = $1 and element = $2 and aktion = 'alle'", [z.art, z.element]))[0];
      expect(r).toEqual({ stufe: z.stufe, schutz: z.schutz || null });
    }
  });
  it("les niveaux de domaine du monde sont ceux des cas (verw 3, plan 5, komm 2)", async () => {
    for (const [d, n] of Object.entries(DOMAENEN)) expect((await q("select public.autopilot_stufe($1) s", [d]))[0].s).toBe(n);
  });
  for (const f of FAELLE) it(`② cas ${f.nr} — ${f.was} : serveur = client = attendu`, async () => {
    const z = f.ziel;
    const r = (await q("select public.vernetzung_stufe($1, $2, $3, $4, $5) r", [z.ablauf || null, z.schritt || null, z.katalogId || null, z.domaene || null, z.ausgeloestVon || null]))[0].r;
    const server = { stufe: r.stufe, quelle: r.quelle, deckel: r.deckel, deckelQuelle: r.deckel_quelle, wirksam: r.wirksam, ohneEinspruch: r.ohne_einspruch };
    expect(server).toEqual(f.soll);
    const c = stufeFuer(f.ziel, quellenVon(f));
    expect({ stufe: c.stufe, quelle: c.quelle, deckel: c.deckel, deckelQuelle: c.deckelQuelle, wirksam: c.wirksam, ohneEinspruch: c.ohneEinspruch }).toEqual(server);
  });
  it("③ droits : anon et authenticated ne peuvent pas l'appeler", async () => {
    const r = await q(`select has_function_privilege('anon', 'public.vernetzung_stufe(text, text, text, text, text, int)', 'execute') a,
                              has_function_privilege('authenticated', 'public.vernetzung_stufe(text, text, text, text, text, int)', 'execute') b`);
    expect(r[0]).toEqual({ a: false, b: false });
  });
  it("① l'inverse retire les deux fonctions et rien d'autre", async () => {
    const vorher = (await q("select count(*)::int n from pg_tables where schemaname = 'public'"))[0].n;
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('vernetzung_stufe', 'vernetzung_netz_zu_stufe')"))[0].n).toBe(0);   // V2 (vernetzung_leser_an) reste : son inverse passe d'abord
    expect((await q("select count(*)::int n from pg_tables where schemaname = 'public'"))[0].n).toBe(vorher);
    await db.exec(lies(MIG));
  });
});
