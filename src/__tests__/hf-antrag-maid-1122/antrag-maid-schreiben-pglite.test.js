// ============================================================
//  HOTFIX 22.11.2026 — LE DÉPÔT AVEC maId PASSE LA VRAIE PORTE D'ÉCRITURE,
//  AVEC LES DROITS D'UN MITARBEITER (remarque de M8 sur d9e14eee70 : le
//  premier banc posait l'état en administrateur).
//
//  Ici Anna écrit ELLE-MÊME, session Mitarbeiter, par la porte que le client
//  appelle (`app_state_eigen_schreiben_eintrag`, lot B), l'objet exact que
//  `submit` construit sous la clé (antragMitMaId), puis le relit par
//  `app_state_eigen_lesen` sous antraege_eigen_strikt. Un troisième test le rejoue
//  avec schreib_zeile.antraege = ein (l'état de la prod) : la ligne par demande
//  (kv_zeilen) porte maId. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { baseAufbauen, setzen, U } from "../w4/_ma-schreiben.js";

let KARTE = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE[k] === "an" }));

const KLE = "antraege:ma_antrag_maid_1122";
const KEY = "state:antraege";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function teil(wer) {
  const r = await als(wer, async () => (await q("select public.app_state_eigen_lesen($1) r", [KEY]))[0].r);
  return r ? { text: r.value, value: JSON.parse(r.value), version: Number(r.version) } : null;
}
const schreibt = (wer, wert, version, basis) => als(wer, async () => {
  try { return { ok: true, r: (await q("select public.app_state_eigen_schreiben_eintrag($1, $2, $3, $4) r", [KEY, JSON.stringify(wert), version, basis]))[0].r }; }
  catch (e) { return { ok: false, code: e.code, message: String(e.message || e).split("\n")[0] }; }
});
const depot = (id, name) => ({ id, typ: "urlaub", name, status: "eingereicht", erstellt: "2026-11-22T10:00:00.000Z",
  art: "Urlaub", von: "2026-12-07", bis: "2026-12-08", detail: "Urlaub erfunden " + id });

beforeAll(async () => {
  db = await baseAufbauen({ ohne: [] });
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "anna@test", tel: "1" }, { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2" }] });
  await setzen(db, KEY, []);
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ eigen_eintrag: "ein", eigen_zeile: "ein", antraege_eigen_strikt: "ein" })]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("hf antrag maId · la porte d'écriture réelle, session Mitarbeiter", () => {
  it("ALLUMÉ : Anna dépose (objet de `submit`, avec maId) — la porte l'accepte, le champ maId est écrit, elle relit son Antrag ENTIER", async () => {
    KARTE = { [KLE]: "an" };
    const { antragMitMaId } = await import("../../modules/abwesenheit/antragMaId.js");
    const neu = antragMitMaId(depot("a-neu", "Anna Arndt"), { id: "anna-a", name: "Anna Arndt" });
    expect(neu.maId).toBe("anna-a");
    const vor = await teil("anna");
    const r = await schreibt("anna", [...vor.value, neu], vor.version, vor.text);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const [{ value }] = await q("select value::jsonb as value from public.app_state where key = $1", [KEY]);
    expect(value.find((a) => a.id === "a-neu")).toMatchObject({ maId: "anna-a", detail: "Urlaub erfunden a-neu", status: "eingereicht" });
    const nach = await teil("anna");
    expect(nach.value.find((a) => a.id === "a-neu")).toMatchObject({ maId: "anna-a", detail: "Urlaub erfunden a-neu" });
    expect((await teil("bert")).value.find((a) => a.id === "a-neu")?.detail).toBeUndefined();
  });

  it("ÉTEINT : le même dépôt sans maId est écrit, mais sous « strikt » son auteur ne le relit pas (le défaut d'aujourd'hui)", async () => {
    KARTE = {};
    const { antragMitMaId } = await import("../../modules/abwesenheit/antragMaId.js");
    const neu = antragMitMaId(depot("b-neu", "Bert Brandt"), { id: "bert-b", name: "Bert Brandt" });
    expect("maId" in neu).toBe(false);
    const vor = await teil("bert");
    const r = await schreibt("bert", [...vor.value, neu], vor.version, vor.text);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const [{ value }] = await q("select value::jsonb as value from public.app_state where key = $1", [KEY]);
    expect(value.some((a) => a.id === "b-neu")).toBe(true);
    expect((await teil("bert")).value.find((a) => a.id === "b-neu")?.detail).toBeUndefined();
  });
  it("comme en PROD (schreib_zeile.antraege = ein) : le dépôt d'un Mitarbeiter avec maId passe, et la LIGNE par demande (kv_zeilen) porte maId", async () => {
    KARTE = { [KLE]: "an" };
    await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "schreib_zeile.antraege": "ein" })]);
    try {
      await q("select public.kv_zeilen_rueckfuellen('antraege', true)");
      const { antragMitMaId } = await import("../../modules/abwesenheit/antragMaId.js");
      const neu = antragMitMaId(depot("a-zeile", "Anna Arndt"), { id: "anna-a", name: "Anna Arndt" });
      const vor = await teil("anna");
      const r = await schreibt("anna", [...vor.value, neu], vor.version, vor.text);
      expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
      const zeilen = await q("select daten from public.kv_zeilen where schluessel = $1 and eintrag_id = 'a-zeile' and daten is not null", [KEY]);
      expect(zeilen).toHaveLength(1);
      expect(zeilen[0].daten).toMatchObject({ id: "a-zeile", maId: "anna-a", detail: "Urlaub erfunden a-zeile" });
      expect((await teil("anna")).value.find((a) => a.id === "a-zeile")).toMatchObject({ maId: "anna-a", detail: "Urlaub erfunden a-zeile" });
      expect((await teil("bert")).value.find((a) => a.id === "a-zeile")?.detail).toBeUndefined();
    } finally { await db.query("update public.app_config set value = value - 'schreib_zeile.antraege' where key = 'read_from'"); }
  });
});
