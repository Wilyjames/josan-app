// ============================================================
//  T20 (12.11.2026) — LES ARCHIVES DE JOUR DU JOURNAL QUITTENT app_state.
//  Migration 20261112402120 jouée dans PGlite avec toute la chaîne ; le
//  Verlauf (src/lib/verlauf.js) lit ce PGlite par une doublure de
//  window.storage et de supabase.rpc. DONNÉES INVENTÉES.
//   ① lecture du Verlauf identique : AUS, AN avant le geste, AN après le geste
//      (archive entière, bornée par période, ciblée) ;
//   ② volume app_state en baisse après le geste, mesuré avant/après ;
//   ③ le geste est refusé sous AUS ; aucun DELETE possible dans l'archive ;
//      la copie (cron) ne remplace jamais une archive par un renvoi.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261112402120_t20_verlauf_archiv_tabelle.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

vi.mock("../../supabase.js", () => ({
  supabase: {
    async rpc(name, a = {}) {
      if (name === "verlauf_archiv_tage_lesen") {
        try {
          await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
          await db.exec("set role authenticated");
          try {
            const rows = await q("select key, value from public.verlauf_archiv_tage_lesen($1, $2, $3)",
              [a.p_von ?? null, a.p_bis ?? null, a.p_jetons ?? null]);
            return { data: rows, error: null };
          } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
        } catch (e) { return { data: null, error: { code: "42883", message: String(e.message) } }; }
      }
      if (name === "app_state_schreibbar") return { data: true, error: null };
      return { data: null, error: { code: "PGRST202", message: "absent du banc : " + name } };
    },
  },
}));

const TAG = "state:eventlog_archiv_tag_";
const ADMIN = "00000000-0000-4000-8000-00000000f201";
const eintrag = (i, ts, extra = {}) => ({ id: "t20-" + i, ts, domaene: i % 2 ? "planung" : "personal",
  aktion: i % 7 ? "schicht_bestaetigt" : "eintrag_richtiggestellt", akteur: "Rolle " + (i % 5),
  ref: i % 7 ? { tag: i % 7 } : { korrigiert: "t20-" + (i - 1) }, details: { notiz: "Zeile " + i + " ".repeat(400) } });
const tag = (n) => new Date(Date.UTC(2026, 8, 1) + n * 86400000).toISOString().slice(0, 10);

function doublure() {
  const lokal = new Map();
  globalThis.localStorage = { get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, v) => lokal.set(k, String(v)), removeItem: (k) => lokal.delete(k) };
  const zeilen = (rows) => ({ zeilen: rows.map((r) => ({ key: r.key, value: r.value })), abgeschnitten: false });
  const storage = {
    PRAEFIX_MAX: 20000,
    async get(key) { const [r] = await q("select value from public.app_state where key = $1", [key]); return r ? { value: r.value, version: 1, da: true } : null; },
    async set() { throw new Error("T20 : le banc ne doit rien écrire"); },
    async getPraefix(p) { return zeilen(await q("select key, value from public.app_state where starts_with(key, $1) order by key", [p])); },
    async getBereich(p, a, b) { return zeilen(await q("select key, value from public.app_state where key >= $1 and key <= $2 order by key", [p + a, p + b])); },
    async getPraefixMit(p, j) { return zeilen(await q("select key, value from public.app_state where starts_with(key, $1) and exists (select 1 from unnest($2::text[]) x where strpos(value, x) > 0) order by key", [p, j])); },
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true }, localStorage: globalThis.localStorage };
}

