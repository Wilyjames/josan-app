// ============================================================
//  LOT 51 AUTO-MAX (17.12.2026) · 20261217202000_auto_max (PGlite, arbre entier sans 202000, carte des clés de la prod).
//   ⓪ clé vernetzung:auto_max_1217 AUS : 202000 n'écrit AUCUNE donnée, le trigger ne rabat rien (le monde reste celui d'avant) ;
//   ① état prod (quelques niveaux déjà posés, dont une ligne de paie) → clé AN → 202000 : chaque Ablauf hors paie au plafond ≥ 2 a sa
//      ligne « eigen » = plafond ; une ligne au-dessus du plafond est rabattue ; la paie n'est PAS touchée (Ablauf et catalogue) ;
//      202100 (LOT 51b, décision du 17.12 qui remplace « Projekte garde son niveau » et « lignes de la Leitung gardées ») :
//      chaque ligne du catalogue du Zwilling hors paie = sa grenze, Projekte et Leitung comprises ; paie intouchée ; chiffres ;
//   ② le serveur applique le plafond : un niveau posé au-dessus (insert, update, setter) est rabattu ;
//   ③ rejouable : un second passage ne change rien ; ④ inverse : EXACTEMENT l'état prod (lignes, auteurs, dates, motifs).
//   ⑤ LOT 53 (18.12) : 202000 est figée (gel autoMax.202000.json, posée en prod) ; 20261217202200_auto_max_nachzug monte au
//      nouveau plafond du code (autoMax.gen.json) les Abläufe qui ont bougé depuis (LOT 52), clé AN seulement, paie intouchée ;
//      le trigger rabat ensuite au nouveau plafond ; rejouable ; inverse 202200 → 202100 → 202000 = état prod exact.
//  DONNÉES INVENTÉES. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const R = process.cwd();
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const MIG = fs.readFileSync(path.join(R, "supabase/migrations/20261217202000_auto_max.sql"), "utf8");
const INV = fs.readFileSync(path.join(R, "supabase/rollback/20261217202000_auto_max_inverse.sql"), "utf8");
const MIG2 = fs.readFileSync(path.join(R, "supabase/migrations/20261217202100_auto_max_katalog.sql"), "utf8");
const INV2 = fs.readFileSync(path.join(R, "supabase/rollback/20261217202100_auto_max_katalog_inverse.sql"), "utf8");
const MIG3 = fs.readFileSync(path.join(R, "supabase/migrations/20261217202200_auto_max_nachzug.sql"), "utf8");
const INV3 = fs.readFileSync(path.join(R, "supabase/rollback/20261217202200_auto_max_nachzug_inverse.sql"), "utf8");
const GEN = JSON.parse(fs.readFileSync(path.join(R, "src", "lib", "vernetzung", "autoMax.202000.json"), "utf8")).ablaeufe;   // le gel de 202000
const NEU = JSON.parse(fs.readFileSync(path.join(R, "src", "lib", "vernetzung", "autoMax.202200.json"), "utf8")).ablaeufe;   // le gel de 202200 (posée ; LOT projekte-deckel)
const MIG4 = fs.readFileSync(path.join(R, "supabase/migrations/20261218600000_projekte_deckel.sql"), "utf8");
const INV4 = fs.readFileSync(path.join(R, "supabase/rollback/20261218600000_projekte_deckel_inverse.sql"), "utf8");
// le gel de 600000, lu dans la migration elle-même : le code d'aujourd'hui (HEUTE) a changé depuis (plafonds retirés, lots postérieurs)
const DELTA4 = [...new Map([...MIG4.matchAll(/\('([\w.]+)',\s*(\d),\s*'(\w+)'\)/g)].map((m) => [m[1], { deckel: Number(m[2]), domaene: m[3], paie: false }])).entries()];
const DELTA = Object.entries(NEU).filter(([id, a]) => !a.paie && (!GEN[id] || GEN[id].deckel !== a.deckel));
const J = (x) => JSON.stringify(x);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const bild = async () => J({
  ablauf: await q("select ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am::text, grund from public.zwilling_ablauf_stufe order by ablauf_id"),
  katalog: await q("select katalog_id, stufe, geaendert_am::text, geaendert_von from public.zwilling_autonomie order by katalog_id"),
});
const eintrag = (pred) => Object.entries(GEN).find(([, a]) => pred(a))[0];
const A4 = eintrag((a) => !a.paie && a.deckel === 4), A1 = eintrag((a) => !a.paie && a.deckel === 1), A3 = eintrag((a) => !a.paie && a.deckel === 3);
const LOHN = "fuhrpark.ablauf.schaden";
let PROD_BILD, LOHN_KAT, KAT2;

