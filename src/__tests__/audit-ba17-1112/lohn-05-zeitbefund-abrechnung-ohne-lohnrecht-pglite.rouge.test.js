// ============================================================
//  AUDIT MÉTIER 12.11.2026 · FAUTE-lohn-05 (M1.ba-17) — BANC ROUGE (PGlite, monde de prod de m2-s-droits), ne corrige rien.
//  Le décompte du Lohn-Manager (une entrée `{ art: "abrechnung", minuten, … }` dans `korrekturen` d'un Zeitbefund de
//  state:zeitbefunde) FAIT FOI pour la paie : `abrechnungVon` → `istEinsatz(...).abrechnung` → Lohn-Monat, DATEV, Nachweis
//  (et `lmEntschieden` : le plancher de 8 h ne s'applique plus). Le client le réserve à Lohn/GF/Admin
//  (zeitbefund/abrechnung.js ABRECHNUNG_ROLLEN, ABRECHNUNG_FALSCHE_ROLLE). Le SERVEUR, lui, laisse l'Einsatzleitung et le
//  Teamleiter l'écrire par `app_state_eigen_schreiben` (le chemin « part » que l'app emploie pour eux) : accepté, stocké
//  tel quel. Une correction de paie passe donc HORS de l'app, par un profil qui ne fait pas la paie.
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

/** Écrit, au nom de `rolle`, un décompte de 600 min ; rend les décomptes que le serveur a GARDÉS (rollback ensuite). */
async function abrechnungSchreiben(rolle) {
  const neu = { "zb-1": { ...BASIS["zb-1"], korrekturen: [{ id: "k-x", art: "abrechnung", minuten: 600, kategorie: "schicht_vor_ort_geaendert", text: "erfunden", akteur: "x", rolle, ts: "2026-11-03T08:00:00Z" }] } };
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[rolle].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    try { await q("select public.app_state_eigen_schreiben($1, $2, 1) j", [KEY, JSON.stringify(neu)]); } catch { /* refus : rien d'écrit */ }
    await db.exec("reset role");
    const v = (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
    const w = typeof v === "string" ? JSON.parse(v) : v;
    return (w["zb-1"].korrekturen || []).filter((k) => k && k.art === "abrechnung");
  } finally { await db.exec("rollback"); }
}

describe("FAUTE-lohn-05 · le décompte du Lohn-Manager s'écrit par le serveur sans droit de paie", () => {
  it("témoin : le profil Lohn écrit son décompte", async () => {
    expect((await abrechnungSchreiben("lohn")).length).toBe(1);
  }, 60000);
  it("Einsatzleitung : le serveur ne garde AUCUN décompte écrit par elle", async () => {
    expect(await abrechnungSchreiben("einsatzleiter")).toEqual([]);
  }, 60000);
  it("Teamleiter : idem", async () => {
    expect(await abrechnungSchreiben("teamleiter")).toEqual([]);
  }, 60000);
});
