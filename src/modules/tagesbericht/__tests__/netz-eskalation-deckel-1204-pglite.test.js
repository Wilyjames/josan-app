// ============================================================
//  M10-A1 (04.12, intégration 4) — 20261204201900 : LE PLAFOND DES CHAÎNES AVEC VERTRETUNG / GF (lot G2, clé
//  zwilling:eskalation_1204 ; réponse de M3 à G2 3 : « oui, plafonne … vise ≤ 700 ms au pire cas, sur le banc, sans toucher la
//  borne »). Monde : toutes les migrations + _netz-volumen.js (500 dossiers suivis, 13 Abläufe dont un de paie et un
//  « client », 3 mois, 20 000 cloches, mode réel). DONNÉES INVENTÉES, aucune personne, aucune donnée de paie lue.
//  La BASE (hier, sans plafond) = l'inverse de 201900 joué dans une transaction annulée.
//   ① fichier : garde et lecture = les corps de 20261204100050 à l'octet + les seules lignes « -- lot A1 » ; posé = le fichier ;
//      droits (service_role seul), definer, search_path '' ; aucune instruction d'écriture de données dans la migration
//   ② clé AUS : 55000 avant tout, rien écrit (le plafond ne répond jamais avant la clé)
//   ③ Übernehmen / Zurücksetzen : N Abläufe avec vertretung / gf acceptés, le suivant 22023 (texte lisible), rien écrit ;
//      sans vertretung / gf : jamais plafonné ; le même Ablauf : toujours ; retirer libère une place ; le juge AVANT le plafond
//   ④ lecture (moteur et jumeau, la même) : table écrite hors Übernehmen sur 13 Abläufe → seuls les N premiers gardent
//      vertretung / gf (ROUGE d'avant : la base les garde tous) ; jusqu'à N Abläufe : la lecture = celle de la base, à l'octet
//   ⑤ temps : la lecture et le passage du moteur au PIRE CAS que le plafond laisse (les N Abläufe « frei » aux étapes les plus
//      nombreuses) contre la base sans plafond (13 Abläufe)
//   ⑥ inverse : refus 55000 sous la clé ; aller → retour (corps de 100050 à l'octet, plafond parti) → re-aller
//  M40-G6 (05.12) — décision 120 : inverses joués dans l'ordre de pose, la garde refuse le hors-ordre. L'inverse de 201900 refuse 55000
//  tant que netz_eskalation_ketten porte « -- lot T17 » (201950) : la base joue donc d'abord 201990⁻¹ puis 201950⁻¹ (ordnung),
//  puis 201900⁻¹, dans la même transaction annulée. Monde, assertions et bornes inchangés (choix B de M40, D57).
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
const G2 = lies("supabase/migrations/20261204100050_netz_eskalation.sql");
const MIG = lies("supabase/migrations/20261204201900_netz_eskalation_deckel.sql");
const INV = lies("supabase/rollback/20261204201900_netz_eskalation_deckel_inverse.sql");
// M40-G6 (décision 120) : l'int6 défaite dans l'ordre de pose avant 201900⁻¹ (201990⁻¹ puis 201950⁻¹ ; la garde refuse le hors-ordre)
const ORDNUNG = ["20261204201990_netz_schritt_ende_greffe", "20261204201950_netz_verantwortung_motor"].map((n) => lies(`supabase/rollback/${n}_inverse.sql`));
const ordnung = async () => { for (const sql of ORDNUNG) await db.exec(sql); };
const T17M = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261204201950_netz_verantwortung_motor.sql")) ? lies("supabase/migrations/20261204201950_netz_verantwortung_motor.sql") : null;   // M10-A16 (04.12) intégration 6 : ketten reposée en dernier (+ ligne « -- lot T17 ») (hier : absent)
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohneA1 = (s) => s.split("\n").filter((z) => !z.includes("-- lot A1")).join("\n");
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };
const K = (...x) => x.map(([palier, nach_werktagen]) => ({ palier, nach_werktagen }));
const VOLL = K(["erinnerung", 1], ["vertretung", 2], ["leitung", 3], ["gf", 4]);
const SANFT = K(["erinnerung", 1], ["leitung", 3]);
const ERG = { von: "2026-11-06", stichtag: "2026-12-04", art: "eskalation", gesten_alt: 9, gesten_neu: 6 };
const HOECHSTENS = /^22023 Höchstens \d+ Abläufe dürfen Vertretung oder GF in der Kette haben \(jetzt: \d+\)/;

