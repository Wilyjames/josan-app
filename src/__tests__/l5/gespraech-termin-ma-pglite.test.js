// ============================================================
//  M9 (30.11.2026) · C24 — le rendez-vous d'un Gespräch de MITARBEITER (20261130170300), sous
//  read_from["antraege:gespraech_termin_ma_1130"] = "an". Vrai Postgres (PGlite), toutes les migrations, la
//  migration jouée APRÈS les droits de table de Supabase (comme en prod : ses revoke tiennent alors).
//   ① AUS (défaut) : la porte refuse, rien n'est écrit ;
//   ② un décideur (Tom, teamleiter : sonder.antrag_sonstige) pose le Termin ; le MA demandeur le lit, un autre MA
//      et un autre bureau ne le lisent pas ; personne ne lit la table en direct ;
//   ③ un non-décideur (Eva, einsatzleiter ; le MA lui-même ; anon) est refusé ;
//   ④ un Gespräch non « genehmigt », absent, d'un autre type, ou sans compte MA : refusé ;
//   ⑤ un rejeu ne double rien (ni ligne, ni cloche) ;
//   ⑥ la cloche part chez le MA, sans le Thema : « Gesprächstermin am JJ.MM.AAAA HH:MM » (heure de Berlin) ;
//   ⑦ l'inverse (supabase/rollback) rend le catalogue d'avant, octet pour octet.
//  ROUGE sans la migration (porte absente), VERT avec. Comptes, demandes, Thema INVENTÉS (décor team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { MANIFEST_SQL } from "../../../scripts/db-manifest.mjs";

