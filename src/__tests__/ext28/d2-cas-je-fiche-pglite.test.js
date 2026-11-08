// ============================================================
//  EXT-28 · D2 ① (K3-D2, #20 6492572997) — CAS JE FICHE pour state:dokumente,
//  derrière read_from["dokumente:cas"] = "fiche" (Standard : le CAS de la clé).
//  Migration 20261031022000_ext28_d2_cas_je_fiche.sql. Deux comptes (master,
//  chefin), toutes les migrations, miroir allumé, vraies gardes (trg_15/16/19).
//
//   ① Gegenprobe alt (Standard) : deux comptes, deux fiches, lus à la même
//     version → la seconde écriture « kollision », comme aujourd'hui ;
//   ② fiche : deux comptes, deux fiches → 0 collision ; les deux changements
//     restent ; la réponse dit cas: fiche ; le miroir suit (parité 0) ;
//   ③ fiche : même fiche → kollision ; même CHAÎNE (version voisine changée,
//     ou née) → kollision ; Nummern (Kasten, A-Nummer) ou structure changées →
//     kollision ; fiche NÉE → kollision ; miroir éteint / en erreur → kollision ;
//     demo: → kollision ;
//   ④ dokumente_entfernen : même règle (deux fiches → passe, chaîne touchée →
//     kollision, Standard → kollision) ;
//   ⑤ aucun droit ne change.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031022000_ext28_d2_cas_je_fiche.sql";
const MASTER = "00000000-0000-4000-8000-0000000d3001";
const CHEFIN = "00000000-0000-4000-8000-0000000d3002";
const KEY = "state:dokumente";
const V0 = 20;

const fiche = (id, extra = {}) => ({
  id, wurzel: id, vorgaenger: null, version: 1, modellVersion: 1, vorlage: "LNW-FWD", vorlageVersion: "1",
  akte: "A-1", baustelle: "2026-10-26|0", sids: [], zeitraum: { von: "2026-10-26", bis: "2026-10-26" },
  felder: { anr: { wert: "A-1" } }, zustand: "Entwurf", verlauf: [], ...extra,
});
const DOKS = [
  fiche("dok-c-a"), fiche("dok-c-a2", { wurzel: "dok-c-a", vorgaenger: "dok-c-a", version: 2 }),
  fiche("dok-c-b", { baustelle: "2026-10-26|1" }), fiche("dok-c-c", { baustelle: "2026-10-26|2" }),
];
const geaendert = (id, extra) => ({ ...DOKS.find((d) => d.id === id), ...extra });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const setzen = (sub, dok, v, key = KEY) => als(sub, async () =>
  (await q("select public.dokument_setzen($1, $2, $3) r", [key, JSON.stringify(dok), v]))[0].r);
const entfernen = (sub, ids, v) => als(sub, async () =>
  (await q("select public.dokumente_entfernen($1, $2, $3, 'probe') r", [KEY, ids, v]))[0].r);
