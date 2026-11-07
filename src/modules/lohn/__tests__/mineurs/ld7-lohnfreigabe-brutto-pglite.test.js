// ============================================================
//  07.11.2026 · MINEURS PAIE L-D7 (AUDIT-lohn volet-droits D7) et la conséquence de L-M8.
//  D7 : l'EL lit les clés de suivi Lohn « sans € par personne » — vrai jusqu'au 06.11. Depuis L-M8 (coord/paie-reelle,
//  la Freigabe garde son Brutto), state:lohnfreigabe porte `brutto` PAR PERSONNE : la clé était rangée par
//  20261031138200 parmi celles « sans euro par personne », donc lisible entière par lohn.select (EL…) et par son
//  miroir lohn_kv_eintraege. Règle : QCM C3 b (Inhaber 30.10) — le € par personne ne se lit que par
//  lohn.betraege_lesen (master, chefin, lohn). Correctif : le même geste que state:bueroabschluss (projection).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base, PROFILE } from "../../../../__tests__/w4/_r32.js";
import { setzen, U } from "../../../../__tests__/w4/_ma-schreiben.js";

const FREIGABE = { "2026-10|anna-a": { monat: "2026-10", mitarbeiterId: "anna-a", name: "Anna Arndt", status: "freigegeben",
  freigegebenVon: "Lohnbüro", freigabeTs: "2026-11-02T10:00:00Z", brutto: 3111.11 } };
const BETRAEGE = ["master", "chefin", "lohn"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const liest = (sub, rolle, key) => als(sub, rolle, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return String(z[0].value);
  try { const p = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r; return p ? String(p.value) : ""; } catch { return ""; }
});
const spiegel = (sub, rolle) => als(sub, rolle, async () => {
  try { return JSON.stringify(await q("select daten from public.lohn_kv_eintraege where quelle = 'state:lohnfreigabe'")); } catch { return ""; }
});

beforeAll(async () => { db = await r32Base(); await setzen(db, "state:lohnfreigabe", FREIGABE); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("L-D7 · state:lohnfreigabe : le Brutto libéré reste à lohn.betraege_lesen", () => {
  it("aucun profil sans lohn.betraege_lesen ne lit 3111.11 (clé ni miroir)", async () => {
    const gesehen = {};
    for (const p of [...PROFILE.filter((x) => !BETRAEGE.includes(x)), "anna"]) {
      const r = p === "anna" ? "mitarbeiter" : p;
      const v = await liest(U[p], r, "state:lohnfreigabe"), s = await spiegel(U[p], r);
      if (/3111/.test(v) || /3111/.test(s)) gesehen[p] = { cle: /3111/.test(v), miroir: /3111/.test(s) };
    }
    expect(gesehen).toEqual({});
  }, 120000);
  it("l'EL garde son suivi : il lit la Freigabe (statut), sans montant", async () => {
    const v = await liest(U.einsatzleiter, "einsatzleiter", "state:lohnfreigabe");
    expect(v).toMatch(/freigegeben/);
    expect(v).not.toMatch(/3111/);
  }, 60000);
  it("lohn, chefin, master lisent le montant (le contrôle de la Freigabe reste possible)", async () => {
    for (const p of BETRAEGE) expect(await liest(U[p], p, "state:lohnfreigabe"), p).toMatch(/3111\.11/);
  }, 60000);
});
