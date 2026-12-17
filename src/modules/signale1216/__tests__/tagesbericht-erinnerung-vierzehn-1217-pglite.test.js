// ============================================================
//  C8 K5 (REPRISE, 17.12.2026) — 20261217201700 : la Lohnbuchhaltung relancée pour SON Tagesbericht (profil du bureau).
//  Arbre ENTIER. DONNÉES INVENTÉES. État prod reconstruit comme aux bancs K1/K2/K4 (catalogue prodZustand, anciens renvois du
//  plan, profil vide), puis 201400, 201500, 201600.
//   ① avant : les 13 profils de 201600 ;  ② 201700 : + lohn, plan = celui d'une base neuve, catalogue intact ;
//   ③ rejouée : rien ; valeur réglée autrement gardée ; inverse = avant ; re-aller = après ;
//   ④ client : Lohn reçoit cette seule relance ; aucun fichier de paie dans la migration.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { prodZustand } from "../../../../scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs";
import { SIGNALE, signaleFuerProfil } from "../signalPlan.js";

const DATEI = "20261217201700_tagesbericht_erinnerung_vierzehn.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217201700_tagesbericht_erinnerung_vierzehn_inverse.sql", "utf8");
const VOR = ["20261217201400_jumeau_katalog_waisen.sql", "20261217201500_signale_v2_verteilung.sql", "20261217201600_tagesbericht_erinnerung_buero.sql"];
const PLAN_ALT = fs.readFileSync("supabase/rollback/20261217201200_signale_v2_plan_ablauf_inverse.sql", "utf8");
const B13 = ["teamleiter", "master", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "qm"];
const B14 = [...B13, "lohn"];
const lit = (x) => `'${String(x).replace(/'/g, "''")}'`;
const ZEILE = (r) => `(${lit(r.ablauf_id)}, ${lit(r.ablauf_name)}, ${r.nr}, ${lit(r.titel)}, ${lit(r.profil)}, ${r.auch.length ? `array[${r.auch.map(lit).join(", ")}]::text[]` : "'{}'::text[]"}, ${r.frist_werktage ?? "null"})`;
let W;
const PLAN_SQL = "select typ, neu_typ, profile, kanal, ablauf, frist_std::text, frist_wt from public.signale_v2_plan order by 1";
const KAT_SQL = "select ablauf_id, nr, profil, auch from public.jumeau_katalog_1216 order by 1, 2";
const bild = async (db = W) => ({ plan: (await db.query(PLAN_SQL)).rows, katalog: (await db.query(KAT_SQL)).rows });
const tb = async () => (await W.query("select profile from public.signale_v2_plan where typ = 'tagesbericht_erinnerung'")).rows[0].profile;

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [...VOR, DATEI] });
  await W.exec("delete from public.jumeau_katalog_1216");   // banc seulement (PGlite) : l'état prod reconstruit
  await W.exec(`insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values ${[...prodZustand().values()].map(ZEILE).join(",\n")}`);
  await W.exec(PLAN_ALT);
  await W.exec("update public.signale_v2_plan set profile = '{}'::text[], ablauf = 'tagesbericht_tagesberichtrepository#1' where typ = 'tagesbericht_erinnerung'");
  for (const f of VOR) await W.exec(fs.readFileSync(`supabase/migrations/${f}`, "utf8"));
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("201700 : la Lohnbuchhaltung relancée pour son propre Tagesbericht", () => {
  let vorher, nach;
  it("① avant (après 201600) : les 13 profils du bureau", async () => {
    expect(await tb()).toEqual(B13);
    vorher = await bild();
  });
  it("② 201700 : + lohn ; le plan = celui d'une base neuve ; le catalogue intact (aucune ligne lohn)", async () => {
    await W.exec(MIG);
    expect(await tb()).toEqual(B14);
    nach = await bild();
    expect(nach.katalog).toEqual(vorher.katalog);
    expect(nach.katalog.some((r) => r.profil === "lohn" || r.auch.includes("lohn"))).toBe(false);
    expect(nach.plan.filter((r, i) => JSON.stringify(r) !== JSON.stringify(vorher.plan[i])).map((r) => r.typ)).toEqual(["tagesbericht_erinnerung"]);
    const neu = await weltAufbauen();
    try { expect((await bild(neu)).plan).toEqual(nach.plan); } finally { await neu.close(); }
  }, 900000);
  it("③ rejouée : rien ; valeur réglée autrement gardée ; inverse = avant ; re-aller = après", async () => {
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
    await W.exec(INV);
    expect(await bild()).toEqual(vorher);
    await W.exec(INV);
    expect(await bild()).toEqual(vorher);
    await W.exec("update public.signale_v2_plan set profile = array['verwaltung']::text[] where typ = 'tagesbericht_erinnerung'");   // banc seulement
    await W.exec(MIG);
    expect(await tb()).toEqual(["verwaltung"]);
    await W.exec(`update public.signale_v2_plan set profile = array[${B13.map(lit).join(", ")}]::text[] where typ = 'tagesbericht_erinnerung'`);
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
  });
  it("④ client : Lohn reçoit cette seule relance ; la migration ne touche que le plan", () => {
    expect(SIGNALE.find((s) => s.typ === "tagesbericht_erinnerung").an).toEqual(B14);
    expect(signaleFuerProfil("lohn", { "concept:signale_v2_1216": "an" }).map((s) => s.typ)).toEqual(["tagesbericht_erinnerung"]);
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect([...sql.matchAll(/\bupdate\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["signale_v2_plan"]);
    expect(sql).not.toMatch(/\b(delete|insert|drop|truncate)\b|\blohn_\w+|public\.lohn/i);
  });
});
