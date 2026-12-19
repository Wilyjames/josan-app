// C2-RELECTURE-MIGRATIONS-M (lot F45, compte 2, 18.12.2026) — relecture SQL des 9 migrations de la pose m
// (20261218490000 → 20261218540100). Rapport : docs/plan-1217/audit/RELECTURE-MIGRATIONS-M.md.
// Ce banc ne modifie rien : il PROUVE.
//  ① les contrôles verts de sécurité (grants, RLS, search_path, garde du bureau) qui fondent les « OK » du rapport ;
//  ② deux bugs d'exploitation CONFIRMÉS, marqués it.fails (la suite reste verte, le rouge reste visible) :
//     B1 · 20261218500000:66 — une date mal formée (« 2026-02-30 », qui passe la regex ^\d{4}-\d{2}-\d{2}) dans
//          state:fuhrpark.ereignisse fait échouer TOUT le tick R10 (22008) : plus aucun fait panne, material_defekt,
//          schicht_offen ni schicht_ende, toutes les 15 min, tant que la donnée reste ;
//     B2 · 20261218525000:60 — même cas dans le quelle_id d'une cloche « fahrt-fahrer-fehlt:<maId>:2026-02-30 » :
//          TOUT le tick L2 échoue (22008) : plus aucun fait fahrer_fehlt, unterkunft_weg, lv_knapp, verantwortlich_fehlt.
//  CORRIGÉ par 20261218540300_v2_ticks_datum_sicher.sql (fenêtre DOSSIER, 18.12) : B1 et B2 sont des `it(` verts ; + la ligne
//  pourrie est ignorée, les autres passent (fait FZ-1 / anna-a écrit).
// Paie : aucun fichier de paie ouvert ; aucune donnée de paie lue ni écrite.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const sub = (k) => KONTEN[k].sub;
const JETZT = "2026-12-16T15:00:00Z";   // 16:00 Berlin ; heure fixe
const plus = (min) => new Date(Date.parse(JETZT) + min * 60e3).toISOString();

let W;
let q;
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (obj) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(obj)]);
const kv = (key, value) => q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [key, J(value)]);
const glocke = (an, typ, quelleId, titel) => q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, created_at)
  values ($1, $2, 'wichtig', $3, 'Text', $4, $5::timestamptz)
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null do update set titel = excluded.titel, zurueckgezogen_am = null`,
  [sub(an), typ, titel, quelleId, plus(-60)]);

const RPC_BUERO = [
  ["zwilling_entscheidungen_lesen", "select public.zwilling_entscheidungen_lesen() r"],
  ["zwilling_entscheidung_messungen_lesen", "select public.zwilling_entscheidung_messungen_lesen(array['ent-0000000000000000']) r"],
  ["zwilling_buero_offen_lesen", "select public.zwilling_buero_offen_lesen() r"],
];
const NUR_SERVICE = ["v2_dossier_an", "v2_dossier_paie", "v2_dossier_verbotene_schluessel", "v2_dossier_zeile", "v2_ereignisse_r10_an",
  "v2_ereignisse_r10_ticken", "v2_zwilling_echt_an", "v2_erinnerung_sofort_an", "v2_erinnerung_sofort_zurueckziehen", "v2_befund_l2_an",
  "v2_befund_l2_ticken", "v2_dossier_messung_an", "v2_dossier_messung_zeile"];
const RPC_AUTH = ["zwilling_entscheidung_speichern", "zwilling_entscheidung_entscheiden", "zwilling_entscheidung_verwerfen",
  "zwilling_entscheidungen_lesen", "zwilling_buero_offen_lesen", "zwilling_entscheidung_messen", "zwilling_entscheidung_messungen_lesen"];

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  await schalter({ "concept:v2_dossier_1218": "an", "v2audit:g3_messung_1218": "an", "concept:v2_zwilling_echt_1218": "an",
    "zwilling:regler_1213": "an", "zwilling:katalog_verteilung_1213": "an",
    "concept:v2_ereignisse_r10_1218": "an", "concept:v2_befund_l2_1218": "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① sécurité des 9 migrations de la pose m (contrôles verts)", () => {
  it("(a) toute fonction SECURITY DEFINER née ici a un search_path fixe ; seul le déclencheur 520000 dit « public, pg_temp »", async () => {
    const r = await q(`select p.proname, p.prosecdef, coalesce(array_to_string(p.proconfig, ','), '') cfg
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1`, [[...NUR_SERVICE, ...RPC_AUTH]]);
    expect(r.length).toBe(NUR_SERVICE.length + RPC_AUTH.length);
    for (const f of r) expect(f.cfg, f.proname).toMatch(/^search_path=/);
    expect(r.filter((f) => f.prosecdef && f.cfg !== 'search_path=""').map((f) => [f.proname, f.cfg]))
      .toEqual([["v2_erinnerung_sofort_zurueckziehen", "search_path=public, pg_temp"]]);
    // le schéma public ne donne pas CREATE à authenticated ni à anon : le chemin « public, pg_temp » n'est pas détournable
    const cr = (await q(`select has_schema_privilege('authenticated', 'public', 'create') auth, has_schema_privilege('anon', 'public', 'create') anon`))[0];
    expect(cr).toEqual({ auth: false, anon: false });
  });

  it("(b) anon n'exécute rien ; authenticated seulement les 7 RPC du bureau ; PUBLIC jamais", async () => {
    const r = await q(`select p.proname,
        has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth,
        exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0) pub
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1`, [[...NUR_SERVICE, ...RPC_AUTH]]);
    for (const f of r) {
      expect(f.anon, f.proname).toBe(false);
      expect(f.pub, f.proname).toBe(false);
      expect(f.auth, f.proname).toBe(RPC_AUTH.includes(f.proname));
    }
  });

  it("(i) les deux tables neuves : RLS active, aucune politique, aucun droit pour anon ni authenticated ; classe « betrieb »", async () => {
    for (const t of ["zwilling_entscheidungen", "zwilling_entscheidung_messungen"]) {
      const r = (await q(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c where c.relname = $1 and c.relnamespace = 'public'::regnamespace`, [t]))[0];
      expect(r, t).toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
  });

  it("(i) un compte Mitarbeiter et anon ne lisent aucun dossier, aucune mesure, aucun fait du bureau (42501)", async () => {
    for (const [nom, sql] of RPC_BUERO) {
      expect(await als("ma", sql), `ma ${nom}`).toBe("42501");
      expect(await als("anon", sql), `anon ${nom}`).toBe("42501");
      expect(typeof (await als("chefin", sql)), `chefin ${nom}`).toBe("object");
    }
  });
});

