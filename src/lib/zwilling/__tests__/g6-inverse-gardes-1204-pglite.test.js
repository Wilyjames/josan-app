// ============================================================
//  M40-G6 (05.12) intégration 6 — DÉCISION M10 120 (= R1 de M40-R17), banc frère de a16c-inverse-gardes (décision 108) :
//  les inverses de l'intégration 5 20261204100050⁻¹ (netz_motor_ticken), 201900⁻¹ et 201910⁻¹ (netz_eskalation_ketten)
//  REFUSENT 55000 tant que le corps en vigueur porte une marque de l'int6 (ticken : « -- lot T17 », « -- lot T1-greffe » ;
//  ketten : « -- lot T17 », les marques que R17 cite). Sans ces marques, ils font ce qu'ils faisaient hier.
//  PGlite, TOUTE la chaîne de migrations (aucune exclue), clés absentes. Aucune donnée de personne ni de paie.
//  ① chaque inverse joué hors ordre (chaîne entière) → 55000 (« intégration 6 »), le corps en place inchangé ;
//  ② la chaîne entière à rebours (les 34 inverses de l'int6 puis de l'int5, ordre inverse strict de la pose) passe ; les fonctions
//     publiques sont alors celles du monde SANS (le même monde construit sans les 34 migrations), à l'octet ;
//  ③ re-aller (les 34 migrations rejouées dans l'ordre de pose) : chaque fonction publique = celle d'avant, à l'octet.
//  (Avant la garde, ① était rouge : les trois inverses passaient sans erreur et effaçaient les marques — sonde R17, rapport §120.)
//  M40-P8 (05.12), décision D77 : la prod 20261205100000 (train19, M12) s'est posée ENTRE l'int5 et l'int6 et redéfinit
//  material_bestand_ticken (née en 20261204200140, int5). ② suit donc l'ordre RÉEL de pose (int5, 100000, int6) : à rebours,
//  l'inverse de 100000 se joue entre ceux de l'int6 et ceux de l'int5, et le monde SANS est aussi sans 100000 (ajout seul :
//  aucune assertion retirée, aucune borne changée). ④ (D77 b) : 200140⁻¹ refuse 55000 tant que le corps n'est pas celui de 200140.
//  M40-P8 (05.12), décision D78 (M3 11:24Z / 11:40Z) : l'ordre réel s'allonge — le train20 (lot 2 de M12 : 100100…100500,
//  100900…100920) est posé entre 100000 et l'int6, et 20261205101300 (int6) juste après 201960. À rebours : 101300⁻¹, l'int6,
//  le train20 (100920 → 100100), 100000⁻¹, puis l'int5. Ajout seul.
//  M40-P8 (05.12), K1-1 / décision de M3 14:35Z : la garde de 201960⁻¹ a la forme D77 b (55000 tant qu'un des 4 _fz_* n'est pas
//  le corps posé par 201960). Dans l'ordre réel, après 101300⁻¹ ces corps sont ceux du lot 2 de M12 : à sa place dans la chaîne,
//  201960⁻¹ REFUSE (55000, rien d'écrit) et la chaîne continue ; 100910⁻¹ et 100200⁻¹ (train20, joués ensuite) rendent les corps
//  d'avant M12. ② et ④ exigent ce refus à cette place ; le monde SANS et le re-aller restent exigés à l'octet.
//  M3 16:04Z (ordre de retrait réel, par ajout) : ② rejoue 201960⁻¹ après le train20 (avant 100000⁻¹) — il passe, sans changer
//  un octet (voie a : corps rendus).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const datei = (n) => fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => f.startsWith(`${n}_`)).replace(/\.sql$/, "");
const inv = (n) => lies(`supabase/rollback/${datei(n)}_inverse.sql`);
const mig = (n) => lies(`supabase/migrations/${datei(n)}.sql`);

