// ============================================================
//  T38 · R9 (DB-Verpflichtungserklärung, M2 « Nur vertragskonforme Leistungen abrechnen ») — M2.fautes-serveur, 12.11.2026.
//  « Aucune facture ne se marque freigegeben sans un Leistungsnachweis accepté qui la couvre »
//  (docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:81).
//
//  Aujourd'hui (33b @ed6b4c7ad0) : la Rechnungsfreigabe d'un jour (case RE, d[j][5] → public.schichten.rechnung_nr)
//  se pose sans LN (d[j][3] → ln_nr) : App.jsx « RE setzen ✓ » (setFlag(b,"re",true)), plan_woche_schreiben et
//  l'UPDATE direct de la table l'acceptent. Rien ne lie RE à LN (constat : src/lib/audit/db-anforderungen.js:170).
//
//  Correction : migration 20261112431100 (trigger BEFORE INSERT/UPDATE sur public.schichten), derrière
//  read_from["db:pflichten"] = "ein". AUS = l'app d'aujourd'hui, à l'identique.
//  Monde : TOUTES les migrations de l'arbre. Sans la migration, les cas EIN ①②⑤⑥b sont ROUGES ; avec, tout est vert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const uid = (i) => `00000000-0000-4000-8000-0000000f38${String(i).padStart(2, "0")}`;
const SUB = { administrator: uid(1), ln_manager: uid(2) };
const MONDAY = "2026-11-16";
// jour = 14 cases ; 3 = LN, 5 = RE, 13 = sid
const tag = (k, d, { ln = "", re = "" } = {}) => ["07:00-16:00", `Kunde ${k}`, `A-${k}${d}`, ln, "", re, "", "", "", "", "", "", "", `sid-${k}-${d}`];
const kasten = (k, tage = {}) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${k}`), a: `Teststraße ${k}`,
  d: Array.from({ length: 7 }, (_, d) => tag(k, d, tage[d] || {})),
  p: [Array.from({ length: 7 }, () => ["Vorarbeiter", `Person ${k}`, ""])], m: [] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schalter = async (an) => {
  if (an) await q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('db:pflichten', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  else await q("update public.app_config set value = value - 'db:pflichten' where key = 'read_from'");
};
/** Écrit la semaine comme l'app (plan_woche_schreiben). Rend { ok, code } : refus levé ou rendu. */
async function schreiben(t, blocks) {
  return als("administrator", async () => {
    try {
      const l = (await q("select public.plan_woche_lesen($1) r", [t]))[0].r;
      const gelesen = l && l.woche ? l.gelesen : null;
      const r = (await q("select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify({ monday: MONDAY, blocks }), gelesen ? JSON.stringify(gelesen) : null]))[0].r;
      return { ok: !!(r && r.ok), code: r && r.code, r };
    } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
  });
}
const zelle = async (t, k, d) => (await q("select ln_nr, rechnung_nr, uhrzeit_text from public.schichten where source_key = $1", [`plan:${t}:b${k}:t${d}`]))[0];
/** UPDATE direct (REST) de la table, sous la session ; rend true si la ligne a changé. */
async function direkt(rolle, sk, set) {
  return als(rolle, async () => {
    try {
      const cols = Object.keys(set);
      const r = await db.query(`update public.schichten set ${cols.map((c, i) => `${c} = $${i + 2}`).join(", ")} where source_key = $1 returning id`, [sk, ...cols.map((c) => set[c])]);
      return r.rows.length === 1;
    } catch { return false; }
  });
}

beforeAll(async () => {
  db = await r32Base();
  for (const [r, id] of Object.entries(SUB)) {
    await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `${r}.t38@test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do nothing", [id, `${r}.t38@test`, ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T38 · R9 · EIN : la Rechnungsfreigabe d'un jour exige son LN", () => {
  it("① facture sans LN refusée : RE posé sur un jour sans LN → refus, rien d'écrit", async () => {
    await schalter(true);
    const T = "2026-W47a";
    expect((await schreiben(T, [kasten("A")])).ok).toBe(true);
    const r = await schreiben(T, [kasten("A", { 0: { re: "X" } })]);
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect((await zelle(T, 0, 0)).rechnung_nr).toBeNull();
  });

  it("② témoin : RE posé avec son LN → accepté", async () => {
    await schalter(true);
    const T = "2026-W47b";
    expect((await schreiben(T, [kasten("B", { 1: { ln: "X" } })])).ok).toBe(true);
    const r = await schreiben(T, [kasten("B", { 1: { ln: "X", re: "X" } })]);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(await zelle(T, 0, 1)).toMatchObject({ ln_nr: "X", rechnung_nr: "X" });
  });

  it("③ témoin : retirer un RE reste libre", async () => {
    await schalter(true);
    const T = "2026-W47b";
    expect((await schreiben(T, [kasten("B", { 1: { ln: "X" } })])).ok).toBe(true);
    expect((await zelle(T, 0, 1)).rechnung_nr).toBeNull();
  });

  it("④ AUS = aujourd'hui : RE sans LN accepté", async () => {
    await schalter(false);
    const T = "2026-W47c";
    expect((await schreiben(T, [kasten("C", { 2: { re: "X" } })])).ok).toBe(true);
    expect(await zelle(T, 0, 2)).toMatchObject({ ln_nr: null, rechnung_nr: "X" });
  });

  it("⑤ par la table aussi (REST) : le LN-Manager ne pose pas RE sans LN", async () => {
    await schalter(true);
    const T = "2026-W47d";
    expect((await schreiben(T, [kasten("D", { 4: { ln: "X" } })])).ok).toBe(true);
    expect(await direkt("ln_manager", `plan:${T}:b0:t3`, { rechnung_nr: "X" }), "jour 3 sans LN").toBe(false);
    expect((await zelle(T, 0, 3)).rechnung_nr).toBeNull();
    expect(await direkt("ln_manager", `plan:${T}:b0:t4`, { rechnung_nr: "X" }), "jour 4 avec LN (témoin)").toBe(true);
  });

  it("⑥ l'ancien (RE sans LN posé sous AUS) : une autre case se modifie ; retirer le LN sous un RE est refusé", async () => {
    await schalter(false);
    const T = "2026-W47e";
    expect((await schreiben(T, [kasten("E", { 0: { re: "X" }, 1: { ln: "X", re: "X" } })])).ok).toBe(true);
    await schalter(true);
    expect(await direkt("administrator", `plan:${T}:b0:t0`, { uhrzeit_text: "08:00-17:00" }), "a · autre case de l'ancienne ligne").toBe(true);
    expect(await direkt("administrator", `plan:${T}:b0:t1`, { ln_nr: null }), "b · LN retiré sous un RE").toBe(false);
    expect((await zelle(T, 0, 1)).ln_nr).toBe("X");
  });

  it("⑦ l'ancien, réécrit tel quel par plan_woche_schreiben (upsert) sous EIN : accepté", async () => {
    await schalter(false);
    const T = "2026-W47f";
    expect((await schreiben(T, [kasten("F", { 0: { re: "X" } })])).ok).toBe(true);
    await schalter(true);
    const r = await schreiben(T, [kasten("F", { 0: { re: "X" }, 1: { ln: "X" } })]);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(await zelle(T, 0, 1)).toMatchObject({ ln_nr: "X" });
    expect(await zelle(T, 0, 0)).toMatchObject({ ln_nr: null, rechnung_nr: "X" });
  });
});

