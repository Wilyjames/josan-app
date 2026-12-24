// ============================================================
//  M10-A1b (04.12, intégration 5) — 20261204201910 : G2, JUGER UNE FOIS PAR ABLAUF (décision M10 n° 50 : optimisation SANS
//  changement de comportement, banc d'égalité avant / après, aucune borne relevée). Monde : toutes les migrations +
//  _netz-volumen.js (13 Abläufe dont un de paie et un « client » ; les Abläufe ablauf_xx classés « frei », comme le banc du
//  plafond). DONNÉES INVENTÉES, aucune personne, aucune donnée de paie lue.
//  AVANT = le fichier 20261204201900 rejoué dans une transaction annulée (la lecture d'hier, avec plafond).
//   ① fichier : la lecture = le corps de 20261204201900 à l'octet + les SEULES lignes « -- lot A1b » ; posé = le fichier ; seule
//      netz_eskalation_ketten est redéfinie ; droits (service_role seul), definer, search_path '' ; aucune écriture de données
//   ② égalité : netz_eskalation_ketten() AVANT et APRÈS, md5 identique, sur 9 mondes (13 Abläufe, pire cas « frei », mélange
//      paie / client / frei, Abläufe non classés, classe d'Ablauf « paie », étape « geld », étape à l'empreinte périmée, Ablauf
//      renommé, clé netz:schutz_erweitert_1202 AN, juge sans netz_schutz_klasse_von) ; le verlauf du jumeau porte la même lecture
//   ③ le juge : appelé AUTANT de fois qu'avant quand les Abläufe sont « frei » ; MOINS quand un Ablauf compté n'est pas « frei »
//   ④ temps (mesuré, noté ; aucune borne neuve) : lecture et passage du moteur, avant / après (l'appel seul, chronométré)
//   ⑤ inverse : refus 55000 sous la clé ; aller → retour (corps de 201900 à l'octet) → re-aller ; prérequis 201900 (55000)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:eskalation_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const VOR = lies("supabase/migrations/20261204201900_netz_eskalation_deckel.sql");
const VOR_INV = lies("supabase/rollback/20261204201900_netz_eskalation_deckel_inverse.sql");
const MIG = lies("supabase/migrations/20261204201910_netz_eskalation_ablauf.sql");
const INV = lies("supabase/rollback/20261204201910_netz_eskalation_ablauf_inverse.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneA1b = (s) => s.split("\n").filter((z) => !z.includes("-- lot A1b")).join("\n");
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };
const K = (...x) => x.map(([palier, nach_werktagen]) => ({ palier, nach_werktagen }));
const VOLL = K(["erinnerung", 1], ["vertretung", 2], ["leitung", 3], ["gf", 4]);
const SANFT = K(["erinnerung", 1], ["leitung", 3]);