let V, BF;
async function lesen() {
  V._torPauseFuerBank?.();
  const alles = await V.verlaufArchiv();
  const periode = await V.verlaufArchiv(null, { von: tag(3), bis: tag(5) });
  const gezielt = await V.verlaufArchivGezielt({ aktionen: ["eintrag_richtiggestellt"], ids: ["t20-12"] });
  const j = (a) => JSON.stringify({ a: [...a], u: !!a.unvollstaendig });
  return { alles: j(alles), periode: j(periode), gezielt: j(gezielt), n: alles.length };
}
const schalter = (an) => BF._readFromFuerBank(an ? { "verlauf:archiv_tabelle": "an", "verlauf:kv": "aus", verlauf: "kv" } : { "verlauf:kv": "aus", verlauf: "kv" });
const kvOctets = async () => Number((await q(`select coalesce(sum(octet_length(value)),0)::bigint n from public.app_state where key like 'state:eventlog\\_archiv\\_tag\\_%'`))[0].n);
const appStateOctets = async () => Number((await q("select coalesce(sum(octet_length(value)),0)::bigint n from public.app_state"))[0].n);
const readFrom = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(o)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste).toContain(MIG);
  for (const f of liste) await spielen(db, f);
  await spielen(db, MIG);   // deux fois : rejouable
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t20.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, rolle, name) values ($1, 'admin@t20.test', 'dispo', 'administrator', 'Rolle Admin')", [ADMIN]);
  for (let d = 0; d < 12; d++) {
    const w = []; for (let i = 0; i < 6; i++) w.push(eintrag(d * 6 + i, tag(d) + "T0" + i + ":00:00.000Z"));
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [TAG + tag(d), JSON.stringify(w)]);
  }
  await q("insert into public.app_state (key, value) values ('state:eventlog_archiv', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify([eintrag(9001, "2026-08-01T10:00:00.000Z")])]);
  doublure();
  BF = await import("../../data/backendFlag.js");
  V = await import("../../lib/verlauf.js");
}, 240000);
afterAll(async () => { await db?.close(); delete globalThis.window; delete globalThis.localStorage; });

describe("T20 — archive de jour hors d'app_state", () => {
  let aus;
  it("① AUS lit app_state ; AN avant le geste lit la même chose", async () => {
    schalter(false); aus = await lesen();
    expect(aus.n).toBe(12 * 6 + 1);
    await q("select public.eventlog_kv_tage_archivieren(true)");
    schalter(true);
    expect(await lesen()).toEqual(aus);
  });

  it("③ le geste est refusé sous AUS, et à blanc ne touche rien", async () => {
    const vor = await kvOctets();
    await readFrom({ verlauf: "kv", "verlauf:kv": "aus" });
    await expect(q("select public.eventlog_kv_tage_auslagern(true)")).rejects.toThrow(/verlauf:archiv_tabelle/);
    const blanc = (await q("select public.eventlog_kv_tage_auslagern() r"))[0].r;
    expect(blanc).toMatchObject({ angewendet: false, auslagerbar: 12, ausgelagert: 0, nicht_gesichert: 0 });
    expect(await kvOctets()).toBe(vor);
  });

  it("② le geste sous AN : volume app_state en baisse, lecture identique (AN)", async () => {
    const vorTage = await kvOctets(), vorGesamt = await appStateOctets();
    await readFrom({ verlauf: "kv", "verlauf:kv": "aus", "verlauf:archiv_tabelle": "an" });
    const r = (await q("select public.eventlog_kv_tage_auslagern(true) r"))[0].r;
    expect(r.ausgelagert).toBe(12);
    const nachTage = await kvOctets(), nachGesamt = await appStateOctets();
    console.log(`[T20] tranches app_state : ${vorTage} → ${nachTage} octets ; app_state entier : ${vorGesamt} → ${nachGesamt}`);
    expect(nachTage).toBeLessThan(vorTage / 10);
    expect(vorGesamt - nachGesamt).toBe(vorTage - nachTage);
    schalter(true);
    expect(await lesen()).toEqual(aus);
  });

  it("③ archive : aucun DELETE ; la copie (cron) ne remplace pas par un renvoi", async () => {
    await expect(q("delete from archiv.eventlog_kv_tage")).rejects.toThrow(/aucun DELETE/);
    const avant = await q("select key, md5 from archiv.eventlog_kv_tage order by key");
    await q("select public.eventlog_kv_tage_archivieren(true)");
    expect(await q("select key, md5 from archiv.eventlog_kv_tage order by key")).toEqual(avant);
    expect(await q("select count(*)::int n from archiv.eventlog_kv_tage where value like '{\"t20_ausgelagert\"%'")).toEqual([{ n: 0 }]);
  });

  it("④ le cron de copie est déclaré, sans éviction ; aucune fonction de la migration ne contient DELETE", () => {
    const sql = fs.readFileSync("supabase/migrations/" + MIG, "utf8").replace(/--.*$/gm, "");
    expect(sql).toMatch(/cron\.schedule\('verlauf-archiv-tage', '[^']+',\s*'select public\.eventlog_kv_tage_archivieren\(true\)'\)/);
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\btruncate\b/i);
  });
});
