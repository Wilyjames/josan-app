// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-23 (ln-03) : migration 20261111421930.
//  ln_erfassen rejoué avec le même p_request_id ne crée plus un second LN (le rouge
//  d'avant : ln-rpc-garde-idempotenz « CONSTAT ln-03 », monde SANS 421930).
//  Même portier pour 16 rôles + MA ; sans p_request_id inchangé ; rejeu d'un appel
//  d'AVANT la migration (clé connue, ligne sans client_request_id). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111421930_s_chantier_ln_erfassen_einmal.sql";
let alt, neu;
const n = async (db) => (await db.query("select count(*)::int c from public.leistungsnachweise where schicht_id is null")).rows[0].c;
const erf = (db, rid) => als(db, "lnb", async () => (await db.query("select public.ln_erfassen('sakra'::public.ln_quelle, null, null, $1) r", [rid])).rows[0].r);

beforeAll(async () => { alt = await basisAufbauen({ ohne: [MIG] }); neu = await basisAufbauen(); }, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-23 · ln_erfassen idempotent par p_request_id", () => {
  it("même portier : 16 rôles + MA, même code avec et sans la migration", async () => {
    const p = async (db, r) => als(db, r, async () => { await db.exec("begin"); try { return await code(db.query("select public.ln_erfassen('sakra'::public.ln_quelle, null, null, null)")); } finally { await db.exec("rollback"); } });
    for (const r of [...DROLES, "ma"]) expect(await p(neu, r), r).toBe(await p(alt, r));
  });
  it("même p_request_id deux fois : 1 LN, 1 événement ; le second dit bereits_verarbeitet avec le même ln_id", async () => {
    const vor = await n(neu);
    const a = await erf(neu, "rid-e-1"), b = await erf(neu, "rid-e-1");
    expect(await n(neu)).toBe(vor + 1);
    expect(a.bereits_verarbeitet).toBeUndefined();   // premier appel : réponse d'aujourd'hui
    expect(b).toEqual({ bereits_verarbeitet: true, ln_id: a.ln_id, quelle: "sakra", status: a.status });
    expect((await neu.query("select count(*)::int c from public.event_log where idempotenz_key = 'rpc:ln_erfassen:rid-e-1'")).rows[0].c).toBe(1);
  });
  it("premier appel : même réponse qu'avant (clés), un autre id → un autre LN ; sans id → deux LN comme avant", async () => {
    const a = await erf(alt, "rid-e-2"), b = await erf(neu, "rid-e-2");
    expect(Object.keys(b).sort()).toEqual(Object.keys(a).sort());
    expect((await erf(neu, "rid-e-3")).ln_id).not.toBe(b.ln_id);
    const vor = await n(neu);
    await erf(neu, null); await erf(neu, null);
    expect(await n(neu)).toBe(vor + 2);
  });
  it("rejeu d'un appel d'AVANT la migration (clé connue, ligne sans client_request_id) : le même LN, pas de second", async () => {
    const id = (await neu.query("insert into public.leistungsnachweise (sakra_mitarbeiter_id, status, quelle) values (null, 'angefordert', 'sakra') returning id")).rows[0].id;
    await neu.query("insert into public.event_idempotenz (idempotenz_key) values ('rpc:ln_erfassen:rid-alt')");
    await neu.query("insert into public.event_log (typ, tabelle, ref_id, payload, idempotenz_key) values ('rpc.ln_erfassen', 'leistungsnachweise', $1, '{}', 'rpc:ln_erfassen:rid-alt')", [id]);
    const vor = await n(neu);
    const r = await erf(neu, "rid-alt");
    expect(r).toMatchObject({ bereits_verarbeitet: true, ln_id: id });
    expect(await n(neu)).toBe(vor);
  });
});
