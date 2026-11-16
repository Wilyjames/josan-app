// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-03 : migration 20261111421300,
//  interrupteur read_from["chantier:spiegel_fest"] (AUS). Les 11 tables miroir /
//  archive du chantier ne s'écrivent plus en REST direct quand c'est AN
//  (sauf sonder.vollzugriff) ; AUS = aujourd'hui, à l'identique ; les portes
//  SECURITY DEFINER (archivage d'une version, miroir kvs_*) écrivent toujours.
//  Deux mondes : SANS la migration (avant) et AVEC. 16 rôles. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111421300_s_chantier_spiegel_schreiben_fest_schalter.sql";
const TAFELN = ["dokumente_versionen", "ausgangsdokumente", "baustellen_fotos", "datei_bearbeitung", "dokument_archiv", "dokumentregister",
  "dokumentregister_zeiger", "dokumentkatalog", "ln_postfach_abschluesse", "dokumentationen", "dokumentation_gliederung"];
const ALLE = Object.keys(KONTEN);
const K = "state:dokumente";
const DOKS = [
  { id: "f1", wurzel: "f1", version: 1, vorlage: "ln", zustand: "Entwurf", felder: { t: "EINS" } },
  { id: "f2", wurzel: "f1", vorgaenger: "f1", version: 2, vorlage: "ln", zustand: "Entwurf", felder: { t: "ZWEI" } },
];
let alt, neu;

async function fuellen(db) {
  // décor de données seulement : les CHECK de forme (kw, richtung, json…) n'ont rien à voir avec la RLS jugée ici
  for (const t of TAFELN) for (const c of (await db.query(`select conname from pg_constraint where conrelid = $1::regclass and contype = 'c'`, ["public." + t])).rows)
    await db.exec(`alter table public.${t} drop constraint ${c.conname}`);
  await db.exec("set session_replication_role = replica");
  for (const t of TAFELN) {
    const cols = (await db.query(`select column_name c, data_type y from information_schema.columns
      where table_schema = 'public' and table_name = $1 and is_nullable = 'NO' and column_default is null`, [t])).rows;
    const FEST = { rolle: "'betrifft'", ziel_art: "'person'" };
    const wert = (c) => (FEST[c.c] ? FEST[c.c] : /uuid/.test(c.y) ? "gen_random_uuid()" : /int|numeric/.test(c.y) ? "1" : /bool/.test(c.y) ? "false"
      : /json/.test(c.y) ? "'{}'::jsonb" : /time|date/.test(c.y) ? "now()" : /ARRAY/.test(c.y) ? "'{}'" : `'erfunden-${t}'`);
    await db.exec(`insert into public.${t} (${cols.map((c) => c.c).join(", ")}) values (${cols.map(wert).join(", ")})`);
  }
  await db.exec("set session_replication_role = origin");
  await db.query("insert into public.app_state (key, value) values ($1, $2)", [K, JSON.stringify(DOKS)]);
}
/** Ce que `wer` efface / modifie par REST, table par table (transaction annulée) : nombre de lignes ou SQLSTATE. */
async function probe(db, wer) {
  const o = {};
  for (const t of TAFELN) {
    o[t] = await als(db, wer, async () => {
      await db.exec("begin");
      try {
        const d = (await db.query(`delete from public.${t}`)).affectedRows;
        return `del:${d}`;
      } catch (e) { return e.code; } finally { await db.exec("rollback"); }
    });
  }
  return o;
}
async function matrix(db) { const m = {}; for (const w of ALLE) m[w] = await probe(db, w); return m; }
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"chantier:spiegel_fest": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"chantier:spiegel_fest": "an"}'::jsonb`
  : "update public.app_config set value = value - 'chantier:spiegel_fest' where key = 'read_from'");

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await fuellen(alt); await fuellen(neu);
}, 240000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-03 · miroirs et archive du chantier : pas d'écriture REST directe (interrupteur AUS)", () => {
  it("AVANT (monde SANS 421300) : constat — combien de profils effacent chaque table", async () => {
    const m = await matrix(alt);
    const zahl = Object.fromEntries(TAFELN.map((t) => [t, ALLE.filter((w) => m[w][t] === "del:1").length]));
    console.log("[S-CHANTIER-03] avant, profils qui effacent :", JSON.stringify(zahl));
    expect(zahl.dokumente_versionen).toBe(10);
    expect(zahl.dokumentationen).toBeGreaterThanOrEqual(14);
  });
  it("AUS (défaut) : identique à aujourd'hui, 11 tables × 16 rôles", async () => {
    expect((await neu.query("select public.chantier_spiegel_fest_an() x")).rows[0].x).toBe(false);
    expect(await matrix(neu)).toEqual(await matrix(alt));
  });
  it("AN : seuls master et chefin (sonder.vollzugriff) écrivent encore en direct ; la lecture ne change pas", async () => {
    const lesen = async () => { const o = {}; for (const w of ALLE) o[w] = await als(neu, w, async () => { const r = {}; for (const t of TAFELN) r[t] = (await neu.query(`select count(*)::int n from public.${t}`)).rows[0].n; return r; }); return o; };
    const vorher = await lesen();
    await schalter(neu, true);
    try {
      const m = await matrix(neu);
      for (const w of ALLE) for (const t of TAFELN) {
        if (["master", "chefin"].includes(w)) expect(m[w][t], `${w} ${t}`).toBe("del:1");
        else expect(m[w][t], `${w} ${t}`).toBe("del:0");
      }
      expect(await lesen()).toEqual(vorher);
    } finally { await schalter(neu, false); }
  });
  it("AN : la porte SECURITY DEFINER d'archivage (dokument_version_archivieren) écrit toujours l'archive (lnb)", async () => {
    await schalter(neu, true);
    try {
      const r = await als(neu, "lnb", async () => {
        await neu.exec("begin");
        try {
          const v = (await neu.query("select version from public.app_state where key = $1", [K])).rows[0].version;
          const ok = (await neu.query("select public.dokument_version_archivieren($1, 'f1', $2) r", [K, v])).rows[0].r.ok;
          const n = (await neu.query("select count(*)::int n from public.dokumente_versionen where id = 'f1'")).rows[0].n;
          return { ok, n };
        } finally { await neu.exec("rollback"); }
      });
      expect(r).toEqual({ ok: true, n: 1 });
    } finally { await schalter(neu, false); }
  });
  it("la migration se rejoue sans erreur, garde l'interrupteur, et ne remplace pas une policy étrangère", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    await neu.exec("begin");
    try {
      await neu.exec(SQL); await neu.exec(SQL);
      expect((await neu.query("select count(*)::int n from pg_policies where schemaname = 'public' and policyname like '%_schreiben' and qual like '%chantier_spiegel_fest_an%'")).rows[0].n).toBe(11);
      await neu.exec("drop policy dokumentkatalog_schreiben on public.dokumentkatalog; create policy dokumentkatalog_schreiben on public.dokumentkatalog for all to authenticated using (false)");
      await neu.exec(SQL);
      expect((await neu.query("select qual from pg_policies where policyname = 'dokumentkatalog_schreiben'")).rows[0].qual).toBe("false");
    } finally { await neu.exec("rollback"); }
    expect((await neu.query("select has_function_privilege('anon', 'public.chantier_spiegel_fest_an()', 'execute') x")).rows[0].x).toBe(false);
  });
});