// ordre de pose (POSE-DEUX-COMPTES-1204.md §5) : l'int5 entière, puis l'int6, puis l'int7 (M40-I7B)
const INT5 = ["20261204100050", "20261204200000", "20261204200010", "20261204200100", "20261204200110", "20261204200120", "20261204200130",
  "20261204200140", "20261204200150", "20261204200200", "20261204200210", "20261204200220", "20261204200230", "20261204200400",
  "20261204201100", "20261204201110", "20261204201900", "20261204201910"];
const INT6 = ["20261204200300", "20261204200310", "20261204200320", "20261204200500", "20261204200600", "20261204200700", "20261204200800",
  "20261204200900", "20261204201000", "20261204201300", "20261204201320", "20261204201950", "20261204201960", "20261204201970",
  "20261204201980", "20261204201990"];
// M40-I7B (05.12, int7-bis, refusion de l'int7 sur l'int6) : l'intégration 7 se pose APRÈS l'int6 (décisions 111, 115). Sans elle dans
// POSE, le monde « SANS » jouait 202210 sans 200700 (refus) et la chaîne à rebours défaisait l'int6 sous l'int7. Ajout de liste :
// la pose réelle est int5, int6, int7 ; aucune assertion retirée, aucune borne relevée.
const INT7 = ["20261204202100", "20261204202110", "20261204202120", "20261204202130", "20261204202140", "20261204202210", "20261204202220"];
// D77 (a) : hier POSE = [...INT5, ...INT6] ; les migrations de prod posées entre l'int5 et l'int6 s'y insèrent (ordre de pose réel)
const PROD_ZWISCHEN = ["20261205100000",
  // D78 : le train20 (lot 2 de M12), posé après 100000 et avant l'int6
  "20261205100100", "20261205100200", "20261205100300", "20261205100400", "20261205100500", "20261205100900", "20261205100910", "20261205100920",
  // K1-13 / M3 14:47Z : le lot Admin (102200, 13:59–14:11Z) puis le train23 (lot 3 de M12 : 100930, 100940, 14:11–14:33Z), posés
  //  avant l'int6 ; 100940 redéfinit _mat_miete_soll, née dans l'int5 (200130) : son inverse se joue avant ceux de l'int5
  "20261205102200", "20261205100930", "20261205100940"];
const INT6_NACH = ["20261205101300"];   // D78 : posée juste après 201960, dans la même fenêtre
// M40-P8 (06.12, réponse M10 Q3) : S80 objet stable, posée APRÈS l'int7 (elle redéfinit netz_plan_s80_fakten de 202140). Ajout de liste :
// absente du monde SANS, inverse jouée avant celles de l'int7, rejouée après ; aucune assertion retirée, aucune borne relevée.
const INT7_NACH = ["20261206100000", "20261206110300", "20261206120500", "20261207070500", "20261207210500", "20261208000500", "20261208000700", "20261208003400", "20261208010500", "20261208020500", "20261208021000", "20261208021500", "20261208022000", "20261208023000", "20261208034000", "20261208034100"];   // rot-o (11.12, PIN) : + 20261208003400 (exige 202100 de l'int7), 20261208034000 (exige 201990 de l'int6 et 20261207210500) et 20261208034100 (exige 034000 et 210500) — ajout de liste, ordre numérique, comme 8714e20720 ; aucune assertion touchée   // MOTIF train-1208d : + 20261208023000 (lot DP, son inverse en premier, rejouée en dernier) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste ;   // PROFIL (06.12) lot 1 : 20261206120500 (repose ticken et ausfuehren de l'int6) posée après ; son inverse se joue en premier ; ajout de liste   // M40-W2 (06.12) : 20261206110300 (redéfinit deux corps de 200310) posée après ; son inverse se joue en premier ; ajout de liste   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les corps du lot 1), posée après, son inverse avant — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
// N1 (13.12, ordre Z1 « plus aucun rouge ») : posées après le 04.12, elles exigent des aides créées par les 34 (42883 sinon) ; le monde
// « sans les 34 » les écarte aussi (ajout de liste ; aucune assertion retirée) : 20261213200000 (N3, _mat_js_s / _mat_js_zahl).
// 20261208034200 redéfinit tagesbericht_mein_zwilling_profil_schritte (de 021500, dans les 34) ; 20261213120000 (Z1 fix 4) redéfinit netz_motor_stufe (int6) ; 610000, 620100, 696400 redéfinissent ses fonctions : défaites d'abord
// dans la chaîne à rebours, rejouées après. Leurs inverses n'effacent rien (règle) : les fonctions qu'elles CRÉENT restent après la
// chaîne et n'existent pas dans le monde SANS — ② les écarte (NEU_NACH), et seulement elles.
const SANS_AUCH = ["20261208034200_zwilling_meine_schritte_profil_aktiv.sql", "20261213120000_zwilling_alle_sinne.sql", "20261213200000_n3_lv_verbrauch_server.sql", "20261213610000_zwilling_nur_hauptprofil_ueberall.sql",
  "20261213620100_n1_eine_hand_regler_einmal.sql", "20261213696400_n1_alle_sinne_einmal.sql",
  "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261213661000_n3_ereignis_start.sql"]   // Z1 fusion : + 122000 (rouge-t4, repose netz_motor_stufe après 120000) et 661000 (N3 A5, repose netz_motor_ereignisse de 200230), présentes sur la fusion — même règle.filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f)));
