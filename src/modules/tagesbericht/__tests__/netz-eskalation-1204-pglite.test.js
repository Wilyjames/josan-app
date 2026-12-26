// ============================================================
//  M10 (04.12) — 20261204100050 : DES PALIERS D'ESCALADE RÉELS (lot G2 ; clé zwilling:eskalation_1204, AUS).
//  Monde : toutes les migrations + _netz-volumen.js (le volume des bancs netz-perf : 500 dossiers suivis, 13 Abläufe dont un de
//  paie et un « client », 3 mois, 20 000 cloches, mode réel). DONNÉES INVENTÉES, aucune personne, aucune donnée de paie lue.
//  La BASE (hier) = l'inverse joué dans une transaction annulée.
//   ① AUS : les 3 RPC 55000 avant toute lecture (Leitung et Mitarbeiter), RIEN n'écrit ; le moteur = le corps de 20261202000400 +
//      les seules lignes « -- lot G2 » (md5 du prosrc sans elles = hier) ; un PASSAGE du moteur au volume, des chaînes posées
//      dans la table, clé absente / « aus » = le passage de la base (gestes, étapes, cloches, compteurs)
//   ② AN : seules les étapes à chaîne changent ; un palier absent est sauté ; paie / argent / non classé : rappeler ou prévenir
//      la Leitung, rien d'autre (vertretung, gf retirés), niveau ≤ 1 inchangé ; jamais un autre geste qu'« erinnern »
//   ③ droits : Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil : 42501 — et rien n'écrit ; anon : rien
//   ④ Übernehmen : sans simulation 55000 ; forme fermée 22023 ; paie / geld / non classé : vertretung, gf refusés 22023 ;
//      version périmée PT409 ; inchangé 22023 ; versions ; Zurücksetzen (garde-fous rejugés), deux fois : PT409 ; « gilt »
//   ⑤ objets (definer, search_path '', droits, RLS) ; inverse : refus sous la clé, aller → retour → re-aller ; 0 DELETE
//   ⑥ temps : le passage du moteur au volume, base / AUS / AN (chaînes sur les 13 Abläufe) — mesuré, < 1 s ; chaque RPC < 1 s
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ohneObergrenze } from "./_spaeter1224.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const CLE = "zwilling:eskalation_1204";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261204100050_netz_eskalation.sql");
const INV = lies("supabase/rollback/20261204100050_netz_eskalation_inverse.sql");
const M400 = lies("supabase/migrations/20261202000400_netz_perf_lauf.sql");
const MS = lies("supabase/migrations/20261204100000_netz_signal_schwelle.sql");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const FUNKTIONEN = ["netz_eskalation_an()", "netz_eskalation_leitung()", "netz_eskalation_pruefen(jsonb)", "netz_eskalation_schutz(text,integer)",
  "netz_eskalation_ketten()", "netz_eskalation_kanon(jsonb)", "netz_eskalation_garde(text,integer,jsonb)",
  "netz_eskalation_anwenden(jsonb,text,integer,jsonb)", "netz_eskalation_zurueck(integer,text)", "netz_eskalation_lesen()"];
