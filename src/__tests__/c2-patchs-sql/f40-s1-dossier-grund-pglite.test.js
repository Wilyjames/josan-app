// ============================================================
//  C2-PATCHS-SQL (compte 2, 19.12.2026) — CORRECTIF F40 S1 : le motif d'absence sous « grund » dans un dossier stocké.
//  Migration 20261218595000_v2_dossier_grund.sql (+ inverse), même règle en JS (v2/dossier/speicher.js verboteneSchluessel).
//  Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md S1 ; ici l'« attendu » de son banc, devenu `it`, plus la non-régression
//  (dossiers réels : source « Abwesenheiten » : "gelesen", explications « grund »), la parité SQL = JS et l'inverse rejoué.
//  Monde : toutes les migrations de l'arbre (_welt.js). Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { verboteneSchluessel } from "../../modules/v2/dossier/speicher.js";

const J = (x) => JSON.stringify(x);
const sub = (k) => KONTEN[k].sub;
let W;
let q;
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (key, wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [key]: wert })]);
const speichern = (id, diag, optionen = [{ id: "var-a", name: "A" }]) => als("chefin",
  "select public.zwilling_entscheidung_speichern($1, 'Baustelle B-7', $2::jsonb, '{}'::jsonb, $3::jsonb) r", [id, J(diag), J(optionen)]);
const verboten = async (x) => (await q("select public.v2_dossier_verbotene_schluessel($1::jsonb) r", [J(x)]))[0].r;
const def = async () => (await q("select pg_get_functiondef('public.v2_dossier_verbotene_schluessel(jsonb)'::regprocedure) d"))[0].d;
const datei = (p) => fs.readFileSync(p, "utf8");

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  await schalter("zwilling:regler_1213", "an");
  await schalter("concept:v2_dossier_1218", "an");
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

const FAELLE = [
  [{ quellen: { abwesenheit: { "anna-a": { grund: "Krankheit" } } } }, true],          // le cas de la relecture
  [{ personen: [{ id: "anna-a", abwesend: true, grund: "Krankheit" }] }, true],          // « grund » à côté de « abwesend »
  [{ abwesenheiten_kw51: { "anna-a": { ausfallgrund: "X" } } }, true],                   // sous une clé « abwes… »
  [{ abwesenheiten: ["anna-a"] }, true],                                                 // liste d'absences par personne
  [{ quellen: { Abwesenheiten: "gelesen", Wochenplan: "gelesen" }, versionen: { Abwesenheiten: 7 } }, false],   // source réelle
  [{ ergebnis: { ok: false, grund: "R-B: nicht zulässig" } }, false],                    // explication ordinaire
  [{ personen: [{ id: "anna-a", abwesend: true }] }, false],                             // « abwesend » seul : permis
  [{ lohn: 1 }, true],                                                                   // l'ancienne règle tient
];

describe("F40 S1 · correctif 20261218595000 — « grund » d'une absence refusé, le reste permis", () => {
  it("attendu de la relecture (S1) : refusé 22023", async () => {
    expect(await speichern("ent-8899aabbccddeeff", { quellen: { abwesenheit: { "anna-a": { grund: "Krankheit" } } } })).toBe("22023");
  });
  it("non-régression : un dossier réel (source « Abwesenheiten » : gelesen, option avec « grund ») est stocké", async () => {
    const r = await speichern("ent-0102030405060708", { quellen: { Abwesenheiten: "gelesen", Wochenplan: "gelesen" }, versionen: { Abwesenheiten: 3 } },
      [{ id: "var-a", name: "A", ergebnis: { ok: false, grund: "R-B: nicht zulässig" } }]);
    expect(typeof r).toBe("object");
    expect(r.neu).toBe(true);
  });
  it("parité SQL = JS (speicher.js verboteneSchluessel) sur 8 cas", async () => {
    for (const [x, soll] of FAELLE) {
      expect([J(x), await verboten(x)]).toEqual([J(x), soll]);
      expect([J(x), verboteneSchluessel(x, false)]).toEqual([J(x), soll]);
    }
  });
  it("inverse : rend exactement le corps de 20261218540000, puis la migration se rejoue à l'identique", async () => {
    const mit = await def();
    await W.exec(datei("supabase/rollback/20261218595000_v2_dossier_grund_inverse.sql"));
    const ohne = await def();
    expect(await verboten({ quellen: { abwesenheit: { "anna-a": { grund: "Krankheit" } } } })).toBe(false);   // l'état d'avant
    await W.exec(datei("supabase/migrations/20261218540000_v2_dossier_wohnort.sql"));
    expect(await def()).toBe(ohne);
    await W.exec(datei("supabase/migrations/20261218595000_v2_dossier_grund.sql"));
    expect(await def()).toBe(mit);
    expect(await q("select count(*)::int n from public.zwilling_entscheidungen")).toEqual([{ n: 1 }]);   // aucune donnée touchée
  });
});
