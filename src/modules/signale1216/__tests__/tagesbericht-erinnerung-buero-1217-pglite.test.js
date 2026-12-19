// ============================================================
//  C8 K4 (REPRISE, 17.12.2026) — 20261217201600 : la relance du Tagesbericht aux profils du bureau (Chefin : « seuls les profils
//  du bureau donnent les Tagesberichte »). Arbre ENTIER. DONNÉES INVENTÉES. L'état prod est reconstruit comme aux bancs K1/K2 :
//  catalogue = katalog-waisen-sql.mjs prodZustand, anciens renvois du plan ; puis 201400 (K1) et 201500 (K2).
//   ① l'état prod : le pas et le signal encore « mitarbeiter » / sans profil ;
//   ② 201600 : signal = les 13 profils du bureau qui ont la page, pas = teamleiter + 12 « auch » ; plan et catalogue = ceux d'une
//      base neuve ; rien d'autre ne bouge ;
//   ③ la cloche reste à la personne : une cloche « konto:<id> » d'un compte bureau passe telle quelle ;
//   ④ rejouée : rien ; valeur réglée autrement gardée ; l'inverse rend l'état d'avant ; re-aller = après ;
//   ⑤ le client : aucun Mitarbeiter, ni GF ; Lohn relancé (décision du 17.12) ; la page du bureau seulement.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { prodZustand } from "../../../../scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs";
import { zeilen } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs"; import { DELTAS_1218 } from "../../../../scripts/adapt-jumeau-1216/deltas-1218.mjs";
import { SIGNALE } from "../signalPlan.js";
import { ALLE_PROFILE } from "../../../lib/roles.js";

const DATEI = "20261217201600_tagesbericht_erinnerung_buero.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217201600_tagesbericht_erinnerung_buero_inverse.sql", "utf8");
const VOR = ["20261217201400_jumeau_katalog_waisen.sql", "20261217201500_signale_v2_verteilung.sql"].map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8"));
const PLAN_ALT = fs.readFileSync("supabase/rollback/20261217201200_signale_v2_plan_ablauf_inverse.sql", "utf8");
const AB = "d2_tagesbericht_tagesbericht_schreiben";
const BUERO = ["teamleiter", "master", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "qm"];
// le signal : les mêmes + Lohn (décision du 17.12) ; le catalogue SQL écarte Lohn (katalog-sql : paie)
const AN = [...BUERO, "lohn"];
const lit = (x) => `'${String(x).replace(/'/g, "''")}'`;
const ZEILE = (r) => `(${lit(r.ablauf_id)}, ${lit(r.ablauf_name)}, ${r.nr}, ${lit(r.titel)}, ${lit(r.profil)}, ${r.auch.length ? `array[${r.auch.map(lit).join(", ")}]::text[]` : "'{}'::text[]"}, ${r.frist_werktage ?? "null"})`;
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const PLAN_SQL = "select typ, neu_typ, profile, kanal, ablauf, frist_std::text, frist_wt from public.signale_v2_plan order by 1";
const KAT_SQL = "select ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage from public.jumeau_katalog_1216 order by 1, 3";
const bild = async (db = W) => ({ plan: (await db.query(PLAN_SQL)).rows, katalog: (await db.query(KAT_SQL)).rows });
const tb = async () => (await q("select profile, ablauf from public.signale_v2_plan where typ = 'tagesbericht_erinnerung'"))[0];
const schritte = () => q("select nr, profil, auch from public.jumeau_katalog_1216 where ablauf_id = $1 order by nr", [AB]);