const notiere = (z) => { console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n"); };
const K = (...x) => x.map(([palier, nach_werktagen]) => ({ palier, nach_werktagen }));

let db; let vol;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
/** dans une transaction ouverte (imTx) : un point de sauvegarde, pour qu'un refus attendu n'annule pas la transaction du banc */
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
async function imTx(fn, { basis = false } = {}) {
  await db.exec("begin");
  try {
    if (basis) await db.exec(INV);
    return await fn();
  } finally { await db.exec("rollback"); }
}
async function zeit(fn, n = 2) {
  let best = Infinity;
  for (let i = 0; i < n; i++) { const t = performance.now(); await fn(); best = Math.min(best, performance.now() - t); }
  return Math.round(best * 10) / 10;
}
/** l'état du moteur sans uuid tiré pendant le passage ni horodatage absolu (comme netz-perf-1202 et le lot S) */
async function zustand() {
  const r = async (sql) => (await q(sql)).map((x) => x.j);
  const passe = [(await eins("select to_jsonb(letzter_lauf) t from public.netz_motor_uhr")).t, (await eins("select to_jsonb(now()) t")).t];   // P0 : l'heure du passage (ses gestes neufs) ; P1 : le début de la transaction
  const vg = await r("select to_jsonb(x) j from public.netz_motor_vorgaenge x");
  const ak = await r("select to_jsonb(x) j from public.netz_motor_aktionen x");
  const gl = await r("select jsonb_build_object('an', empfaenger_id, 'q', quelle_id, 'zu', zurueckgezogen_am is not null) j from public.notifications where typ = 'netz_motor'");
  const vs = await r("select to_jsonb(x) - 'folgen_geprueft_am' j from public.tagesbericht_netz_vorschlaege x");
  const vk = new Map(vg.map((v) => [v.id, `${v.ablauf_id}|${v.anlass}|${v.nr}`]));
  const uu = (s) => (s == null ? s : String(s).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, (m) => vk.get(m) || m));
  const ak2 = new Map(ak.map((a) => [a.id, uu(a.schluessel)]));
  const t = (s) => { if (s == null) return s; const i = passe.indexOf(s); return i >= 0 ? `P${i}` : s; };
  const ms = (s) => Date.parse(s);
  return {
    vg: vg.map((v) => J({ ...v, id: vk.get(v.id), eroeffnet_am: t(v.eroeffnet_am), geschlossen_am: t(v.geschlossen_am) })).sort(),
    ak: ak.map((a) => J({ ...a, id: ak2.get(a.id), schluessel: uu(a.schluessel), vorgang_id: vk.get(a.vorgang_id) ?? a.vorgang_id,
      erstellt_am: t(a.erstellt_am), erledigt_am: t(a.erledigt_am), fakt_weg_am: t(a.fakt_weg_am),
      faellig_ab: a.faellig_ab == null ? null : `${t(a.erstellt_am)}+${ms(a.faellig_ab) - ms(a.erstellt_am)}` })).sort(),
    gl: gl.map((g) => J({ ...g, q: uu(String(g.q).replace(/^netz:motor:/, "")).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/, (m) => ak2.get(m) || m) })).sort(),
    vs: vs.map((v) => J({ ...v, automatisch_aktion: v.automatisch_aktion ? ak2.get(v.automatisch_aktion) || v.automatisch_aktion : null, automatisch_am: v.automatisch_am ? "T" : null })).sort(),
  };
}
const passage = async () => { const r = (await eins("select public.netz_motor_ticken() r")).r; return { ende: r, z: await zustand() }; };
const ERG = { von: "2026-11-06", stichtag: "2026-12-04", art: "eskalation", gesten_alt: 9, gesten_neu: 6 };
const anwenden = (k, entwurf, { grund = "Leitung früher informieren", stand = 0, ergebnis } = {}) =>
  als(k, "select public.netz_eskalation_anwenden($1::jsonb, $2, $3, $4::jsonb) r", [J(entwurf), grund, stand, ergebnis === undefined ? J(ERG) : ergebnis === null ? null : J(ergebnis)]);
const stand = async () => eins(`select (select count(*) from public.netz_eskalation_versionen)::int v,
  (select md5(coalesce(string_agg(ablauf_id || nr || coalesce(kette::text, '-') || version, '|' order by ablauf_id, nr), '')) from public.netz_eskalation_ketten) k,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) st,
  (select md5(coalesce(string_agg(id || version || schritte::text, '|' order by id), '')) from public.tagesbericht_ablaeufe) ab,
  (select count(*) from public.netz_motor_aktionen)::int a`);
