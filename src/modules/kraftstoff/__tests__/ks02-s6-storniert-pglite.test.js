// ============================================================
//  KS-02 (C5, train 42) — D4 rueckzahlung-garde, reste S6 : « storniert → non storniert » est un AJOUT.
//  Preuve d'audit : preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T2.md:23. Le correctif est SERVEUR seulement
//  (aucune porte client ne fait repasser une Rückforderung « storniert » à vivante) : une migration NEUVE qui remplace
//  kraftstoff_rueckzahlung_genehmigt_pruefen() (SQL sans numéro remis à M1.a3-sql). Ce banc est ROUGE (S6-1, S6-2)
//  tant que cette migration n'est pas posée. Helpers repris de src/__tests__/rueckzahlung-garde/rueckzahlung-nur-genehmigt-pglite.test.js.
//  Toutes les migrations ; ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const D = "00000000-0000-4000-8000-00000000ab01";   // Disposition (master)
const FK = "state:fuelreq";
const T = "2026-11-02T08:00:00.000Z";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;

async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
const W0 = (anfragen, rueckzahlungen = []) => ({
  anfragen, transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [],
  rueckzahlungen, belegverluste: [], verbrauchRegeln: { standard: 7 },
});
const an = (id, status) => ({ id, maId: "rg-ma", status, betragFreigegeben: 40, createdAt: T });
const rz = (id, anfrageId, status = "offen") => ({ id, anfrageId, maId: "rg-ma", maName: "Probe Person", betrag: 25,
  grund: "storniert", status, createdAt: T, wer: "Probe Leitung" });
async function stand(w, { vorher = false } = {}) {
  // vorher : une donnée d'AVANT la garde (posée sans déclencheurs, comme la prod l'a peut-être)
  if (vorher) await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { if (vorher) await db.exec("set session_replication_role = origin"); }
  return Number((await q("select version from public.app_state where key = $1", [FK]))[0].version);
}
/** le chemin CAS du client (update … where version = v) */
const cas = (w, v) => als(D, async () => {
  try { return { n: (await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [FK, JSON.stringify(w), v])).length }; }
  catch (e) { return { fehler: e.code, text: e.message }; }
});
/** l'upsert du client (insert … on conflict do update) */
const upsert = (w) => als(D, async () => {
  try { return { n: (await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning version", [FK, JSON.stringify(w)])).length }; }
  catch (e) { return { fehler: e.code, text: e.message }; }
});
const rueck = async () => JSON.parse((await q("select value from public.app_state where key = $1", [FK]))[0].value).rueckzahlungen.map((r) => r.id);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'd@rg.test')", [D]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'd@rg.test', 'disposition', 'master')", [D]);
  await schalter("an");
}, 240_000);
/** D4 : l'interrupteur read_from (app_config), comme le pose PROCEDURES « Interrupteur » */
async function schalter(wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", ["kraftstoff:rueckzahlung_nur_genehmigt"]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", ["kraftstoff:rueckzahlung_nur_genehmigt", wert]);
}
afterAll(async () => { if (db) await db.close(); });


describe("KS-02 · S6 : une Rückforderung « storniert » qui redevient vivante est jugée comme un ajout (EIN)", () => {
  it("S6-1 : deux vivantes sur une Anfrage — repasser la « storniert » à « offen » est refusé (23514)", async () => {
    await schalter("an");
    const v = await stand(W0([an("s6-a1", "angenommen")], [rz("s6-r1", "s6-a1", "storniert"), rz("s6-r2", "s6-a1", "offen")]), { vorher: true });
    const r = await cas(W0([an("s6-a1", "angenommen")], [rz("s6-r1", "s6-a1", "offen"), rz("s6-r2", "s6-a1", "offen")]), v);
    expect(r.fehler).toBe("23514");
    expect(r.text).toMatch(/bereits angefordert/);
  });
  it("S6-2 : Anfrage plus genehmigt — repasser la « storniert » à « offen » est refusé (23514)", async () => {
    await schalter("an");
    const v = await stand(W0([an("s6-a2", "abgelehnt")], [rz("s6-r3", "s6-a2", "storniert")]), { vorher: true });
    const r = await cas(W0([an("s6-a2", "abgelehnt")], [rz("s6-r3", "s6-a2", "offen")]), v);
    expect(r.fehler).toBe("23514");
    expect(r.text).toMatch(/genehmigte Anfrage/);
  });
  it("S6-3 (chemin légitime) : seule Rückforderung, Anfrage genehmigt — « storniert » → « offen » passe", async () => {
    await schalter("an");
    const v = await stand(W0([an("s6-a3", "ausgezahlt")], [rz("s6-r4", "s6-a3", "storniert")]), { vorher: true });
    const r = await cas(W0([an("s6-a3", "ausgezahlt")], [rz("s6-r4", "s6-a3", "offen")]), v);
    expect(r.fehler).toBeUndefined();
    expect(r.n).toBe(1);
  });
  it("S6-4 : une « storniert » qui RESTE « storniert » n'est pas jugée à nouveau (Anfrage devenue abgelehnt)", async () => {
    await schalter("an");
    const v = await stand(W0([an("s6-a4", "abgelehnt")], [rz("s6-r5", "s6-a4", "storniert")]), { vorher: true });
    const r = await cas(W0([an("s6-a4", "abgelehnt"), an("s6-a5", "eingereicht")], [rz("s6-r5", "s6-a4", "storniert")]), v);
    expect(r.fehler).toBeUndefined();
    expect(r.n).toBe(1);
  });
  it("S6-5 AUS : l'interrupteur éteint, le même passage qu'en S6-1 passe — comme aujourd'hui", async () => {
    await schalter(null);
    const v = await stand(W0([an("s6-a6", "angenommen")], [rz("s6-r6", "s6-a6", "storniert"), rz("s6-r7", "s6-a6", "offen")]), { vorher: true });
    const r = await cas(W0([an("s6-a6", "angenommen")], [rz("s6-r6", "s6-a6", "offen"), rz("s6-r7", "s6-a6", "offen")]), v);
    expect(r.fehler).toBeUndefined();
    await schalter("an");
  });
});