const POSE_REEL = [...INT5, ...PROD_ZWISCHEN, ...INT6, ...INT6_NACH, ...INT7, ...INT7_NACH];   // M40-I7B : l'int7 après l'int6 ; M40-P8 : puis 20261206100000
// Z1 HF1 (13.12, « zéro rouge ») : les deux mondes s'arrêtent à la FIN de la pose qu'ils éprouvent (la dernière de POSE_REEL).
// Des migrations posées bien après (12–13.12) redéfinissent des fonctions de cette pose (20261213120000 : netz_motor_stufe) ou
// EXIGENT ses objets (20261213200000 : _mat_js_* de 200140, garde 42883 — le monde SANS tombait, les 5 tests étaient sautés).
// Retirer l'int5 sous elles n'a pas de sens : la chaîne à rebours se joue sur le monde tel qu'il était au bout de la pose. Ces lots
// ont leurs propres bancs. Aucune assertion retirée, aucune borne changée ; seule la fin du monde du banc est fixée.
const BIS = () => `${datei([...POSE_REEL].sort().at(-1))}.sql`;
const TICKEN = "public.material_bestand_ticken(timestamptz)";
const MD5_200140 = "941feaa8110d330275720c205f29c491";   // corps posé par 20261204200140 (D77 b)
const R201960 = "20261204201960";   // K1-1 : dans l'ordre réel, son inverse refuse (corps = M12 après 101300⁻¹)

const FAELLE = {
  "20261204100050": { f: "netz_motor_ticken", marken: ["-- lot T17", "-- lot T1-greffe"] },
  "20261204201900": { f: "netz_eskalation_ketten", marken: ["-- lot T17"] },
  "20261204201910": { f: "netz_eskalation_ketten", marken: ["-- lot T17"] },
};

let db; let sans;
const FUNKTIONEN = `select p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')' k,
  pg_catalog.pg_get_function_result(p.oid) r, p.prosrc s, p.proconfig::text c, p.prosecdef d, p.provolatile v
  from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace order by 1`;
