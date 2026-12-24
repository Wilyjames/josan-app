// ============================================================
//  A1 (24.12.2026) — l'Einsatzleitung écrit SES leçons (20261224011000), rien d'autre. Banc SERVEUR (PGlite, toutes les migrations).
//  Par profil : master, chefin, teamleiter comme avant ; Einsatzleitung : les siennes ; les autres : refusés. Clé AUS : refus, comme avant.
//  Puis l'inverse : l'état d'avant, à la ligne. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const K = "state:lehren", S = "erfahrung:lehren_eigene_1224";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** L'écriture du client (CAS sur la version) → null (écrit) ou le code du refus. */
async function schreibe(drole, wert) {
  const vor = (await q("select version from public.app_state where key = $1", [K]))[0];
  try {
    return await als(drole, async () => {
      if (!vor) { await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [K, JSON.stringify(wert)]); return null; }
      const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [K, JSON.stringify(wert), Number(vor.version)]);
      return r.length ? null : "0ROWS";
    });
  } catch (e) { return e.code || String(e); }
}
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - $2) || $1::jsonb`, [JSON.stringify(an ? { [S]: "an" } : {}), S]);
const stand = async () => (await lesen(db, K)).value;
const l = (id, konto, mehr = {}) => ({ id, text: `Lehre ${id}`, bereich: "ln", geltung: { kunde: "Beispielbahn" }, quelle: { verlaufIds: ["v1"], dokumente: [] }, autor: "Erfunden", autorRolle: "einsatzleiter", autorKonto: konto, am: "2026-12-24T08:00:00Z", ereignisse: [], ...mehr });
const zu = (rang = 1, mehr = {}) => ({ art: "geschlossen", am: "2026-12-24T09:00:00Z", von: "Erfunden", rolle: "einsatzleiter", grund: "überholt", rang, ...mehr });
const NEIN = ["42501", "0ROWS"];

beforeAll(async () => { db = await r32Base(); }, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("qui écrit une leçon, par profil", () => {
  it("clé AUS : l'Einsatzleitung est refusée comme avant ; master, chefin, teamleiter écrivent", async () => {
    await schalter(false); await setzen(db, K, []);
    expect(NEIN).toContain(await schreibe("einsatzleiter", [l("e1", U.einsatzleiter)]));
    for (const d of ["master", "chefin", "teamleiter"]) expect(await schreibe(d, [...await stand(), l(d, U[d])]), d).toBeNull();
    expect((await stand()).map((x) => x.id)).toEqual(["master", "chefin", "teamleiter"]);
  });
  it("clé AN : elle tient la sienne, la clôt avec motif, la rouvre ; l'histoire reste", async () => {
    await schalter(true); await setzen(db, K, [l("t", U.teamleiter)]);
    const e = l("e1", U.einsatzleiter);
    expect(await schreibe("einsatzleiter", [...await stand(), e])).toBeNull();
    expect(await schreibe("einsatzleiter", [l("t", U.teamleiter), { ...e, ereignisse: [zu()] }])).toBeNull();
    expect(await schreibe("einsatzleiter", [l("t", U.teamleiter), { ...e, ereignisse: [zu(), zu(2, { art: "wiedergeoeffnet", grund: "doch richtig" })] }])).toBeNull();
    expect((await stand())[1].ereignisse.map((x) => x.art)).toEqual(["geschlossen", "wiedergeoeffnet"]);
  });
  it("clé AN : rien d'autre — la leçon d'un autre, un texte changé, un retrait, un double, un motif vide, un faux auteur", async () => {
    const t = l("t", U.teamleiter), e = l("e1", U.einsatzleiter); await setzen(db, K, [t, e]);
    const faelle = { "leçon d'un autre close": [{ ...t, ereignisse: [zu()] }, e], "texte changé": [t, { ...e, text: "anders" }], "retrait de la sienne": [t], "retrait d'une autre": [e],
      "motif vide": [t, { ...e, ereignisse: [zu(1, { grund: " " })] }], "art inconnue": [t, { ...e, ereignisse: [zu(1, { art: "geloescht" })] }], "deux événements": [t, { ...e, ereignisse: [zu(), zu(2)] }],
      "au nom d'un autre": [t, e, l("e2", U.teamleiter)], "sans auteur": [t, e, l("e2", undefined)], "neuve déjà close": [t, e, l("e2", U.einsatzleiter, { ereignisse: [zu()] })], "double": [t, e, e], "pas une liste": { a: 1 }, "vide": null };
    for (const [n, w] of Object.entries(faelle)) expect(NEIN, n).toContain(await schreibe("einsatzleiter", w));
    expect(await stand()).toEqual([t, JSON.parse(JSON.stringify(e))]);
  });
  it("les autres profils ne gagnent rien ; le teamleiter clôt toujours celle d'un autre", async () => {
    for (const d of ["lnb", "lohn", "fuhrpark", "statistiker", "projektmanager", "unterkunft", "material", "qm", "kraftstoff", "verwaltung"]) if (U[d]) expect(NEIN, d).toContain(await schreibe(d, [...await stand(), l(d, U[d])]));
    const [t, e] = await stand(); expect(await schreibe("teamleiter", [t, { ...e, ereignisse: [zu()] }])).toBeNull();
    const recht = async (d, r) => (await als(d, () => q("select public.hat_recht($1) h", [r])))[0].h;
    expect(await recht("einsatzleiter", "schreiben.lehren_eigen")).toBe(true); expect(await recht("einsatzleiter", "schreiben.erfahrung")).toBe(false); expect(await recht("lnb", "schreiben.lehren_eigen")).toBe(false);
  });
  it("rejouable ; l'inverse rend l'état d'avant, clé AN comprise", async () => {
    const sql = (d, n) => readFileSync(new URL(`../../../supabase/${d}/${n}`, import.meta.url), "utf8");
    await db.exec(sql("migrations", "20261224011000_lehren_eigene_1224.sql"));
    expect((await q("select count(*)::int n from public.app_state_schreibmatrix where grundschluessel = $1", [K]))[0].n).toBe(2);
    await db.exec(sql("rollback", "20261224011000_lehren_eigene_1224_inverse.sql"));
    expect(NEIN).toContain(await schreibe("einsatzleiter", [...await stand(), l("e9", U.einsatzleiter)]));
    expect(await schreibe("teamleiter", [...await stand(), l("t9", U.teamleiter)])).toBeNull();
    for (const s of ["select 1 from pg_proc where proname in ('app_state_lehren_eigene','lehren_eigene_an')", "select 1 from public.rechte_katalog where recht = 'schreiben.lehren_eigen'", "select 1 from public.role_permissions where permission = 'schreiben.lehren_eigen'", "select 1 from public.app_state_bereich_standard where bereich = 'lehren_eigen'"]) expect(await q(s), s).toEqual([]);
  });
});
