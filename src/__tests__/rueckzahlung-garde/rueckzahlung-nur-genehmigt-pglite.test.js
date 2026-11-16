// ============================================================
//  08.11.2026 · LAUF 4 · lot rueckzahlung-garde — la garde SERVEUR.
//  state:fuelreq.rueckzahlungen s'écrit en blob entier (CAS de la clé,
//  umzug U5 20261031190300) : un appel qui contourne le client écrit la
//  ligne app_state directement. Ici : une session Disposition (le droit
//  d'écrire state:fuelreq, comme Gerät B des bancs U5) ajoute une
//  Rückforderung sur une Anfrage NON genehmigt — par l'update CAS et par
//  l'upsert du client. Refus attendu : SQLSTATE 23514, message allemand.
//  Toutes les migrations ; ERFUNDENE DATEN.
//  13.11.2026 · train 39 · D4 (M2.a2-droits) : migration 20261113432930 (ex-201000),
//  SOUS INTERRUPTEUR read_from["kraftstoff:rueckzahlung_nur_genehmigt"] = "an".
//  Les bancs d'origine tournent sous EIN ; le bloc D4 prouve AUS = tout passe,
//  et anon → 42501 sur la fonction.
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
  await schalter("an");
}, 240_000);
/** D4 : l'interrupteur read_from (app_config), comme le pose PROCEDURES « Interrupteur » */
async function schalter(wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", ["kraftstoff:rueckzahlung_nur_genehmigt"]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", ["kraftstoff:rueckzahlung_nur_genehmigt", wert]);
}
afterAll(async () => { if (db) await db.close(); });