describe("② bugs d'exploitation CONFIRMÉS puis CORRIGÉS par 20261218540300", () => {
  it("témoin B1 : une date valide → le tick R10 rend son compte rendu", async () => {
    await kv("state:fuhrpark", { ereignisse: [{ typ: "panne", fahrzeugId: "FZ-1", createdAt: "2026-12-16T10:00:00Z" }] });
    const r = await als("service", "select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [JETZT]);
    expect(r).toMatchObject({ aus: false });
  });

  it("B1 · 20261218500000:66 — une panne datée « 2026-02-30 » ne doit pas faire tomber TOUT le tick R10", async () => {
    await kv("state:fuhrpark", { ereignisse: [
      { typ: "panne", fahrzeugId: "FZ-1", createdAt: "2026-12-16T10:00:00Z" },
      { typ: "panne", fahrzeugId: "FZ-2", datum: "2026-02-30" },
    ] });
    const r = await als("service", "select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [JETZT]);
    expect(r).toMatchObject({ aus: false });   // avant 540300 : "22008" (date/time field value out of range)
    expect((await q("select count(*)::int n from public.zwilling_fakten where id = 'ereignis:panne:fahrzeug:fz-1' and offen"))[0].n).toBe(1);
  });

  it("témoin B2 : une cloche fahrer_fehlt bien datée → le tick L2 rend son compte rendu", async () => {
    await q("delete from public.notifications where quelle_id like 'fahrt-fahrer-fehlt:%'");
    await glocke("fahrgemeinschaft", "fahrgemeinschaft_fahrer_fehlt", "fahrt-fahrer-fehlt:anna-a:2026-12-16", "Fahrer fällt aus");
    const r = await als("service", "select public.v2_befund_l2_ticken($1::timestamptz) r", [JETZT]);
    expect(r).toMatchObject({ aus: false });
  });

  it("B2 · 20261218525000:60 — une cloche « fahrt-fahrer-fehlt:<maId>:2026-02-30 » ne doit pas faire tomber TOUT le tick L2", async () => {
    await glocke("fahrgemeinschaft", "fahrgemeinschaft_fahrer_fehlt", "fahrt-fahrer-fehlt:bernd-b:2026-02-30", "Fahrer fällt aus");
    const r = await als("service", "select public.v2_befund_l2_ticken($1::timestamptz) r", [JETZT]);
    expect(r).toMatchObject({ aus: false });   // avant 540300 : "22008"
    expect((await q("select count(*)::int n from public.zwilling_fakten where herkunft = 'fahrer_fehlt' and frist is null and offen"))[0].n).toBeGreaterThanOrEqual(1);
  });
});
