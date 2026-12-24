// ============================================================
//  planspiel:prognose_datiert_1223 — les prévisions datées (migration 20261222188100), sur l'arbre ENTIER. DONNÉES INVENTÉES.
//   ① clé AUS : le job n'écrit rien, la lecture dit « Ausgeschaltet » ; ② la règle, à 7, 30, 90 jours, avec ses hypothèses, égale à celle de l'écran ;
//   ③ jamais modifiée, jamais effacée, jamais antidatée ; ④ le résultat réel seulement quand toutes les semaines sont mesurées ; ⑤ droits ; ⑥ inverse.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";
import { datiertAuswerten } from "../prognoseDatiert.js";
import { prognoseJeGare } from "../../../planspiel1215/host/plan1222/optimum/prognose.js";

const J = JSON.stringify, lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261222188100_planspiel_prognose_datiert_1223.sql"), INV = lies("supabase/rollback/20261222188100_planspiel_prognose_datiert_1223_inverse.sql");
const N30 = "20261224003000_vorhersage_ab_erster_woche_1224", NEU = lies(`supabase/migrations/${N30}.sql`), NEU_INV = lies(`supabase/rollback/${N30}_inverse.sql`);
const KEY = "planspiel:prognose_datiert_1223", T = "public.planspiel_prognose_datiert";
let W, MO; const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p, rolle = "authenticated") => {
  await W.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [J(KONTEN[k] ? { sub: KONTEN[k].sub, role: rolle } : { role: rolle })]); await W.exec(`set local role ${rolle}`); const r = await q(sql, p); await W.exec("commit"); return r.length ? r[0].r : null; } catch (e) { await W.exec("rollback"); return e.code; }
};
const schalter = (v) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J({ [KEY]: v })]);
const lesen = (k = "chefin") => als(k, "select public.planspiel_prognose_datiert_lesen() r");
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const kette = (woche, glied, stunden) => q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1, $2, $3)", [plus(MO, 7 * woche), glied, stunden]);
const festhalten = async () => (await q("select public.planspiel_prognose_festhalten() r"))[0].r;
const fehler = async (sql) => { try { await q(sql); return null; } catch (e) { return e.code; } };
const REIHE = { 1: [500, 900, 610, 620, 640, 600, 580, 630, 700, 660], 2: [null, 400, 410, null, 430, 390], 3: [100, 120], 4: [77] };   // les plus anciennes d'abord, jusqu'à la semaine passée