let db; let N; let FREI;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
/** dans une transaction ouverte : un point de sauvegarde, pour qu'un refus attendu n'annule pas la transaction du banc */
async function alsIn(k, sql, p) {
  await q("savepoint als_in");
  await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await q("set local role authenticated");
  try {
    const r = (await q(sql, p))[0].r;
    await q("reset role"); await q("release savepoint als_in");
    return r;
  } catch (e) { await q("rollback to savepoint als_in"); await q("reset role"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function imTx(fn, { basis = false, an = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) { await ordnung(); await db.exec(INV); }
    if (an) await schalter({ [CLE]: "an" });
    return await fn();
  } finally { await db.exec("rollback"); }
}
async function zeit(fn, n = 3) {
  let best = Infinity;
  for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); }
  return Math.round(best * 10) / 10;
}
const anwenden = (ablauf_id, nr, wert, stand = 0, k = "chefin") =>
  alsIn(k, "select public.netz_eskalation_anwenden($1::jsonb, 'Leitung früher informieren', $2, $3::jsonb) r", [J({ art: "eskalation", ablauf_id, nr, wert }), stand, J(ERG)]);
const zurueck = (version) => alsIn("chefin", "select public.netz_eskalation_zurueck($1, 'Zurück bitte') r", [version]);
const versionen = async () => (await eins("select count(*)::int n from public.netz_eskalation_versionen")).n;
const klasse = (art, element, fp) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, 'frei', 'Banc A1', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
async function frei(id) {
  const a = await eins("select name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
  await klasse("ablauf", id, a.name);
  for (const s of a.schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
}
/** des chaînes posées DANS LA TABLE (hors Übernehmen) */
const tabelle = (liste) => q(`insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version)
  select x.a, x.n, x.k, (900 + row_number() over ())::int from jsonb_to_recordset($1::jsonb) x(a text, n int, k jsonb)
  on conflict (ablauf_id, nr) do update set kette = excluded.kette`, [J(liste.map(([a, n, k]) => ({ a, n, k })))]);
const ketten = async () => (await eins("select public.netz_eskalation_ketten() r")).r;
/** les Abläufe dont une étape garde vertretung ou gf dans la lecture */
const mitVG = (k) => [...new Set(Object.entries(k).filter(([, kette]) => kette.some((e) => e.palier === "vertretung" || e.palier === "gf")).map(([s]) => s.split("#")[0]))].sort();

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261214120900_netz_wortliste_schnell.sql"] });   // REPRISE-L (15.12) : 120900 (lenteur, en prod depuis le 15.12 01:22Z) repose netz_eskalation_ketten APRÈS 201950 (seule l'empreinte A1b change) ; ce banc juge 201900 / 201950 contre leurs fichiers — le monde est sans elle (121100 exige ses corps : sans elle, rien posé) ; ajout de liste, assertions inchangées ; 120900 a son banc (netz-wortliste-schnell-1214-pglite)
  await netzVolumen(db);
  await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
  FREI = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null and id like 'ablauf\\___' order by id collate \"C\"")).map((x) => x.id);
  for (const id of FREI) await frei(id);
  N = (await eins("select public.netz_eskalation_deckel() n")).n;
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier", () => {
  it("garde et lecture : les corps de 20261204100050 à l'octet + les SEULES lignes « -- lot A1 » ; posé = le fichier ; le plafond est un entier ≥ 1", async () => {
    for (const f of ["netz_eskalation_garde", "netz_eskalation_ketten"]) {
      expect(md5(ohneA1(korpus(MIG, f))), f).toBe(md5(korpus(G2, f)));
      expect(korpus(MIG, f).split("\n").length, f).toBeGreaterThan(korpus(G2, f).split("\n").length);
    }
    const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [f])).s;
    expect(await body("public.netz_eskalation_garde(text,integer,jsonb)")).toBe(korpus(MIG, "netz_eskalation_garde"));
    expect(await body("public.netz_eskalation_ketten()")).toBe(korpus(T17M || MIG, "netz_eskalation_ketten"));   // M10-A16 (04.12) intégration 6 : 201950 repose ketten EN DERNIER = ce corps + la ligne « -- lot T17 » (prouvé à l'octet par a16-verantwortung-motor-1204-pglite) (hier : korpus(MIG, …))
    expect(korpus(T17M || MIG, "netz_eskalation_ketten").split("\n").filter((z) => !z.includes("-- lot A1b") && !z.includes("-- lot T17")).join("\n")).toBe(korpus(MIG, "netz_eskalation_ketten"));   // M10-A16b (04.12) intégration 6 × intégration 5 : le corps posé en dernier (201950) = ce corps + les lignes « -- lot A1b » de 201910 + la ligne « -- lot T17 » (hier, côté A1b : body sans « -- lot A1b » = ce corps)
    expect(Number.isInteger(N) && N >= 1 && N <= FREI.length - 1).toBe(true);   // le banc a besoin d'un Ablauf « frei » au-delà du plafond
  });
  it("droits : service_role seul ; definer ; search_path '' ; la migration n'écrit aucune donnée", async () => {
    for (const f of ["public.netz_eskalation_deckel()", "public.netz_eskalation_garde(text,integer,jsonb)", "public.netz_eskalation_ketten()"]) {
      const p = await eins(`select prosecdef d, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
        has_function_privilege('service_role', oid, 'execute') s, coalesce(proacl::text, '') acl from pg_proc where oid = $1::regprocedure`, [f]);
      expect(p, f).toMatchObject({ d: true, a: false, n: false, s: true });
      expect(p.c, f).toContain('search_path=""');
      expect(/[{,]=X\//.test(p.acl), f).toBe(false);   // pas d'entrée « public »
    }
    const code = MIG.replace(/^\s*--.*$/gm, "").replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\b|\btruncate\b|\binsert\b|\bupdate\b|drop table|alter table|create table/i);
    expect(INV.replace(/--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|\binsert\b|\bupdate\b|drop table|alter table/i);
  });
});

