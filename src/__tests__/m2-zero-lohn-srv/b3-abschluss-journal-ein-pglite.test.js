// ============================================================
//  M2 · ZÉRO LOHN SERVEUR · (b3) FAUTE b-2 corrigée derrière l'interrupteur
//  read_from["lohn.abschluss_journal_nur_anfuegen"] = 'ein'
//  (migration 20261111429943_abschluss_journal_nur_anfuegen.sql).
//
//  Les deux journaux de clôture — monatsabschluss_verlauf (abschluss.write)
//  et buero_abschluss_verlauf (lohn.write) — deviennent append-only :
//   · AUS (défaut, prod) : constat de b- inchangé (UPDATE ok:1 pour Admin,
//     GF, Lohn) ;
//   · EIN : UPDATE → 0 ligne (la RLS cache la ligne, pas d'erreur) pour
//     tous les profils ; INSERT légitime inchangé ; DELETE toujours fermé ;
//     service_role (BYPASSRLS) et les actions de clé étrangère passent ;
//   · rejeu de la migration : idempotent ; retour AUS : constat d'avant.
//  Le banc b- (constat AUS) n'est pas touché.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { ZU, lohnWeltAufbauen, versuch } from "./_lohn-srv-basis.js";
import { DROLES, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261111429943_abschluss_journal_nur_anfuegen.sql";
const SCHLUESSEL = "lohn.abschluss_journal_nur_anfuegen";
const SCHREIBER = ["master", "chefin", "lohn"];          // abschluss.write ∧ lohn.write en prod
const ALLE = [...DROLES, "ma"];
const JOURNALE = {
  monatsabschluss_verlauf: {
    update: "update public.monatsabschluss_verlauf set grund = 'umgeschrieben', akteur_name = 'Paul Platzhalter' returning id",
    insert: "insert into public.monatsabschluss_verlauf (monat, aktion, akteur_name, grund) values ($1, 'wiedergeoeffnet', 'Lena Lohn', 'Korrektur') returning id",
    delete: "delete from public.monatsabschluss_verlauf returning id",
  },
  buero_abschluss_verlauf: {
    update: "update public.buero_abschluss_verlauf set grund = 'umgeschrieben' returning id",
    insert: "insert into public.buero_abschluss_verlauf (monat, aktion, akteur, grund) values ($1, 'wieder_geoeffnet', 'Lena Lohn', 'Korrektur') returning id",
    delete: "delete from public.buero_abschluss_verlauf returning id",
  },
};

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const schalten = (wert) => wert
  ? q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [SCHLUESSEL, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [SCHLUESSEL]);
const zustand = async () => (await q(`select tablename, policyname, permissive, cmd, roles::text r, qual from pg_policies
  where tablename in ('monatsabschluss_verlauf', 'buero_abschluss_verlauf') order by 1, 2`));
const inhalt = async () => ({
  m: await q("select id, grund, akteur_name from public.monatsabschluss_verlauf order by id"),
  b: await q("select id, grund, akteur from public.buero_abschluss_verlauf order by id"),
});
/** Un geste de service_role (BYPASSRLS), dans une transaction annulée. */
const alsService = async (sql, p = []) => {
  await db.exec("begin");
  try { await db.exec("set local role service_role"); return (await db.query(sql, p)).rows.length; }
  finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  db = await lohnWeltAufbauen();
  await q("insert into public.monatsabschluss_verlauf (monat, aktion, akteur_name, akteur, grund) values ($1, 'geschlossen', 'Lena Lohn', $2, 'fertig')", [ZU, KONTEN.lohn.sub]);
  await q("insert into public.buero_monatsabschluss (monat, status, von, schnappschuss) values ($1, 'geschlossen', 'Lena Lohn', '{}'::jsonb)", [ZU]);
  await q("insert into public.buero_abschluss_verlauf (monat, aktion, akteur, akteur_id, grund) values ($1, 'geschlossen', 'Lena Lohn', $2, 'fertig')", [ZU, KONTEN.lohn.sub]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("(b3) journaux de clôture append-only — interrupteur " + SCHLUESSEL, () => {
  it("constat de pose : droits de table (authenticated sans TRUNCATE, anon sans rien), deux policies RESTRICTIVE d'UPDATE, aucun trigger ajouté", async () => {
    for (const t of Object.keys(JOURNALE)) {
      const r = (await q(`select has_table_privilege('authenticated', $1, 'UPDATE') u, has_table_privilege('authenticated', $1, 'TRUNCATE') tr,
        has_table_privilege('anon', $1, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') anon`, [`public.${t}`]))[0];
      expect([t, r]).toEqual([t, { u: true, tr: false, anon: false }]);
    }
    const p = (await zustand()).filter((x) => x.policyname.endsWith("_nur_anfuegen"));
    expect(p.map((x) => [x.tablename, x.permissive, x.cmd, x.r])).toEqual([
      ["buero_abschluss_verlauf", "RESTRICTIVE", "UPDATE", "{authenticated}"],   // 429943 v2 (M4 14.11) : sans anon
      ["monatsabschluss_verlauf", "RESTRICTIVE", "UPDATE", "{authenticated}"],
    ]);
    const trg = await q("select tgrelid::regclass::text t, tgname from pg_trigger where not tgisinternal and tgrelid in ('public.monatsabschluss_verlauf'::regclass, 'public.buero_abschluss_verlauf'::regclass) order by 1, 2");
    expect(trg).toEqual([{ t: "buero_abschluss_verlauf", tgname: "trg_99_audit" }]);
    // la fonction interrupteur : DEFINER, search_path figé, pas d'EXECUTE à public
    const f = (await q(`select prosecdef, proconfig::text c, has_function_privilege('public', oid, 'EXECUTE') pub
      from pg_proc where proname = 'abschluss_journal_nur_anfuegen_an'`))[0];
    expect(f).toEqual({ prosecdef: true, c: "{\"search_path=public, pg_temp\"}", pub: false });
  }, 60000);

  it("AUS (absent = prod) : Admin, GF, Lohn réécrivent encore les deux journaux (constat de b-, octet pour octet)", async () => {
    await schalten(null);
    for (const r of SCHREIBER) for (const [t, s] of Object.entries(JOURNALE))
      expect([r, t, await versuch(db, r, s.update)]).toEqual([r, t, "ok:1"]);
  }, 60000);

  it("AUS : une autre valeur que 'ein' ne ferme rien ('an', 'EIN', 'true')", async () => {
    for (const w of ["an", "EIN", "true"]) {
      await schalten(w);
      expect([w, await versuch(db, "lohn", JOURNALE.monatsabschluss_verlauf.update)]).toEqual([w, "ok:1"]);
    }
    await schalten(null);
  }, 60000);

  describe("EIN", () => {
    beforeAll(async () => { await schalten("ein"); });
    afterAll(async () => { await schalten(null); });

    it("UPDATE refusé pour TOUS les profils (forme mesurée : 0 ligne, sans erreur) — le contenu ne bouge pas", async () => {
      const vorher = await inhalt();
      for (const r of ALLE) for (const [t, s] of Object.entries(JOURNALE))
        expect([r, t, await versuch(db, r, s.update)]).toEqual([r, t, "0"]);
      expect(await inhalt()).toEqual(vorher);
    }, 120000);

    it("UPDATE ciblé par id (la ligne est lisible) : toujours 0 ligne pour Admin, GF, Lohn", async () => {
      const [{ id: mid }] = await q("select id from public.monatsabschluss_verlauf limit 1");
      const [{ id: bid }] = await q("select id from public.buero_abschluss_verlauf limit 1");
      for (const r of SCHREIBER) {
        expect([r, await versuch(db, r, "update public.monatsabschluss_verlauf set erzwungen = true where id = $1 returning id", [mid])]).toEqual([r, "0"]);
        expect([r, await versuch(db, r, "update public.buero_abschluss_verlauf set akteur = 'X' where id = $1 returning id", [bid])]).toEqual([r, "0"]);
      }
    }, 60000);

    it("INSERT légitime (le geste du journal) passe toujours pour Admin, GF, Lohn ; les autres restent refusés comme avant", async () => {
      for (const r of SCHREIBER) for (const [t, s] of Object.entries(JOURNALE))
        expect([r, t, await versuch(db, r, s.insert, [ZU])]).toEqual([r, t, "ok:1"]);
      for (const r of ["teamleiter", "einsatzleiter", "ma"]) for (const [t, s] of Object.entries(JOURNALE))
        expect([r, t, await versuch(db, r, s.insert, [ZU])]).toEqual([r, t, "42501"]);
    }, 60000);

    it("INSERT … ON CONFLICT DO UPDATE (aucun chemin du dépôt ne le fait) : la branche UPDATE est refusée (42501) ; DO NOTHING passe", async () => {
      const sk = "test|abschluss-journal|1";
      await q("insert into public.buero_abschluss_verlauf (monat, aktion, akteur, source_key) values ($1, 'geschlossen', 'Lena Lohn', $2)", [ZU, sk]);
      const up = "insert into public.buero_abschluss_verlauf (monat, aktion, akteur, source_key) values ($1, 'geschlossen', 'Y', $2) on conflict (source_key) do update set akteur = excluded.akteur returning id";
      const nix = "insert into public.buero_abschluss_verlauf (monat, aktion, akteur, source_key) values ($1, 'geschlossen', 'Y', $2) on conflict (source_key) do nothing returning id";
      expect(await versuch(db, "lohn", up, [ZU, sk])).toBe("42501");
      expect(await versuch(db, "lohn", nix, [ZU, sk])).toBe("0");
      await q("delete from public.buero_abschluss_verlauf where source_key = $1", [sk]);
    }, 60000);

    it("DELETE toujours fermé (0 ligne) pour tous", async () => {
      for (const r of [...SCHREIBER, "teamleiter", "ma"]) for (const [t, s] of Object.entries(JOURNALE))
        expect([r, t, await versuch(db, r, s.delete)]).toEqual([r, t, "0"]);
    }, 60000);

    it("service_role (BYPASSRLS) inchangé : UPDATE passe", async () => {
      expect(await alsService(JOURNALE.monatsabschluss_verlauf.update)).toBeGreaterThan(0);
      expect(await alsService(JOURNALE.buero_abschluss_verlauf.update)).toBeGreaterThan(0);
    }, 60000);

    it("la reprise (reprise_lohn_buero_aus_kv, DEFINER postgres, on conflict do nothing) n'écrit pas par UPDATE : son corps n'en porte aucun sur les journaux", async () => {
      const src = (await q("select string_agg(prosrc, ' ') s from pg_proc where pronamespace = 'public'::regnamespace and prosrc ~* '(monatsabschluss_verlauf|buero_abschluss_verlauf)'"))[0].s || "";
      expect(/update\s+(public\.)?(monatsabschluss_verlauf|buero_abschluss_verlauf)/i.test(src)).toBe(false);
      expect(/do\s+update/i.test(src.replace(/\s+/g, " ").match(/buero_abschluss_verlauf[^;]*/gi)?.join(" ") || "")).toBe(false);
    }, 60000);

    it("action de clé étrangère (on delete set null d'akteur / akteur_id) : la suppression d'un compte passe sous EIN, l'acte reste", async () => {
      await db.exec("begin");
      try {
        await q("delete from public.profiles where id = $1", [KONTEN.lohn.sub]);
        expect((await q("select count(*)::int n, count(akteur)::int a from public.monatsabschluss_verlauf"))[0].a).toBe(0);
        expect((await q("select count(*)::int n, count(akteur_id)::int a from public.buero_abschluss_verlauf"))[0]).toEqual({ n: 1, a: 0 });
      } finally { await db.exec("rollback"); }
    }, 60000);

    it("rejeu de la migration : idempotent (mêmes policies, toujours fermé)", async () => {
      const vorher = await zustand();
      await spielen(db, MIG);
      await spielen(db, MIG);
      expect(await zustand()).toEqual(vorher);
      expect(await versuch(db, "lohn", JOURNALE.buero_abschluss_verlauf.update)).toBe("0");
    }, 60000);
  });

  it("retour AUS (retrait de la clé) : constat d'avant, Admin, GF, Lohn réécrivent de nouveau", async () => {
    await schalten("ein");
    expect(await versuch(db, "lohn", JOURNALE.monatsabschluss_verlauf.update)).toBe("0");
    await schalten(null);
    for (const r of SCHREIBER) for (const [t, s] of Object.entries(JOURNALE))
      expect([r, t, await versuch(db, r, s.update)]).toEqual([r, t, "ok:1"]);
  }, 60000);
});
