// ============================================================
//  AUDIT MÉTIER 12.11.2026 · FAUTE-lohn-05 (M1.ba-17) — banc d'origine m1/audit-ba17-1112 @1393233f01 (rouge, PGlite,
//  monde de prod de m2-s-droits). Repris au train 37 par M2.s-droits37 (13.11), VERT avec le correctif 431400 :
//   · l'interrupteur read_from["lohn:abrechnung_nur_lohn"] = "an" est posé DANS chaque geste (rollback ensuite) ;
//     sous AUS (clé absente) rien ne change, c'est le banc m2-s-paie/lohn-05 ① qui le prouve ;
//   · DÉCISION DU PROPRIÉTAIRE (13.11 ≈02:40Z) : le Teamleiter GARDE sonder.zeit_abrechnen. Le cas ③ Teamleiter
//     S'INVERSE : son décompte est ACCEPTÉ. Seuls l'Einsatzleitung et les profils sans le droit sont refusés.
//  Le décompte du Lohn-Manager (une entrée `{ art: "abrechnung", minuten, … }` dans `korrekturen` d'un Zeitbefund de
//  state:zeitbefunde) FAIT FOI pour la paie (abrechnungVon → Lohn-Monat, DATEV, Nachweis ; lmEntschieden).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const KEY = "state:zeitbefunde";
const BASIS = { "zb-1": { ma: "anna-a", tag: "2026-11-02", stunden: 8, korrekturen: [] } };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(BASIS)]);
}, 180000);
afterAll(async () => { await db?.close(); });

/** Écrit, au nom de `rolle`, interrupteur AN, un décompte de 600 min ; rend les décomptes que le serveur a GARDÉS (rollback ensuite). */
async function abrechnungSchreiben(rolle) {
  const neu = { "zb-1": { ...BASIS["zb-1"], korrekturen: [{ id: "k-x", art: "abrechnung", minuten: 600, kategorie: "schicht_vor_ort_geaendert", text: "erfunden", akteur: "x", rolle, ts: "2026-11-03T08:00:00Z" }] } };
  await db.exec("begin");
  try {
    await db.query("update public.app_config set value = value || '{\"lohn:abrechnung_nur_lohn\":\"an\"}'::jsonb where key = 'read_from'");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[rolle].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.exec("savepoint op");
    try { await q("select public.app_state_eigen_schreiben($1, $2, 1) j", [KEY, JSON.stringify(neu)]); } catch { await db.exec("rollback to savepoint op"); /* refus : rien d'écrit */ }
    await db.exec("reset role");
    const v = (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
    const w = typeof v === "string" ? JSON.parse(v) : v;
    return (w["zb-1"].korrekturen || []).filter((k) => k && k.art === "abrechnung");
  } finally { await db.exec("rollback"); }
}

describe("FAUTE-lohn-05 · le décompte du Lohn-Manager : seul qui a sonder.zeit_abrechnen l'écrit (interrupteur AN)", () => {
  it("témoin : le profil Lohn écrit son décompte", async () => {
    expect((await abrechnungSchreiben("lohn")).length).toBe(1);
  }, 60000);
  it("Einsatzleitung : le serveur ne garde AUCUN décompte écrit par elle", async () => {
    expect(await abrechnungSchreiben("einsatzleiter")).toEqual([]);
  }, 60000);
  it("Teamleiter (décision du propriétaire 13.11 : il GARDE sonder.zeit_abrechnen) : son décompte est ACCEPTÉ", async () => {
    expect((await abrechnungSchreiben("teamleiter")).length).toBe(1);
  }, 60000);
});
