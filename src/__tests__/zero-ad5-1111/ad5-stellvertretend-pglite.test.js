// ============================================================
//  AD-5 (11.11.2026, décision du propriétaire) — L'ÉCRITURE « STELLVERTRETEND »
//  DES CONFIRMATIONS SUIT LA RÈGLE DE L'APP (domaine `bestaetigung`,
//  src/lib/roles.js:1101 : master, chefin, einsatzleiter).
//  Migration 20261111429700_ad5_bestaetigung_stellvertretend.sql ; interrupteur
//  read_from["bestaetigung.stellvertretend_nur_app"] = "ein" (STANDARD AUS).
//
//  Toutes les migrations, puis, en session authenticated réelle (claims sub +
//  user_role), chaque geste dans une transaction annulée :
//   AUS : le Teamleiter écrit stellvertretend (l'état d'aujourd'hui, le rouge
//         de l'audit) ; la policy restrictive vaut `true`.
//   EIN : Teamleiter refusé (42501) ; einsatzleiter / geschaeftsfuehrung
//         (chefin) / administrator (master) acceptés ; l'homme pour lui-même
//         accepté ; stellvertretend = true par l'homme toujours refusé ;
//         lecture et delete inchangés.
//  Rejouable : la migration rejouée ne change rien. DONNÉES FICTIVES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "supabase/migrations/20261111429700_ad5_bestaetigung_stellvertretend.sql";
const KLE = "bestaetigung.stellvertretend_nur_app";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ROLLEN = ["administrator", "geschaeftsfuehrung", "einsatzleiter", "teamleiter", "mitarbeiter"];
const BERECHTIGT = ["administrator", "geschaeftsfuehrung", "einsatzleiter"];
const uid = (i) => `00000000-0000-4000-8000-0000000ad${String(i).padStart(3, "0")}`;
let WOCHE, SB_FREMD, WB_FREMD, EIGEN_NS;
let n = 0;

