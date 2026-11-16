// ============================================================
//  HOTFIX 03.11.2026 (Inhaber) — « Un Schicht déjà passé ne peut pas être
//  modifié, ne peut pas être confirmé par le collaborateur. Ce n'est que le
//  Einsatzleiter qui peut le faire. » — die Regel am SERVER
//  (Migration 20261103090000, trg_15y_conf2_vorbei). PGlite, alle Migrationen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { verborgenFuer, teilAendern } from "../droits-fuites/_teil-schreiben.js";

const MA = "00000000-0000-4000-8000-00000000c201";
const EL = "00000000-0000-4000-8000-00000000c202";
let db;
const roh = async (t, p) => (await db.query(t, p)).rows;
const als = async (sub, t, p) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(t, p)).rows; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const tag = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const eintrag = (d, u, st, ts) => ({ v: `${d}|${u}|B|T|F`, st, ts: ts || new Date().toISOString(), snap: { b: "B", d, f: "F", t: "T", u }, quelle: "app" });
const wert = (schichten) => JSON.stringify({ "02.11-08.11.26_anna": { ts: new Date().toISOString(), schichten } });
// DROITS-FUITES B1 (06.11.2026) : state:conf2 est cachée au Mitarbeiter (part « ma ») — le client écrit sur SA part.
const sitzung = (wer) => async (fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: wer, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const setze = async (wer, schichten) => {
  if (await verborgenFuer(db, sitzung(wer), "state:conf2")) {
    const r = await teilAendern(db, sitzung(wer), "state:conf2", () => JSON.parse(wert(schichten)));
    return r.ok ? null : r.message;
  }
  return als(wer, "update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [wert(schichten)]).then(() => null, (e) => String(e.message || e));
};
const basis = async (schichten) => roh("update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [wert(schichten)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'ma@c2.test'), ($2, 'el@c2.test')", [MA, EL]);
  await roh("insert into public.profiles (id, email, role, drole, name, mitarbeiter_id) values ($1, 'ma@c2.test', 'mitarbeiter', null, 'Anna', 'anna-c2'), ($2, 'el@c2.test', 'disposition', 'einsatzleiter', 'Erik', null)", [MA, EL]);
  // die Akte des MA (app_state_ma_akte : profiles.mitarbeiter_id → app:stammdaten) : der Schlüssel « <tag>_anna » ist SEIN Eintrag
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "anna-c2", name: "Anna", email: "ma@c2.test", tel: "1" }] })]);
  await roh("insert into public.app_state (key, value, version) values ('state:conf2', '{}', 1) on conflict (key) do nothing");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("conf2 : Vergangenes bestätigt nur die Einsatzleitung", () => {
  it("Ende der Schicht : Datum + Ende, über Mitternacht der Folgetag, Europe/Berlin", async () => {
    const r = await roh(`select public.conf2_schicht_ende('{"d":"2026-11-05","u":"18:00 - 06:00"}')::text a,
      public.conf2_schicht_ende('{"d":"2026-11-05","u":"07:00-15:30"}')::text b, public.conf2_schicht_ende('{"d":"x"}') c`);
    expect(new Date(r[0].a).toISOString()).toBe("2026-11-06T05:00:00.000Z");
    expect(new Date(r[0].b).toISOString()).toBe("2026-11-05T14:30:00.000Z");
    expect(r[0].c).toBeNull();
  });

  it("der Mitarbeiter bestätigt eine KOMMENDE Schicht : geht", async () => {
    await basis({});
    expect(await setze(MA, { "b1:t1:p1": eintrag(tag(2), "07:00-15:00", "bestaetigt") })).toBeNull();
  });

  it("der Mitarbeiter bestätigt / ändert / entfernt eine VERGANGENE Schicht : abgewiesen, mit dem Wortlaut", async () => {
    await basis({ "b2:t1:p1": eintrag(tag(-3), "07:00-15:00", "offen") });
    const e1 = await setze(MA, { "b2:t1:p1": eintrag(tag(-3), "07:00-15:00", "bestaetigt") });
    expect(e1).toMatch(/Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung/);
    await basis({ "b2:t1:p1": eintrag(tag(-3), "07:00-15:00", "bestaetigt") });
    expect(await setze(MA, { "b2:t1:p1": eintrag(tag(-3), "07:00-15:00", "abgelehnt") })).toMatch(/vorbei/);
    expect(await setze(MA, {}), "entfernen ist auch ändern").toMatch(/vorbei/);
    expect(await setze(MA, { "b9:t9:p9": eintrag(tag(-1), "07:00-15:00", "bestaetigt") }), "neu angelegt").toMatch(/vorbei/);
  });

  it("unverändert mitgeschrieben (andere Schicht beantwortet) : geht ; nur ts/quelle ändern : geht", async () => {
    const alt = eintrag(tag(-3), "07:00-15:00", "bestaetigt");
    await basis({ "b2:t1:p1": alt });
    expect(await setze(MA, { "b2:t1:p1": alt, "b3:t1:p1": eintrag(tag(1), "07:00-15:00", "bestaetigt") })).toBeNull();
    expect(await setze(MA, { "b2:t1:p1": { ...alt, ts: new Date().toISOString(), quelle: "x" }, "b3:t1:p1": eintrag(tag(1), "07:00-15:00", "bestaetigt") })).toBeNull();
  });

  it("offline rechtzeitig beantwortet, später angekommen : geht (gemessen am ts der Antwort)", async () => {
    await basis({});
    const vorEnde = new Date(Date.now() - 2 * 3600e3).toISOString();   // Schicht endete vor 1 h, Antwort vor 2 h
    // ZUG5-ROT (04.11.2026) : le banc datait la Schicht du jour UTC et l'heurait à Berlin. Entre 0 h et 5 h
    // (Berlin), « 21:00-01:00 » au jour UTC finissait (serveur, correctement : conf2_schicht_ende, le
    // lendemain) DEMAIN — pas encore vorbei → rouge, et le premier cas était sauté. La Schicht porte
    // désormais le jour BERLINOIS de son début : sa fin, au serveur, est exactement `ende` (1 h avant), à toute heure.
    const ende = new Date(Date.now() - 3600e3);
    const beginn = new Date(ende.getTime() - 4 * 3600e3);
    const hm = (x) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(x);
    const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(beginn);
    const u = `${hm(beginn)}-${hm(ende)}`;
    const amServer = (await roh("select public.conf2_schicht_ende($1::jsonb)::text e", [JSON.stringify({ d, u })]))[0].e;
    expect(Math.abs(new Date(amServer).getTime() - ende.getTime()), `Ende ${d} ${u}`).toBeLessThan(60e3);
    expect(await setze(MA, { "b4:t1:p1": eintrag(d, u, "bestaetigt", vorEnde) })).toBeNull();
    expect(await setze(MA, { "b4:t1:p1": eintrag(d, u, "abgelehnt", new Date(Date.now() + 864e5).toISOString()) }), "ein ts in der Zukunft zählt als jetzt").toMatch(/vorbei/);
  });

  it("die Einsatzleitung bestätigt eine vergangene Schicht nachträglich : geht", async () => {
    await basis({ "b2:t1:p1": eintrag(tag(-3), "07:00-15:00", "offen") });
    expect(await setze(EL, { "b2:t1:p1": eintrag(tag(-3), "07:00-15:00", "bestaetigt") })).toBeNull();
  });
});
