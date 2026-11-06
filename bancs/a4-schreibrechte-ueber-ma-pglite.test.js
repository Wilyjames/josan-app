// ============================================================
//  AUDIT-DROITS A4 — LA SURCHARGE `schreibrechte` (app:stammdaten) PEUT-ELLE ÊTRE POSÉE
//  PAR UNE SESSION QUI N'A PAS `rechte.write` ? app_state_schreibrechte_garde se TAIT
//  quand app_state_drole() est NULL — c'est le cas de TOUTE session Mitarbeiter.
//  On essaie chaque porte d'écriture : app_state_eigen_schreiben (projektor stammdaten,
//  schreiben « ganz »), upsert REST direct, kv_zeilen_setzen ; MA et Teamleiter
//  (mitarbeiter.write). Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als } from "./_welt.js";

let db;
const BASIS = { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }], schreibrechte: {} };
async function stand() {
  const r = (await db.query("select value, version from public.app_state where key = 'app:stammdaten'")).rows[0];
  return { sr: JSON.parse(r.value).schreibrechte, version: Number(r.version) };
}
async function reset() {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(BASIS)]);
  await db.query("delete from public.app_state_bereich_override");
  await db.exec("set session_replication_role = origin");
}
const versuch = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message).slice(0, 80); } };
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

describe("A4 · schreibrechte sans rechte.write", () => {
  for (const wer of ["ma", "teamleiter", "verwaltung"]) {
    it(`${wer} : app_state_eigen_schreiben avec schreibrechte.lohn → refusé, surcharge inchangée`, async () => {
      await reset();
      const sicht = await als(db, wer, async () => (await db.query("select public.app_state_eigen_lesen('app:stammdaten') as v")).rows[0].v);
      const wert = { ...(sicht?.wert ?? sicht?.value ?? sicht ?? {}), schreibrechte: { lohn: ["mitarbeiter", "teamleiter"] } };
      const c = await als(db, wer, () => versuch(db.query("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1)", [JSON.stringify(wert)])));
      const s = await stand();
      const ov = (await db.query("select count(*)::int n from public.app_state_bereich_override")).rows[0].n;
      console.log(`[A4] ${wer} eigen_schreiben → ${c} ; schreibrechte=${JSON.stringify(s.sr)} ; override=${ov}`);
      expect(s.sr, `${wer} a posé schreibrechte`).toEqual({});
      expect(ov).toBe(0);
    });
    it(`${wer} : upsert REST direct avec schreibrechte.lohn → refusé`, async () => {
      await reset();
      const c = await als(db, wer, () => versuch(db.query("update public.app_state set value = $1 where key = 'app:stammdaten'", [JSON.stringify({ ...BASIS, schreibrechte: { lohn: ["teamleiter"] } })])));
      const s = await stand();
      console.log(`[A4] ${wer} update direct → ${c} ; schreibrechte=${JSON.stringify(s.sr)}`);
      expect(s.sr).toEqual({});
    });
  }
});
