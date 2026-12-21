// ============================================================
//  C8 LOT K1 (REPRISE, 17.12.2026) — 20261217201400 : les lignes orphelines de jumeau_katalog_1216 (prod, staging) ; renvois
//  rattachés au remplaçant du code, puis lignes retirées. Arbre ENTIER. DONNÉES INVENTÉES (niveaux de banc).
//  L'état prod est reconstruit SANS lire la prod (katalog-waisen-sql.mjs prodZustand) : relevé figé aux ids moteur ∪ 201000
//  − les 162 lignes retirées par la coordination = 1 442 lignes, 534 Abläufe ; le plan des signaux sur ses 12 anciens renvois
//  (l'inverse de 201200) ; des niveaux du moteur posés par un client.
//   ① l'état prod ;
//   ② 201400 : chaque renvoi du plan pointe sur un pas du code ; le catalogue = celui du code, plus la seule ligne encore
//      citée par un niveau (gardée) ; rien d'autre ne bouge (moteur, classes de protection, suites) ;
//   ③ rejouée : rien ; le niveau retiré, rejouée : le catalogue du code exactement ; une base neuve donne le même ;
//   ④ l'inverse rend l'état prod du catalogue ; re-aller = après ;
//   ⑤ le texte : liste explicite, une seule table où l'on retire, aucune regex ; la sortie du script.
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { zeilen, zeilenGepostet } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs"; import { DELTAS_1218 } from "../../../../scripts/adapt-jumeau-1216/deltas-1218.mjs";   // ROUGES 1218
import { prodZustand, waisen, PLAN, ERSATZ } from "../../../../scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs";

