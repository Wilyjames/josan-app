// AUDIT-1111 komm S2 (MAJEURE, conditionnelle) — app_state_vorschuss_garde
// (supabase/migrations/20261107152800_*.sql:44) laisse passer DÈS QUE
// authorize('antraege.vorschuss_entscheiden') est vrai, sans comparer le compte
// (profiles.mitarbeiter_id) au bénéficiaire (antrag.mitarbeiterId). Côté client,
// antraege/repository.js antragBearbeiten ne compare pas non plus.
// Cas : un compte Lohn lié à SA fiche Mitarbeiter accorde son propre Vorschuss.
// Attendu : refusé (séparation des tâches) ; accorder celui d'un autre reste permis.
// DONNÉES INVENTÉES. ROUGE sur la prod 32i @c15b37dde7.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen } from "../w4/_ma-schreiben.js";

const K = "state:sonstige_antraege";
const LOHN = "00000000-0000-4000-8000-0000000a4a09";
const vor = (id, ma) => ({ id, mitarbeiterId: ma, name: "Erfunden " + ma, typ: "vorschuss", status: "beantragt", betrag: 300, createdAt: "2026-11-10T08:00:00Z" });
let db;

async function alsLohnGenehmigen(id) {
  const alt = (await lesen(db, K));
  const neu = { ...alt.value, antraege: alt.value.antraege.map((a) => (a.id === id ? { ...a, status: "genehmigt", genehmigtVon: "Lohn" } : a)) };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: LOHN, user_role: "lohn", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    await db.query("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4",
      [K, JSON.stringify(neu), alt.version + 1, alt.version]);
    return { ok: true };
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const status = async (id) => (await lesen(db, K)).value.antraege.find((a) => a.id === id).status;

beforeAll(async () => {
  db = await baseAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, 'lohnma@test')", [LOHN]);
  await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'lohnma@test', 'lohn', 'lohn', 'carl-c')", [LOHN]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT komm S2 — personne n'accorde son propre Vorschuss", () => {
  it("témoin : Lohn accorde le Vorschuss d'une autre personne", async () => {
    await setzen(db, K, { antraege: [vor("v-erf-anna", "anna-a")], checkins: [] });
    const r = await alsLohnGenehmigen("v-erf-anna");
    expect(await status("v-erf-anna"), JSON.stringify(r)).toBe("genehmigt");
  }, 120000);
  it("Lohn (fiche carl-c) accorde SON Vorschuss → refusé", async () => {
    await setzen(db, K, { antraege: [vor("v-erf-carl", "carl-c")], checkins: [] });
    const r = await alsLohnGenehmigen("v-erf-carl");
    expect(await status("v-erf-carl"), JSON.stringify(r)).toBe("beantragt");
  }, 120000);
});