describe("② clé AUS", () => {
  it("clé absente / « aus » / « AN » : 55000 avant le plafond, rien écrit — même quand la table dépasse le plafond", async () => {
    await imTx(async () => {
      await tabelle(FREI.map((id) => [id, 0, VOLL]));
      const vor = await versionen();
      for (const w of [undefined, "aus", "AN"]) {
        if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
        expect(await anwenden(FREI[N], null, VOLL), String(w)).toMatch(/^55000 /);
        expect(await zurueck(1), String(w)).toMatch(/^55000 /);
      }
      expect(await versionen()).toBe(vor);
    });
  });
});

describe("③ Übernehmen et Zurücksetzen sous le plafond (clé AN)", () => {
  it("N Abläufe avec vertretung / gf ; le suivant : 22023 lisible, rien écrit ; sans vertretung / gf : jamais plafonné ; le même Ablauf : toujours ; retirer libère une place ; le juge avant le plafond", async () => {
    await imTx(async () => {
      const v = [];
      for (let i = 0; i < N; i++) { const r = await anwenden(FREI[i], null, VOLL); expect(r, FREI[i]).toMatchObject({ ablauf_id: FREI[i], nr: 0 }); v.push(r.version); }
      const voll = await versionen();
      const extra = FREI[N];
      // le suivant : refusé, à l'Ablauf comme à l'étape ; rien écrit
      expect(await anwenden(extra, null, VOLL)).toMatch(HOECHSTENS);
      expect(await anwenden(extra, 1, K(["vertretung", 2]))).toMatch(HOECHSTENS);
      expect(await anwenden(extra, 1, K(["erinnerung", 1], ["gf", 5]))).toMatch(HOECHSTENS);
      expect(await anwenden(extra, null, VOLL)).toContain(`Höchstens ${N} Abläufe`);
      expect(await anwenden(extra, null, VOLL)).toContain(`(jetzt: ${N})`);
      expect(await versionen()).toBe(voll);
      // rappeler / prévenir la Leitung : jamais plafonné
      const sanft = await anwenden(extra, null, SANFT);
      expect(sanft).toMatchObject({ ablauf_id: extra, nr: 0 });
      // un Ablauf déjà compté : une étape de plus, ou sa chaîne changée — toujours accepté
      expect(await anwenden(FREI[0], 1, K(["vertretung", 1], ["gf", 2]))).toMatchObject({ ablauf_id: FREI[0], nr: 1 });
      expect(await anwenden(FREI[0], null, K(["erinnerung", 1], ["vertretung", 3]), v[0])).toMatchObject({ ablauf_id: FREI[0], nr: 0 });
      // le juge AVANT le plafond : la paie reste « Nicht freigegeben » (pas « Höchstens »), plafond plein
      expect(await anwenden("lohn_monat", null, VOLL)).toMatch(/^22023 Nicht freigegeben/);
      // retirer une chaîne libère une place
      const weg = await anwenden(FREI[1], null, null, v[1]);
      expect(weg).toMatchObject({ ablauf_id: FREI[1], nr: 0, kette: null });
      const neu = await anwenden(extra, 1, K(["vertretung", 2]));
      expect(neu).toMatchObject({ ablauf_id: extra, nr: 1 });
      // Zurücksetzen : rendre la chaîne retirée dépasserait le plafond → 22023 ; après avoir libéré une place : accepté
      expect(await zurueck(weg.version)).toMatch(HOECHSTENS);
      expect(await zurueck(neu.version)).toMatchObject({ ablauf_id: extra, nr: 1, kette: null });
      expect(await zurueck(weg.version)).toMatchObject({ ablauf_id: FREI[1], nr: 0 });
      // la lecture ne retire rien : les Abläufe comptés par la garde sont ceux que lit le moteur
      expect(mitVG(await ketten())).toEqual(FREI.slice(0, N));
    }, { an: true });
  }, 600_000);
  it("ROUGE d'avant (corps de 100050, sans plafond) : le même Übernehmen au-delà de N est accepté", async () => {
    await imTx(async () => {
      await schalter({ [CLE]: "an" });
      for (let i = 0; i <= N; i++) expect(await anwenden(FREI[i], null, VOLL), FREI[i]).toMatchObject({ ablauf_id: FREI[i] });
      expect(mitVG(await ketten())).toEqual(FREI.slice(0, N + 1));
    }, { basis: true });
  }, 600_000);
  it("un Ablauf archivé ne compte pas", async () => {
    await imTx(async () => {
      for (let i = 0; i < N; i++) expect(await anwenden(FREI[i], null, VOLL)).toMatchObject({ nr: 0 });
      expect(await anwenden(FREI[N], null, VOLL)).toMatch(HOECHSTENS);
      await q("update public.tagesbericht_ablaeufe set archiviert_am = now() where id = $1", [FREI[0]]);
      expect(await anwenden(FREI[N], null, VOLL)).toMatchObject({ ablauf_id: FREI[N], nr: 0 });
    }, { an: true });
  }, 600_000);
});

