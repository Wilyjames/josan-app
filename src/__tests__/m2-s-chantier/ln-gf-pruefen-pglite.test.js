// ============================================================
//  M1.ba-02 · 12.11.2026 — S-CHANTIER ln-02, LE VERT D'APRÈS de
//  supabase/migrations/20261112418610_s_chantier_ln_gf_pruefen_schalter.sql
//  (décision du propriétaire, M2 13:48Z : « la GF peut juger les LN »).
//  Interrupteur read_from["chantier:ln_gf_pruefen"] = "an", STANDARD AUS.
//  Monde COMPLET, droits de PRODUCTION, données INVENTÉES. × 16 rôles.
//   AUS : exactement aujourd'hui (ln_pruefen : master et lnb seuls ; la GF 42501).
//   EIN : la GF juge aussi (accepte et refuse) ; personne d'autre ne gagne ; les AUTRES RPC
//         ln_* restent à ln.bearbeiten ; role_permissions intact.
//   Retour, rejeu. ROUGE sans le fichier de migration, VERT avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261112418610_s_chantier_ln_gf_pruefen_schalter.sql";
const KLE = "chantier:ln_gf_pruefen";
const ALLE = [...DROLES, "ma"];
let db;
const o = {};
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
/** Un appel dans la session de `wer`, dans une transaction ANNULÉE : "ok" ou le SQLSTATE. */
const probe = (wer, sql, p) => als(db, wer, async () => {
  await db.exec("begin");
  try { return await code(db.query(sql, p)); } finally { await db.exec("rollback"); }
});
const durch = async (sql, p) => { const ok = []; for (const r of ALLE) if ((await probe(r, sql, p)) === "ok") ok.push(r); return ok; };
async function schalter(an) {
  if (an) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
                   on conflict (key) do update set value = public.app_config.value || excluded.value`, [KLE]);
  else await q("update public.app_config set value = value - $1::text where key = 'read_from'", [KLE]);
}
const PRUEFEN = "select public.ln_pruefen($1,true,null,null,null)";
const rechte = () => q("select rolle::text, permission from public.role_permissions where permission in ('ln.bearbeiten','schreiben.ln','ln.select','sonder.vollzugriff') order by 1, 2");

beforeAll(async () => {
  db = await basisAufbauen();
  o.MA = await w("insert into public.mitarbeiter (source_key, name) values ('bert-b','Bert Brandt') returning id");
  o.B1 = await w("insert into public.baustellen (name) values ('BS A') returning id");
  o.B2 = await w("insert into public.baustellen (name) values ('BS B') returning id");
  const s = o.S = await w("insert into public.schichten (baustelle_id, datum, source_key) values ($1,'2026-10-20','plan:KW43:b0:t1') returning id", [o.B1]);
  o.L = await w("insert into public.leistungsnachweise (schicht_id, baustelle_id, sakra_mitarbeiter_id, status) values ($1,$2,$3,'eingereicht') returning id", [s, o.B1, o.MA]);
  o.rechte = await rechte();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ln-02 · prémisses", () => {
  it("l'interrupteur existe, AUS par défaut ; la garde n'est pas appelable par un client", async () => {
    expect(await w("select public.chantier_ln_gf_pruefen_an()")).toBe(false);
    expect(await w("select has_function_privilege('anon', 'public.chantier_ln_gf_pruefen_an()', 'execute')")).toBe(false);
    for (const r of ["anon", "authenticated"]) expect(await w("select has_function_privilege($1, 'public.ln_pruefen_darf()', 'execute')", [r]), r).toBe(false);
  });
  it("ln_pruefen est greffée (une fois) ; les autres RPC ln_* gardent authorize('ln.bearbeiten')", async () => {
    const d = await w("select pg_get_functiondef('public.ln_pruefen(uuid, boolean, uuid, text, text)'::regprocedure)");
    expect(d).toContain("if not public.ln_pruefen_darf() then");
    expect(d).not.toContain("authorize('ln.bearbeiten')");
    for (const fn of ["ln_neu_zuordnen", "ln_zuordnung_bestaetigen", "ln_zuordnung_manuell", "ln_zeitraum_zuordnen", "ln_erfassen"]) {
      const k = await w("select pg_get_functiondef(p.oid) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [fn]);
      expect(k, fn).toContain("authorize('ln.bearbeiten')");
      expect(k, fn).not.toContain("ln_pruefen_darf");
    }
  });
});

describe("ln-02 · AUS = aujourd'hui", () => {
  it("× 16 rôles : ln_pruefen passe pour master et lnb SEULS ; la GF (chefin) 42501", async () => {
    await schalter(false);
    expect(await durch(PRUEFEN, [o.L])).toEqual(["master", "lnb"]);
    expect(await probe("chefin", PRUEFEN, [o.L])).toBe("42501");
  });
});

describe("ln-02 · EIN", () => {
  it("× 16 rôles : la GF juge aussi ; personne d'autre ne gagne", async () => {
    await schalter(true);
    try { expect(await durch(PRUEFEN, [o.L])).toEqual(["master", "chefin", "lnb"]); } finally { await schalter(false); }
  });
  it("la GF accepte ET refuse (le refus compte, avec son motif)", async () => {
    await schalter(true);
    try {
      const r = await als(db, "chefin", async () => {
        await db.exec("begin");
        try {
          const a = (await q("select public.ln_pruefen($1,false,null,'unleserlich',null) r", [o.L]))[0].r;
          return { a, st: await w("select status::text from public.leistungsnachweise where id = $1", [o.L]) };
        } finally { await db.exec("rollback"); }
      });
      expect(r.st).toBe("abgelehnt");
      expect(await probe("chefin", PRUEFEN, [o.L])).toBe("ok");
    } finally { await schalter(false); }
  });
  it("la GF n'obtient AUCUNE autre RPC ln_* sous EIN : ni créer, ni réclamer, ni réattribuer (42501)", async () => {
    await schalter(true);
    try {
      const andere = {
        ln_neu_zuordnen: ["select public.ln_neu_zuordnen($1,$2,null)", [o.L, o.B2]],
        ln_zuordnung_manuell: ["select public.ln_zuordnung_manuell($1,$2,'2026-10-19','2026-10-20',null)", [o.L, o.B2]],
        ln_zuordnung_bestaetigen: ["select public.ln_zuordnung_bestaetigen($1,null)", [o.L]],
        ln_zeitraum_zuordnen: ["select public.ln_zeitraum_zuordnen($1,'2026-10-19','2026-10-20',null)", [o.L]],
        ln_erfassen: ["select public.ln_erfassen('sakra'::public.ln_quelle, null, $1, null)", [o.MA]],
        ln_anfordern: ["select public.ln_anfordern($1,null)", [o.S]],
        ln_zeitraum_vorschlag: ["select public.ln_zeitraum_vorschlag($1,'2026-10-19','2026-10-20',null)", [o.B1]],
      };
      for (const [fn, [sql, p]] of Object.entries(andere)) expect(await probe("chefin", sql, p), fn).toBe("42501");
    } finally { await schalter(false); }
  });
  it("soumettre (ln_einreichen) : la GF a sous EIN EXACTEMENT ce qu'elle a sous AUS (la règle de ln_einreichen n'est pas touchée)", async () => {
    const SQL = "select public.ln_einreichen($1,null,null)";
    const aus = await probe("chefin", SQL, [o.L]);
    await schalter(true);
    try { expect(await probe("chefin", SQL, [o.L])).toBe(aus); } finally { await schalter(false); }
    expect(await w("select pg_get_functiondef('public.ln_einreichen(uuid, uuid, text)'::regprocedure)")).not.toContain("ln_pruefen_darf");
  });
  it("role_permissions est INTACT", async () => {
    expect(await rechte()).toEqual(o.rechte);
    expect(o.rechte.filter((r) => r.permission === "ln.bearbeiten").map((r) => r.rolle)).toEqual(["administrator", "ln_manager"]);
  });
});

describe("ln-02 · retour et rejeu", () => {
  it("retour (clé retirée) : la GF revient à 42501", async () => {
    await schalter(true);
    await schalter(false);
    expect(await probe("chefin", PRUEFEN, [o.L])).toBe("42501");
  });
  it("la migration rejouée deux fois ne change rien", async () => {
    const vor = await w("select pg_get_functiondef('public.ln_pruefen(uuid, boolean, uuid, text, text)'::regprocedure)");
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect(await w("select pg_get_functiondef('public.ln_pruefen(uuid, boolean, uuid, text, text)'::regprocedure)")).toBe(vor);
    expect(await durch(PRUEFEN, [o.L])).toEqual(["master", "lnb"]);
  });
});
