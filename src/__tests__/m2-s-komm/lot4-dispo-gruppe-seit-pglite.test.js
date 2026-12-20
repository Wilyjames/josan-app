// ============================================================
//  11.11.2026 · M2.s-komm · LOT 4 — S-KOMM-31 · 423300 dispo_gruppe_seit_lesen :
//  la lecture partielle rend la même chose qu'avant, sans reparcourir tous les
//  Vermerke. VOR = sans les migrations 423xxx, NACH = avec. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN as K, meine, vorOhne } from "./_welt.js";

const M = ["20261111423300_s_komm_dispo_gruppe_seit_rahmen.sql"];
const NM = 5000;
const W = {};
const lesen = async (db, wer, seit) => (await als(db, wer, () => db.query("select public.dispo_gruppe_seit_lesen($1) r", [seit]))).rows[0].r;
// les deux mondes n'ont pas la même horloge de décor : les instants sont neutralisés avant de comparer
const ohneStand = (r) => { if (!r) return r; const { stand, ...rest } = r; void stand; return JSON.parse(JSON.stringify(rest).replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)/g, "T")); };
const sortiert = (r) => r && { ...r, reaktionen: [...r.reaktionen].sort((a, b) => (a.n + a.p).localeCompare(b.n + b.p)), mitglieder: [...r.mitglieder].sort((a, b) => a.id.localeCompare(b.id)),
  vermerke: [...r.vermerke].sort((a, b) => (a.n + a.p).localeCompare(b.n + b.p)) };

async function decor(db) {
  await db.query(`insert into auth.users (id, email) select ('00000000-0000-4000-9000-'||lpad(i::text,12,'0'))::uuid, 'd'||i||'@skomm.test' from generate_series(1,10) i`);
  await db.query(`insert into public.profiles (id, email, role, drole, name, aktiv) select ('00000000-0000-4000-9000-'||lpad(i::text,12,'0'))::uuid, 'd'||i||'@skomm.test', 'disposition', 'verwaltung', 'Dispo '||i, true from generate_series(1,10) i`);
  // tout est daté d'il y a plus d'une heure, sauf 3 messages / 2 Vermerke récents
  await db.query(`insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt) select 'g'||i, $1::uuid, now() - interval '2 hours' - (($2::int - i)||' minutes')::interval, jsonb_build_object('text', 'Nachricht '||i) from generate_series(1, $2::int) i`, [K.tom.sub, NM]);
  await db.query(`insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am) select 'g'||i, ('00000000-0000-4000-9000-'||lpad(j::text,12,'0'))::uuid, now() - interval '2 hours', now() - interval '2 hours' from generate_series(1, $1::int) i, generate_series(1,10) j`, [NM]);
  await db.query(`insert into public.dispo_gruppe_reaktionen (nachricht_id, profil, emoji) select 'g'||(i*3), ('00000000-0000-4000-9000-'||lpad((1 + i % 10)::text,12,'0'))::uuid, '👍' from generate_series(1, 500) i`);
  await db.query(`insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt) values ('neu-1', $1, now() - interval '1 minute', '{"text":"neu 1"}'), ('neu-2', $2, now() - interval '30 seconds', '{"text":"neu 2","art":"erinnerung","frist":"2026-12-01"}')`, [K.tom.sub, K.eva.sub]).catch(async () => {
    await db.query(`insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt) values ('neu-1', $1, now() - interval '1 minute', '{"text":"neu 1"}'), ('neu-2', $2, now() - interval '30 seconds', '{"text":"neu 2"}')`, [K.tom.sub, K.eva.sub]);
  });
  await db.query("update public.dispo_gruppe_nachrichten set zurueckgezogen_am = now() - interval '20 seconds' where id = 'g17'");
  await db.query("insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am) values ('neu-1', $1, now() - interval '50 seconds', now() - interval '40 seconds')", [K.eva.sub]);
  await db.exec("analyze public.dispo_gruppe_nachrichten; analyze public.dispo_gruppe_vermerke; analyze public.dispo_gruppe_reaktionen");
}
const messen = async (fn) => { let b = Infinity; for (let i = 0; i < 4; i++) { const t = performance.now(); await fn(); b = Math.min(b, performance.now() - t); } return b; };

beforeAll(async () => {
  expect(meine()).toEqual(expect.arrayContaining(M));
  W.vor = await weltAufbauen({ ohne: vorOhne() });   // M9 (01.12) rouges-base-5 : + les migrations plus récentes qui touchent une fonction née dans la plage (hier : ohne: meine())
  W.nach = await weltAufbauen();
  await decor(W.vor); await decor(W.nach);
  W.seit = new Date(Date.now() - 10 * 60 * 1000).toISOString();
}, 900000);
afterAll(async () => { await W.vor?.close(); await W.nach?.close(); });

describe("S-KOMM-31 · dispo_gruppe_seit_lesen", () => {
  it("lecture PARTIELLE : même résultat qu'avant, clé par clé (messages changés, Vermerke récents, cadre entier)", async () => {
    const v = sortiert(ohneStand(await lesen(W.vor, "eva", W.seit))), n = sortiert(ohneStand(await lesen(W.nach, "eva", W.seit)));
    expect(Object.keys(n).sort()).toEqual(Object.keys(v).sort());
    expect(n).toEqual(v);
    expect(n.teil).toBe(true);
    expect(n.nachrichten.map((x) => x.id).sort()).toEqual(["g17", "neu-1", "neu-2"]);
    expect(n.vermerke).toHaveLength(1);
    expect(n.reaktionen).toHaveLength(500);
    expect(n.mitglieder.length).toBeGreaterThanOrEqual(12);
    expect(n.gruppe).toHaveProperty("bild_v");
    expect(n.gruppe).not.toHaveProperty("bild");
  });
  it("lecture COMPLÈTE (p_seit null) : inchangée", async () => {
    const v = sortiert(ohneStand(await lesen(W.vor, "eva", null))), n = sortiert(ohneStand(await lesen(W.nach, "eva", null)));
    expect(n.teil).toBe(false);
    expect(n.nachrichten).toHaveLength(NM + 2);
    expect(n.nachrichten.slice(-5)).toEqual(v.nachrichten.slice(-5));
    expect(n.vermerke.length).toBe(v.vermerke.length);
    expect(n.gruppe).toEqual(v.gruppe);
  });
  it("portes inchangées : Mitarbeiter et compte Dispo désactivé → null", async () => {
    expect(await lesen(W.nach, "anna", W.seit)).toBeNull();
    expect(await lesen(W.nach, "alt", W.seit)).toBeNull();
    expect(await lesen(W.nach, "alt", null)).toBeNull();
  });
  it(`mesure (${NM} messages, ${NM * 10} Vermerke) : la lecture partielle est au moins 2 fois plus rapide`, async () => {
    const v = await messen(() => lesen(W.vor, "eva", W.seit)), n = await messen(() => lesen(W.nach, "eva", W.seit));
    process.stderr.write(`S-KOMM-31 dispo_gruppe_seit_lesen partiel (${NM} messages, ${NM * 10} Vermerke) : avant ${v.toFixed(1)} ms · après ${n.toFixed(1)} ms\n`);
    expect(n).toBeLessThan(v / 2);
  });
});