const klasse = (art, element, fp) => q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
  values ($1, $2, 'frei', 'Banc G2', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
/** un Ablauf du volume classé « frei » (l'Ablauf et chacune de ses étapes, empreintes vivantes) */
async function frei(id) {
  const a = await eins("select name, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
  await klasse("ablauf", id, a.name);
  for (const s of a.schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
}
const VOLL = K(["erinnerung", 1], ["vertretung", 2], ["leitung", 3], ["gf", 4]);
/** des chaînes posées DANS LA TABLE (hors Übernehmen) : sur les Abläufe 01–03 (classés frei), la paie et le client */
const TABELLE = [["ablauf_01", 0, K(["erinnerung", 1], ["leitung", 2])], ["ablauf_02", 1, K(["vertretung", 1], ["gf", 2])], ["ablauf_03", 0, K(["erinnerung", 3])],
  ["lohn_monat", 0, VOLL], ["rechnung_pruefen", 0, VOLL]];
const tabelle = (liste = TABELLE) => q(`insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version)
  select x.a, x.n, x.k, (900 + row_number() over ())::int from jsonb_to_recordset($1::jsonb) x(a text, n int, k jsonb)
  on conflict (ablauf_id, nr) do update set kette = excluded.kette`, [J(liste.map(([a, n, k]) => ({ a, n, k })))]);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261216400100_jumeau_nr_grenze.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204201990_netz_schritt_ende_greffe.sql", "20261208023000_netz_dossier_profil_aktuell.sql"] });   // M40-G6 (05.12, décision M10 120) : le monde du lot — 201950 (T17) et 201990 (T1-greffe) reposent netz_motor_ticken après 100050 ; l'inverse de ce lot refuse désormais 55000 tant que ces lignes de l'intégration 6 sont là (prouvé par g6-inverse-gardes-1204-pglite) ; 201990 exige 201950, elle sort avec elle (assertions inchangées ; hier : toutes les migrations)   // PROFIL (06.12) lot 1 : + 20261206120500 (repose ticken, ausfuehren et trois corps d'Ablauf APRÈS 201950/201990 ; il en dépend, il sort avec eux — assertions inchangées)   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // C8 17.12 : monde sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps que ce banc compare, comme C1 pour a16 / netz-motor-3)
  vol = await netzVolumen(db);
  await q(`update public.netz_motor_einstellungen set werte = werte || '{"max_aktionen_pro_lauf": 500, "max_glocken_pro_lauf": 200, "max_glocken_pro_empfaenger_tag": 50}'::jsonb where id = 1`);
  for (const id of ["ablauf_01", "ablauf_02", "ablauf_03"]) await frei(id);
  notiere(`[eskalation] volume ${J(vol)}`);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS : hier à l'octet", () => {
  it("clé absente / « aus » / « AN » / « true » : 55000 avant toute lecture pour les 3 RPC (Leitung ET Mitarbeiter), RIEN n'écrit", async () => {
    const vor = await stand();
    for (const w of [undefined, "aus", "AN", "true"]) {
      if (w === undefined) await ohne(CLE); else await schalter({ [CLE]: w });
      expect(await anwenden("chefin", { art: "eskalation", ablauf_id: "ablauf_01", nr: 1, wert: K(["erinnerung", 1]) }), String(w)).toMatch(/^55000 /);
      expect(await anwenden("ma", { art: "eskalation", ablauf_id: "ablauf_01", nr: 1, wert: K(["erinnerung", 1]) }), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_eskalation_zurueck(1, 'zurück bitte') r"), String(w)).toMatch(/^55000 /);
      expect(await als("chefin", "select public.netz_eskalation_lesen() r"), String(w)).toMatch(/^55000 /);
      expect(await als("ma", "select public.netz_eskalation_lesen() r"), String(w)).toMatch(/^55000 /);   // la clé AVANT le droit
    }
    await ohne(CLE);
    expect(await stand()).toEqual(vor);
  });
  it("le moteur : prosrc = le corps de 20261202000400 + les SEULES lignes « -- lot G2 » (md5 sans elles = hier) ; elles ne lisent rien hors clé", async () => {
    const jetzt = (await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_ticken()'::regprocedure")).s
      .split("\n").filter((z) => !/-- lot T1/.test(z)).join("\n");   // M10 (04.12) lot T1 : 20261204200400 repose ticken = ce corps + des lignes « -- lot T1 » (prouvé à l'octet par netz-schritt-ende-1204-pglite) (hier : le prosrc tel quel)
    expect(jetzt).toBe(ohneObergrenze(korpus(MIG, "netz_motor_ticken")));   // 003900 (24.12) : trois lignes sans plafond écrit en dur
    const zeilen = jetzt.split("\n");
    const g2 = zeilen.filter((z) => /-- lot G2/.test(z));
    expect(md5(zeilen.filter((z) => !/-- lot G2/.test(z)).join("\n"))).toBe(md5(ohneObergrenze(korpus(M400, "netz_motor_ticken"))));
    expect(g2).toHaveLength(19);
    // hors clé : une seule lecture neuve, la clé elle-même (netz_eskalation_an) ; les chaînes ne sont lues que si v_esk ;
    // la chaîne de l'étape n'est prise que si v_esk ; la seule écriture neuve (la marque de la tranche) que si v_esk
    expect(g2.filter((z) => /public\.netz_eskalation_/.test(z)).map((z) => z.trim().split("   --")[0])).toEqual([
      "v_esk := public.netz_eskalation_an();", "if v_esk then v_ketten := public.netz_eskalation_ketten(); end if;"]);
    expect(g2.filter((z) => /\b(update|insert|delete)\b/i.test(z.split("--")[0])).map((z) => z.trim().split("   --")[0])).toEqual([
      "if v_esk then update public.netz_perf_lauf set zust = zust || '{\"esk\": true}'::jsonb where id = 1; end if;"]);
    expect(g2.join("\n")).toContain("v_kette := case when v_esk then v_ketten -> (r.ablauf_id || '#' || r.nr::text) end;");
    // le verlauf : lot S-2 + les seules lignes G2
    // 20261223149100 (Leitwerk, alles lesen) change UNE ligne du corps posé, nommée ici mot pour mot ; son propre banc la juge
    const roh = (await eins("select prosrc s from pg_proc where oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure")).s;
    const WER_149100 = "v_wer uuid := case when public.netz_motor_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_motor_leitung() end;";
    expect(roh.split(WER_149100).length - 1).toBe(1);
    const v = roh.replace(WER_149100, () => "v_wer uuid := public.netz_motor_leitung();");
    expect(md5(v.split("\n").filter((z) => !/-- lot G2/.test(z) && !z.includes("-- lot T0")).join("\n"))).toBe(md5(korpus(MS, "netz_zwilling_verlauf")));   // M10-A1 (04.12) intégration 4 : 20261204200010 repose ce corps en dernier (corps G2 + lignes « -- lot T0 ») ; sans les lignes des deux lots, le corps S-2 (hier : sans « -- lot G2 » seulement)
    expect(v.split("\n").filter((z) => !z.includes("-- lot T0")).join("\n")).toBe(korpus(MIG, "netz_zwilling_verlauf"));   // M10-A1 (04.12) : sans les lignes « -- lot T0 », le corps de 20261204100050 À L'OCTET (assertion ajoutée)
    // une seule fonction du moteur redéfinie, et le verlauf
    expect(MIG.match(/create or replace function public\.netz_(motor|zwilling)_\w+/g)).toEqual(["create or replace function public.netz_motor_ticken", "create or replace function public.netz_zwilling_verlauf"]);
  });
  it("un passage du moteur au volume, chaînes POSÉES dans la table, clé absente / « aus » = le passage de la base (gestes, étapes, cloches, propositions)", async () => {
    await tabelle();
    try {
      const alt = await imTx(passage, { basis: true });
      for (const w of [undefined, "aus"]) {
        const neu = await imTx(async () => { if (w) await schalter({ [CLE]: w }); return passage(); });
        expect(neu.ende, String(w)).toEqual(alt.ende);
        expect(neu.z, String(w)).toEqual(alt.z);
      }
      const er = alt.z.ak.map((x) => JSON.parse(x)).filter((a) => a.aktion === "erinnern" && a.erstellt_am === "P0");
      notiere(`[eskalation] passage AUS = base : ${J(alt.ende)} ; rappels neufs ${er.length}`);
      expect(er.length).toBeGreaterThan(5);   // la paire porte : des rappels ont bien eu lieu
    } finally { await q("delete from public.netz_eskalation_ketten"); }   // banc : la table de ce lot remise à vide (hors migration)
  }, 1_800_000);
});

describe("② AN : seules les étapes à chaîne changent ; paie et argent : rappeler ou prévenir, rien d'autre", () => {
  it("un passage au volume : AUS vs AN (chaînes dans la table) — les autres étapes à l'identique ; un palier absent sauté ; garde-fous", async () => {
    const lauf = async (an) => imTx(async () => { await tabelle(); if (an) await schalter({ [CLE]: "an" }); return passage(); });
    const aus = await lauf(false);
    const an = await lauf(true);
    const er = (z) => z.ak.map((x) => JSON.parse(x)).filter((a) => a.aktion === "erinnern" && a.erstellt_am === "P0");
    const MIT = new Set(TABELLE.map(([a]) => a));
    const ohneKette = (z) => z.ak.filter((x) => { const a = JSON.parse(x); return !(a.erstellt_am === "P0" && MIT.has(a.ablauf_id)); });
    expect(ohneKette(an.z)).toEqual(ohneKette(aus.z));   // toute autre étape : le même passage
    expect(an.z.vg).toEqual(aus.z.vg);
    const neuAn = er(an.z); const neuAus = er(aus.z);
    const von = (l, a) => l.filter((x) => x.ablauf_id === a).map((x) => x.palier).sort();
    notiere(`[eskalation] AN : rappels neufs ${neuAus.length} → ${neuAn.length} ; ${[...MIT].map((a) => `${a} ${J(von(neuAus, a))}→${J(von(neuAn, a))}`).join(" ; ")}`);
    expect(J(neuAn)).not.toBe(J(neuAus));
    // ablauf_01 : erinnerung puis leitung — jamais vertretung ni gf
    for (const a of neuAn.filter((x) => x.ablauf_id === "ablauf_01")) expect([1, 3]).toContain(a.palier);
    for (const a of neuAn.filter((x) => x.ablauf_id === "ablauf_02" && x.nr === 1)) expect([2, 4]).toContain(a.palier);
    for (const a of neuAn.filter((x) => x.ablauf_id === "ablauf_03")) expect(a.palier).toBe(1);
    // paie et client : la chaîne pleine posée dans la table est réduite à erinnerung / leitung ; le niveau reste celui d'hier (≤ 1)
    for (const a of neuAn.filter((x) => ["lohn_monat", "rechnung_pruefen"].includes(x.ablauf_id))) {
      expect([1, 3], a.schluessel).toContain(a.palier);
      expect(a.stufe, a.schluessel).toBeLessThanOrEqual(1);
    }
    const ketten = await imTx(async () => { await tabelle(); return (await eins("select public.netz_eskalation_ketten() r")).r; });
    expect(ketten["lohn_monat#1"]).toEqual(K(["erinnerung", 1], ["leitung", 3]));
    expect(ketten["rechnung_pruefen#1"]).toEqual(K(["erinnerung", 1], ["leitung", 3]));
    expect(ketten["ablauf_02#1"]).toEqual(K(["vertretung", 1], ["gf", 2]));
    expect(ketten["ablauf_02#2"]).toBeUndefined();   // la chaîne de l'étape 1 seulement
    expect(Object.keys(ketten).filter((k) => k.startsWith("ablauf_01#")).length).toBe((await eins("select jsonb_array_length(schritte) n from public.tagesbericht_ablaeufe where id = 'ablauf_01'")).n);
    // jamais un autre geste : les gestes neufs autres qu'erinnern sont ceux d'hier
    const autres = (z) => z.ak.filter((x) => { const a = JSON.parse(x); return a.erstellt_am === "P0" && a.aktion !== "erinnern"; });
    expect(autres(an.z)).toEqual(autres(aus.z));
  }, 1_800_000);
  it("passage en tranches (netz:perf_1202, budget 300 ms) : la clé lue au DÉBUT du passage vaut pour toutes ses tranches ; même résultat qu'en un passage", async () => {
    const einmal = await imTx(async () => { await tabelle(); await schalter({ [CLE]: "an" }); return passage(); });
    const tranchen = await imTx(async () => {
      await tabelle(); await schalter({ [CLE]: "an", "netz:perf_1202": "an" });
      await q("select set_config('netz.perf_budget_ms', '300', true)");   // 24.12. : 50 ms ne laissait qu'une étape par tranche (3064 tranches, 10 min) ; même contrôle, moins de tranches
      let r; let n = 0;
      do { r = (await eins("select public.netz_motor_ticken() r")).r; n += 1; if (n === 2) await ohne(CLE); } while (r.lauf === "teil" && n < 5000);   // la clé éteinte PENDANT le passage : sans effet sur lui
      return { n, z: await zustand(), r };
    });
    notiere(`[eskalation] passage en ${tranchen.n} tranches (clé éteinte après la 2e) : ${J(tranchen.r)}`);
    expect(tranchen.n).toBeGreaterThan(2);
    const er = (z) => z.ak.map((x) => JSON.parse(x)).filter((a) => a.aktion === "erinnern" && a.erstellt_am === "P0").map((a) => `${a.schluessel}|${a.palier}`).sort();
    expect(er(tranchen.z)).toEqual(er(einmal.z));
  }, 1_800_000);
  it("paie : aucune table de Lohn lue ; aucune ligne de niveau lue ni écrite par les fonctions du lot ; 0 DELETE", async () => {
    const src = (await q(`select p.prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'netz_eskalation%'`)).map((x) => x.s).join("\n");
    expect(src).not.toMatch(/netz_motor_stufen\b|lohn_|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(MIG.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b/i);
  });
});

describe("③ droits (clé AN)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  it("Leitung oui ; Büro, Abteilungen, Lohn, Mitarbeiter, compte sans profil : 42501 — rien n'écrit ; anon : pas d'accès ; tables fermées", async () => {
    expect(await als("chefin", "select public.netz_eskalation_lesen() r")).toMatchObject({ max_werktage: 60, ketten: [], liste: [],
      paliers: ["erinnerung", "vertretung", "leitung", "gf"] });
    const vor = await stand();
    for (const k of ["verwaltung", "einsatzleiter", "lohn", "teamleiter", "ma", "ohne", "inaktiv"]) {
      expect(await anwenden(k, { art: "eskalation", ablauf_id: "ablauf_01", nr: 1, wert: K(["erinnerung", 1]) }), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_eskalation_zurueck(1, 'zurück bitte') r"), k).toMatch(/^42501 /);
      expect(await als(k, "select public.netz_eskalation_lesen() r"), k).toMatch(/^42501 /);
    }
    expect(await stand()).toEqual(vor);
    for (const f of ["netz_eskalation_lesen()", "netz_eskalation_ketten()"]) {
      await db.exec("begin");
      try {
        await db.exec("set local role anon");
        await expect(db.query(`select public.${f}`)).rejects.toMatchObject({ code: "42501" });
      } finally { await db.exec("rollback"); }
    }
    for (const t of ["netz_eskalation_ketten", "netz_eskalation_versionen"]) {
      for (const k of ["chefin", "ma"]) expect(await als(k, `select count(*) r from public.${t}`), `${t} ${k}`).toMatch(/^42501 /);
    }
    expect(await als("chefin", "select public.netz_eskalation_ketten() r")).toMatch(/^42501 /);   // interne : service_role seul
  });
});

describe("④ Übernehmen, versions, Zurücksetzen (clé AN, Leitung)", () => {
  beforeAll(async () => { await schalter({ [CLE]: "an" }); });
  afterAll(async () => { await ohne(CLE); });
  const E = { art: "eskalation", ablauf_id: "ablauf_01", nr: 1, wert: K(["erinnerung", 1], ["vertretung", 2], ["leitung", 4]), quelle: "lernen" };
  it("sans simulation : 55000 ; simulation d'une autre sorte / sans dates / trop longue : 55000 ; motif court 22023 ; rien n'écrit", async () => {
    const vor = await stand();
    expect(await anwenden("chefin", E, { ergebnis: null })).toMatch(/^55000 .*Simulation/);
    expect(await anwenden("chefin", E, { ergebnis: { ...ERG, art: "frist" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", E, { ergebnis: { ...ERG, von: "gestern" } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", E, { ergebnis: { ...ERG, lang: "x".repeat(4100) } })).toMatch(/^55000 /);
    expect(await anwenden("chefin", E, { grund: "x" })).toMatch(/^22023 Grund/);
    expect(await anwenden("chefin", E, { grund: "x".repeat(301) })).toMatch(/^22023 Grund/);
    expect(await stand()).toEqual(vor);
  });
  it("forme fermée : 22023 ; rien n'écrit", async () => {
    const vor = await stand();
    const falsch = [
      [], [{ palier: "erinnerung" }], K(["erinnerung", 0]), K(["erinnerung", 61]), K(["erinnerung", 1.5]), [{ palier: "erinnerung", nach_werktagen: "2" }],
      K(["vertretung", 2], ["erinnerung", 3]), K(["erinnerung", 2], ["vertretung", 2]), K(["erinnerung", 3], ["vertretung", 2]), K(["erinnerung", 1], ["erinnerung", 2]),
      K(["chef", 1]), K(["Erinnerung", 1]), [...VOLL, { palier: "gf", nach_werktagen: 9 }], [{ palier: "erinnerung", nach_werktagen: 1, x: 1 }], ["erinnerung"], { palier: "erinnerung", nach_werktagen: 1 }, "erinnerung",
    ];
    for (const w of falsch) expect(await anwenden("chefin", { ...E, wert: w }), J(w)).toMatch(/^22023 /);
    for (const [a, nr] of [["unbekannt_x", 1], ["ablauf_01", 9], ["ablauf_01", -1], ["ablauf_01", 1.5], ["ABLAUF", 1], ["ablauf_01", "1"]]) {
      expect(await anwenden("chefin", { ...E, ablauf_id: a, nr }), `${a} ${nr}`).toMatch(/^22023 /);
    }
    const n = (await eins("select jsonb_array_length(schritte) n from public.tagesbericht_ablaeufe where id = 'ablauf_01'")).n;
    expect(await anwenden("chefin", { ...E, nr: n + 1 })).toMatch(/^22023 .*Schritt unbekannt/);
    expect(await anwenden("chefin", { ...E, feld: "x" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...E, art: "frist" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...E, quelle: "motor" })).toMatch(/^22023 /);
    expect(await anwenden("chefin", { ...E, wert: null })).toMatch(/^22023 Keine Änderung/);   // sans chaîne : déjà en vigueur
    expect(await stand()).toEqual(vor);
  });
  it("paie / geld / non classé : vertretung ou gf refusés (22023), étape ET Ablauf ; rappeler et prévenir la Leitung : admis", async () => {
    const vor = await stand();
    for (const [a, nr, cl] of [["lohn_monat", 1, "paie"], ["rechnung_pruefen", 1, null], ["ablauf_04", 1, "ohne_freigabe"], ["lohn_monat", null, "paie"], ["ablauf_04", null, "ohne_freigabe"]]) {
      for (const w of [VOLL, K(["vertretung", 2]), K(["erinnerung", 1], ["gf", 3])]) {
        const r = await anwenden("chefin", { ...E, ablauf_id: a, nr, wert: w });
        expect(r, `${a}#${nr} ${J(w)}`).toMatch(/^22023 Nicht freigegeben/);
        if (cl) expect(r).toContain(`(${cl})`);
      }
    }
    expect(await stand()).toEqual(vor);
    await imTx(async () => {
      for (const [a, nr] of [["lohn_monat", 1], ["rechnung_pruefen", null], ["ablauf_04", 2]]) {
        expect(await alsIn("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'nur erinnern', 0, $2::jsonb) r",
          [J({ ...E, ablauf_id: a, nr, wert: K(["erinnerung", 1], ["leitung", 2]) }), J(ERG)]), `${a}#${nr}`).toMatchObject({ ablauf_id: a, nr: nr ?? 0 });
      }
    });
    // un Ablauf classé frei dont UNE étape ne l'est plus (son titre a changé) : la chaîne de l'Ablauf refuse vertretung
    await imTx(async () => {
      await q(`update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{1,titel}', '"Geändert"') where id = 'ablauf_03'`);
      expect(await alsIn("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'Ablauf weit', 0, $2::jsonb) r",
        [J({ ...E, ablauf_id: "ablauf_03", nr: null, wert: VOLL }), J(ERG)])).toMatch(/^22023 Nicht freigegeben/);
      expect(await alsIn("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'Schritt eins', 0, $2::jsonb) r",
        [J({ ...E, ablauf_id: "ablauf_03", nr: 1, wert: VOLL }), J(ERG)])).toMatchObject({ nr: 1 });   // l'étape 1, elle, reste frei
    });
  });
  it("Übernehmen : version 1 ; forme canonique ; version lue périmée : PT409 ; inchangé : 22023 ; Zurücksetzen ; deux fois : PT409 ; garde-fous rejugés ; « gilt »", async () => {
    const st0 = await stand();
    expect(await anwenden("chefin", { ...E, wert: [{ nach_werktagen: 1.0, palier: "erinnerung" }, { palier: "vertretung", nach_werktagen: 2 }, { palier: "leitung", nach_werktagen: 4 }] }, { stand: 0 }))
      .toEqual({ version: 1, ablauf_id: "ablauf_01", nr: 1, kette: E.wert });
    expect(await eins("select kette, version from public.netz_eskalation_ketten where ablauf_id = 'ablauf_01' and nr = 1")).toEqual({ kette: E.wert, version: 1 });
    expect(await anwenden("chefin", E, { stand: 1 })).toMatch(/^22023 Keine Änderung/);
    const W2 = K(["erinnerung", 2], ["leitung", 5]);
    expect(await anwenden("chefin", { ...E, wert: W2 }, { stand: 0 })).toMatch(/^PT409 /);   // lue avant la version 1
    expect(await anwenden("chefin", { ...E, wert: W2, quelle: "hand" }, { stand: 1 })).toMatchObject({ version: 2, kette: W2 });
    // l'Ablauf entier (nr null → 0), une autre ligne, son propre stand
    expect(await anwenden("chefin", { ...E, nr: null, wert: K(["leitung", 3]) }, { stand: 0 })).toMatchObject({ version: 3, nr: 0 });
    let l = await als("chefin", "select public.netz_eskalation_lesen() r");
    expect(l.ketten).toEqual([{ ablauf_id: "ablauf_01", nr: 0, kette: K(["leitung", 3]), version: 3 }, { ablauf_id: "ablauf_01", nr: 1, kette: W2, version: 2 }]);
    expect(l.standard).toMatchObject({ erinnerung: 1, vertretung: 2, leitung: 3 });
    expect(l.liste.map((v) => [v.version, v.art, v.nr, v.alt, v.neu, v.quelle, v.von_ich, v.gilt])).toEqual([
      [3, "anwenden", 0, null, K(["leitung", 3]), "lernen", true, true], [2, "anwenden", 1, E.wert, W2, "hand", true, true], [1, "anwenden", 1, null, E.wert, "lernen", true, false]]);
    expect(l.liste[1].ergebnis).toEqual(ERG);
    const ketten = (await imTx(async () => (await eins("select public.netz_eskalation_ketten() r")).r));
    expect(ketten["ablauf_01#1"]).toEqual(W2);   // l'étape l'emporte
    expect(ketten["ablauf_01#2"]).toEqual(K(["leitung", 3]));   // les autres : la chaîne de l'Ablauf
    expect(await als("chefin", "select public.netz_eskalation_zurueck(1, 'zurück') r")).toMatch(/^PT409 /);   // n'est plus celle qui vaut
    expect(await als("chefin", "select public.netz_eskalation_zurueck(2, 'zu spät informiert') r")).toEqual({ version: 4, ablauf_id: "ablauf_01", nr: 1, kette: E.wert });
    expect(await als("chefin", "select public.netz_eskalation_zurueck(2, 'zu spät informiert') r")).toMatch(/^PT409 /);
    expect(await als("chefin", "select public.netz_eskalation_zurueck(4, 'x') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_eskalation_zurueck(99, 'nicht da') r")).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_eskalation_zurueck(3, 'Ablauf ohne Kette') r")).toMatchObject({ version: 5, nr: 0, kette: null });   // sans chaîne propre
    l = await als("chefin", "select public.netz_eskalation_lesen() r");
    expect(l.liste.slice(0, 2).map((v) => [v.version, v.art, v.zurueck_auf, v.gilt])).toEqual([[5, "zurueck", 3, true], [4, "zurueck", 2, true]]);
    // garde-fous rejugés au retour : l'étape n'est plus classée frei → rétablir une chaîne avec vertretung est refusé, rien n'écrit
    await imTx(async () => {
      await q("delete from public.netz_schutz_klassen where element = 'ablauf_01#1'");   // banc, dans une transaction annulée
      expect(await alsIn("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'nur Leitung', 4, $2::jsonb) r", [J({ ...E, wert: K(["leitung", 2]) }), J(ERG)])).toMatchObject({ version: 6 });
      expect(await alsIn("chefin", "select public.netz_eskalation_zurueck(6, 'wieder wie vorher') r")).toMatch(/^22023 Nicht freigegeben/);
    });
    // aucune ligne de niveau, aucun geste, aucun Ablauf touché
    const st1 = await stand();
    expect([st1.st, st1.a, st1.ab]).toEqual([st0.st, st0.a, st0.ab]);
    expect((await als("master", "select public.netz_eskalation_lesen() r")).liste?.[0]?.von_ich ?? "kein Leitungsprofil").not.toBe(true);
  });
});

describe("⑤ objets et inverse", () => {
  it("definer, search_path vide ; RPC : authenticated + service_role, jamais anon ; internes : service_role seul ; RLS, tables fermées, classe system", async () => {
    for (const f of [...FUNKTIONEN, "netz_motor_ticken()", "netz_zwilling_verlauf(integer)"]) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr
        from pg_proc p where p.oid = $1::regprocedure`, [`public.${f}`]);
      expect(r.d, f).toBe(true);
      expect(r.c, f).toEqual(["search_path=\"\""]);
      expect(r.an, f).toBe(false);
      expect(r.sr, f).toBe(true);
      expect(r.au, f).toBe(/anwenden\(jsonb|zurueck|lesen|zwilling_verlauf/.test(f));
    }
    for (const t of ["netz_eskalation_ketten", "netz_eskalation_versionen"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') an, has_table_privilege('authenticated', c.oid, 'select') au,
        has_table_privilege('service_role', c.oid, 'delete') del, has_table_privilege('service_role', c.oid, 'update') upd, (select klasse from public.tabellen_klassen where tabelle = $1) k
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, an: false, au: false, del: false, upd: t === "netz_eskalation_ketten", k: "system" });
    }
  });
  it("inverse : refus 55000 sous la clé ; aller → retour (moteur et verlauf d'hier à l'octet, fonctions parties, tables restées) → re-aller", async () => {
    await schalter({ [CLE]: "an" });
    await db.exec("begin");
    try { await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" }); } finally { await db.exec("rollback"); }
    await ohne(CLE);
    const body = async (f) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [f])).s;
    await imTx(async () => {
      expect(await body("public.netz_motor_ticken()")).toBe(korpus(M400, "netz_motor_ticken"));
      expect(await body("public.netz_zwilling_verlauf(integer)")).toBe(korpus(MS, "netz_zwilling_verlauf"));
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).toBe(null);
      expect(await eins("select to_regclass('public.netz_eskalation_ketten') a, to_regclass('public.netz_eskalation_versionen') b")).toEqual({ a: "netz_eskalation_ketten", b: "netz_eskalation_versionen" });
      await db.exec(MIG);   // re-aller (rejouable)
      expect(await body("public.netz_motor_ticken()")).toBe(korpus(MIG, "netz_motor_ticken"));
      expect(await body("public.netz_zwilling_verlauf(integer)")).toBe(korpus(MIG, "netz_zwilling_verlauf"));
      for (const f of FUNKTIONEN) expect((await eins("select to_regprocedure($1) r", [`public.${f}`])).r, f).not.toBe(null);
    }, { basis: true });
    expect(INV.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
  }, 300_000);
});

describe("⑥ temps", () => {
  it("le passage du moteur au volume : base / AUS / AN (chaînes sur les 13 Abläufe) — mesuré ; < 1 s ; chaque RPC < 1 s", async () => {
    const alle = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null")).map((x) => [x.id, 0, VOLL]);
    const tick = (an) => zeit(async () => {
      await q("begin");
      try {
        await tabelle(alle);
        if (an) await schalter({ [CLE]: "an" });
        await q("select public.netz_motor_ticken()");
      } finally { await q("rollback"); }
    });
    const basis = await zeit(async () => { await q("begin"); try { await db.exec(INV); await q("select public.netz_motor_ticken()"); } finally { await q("rollback"); } });
    const aus = await tick(false);
    const an = await tick(true);
    const kettenMs = await zeit(async () => { await q("begin"); try { await tabelle(alle); await q("select public.netz_eskalation_ketten()"); } finally { await q("rollback"); } }, 3);
    await schalter({ [CLE]: "an" });
    const rpc = {
      lesen: await zeit(() => als("chefin", "select public.netz_eskalation_lesen() r"), 3),
      anwenden: await zeit(async () => { await db.exec("begin"); try { await alsIn("chefin", "select public.netz_eskalation_anwenden($1::jsonb, 'Messung', 0, $2::jsonb) r", [J({ art: "eskalation", ablauf_id: "ablauf_02", nr: null, wert: VOLL }), J(ERG)]); } finally { await db.exec("rollback"); } }, 3),
    };
    await ohne(CLE);
    notiere(`[eskalation] passage au volume (ms, meilleur de 2) : base ${basis} · AUS ${aus} · AN ${an} ; netz_eskalation_ketten (13 Abläufe) ${kettenMs} ; RPC ${J(rpc)}`);
    expect(an).toBeLessThan(1000);
    expect(aus).toBeLessThan(basis + 1000);
    for (const [k, ms] of Object.entries(rpc)) expect(ms, k).toBeLessThan(1000);
  }, 1_800_000);
});