describe("T38 · R9 · comptage de la fiche (lecture seule)", () => {
  it("la requête de docs/schalter/db-pflichten.md compte les RE sans LN déjà posés, sans rien écrire", async () => {
    const fiche = fs.readFileSync(path.join(process.cwd(), "docs/schalter/db-pflichten.md"), "utf8");
    const sql = fiche.split("<!-- comptage:r9 -->")[1].split("```sql")[1].split("```")[0];
    expect(sql).toMatch(/begin transaction read only;/);
    expect(sql).not.toMatch(/\b(insert|update|delete|drop|alter|truncate|grant|revoke)\b/i);
    const vor = (await q("select md5(string_agg(source_key || coalesce(ln_nr, '') || coalesce(rechnung_nr, ''), '|' order by source_key)) h from public.schichten"))[0].h;
    const res = await db.exec(sql);
    const [z] = res.filter((r) => r.rows && r.rows.length).flatMap((r) => r.rows);
    expect(Number(z.re_ohne_ln)).toBeGreaterThanOrEqual(2);   // W47c t2, W47e t0 (posés sous AUS)
    expect(Number(z.re_gesamt)).toBeGreaterThanOrEqual(Number(z.re_ohne_ln));
    expect((await q("select md5(string_agg(source_key || coalesce(ln_nr, '') || coalesce(rechnung_nr, ''), '|' order by source_key)) h from public.schichten"))[0].h).toBe(vor);
  });
});