beforeAll(async () => {
  W = await weltAufbauen(); await W.exec(MIG); await W.exec(MIG); await W.exec(NEU); await W.exec(NEU); MO = (await q("select public.zwilling_montag_heute()::text t"))[0].t;
  for (const [g, l] of Object.entries(REIHE)) for (let i = 0; i < l.length; i += 1) await kette(i - l.length, Number(g), l[i]);
  await kette(0, 1, 9999);   // la semaine en cours, écrite trop tôt : elle ne juge rien et n'entre dans aucune base
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("planspiel:prognose_datiert_1223 · serveur", () => {
  it("① AUS : rien n'est écrit, la lecture le dit", async () => {
    expect(await festhalten()).toEqual({ an: false, neu: 0 }); expect((await q(`select count(*)::int n from ${T}`))[0].n).toBe(0); expect(await lesen()).toBe("55000");
  });
  it("② AN : 21 lignes, une seule fois par semaine ; même règle que l'écran ; les hypothèses sont dans la ligne", async () => {
    await schalter("an"); expect(await festhalten()).toMatchObject({ an: true, neu: 21, woche: MO }); expect((await festhalten()).neu).toBe(0);
    const { zeilen } = await lesen(), z = (g, h) => zeilen.find((x) => x.glied === g && x.horizont === h);
    expect(z(1, 7)).toMatchObject({ stunden: 625, spanne_von: 580, spanne_bis: 700, einfach: 660, von: plus(MO, 7), bis: plus(MO, 13), faellig: false, ist: null, gemessen: 0 });   // 8 dernières semaines : 900 n'y est plus
    expect(z(1, 30)).toMatchObject({ stunden: 2500, wochen: 4, bis: plus(MO, 34) }); expect(z(1, 90)).toMatchObject({ stunden: 8125, wochen: 13, bis: plus(MO, 97) });
    expect(z(1, 7).annahmen).toMatchObject({ gelesen: 8, mindestens: 1, fehlend: [] }); expect(z(1, 7).regel).toBe("mitte8/2"); expect(z(1, 7).annahmen.basis[7]).toEqual([plus(MO, -7), 660]);
    expect(z(2, 7).annahmen.fehlend).toEqual([plus(MO, -21)]); expect(z(3, 7)).toMatchObject({ stunden: 110, spanne_von: 100, spanne_bis: 120, einfach: 120 }); expect(z(4, 30)).toMatchObject({ stunden: 308, spanne_von: 308, spanne_bis: 308, einfach: 308, annahmen: { gelesen: 1 } });   // dès la première semaine
    const g4 = datiertAuswerten(await lesen()).horizonte[1].aufnahmen[0].zeilen.find((x) => x.glied === 4); expect(g4).toMatchObject({ stunden: 308, basis: 1, von: null, bis: null, inSpanne: null });   // à l'écran : « 308 bis 308 » n'est pas une Spanne
    expect(z(7, 90)).toMatchObject({ stunden: null, einfach: null });
    const E = prognoseJeGare(Object.entries(REIHE).flatMap(([g, l]) => l.map((s, i) => ({ montag: plus(MO, 7 * (i - l.length)), glied: +g, stunden: s }))), { heute: MO });
    for (const g of [1, 2, 3, 4]) E.gares[g - 1].horizonte.forEach((h, i) => { expect(z(g, [7, 30, 90][i]).stunden).toBe(h.wert); expect(z(g, [7, 30, 90][i]).annahmen.gelesen).toBe(h.basis); });
  });
  it("20261224003000 : rien sous trois semaines avant ; retour et re-aller ; une ligne d'avant sans heures se lit avec la même règle ; droits inchangés", async () => {
    const def = async () => q("select proname, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where proname in ('planspiel_prognose_festhalten', 'planspiel_prognose_datiert_lesen') order by 1"), neu = await def();
    await W.exec("begin");
    try {
      await W.exec(NEU_INV); const alt = await def(); expect(alt.map((x) => x.a)).toEqual(neu.map((x) => x.a)); expect(alt.map((x) => x.d)).not.toEqual(neu.map((x) => x.d));
      await W.exec(`alter table ${T} disable trigger user; delete from ${T}`); await festhalten();
      expect(await q(`select glied::int g, stunden s from ${T} where horizont_tage = 7 and glied in (3, 4) order by 1`)).toEqual([{ g: 3, s: null }, { g: 4, s: null }]);
      await W.exec(NEU); expect(await def()).toEqual(neu);
      const l = (await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })])) && (await q("select public.planspiel_prognose_datiert_lesen() r"))[0].r.zeilen, z = (g) => l.find((x) => x.glied === g && x.horizont === 7);
      expect(z(3)).toMatchObject({ stunden: 110, spanne_von: 100, spanne_bis: 120, regel: "mitte8/1" }); expect(z(4)).toMatchObject({ stunden: 77 }); expect(z(7).stunden).toBe(null);
    } finally { await W.exec("rollback"); }
    expect(await def()).toEqual(neu);
  });
  it("③ une prévision gardée ne change plus : ni update, ni delete, ni truncate ; la base corrigée après ne la touche pas", async () => {
    for (const s of [`update ${T} set stunden = 1`, `delete from ${T}`, `truncate ${T}`]) expect(await fehler(s)).toBe("55000");
    const vorher = J((await lesen()).zeilen.map((z) => [z.stunden, z.annahmen])); await q("update public.zwilling_kette_woche set stunden = 1 where montag = $1 and glied = 1", [plus(MO, -7)]); await festhalten();
    expect(J((await lesen()).zeilen.map((z) => [z.stunden, z.annahmen]))).toBe(vorher);
    expect((await q("select pronargs::int n from pg_proc where proname = 'planspiel_prognose_festhalten'"))[0].n).toBe(0);   // aucune date acceptée
  });
  it("④ le résultat réel : seulement échu ET toutes les semaines mesurées ; sinon « nicht gemessen », jamais un 0", async () => {
    // des prévisions d'il y a 6 et 16 semaines, posées par le banc (le serveur, lui, ne sait écrire qu'aujourd'hui)
    const alt = (w, h, n, g, s) => q(`insert into ${T} (woche, genommen_am, genommen_um, glied, horizont_tage, wochen, von, bis, stunden, spanne_von, spanne_bis, einfach, annahmen, regel_version) values ($1::date, $1::date + 1, $1::date + 1, $2, $3, $4, $1::date + 7, $1::date + 6 + 7 * $4::int, $5, $5 * 0.9, $5 * 1.1, $5, '{"basis":[],"gelesen":3,"mindestens":3,"fehlend":[]}', 'mitte8/1')`, [plus(MO, -7 * w), g, h, n, s]);
    await alt(6, 30, 4, 1, 2500); await alt(6, 7, 1, 1, 600); await alt(7, 30, 4, 2, 1600); await alt(3, 30, 4, 1, 2400);
    const { zeilen } = await lesen(), z = (w, g, h) => zeilen.find((x) => x.woche === plus(MO, -7 * w) && x.glied === g && x.horizont === h);
    expect(z(6, 1, 30)).toMatchObject({ faellig: true, gemessen: 4, ist: 600 + 580 + 630 + 700 }); expect(z(6, 1, 7).ist).toBe(600);   // semaines −5 à −2
    expect(z(7, 2, 30)).toMatchObject({ faellig: true, gemessen: 2, ist: null });                      // deux trous : pas de total
    expect(z(3, 1, 30)).toMatchObject({ faellig: false, gemessen: 2, ist: null });                     // pas encore échu, même si la semaine en cours porte déjà un chiffre
    const h30 = datiertAuswerten(await lesen()).horizonte[1].aufnahmen.flatMap((a) => a.zeilen);
    expect(h30.find((x) => x.stand === "verglichen")).toMatchObject({ abw: 10, inSpanne: true, satz: "10 Std. mehr als vorhergesagt" });
    expect(h30.find((x) => x.stand === "nicht_gemessen").satz).toBe("Ergebnis unvollständig: 2 von 4 Wochen gemessen");
  });
  it("⑤ droits : le bureau lit, personne n'écrit, l'atelier et l'anonyme ne voient rien", async () => {
    for (const k of ["chefin", "teamleiter", "qm"]) { expect((await lesen(k)).zeilen.length).toBeGreaterThan(20); expect(await als(k, `select count(*)::int r from ${T}`)).toBeGreaterThan(20); }
    for (const k of ["ma", "inaktiv"]) { expect(await lesen(k)).toBe("42501"); expect(await als(k, `select count(*)::int r from ${T}`)).toBe(0); }
    expect(await als("-", `select count(*)::int r from ${T}`, [], "anon")).toBe("42501"); expect(await als("-", "select public.planspiel_prognose_datiert_lesen() r", [], "anon")).toBe("42501");
    for (const s of [`insert into ${T} (woche) values (current_date)`, `update ${T} set stunden = 1`, `delete from ${T}`, "select public.planspiel_prognose_festhalten() r"]) { expect(await als("chefin", s)).toBe("42501"); expect(await als("-", s, [], "service_role")).toBe("42501"); }
    expect((await q(`select relrowsecurity r from pg_class where oid = '${T}'::regclass`))[0].r).toBe(true);
    expect(J((await lesen()).zeilen)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
  });
  it("⑥ inverse ×2 : les portes partent, les lignes et leur garde restent ; reposée, tout se relit", async () => {
    const n = (await q(`select count(*)::int n from ${T}`))[0].n; await W.exec(INV); await W.exec(INV);
    expect(await lesen()).toBe("42883"); expect(await als("chefin", `select count(*)::int r from ${T}`)).toBe("42501"); expect((await q(`select count(*)::int n from ${T}`))[0].n).toBe(n); expect(await fehler(`delete from ${T}`)).toBe("55000");
    await W.exec(MIG); expect((await lesen()).zeilen.length).toBe(n);
  });
});