const MIG = "20261130170300_gespraech_termin_ma.sql";
const INV = path.join(process.cwd(), "supabase/rollback/20261130170300_gespraech_termin_ma_inverse.sql");
const T = KONTEN;
const THEMA = "Thema privat erfunden Gehalt";
let db, vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const abdruck = async () => { const o = {}; for (const { s, k, v } of await q(MANIFEST_SQL)) o[`${s}:${k}`] = v; return o; };
const schalter = (an) => q(`update public.app_config set value = ${an ? "value || '{\"antraege:gespraech_termin_ma_1130\": \"an\"}'::jsonb" : "value - 'antraege:gespraech_termin_ma_1130'"} where key = 'read_from'`);
const anlegen = (wer, id, beginn, ende = null, ort = null) => als(db, wer, () => eins(db, "select public.gespraech_termin_ma_anlegen($1, $2::timestamptz, $3::timestamptz, $4) as r", [id, beginn, ende, ort]));
const lesen = (wer) => als(db, wer, () => q("select * from public.gespraech_termine_lesen()"));
const zeilen = async (aid) => (await eins(db, "select count(*)::int n from public.gespraech_termine where antrag_id = $1", [aid])).n;
const glocken = () => q("select empfaenger_id, typ, prioritaet::text p, titel, text, ziel, quelle_id, absender_id from public.notifications where typ = 'gespraech_termin' order by quelle_id");
// un jour à venir, 23:30 à Berlin (l'instant et le texte attendus, calculés par Intl, jamais à la main)
const tag = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
const berlin = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)).replace(",", "");
const G = (id, extra = {}) => ({ id, typ: "gespraech", name: "Anna Arndt", maId: "anna-a", status: "genehmigt", detail: THEMA, grund: THEMA, erstellt: "2026-11-30T08:00:00Z", ...extra });
const ANTRAEGE = [
  G("gma-1"), G("gma-2"), G("gma-rejeu"),
  G("gma-offen", { status: "eingereicht" }), G("gma-ab", { status: "abgelehnt" }),
  G("gma-ohne", { maId: undefined }), G("gma-fremd", { maId: "niemand-x" }), G("gma-weg", { deletedAt: "2026-11-29T10:00:00Z" }),
  { id: "u-1", typ: "urlaub", name: "Anna Arndt", maId: "anna-a", status: "genehmigt", von: "2027-04-05", bis: "2027-04-06" },
];

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  vorher = await abdruck();
  if (migrationsListe().includes(MIG)) await spielen(db, MIG);
  await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ANTRAEGE)]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("C24 · le Gesprächstermin d'un MA — la porte serveur", () => {
  it("① AUS (défaut) : la porte refuse (55000), rien n'est écrit", async () => {
    expect(migrationsListe()).toContain(MIG);
    expect(await code(anlegen("tom", "gma-1", `${tag(10)}T10:00:00+01:00`))).toBe("55000");
    expect(await zeilen("gma-1")).toBe(0);
    expect(await glocken()).toHaveLength(0);
  });

  it("② un décideur pose le Termin ; le MA demandeur le lit, un autre MA et un autre bureau non", async () => {
    await schalter(true);
    const beginn = new Date(`${tag(10)}T22:30:00Z`).toISOString();
    expect((await anlegen("tom", "gma-1", beginn, new Date(Date.parse(beginn) + 3600e3).toISOString(), "  Büro   Nord ")).r).toBe("gs-gma-1");
    const z = await eins(db, "select ma_profil, von, beginn, ende, ort from public.gespraech_termine where id = 'gs-gma-1'");
    expect(z).toMatchObject({ ma_profil: T.anna.sub, von: T.tom.sub, ort: "Büro Nord" });
    expect(new Date(z.beginn).toISOString()).toBe(beginn);
    const anna = await lesen("anna");
    expect(anna).toHaveLength(1);
    expect(anna[0]).toMatchObject({ id: "gs-gma-1", antrag_id: "gma-1", ort: "Büro Nord", abgesagt: false, eigene: false, mit_name: "Tom Leiter" });
    expect((await lesen("tom")).map((x) => [x.id, x.eigene])).toEqual([["gs-gma-1", true]]);
    expect(await lesen("ben")).toEqual([]);
    expect(await lesen("eva")).toEqual([]);
    // la table ne se lit qu'à travers la porte
    expect(await code(als(db, "anna", () => q("select * from public.gespraech_termine")))).toBe("42501");
    expect(await code(als(db, "tom", () => q("insert into public.gespraech_termine (id, antrag_id, ma_profil, von, beginn) values ('gs-xxx', 'x', $1, $2, now())", [T.ben.sub, T.tom.sub])))).toBe("42501");
    expect(await code(als(db, null, () => q("select * from public.gespraech_termine_lesen()")))).toBe("42501");
  });

  it("③ un non-décideur est refusé : einsatzleiter, le MA lui-même, anon", async () => {
    const b = new Date(`${tag(11)}T09:00:00Z`).toISOString();
    expect(await code(anlegen("eva", "gma-2", b))).toBe("42501");
    expect(await code(anlegen("anna", "gma-2", b))).toBe("42501");
    expect(await code(anlegen("ben", "gma-2", b))).toBe("42501");
    expect(await code(anlegen(null, "gma-2", b))).toBe("42501");
    expect(await zeilen("gma-2")).toBe(0);
  });

  it("④ non genehmigt, absent, archivé, autre type, sans compte MA : refusé ; bornes de temps", async () => {
    const b = new Date(`${tag(12)}T09:00:00Z`).toISOString();
    expect(await code(anlegen("tom", "gma-offen", b))).toBe("22023");
    expect(await code(anlegen("tom", "gma-ab", b))).toBe("22023");
    expect(await code(anlegen("tom", "gibt-es-nicht", b))).toBe("P0002");
    expect(await code(anlegen("tom", "gma-weg", b))).toBe("P0002");
    expect(await code(anlegen("tom", "u-1", b))).toBe("P0002");
    expect(await code(anlegen("tom", "gma-ohne", b))).toBe("P0002");
    expect(await code(anlegen("tom", "gma-fremd", b))).toBe("P0002");
    expect(await code(anlegen("tom", "gma-2", "2020-01-01T10:00:00Z"))).toBe("22023");
    expect(await code(anlegen("tom", "gma-2", b, b))).toBe("22023");                                       // fin = début
    expect(await code(anlegen("tom", "gma-2", b, null, "x".repeat(61)))).toBe("22023");
    expect(await q("select antrag_id from public.gespraech_termine order by 1")).toEqual([{ antrag_id: "gma-1" }]);
  });

  it("⑤ un rejeu ne double rien : même id, ni seconde ligne, ni seconde cloche, l'heure d'abord posée reste", async () => {
    const b1 = new Date(`${tag(13)}T08:00:00Z`).toISOString();
    expect((await anlegen("tom", "gma-rejeu", b1)).r).toBe("gs-gma-rejeu");
    expect((await anlegen("tom", "gma-rejeu", b1)).r).toBe("gs-gma-rejeu");
    expect((await anlegen("tom", "gma-rejeu", new Date(`${tag(14)}T08:00:00Z`).toISOString())).r).toBe("gs-gma-rejeu");
    expect(await zeilen("gma-rejeu")).toBe(1);
    expect(new Date((await eins(db, "select beginn from public.gespraech_termine where id = 'gs-gma-rejeu'")).beginn).toISOString()).toBe(b1);
    expect((await glocken()).filter((g) => g.quelle_id === "gespraech-termin:gs-gma-rejeu")).toHaveLength(1);
  });

  it("⑥ la cloche part chez le MA demandeur, sans le Thema : « Gesprächstermin am <jour> <heure> » de Berlin", async () => {
    const g = await glocken();
    expect(g.map((x) => x.empfaenger_id)).toEqual([T.anna.sub, T.anna.sub]);
    const eins1 = g.find((x) => x.quelle_id === "gespraech-termin:gs-gma-1");
    const beginn = new Date(`${tag(10)}T22:30:00Z`).toISOString();
    expect(eins1).toMatchObject({ typ: "gespraech_termin", p: "wichtig", titel: `Gesprächstermin am ${berlin(beginn)}`, text: null, ziel: { tab: "antr" }, absender_id: T.tom.sub });
    expect(eins1.titel).toMatch(/^Gesprächstermin am \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$/);
    for (const x of g) expect(JSON.stringify(x)).not.toMatch(/Thema|privat|Gehalt|erfunden/);
    expect(JSON.stringify(await q("select * from public.gespraech_termine"))).not.toMatch(/Thema|privat|Gehalt/);
  });

  it("⑥b l'heure de Berlin dans la cloche : hiver 23:30 (= 22:30Z), été 23:30 (= 21:30Z)", async () => {
    expect((await eins(db, "select to_char(timestamptz '2026-12-15T22:30:00Z' at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') r")).r).toBe("15.12.2026 23:30");
    expect((await eins(db, "select to_char(timestamptz '2027-07-15T21:30:00Z' at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') r")).r).toBe("15.07.2027 23:30");
    expect((await glocken())[0].titel.endsWith(" 23:30")).toBe(true);
  });

  it("droits : SECURITY DEFINER, search_path vide, ni public ni anon ; authenticated et service_role exécutent", async () => {
    const f = await q(`select p.proname, p.prosecdef, p.proconfig::text c,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('service_role', p.oid, 'execute') srv
      from pg_proc p where p.proname in ('gespraech_termin_ma_anlegen', 'gespraech_termine_lesen') order by 1`);
    expect(f).toEqual([
      { proname: "gespraech_termin_ma_anlegen", prosecdef: true, c: '{"search_path=\\"\\""}', anon: false, auth: true, srv: true },
      { proname: "gespraech_termine_lesen", prosecdef: true, c: '{"search_path=\\"\\""}', anon: false, auth: true, srv: true },
    ]);
    expect(await q("select relrowsecurity r from pg_class where oid = 'public.gespraech_termine'::regclass")).toEqual([{ r: true }]);
    expect(await q("select count(*)::int n from pg_policies where tablename = 'gespraech_termine'")).toEqual([{ n: 0 }]);
    expect(await q("select klasse from public.tabellen_klassen where tabelle = 'gespraech_termine'")).toEqual([{ klasse: "betrieb" }]);
  });

  it("⑦ l'inverse rend le catalogue d'avant la migration, octet pour octet (et rejoué, rien ne casse)", async () => {
    // M9 (30.11) : avec des Termine posés, l'inverse refuse et ne touche à rien (hier : il partait avec les lignes)
    await db.exec("insert into public.gespraech_termine (id, antrag_id, ma_profil, von, beginn) select 'gs-banc-inv', 'banc-inv', p.id, p.id, now() from public.profiles p limit 1 on conflict do nothing");
    expect(await q("select count(*)::int > 0 n from public.gespraech_termine")).toEqual([{ n: true }]);
    await expect(db.exec(fs.readFileSync(INV, "utf8"))).rejects.toThrow(/inverse refusé/);
    expect(await q("select count(*)::int n from public.tabellen_klassen where tabelle = 'gespraech_termine'")).toEqual([{ n: 1 }]);
    await db.exec("delete from public.gespraech_termine");   // décor du banc : la coordination a tranché, table vide
    await db.exec(fs.readFileSync(INV, "utf8"));
    await db.exec(fs.readFileSync(INV, "utf8"));
    const nachher = await abdruck();
    const diff = [...new Set([...Object.keys(vorher), ...Object.keys(nachher)])].filter((k) => vorher[k] !== nachher[k]);
    expect(diff).toEqual([]);
    expect(await q("select count(*)::int n from public.tabellen_klassen where tabelle = 'gespraech_termine'")).toEqual([{ n: 0 }]);
    // rejouée après l'inverse, la migration se repose (rejouable), et AUS refuse encore
    await spielen(db, MIG);
    await schalter(false);
    expect(await code(anlegen("tom", "gma-2", new Date(`${tag(11)}T09:00:00Z`).toISOString()))).toBe("55000");
  });
});