const funktionen = async (w) => Object.fromEntries((await w.query(FUNKTIONEN)).rows.map(({ k, ...rest }) => [k, rest]));
const FZ = ["_fz_tuev_soll", "_fz_tuev60_soll", "_fz_fs_soll", "_fz_fs60_soll"];
/** K1-1 : 201960⁻¹ après 101300⁻¹ (corps de M12) → 55000, les 4 corps inchangés */
async function refusM12() {
  const vorher = []; for (const f of FZ) vorher.push(await body(f));
  await db.exec("savepoint k1");
  let code = null;
  try { await db.exec(inv(R201960)); } catch (e) { code = e.code; }
  await db.exec("rollback to savepoint k1");
  expect(code, "201960⁻¹ dans l'ordre réel, après 101300⁻¹ : refus 55000").toBe("55000");
  const nachher = []; for (const f of FZ) nachher.push(await body(f));
  expect(nachher).toEqual(vorher);
}
/** M3 16:04Z, ordre de retrait jusqu'avant le train20 : 101300⁻¹, 100910⁻¹ et 100200⁻¹, PUIS 201960⁻¹ — il passe (voie a : les
 *  corps sont ceux qu'il rend) et ne change aucun octet */
async function passeRendu() {
  const vorher = []; for (const f of FZ) vorher.push(await body(f));
  await db.exec(inv(R201960));
  const nachher = []; for (const f of FZ) nachher.push(await body(f));
  expect(nachher).toEqual(vorher);
}
const body = async (f) => (await db.query("select string_agg(p.prosrc, E'\\n--\\n' order by p.oid) s from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1", [f])).rows[0].s;

beforeAll(async () => {
  const w = await weltAufbauen({ ohne: [...POSE_REEL.map((n) => `${datei(n)}.sql`), ...SANS_AUCH] });   // N1 (13.12, ordre Z1) : + SANS_AUCH   // le monde SANS les 34 migrations (D77 : et sans 100000)
  sans = await funktionen(w);
  await w.close();
  db = await weltAufbauen({ bis: BIS() });
}, 3_600_000);
afterAll(async () => { await db?.close(); });