describe("rueckzahlung-garde · serveur : une Rückforderung NEUE seulement pour une Anfrage genehmigt", () => {
  for (const status of ["eingereicht", "abgelehnt"]) {
    it(`P1 CAS : Anfrage « ${status} » → refus 23514, la ligne ne change pas`, async () => {
      const v = await stand(W0([an("an-1", status)]));
      const r = await cas(W0([an("an-1", status)], [rz("rz-1", "an-1")]), v);
      expect(r.fehler, JSON.stringify(r)).toBe("23514");
      expect(r.text).toMatch(/Rückzahlung nur für eine genehmigte Anfrage/);
      expect(await rueck()).toEqual([]);
    });
  }
  it("P2 upsert du client : Anfrage « eingereicht » → refus", async () => {
    await stand(W0([an("an-1", "eingereicht")]));
    const r = await upsert(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1")]));
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(await rueck()).toEqual([]);
  });
  it("P3 Anfrage inconnue → refus", async () => {
    const v = await stand(W0([an("an-1", "angenommen")]));
    const r = await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-fantome")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  it("P4 l'id vide ou l'anfrageId absente ne contournent pas la garde", async () => {
    const v = await stand(W0([an("an-1", "eingereicht")]));
    const r1 = await cas(W0([an("an-1", "eingereicht")], [{ ...rz("", "an-1"), id: null }]), v);
    expect(r1.fehler, JSON.stringify(r1)).toBe("23514");
    const r2 = await cas(W0([an("an-1", "eingereicht")], [{ ...rz("rz-2", null), anfrageId: undefined }]), v);
    expect(r2.fehler, JSON.stringify(r2)).toBe("23514");
  });
  // ---- chemins légitimes ----
  for (const status of ["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"]) {
    it(`L1 Anfrage « ${status} » → acceptée`, async () => {
      const v = await stand(W0([an("an-1", status)]));
      expect(await cas(W0([an("an-1", status)], [rz("rz-1", "an-1")]), v)).toEqual({ n: 1 });
      expect(await rueck()).toEqual(["rz-1"]);
    });
  }
  it("L2 une Rückforderung DÉJÀ en place n'est pas rejugée (donnée d'avant) : clore, écrire autre chose passent", async () => {
    const v = await stand(W0([an("an-1", "eingereicht"), an("an-2", "angenommen")], [rz("rz-alt", "an-1")]), { vorher: true });
    const w = W0([an("an-1", "eingereicht"), an("an-2", "angenommen")], [rz("rz-alt", "an-1", "erledigt"), rz("rz-2", "an-2")]);
    expect(await cas(w, v)).toEqual({ n: 1 });
    expect(await rueck()).toEqual(["rz-alt", "rz-2"]);
  });
  it("L3 une autre clé (state:fuelwk, écrite par la Dispo) n'est pas jugée", async () => {
    const r = await als(D, async () => (await q("insert into public.app_state (key, value, version) values ('state:fuelwk', $1, 1) on conflict (key) do update set value = excluded.value returning key",
      [JSON.stringify({ rueckzahlungen: [rz("x", "nirgends")] })])).length);
    expect(r).toBe(1);
  });
  it("L4 la garde ne travaille que pour state:fuelreq (WHEN sur la clé)", async () => {
    const t = await q(`select pg_get_triggerdef(t.oid) d from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and t.tgname = 'trg_12_fuelreq_rueckzahlung_genehmigt'`);
    expect(t).toHaveLength(1);
    expect(t[0].d).toMatch(/BEFORE INSERT OR UPDATE/);
    // A01 : la fonction trigger n'est exécutable ni par authenticated ni par anon
    const f = await q(`select has_function_privilege('authenticated', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') au,
                              has_function_privilege('anon', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') an`);
    expect(f[0]).toEqual({ au: false, an: false });
    expect(t[0].d).toMatch(/WHEN \(\(new\.key = ANY \(ARRAY\['state:fuelreq'::text, 'demo:state:fuelreq'::text\]\)\)\)/);
  });
});

// T2 (verdict C.rel-didem 20261107T095840Z) : idempotence — une Anfrage, une Rückforderung non storniert.
describe("rueckzahlung-garde T2 · serveur : pas de seconde Rückforderung sur la même Anfrage", () => {
  it("S2 seconde Rückforderung après la première erledigt → refus 23514", async () => {
    const v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt")]));
    const r = await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt"), rz("rz-2", "an-1")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(r.text).toMatch(/Rückzahlung bereits angefordert/);
    expect(await rueck()).toEqual(["rz-1"]);
  });
  it("S2b seconde Rückforderung, la première encore offen → refus", async () => {
    const v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1")]));
    const r = await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1"), rz("rz-2", "an-1")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  it("S4 deux Rückforderungen nouvelles dans la même écriture → refus", async () => {
    const v = await stand(W0([an("an-1", "angenommen")]));
    const r = await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1"), rz("rz-2", "an-1")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(await rueck()).toEqual([]);
  });
  it("S2c par l'upsert du client aussi → refus", async () => {
    await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt")]));
    const r = await upsert(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt"), rz("rz-2", "an-1")]));
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  it("S3 (mineur) réemploi d'un id en place vers une Anfrage eingereicht → jugée comme nouvelle, refus", async () => {
    const v = await stand(W0([an("an-1", "angenommen"), an("an-2", "eingereicht")], [rz("rz-1", "an-1", "erledigt")]));
    const r = await cas(W0([an("an-1", "angenommen"), an("an-2", "eingereicht")], [rz("rz-1", "an-2", "offen")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  // ---- chemins légitimes ----
  it("L5 storniert puis redemandée → acceptée", async () => {
    const v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "storniert")]));
    expect(await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "storniert"), rz("rz-2", "an-1")]), v)).toEqual({ n: 1 });
    expect(await rueck()).toEqual(["rz-1", "rz-2"]);
  });
  it("L6 rouvrir (erledigt → offen) la seule Rückforderung de l'Anfrage → acceptée (rueckzahlungWiederOeffnen)", async () => {
    const v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "erledigt")]));
    expect(await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "offen")]), v)).toEqual({ n: 1 });
  });
  it("L7 upsert (chemin INSERT) avec une donnée d'avant : la donnée d'avant n'est pas rejugée (lue dans la table, pas OLD)", async () => {
    await stand(W0([an("an-1", "eingereicht"), an("an-2", "angenommen")], [rz("rz-alt", "an-1"), rz("rz-alt2", "an-1", "erledigt")]), { vorher: true });
    const r = await upsert(W0([an("an-1", "eingereicht"), an("an-2", "angenommen")], [rz("rz-alt", "an-1"), rz("rz-alt2", "an-1", "erledigt"), rz("rz-2", "an-2")]));
    expect(r).toEqual({ n: 1 });
    expect(await rueck()).toEqual(["rz-alt", "rz-alt2", "rz-2"]);
  });
});

