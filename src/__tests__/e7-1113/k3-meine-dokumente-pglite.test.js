// ============================================================
//  13.11.2026 · train 39 · E7 · 20261113433050 (K3 04-1 « Meine Dokumente ») :
//  sous read_from["ma:meine_dokumente"] = "an", le Mitarbeiter lit le fichier
//  et le nom de SES pièces (meine_dokumente()), rien de plus. AUS = 0 ligne pour
//  tous. Cadre A.mig (…y5em) ①–⑥ ; OUI M4 sous AUS (…nsd7). Monde de la matrice
//  RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261113433050_e7_k3_meine_dokumente.sql");
const CLE = "ma:meine_dokumente";
const VERWALTUNG = {
  dokumentTypen: [{ id: "t-vertrag", name: "Arbeitsvertrag", kategorie: "vertrag" }, { id: "t-med", name: "G25", kategorie: "medizinisch" },
    { id: "t-sipo", name: "Sipo-Schein", kategorie: "schein" }],
  maDokumente: [
    { id: "d1", mitarbeiterId: "anna-a", typId: "t-vertrag", ausgestelltAm: "2026-01-02", ablaufAm: null, pruefung: { status: "geprueft", wer: "verwaltung" } },
    { id: "d2", mitarbeiterId: "anna-a", typId: "t-med", ausgestelltAm: "2026-03-01", ablaufAm: "2027-03-01" },
    { id: "d3", mitarbeiterId: "anna-a", typId: "t-sipo", ausgestelltAm: "2025-01-01", deletedAt: "2026-02-01T10:00:00Z" },
    { id: "d4", mitarbeiterId: "bernd-b", typId: "t-sipo", ausgestelltAm: "2026-05-05", ablaufAm: "2028-05-05" },
  ],
  urlaubKonto: {}, schulungen: [],
};
const AKTE = { dokumente: {
  d1: { dateiId: "f-1", fname: "vertrag-erfunden.pdf", notiz: "intern erfunden" },
  d2: { dateiId: "f-2", fname: "g25-erfunden.pdf", notiz: "intern" },
  d3: { dateiId: "f-3", fname: "alt.pdf" },
  d4: { dateiId: "f-4", fname: "sipo-bernd.pdf", notiz: "intern" },
} };
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
async function essai(wer, sql, params = []) {
  await db.exec("begin");
  try {
    const claims = wer === "anon" ? { role: "anon" } : { sub: KONTEN[wer].sub, role: "authenticated" };
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec(wer === "anon" ? "set local role anon" : "set local role authenticated");
    return { ok: true, rows: (await db.query(sql, params)).rows };
  } catch (e) { return { ok: false, code: e.code || String(e.message || e) }; } finally { await db.exec("rollback"); }
}
const meine = async (wer) => { const r = await essai(wer, "select * from public.meine_dokumente() order by id"); return r.ok ? r.rows : r.code; };
const WER = ["ma", "ma2", "chefin", "verwaltung", "einsatzleiter", "unterkunft", "ohne"];
async function alle() { const o = {}; for (const w of WER) o[w] = await meine(w); return o; }
/** Ce que l'homme lit DÉJÀ de ses maDokumente par la part eigen (ids actifs). */
async function eigenIds(wer) {
  const r = await essai(wer, "select public.app_state_eigen_lesen('state:verwaltung') r");
  if (!r.ok) return r.code;
  const raw = r.rows[0].r; const v = raw && raw.value != null ? JSON.parse(raw.value) : raw;
  return (v.maDokumente || []).filter((d) => !d.deletedAt).map((d) => d.id).sort();
}
const M = {};

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [key, wert] of [["state:verwaltung", VERWALTUNG], ["state:personalakte", AKTE]])
    await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));   // pose x2 (la 1re vient de la liste des migrations)
  M.aus = await alle();
  await schalter(true);
  M.an = await alle();
  M.eigen = { ma: await eigenIds("ma"), ma2: await eigenIds("ma2") };
  // mutant : sans le filtre mitarbeiterId → toutes les pièces (doit rougir)
  const d = (await db.query("select pg_get_functiondef('public.meine_dokumente()'::regprocedure) d")).rows[0].d;
  const mut = d.replace("and d ->> 'mitarbeiterId' = any (v_ids)", "");
  M.mutantPose = mut !== d;
  await db.exec(mut); M.mutant = await meine("ma");
  await db.exec(d);   // corps d'origine rétabli
  await schalter(false);
  M.zurueck = await alle();
}, 600000);

describe("E7 433050 · K3 04-1 meine_dokumente, sous AUS", () => {
  it("AUS (standard) : 0 ligne pour tous, Mitarbeiter compris", () => {
    for (const w of WER) expect(M.aus[w], w).toEqual([]);
  });
  it("AN : Anna voit SES pièces actives avec fichier et nom — ni notiz, ni pruefung, ni la pièce supprimée", () => {
    expect(M.an.ma).toEqual([
      { id: "d1", typ_id: "t-vertrag", name: "Arbeitsvertrag", ausgestellt: "2026-01-02", ablauf: null, datei_id: "f-1", fname: "vertrag-erfunden.pdf" },
      { id: "d2", typ_id: "t-med", name: "G25", ausgestellt: "2026-03-01", ablauf: "2027-03-01", datei_id: "f-2", fname: "g25-erfunden.pdf" },
    ]);
    expect(JSON.stringify(M.an)).not.toMatch(/intern|geprueft|notiz|pruefung|kategorie/);
  });
  it("AN : un salarié ne voit pas les pièces d'un autre", () => {
    expect(M.an.ma2.map((r) => r.id)).toEqual(["d4"]);
    expect(M.an.ma.map((r) => r.id)).not.toContain("d4");
  });
  it("AN : mêmes pièces que la part eigen qu'il lit déjà (parité, aucune pièce de plus)", () => {
    expect(M.an.ma.map((r) => r.id).sort()).toEqual(M.eigen.ma);
    expect(M.an.ma2.map((r) => r.id).sort()).toEqual(M.eigen.ma2);
  });
  it("AN : comptes Dispo (chefin, verwaltung, einsatzleiter, unterkunft) et compte sans profil → 0 ligne", () => {
    for (const w of ["chefin", "verwaltung", "einsatzleiter", "unterkunft", "ohne"]) expect(M.an[w], w).toEqual([]);
  });
  it("retour AUS : 0 ligne pour tous", () => { for (const w of WER) expect(M.zurueck[w], w).toEqual([]); });
  it("mutant sans le filtre mitarbeiterId : Anna verrait la pièce de Bernd (le banc mord)", () => {
    expect(M.mutantPose).toBe(true);
    expect(M.mutant.map((r) => r.id)).toContain("d4");
  });
  it("droits : authenticated seulement ; anon → 42501", async () => {
    const r = (await db.query(`select has_function_privilege('anon', 'public.meine_dokumente()', 'execute') a,
      has_function_privilege('authenticated', 'public.meine_dokumente()', 'execute') b`)).rows[0];
    expect(r).toEqual({ a: false, b: true });
    expect((await essai("anon", "select * from public.meine_dokumente()")).code).toBe("42501");
  });
});
