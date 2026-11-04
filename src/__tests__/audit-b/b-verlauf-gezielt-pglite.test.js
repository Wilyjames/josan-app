// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-D08-421 — verlauf_gezielt
//  (migration 20261104120500_audit_b_verlauf_gezielt.sql).
//
//  L'encart « Erfahrung » feuilletait toute la fenêtre vive (≈ 20 ×
//  verlauf_seite). La porte ciblée rend, en UNE requête, exactement les
//  lignes que le client gardait : celles de verlauf_seite (même règle, même
//  masque) dont l'action ou l'id est demandée. 1 200 entrées (> deux pages
//  de 500). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const SUB = { lohn: "00000000-0000-4000-8000-0000000b5001", administrator: "00000000-0000-4000-8000-0000000b5004", einsatzleiter: "00000000-0000-4000-8000-0000000b5002", mitarbeiter: "00000000-0000-4000-8000-0000000b5003" };
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const AKT = ["ln_abgelehnt", "unterkunft_rueckblick_gesetzt"];
const EV = Array.from({ length: 1200 }, (_, i) => ({
  id: `b5-${i}`, ts: new Date(Date.UTC(2026, 9, 20, 8) + i * 60000).toISOString(),
  domaene: i % 3 ? "ln" : "unterkunft",
  aktion: i % 97 === 0 ? "ln_abgelehnt" : i % 151 === 0 ? "unterkunft_rueckblick_gesetzt" : i === 600 ? "buero_kondition" : "sonstiges",
  akteur: "Probe", ref: "ref-" + i, details: { baustelle: "Probe-Gleis" },
  ...(i === 600 ? { vorher: JSON.stringify({ modus: "fix", fixgehalt: 3210 }), nachher: null } : {}),
}));

async function alleSeiten(von) {
  const out = []; let am = null, id = null;
  for (;;) {
    const z = await q("select * from public.verlauf_seite(null, $1, null, null, $2, $3, 500)", [von, am, id]);
    out.push(...z);
    if (z.length < 500) return out;
    am = z[z.length - 1].ts; id = z[z.length - 1].server_id;
  }
}

beforeAll(async () => {
  db = await r32Base();
  for (const [r, id] of Object.entries(SUB)) {
    const ma = r === "mitarbeiter";
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `${r}.b5@test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [id, `${r}.b5@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (let i = 0; i < EV.length; i += 50) await als("lohn", () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify(EV.slice(i, i + 50))]));   // 50 par appel (borne de la porte)
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-D08-421 · verlauf_gezielt = verlauf_seite filtré, en une requête", () => {
  it.each(["administrator", "einsatzleiter", "lohn"])("%s : mêmes lignes, même ordre, même contenu que verlauf_seite filtré", async (rolle) => {
    const IDS = ["b5-600", "b5-5"];
    const r = await als(rolle, async () => {
      const voll = (await alleSeiten(null)).filter((z) => AKT.includes(z.aktion) || IDS.includes(z.id));
      const g = (await q("select public.verlauf_gezielt($1, $2) r", [AKT, IDS]))[0].r;
      return { voll, g };
    });
    if (rolle === "administrator") expect(r.voll.length).toBe(22);   // 13 × ln_abgelehnt (i % 97 = 0), 7 × rückblick (i % 151, sans 0), + 2 ids
    expect(r.g.abgeschnitten).toBe(false);
    expect(r.g.zeilen.map((z) => z.id)).toEqual(r.voll.map((z) => z.id));
    for (const z of r.g.zeilen) {
      const v = r.voll.find((x) => x.id === z.id);
      expect([z.vorher ?? null, z.nachher ?? null, z.details], z.id).toEqual([v.vorher ?? null, v.nachher ?? null, v.details]);
    }
  });
  it("p_max borne la lecture et le dit", async () => {
    const g = await als("administrator", async () => (await q("select public.verlauf_gezielt($1, '{}', null, null, 700) r", [AKT]))[0].r);
    expect(g.abgeschnitten).toBe(true);
  });
  it("le Mitarbeiter garde la règle de verlauf_seite (rien d'autrui)", async () => {
    const g = await als("mitarbeiter", async () => (await q("select public.verlauf_gezielt($1, '{}') r", [AKT]))[0].r);
    const s = await als("mitarbeiter", async () => (await alleSeiten(null)).filter((z) => AKT.includes(z.aktion)));
    expect(g.zeilen.map((z) => z.id)).toEqual(s.map((z) => z.id));
  });
  it("sans critère : vide, sans lecture", async () => {
    const g = await als("einsatzleiter", async () => (await q("select public.verlauf_gezielt('{}', '{}') r"))[0].r);
    expect(g).toEqual({ zeilen: [], abgeschnitten: false });
  });
});