const modus = (m) => (m == null ? q("delete from public.app_config where key = 'read_from'")
  : q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('dokumente:cas', $1::text))
       on conflict (key) do update set value = excluded.value`, [m]));
const spiegel = (an) => q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ dokumente: an ? "an" : "aus" })]);
const zeile = async () => { const r = await q("select value, version from public.app_state where key = $1", [KEY]); return { liste: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const paritaet = async () => (await q("select public.kvs_dokumente_paritaet() p"))[0].p;
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, d] of [[MASTER, "master"], [CHEFIN, "chefin"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@d3.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'disposition', $3, $3)", [id, d + "@d3.test", d]);
  }
  await spiegel(true);
  await q("insert into public.app_state (key, value, version) values ($1, $2, $3), ('demo:state:dokumente', $2, $3)", [KEY, JSON.stringify(DOKS), V0]);
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-28 D2 · CAS je Fiche", () => {
  it("la migration est là et rejouable ; le miroir est daté", async () => {
    expect(migrationsListe()).toContain(NEU);
    await spielen(db, NEU);
    expect((await q("select count(*)::int n from public.ausgangsdokumente where id like 'dok-c-%' and kv_version = $1", [V0]))[0].n).toBe(4);
  });

  it("① Gegenprobe alt (Standard) : deux comptes, deux fiches, même version lue → la seconde kollision", async () => {
    await modus(null);
    await inTx(async () => {
      expect(await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0)).toEqual({ ok: true, version: V0 + 1 });
      expect(await setzen(MASTER, geaendert("dok-c-c", { zustand: "gesendet" }), V0)).toEqual({ ok: false, grund: "kollision" });
      expect(await entfernen(MASTER, ["dok-c-c"], V0)).toEqual({ ok: false, grund: "kollision" });
    });
    for (const m of ["schluessel", "irgendwas"]) {
      await modus(m);
      await inTx(async () => {
        await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0);
        expect((await setzen(MASTER, geaendert("dok-c-c", { zustand: "gesendet" }), V0)).ok, m).toBe(false);
      });
    }
  });

  it("② fiche : deux comptes, deux fiches → 0 collision, les deux changements restent, parité 0", async () => {
    await modus("fiche");
    await inTx(async () => {
      const b = geaendert("dok-c-b", { zustand: "gesendet", felder: { anr: { wert: "B" } } });
      const c = geaendert("dok-c-c", { zustand: "unterschrieben" });
      expect(await setzen(CHEFIN, b, V0)).toEqual({ ok: true, version: V0 + 1 });
      expect(await setzen(MASTER, c, V0)).toEqual({ ok: true, version: V0 + 2, cas: "fiche" });
      const { liste, v } = await zeile();
      expect(v).toBe(V0 + 2);
      expect(liste.map((d) => d.id)).toEqual(DOKS.map((d) => d.id));       // ordre et nombre gardés
      expect(liste.find((d) => d.id === "dok-c-b")).toEqual(b);
      expect(liste.find((d) => d.id === "dok-c-c")).toEqual(c);
      expect(await paritaet()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
      // le même compte enchaîne sur la version rendue, sans relire
      expect(await setzen(MASTER, { ...c, zustand: "archiviert" }, V0 + 2)).toEqual({ ok: true, version: V0 + 3 });
    });
  });

  it("③ fiche : même fiche → kollision", async () => {
    await modus("fiche");
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0);
      expect(await setzen(MASTER, geaendert("dok-c-b", { zustand: "archiviert" }), V0)).toEqual({ ok: false, grund: "kollision" });
      expect((await zeile()).liste.find((d) => d.id === "dok-c-b").zustand).toBe("gesendet");
    });
  });

  it("③ fiche : même chaîne — version voisine changée, ou née → kollision (Ketten)", async () => {
    await modus("fiche");
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-a2", { zustand: "gesendet" }), V0);
      expect((await setzen(MASTER, geaendert("dok-c-a", { zustand: "archiviert" }), V0)).ok).toBe(false);
    });
    await inTx(async () => {
      await setzen(CHEFIN, fiche("dok-c-a3", { wurzel: "dok-c-a", vorgaenger: "dok-c-a2", version: 3 }), V0);
      expect((await setzen(MASTER, geaendert("dok-c-a2", { zustand: "archiviert" }), V0)).ok).toBe(false);
      expect((await setzen(MASTER, geaendert("dok-c-a", { zustand: "archiviert" }), V0)).ok).toBe(false);
    });
  });

  it("③ fiche : Nummern et structure (Kasten, A-Nummer, version, wurzel) → kollision ; fiche NÉE → kollision", async () => {
    await modus("fiche");
    for (const extra of [{ baustelle: "2026-10-26|5" }, { akte: "A-9" }, { anr: "X" }, { version: 7 }, { wurzel: "dok-c-a" }, { zeitraum: null }]) {
      await inTx(async () => {
        await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0);
        expect((await setzen(MASTER, geaendert("dok-c-c", extra), V0)).ok, JSON.stringify(extra)).toBe(false);
      });
    }
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0);
      expect((await setzen(MASTER, fiche("dok-c-neu"), V0)).ok).toBe(false);
    });
  });

  it("③ fiche : miroir éteint, erreur de miroir depuis la quittance, demo: → kollision", async () => {
    await modus("fiche");
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0);
      await spiegel(false);
      expect((await setzen(MASTER, geaendert("dok-c-c", { zustand: "gesendet" }), V0)).ok).toBe(false);
    });
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0);
      await q(`insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
               values ('dokumente', $1, $2, 'x', 'XX000', 'probe')`, [KEY, V0 + 1]);
      expect((await setzen(MASTER, geaendert("dok-c-c", { zustand: "gesendet" }), V0)).ok).toBe(false);
    });
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), V0, "demo:state:dokumente");
      expect((await setzen(MASTER, geaendert("dok-c-c", { zustand: "gesendet" }), V0, "demo:state:dokumente")).ok).toBe(false);
    });
  });

  it("④ dokumente_entfernen : deux fiches → passe (cas fiche) ; chaîne touchée → kollision", async () => {
    await modus("fiche");
    await inTx(async () => {
      const b = geaendert("dok-c-b", { zustand: "gesendet" });
      await setzen(CHEFIN, b, V0);
      const r = await entfernen(MASTER, ["dok-c-c"], V0);
      expect(r).toEqual({ ok: true, version: V0 + 2, entfernt: ["dok-c-c"], cas: "fiche" });
      const { liste } = await zeile();
      expect(liste.map((d) => d.id)).toEqual(["dok-c-a", "dok-c-a2", "dok-c-b"]);
      expect(liste.find((d) => d.id === "dok-c-b")).toEqual(b);
      expect(await paritaet()).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    });
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-a", { zustand: "gesendet" }), V0);
      expect(await entfernen(MASTER, ["dok-c-a2"], V0)).toEqual({ ok: false, grund: "kollision" });
      expect((await zeile()).liste).toHaveLength(4);
    });
  });

  // ---- PRÜFER-4, Vorab-Durchsicht 6493183966 ----------------------------------------------
  it("R① tout chemin qui change une fiche lève son kv_version → l'autre, sur l'ancienne version, kollision", async () => {
    await modus("fiche");
    const kvv = async (id) => Number((await q("select kv_version from public.ausgangsdokumente where id = $1", [id]))[0].kv_version);
    // a) la liste ENTIÈRE (PATCH du client, sous sa RLS et ses gardes)
    await inTx(async () => {
      const liste = DOKS.map((d) => (d.id === "dok-c-c" ? { ...d, zustand: "gesendet" } : d));
      await als(CHEFIN, () => q("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3", [JSON.stringify(liste), KEY, V0]));
      expect(await kvv("dok-c-c")).toBe(V0 + 1);
      expect(await kvv("dok-c-b"), "une fiche inchangée garde sa date").toBe(V0);
      expect(await setzen(MASTER, geaendert("dok-c-c", { zustand: "archiviert" }), V0)).toEqual({ ok: false, grund: "kollision" });
      expect((await setzen(MASTER, geaendert("dok-c-b", { zustand: "archiviert" }), V0)).ok, "l'autre fiche passe").toBe(true);
    });
    // b) le service (sans claims : migration, Werkzeug) — même datation
    await inTx(async () => {
      const liste = DOKS.map((d) => (d.id === "dok-c-c" ? { ...d, felder: { anr: { wert: "S" } } } : d));
      await q("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
      expect(await kvv("dok-c-c")).toBe(V0 + 1);
      expect((await setzen(MASTER, geaendert("dok-c-c", { zustand: "archiviert" }), V0)).ok).toBe(false);
    });
    // c) la porte elle-même (raccourci josan.dokument_teil) — datée aussi
    await inTx(async () => {
      await setzen(CHEFIN, geaendert("dok-c-c", { zustand: "gesendet" }), V0);
      expect(await kvv("dok-c-c")).toBe(V0 + 1);
      expect((await setzen(MASTER, geaendert("dok-c-c", { zustand: "archiviert" }), V0)).ok).toBe(false);
    });
  });

  it("R③ une fiche ANCIENNE du KV (champs absents, wurzel vide) et la même normalisée par le client : pas de fausse collision", async () => {
    await modus("fiche");
    const alt = { id: "dok-c-alt", wurzel: "", vorlage: "LNW-FWD", zustand: "Entwurf", felder: {} };   // pas de version, modellVersion, sids, kunde, akte…
    const norm = { id: "dok-c-alt", wurzel: "dok-c-alt", vorgaenger: null, version: 1, modellVersion: 1, vorlage: "LNW-FWD", vorlageVersion: "",
      akte: null, anr: null, baustelle: null, kunde: null, sids: null, zeitraum: null, zustand: "gesendet", felder: {} };
    await inTx(async () => {
      await q("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([...DOKS, alt]), KEY]);
      const v = (await zeile()).v;
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "gesendet" }), v);
      expect(await setzen(MASTER, norm, v)).toMatchObject({ ok: true, cas: "fiche" });
      // une VRAIE différence de structure reste une collision
      const v2 = (await zeile()).v;
      await setzen(CHEFIN, geaendert("dok-c-b", { zustand: "archiviert" }), v2);
      expect((await setzen(MASTER, { ...norm, baustelle: "2026-10-26|9" }, v2)).ok).toBe(false);
    });
  });

  it("R④ la chaîne se cherche par un index (pas de parcours de la table)", async () => {
    const idx = await q("select indexdef from pg_indexes where tablename = 'ausgangsdokumente' and indexname = 'ausgangsdokumente_kette_idx'");
    expect(idx).toHaveLength(1);
    await inTx(async () => {
      await q("set local enable_seqscan = off");
      const plan = (await q(`explain select 1 from public.ausgangsdokumente d
        where public.ext28_dokument_kette_wurzel(d.id, d.daten) = 'dok-c-a'`)).map((r) => r["QUERY PLAN"]).join("\n");
      expect(plan).toMatch(/ausgangsdokumente_kette_idx/);
    });
  });

  it("⑤ aucun droit ne change ; les portes restent SECURITY INVOKER", async () => {
    const rp = async () => (await q("select count(*)::int n, md5(string_agg(rolle || ':' || permission, ',' order by rolle, permission)) h from public.role_permissions"))[0];
    const pol = async () => (await q("select md5(string_agg(policyname || coalesce(qual, '') || coalesce(with_check, ''), ',' order by policyname)) h from pg_policies where tablename in ('app_state', 'ausgangsdokumente')"))[0];
    const a = [await rp(), await pol()];
    await spielen(db, NEU);
    expect([await rp(), await pol()]).toEqual(a);
    const sec = await q("select proname, prosecdef from pg_proc where proname in ('dokument_setzen', 'dokumente_entfernen') order by proname");
    expect(sec).toEqual([{ proname: "dokument_setzen", prosecdef: false }, { proname: "dokumente_entfernen", prosecdef: false }]);
  });
});