const DATEI = "20261217201400_jumeau_katalog_waisen.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217201400_jumeau_katalog_waisen_inverse.sql", "utf8");
const PLAN_ALT = fs.readFileSync("supabase/rollback/20261217201200_signale_v2_plan_ablauf_inverse.sql", "utf8");
const BLEIBT = "verwaltung_kv#3";   // un niveau du moteur posé sur ce pas : la ligne reste
const lit = (x) => `'${String(x).replace(/'/g, "''")}'`;
const ZEILE = (r) => `(${lit(r.ablauf_id)}, ${lit(r.ablauf_name)}, ${r.nr}, ${lit(r.titel)}, ${lit(r.profil)}, ${r.auch.length ? `array[${r.auch.map(lit).join(", ")}]::text[]` : "'{}'::text[]"}, ${r.frist_werktage ?? "null"})`;
const sortiert = (xs) => xs.map(({ ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage }) => ({ ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage }))
  .sort((a, b) => (a.ablauf_id < b.ablauf_id ? -1 : a.ablauf_id > b.ablauf_id ? 1 : a.nr - b.nr));
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const katalog = () => q("select ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage from public.jumeau_katalog_1216 order by 1, 3");
const plan = () => q("select typ, ablauf from public.signale_v2_plan order by 1");
const rest = async () => ({
  stufen: await q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3"),
  schutz: await q("select art, element, kategorie, version from public.netz_schutz_klassen order by 1, 2"),
  folgen: await q("select von, nach, schritt, signal from public.vernetzung_folgen order by 1, 2"),
});
const PROD = sortiert([...prodZustand().values()]);
const CODE = sortiert(zeilen());   // le code d'aujourd'hui : une base neuve (deltas compris) le porte
// ROUGES 1218 : 201400 a été écrite sur le code DE SON TEMPS = le code + les lignes qu'un delta a retirées depuis
const CODE_POSE = sortiert(zeilenGepostet());
// C8 K4 (17.12) : en prod (201000 figée), les 6 pas « Tagesbericht schreiben » portent encore « mitarbeiter » jusqu'à 201600 ;
// une base neuve passe par 201600 et porte le code exactement
const VOR_K4 = (r) => (r.ablauf_id === "d2_tagesbericht_tagesbericht_schreiben" && r.nr >= 1 && r.nr <= 6 ? { ...r, profil: "mitarbeiter", auch: [] } : r);
const CODE_PROD = CODE_POSE.map(VOR_K4);

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [DATEI, ...DELTAS_1218.map((d) => `${d.migration}.sql`)] });   // ROUGES 1218 : 201400 jugée seule, sans les deltas posés après
  await W.exec("delete from public.jumeau_katalog_1216");   // banc seulement (PGlite) : la table remplacée par l'état prod reconstruit
  await W.exec(`insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values ${PROD.map(ZEILE).join(",\n")}`);
  await W.exec(PLAN_ALT);   // les 12 anciens renvois du plan, comme en prod
  const stufe = (art, el) => q("insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ($1, $2, 'alle', 1, 'Banc C8 K1')", [art, el]);
  await stufe("schritt", BLEIBT);
  await stufe("ablauf", "tagesbericht_steuerungrepository");   // l'Ablauf vit : ne retient pas ses pas en trop
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("201400 : les orphelins du catalogue, rattachés puis retirés", () => {
  let vorher, nach;
  it("① l'état prod : 1 442 lignes, 534 Abläufe, 66 orphelines, 12 renvois du plan vers elles", async () => {
    const k = await katalog();
    expect(k).toHaveLength(1442);
    expect(new Set(k.map((r) => r.ablauf_id)).size).toBe(534);
    expect(waisen()).toHaveLength(66);
    expect(Object.keys(ERSATZ).sort()).toEqual([...new Set(waisen().filter((r) => r.ganz).map((r) => r.ablauf_id))].sort());
    const wk = new Set(waisen().map((r) => `${r.ablauf_id}#${r.nr}`));
    const p = await plan();
    expect(p.filter((r) => wk.has(r.ablauf))).toHaveLength(12);
    // ce que la coordination a vu sous ces noms et qui n'est PAS un renvoi au catalogue
    expect((await q("select art, element from public.netz_schutz_klassen where element ~ 'ln_klaerung'"))).toEqual([{ art: "signal", element: "glocke:ln_klaerung" }]);
    expect((await q("select count(*)::int n from public.vernetzung_folgen where signal ~ 'state:statistik_entscheidungen'"))[0].n).toBe(1);
    vorher = await rest();
  });

  it("② 201400 : chaque renvoi sur un pas du code ; le catalogue du code + la seule ligne citée ; le reste intact", async () => {
    await W.exec(MIG);
    nach = { katalog: await katalog(), plan: await plan() };
    const keys = new Set(nach.katalog.map((r) => `${r.ablauf_id}#${r.nr}`));
    const p = new Map(nach.plan.map((r) => [r.typ, r.ablauf]));
    for (const [typ, , neu] of PLAN) expect(p.get(typ), typ).toBe(neu);
    for (const r of nach.plan) if (r.ablauf && r.ablauf !== "*") expect(keys.has(r.ablauf), `${r.typ} → ${r.ablauf}`).toBe(true);   // « * » : tout pas qui attend (kette_schritt_wartet, netz_motor)
    // les mêmes renvois que 20261217201200 (signalPlan.js, régénérée dans 20261216300000) : une seule vérité
    const R12 = fs.readFileSync("supabase/migrations/20261217201200_signale_v2_plan_ablauf.sql", "utf8");
    for (const [typ, , neu] of PLAN) expect(R12).toContain(`(${lit(typ)}, ${neu == null ? "null" : lit(neu)}::text)`);
    const bleibt = PROD.filter((r) => `${r.ablauf_id}#${r.nr}` === BLEIBT);
    expect(bleibt).toHaveLength(1);
    expect(sortiert(nach.katalog)).toEqual(sortiert([...CODE_PROD, ...bleibt]));
    expect(await rest()).toEqual(vorher);
  });

  it("③ rejouée : rien ; le niveau retiré, rejouée : le catalogue du code exactement ; base neuve : idem", async () => {
    await W.exec(MIG);
    expect(await katalog()).toEqual(nach.katalog);
    expect(await plan()).toEqual(nach.plan);
    await W.exec(`delete from public.netz_motor_stufen where grund = 'Banc C8 K1' and element = '${BLEIBT}'`);   // banc seulement
    await W.exec(MIG);
    expect(sortiert(await katalog())).toEqual(CODE_PROD);
    const neu = await weltAufbauen();
    try {
      expect(sortiert((await neu.query("select ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage from public.jumeau_katalog_1216")).rows)).toEqual(CODE);
    } finally { await neu.close(); }
  }, 900000);

  it("④ l'inverse rend l'état prod du catalogue (le plan reste sur des pas qui existent) ; re-aller = après", async () => {
    await W.exec(INV);
    expect(sortiert(await katalog())).toEqual(PROD);
    const keys = new Set(PROD.map((r) => `${r.ablauf_id}#${r.nr}`));
    for (const r of await plan()) if (r.ablauf && r.ablauf !== "*") expect(keys.has(r.ablauf), r.typ).toBe(true);
    await W.exec(INV);
    expect(sortiert(await katalog())).toEqual(PROD);
    await W.exec(MIG);
    expect(sortiert(await katalog())).toEqual(CODE_PROD);
  });

  it("⑤ le texte : une seule table où l'on retire, par la liste explicite ; aucune regex ; la sortie du script", () => {
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect([...sql.matchAll(/\bdelete\s+from\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["jumeau_katalog_1216"]);
    expect([...sql.matchAll(/\bupdate\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["signale_v2_plan"]);
    expect(sql).not.toMatch(/information_schema|regexp_|\s~\s|\blike\b|\btruncate\b|\bdrop\b/i);
    expect(sql).toMatch(/where k\.ablauf_id = v\.ablauf_id and k\.nr = v\.nr/);
    for (const r of waisen()) expect(sql).toContain(`(${lit(r.ablauf_id)}, ${r.nr}, ${r.ganz})`);
    expect(INV.replace(/^\s*--.*$/gm, "")).not.toMatch(/\b(delete|update|drop|truncate)\b/i);
    expect(execFileSync("node", ["scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs", "--check"]).toString()).toContain("à jour");
  });
});