beforeAll(async () => {
  W = await weltAufbauen({ ohne: ["20261217201400_jumeau_katalog_waisen.sql", "20261217201500_signale_v2_verteilung.sql", DATEI, ...DELTAS_1218.map((d) => `${d.migration}.sql`)] });   // ROUGES 1218 : les deltas posés après, joués plus bas dans leur ordre
  await W.exec("delete from public.jumeau_katalog_1216");   // banc seulement (PGlite) : l'état prod reconstruit
  await W.exec(`insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values ${[...prodZustand().values()].map(ZEILE).join(",\n")}`);
  await W.exec(PLAN_ALT);
  // la prod porte le plan de 300000 d'avant K4 : tagesbericht_erinnerung sans profil (« jedes », puis K2)
  await W.exec("update public.signale_v2_plan set profile = '{}'::text[], ablauf = 'tagesbericht_tagesberichtrepository#1' where typ = 'tagesbericht_erinnerung'");
  for (const m of VOR) await W.exec(m);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("201600 : la relance du Tagesbericht va aux profils du bureau, chacun pour son rapport", () => {
  let vorher, nach;
  it("① l'état prod (après K1, K2) : pas « mitarbeiter », signal sans profil", async () => {
    expect(await tb()).toEqual({ profile: [], ablauf: `${AB}#1` });
    const s = await schritte();
    expect(s).toHaveLength(6);
    for (const r of s) expect([r.nr, r.profil, r.auch]).toEqual([r.nr, "mitarbeiter", []]);
    vorher = await bild();
  });

  it("② 201600 : 13 profils du bureau ; le pas au bureau ; plan et catalogue = ceux d'une base neuve ; rien d'autre", async () => {
    await W.exec(MIG);
    expect(await tb()).toEqual({ profile: AN, ablauf: `${AB}#1` });
    for (const r of await schritte()) expect([r.nr, r.profil, r.auch]).toEqual([r.nr, "teamleiter", BUERO.slice(1)]);
    nach = await bild();
    const typ = (b) => b.plan.map((r) => JSON.stringify(r));
    expect(nach.plan.filter((r, i) => typ(vorher)[i] !== JSON.stringify(r)).map((r) => r.typ)).toEqual(["tagesbericht_erinnerung"]);
    expect(nach.katalog.filter((r, i) => JSON.stringify(vorher.katalog[i]) !== JSON.stringify(r)).map((r) => `${r.ablauf_id}#${r.nr}`))
      .toEqual([1, 2, 3, 4, 5, 6].map((n) => `${AB}#${n}`));
    for (const d of DELTAS_1218) await W.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${d.migration}.sql`, "utf8")));   // ROUGES 1218 : puis les deltas, comme la prod
    const nachDeltas = await bild();
    const neu = await weltAufbauen();
    try {
      const b = await bild(neu);
      expect(b.plan).toEqual(nachDeltas.plan);
      expect(b.katalog).toEqual(nachDeltas.katalog);
      // une base neuve porte exactement le catalogue du code (400000 régénérée ; 201000 figée remise d'aplomb par 201600)
      const code = zeilen().map(({ ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage }) => ({ ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage }))
        .sort((a, c) => (a.ablauf_id < c.ablauf_id ? -1 : a.ablauf_id > c.ablauf_id ? 1 : a.nr - c.nr));
      expect(b.katalog).toEqual(code);
    } finally { await neu.close(); }
    for (const d of [...DELTAS_1218].reverse()) await W.exec(__anwenden(() => fs.readFileSync(`supabase/rollback/${d.migration}_inverse.sql`, "utf8")));   // ROUGES 1218 : W revient à l'après-201600 (④)
    expect(await bild()).toEqual(nach);
  }, 900000);

  it("③ la cloche reste à la personne : envoyée « konto:<id> » ; la liste des profils ne joue que pour « dispo:<profil> »", async () => {
    const quelle = (await q("select pg_get_functiondef('public.tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean)'::regprocedure) d"))[0].d;
    expect(quelle).toMatch(/notification_upsert\(p_profil, 'tagesbericht_erinnerung'/);
    const upsert = (await q("select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'notification_upsert'"))
      .map((r) => r.d).join("\n");
    expect(upsert).toMatch(/'konto:' \|\| p_empfaenger::text/);
    const trg = (await q("select pg_get_functiondef('public.signale_v2_vor_einfuegen()'::regprocedure) d"))[0].d;
    // chaque usage de p.profile est sous une branche « dispo:% »
    const zeilen = trg.split("\n"); let dispo = false; const frei = [];
    for (const z of zeilen) { if (/v_an like 'dispo:%'/.test(z)) dispo = true; if (/p\.profile/.test(z) && !dispo) frei.push(z.trim()); }
    expect(frei).toEqual([]);
  });

  it("④ rejouée : rien ; valeur réglée autrement gardée ; l'inverse rend l'état d'avant ; re-aller = après", async () => {
    const ohneBanc = async () => { const b = await bild(); return b; };
    await W.exec(MIG);
    expect(await ohneBanc()).toEqual(nach);
    await W.exec(INV);
    expect(await bild()).toEqual(vorher);
    await W.exec(INV);
    expect(await bild()).toEqual(vorher);
    await W.exec("update public.signale_v2_plan set profile = array['verwaltung']::text[] where typ = 'tagesbericht_erinnerung'");   // banc seulement
    await W.exec(MIG);
    expect((await tb()).profile).toEqual(["verwaltung"]);
    await W.exec("update public.signale_v2_plan set profile = '{}'::text[] where typ = 'tagesbericht_erinnerung'");
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
  });

  it("⑤ le client : bureau seulement (Lohn compris) — ni Mitarbeiter, ni GF ; texte de la migration", () => {
    const s = SIGNALE.find((x) => x.typ === "tagesbericht_erinnerung");
    expect(s).toMatchObject({ an: AN, ablauf: `${AB}#1`, eigene: true });
    expect(s.an).not.toContain("mitarbeiter");
    expect(new Set(s.an)).toEqual(new Set(ALLE_PROFILE.filter((p) => p !== "chefin")));
    const k = zeilen().filter((r) => r.ablauf_id === AB);
    expect(k.map((r) => [r.nr, r.profil, r.auch])).toEqual([1, 2, 3, 4, 5, 6].map((n) => [n, "teamleiter", BUERO.slice(1)]));
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect([...sql.matchAll(/\bupdate\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["signale_v2_plan", "jumeau_katalog_1216"]);
    expect(sql).not.toMatch(/\b(delete|insert|drop|truncate)\b/i);
  });
});
