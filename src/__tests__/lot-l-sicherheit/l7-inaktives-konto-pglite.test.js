// ============================================================
//  LOT L · 7 (11.11.2026) — un compte désactivé (profiles.aktiv = false) dont
//  le jeton vit encore gardait son identité Mitarbeiter (eigene_mitarbeiter_id)
//  et sa « session Dispo » (app_state_drole). 20261111111600 les lui retire —
//  derrière l'interrupteur read_from.inaktiv_ohne_identitaet (AUS par défaut).
//  `LOTL_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, KONTEN, MA } from "./_welt.js";

const MIGRATION = "20261111111600_lot_l_inaktives_konto_ohne_identitaet.sql";
const CEM = "00000000-0000-4000-8000-0000111100c3";
let db;
const eins = async (wer, sql) => (await als(db, wer, () => db.query(sql))).rows[0].r;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"inaktiv_ohne_identitaet": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'inaktiv_ohne_identitaet' where key = 'read_from'");

beforeAll(async () => {
  db = await welt([MIGRATION]);
  await db.query("insert into public.mitarbeiter (id, name, quelle) values ($1, 'Cem Cakir', 'bank')", [CEM]);
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [CEM, KONTEN.cem.sub]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 7 · désactivé = plus d'identité", () => {
  it("① interrupteur AUS (défaut) : rien ne change — Cem (désactivé) est encore « lui »", async () => {
    expect(await eins("cem", "select public.eigene_mitarbeiter_id() r")).toBe(CEM);
    expect(await eins("cem", "select count(*)::int r from public.mitarbeiter")).toBe(1);
    expect(await eins("alt", "select public.app_state_drole() r")).toBe("verwaltung");
  });

  it("② EIN : Cem n'a plus d'identité Mitarbeiter — sa fiche ne se lit plus ; Alt n'est plus une session Dispo", async () => {
    await schalter(true);
    expect(await eins("cem", "select public.eigene_mitarbeiter_id() r")).toBe(null);
    expect(await eins("cem", "select count(*)::int r from public.mitarbeiter")).toBe(0);
    expect(await eins("alt", "select public.app_state_drole() r")).toBe(null);
  });

  it("③ EIN : rien ne se retire à un compte actif", async () => {
    expect(await eins("anna", "select public.eigene_mitarbeiter_id() r")).toBe(MA.anna);
    expect(await eins("anna", "select count(*)::int r from public.mitarbeiter")).toBe(1);
    expect(await eins("tom", "select public.app_state_drole() r")).toBe("teamleiter");
    expect(await eins("anna", "select public.app_state_drole() r")).toBe(null);
  });

  it("④ bascule arrière : AUS rend l'identité", async () => {
    await schalter(false);
    expect(await eins("cem", "select public.eigene_mitarbeiter_id() r")).toBe(CEM);
  });
});
