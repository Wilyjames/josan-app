// ============================================================
//  AUDIT MÉTIER ba-14 · 12.11.2026 — FAUTE-SICHT-02 (COMPLÉMENT, piste ② de M1) : TOUS les types d'Antrag
//  que l'écran des Anträge refuse au QM (sichtbarTyp("qm", typ) = false) se lisent au Verlauf, domaine
//  « antraege », par la porte serveur verlauf_seite — un cas par type, pour qu'UN seul correctif serveur
//  les couvre tous. Même décor que faute-sicht-02 (PGlite, migrations de l'arbre, droits de PRODUCTION).
//  Ligne écrite comme App.jsx:13447 (antrag_<status>, ref {antragId, typ, art?, name, von, bis}, grund, dateien).
//  Témoin : la Geschäftsführung lit chaque ligne. DONNÉES INVENTÉES. Aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { sichtbarTyp } from "../../modules/antraege/logic.js";
import { ANTRAG_TYP } from "../../modules/dispoteam/komm/kommRubriken.js";

const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000ba14f3${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
// Tous les types connus de la maison (ANTRAG_TYP + « sonstige », la clé des décideurs), et l'Urlaub de type Sonderurlaub.
const FAELLE = [...new Set([...Object.keys(ANTRAG_TYP), "sonstige"])].map((typ) => ({ fall: typ, typ, art: null }))
  .concat([{ fall: "sonderurlaub", typ: "urlaub", art: "sonderurlaub" }]);
const GESPERRT = FAELLE.filter((f) => !sichtbarTyp("qm", f.typ));
const EV = FAELLE.map((f, i) => ({ id: `fs02b-${f.fall}`, ts: `2026-11-10T08:${String(i).padStart(2, "0")}:00.000Z`, domaene: "antraege",
  aktion: "antrag_genehmigt", akteur: "Geschäftsführung", vorher: "beantragt", nachher: "genehmigt", grund: `Motiv ${f.fall} (fiktiv)`,
  ref: JSON.stringify({ antragId: `a-fs02b-${f.fall}`, typ: f.typ, ...(f.art ? { art: f.art } : {}), name: "Testperson Fiktiv", von: "2026-11-10", bis: "2026-11-14" }),
  dateien: [`datei-fiktiv-${f.fall}`] }));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const seite = (rolle) => als(rolle, async () => (await q("select id from public.verlauf_seite(p_domaene => 'antraege') where id like 'fs02b-%'")).map((z) => z.id));

beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.fs02b@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.fs02b@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await als("geschaeftsfuehrung", () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify(EV)]));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("FAUTE-SICHT-02 (complément) · aucun type d'Antrag refusé au QM ne se lit au Verlauf", () => {
  it("prémisse : l'écran des Anträge refuse au QM TOUS ces types", () => {
    expect(GESPERRT.map((f) => f.fall)).toEqual(FAELLE.map((f) => f.fall));
  });
  it("témoin : la Geschäftsführung lit chaque ligne au Verlauf", async () => {
    expect((await seite("geschaeftsfuehrung")).sort()).toEqual(EV.map((e) => e.id).sort());
  }, 120000);
  for (const f of FAELLE) {
    it(`type « ${f.fall} » : le QM ne lit PAS la ligne`, async () => {
      expect((await seite("qualitaetsmanagement")).filter((id) => id === `fs02b-${f.fall}`)).toEqual([]);
    }, 120000);
  }
});