describe("④ la lecture (moteur et jumeau, la même)", () => {
  it("table écrite hors Übernehmen sur les 13 Abläufe : seuls les N premiers (ordre des ids) gardent vertretung / gf ; les autres : erinnerung / leitung ; ROUGE d'avant : la base les garde tous", async () => {
    const alle = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null order by id collate \"C\"")).map((x) => x.id);
    expect(alle.length).toBe(13);
    const jetzt = await imTx(async () => { await tabelle(alle.map((id) => [id, 0, VOLL])); return ketten(); });
    const basis = await imTx(async () => { await tabelle(alle.map((id) => [id, 0, VOLL])); return ketten(); }, { basis: true });
    expect(mitVG(basis)).toEqual(FREI);   // hier : tous les Abläufe « frei » (la paie et le client : retirés par le juge)
    expect(mitVG(jetzt)).toEqual(FREI.slice(0, N));
    expect(Object.keys(jetzt).sort()).toEqual(Object.keys(basis).sort());   // aucune étape ne perd sa chaîne : elle garde erinnerung / leitung
    for (const [s, kette] of Object.entries(jetzt)) {
      const a = s.split("#")[0];
      if (FREI.slice(0, N).includes(a)) expect(kette, s).toEqual(basis[s]);
      else expect(kette, s).toEqual(SANFT);   // VOLL sans vertretung ni gf
    }
  }, 600_000);
  it("jusqu'à N Abläufe avec vertretung / gf (paie comprise) : la lecture = celle de la base, à l'octet ; une chaîne d'étape seule (vertretung, gf) au-delà : retirée entière", async () => {
    const liste = [[FREI[0], 0, SANFT], [FREI[1], 1, K(["vertretung", 1], ["gf", 2])], [FREI[2], 0, K(["erinnerung", 3])], ["lohn_monat", 0, VOLL], ["rechnung_pruefen", 0, VOLL],
      [FREI[3], 0, SANFT], [FREI[4], 2, K(["erinnerung", 2], ["leitung", 9])]];
    expect(liste.filter(([, , k]) => k.some((e) => e.palier === "vertretung" || e.palier === "gf")).length).toBeLessThanOrEqual(3);
    if (N >= 3) {
      const jetzt = await imTx(async () => { await tabelle(liste); return J(await ketten()); });
      const basis = await imTx(async () => { await tabelle(liste); return J(await ketten()); }, { basis: true });
      expect(md5(jetzt)).toBe(md5(basis));
    }
    const nur = FREI.slice(0, N + 1).map((id) => [id, 1, K(["vertretung", 1], ["gf", 2])]);
    const k = await imTx(async () => { await tabelle(nur); return ketten(); });
    expect(Object.keys(k).sort()).toEqual(FREI.slice(0, N).map((id) => `${id}#1`));
  }, 600_000);
  it("le verlauf du jumeau porte la même lecture que le moteur (clé AN)", async () => {
    await imTx(async () => {
      await tabelle(FREI.map((id) => [id, 0, VOLL]));
      const v = await alsIn("chefin", "select public.netz_zwilling_verlauf(28) r");
      expect(typeof v).toBe("object");
      expect(v.eskalation).toEqual(await ketten());
      expect(mitVG(v.eskalation)).toEqual(FREI.slice(0, N));
    }, { an: true });
  }, 600_000);
});