beforeAll(async () => {
  W = await weltAufbauen({ ohne: ["20261217202000_auto_max.sql", "20261217202100_auto_max_katalog.sql", "20261217202200_auto_max_nachzug.sql", "20261218600000_projekte_deckel.sql"] });
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  // l'état « prod » : quelques niveaux déjà posés par la Leitung
  await q(`insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_am, grund) values
    ($1, 1, 'eigen', '2026-12-01T08:00:00Z', 'vorsichtig'), ($2, 5, 'kette', '2026-12-02T08:00:00Z', null), ($3, 2, 'eigen', '2026-12-03T08:00:00Z', 'Lohn: von Hand')`, [A4, A1, LOHN]);
  LOHN_KAT = (await q("select id from public.zwilling_katalog where modul = 'lohn' order by id limit 1"))[0].id;
  KAT2 = (await q("select id from public.zwilling_katalog where coalesce(modul,'') <> 'lohn' and coalesce(domaene,'') <> 'lohn' order by id limit 1"))[0].id;
  await q(`insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am) values ($1, 1, '2026-12-04T08:00:00Z'), ($2, 2, '2026-12-05T08:00:00Z')`, [LOHN_KAT, KAT2]);
  PROD_BILD = await bild();
}, 900000);
afterAll(async () => { if (W) await W.close(); });

