// PLAN 1222 · REGLER — zwilling_frist_wirkung (20261222170000) dans l'arbre entier des migrations : mêmes cas que zwilling_hebel_rejeu,
//  heures sommées une fois par Schicht, droits, clé, lecture seule, inverse. Cas inventés ; rien ne sort du banc.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { weltAufbauen, KONTEN } from "../../../../../../__tests__/m2-s-droits/_welt.js";

let W;
const J = JSON.stringify;
const an = (k, v) => W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J({ [k]: v })]);
async function als(wer, sql, p = []) {
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J(wer ? { sub: KONTEN[wer].sub, role: "authenticated" } : { role: "anon" })]);
    await W.exec(`set local role ${wer ? "authenticated" : "anon"}`);
    return (await W.query(sql, p)).rows[0].r;
  } finally { await W.exec("rollback"); }
}
const wirkung = (element, wert, ort = null, wer = "chefin", tage = 28) => als(wer, "select public.zwilling_frist_wirkung($1, $2, $3, $4) r", [element, wert, tage, ort]);
const rejeu = (element, wert) => als("chefin", "select public.zwilling_hebel_rejeu($1, $2, 28) r", [element, wert]);
const code = (p) => p.then(() => "durch", (e) => e.code);
const sql = (d) => readFileSync(new URL(`../../../../../../../supabase/${d}`, import.meta.url), "utf8"), LESEN = () => sql("migrations/20261223149100_planspiel_alles_lesen_1_1223.sql");
let nr = 0;
/** Un cas fermé : né il y a `vor` jours, resté ouvert `offen` jours. */
const fall = (regel, vor, offen, daten = {}, frist = null) => W.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, frist, offen, erste_am, geschlossen_am)
  values ($1, 'kompass', 'banc', $2, 'Banc', $3::jsonb, case when $6::int is null then null else (now() at time zone 'Europe/Berlin')::date - $6::int end, false, now() - make_interval(days => $4), now() - make_interval(days => $4) + make_interval(mins => $5))`,
[`kompass:banc_${nr += 1}`, regel, J(daten), vor, Math.round(offen * 1440), frist]);

beforeAll(async () => {
  W = await weltAufbauen();
  // 23.12 : en production 655000 est passée AVANT 149100 (droit de lire) ; le numéro les range à l'envers, et 655000 ne pose rien sur un corps qu'elle ne
  // connaît pas. Le banc joue l'ordre de la production.
  await W.exec(`do $x$ declare d text := pg_get_functiondef('public.zwilling_frist_wirkung(text,numeric,integer,text)'::regprocedure); begin
    execute replace(d, 'if not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then', 'if not public.zwilling_darf_regeln(ich) then'); end $x$`);
  await W.exec(sql("migrations/20261223655000_frist_wirkung_aus_200_1223.sql")); await W.exec(LESEN());
  for (const k of ["zwilling:regler_1213", "zwilling:stundenkette_1213", "zwilling:leitstand_voll_1213", "zwilling:q6_konzept_1213", "planspiel:plan_konzept_1222"]) await an(k, "an");
  // aufgabe_blockiert : âge en jours, Standard 2
  await fall("aufgabe_blockiert", 20, 5, { sid: "s1", stunden: 8, baustelle: "Banc A" });
  await fall("aufgabe_ueberfaellig", 18, 4, { sid: "s1", stunden: 6, baustelle: "Banc A" });      // la même Schicht : une fois, la plus grande valeur
  await fall("aufgabe_blockiert", 15, 1.5, { sid: "s2", stunden: 7.5, baustelle: "Banc B", geschaetzt: true });
  await fall("aufgabe_blockiert", 12, 3, { baustelle: "Banc B" });                                 // sans heures
  await fall("aufgabe_blockiert", 60, 9, { sid: "s9", stunden: 99, baustelle: "Banc A" });         // hors des 28 jours
  await fall("ln_fehlt", 14, 9, { sid: "l1", stunden: 40, baustelle: "Banc A" }, 11);
  await fall("ln_fehlt", 13, 1, { sid: "l2", stunden: 16, baustelle: "Banc B" }, 5);
  await fall("schicht_unbestaetigt", 9, 4, { sid: "p1", stunden: 8 }, 6);
  await fall("schicht_unbestaetigt", 9, 1, { sid: "p2", stunden: 9 }, 7);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("zwilling_frist_wirkung", () => {
  it("mêmes cas que le rejeu de l'app, à chaque valeur", async () => {
    for (const [e, werte] of [["blockiert_2t", [1, 2, 3, 6]], ["ln_3t", [1, 3, 8]], ["plan_bestaetigt", [1, 2, 4, 9]], ["abwesenheit_tag", [1]]]) for (const w of werte) {
      const a = await wirkung(e, w), b = await rejeu(e, w);
      for (const k of ["heute", "simuliert"]) expect({ anzahl: a[k].anzahl, spaet: a[k].spaet }, `${e} ${w} ${k}`).toEqual({ anzahl: b[k].anzahl, spaet: b[k].spaet });
      expect(a.ohne_frist, e).toBe(b.ohne_frist);
    }
  }, 120000);
  it("les heures : une Schicht une fois, sans heures à part, estimation comptée", async () => {
    const r = await wirkung("blockiert_2t", 1);
    expect(r.heute).toEqual({ anzahl: 4, spaet: 3, stunden: 8, ohne_stunden: 1, geschaetzt: 0 });
    expect(r.simuliert).toEqual({ anzahl: 4, spaet: 4, stunden: 15.5, ohne_stunden: 1, geschaetzt: 1 });
  });
  it("une Baustelle seule ; heures inconnues = null, jamais 0", async () => {
    expect((await wirkung("blockiert_2t", 1, "Banc A")).simuliert).toMatchObject({ anzahl: 2, spaet: 2, stunden: 8 });
    expect((await wirkung("blockiert_2t", 2, "Banc B")).heute).toMatchObject({ anzahl: 2, spaet: 1, stunden: null, ohne_stunden: 1 });
    expect((await wirkung("blockiert_2t", 2, "Unbekannt")).heute).toMatchObject({ anzahl: 0, spaet: 0, stunden: null });
  });
  it("rien de nominatif ne sort", async () => {
    const r = await wirkung("blockiert_2t", 1, "Banc A");
    expect(Object.keys(r).sort()).toEqual(["art", "baustelle", "einheit", "element", "gemessen_am", "heute", "hier", "ohne_frist", "simuliert", "tage", "wert"]);
    expect(J(r)).not.toMatch(/Banc|s1/);
  });
  it("droits, bornes, clé", async () => {
    expect(await code(wirkung("blockiert_2t", 1, null, "lnb"))).toBe("42501");
    expect(await code(wirkung("blockiert_2t", 1, null, null))).toBe("42501");
    for (const [e, w] of [["vorschuss_2t", 2], ["x", 1], ["blockiert_2t", 15], ["blockiert_2t", -1], ["blockiert_2t", null]]) expect(await code(wirkung(e, w)), `${e} ${w}`).toBe("22023");
    await an("planspiel:plan_konzept_1222", "aus");
    // 20261223655000 : éteinte = une réponse (200), dans la forme que l'app donne elle-même ; un profil sans droit reste refusé
    expect(await wirkung("blockiert_2t", 1)).toEqual({ fehler: true, code: "55000", aus: true });
    expect(await code(wirkung("blockiert_2t", 1, null, "lnb"))).toBe("42501");
    await an("planspiel:plan_konzept_1222", "an");
  });
  it("20261223655000 : deux fois sans effet, l'inverse rend le corps d'avant (55000), droits inchangés", async () => {
    const lies = (d) => readFileSync(new URL(`../../../../../../../supabase/${d}`, import.meta.url), "utf8"), M = lies("migrations/20261223655000_frist_wirkung_aus_200_1223.sql"), I = lies("rollback/20261223655000_frist_wirkung_aus_200_1223_inverse.sql");
    const st = async () => (await W.query("select md5(prosrc) m, proacl::text a, prosecdef d, provolatile v, proconfig::text c from pg_proc where proname = 'zwilling_frist_wirkung'")).rows[0];
    const neu = await st(); await W.exec(M); expect(await st()).toEqual(neu);
    await W.exec(I); const alt = await st(); expect(alt).toEqual({ ...neu, m: "5cfa88871585d45429380bedc00a0fb4" });
    await an("planspiel:plan_konzept_1222", "aus"); expect(await code(wirkung("blockiert_2t", 1))).toBe("55000"); await an("planspiel:plan_konzept_1222", "an");
    await W.exec(I); await W.exec(M); await W.exec(LESEN()); expect(await st()).toEqual(neu);   // le retour ôte aussi la ligne de 149100 : la rejouer après
  });
  it("inverse deux fois, puis la migration de nouveau", async () => {
    const lies = (d) => readFileSync(new URL(`../../../../../../../supabase/${d}`, import.meta.url), "utf8");
    const da = async () => (await W.query("select count(*)::int n from pg_proc where proname = 'zwilling_frist_wirkung'")).rows[0].n;
    for (let i = 0; i < 2; i += 1) await W.exec(lies("rollback/20261222170000_plan_regler_frist_wirkung_1222_inverse.sql"));
    expect(await da()).toBe(0);
    await W.exec(lies("migrations/20261222170000_plan_regler_frist_wirkung_1222.sql"));
    expect(await da()).toBe(1);
  });
  it("Soll d'une Bedingung (20261222171000) : l'inverse rend le corps d'avant, à l'octet ; la migration se repose", async () => {
    const lies = (d) => readFileSync(new URL(`../../../../../../../supabase/${d}`, import.meta.url), "utf8");
    const koerper = async () => (await W.query("select prosrc p from pg_proc where proname = 'zwilling_soll_setzen'")).rows.map((x) => x.p);
    const neu = await koerper();
    expect(neu).toHaveLength(1); expect(neu[0]).toContain("fix:soll_bedingung_1222");
    for (let i = 0; i < 2; i += 1) await W.exec(lies("rollback/20261222171000_plan_regler_bedingung_soll_1222_inverse.sql"));
    const alt = await koerper();
    expect(lies("migrations/20261213740200_zwilling_q1_soll_garde.sql")).toContain(alt[0]);
    await W.exec(lies("migrations/20261222171000_plan_regler_bedingung_soll_1222.sql"));
    const RECHTE = "  perform public.planspiel_tief_garde();   -- RECHTE-1223\n";   // 661000 pose cette ligne APRÈS 171000 : reposer 171000 seule ne la rend pas
    expect(neu[0].split(RECHTE)).toHaveLength(2); expect(await koerper()).toEqual([neu[0].replace(RECHTE, "")]);
  });
});
