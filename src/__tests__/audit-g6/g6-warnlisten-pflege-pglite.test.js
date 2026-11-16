// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-004 / 010 / 011 / 015 / 016 / 033
//  (migration 20261104030600_audit_g6_warnlisten_und_pflege.sql).
//   ① plan_ueberschneidungen : 07–15 et 12–20 du même MA = une paire ; 07–12
//     et 12–20 (bout à bout) = pas de paire ; une Schicht stornée ne compte
//     pas ; nuit 22–06 contre 05–08 le même jour : non (06 h le lendemain) ;
//     le MA sans plan.select : 42501 ;
//   ② stammdaten_warnliste : la paire active homonyme, l'inactive sans Austritt ;
//   ③ verwaiste_verweise : le profil sans fiche, la conversation sans fiche ;
//     la FK NOT VALID refuse une nouvelle uuid inconnue, les anciennes lignes restent ;
//   ④ les six index existent ; ⑤ autovacuum réglé ;
//   ⑥ la pflege crée les partitions à venir (2027-07 …) ; une ligne d'août 2027
//     n'atterrit plus dans event_log_default ; le job cron existe ; rejouable.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ADMIN = "00000000-0000-4000-8000-00000000a611";
const MAU = "00000000-0000-4000-8000-00000000a612";
const Z = {};
let MA;

async function als(sub, rolle, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated", user_role: rolle })]);
    await db.exec("set local role authenticated");
    return (await db.query(sql, p)).rows;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'a@g6.test'), ($2, 'm@g6.test')", [ADMIN, MAU]);
  await q(`insert into public.profiles (id, email, role, rolle, drole, aktiv) values ($1, 'a@g6.test', 'disposition', 'administrator', 'master', true)`, [ADMIN]);
  await q(`insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ($1, 'm@g6.test', 'mitarbeiter', 'g6-fehlt', true)`, [MAU]);
  MA = (await q(`insert into public.mitarbeiter (source_key, name) values ('g6-w-ma', 'Probe Wache') returning id`))[0].id;
  await q(`insert into public.mitarbeiter (source_key, name, aktiv) values ('g6-dup-1', 'Probe Dublette', true), ('g6-dup-2', 'Probe  dublette', true),
           ('g6-inaktiv', 'Probe Inaktiv', false)`);
  const bst = (await q(`insert into public.baustellen (source_key, name) values ('bst:g6w', 'G6 W') returning id`))[0].id;
  const schicht = async (k, datum, von, bis, status = "geplant") => {
    const s = (await q(`insert into public.schichten (source_key, baustelle_id, datum, von, bis, status) values ($1, $2, $3, $4, $5, $6) returning id`,
      [k, bst, datum, von, bis, status]))[0].id;
    Z[k] = (await q(`insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 0, 'Probe Wache', $2) returning id`, [s, MA]))[0].id;
  };
  await schicht("g6:a", "2026-11-02", "07:00", "15:00");
  await schicht("g6:b", "2026-11-02", "12:00", "20:00");
  await schicht("g6:c", "2026-11-03", "07:00", "12:00");
  await schicht("g6:d", "2026-11-03", "12:00", "20:00");
  await schicht("g6:e", "2026-11-04", "07:00", "15:00");
  await schicht("g6:f", "2026-11-04", "08:00", "16:00", "storniert");
  await schicht("g6:g", "2026-11-05", "22:00", "06:00");
  await schicht("g6:h", "2026-11-05", "05:00", "08:00");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-004 · plan_ueberschneidungen", () => {
  it("① une seule paire (a/b) ; bout à bout, storno, nuit/matin : non ; Person×Tag mehrfach : 02, 03, 05", async () => {
    const r = (await als(ADMIN, "administrator", `select public.plan_ueberschneidungen('2026-11-01', '2026-11-08') r`))[0].r;
    expect(r.paare.map((p) => [p.zeile_a, p.zeile_b].sort())).toEqual([[Z["g6:a"], Z["g6:b"]].sort()]);
    expect(r.mehrfach_am_tag.map((x) => x.datum)).toEqual(["2026-11-02", "2026-11-03", "2026-11-05"]);
  });
  it("① le MA (sans plan.select) : 42501", async () => {
    await expect(als(MAU, "mitarbeiter", `select public.plan_ueberschneidungen('2026-11-01', '2026-11-08')`)).rejects.toThrow(/Keine Berechtigung/);
  });
});

describe("AUD-BACK-G6-011 / 010 · Warnlisten", () => {
  it("② die aktive Dublette und die inaktive Fiche ohne Austritt", async () => {
    const r = (await als(ADMIN, "administrator", `select public.stammdaten_warnliste() r`))[0].r;
    expect(r.aktive_dubletten).toEqual([["g6-dup-1", "g6-dup-2"]]);
    expect(r.inaktiv_ohne_austritt).toContain("g6-inaktiv");
  });
  it("③ verwaiste Verweise : das Profil ohne Fiche", async () => {
    const r = (await als(ADMIN, "administrator", `select public.verwaiste_verweise() r`))[0].r;
    expect(r["profiles.mitarbeiter_id"].ids).toContain(MAU);
    await expect(als(MAU, "mitarbeiter", `select public.verwaiste_verweise()`)).rejects.toThrow(/Keine Berechtigung/);
  });
  it("③ FK NOT VALID : sie besteht, ist nicht validiert", async () => {
    const r = await q(`select conname, convalidated from pg_constraint where conname like 'unterkunft_%_mitarbeiter_fk' order by 1`);
    expect(r).toEqual([{ conname: "unterkunft_entscheidungen_mitarbeiter_fk", convalidated: false },
      { conname: "unterkunft_kandidaten_mitarbeiter_fk", convalidated: false }]);
  });
});

describe("AUD-BACK-G6-015 / 016 / 033 · Pflege", () => {
  it("④ die sechs Indizes ; ⑤ autovacuum", async () => {
    const r = await q(`select indexname from pg_indexes where indexname like 'g6\\_%' order by 1`);
    expect(r.map((x) => x.indexname)).toEqual(["g6_bestaetigung_erinnerungen_ma_idx", "g6_bestaetigung_erinnerungen_woche_idx",
      "g6_fahrzeuge_aktueller_ma_idx", "g6_profiles_mitarbeiter_uuid_idx", "g6_psa_quittungen_ma_idx", "g6_whatsapp_rueckmeldungen_woche_idx"]);
    const o = await q(`select reloptions from pg_class where relname = 'schicht_zeilen'`);
    expect(o[0].reloptions).toEqual(expect.arrayContaining(["autovacuum_analyze_scale_factor=0.02"]));
  });
  it("⑥ partitions à venir, plus de défaut pour août 2027, cron, rejouable", async () => {
    const r = (await q(`select public.audit_g6_event_log_pflege(12) r`))[0].r;
    expect(r.fehler).toBe(0);
    expect((await q(`select to_regclass('public.event_log_2027_11') is not null da`))[0].da).toBe(true);
    await q(`insert into public.event_log (typ, am) values ('g6.probe', '2027-08-15T10:00:00Z')`);
    expect((await q(`select tableoid::regclass::text t from public.event_log where typ = 'g6.probe'`))[0].t).toBe("event_log_2027_08");
    expect((await q(`select schedule from cron.job where jobname = 'g6-event-log-pflege'`))[0].schedule).toBe("37 4 * * *");
    expect((await q(`select public.audit_g6_event_log_pflege(12) r`))[0].r).toEqual({ neu: 0, fehler: 0 });
  });
});