describe("⑤ temps", () => {
  it("la lecture et le passage du moteur au pire cas que le plafond laisse, contre la base sans plafond (13 Abläufe) — mesuré", async () => {
    const alle = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null order by id collate \"C\"")).map((x) => x.id);
    // le pire cas sous le plafond : les N Abläufe « frei » aux étapes les plus nombreuses (le juge court pour chacune de leurs étapes)
    const dick = (await q(`select id, jsonb_array_length(schritte) n from public.tagesbericht_ablaeufe where id = any($1::text[]) order by 2 desc, id collate "C" limit $2`, [FREI, N]));
    const pire = dick.map((x) => [x.id, 0, VOLL]);
    const lesen = (liste, basis) => zeit(async () => { await q("begin"); try { if (basis) { await ordnung(); await db.exec(INV); } await tabelle(liste); await q("select public.netz_eskalation_ketten()"); } finally { await q("rollback"); } });
    const tick = (liste, { basis = false, an = true } = {}) => zeit(async () => {
      await q("begin");
      try {
        if (basis) { await ordnung(); await db.exec(INV); }
        if (liste) await tabelle(liste);
        if (an) await schalter({ [CLE]: "an" });
        await q("select public.netz_motor_ticken()");
      } finally { await q("rollback"); }
    }, 2);
    const m = {
      etapes_jugees_pire_cas: dick.reduce((s, x) => s + x.n, 0),
      lecture_plafond_13: await lesen(alle.map((id) => [id, 0, VOLL]), false),
      lecture_plafond_pire: await lesen(pire, false),
      lecture_sans_plafond_13: await lesen(alle.map((id) => [id, 0, VOLL]), true),
      passage_aus: await tick(alle.map((id) => [id, 0, VOLL]), { an: false }),
      passage_an_plafond_13: await tick(alle.map((id) => [id, 0, VOLL])),
      passage_an_plafond_pire: await tick(pire),
      passage_an_sans_plafond_13: await tick(alle.map((id) => [id, 0, VOLL]), { basis: true }),
    };
    notiere(`[eskalation-deckel] plafond ${N} Abläufe ; ms (meilleur de 3 / de 2) : ${J(m)}`);
    expect(m.lecture_plafond_13).toBeLessThan(m.lecture_sans_plafond_13);
    expect(m.lecture_plafond_pire).toBeLessThan(m.lecture_sans_plafond_13);
    expect(m.passage_an_plafond_pire).toBeLessThan(1000);   // la borne du lot G2, inchangée
    expect(m.passage_an_plafond_13).toBeLessThan(1000);
  }, 1_800_000);
});

