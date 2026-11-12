// ============================================================
//  AUDIT MÉTIER ba-14 · 12.11.2026 — FAUTE-SICHT-02 (banc ROUGE, preuve ; rien n'est corrigé ici).
//  Une Krankmeldung décidée laisse au Verlauf (domaine « antraege ») une ligne avec le type « krank », le NOM,
//  les dates von–bis, le motif et la pièce (App.jsx:13447, logEreignis antrag_<status>). Le serveur ne cache
//  au Verlauf que les lignes « dokument_* / medizinisch* » ou marquées medizinisch (verlauf_med_verdeckt) :
//  la ligne d'une Krankmeldung n'en est pas une. L'écran Anträge refuse pourtant au QM tout type d'Antrag
//  (sichtbarTyp("qm", …) = false) — le QM lit donc au Verlauf, par la porte serveur, la maladie d'autrui
//  qu'il n'a pas le droit de voir à l'écran des demandes (donnée de santé, DSGVO art. 9).
//  Témoin : le Teamleiter (qui décide les Krank) la voit, c'est voulu.
//  PGlite, migrations de l'arbre, droits de PRODUCTION (r32Base). DONNÉES INVENTÉES. Aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { sichtbarTyp } from "../../modules/antraege/logic.js";

const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000ba14f2${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const EV = [{ id: "fs02-krank", ts: "2026-11-10T08:00:00.000Z", domaene: "antraege", aktion: "antrag_genehmigt",
  akteur: "Teamleiter", vorher: "beantragt", nachher: "genehmigt", grund: "Grippe (fiktiv)",
  ref: JSON.stringify({ antragId: "a-fs02", typ: "krank", name: "Testperson Fiktiv", von: "2026-11-10", bis: "2026-11-14" }),
  dateien: ["au-fiktiv-fs02"] }];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const seite = (rolle) => als(rolle, async () => q("select id, ref, grund from public.verlauf_seite(p_domaene => 'antraege') where id = 'fs02-krank'"));

beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.fs02@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.fs02@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await als("teamleiter", () => q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify(EV)]));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("FAUTE-SICHT-02 · le Verlauf ne montre pas au QM la Krankmeldung que l'écran des Anträge lui refuse", () => {
  it("prémisse : l'écran des Anträge refuse au QM le type « krank »", () => {
    expect(sichtbarTyp("qm", "krank")).toBe(false);
  });
  it("témoin : le Teamleiter (qui décide les Krank) lit la ligne au Verlauf", async () => {
    expect((await seite("teamleiter")).map((z) => z.id)).toEqual(["fs02-krank"]);
  }, 120000);
  it("le QM ne lit PAS la ligne (ni le nom, ni les dates, ni le motif, ni la pièce)", async () => {
    expect((await seite("qualitaetsmanagement")).map((z) => ({ id: z.id, ref: z.ref, grund: z.grund }))).toEqual([]);
  }, 120000);
});