/** Un geste comme rôle, transaction annulée : "ok" | "0" | "42501" | texte. */
async function geste(rolle, sql) {
  const i = ROLLEN.indexOf(rolle);
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: uid(i), role: "authenticated", user_role: rolle })]);
    await db.exec("set local role authenticated");
    const r = await db.query(sql);
    return r.affectedRows > 0 || r.rows.length > 0 ? "ok" : "0";
  } catch (e) {
    return e.code === "42501" ? "42501" : String(e.message).split("\n")[0];
  } finally { await db.exec("rollback"); }
}
async function schalter(an) {
  if (an) {
    await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'ein'))
             on conflict (key) do update set value = public.app_config.value || excluded.value`, [KLE]);
  } else {
    await q(`update public.app_config set value = value - $1::text where key = 'read_from'`, [KLE]);
  }
}
// Gestes ----------------------------------------------------------------------
const sbFremdEinfuegen = () => `insert into public.schicht_bestaetigungen
  (woche_id, woche_tag, namens_schluessel, name, schicht_key, status, stellvertretend, erfasst_von)
  values ('${WOCHE}', 'ad5kw', 'probe berta', 'Probe Berta', 'b0:t${++n % 7}:p9', 'bestaetigt', true, 'Dispo')`;
const sbFremdAendern = () => `update public.schicht_bestaetigungen
  set status = 'bestaetigt', stellvertretend = true, erfasst_von = 'Dispo' where id = '${SB_FREMD}'`;
const wbFremdEinfuegen = () => `insert into public.wochen_bestaetigungen (woche_id, woche_tag, namens_schluessel, name, bestaetigt_am)
  values ('${WOCHE}', 'ad5kw', 'probe carla', 'Probe Carla', now())`;
const wbFremdAendern = () => `update public.wochen_bestaetigungen set bestaetigt_am = now() where id = '${WB_FREMD}'`;
const sbEigen = (stv) => `insert into public.schicht_bestaetigungen
  (woche_id, woche_tag, namens_schluessel, name, schicht_key, status, stellvertretend)
  values ('${WOCHE}', 'ad5kw', '${EIGEN_NS}', 'Probe Eigen', 'b0:t3:p0', 'bestaetigt', ${stv})`;
const wbEigen = () => `insert into public.wochen_bestaetigungen (woche_id, woche_tag, namens_schluessel, name, bestaetigt_am)
  values ('${WOCHE}', 'ad5kw', '${EIGEN_NS}', 'Probe Eigen', now())`;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}@ad5.test`]);
    if (r === "mitarbeiter") {
      await q(`insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', 'ad5-ma', true)`, [uid(i), `${r}@ad5.test`]);
    } else {
      await q(`insert into public.profiles (id, email, role, rolle, aktiv) values ($1, $2, 'disposition', $3::public.rolle, true)`, [uid(i), `${r}@ad5.test`, r]);
    }
  }
  const ma = (await q(`insert into public.mitarbeiter (source_key, name) values ('ad5-ma', 'Probe Eigen') returning id`))[0].id;
  await q(`update public.profiles set mitarbeiter_uuid = $1 where mitarbeiter_id = 'ad5-ma'`, [ma]);
  EIGEN_NS = (await q(`select public.namens_schluessel('Probe Eigen') ns`))[0].ns;
  WOCHE = (await q(`insert into public.plan_wochen (tag, monday, source_key) values ('ad5kw', '2026-11-09', 'plan:week:ad5kw') returning id`))[0].id;
  SB_FREMD = (await q(`insert into public.schicht_bestaetigungen (woche_id, woche_tag, namens_schluessel, name, schicht_key, status)
                       values ($1, 'ad5kw', 'probe berta', 'Probe Berta', 'b0:t0:p0', 'offen') returning id`, [WOCHE]))[0].id;
  WB_FREMD = (await q(`insert into public.wochen_bestaetigungen (woche_id, woche_tag, namens_schluessel, name)
                       values ($1, 'ad5kw', 'probe berta', 'Probe Berta') returning id`, [WOCHE]))[0].id;
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AD-5 · prémisses", () => {
  it("schreiben.bestaetigung (seed) = administrator, einsatzleiter, geschaeftsfuehrung — pas teamleiter ; plan.write chez teamleiter", async () => {
    const r = await q(`select rolle::text r from public.role_permissions where permission = 'schreiben.bestaetigung' order by 1`);
    expect(r.map((x) => x.r)).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung"]);
    const t = await q(`select 1 from public.role_permissions where permission = 'plan.write' and rolle::text = 'teamleiter'`);
    expect(t.length).toBe(1);
  });
  it("AUS par défaut : la clé est absente, l'interrupteur rend false", async () => {
    expect((await q(`select public.bestaetigung_stellvertretend_nur_app_an() a`))[0].a).toBe(false);
  });
  it("quatre policies RESTRICTIVE neuves ; les policies posées le 12.09 restent mot pour mot permissives", async () => {
    const p = await q(`select tablename t, policyname n, permissive, cmd from pg_policies
      where tablename in ('schicht_bestaetigungen', 'wochen_bestaetigungen') order by 1, 2`);
    const restr = p.filter((x) => x.permissive === "RESTRICTIVE").map((x) => `${x.t}.${x.n}:${x.cmd}`);
    expect(restr).toEqual([
      "schicht_bestaetigungen.schicht_bestaetigungen_ad5_aendern:UPDATE",
      "schicht_bestaetigungen.schicht_bestaetigungen_ad5_einfuegen:INSERT",
      "wochen_bestaetigungen.wochen_bestaetigungen_ad5_aendern:UPDATE",
      "wochen_bestaetigungen.wochen_bestaetigungen_ad5_einfuegen:INSERT",
    ]);
    const perm = p.filter((x) => x.permissive === "PERMISSIVE").map((x) => x.n);
    expect(perm).toEqual(["schicht_bestaetigungen_delete", "schicht_bestaetigungen_insert", "schicht_bestaetigungen_select",
      "schicht_bestaetigungen_update", "wochen_bestaetigungen_schreiben", "wochen_bestaetigungen_select"]);
  });
});

describe("AD-5 · AUS = aujourd'hui (le rouge de l'audit, documenté)", () => {
  it("le Teamleiter écrit stellvertretend sur les deux tables (insert et update)", async () => {
    await schalter(false);
    expect(await geste("teamleiter", sbFremdEinfuegen())).toBe("ok");
    expect(await geste("teamleiter", sbFremdAendern())).toBe("ok");
    expect(await geste("teamleiter", wbFremdEinfuegen())).toBe("ok");
    expect(await geste("teamleiter", wbFremdAendern())).toBe("ok");
  });
  it("l'homme pour lui-même : oui ; stellvertretend = true par l'homme : refusé", async () => {
    await schalter(false);
    expect(await geste("mitarbeiter", sbEigen(false))).toBe("ok");
    expect(await geste("mitarbeiter", wbEigen())).toBe("ok");
    expect(await geste("mitarbeiter", sbEigen(true))).toBe("42501");
  });
});