let db; let FREI; let ALLE;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const klasse = (art, element, fp, kategorie = "frei") => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, $4, 'Banc A1b', md5($3)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, fp, kategorie]);
async function frei(id) {
  const a = await eins("select name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
  await klasse("ablauf", id, a.name);
  for (const s of a.schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
}
/** des chaînes posées DANS LA TABLE (hors Übernehmen) */
const tabelle = (liste) => q(`insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version)
  select x.a, x.n, x.k, (900 + row_number() over ())::int from jsonb_to_recordset($1::jsonb) x(a text, n int, k jsonb)
  on conflict (ablauf_id, nr) do update set kette = excluded.kette`, [J(liste.map(([a, n, k]) => ({ a, n, k })))]);
async function imTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
/** le juge, compté SANS le toucher (son empreinte md5 est gardée par 201910) : statistiques de fonctions de la transaction */
const JUGE = "'public.netz_reglage_schutz(text,integer)'::regprocedure";
const juge_zaehler = async () => Number((await eins(`select coalesce(pg_stat_get_xact_function_calls(${JUGE}), 0)::int n`)).n);
/** la lecture d'un monde : AVANT (201900) et APRÈS (201910), chacun dans sa transaction annulée ; + appels du juge */
async function beide(aufbau) {
  const lesen = async (vor) => imTx(async () => {
    if (vor) await db.exec(VOR);
    await aufbau();
    await q("set local track_functions = 'pl'");
    const v0 = await juge_zaehler();
    const r = (await eins("select public.netz_eskalation_ketten()::text r")).r;
    return { r, juge: (await juge_zaehler()) - v0 };
  });
  return { vor: await lesen(true), nach: await lesen(false) };
}
const dick = async () => (await q(`select id from public.tagesbericht_ablaeufe where id = any($1::text[]) order by jsonb_array_length(schritte) desc, id collate "C" limit 3`, [FREI])).map((x) => x.id);
const nichtFrei = (id) => q("delete from public.netz_schutz_klassen where art = 'ablauf' and element = $1", [id]);   // banc, dans la transaction annulée

const WELTEN = {
  alle_13: async () => { await tabelle(ALLE.map((id) => [id, 0, VOLL])); },
  pire_frei: async () => { await tabelle((await dick()).map((id) => [id, 0, VOLL])); },
  mischung: async () => { await tabelle([["lohn_monat", 0, VOLL], ["rechnung_pruefen", 0, VOLL], [FREI[0], 0, VOLL], [FREI[1], 1, K(["vertretung", 1], ["gf", 2])], [FREI[2], 0, SANFT]]); },
  nicht_klassiert: async () => { await nichtFrei(FREI[0]); await nichtFrei(FREI[1]); await tabelle(ALLE.map((id) => [id, 0, VOLL])); },
  ablauf_paie: async () => { const a = await eins("select name from public.tagesbericht_ablaeufe where id = $1", [FREI[0]]); await klasse("ablauf", FREI[0], a.name, "paie"); await tabelle(FREI.slice(0, 4).map((id) => [id, 0, VOLL])); },
  schritt_geld_veraltet: async () => {
    const a = await eins("select schritte from public.tagesbericht_ablaeufe where id = $1", [FREI[0]]);
    await klasse("schritt", `${FREI[0]}#${a.schritte[0].nr}`, `${a.schritte[0].funktion_id}|${a.schritte[0].titel}`, "geld");
    await q("update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{1,titel}', to_jsonb('Neu benannt A1b'::text)) where id = $1", [FREI[1]]);
    await tabelle([[FREI[0], 0, VOLL], [FREI[1], 0, VOLL], [FREI[2], 2, VOLL]]);
  },
  ablauf_umbenannt: async () => { await q("update public.tagesbericht_ablaeufe set name = name || ' (A1b)' where id = $1", [FREI[1]]); await tabelle(FREI.slice(0, 3).map((id) => [id, 0, VOLL])); },
  schutz_erweitert_an: async () => { await schalter({ "netz:schutz_erweitert_1202": "an" }); await nichtFrei(FREI[0]); await tabelle(ALLE.map((id) => [id, 0, VOLL])); },
  woerter: async () => {   // décision 82 : des mots protégés dans les pas d'Abläufe « frei » (réclassés « frei » sur leurs nouveaux titres)
    const W = ["Lohn prüfen", "Rechnung an den Kunden", "Steuerung prüfen", "Ferienwohnung buchen", "HU - AU Termin", "Geh@lt melden", "R€chnung", "Urlaub eintragen",
      "Kaution zurück", "Stundenzettel", "Payroll", "Massenbilanz", "Steuer zahlen", "Wochenplan senden", "Kalibrierung", "Material bestellen", "Werkzeug prüfen", "1ohn", "Vertragen"];
    let i = 0;
    for (const id of FREI.slice(0, 3)) {
      const a = await eins("select schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
      const neu = a.schritte.map((x) => ({ ...x, titel: W[i++ % W.length] }));
      await q("update public.tagesbericht_ablaeufe set schritte = $2::jsonb where id = $1", [id, J(neu)]);
      await frei(id);
    }
    await tabelle(FREI.slice(0, 3).map((id) => [id, 0, VOLL]));
  },
  schutz_extra: async () => {
    await q(`update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', jsonb_build_array($1::text, $2::text)) where id = 1`, [`${FREI[0]}#1`, FREI[1]]);
    await tabelle(FREI.slice(0, 3).map((id) => [id, 0, VOLL]));
  },
  ohne_klasse_von: async () => { await db.exec("drop function public.netz_schutz_klasse_von(text, int, text)"); await tabelle(FREI.slice(0, 3).map((id) => [id, 0, VOLL])); },
};

beforeAll(async () => {
  // P1 (24.12) : + 20261222110000, qui repose le juge netz_reglage_schutz (mêmes verdicts, mots en mémoire ; son propre banc le prouve) — ce banc juge avec celui de 100040
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261222110000_perf_netz_wort_memo_1221.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204201990_netz_schritt_ende_greffe.sql", "20261208023000_netz_dossier_profil_aktuell.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql"] });   // Z1 (13.12) : + 20261208034000 et 034100 (leurs gardes exigent 201990 et 210500, retirés ici ; même liste que netz-eskalation-1204 et ses voisins) — ajout de liste, assertions inchangées   // M40-T1G (04.12) : + 201990 (sa garde exige 201950)   // M10-A16b (04.12) intégration 6 : le lot tel que livré — 201950 (T17) repose ketten APRÈS 201910 (= 201910 + la ligne « -- lot T17 », prouvé par a16-verantwortung-motor et deckel) (hier : weltAufbauen())   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste
  await netzVolumen(db);
  await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
  FREI = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null and id like 'ablauf\\___' order by id collate \"C\"")).map((x) => x.id);
  for (const id of FREI) await frei(id);
  ALLE = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null order by id collate \"C\"")).map((x) => x.id);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier", () => {
  it("la lecture : le corps de 20261204201900 à l'octet + les SEULES lignes « -- lot A1b » ; posé = le fichier ; seule netz_eskalation_ketten redéfinie", async () => {
    expect(md5(ohneA1b(korpus(MIG, "netz_eskalation_ketten")))).toBe(md5(korpus(VOR, "netz_eskalation_ketten")));
    expect(korpus(MIG, "netz_eskalation_ketten").split("\n").length).toBeGreaterThan(korpus(VOR, "netz_eskalation_ketten").split("\n").length);
    expect(MIG.match(/create or replace function/g)).toHaveLength(1);
    expect(MIG.replace(/--.*$/gm, "")).not.toMatch(/create\s+(or\s+replace\s+)?function\s+public\.netz_reglage_schutz|alter\s+function\s+public\.netz_reglage_schutz/i);   // le juge : lu, jamais redéfini
    // décision 82 : les empreintes gardées par la lecture = celles des corps du juge (100040) et de la liste de mots (000480) en vigueur
    const J100040 = korpus(lies("supabase/migrations/20261204100040_netz_reglage_schutz_5.sql"), "netz_reglage_schutz");
    const W000480 = korpus(lies("supabase/migrations/20261202000480_netz_schutz_erweitert.sql"), "netz_schutz_wortliste");
    expect(korpus(MIG, "netz_eskalation_ketten")).toContain(`'${md5(J100040)}'`);
    expect(korpus(MIG, "netz_eskalation_ketten")).toContain(`'${md5(W000480)}'`);
    expect((await eins("select md5(prosrc) m from pg_proc where oid = 'public.netz_reglage_schutz(text,integer)'::regprocedure")).m).toBe(md5(J100040));
    expect((await eins("select md5(prosrc) m from pg_proc where oid = 'public.netz_schutz_wortliste(text)'::regprocedure")).m).toBe(md5(W000480));
    const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [f])).s;
    expect(await body("public.netz_eskalation_ketten()")).toBe(korpus(MIG, "netz_eskalation_ketten"));
    expect(await body("public.netz_eskalation_garde(text,integer,jsonb)")).toBe(korpus(VOR, "netz_eskalation_garde"));   // la garde : celle du plafond, inchangée
    expect(FREI.length).toBeGreaterThanOrEqual(4);
    expect(ALLE.length).toBe(13);
  });
  it("droits : service_role seul ; definer ; search_path '' ; ni la migration ni l'inverse n'écrivent de données", async () => {
    const p = await eins(`select prosecdef d, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
      has_function_privilege('service_role', oid, 'execute') s, coalesce(proacl::text, '') acl from pg_proc where oid = 'public.netz_eskalation_ketten()'::regprocedure`);
    expect(p).toMatchObject({ d: true, a: false, n: false, s: true });
    expect(p.c).toContain('search_path=""');
    expect(/[{,]=X\//.test(p.acl)).toBe(false);
    for (const s of [MIG, INV]) expect(s.replace(/--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|\binsert\b|\bupdate\b|drop table|alter table|create table/i);
  });
});

describe("② égalité avant / après (md5)", () => {
  for (const [name, aufbau] of Object.entries(WELTEN)) {
    it(`monde « ${name} » : netz_eskalation_ketten() avant = après, à l'octet`, async () => {
      const { vor, nach } = await beide(aufbau);
      expect(md5(nach.r), name).toBe(md5(vor.r));
      expect(vor.r.length, name).toBeGreaterThan(2);   // une lecture non vide
      expect(nach.juge, name).toBeLessThanOrEqual(vor.juge);
    }, 600_000);
  }
  it("le verlauf du jumeau porte la même lecture que le moteur (clé AN, Abläufe non classés)", async () => {
    await imTx(async () => {
      await WELTEN.nicht_klassiert();
      await schalter({ [CLE]: "an" });
      const ketten = (await eins("select public.netz_eskalation_ketten() r")).r;
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await q("set local role authenticated");
      const v = (await eins("select public.netz_zwilling_verlauf(28) r")).r;
      await q("reset role");
      expect(v.eskalation).toEqual(ketten);
    });
  }, 600_000);
});

describe("③ le juge, une fois par Ablauf", () => {
  it("Abläufe « frei » (pire cas) : moins d'appels qu'avant (décision 82 : le « null » prouvé sans le juge, chaque étape garde son verdict) ; un Ablauf compté non « frei » : plus aucun appel pour ses étapes", async () => {
    const frei3 = await beide(WELTEN.pire_frei);
    expect(frei3.vor.juge).toBeGreaterThan(0);
    expect(frei3.nach.juge).toBeLessThan(frei3.vor.juge);   // décision 82 : le « null » prouvé sans appeler le juge (une lecture de la liste de mots par pas)
    const nk = await beide(WELTEN.nicht_klassiert);
    expect(nk.nach.juge).toBeLessThan(nk.vor.juge);
    const misch = await beide(WELTEN.mischung);
    expect(misch.nach.juge).toBeLessThan(misch.vor.juge);
    notiere(`[eskalation-ablauf] appels du juge avant → après : pire_frei ${frei3.vor.juge} → ${frei3.nach.juge} · nicht_klassiert ${nk.vor.juge} → ${nk.nach.juge} · mischung ${misch.vor.juge} → ${misch.nach.juge}`);
  }, 600_000);
});

describe("④ temps (mesuré, noté — aucune borne neuve ; la borne < 1 s du lot G2 reste au banc du plafond)", () => {
  it("lecture et passage du moteur, avant / après", async () => {
    // l'appel SEUL est chronométré (le décor du monde, hors chrono), meilleur de n ; AVANT rejoue 201900, APRÈS rejoue 201910 dans la
    // même transaction (le même coût de recompilation des deux côtés) ; la mesure SANS rejeu est celle du banc du plafond (⑤)
    async function zeit(vor, aufbau, sql, n, an = false) {
      let b = Infinity;
      for (let i = 0; i < n; i++) {
        await imTx(async () => {
          await db.exec(vor ? VOR : MIG);
          await aufbau();
          if (an) await schalter({ [CLE]: "an" });
          const t = performance.now(); await q(sql); b = Math.min(b, performance.now() - t);
        });
      }
      return Math.round(b * 10) / 10;
    }
    const lesen = (aufbau, vor) => zeit(vor, aufbau, "select public.netz_eskalation_ketten()", 3);
    const tick = (aufbau, vor) => zeit(vor, aufbau, "select public.netz_motor_ticken()", 2, true);
    const m = {
      lecture_pire_frei_avant: await lesen(WELTEN.pire_frei, true), lecture_pire_frei_apres: await lesen(WELTEN.pire_frei, false),
      lecture_mischung_avant: await lesen(WELTEN.mischung, true), lecture_mischung_apres: await lesen(WELTEN.mischung, false),
      lecture_nicht_klassiert_avant: await lesen(WELTEN.nicht_klassiert, true), lecture_nicht_klassiert_apres: await lesen(WELTEN.nicht_klassiert, false),
      passage_an_pire_frei_avant: await tick(WELTEN.pire_frei, true), passage_an_pire_frei_apres: await tick(WELTEN.pire_frei, false),
      passage_an_mischung_avant: await tick(WELTEN.mischung, true), passage_an_mischung_apres: await tick(WELTEN.mischung, false),
    };
    notiere(`[eskalation-ablauf] ms (meilleur de 3 / de 2) : ${J(m)}`);
    for (const v of Object.values(m)) expect(v).toBeGreaterThan(0);
  }, 1_800_000);
});

describe("⑤ inverse", () => {
  it("refus 55000 sous la clé ; aller → retour (corps de 20261204201900 à l'octet) → re-aller", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [f])).s;
    await imTx(async () => {
      await db.exec(INV);
      expect(await body("public.netz_eskalation_ketten()")).toBe(korpus(VOR, "netz_eskalation_ketten"));
      expect(await eins("select has_function_privilege('authenticated', 'public.netz_eskalation_ketten()'::regprocedure, 'execute') a, has_function_privilege('service_role', 'public.netz_eskalation_ketten()'::regprocedure, 'execute') s")).toEqual({ a: false, s: true });
      await db.exec(INV);   // rejouable
      await db.exec(MIG);   // re-aller
      expect(await body("public.netz_eskalation_ketten()")).toBe(korpus(MIG, "netz_eskalation_ketten"));
    });
  }, 600_000);
  it("prérequis : sans 20261204201900 (plafond retiré), la migration refuse 55000 ; l'inverse ne rend rien (rien à rendre)", async () => {
    const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [f])).s;
    await imTx(async () => {
      await db.exec(INV);
      await db.exec(VOR_INV);
      const g2 = await body("public.netz_eskalation_ketten()");
      await db.exec(INV);   // 201900 partie : l'inverse ne touche à rien
      expect(await body("public.netz_eskalation_ketten()")).toBe(g2);
      await expect(db.exec(MIG)).rejects.toMatchObject({ code: "55000" });
    });
  }, 600_000);
});