describe("⑥ inverse", () => {
  it("refus 55000 sous la clé ; aller → retour (corps de 100050 à l'octet, plafond parti) → re-aller", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await ordnung(); await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [f])).s;
    await imTx(async () => {
      expect(await body("public.netz_eskalation_garde(text,integer,jsonb)")).toBe(korpus(G2, "netz_eskalation_garde"));
      expect(await body("public.netz_eskalation_ketten()")).toBe(korpus(G2, "netz_eskalation_ketten"));
      expect((await eins("select to_regprocedure('public.netz_eskalation_deckel()') r")).r).toBe(null);
      for (const f of ["public.netz_eskalation_garde(text,integer,jsonb)", "public.netz_eskalation_ketten()"]) {
        expect(await eins("select has_function_privilege('authenticated', $1::regprocedure, 'execute') a, has_function_privilege('service_role', $1::regprocedure, 'execute') s", [f]), f).toEqual({ a: false, s: true });
      }
      await db.exec(INV);   // rejouable
      await db.exec(MIG);   // re-aller
      expect(await body("public.netz_eskalation_garde(text,integer,jsonb)")).toBe(korpus(MIG, "netz_eskalation_garde"));
      expect(await body("public.netz_eskalation_ketten()")).toBe(korpus(MIG, "netz_eskalation_ketten"));
      expect((await eins("select public.netz_eskalation_deckel() n")).n).toBe(N);
    }, { basis: true });
  }, 600_000);
  it("prérequis : sans 20261204100050 (fonctions de l'escalade absentes), la migration refuse 55000", async () => {
    await db.exec("begin");
    try {
      await ordnung();
      await db.exec(INV);
      await db.exec(lies("supabase/rollback/20261204200010_netz_zwilling_verlauf_g2_t0_inverse.sql"));
      await db.exec(lies("supabase/rollback/20261204100050_netz_eskalation_inverse.sql"));
      await expect(db.exec(MIG)).rejects.toMatchObject({ code: "55000" });
    } finally { await db.exec("rollback"); }
  }, 600_000);
});