describe("AD-5 · EIN = règle de l'app", () => {
  it("l'interrupteur se lit", async () => {
    await schalter(true);
    expect((await q(`select public.bestaetigung_stellvertretend_nur_app_an() a`))[0].a).toBe(true);
  });
  it("Teamleiter : insert stellvertretend 42501 ; update d'un autre 0 ligne (USING) ; sur les deux tables", async () => {
    await schalter(true);
    expect(await geste("teamleiter", sbFremdEinfuegen())).toBe("42501");
    expect(await geste("teamleiter", wbFremdEinfuegen())).toBe("42501");
    // l'update d'une ligne d'autrui : la restrictive USING la rend invisible à l'update (0 ligne, rien d'écrit)
    expect(await geste("teamleiter", sbFremdAendern())).toBe("0");
    expect(await geste("teamleiter", wbFremdAendern())).toBe("0");
  });
  it("einsatzleiter, geschaeftsfuehrung (chefin), administrator (master) : acceptés partout", async () => {
    await schalter(true);
    for (const r of BERECHTIGT) {
      expect(await geste(r, sbFremdEinfuegen()), r).toBe("ok");
      expect(await geste(r, sbFremdAendern()), r).toBe("ok");
      expect(await geste(r, wbFremdEinfuegen()), r).toBe("ok");
      expect(await geste(r, wbFremdAendern()), r).toBe("ok");
    }
  });
  it("l'homme pour lui-même : accepté (Schicht et semaine) ; stellvertretend = true par l'homme : toujours refusé", async () => {
    await schalter(true);
    expect(await geste("mitarbeiter", sbEigen(false))).toBe("ok");
    expect(await geste("mitarbeiter", wbEigen())).toBe("ok");
    expect(await geste("mitarbeiter", sbEigen(true))).toBe("42501");
  });
  it("lecture et delete inchangés : le Teamleiter lit et supprime comme avant", async () => {
    await schalter(true);
    expect(await geste("teamleiter", `select 1 from public.schicht_bestaetigungen where id = '${SB_FREMD}'`)).toBe("ok");
    expect(await geste("teamleiter", `delete from public.wochen_bestaetigungen where id = '${WB_FREMD}'`)).toBe("ok");
    expect(await geste("teamleiter", `delete from public.schicht_bestaetigungen where id = '${SB_FREMD}'`)).toBe("ok");
  });
  it("le miroir / une RPC SECURITY DEFINER (propriétaire) écrit toujours stellvertretend", async () => {
    await schalter(true);
    await q(`create or replace function public.ad5_probe_rpc(p uuid) returns int language sql security definer set search_path = public as
             $$ with u as (update public.schicht_bestaetigungen set stellvertretend = true, status = 'bestaetigt' where id = p returning 1)
                select count(*)::int from u $$`);
    await q(`grant execute on function public.ad5_probe_rpc(uuid) to authenticated`);
    await q("create temp table if not exists ad5_h (n int)");
    await q("grant all on ad5_h to authenticated");
    expect(await geste("teamleiter", `insert into ad5_h select n from (select public.ad5_probe_rpc('${SB_FREMD}') n) x where n = 1`)).toBe("ok");
    await q(`drop function public.ad5_probe_rpc(uuid)`);
  });
});

describe("AD-5 · retour et rejeu", () => {
  it("retour (clé retirée) : le Teamleiter retrouve le geste d'aujourd'hui", async () => {
    await schalter(false);
    expect(await geste("teamleiter", sbFremdEinfuegen())).toBe("ok");
    expect(await geste("teamleiter", wbFremdEinfuegen())).toBe("ok");
  });
  it("la migration rejouée ne change rien (idempotente)", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    const c = await q(`select count(*)::int c from pg_policies where policyname like '%_ad5_%'`);
    expect(c[0].c).toBe(4);
    await schalter(true);
    expect(await geste("teamleiter", sbFremdEinfuegen())).toBe("42501");
    expect(await geste("einsatzleiter", sbFremdEinfuegen())).toBe("ok");
    await schalter(false);
  });
});