// KS-02 (S6, 20261113433800, train 42) : « storniert → vivante » est jugée comme un AJOUT (rouge sans 433800).
describe("KS-02 · S6 : une Rückforderung storniert qui redevient vivante est jugée", () => {
  it("S6a storniert → offen sur une Anfrage eingereicht → refus 23514, la ligne ne change pas", async () => {
    const v = await stand(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "storniert")]), { vorher: true });
    const r = await cas(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "offen")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(r.text).toMatch(/Rückzahlung nur für eine genehmigte Anfrage/);
    expect(JSON.parse((await q("select value from public.app_state where key = $1", [FK]))[0].value).rueckzahlungen[0].status).toBe("storniert");
  });
  it("S6b storniert → offen alors qu'une autre Rückforderung vit sur la même Anfrage → refus 23514 (une seule vivante)", async () => {
    const v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "storniert"), rz("rz-2", "an-1")]));
    const r = await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "offen"), rz("rz-2", "an-1")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
    expect(r.text).toMatch(/Rückzahlung bereits angefordert/);
  });
  it("S6c par l'upsert du client aussi → refus", async () => {
    await stand(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "storniert")]), { vorher: true });
    const r = await upsert(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "offen")]));
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  it("L8 storniert → offen, Anfrage genehmigt, seule de l'Anfrage → acceptée ; storniert qui reste storniert → jamais jugée", async () => {
    let v = await stand(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "storniert")]));
    expect(await cas(W0([an("an-1", "angenommen")], [rz("rz-1", "an-1", "offen")]), v)).toEqual({ n: 1 });
    v = await stand(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "storniert")]), { vorher: true });
    expect(await cas(W0([an("an-1", "eingereicht")], [{ ...rz("rz-1", "an-1", "storniert"), betrag: 30 }]), v)).toEqual({ n: 1 });
  });
  it("AUS : storniert → offen sur une Anfrage eingereicht → accepté, rien n'est jugé", async () => {
    await schalter(null);
    try {
      const v = await stand(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "storniert")]), { vorher: true });
      expect(await cas(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1", "offen")]), v)).toEqual({ n: 1 });
    } finally { await schalter("an"); }
  });
  it("433800 : rejouable, fonction toujours fermée, aucun « delete from »", async () => {
    const sql = fs.readFileSync("supabase/migrations/20261113433800_ks02_rueckzahlung_storniert_wieder.sql", "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    await db.exec(sql); await db.exec(sql);
    const acl = await q("select has_function_privilege('anon', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') a, has_function_privilege('authenticated', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') b");
    expect(acl[0]).toEqual({ a: false, b: false });
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_12_fuelreq_rueckzahlung_genehmigt'"))[0].n).toBe(1);
  });
});

// D4 (13.11) : l'interrupteur. AUS (clé absente ou « aus ») = le déclencheur ne juge rien, comme avant.
describe("D4 · interrupteur kraftstoff:rueckzahlung_nur_genehmigt (serveur)", () => {
  for (const wert of [null, "aus", "ein"]) {
    it(`AUS (${wert === null ? "clé absente" : wert}) : Anfrage « eingereicht » + seconde Rückforderung → acceptées, rien n'est jugé`, async () => {
      await schalter(wert);
      try {
        const v = await stand(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1")]), { vorher: true });
        expect(await cas(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1"), rz("rz-2", "an-1")]), v)).toEqual({ n: 1 });
        expect(await rueck()).toEqual(["rz-1", "rz-2"]);
      } finally { await schalter("an"); }
    });
  }
  it("EIN de nouveau : le même geste est refusé 23514 (l'interrupteur est relu à chaque écriture)", async () => {
    const v = await stand(W0([an("an-1", "eingereicht")]));
    const r = await cas(W0([an("an-1", "eingereicht")], [rz("rz-1", "an-1")]), v);
    expect(r.fehler, JSON.stringify(r)).toBe("23514");
  });
  it("anon → 42501 sur la fonction (REVOKE EXECUTE public, anon, authenticated)", async () => {
    await db.exec("set role anon");
    try {
      let code = null;
      try { await q("select public.kraftstoff_rueckzahlung_genehmigt_pruefen()"); } catch (e) { code = e.code; }
      expect(code).toBe("42501");
    } finally { await db.exec("reset role"); }
    const acl = await q("select has_function_privilege('anon', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') a, has_function_privilege('authenticated', 'public.kraftstoff_rueckzahlung_genehmigt_pruefen()', 'execute') b");
    expect(acl[0]).toEqual({ a: false, b: false });
  });
  it("déclencheur : before insert or update, seulement sur state:fuelreq / demo:state:fuelreq", async () => {
    const t = await q("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_12_fuelreq_rueckzahlung_genehmigt'");
    expect(t.length).toBe(1);
    expect(t[0].d).toMatch(/BEFORE INSERT OR UPDATE ON public\.app_state/);
    expect(t[0].d).toMatch(/state:fuelreq/);
  });
});