const karte = (an) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, "vernetzung:auto_max_1217": an ? "an" : "aus" })]);
describe("LOT 51 AUTO-MAX · 202000", () => {
  it("⓪ clé AUS : aucune donnée, trigger inerte", async () => {
    await karte(false);
    await W.exec(MIG); await W.exec(MIG2); await W.exec(MIG3);
    expect(await bild()).toBe(PROD_BILD);
    expect((await q("select count(*)::int n from public.zwilling_auto_max_nachzug_vorher"))[0].n).toBe(0);
    await q("update public.zwilling_ablauf_stufe set stufe = 5 where ablauf_id = $1", [A1]);
    expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [A1]))[0].stufe).toBe(5);
    expect((await q("select count(*)::int n from public.zwilling_auto_max_vorher"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.zwilling_auto_max_katalog_vorher"))[0].n).toBe(0);
    await W.exec(INV3); await W.exec(INV2); await W.exec(INV); expect(await bild()).toBe(PROD_BILD);
  }, 900000);

  it("① niveaux au plafond, paie intouchée, chiffres", async () => {
    await karte(true);
    const vorher = await q("select stufe, quelle, count(*)::int n from public.zwilling_ablauf_stufe group by 1, 2 order by 1, 2");
    await W.exec(MIG);
    const st = Object.fromEntries((await q("select ablauf_id, stufe, quelle from public.zwilling_ablauf_stufe")).map((r) => [r.ablauf_id, r]));
    expect(st[A4]).toMatchObject({ stufe: 4, quelle: "eigen" });
    expect(st[A3]).toMatchObject({ stufe: 3, quelle: "eigen" });
    expect(st[A1].stufe).toBe(1);   // rabattu (5 → plafond 1)
    expect(st[LOHN]).toMatchObject({ stufe: 2, quelle: "eigen" });   // paie : intouchée
    const ziel = Object.entries(GEN).filter(([, a]) => !a.paie && a.deckel >= 2);
    const da = (await q("select k.ablauf_id from public.zwilling_ablauf_kette k where not k.paie")).map((r) => r.ablauf_id);
    const erwartet = ziel.filter(([id]) => da.includes(id));
    expect(erwartet.length).toBeGreaterThan(150);
    for (const [id, a] of erwartet) expect(st[id] && st[id].stufe, id).toBe(a.deckel);
    for (const [id] of Object.entries(GEN).filter(([, a]) => a.paie)) if (id !== LOHN) expect(st[id], id).toBeUndefined();
    expect(J(JSON.parse(await bild()).katalog)).toBe(J(JSON.parse(PROD_BILD).katalog));   // 202000 seule : catalogue intouché
    await W.exec(MIG2);
    const kat = Object.fromEntries((await q("select katalog_id, stufe from public.zwilling_autonomie")).map((r) => [r.katalog_id, r.stufe]));
    const grenze = async (id) => (await q("select public.zwilling_autonomie_grenze($1) g", [id]))[0].g;
    expect(kat[LOHN_KAT]).toBe(1);   // paie : la ligne d'avant, intouchée
    expect(kat[KAT2]).toBe(await grenze(KAT2));   // ligne de la Leitung (2) → grenze
    const proj = (await q("select id from public.zwilling_katalog where modul = 'projekte' or domaene = 'projekte' order by id limit 1"))[0];
    if (proj) expect(kat[proj.id]).toBe(await grenze(proj.id));   // Projekte : à sa grenze (décision du 17.12)
    const lohnNeu = await q(`select k.id from public.zwilling_katalog k join public.zwilling_autonomie a on a.katalog_id = k.id where (k.modul = 'lohn' or k.domaene = 'lohn') and k.id <> $1`, [LOHN_KAT]);
    expect(lohnNeu).toEqual([]);
    const ueber = await q("select a.katalog_id from public.zwilling_autonomie a where a.stufe > public.zwilling_autonomie_grenze(a.katalog_id)");
    expect(ueber).toEqual([]);
    // chiffres avant → après (rapport du lot)
    const nachher = await q(`select coalesce(d.domaene, '(ohne)') domaene, s.stufe, count(*)::int n from public.zwilling_ablauf_stufe s left join public.zwilling_ablauf_deckel d using (ablauf_id) group by 1, 2 order by 1, 2`);
    const katN = await q("select stufe, count(*)::int n from public.zwilling_autonomie group by 1 order by 1");
    const katD = await q("select coalesce(k.domaene, '?') domaene, a.stufe, count(*)::int n from public.zwilling_autonomie a join public.zwilling_katalog k on k.id = a.katalog_id group by 1, 2 order by 1, 2");
    if (process.env.AUTO_MAX_ZAHLEN) fs.writeFileSync(process.env.AUTO_MAX_ZAHLEN, J({ vorher, nachher, katalog: katN, katalogDomaene: katD, katalogGesamt: (await q("select count(*)::int n from public.zwilling_katalog"))[0].n }, null, 1));
    expect(nachher.length).toBeGreaterThan(3);
  }, 900000);

  it("② le serveur rabat un niveau au-dessus du plafond", async () => {
    await q("update public.zwilling_ablauf_stufe set stufe = 5 where ablauf_id = $1", [A3]);
    expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [A3]))[0].stufe).toBe(3);
    await q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [A1]);
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 4, 'eigen')", [A1]);
    expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [A1]))[0].stufe).toBe(1);
    // remise dans l'état d'après 202000 pour la suite
    await q("update public.zwilling_ablauf_stufe set stufe = 1, quelle = 'kette', gesetzt_am = '2026-12-02T08:00:00Z', grund = null where ablauf_id = $1", [A1]);
  }, 900000);

  it("③ rejouable : un second passage ne change rien", async () => {
    const eins = await bild();
    await W.exec(MIG); await W.exec(MIG2);
    expect(await bild()).toBe(eins);
  }, 900000);

  it("⑤ LOT 53 · 202200 : les Abläufe du delta au nouveau plafond, paie intouchée, rejouable", async () => {
    expect(DELTA.length).toBeGreaterThan(0);
    const da = new Set((await q("select k.ablauf_id from public.zwilling_ablauf_kette k where not k.paie")).map((r) => r.ablauf_id));
    const ziel = DELTA.filter(([id]) => da.has(id));
    expect(ziel.length).toBeGreaterThan(0);
    const vor = JSON.parse(await bild()).ablauf;
    // clé AUS : rien
    await karte(false); await W.exec(MIG3);
    expect(JSON.parse(await bild()).ablauf).toEqual(vor);
    expect((await q("select count(*)::int n from public.zwilling_auto_max_nachzug_vorher"))[0].n).toBe(0);
    await karte(true); await W.exec(MIG3);
    const st = Object.fromEntries((await q("select ablauf_id, stufe, quelle from public.zwilling_ablauf_stufe")).map((r) => [r.ablauf_id, r]));
    const dk = Object.fromEntries((await q("select ablauf_id, deckel from public.zwilling_ablauf_deckel")).map((r) => [r.ablauf_id, r.deckel]));
    for (const [id, a] of ziel) { expect(dk[id], id).toBe(a.deckel); if (a.deckel >= 2) expect(st[id], id).toMatchObject({ stufe: a.deckel, quelle: "eigen" }); }
    // le reste : exactement comme après 202000 (rien d'autre touché, paie comprise)
    const ids = new Set(ziel.map(([id]) => id));
    const rest = (b) => b.filter((r) => !ids.has(r.ablauf_id));
    expect(rest(JSON.parse(await bild()).ablauf)).toEqual(rest(vor));
    expect(st[LOHN]).toMatchObject({ stufe: 2, quelle: "eigen" });
    // le trigger rabat désormais au NOUVEAU plafond
    const [hoch] = ziel.find(([, a]) => a.deckel === 4) || [];
    if (hoch) {
      await q("update public.zwilling_ablauf_stufe set stufe = 5 where ablauf_id = $1", [hoch]);
      expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [hoch]))[0].stufe).toBe(4);
    }
    const zwei = await bild();
    await W.exec(MIG2); await W.exec(MIG3);
    expect(await bild()).toBe(zwei);   // rejouable
    // inverse 202200 seule : l'état d'après 202000 + 202100, à l'octet
    await W.exec(INV3);
    expect(JSON.parse(await bild()).ablauf).toEqual(vor);
    for (const [id] of ziel) expect((await q("select deckel from public.zwilling_ablauf_deckel where ablauf_id = $1", [id]))[0].deckel, id).toBe(GEN[id].deckel);
    expect((await q("select to_regclass('public.zwilling_auto_max_nachzug_vorher') t"))[0].t).toBe(null);
    await W.exec(MIG3);   // reposée, pour l'inverse complet ④
  }, 900000);

  it("⑥ LOT projekte-deckel · 600000 : projets et Nachtrag rabattus à 2, quelle que soit la clé ; paie intouchée ; rejouable ; inverse exact", async () => {
    expect(DELTA4.length).toBeGreaterThan(0);
    expect(DELTA4.every(([id, a]) => a.deckel <= 2 && a.deckel < NEU[id].deckel)).toBe(true);   // ne fait que baisser
    expect(DELTA4.every(([id, a]) => a.domaene === "projekte" || id === "D2.ln.nachtragAbrechnen")).toBe(true);
    const da = new Set((await q("select k.ablauf_id from public.zwilling_ablauf_kette k where not k.paie")).map((r) => r.ablauf_id));
    const ziel = DELTA4.filter(([id]) => da.has(id));
    expect(ziel.length).toBeGreaterThan(0);
    // un niveau posé à la main au-dessus (clé AUS : le trigger ne rabat pas) — 600000 le rabat quand même
    await karte(false);
    const [hand] = ziel[0];
    await q("update public.zwilling_ablauf_stufe set stufe = 5, grund = 'Hand' where ablauf_id = $1", [hand]);
    if (!(await q("select 1 from public.zwilling_ablauf_stufe where ablauf_id = $1", [hand])).length)
      await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_am, grund) values ($1, 5, 'eigen', '2026-12-06T08:00:00Z', 'Hand')", [hand]);
    const vor = await bild();
    const dkVor = await q("select ablauf_id, deckel, domaene from public.zwilling_ablauf_deckel order by ablauf_id");
    await W.exec(MIG4);
    const st = Object.fromEntries((await q("select ablauf_id, stufe from public.zwilling_ablauf_stufe")).map((r) => [r.ablauf_id, r.stufe]));
    const dk = Object.fromEntries((await q("select ablauf_id, deckel from public.zwilling_ablauf_deckel")).map((r) => [r.ablauf_id, r.deckel]));
    for (const [id, a] of ziel) { expect([id, dk[id]]).toEqual([id, a.deckel]); if (st[id] != null) expect([id, st[id] <= a.deckel]).toEqual([id, true]); }
    expect(st[hand]).toBe(2);
    const ids = new Set(ziel.map(([id]) => id));
    const rest = (b) => JSON.parse(b).ablauf.filter((r) => !ids.has(r.ablauf_id));
    expect(rest(await bild())).toEqual(rest(vor));   // rien d'autre touché, paie comprise
    expect(st[LOHN]).toBe(2);
    expect(JSON.parse(await bild()).katalog).toEqual(JSON.parse(vor).katalog);
    // clé AN : le serveur rabat désormais à 2 une demande plus haute
    await karte(true);
    await q("update public.zwilling_ablauf_stufe set stufe = 4 where ablauf_id = $1", [hand]);
    expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [hand]))[0].stufe).toBe(2);
    await karte(false);
    await q("update public.zwilling_ablauf_stufe set stufe = 2 where ablauf_id = $1", [hand]);
    const zwei = await bild();
    await W.exec(MIG4);
    expect(await bild()).toBe(zwei);   // rejouable
    // inverse : les lignes d'avant, lues dans la sauvegarde
    await W.exec(INV4);
    expect(await bild()).toBe(vor);
    expect(await q("select ablauf_id, deckel, domaene from public.zwilling_ablauf_deckel order by ablauf_id")).toEqual(dkVor);
    expect((await q("select to_regclass('public.zwilling_projekte_deckel_vorher') t"))[0].t).toBe(null);
  }, 900000);

  it("④ inverse : exactement l'état prod", async () => {
    await W.exec(INV3); await W.exec(INV2); await W.exec(INV);
    expect(await bild()).toBe(PROD_BILD);
    expect((await q("select to_regclass('public.zwilling_ablauf_deckel') t, to_regclass('public.zwilling_auto_max_vorher') v, to_regclass('public.zwilling_auto_max_katalog_vorher') k"))[0]).toEqual({ t: null, v: null, k: null });
    expect(await q("select tgname from pg_trigger where tgname = 'zwilling_ablauf_stufe_deckel'")).toEqual([]);
  }, 900000);
});