describe("décision M10 120 : 100050⁻¹, 201900⁻¹, 201910⁻¹ gardés contre l'effacement des lignes de l'intégration 6", () => {
  for (const [n, { f, marken }] of Object.entries(FAELLE)) {
    it(`① ${n}⁻¹ hors ordre (${f}, marques ${marken.join(" / ")}) : 55000, corps inchangé`, async () => {
      const jetzt = await body(f);
      expect(marken.some((m) => jetzt.includes(m)), "le corps en place porte une marque de l'int6").toBe(true);
      await db.exec("begin");
      try {
        await expect(db.exec(inv(n))).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("intégration 6") });
      } finally { await db.exec("rollback"); }
      expect(await body(f)).toBe(jetzt);
    }, 600_000);
  }

  it("② la chaîne entière à rebours passe et rend le monde SANS ; ③ le re-aller rend chaque fonction à l'octet", async () => {
    const vorher = await funktionen(db);
    await db.exec("begin");
    try {
      for (const f of [...SANS_AUCH].reverse()) await db.exec(lies(`supabase/rollback/${f.replace(/\.sql$/, "")}_inverse.sql`));   // N1 (13.12) : posées après les 34, défaites d'abord (ordre inverse strict)
      for (const n of [...POSE_REEL].reverse()) {   // D77 (a) : 100000⁻¹ entre l'int6 et l'int5
        if (n === R201960) { await refusM12(); continue; }   // K1-1 : 55000 à sa place, rien d'écrit ; le train20 rend ensuite
        if (n === "20261205100000") await passeRendu();   // M3 16:04Z : après 100910⁻¹ et 100200⁻¹, 201960⁻¹ passe (corps = ceux qu'il rend)
        try { await db.exec(inv(n)); } catch (e) { throw new Error(`inverse ${n} refusé dans l'ordre inverse strict : ${e.code} ${e.message}`, { cause: e }); }
      }
      for (const { f, marken } of Object.values(FAELLE)) {
        const b = await body(f);
        expect({ f, marke: !!b && marken.some((m) => b.includes(m)) }).toEqual({ f, marke: false });
      }
      // N1 (13.12, ordre Z1) : netz_verteilung_an() est la garde de 200500 (int6) ; 20261213696150 la RE-POSE avec ce corps, mot pour mot
      // (correctif de 696000). Dans le monde SANS (sans 200500), c'est donc 696150 qui la crée ; dans la chaîne à rebours, 200500⁻¹ l'ôte.
      // Exigé ici à la place de l'égalité pour cette seule fonction : absente après la chaîne ; dans SANS, le corps de 200500 à l'octet.
      const nachKette = await funktionen(db);
      expect(nachKette["netz_verteilung_an()"]).toBeUndefined();
      const t16 = lies(`supabase/migrations/${datei("20261204200500")}.sql`);
      const t16Korpus = t16.slice(t16.indexOf("as $$", t16.indexOf("create or replace function public.netz_verteilung_an()")) + 5, t16.indexOf("$$;", t16.indexOf("create or replace function public.netz_verteilung_an()")));
      expect(sans["netz_verteilung_an()"]?.s).toBe(t16Korpus);
      const { ["netz_verteilung_an()"]: _t16, ...sansOhneT16 } = sans;
      const NEU_NACH = new Set(SANS_AUCH.flatMap((f) => [...lies(`supabase/migrations/${f}`).matchAll(/create or replace function public\.([a-z_0-9]+)\(/gi)].map((m) => m[1])));
      const uebrig = Object.keys(nachKette).filter((k) => !(k in sans));
      expect(uebrig.filter((k) => !NEU_NACH.has(k.slice(0, k.indexOf("(")))), "restées après la chaîne sans venir de SANS_AUCH").toEqual([]);
      for (const k of uebrig) delete nachKette[k];
      expect(nachKette).toEqual(sansOhneT16);   // ② monde SANS, à l'octet (fonctions publiques)
      for (const n of POSE_REEL) await db.exec(mig(n));   // ③ re-aller, dans l'ordre de pose réel (D77)
      for (const f of SANS_AUCH) await db.exec(lies(`supabase/migrations/${f}`));   // N1 (13.12) : puis rejouées après les 34
      expect(await funktionen(db)).toEqual(vorher);
    } finally { await db.exec("rollback"); }
  }, 1_800_000);

  // ④ D77 (b) : 200140⁻¹ gardé contre l'effacement d'un corps postérieur de material_bestand_ticken
  const tickenMd5 = async () => (await db.query("select md5(p.prosrc) m from pg_catalog.pg_proc p where p.oid = to_regprocedure($1)", [TICKEN])).rows[0]?.m ?? null;
  it("④ D77 : 20261204200140⁻¹ refuse 55000 avec 100000 posée (corps inchangé), passe après 100000⁻¹ qui rend le corps de 200140", async () => {
    const jetzt = await tickenMd5();
    expect(jetzt, "le corps en place est celui de 100000, pas celui de 200140").not.toBe(MD5_200140);
    await db.exec("begin");
    try {
      await expect(db.exec(inv("20261204200140"))).rejects.toMatchObject({ code: "55000", message: expect.stringContaining("20261205100000") });
    } finally { await db.exec("rollback"); }
    expect(await tickenMd5()).toBe(jetzt);
    await db.exec("begin");
    try {
      for (const n of [...INT6, ...INT6_NACH].reverse()) { if (n === R201960) await refusM12(); else await db.exec(inv(n)); }   // l'ordre de pose : l'int6 d'abord (gardes 120 ; D78 : 101300⁻¹ en tête ; K1-1 : 201960⁻¹ refuse)
      for (const n of [...PROD_ZWISCHEN].reverse()) await db.exec(inv(n));   // D78 : le train20 (100920 → 100100), puis 100000⁻¹
      expect(await tickenMd5()).toBe(MD5_200140);
      await db.exec(inv("20261204200140"));
      expect(await tickenMd5()).toBe(null);
    } finally { await db.exec("rollback"); }
    expect(await tickenMd5()).toBe(jetzt);
  }, 1_800_000);
});
