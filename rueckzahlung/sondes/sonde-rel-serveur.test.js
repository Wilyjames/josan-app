// ============================================================
//  08.11.2026 · LAUF 4 · lot rueckzahlung-garde — la garde SERVEUR.
//  state:fuelreq.rueckzahlungen s'écrit en blob entier (CAS de la clé,
//  umzug U5 20261031190300) : un appel qui contourne le client écrit la
//  ligne app_state directement. Ici : une session Disposition (le droit
//  d'écrire state:fuelreq, comme Gerät B des bancs U5) ajoute une
//  Rückforderung sur une Anfrage NON genehmigt — par l'update CAS et par
//  l'upsert du client. Refus attendu : SQLSTATE 23514, message allemand.
//  Toutes les migrations ; ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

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
}, 240_000);
afterAll(async () => { if (db) await db.close(); });

// Sondes C.rel-didem (à poser dans src/__tests__/rueckzahlung-garde/ sur 9829b6625). Mesuré : S1..S4 {"n":1} (accepté), S5 {"n":0} (RLS).
const M = "00000000-0000-4000-8000-00000000ab02";
describe("sondes C.rel-didem · serveur", () => {
  it("S1 même écriture : Anfrage basculée eingereicht→angenommen + Rückforderung", async () => {
    const v = await stand(W0([an("an-1", "eingereicht")]));
    console.log("S1", JSON.stringify(await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1")]), v)));
  });
  it("S2 seconde Rückforderung après la première erledigt (même Anfrage)", async () => {
    const v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt")]), { vorher: true });
    console.log("S2", JSON.stringify(await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt"), rz("rz-2", "an-1")]), v)));
  });
  it("S3 réemploi d'un id en place : rz-1 redirigée vers une Anfrage eingereicht et rouverte", async () => {
    const v = await stand(W0([an("an-1", "angenommen"), an("an-2", "eingereicht")], [rz("rz-1", "an-1", "erledigt")]), { vorher: true });
    console.log("S3", JSON.stringify(await cas(W0([an("an-1", "angenommen"), an("an-2", "eingereicht")], [rz("rz-1", "an-2", "offen")]), v)));
  });
  it("S4 deux Rückforderungen nouvelles dans la même écriture, même Anfrage", async () => {
    const v = await stand(W0([an("an-1", "angenommen")]));
    console.log("S4", JSON.stringify(await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1"), rz("rz-2", "an-1")]), v)));
  });
  it("S5 autre rôle (mitarbeiter) : CAS sur Anfrage eingereicht", async () => {
    await q("insert into auth.users (id, email) values ($1, 'm@rg.test') on conflict do nothing", [M]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, 'm@rg.test', 'mitarbeiter', 'mitarbeiter') on conflict do nothing", [M]);
    const v = await stand(W0([an("an-1", "eingereicht")]));
    const r = await als(M, async () => { try { return { n: (await q("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [FK, JSON.stringify(W0([an("an-1", "eingereicht")], [rz("rz-9", "an-1")])), v])).length }; } catch (e) { return { fehler: e.code }; } });
    console.log("S5", JSON.stringify(r), JSON.stringify(await rueck()));
  });
});
// --- T2 (à ajouter dans le describe, sur 54d382bcd) ---
// S6 : rz-2 posée storniert puis rebasculée offen en 2 écritures → {"n":1} {"n":1} (Mineur, contournement forgé)
// S7 : réouverture rz-1 erledigt→offen seule → {"n":1} (légitime)
// S8 : doublon d'avant (2 offen sur an-1) + rz-3 sur an-2 → {"n":1} (donnée d'avant non rejugée)
