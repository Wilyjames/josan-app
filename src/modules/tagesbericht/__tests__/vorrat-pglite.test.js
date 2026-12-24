// ============================================================
//  TAGESBERICHT · C1-a — LA RÉSERVE DE LA KW (20261125210000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  le module joué APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part). Données INVENTÉES.
//  Le jour de Berlin est FIXÉ par le banc (tagesbericht_heute() relit `tb.heute`) : mercredi 25.11.2026, KW 48.
//  D1 (20261125200000) est intégrée (TB.2, intégration D puis C) : le banc joue le fichier de supabase/migrations
//  (md5 épinglé, le même que la fixture d'avant), tenu hors du monde, puis joué après le module et avant C. Aucun stub.
//   ⓪ refuse sans D1 (garde), refuse une D1 à l'ancienne signature (uuid, date) ; rien posé ; puis D1, puis C (rejouable)
//   ① clé tagesbericht:vorrat AUS (absente, « aus », autre valeur) = Stufe A au bit près : l'op « signal » → 22023
//     « Signale kommen erst mit Stufe C » (même message), tagesbericht_vorrat_lesen → 42501, rien écrit ;
//     module AUS → 42501
//   ② refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501 ; un compte bureau → l'op « signal » 42501
//   ③ op « signal » (clé AN) : posée, upsert (réaffectée), aktiv false, tout ou rien ; un cas par refus 22023
//   ④ GARDE PAIE : un cas nommé par code exclu, un par fragment ; les 31 autres règles réelles passent
//   ⑤ tagesbericht_vorrat_lesen : soi seul, KW en cours, (fonction, jour) gardé quand traeger_am(f, d).traeger = soi
//     (R6, r3 : art vertretung seulement avec la clé tagesbericht:vertretung AN — un cas par état de la clé)
//     et in_kraft (week-end : le titulaire ; jour d'absence du titulaire : le remplaçant) ; lignes de la GF, puis la
//     table validée (tâche par titre exact) ; ligne éteinte = la table ne s'applique pas ; fonction non portée /
//     archivée / code de paie posé en base : jamais ; tâche archivée → thema_id null ; aucune donnée d'autrui
//   ⑥ jumelles : constantes SQL = VORRAT_LOHN_REGELN / VORRAT_LOHN_WORTTEILE / VORRAT_STANDARD ; ist_lohn = istLohnRegel
//   ⑦ droits : EXECUTE, SECURITY DEFINER, search_path '' ; internes service_role seul ; table directe 42501 ;
//     role_permissions, event_log, app_state intacts ; texte de la migration (aucun DELETE/DROP, aucun droit,
//     aucune définition de tagesbericht_traeger_am, la paie seulement dans les deux listes)
//   ⑧ stamm_schreiben = le corps de D1 (20261125200000) mot pour mot, sauf la branche « signal »
//   ⑨ aller → retour (fonctions parties, refus d'hier, corps de D1, signaux gardés, traeger_am de D1 intacte)
//     → re-aller (les signaux se relisent)
//   ⑪ (wortlaut-532 ⑪, règle 20261021225500) : après D1 et C, aucune fonction de public ne contient 40001
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { createHash } from "node:crypto";
import { VORRAT_LOHN_REGELN, VORRAT_LOHN_WORTTEILE, VORRAT_STANDARD, istLohnRegel } from "../vorrat.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN } from "../../../lib/entscheidungen.js";

const MIG = "20261125210000_tagesbericht_vorrat.sql";
// G3 (20261125230000) lit les tables du lot 1 : hors du monde, jouée APRÈS C (l'ordre des numéros, comme à la pose)
const G3 = "20261125230000_tagesbericht_lernen.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125210000_tagesbericht_vorrat_inverse.sql");
// Lot Signale (bus n1ik) : 20261126250000 recrée tagesbericht_vorrat_standard() sur les fonctions réelles (38 lignes) ;
// le monde l'exclut (ordre de pose) et ⑥bis la joue ; std210 = le littéral de 210000 ②bis, lu dans le fichier.
const STD = "20261126250000_tagesbericht_vorrat_standard_reell.sql";
const STD_PFAD = path.join(process.cwd(), "supabase", "migrations", STD);
const STD_INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261126250000_tagesbericht_vorrat_standard_reell_inverse.sql");
const std210 = () => JSON.parse(/function public\.tagesbericht_vorrat_standard\(\)[\s\S]*?select '(\[[\s\S]*?\])'::jsonb/
  .exec(__anwenden(() => fs.readFileSync(MIG_PFAD, "utf8")).replace(/--[^\n]*/g, ""))[1]);
// le module, dans l'ordre de pose, joué après les droits de table de Supabase (comme en prod) ; puis D1, puis C
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const RPC = ["tagesbericht_vorrat_lesen()"];
const HELFER = ["tagesbericht_vorrat_an()", "tagesbericht_vorrat_lohn_regeln()", "tagesbericht_vorrat_lohn_wortteile()",
  "tagesbericht_vorrat_ist_lohn(text)", "tagesbericht_vorrat_standard()", "tagesbericht_signal_anwenden(jsonb,integer,uuid)"];
const OHNE_D1 = "D1 (20261125200000) doit être posée avant";

/** D1, intégrée : le fichier de supabase/migrations — md5 épinglé (celui de la fixture d'avant, cddb48b1ff). */
const D1 = "20261125200000_tagesbericht_vertretung.sql";
const D1_FIXTURE = path.join(process.cwd(), "supabase", "migrations", D1);
const D1_MD5 = "9cb200f70358";
const d1Spielen = () => db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(D1_FIXTURE, "utf8"))));

const uid = (i) => `00000000-0000-4000-8000-0000112521${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbv.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbv.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbv.test",  role: "disposition", drole: "lnb",        name: "Carl Conrad",  aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tbv.test",    role: "mitarbeiter", maId: "mia-m-tbv",   name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(5), email: "ina.inaktiv@tbv.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  gfx:  { sub: uid(6), email: "gerd.gestern@tbv.test", role: "disposition", drole: "chefin",     name: "Gerd Gestern", aktiv: false },
});
const T = { tank: uid(11), tankAlt: uid(12), ln: uid(13), arch: uid(14), alt: uid(15), lnPost: uid(16) };
const HEUTE = "2026-11-25";

let db, rechteVorher, zaehlerVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
/** Le message d'un refus (pour les cas nommés « en clair »). */
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return String(e.message || e); } };
const vorratLesen = (wer) => rpc(wer, "select public.tagesbericht_vorrat_lesen() r");
const stammSchreiben = (wer, ops) => rpc(wer, "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:vorrat'
    - 'tagesbericht:vertretung') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:vorrat": "an" };
/** R6 (r3) : la clé de D en plus — le remplacement ne se voit qu'avec elle. */
const AN_D = { ...AN, "tagesbericht:vertretung": "an" };
const signale = () => q("select typ, funktion_id, thema_id, aktiv from public.tagesbericht_signale order by typ");
const sig = (typ, funktion_id = "tank", thema_id = T.tank, extra = {}) => ({ art: "signal", typ, funktion_id, thema_id, ...extra });
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
// G3 (20261125230000, jouée après C au ⓪) sème SON droit nommé sonder.tagesbericht_lernen_entscheiden (k97p M3 8a7d200972) :
// C, elle, n'ajoute ni ne retire aucun droit — on compare donc à « avant + les deux lignes de G3 », rien d'autre.
const G3_SAAT = ["sonder.tagesbericht_lernen_entscheiden|administrator", "sonder.tagesbericht_lernen_entscheiden|geschaeftsfuehrung"];
const rechteErwartet = () => [...rechteVorher.map(schl), ...G3_SAAT].sort();
const zaehler = async () => ({
  // hors la trace d'audit du semis de G3 (trg_99_audit de role_permissions) : C n'écrit rien dans event_log
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config' and coalesce(payload->>'permission', payload->>'recht', '') <> 'sonder.tagesbericht_lernen_entscheiden'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const ALLE_REGELN = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel);
const prosrc = async (sigText) => (await eins(`select prosrc from pg_proc where oid = 'public.${sigText}'::regprocedure`)).prosrc;
/** Le corps (entre les $$) de la fonction `name` dans un fichier SQL. */
function koerperAus(datei, name) {
  const t = fs.readFileSync(datei, "utf8");
  const i = t.indexOf(`create or replace function public.${name}(`);
  const a = t.indexOf("$$", i) + 2;
  return t.slice(a, t.indexOf("$$", a));
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, D1, MIG, G3, "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql"] });   // B, E et A+3 : hors du monde   // G1 (260000, 340000) : hors du monde (intégration TB.2)   // F2 (280000) : hors du monde (intégration TB.2)   // E4 (300000) : hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben("gf", [
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "alt", name: "Altes Büro", position: 3 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege nachfassen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.tankAlt, funktion_id: "tank", titel: "Tankkarten", position: 2, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN der Woche einsammeln", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.lnPost, funktion_id: "ln", titel: "LN-Postfach abarbeiten", position: 2, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.arch, funktion_id: "tank", titel: "Archivierte Aufgabe", position: 3, gueltig_ab: "2026-01-01", archiviert: true },
    { art: "thema", id: T.alt, funktion_id: "alt", titel: "Ablage", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ]);
  // Bea absente jeudi (posé d'avance par elle) : ce jour-là seulement, Carl porte « tank »
  await schreiben("bea", "2026-11-26", { status: "urlaub" });
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · C1-a · Wochenvorrat", () => {
  it("⓪ refuse sans D1 : la garde lève « D1 … doit être posée avant », rien n'est posé", async () => {
    const vorher = await prosrc("tagesbericht_stamm_schreiben(jsonb)");
    expect((await eins("select to_regprocedure('public.tagesbericht_traeger_am(text,date)')::text p")).p).toBeNull();
    expect(await meldung(spielen(db, MIG))).toContain(OHNE_D1);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await prosrc("tagesbericht_stamm_schreiben(jsonb)"), "stamm_schreiben intacte").toBe(vorher);
  });

  it("⓪ refuse une D1 à l'ancienne signature supposée (uuid, date) : la garde lit (text, date), rien n'est posé", async () => {
    await db.exec(`create function public.tagesbericht_traeger_am(p_profil uuid, p_datum date) returns jsonb language sql as $$ select '[]'::jsonb $$;`);
    expect(await meldung(spielen(db, MIG))).toContain(OHNE_D1);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await db.exec("drop function public.tagesbericht_traeger_am(uuid, date);");   // banc seulement : on repart sans D1
  });

  it("⓪ la VRAIE D1 (supabase/migrations, md5 épinglé, tenue hors du monde) puis C : C se joue, et se rejoue", async () => {
    expect(createHash("md5").update(fs.readFileSync(D1_FIXTURE)).digest("hex").slice(0, 12)).toBe(D1_MD5);
    expect(migrationsListe(), "D1 est intégrée dans supabase/migrations").toContain(D1);
    await d1Spielen();
    expect((await eins("select to_regprocedure('public.tagesbericht_traeger_am(text,date)')::text p")).p).not.toBeNull();
    await spielen(db, MIG);
    await spielen(db, MIG);
    await spielen(db, G3);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("① clé tagesbericht:vorrat AUS (module « an ») : op « signal » → 22023 avec le message d'hier ; lesen → 42501 ; rien écrit", async () => {
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:vorrat": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:vorrat": "ja" }]) {
      await schalter(werte);
      const w = JSON.stringify(werte);
      expect(await code(stammSchreiben("gf", [sig("beleg_fehlt")])), w).toBe("22023");
      expect(await meldung(stammSchreiben("gf", [sig("beleg_fehlt")])), w).toContain("Änderung Nr. 1 ungültig — Signale kommen erst mit Stufe C");
      // même un code de paie : le refus d'hier, d'abord (la clé AUS ne dit rien de plus)
      expect(await meldung(stammSchreiben("gf", [sig("lohn_ist_abweichung")])), w).toContain("Signale kommen erst mit Stufe C");
      for (const wer of ["bea", "gf"]) expect(await code(vorratLesen(wer)), `${w} ${wer}`).toBe("42501");
    }
    expect(await signale()).toEqual([]);
  });

  it("① module AUS (clé vorrat « an ») : tout → 42501", async () => {
    for (const werte of [{ "tagesbericht:vorrat": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:vorrat": "an" }]) {
      await schalter(werte);
      expect(await code(vorratLesen("bea"))).toBe("42501");
      expect(await code(stammSchreiben("gf", [sig("beleg_fehlt")]))).toBe("42501");
    }
    expect(await signale()).toEqual([]);
  });

  it("② refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501 ; un compte bureau → op « signal » 42501 ; rien écrit", async () => {
    await schalter(AN);
    for (const wer of [null, "mia", "ina", "gfx"]) {
      expect(await code(vorratLesen(wer)), String(wer)).toBe("42501");
      expect(await code(stammSchreiben(wer, [sig("beleg_fehlt")])), String(wer)).toBe("42501");
    }
    expect(await code(stammSchreiben("bea", [sig("beleg_fehlt")])), "bureau").toBe("42501");
    expect(await signale()).toEqual([]);
  });

  it("③ op « signal » posée (clé AN) ; upsert sur typ (réaffectée) ; aktiv false ; sans thema", async () => {
    await schalter(AN);
    expect(await stammSchreiben("gf", [sig("beleg_fehlt"), sig("kraftstoff_offen", "tank", null), sig("ln_fehlt", "ln", T.ln)])).toEqual({ angewendet: 3 });
    expect(await signale()).toEqual([
      { typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank, aktiv: true },
      { typ: "kraftstoff_offen", funktion_id: "tank", thema_id: null, aktiv: true },
      { typ: "ln_fehlt", funktion_id: "ln", thema_id: T.ln, aktiv: true },
    ]);
    expect((await eins("select geaendert_von from public.tagesbericht_signale where typ = 'beleg_fehlt'")).geaendert_von).toBe(K.gf.sub);
    // réaffecter (un signal = une fonction : la clé primaire) puis revenir ; éteindre sans effacer
    await stammSchreiben("gf", [sig("kraftstoff_offen", "alt", T.alt)]);
    expect((await signale()).find((s) => s.typ === "kraftstoff_offen")).toEqual({ typ: "kraftstoff_offen", funktion_id: "alt", thema_id: T.alt, aktiv: true });
    await stammSchreiben("gf", [sig("kraftstoff_offen", "tank", T.tankAlt, { aktiv: false })]);
    expect((await signale()).find((s) => s.typ === "kraftstoff_offen")).toEqual({ typ: "kraftstoff_offen", funktion_id: "tank", thema_id: T.tankAlt, aktiv: false });
    expect(await signale()).toHaveLength(3);
  });

  it.each([
    ["typ absent", { art: "signal", funktion_id: "tank" }, "Kennung der Regel"],
    ["typ trop court", sig("x"), "Kennung der Regel"],
    ["typ en majuscules", sig("Beleg_fehlt"), "Kennung der Regel"],
    ["typ avec tiret", sig("beleg-fehlt"), "Kennung der Regel"],
    ["typ de 61 caractères", sig("a".repeat(61)), "Kennung der Regel"],
    ["fonction inconnue", sig("beleg_fehlt", "gibtsnicht", null), "Funktion unbekannt oder archiviert"],
    ["tâche d'une autre fonction", sig("beleg_fehlt", "tank", T.ln), "gehört nicht zu dieser Funktion"],
    ["tâche archivée", sig("beleg_fehlt", "tank", T.arch), "gehört nicht zu dieser Funktion"],
    ["tâche inconnue", sig("beleg_fehlt", "tank", uid(99)), "gehört nicht zu dieser Funktion"],
    ["thema_id mal formé", sig("beleg_fehlt", "tank", "pas-un-uuid"), "Kennung, Datum, Zahl oder Ja/Nein"],
    ["aktiv mal formé", sig("beleg_fehlt", "tank", T.tank, { aktiv: "vielleicht" }), "Kennung, Datum, Zahl oder Ja/Nein"],
  ])("③ refus · %s → 22023, rien écrit", async (_n, op, text) => {
    await schalter(AN);
    const vorher = await signale();
    expect(await code(stammSchreiben("gf", [op]))).toBe("22023");
    expect(await meldung(stammSchreiben("gf", [op]))).toContain(text);
    expect(await signale()).toEqual(vorher);
  });

  it("③ refus · fonction archivée → 22023 ; tout ou rien : un signal valide + un refusé dans le même lot = rien", async () => {
    await schalter(AN);
    await stammSchreiben("gf", [{ art: "funktion", id: "alt", name: "Altes Büro", position: 3, archiviert: true }]);
    const vorher = await signale();
    expect(await meldung(stammSchreiben("gf", [sig("dokument_auffaelligkeit", "alt", null)]))).toContain("Funktion unbekannt oder archiviert");
    expect(await code(stammSchreiben("gf", [sig("einweisung_fehlt"), sig("lohn_ist_abweichung")]))).toBe("22023");
    expect(await meldung(stammSchreiben("gf", [sig("einweisung_fehlt"), sig("lohn_ist_abweichung")]))).toContain("Änderung Nr. 2 ungültig — Signal der Lohnabrechnung");
    expect(await signale(), "tout ou rien").toEqual(vorher);
    await stammSchreiben("gf", [{ art: "funktion", id: "alt", name: "Altes Büro", position: 3 }]);
  });

  it.each(VORRAT_LOHN_REGELN.map((c) => [c]))("④ GARDE PAIE · code réel exclu : %s → 22023 en clair, rien écrit", async (c) => {
    await schalter(AN);
    const vorher = await signale();
    expect(await code(stammSchreiben("gf", [sig(c)]))).toBe("22023");
    expect(await meldung(stammSchreiben("gf", [sig(c)]))).toContain("Signal der Lohnabrechnung (Lohn, Urlaub, Abwesenheit, AU, Vorschuss, Zeiterfassung): nie im Wochenvorrat");
    expect(await signale()).toEqual(vorher);
  });

  it.each([
    ["lohn", "lohn_vorlaeufig_offen"], ["urlaub", "urlaub_uebertrag_verfaellt"], ["abwesenheit", "neue_abwesenheit"],
    ["krank", "krankmeldung_fehlt"], ["arbeitsunfaehig", "arbeitsunfaehigkeit_offen"], ["_au_", "au_fehlt"],
    ["vorschuss", "vorschuss_offen"], ["zeitbefund", "zeitbefund_offen"], ["zeitmeldung", "zeitmeldung_fehlt"],
    ["stundenzettel", "stundenzettel_fehlt"],
    ["zeit_", "zeit_erfassung_offen"], ["zeiterfassung", "neue_zeiterfassung"], ["abzug", "fuhrpark_abzug_offen"],
  ])("④ GARDE PAIE · fragment %s : un code à venir (%s) → 22023, rien écrit", async (_w, c) => {
    await schalter(AN);
    const vorher = await signale();
    expect(await meldung(stammSchreiben("gf", [sig(c)]))).toContain("Signal der Lohnabrechnung");
    expect(await signale()).toEqual(vorher);
  });

  it("④ les 31 autres règles réelles de entscheidungen.js passent la garde (aucune exclusion de trop)", async () => {
    await schalter(AN);
    const andere = ALLE_REGELN.filter((c) => !VORRAT_LOHN_REGELN.includes(c));
    expect(andere).toHaveLength(31);
    const vorher = await signale();
    // les 31 passent la garde : le lot ne tombe qu'à la 32e op (volontairement fausse) — tout ou rien, rien n'est écrit
    const m = await meldung(stammSchreiben("gf", [...andere.map((c) => sig(c, "tank", null, { aktiv: false })), sig("Falsch")]));
    expect(m).toContain("Änderung Nr. 32 ungültig — Signal: Kennung der Regel");
    expect(await signale()).toEqual(vorher);
  });

  // r3 (R2) : les 31 règles hors paie, une par une, au SERVEUR (tagesbericht_vorrat_ist_lohn) — aucune exclue à tort
  it.each([
  "schicht_problem",
  "ln_fehlt",
  "ln_abgelehnt",
  "schicht_unbestaetigt",
  "kraftstoff_offen",
  "beleg_fehlt",
  "ma_nicht_planbar",
  "aufgabe_ueberfaellig",
  "einweisung_fehlt",
  "kontrolle_offen",
  "material_nicht_bereit",
  "unterkunft_fehlt",
  "fahrt_nach_planaenderung",
  "bericht_kritisch",
  "aufgabe_blockiert",
  "ln_scan_ohne_zuordnung",
  "ln_freigabe_ohne_empfaenger",
  "ln_unterschrift_fehlt",
  "ln_ruecklauf_zu_pruefen",
  "ln_zuordnung_abweichung",
  "pflicht_vor_einsatz",
  "ln_korrektur_angefordert",
  "nachweis_laeuft_ab",
  "fahrzeug_tuev_laeuft_ab",
  "fuehrerschein_laeuft_ab",
  "material_rueckgabe_ueberfaellig",
  "nk_wirksamkeit_offen",
  "nk_frist_ueberschritten",
  "dokument_auffaelligkeit",
  "kette_schritt_wartet",
  "nk_bewertung_offen",
].map((c) => [c]))("④ règle hors paie %s : tagesbericht_vorrat_ist_lohn = false (ni « abzug » ni « zeit_ »)", async (c) => {
    expect((await eins("select public.tagesbericht_vorrat_ist_lohn($1) b", [c])).b).toBe(false);
  });

  it("⑤ lesen : soi seul, KW en cours ; Bea porte « tank » (D1 : sauf le jeudi où elle est absente ; le week-end, elle) ; ses signaux", async () => {
    await schalter(AN);
    const r = await vorratLesen("bea");
    expect(Object.keys(r).sort()).toEqual(["bis", "heute", "signale", "traeger", "von"]);
    expect(r).toMatchObject({ von: "2026-11-23", bis: "2026-11-29", heute: HEUTE });
    expect(r.traeger).toEqual(["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-27", "2026-11-28", "2026-11-29"]
      .map((datum) => ({ funktion_id: "tank", datum, art: "haupt", rang: null })));
    // kraftstoff_offen : la GF l'a ÉTEINT (③) → la table validée ne s'y applique pas ; beleg_fehlt : la ligne de la GF
    expect(r.signale).toEqual([{ typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank, standard: false }]);
  });

  it("⑤ lesen : Carl porte « ln » (titulaire) et « tank » le seul jeudi (remplaçant, D1, clé tagesbericht:vertretung AN) ; table validée pour ln (tâche par titre exact) ; jamais le statut de Bea", async () => {
    await schalter(AN_D);
    const r = await vorratLesen("carl");
    expect(r.traeger.filter((t) => t.funktion_id === "tank")).toEqual([{ funktion_id: "tank", datum: "2026-11-26", art: "vertretung", rang: null }]);
    expect(r.traeger.filter((t) => t.funktion_id === "ln").map((t) => t.art)).toEqual(Array(7).fill("haupt"));
    expect(r.signale).toEqual([
      { typ: "ln_abgelehnt", funktion_id: "ln", thema_id: null, standard: true },            // « Abgelehnte LN nachfassen » n'existe pas
      { typ: "ln_fehlt", funktion_id: "ln", thema_id: T.ln, standard: false },               // la ligne de la GF (③)
      { typ: "ln_freigabe_ohne_empfaenger", funktion_id: "ln", thema_id: T.lnPost, standard: true },
      { typ: "ln_korrektur_angefordert", funktion_id: "ln", thema_id: null, standard: true },
      { typ: "ln_ruecklauf_zu_pruefen", funktion_id: "ln", thema_id: T.lnPost, standard: true },
      { typ: "ln_scan_ohne_zuordnung", funktion_id: "ln", thema_id: T.lnPost, standard: true },
      { typ: "ln_unterschrift_fehlt", funktion_id: "ln", thema_id: T.lnPost, standard: true },
      { typ: "ln_zuordnung_abweichung", funktion_id: "ln", thema_id: T.lnPost, standard: true },
      { typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank, standard: false },
    ]);
    const json = JSON.stringify(r);
    expect(json).not.toMatch(/"(urlaub|krank|frei)"|status/);
    expect(json).not.toContain(K.bea.sub);
    expect(json).not.toContain(K.gf.sub);
  });

  it.each([
    ["absente", false, AN],
    ["« aus »", false, { ...AN, "tagesbericht:vertretung": "aus" }],
    ["« an »", true, AN_D],
  ])("⑤ R6 · clé tagesbericht:vertretung %s : remplacement visible = %s", async (_n, sichtbar, werte) => {
    await schalter(werte);
    const r = await vorratLesen("carl");
    // le titulaire (ln, 7 jours) dans les trois états ; le remplacement (tank, jeudi) seulement clé AN
    expect(r.traeger.filter((t) => t.funktion_id === "ln").map((t) => t.art)).toEqual(Array(7).fill("haupt"));
    expect(r.traeger.filter((t) => t.funktion_id === "tank")).toEqual(sichtbar ? [{ funktion_id: "tank", datum: "2026-11-26", art: "vertretung", rang: null }] : []);
    expect(r.traeger.every((t) => sichtbar || t.art === "haupt")).toBe(true);
    expect(r.signale.some((s) => s.funktion_id === "tank"), "les signaux suivent les fonctions portées").toBe(sichtbar);
    // Bea (titulaire de tank) : la même chose dans les trois états — son jeudi d'absence n'est jamais à elle
    const b = await vorratLesen("bea");
    expect(b.traeger.map((t) => t.datum)).toEqual(["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-27", "2026-11-28", "2026-11-29"]);
  });

  it("⑤ lesen : une ligne de la GF l'emporte sur la table validée (autre tâche, ou éteinte)", async () => {
    await schalter(AN);
    await stammSchreiben("gf", [sig("ln_unterschrift_fehlt", "ln", T.ln), sig("ln_abgelehnt", "ln", null, { aktiv: false })]);
    const r = await vorratLesen("carl");
    expect(r.signale.find((s) => s.typ === "ln_unterschrift_fehlt")).toEqual({ typ: "ln_unterschrift_fehlt", funktion_id: "ln", thema_id: T.ln, standard: false });
    expect(r.signale.some((s) => s.typ === "ln_abgelehnt"), "éteinte par la GF").toBe(false);
  });

  it("⑤ lesen : la GF (sans fonction) reçoit une réserve vide, jamais celle des autres", async () => {
    await schalter(AN);
    expect(await vorratLesen("gf")).toMatchObject({ traeger: [], signale: [] });
  });

  it("⑤ lesen : tâche archivée → thema_id null ; fonction archivée → rien ; code de paie posé EN BASE → jamais rendu", async () => {
    await schalter(AN);
    // un code de paie mis en base sans la RPC (l'état d'avant une garde) : la lecture filtre aussi
    await q("insert into public.tagesbericht_signale (typ, funktion_id, thema_id, aktiv) values ('abwesenheit_offen', 'tank', $1, true)", [T.tank]);
    await stammSchreiben("gf", [{ art: "thema", id: T.tankAlt, funktion_id: "tank", titel: "Tankkarten", position: 2, gueltig_ab: "2026-01-01", archiviert: true },
      sig("kraftstoff_offen", "tank", null)]);
    await q("update public.tagesbericht_signale set thema_id = $1 where typ = 'kraftstoff_offen'", [T.tankAlt]);
    const r = await vorratLesen("bea");
    expect(r.signale).toEqual([{ typ: "beleg_fehlt", funktion_id: "tank", thema_id: T.tank, standard: false },
      { typ: "kraftstoff_offen", funktion_id: "tank", thema_id: null, standard: false }]);
    expect(JSON.stringify(r)).not.toContain("abwesenheit_offen");
    await stammSchreiben("gf", [{ art: "funktion", id: "tank", name: "Tank", position: 1, archiviert: true }]);
    // correctif de banc (bus yjr3, 27.11) : le serveur date l'archivage par now() (horloge réelle), le banc vit le HEUTE
    // figé (tb.heute) — l'archivage est remis au jour du banc, sinon le cas « archivée aujourd'hui » change à minuit Berlin.
    await q("update public.tagesbericht_funktionen set archiviert_am = $1::timestamptz where id = 'tank'", [`${HEUTE}T10:00:00+01:00`]);
    // D1 : une fonction archivée reste en vigueur jusqu'au jour (Berlin) de son archivage inclus — après, plus rien ;
    // ses signaux ne sortent plus (fonction archivée)
    const arch = await vorratLesen("bea");
    expect(arch.traeger.map((t) => t.datum), "fonction archivée aujourd'hui").toEqual(["2026-11-23", "2026-11-24", "2026-11-25"]);
    expect(arch.signale).toEqual([]);
    await stammSchreiben("gf", [{ art: "funktion", id: "tank", name: "Tank", position: 1 }]);
    await q("update public.tagesbericht_signale set aktiv = false where typ = 'abwesenheit_offen'");
  });

  it("⑥ jumelles : constantes SQL = vorrat.js ; tagesbericht_vorrat_ist_lohn = istLohnRegel sur toutes les règles réelles", async () => {
    expect((await eins("select public.tagesbericht_vorrat_lohn_regeln() r")).r).toEqual([...VORRAT_LOHN_REGELN]);
    expect((await eins("select public.tagesbericht_vorrat_lohn_wortteile() r")).r).toEqual([...VORRAT_LOHN_WORTTEILE]);
    for (const c of [...ALLE_REGELN, "au_fehlt", "aufgabe_x", "lohnx", "x_krank", "zeit_x", null]) {
      expect((await eins("select public.tagesbericht_vorrat_ist_lohn($1) b", [c])).b, String(c)).toBe(istLohnRegel(c));
    }
    // la table de 210000 (ce monde n'a pas 20261126250000) : jumelle exacte du littéral du fichier, codes réels,
    // aucune règle de paie. La table réelle (38 lignes, = VORRAT_STANDARD) est jugée en ⑥bis.
    const std = (await eins("select public.tagesbericht_vorrat_standard() r")).r;
    expect(std).toEqual(std210());
    expect(std).toHaveLength(27);
    for (const x of std) {
      expect(ALLE_REGELN, x.typ).toContain(x.typ);
      expect((await eins("select public.tagesbericht_vorrat_ist_lohn($1) b", [x.typ])).b, x.typ).toBe(false);
    }
    expect(new Set(std.map((x) => x.typ)).size, "un typ, une fonction").toBe(27);
  });

  it("⑥bis 20261126250000 : serveur = VORRAT_STANDARD sur les 38 lignes ; garde P0001 ; même forme et mêmes droits ; rejouable ; inverse = 210000", async () => {
    const lesen = async () => (await eins("select public.tagesbericht_vorrat_standard() r")).r;
    const form = () => eins(`select has_function_privilege('anon', 'public.tagesbericht_vorrat_standard()', 'execute') anon,
      has_function_privilege('authenticated', 'public.tagesbericht_vorrat_standard()', 'execute') auth,
      has_function_privilege('service_role', 'public.tagesbericht_vorrat_standard()', 'execute') srv,
      p.prosecdef def, p.proconfig cfg, p.provolatile vol, l.lanname lang
      from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = 'public.tagesbericht_vorrat_standard()'::regprocedure`);
    const vorher = await form();
    // ⓪ garde : sans la fonction d'origine, P0001 et rien posé (dans une transaction annulée)
    await db.exec("begin; alter function public.tagesbericht_vorrat_standard() rename to tagesbericht_vorrat_standard_banc;");
    expect(await meldung(db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(STD_PFAD, "utf8")))))).toContain("doit être posée avant 20261126250000");
    await db.exec("rollback;");
    expect(await lesen()).toEqual(std210());
    // ① posée, puis rejouée : la jumelle exacte du client, 38 lignes, aucune règle de paie
    for (let k = 0; k < 2; k++) {
      await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(STD_PFAD, "utf8"))));
      const std = await lesen();
      expect(std).toEqual(VORRAT_STANDARD.map((x) => ({ ...x })));
      expect(std).toHaveLength(38);
      expect(new Set(std.map((x) => x.typ)).size, "un typ, une fonction").toBe(38);
      for (const x of std) expect((await eins("select public.tagesbericht_vorrat_ist_lohn($1) b", [x.typ])).b, x.typ).toBe(false);
    }
    // même forme et mêmes droits qu'en 210000 : sql, immutable, search_path '', service_role seul
    expect(await form()).toEqual(vorher);
    expect(vorher).toEqual({ anon: false, auth: false, srv: true, def: false, cfg: ['search_path=""'], vol: "i", lang: "sql" });
    // seule la constante change : le reste du corps est celui de 210000
    const ohneKonst = (k) => k.replace(/'\[[\s\S]*?\]'/, "'[]'");
    expect(ohneKonst(koerperAus(STD_PFAD, "tagesbericht_vorrat_standard"))).toBe(ohneKonst(koerperAus(MIG_PFAD, "tagesbericht_vorrat_standard")));
    // inverse : la constante de 210000, à l'octet ; rejouable ; on repose 250000 ensuite (ordre de pose)
    expect(koerperAus(STD_INVERSE, "tagesbericht_vorrat_standard")).toBe(koerperAus(MIG_PFAD, "tagesbericht_vorrat_standard"));
    for (let k = 0; k < 2; k++) {
      await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(STD_INVERSE, "utf8"))));
      expect(await lesen()).toEqual(std210());
      expect(await form()).toEqual(vorher);
    }
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(STD_PFAD, "utf8"))));
    expect(await lesen()).toHaveLength(38);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(STD_INVERSE, "utf8"))));
  });

  it("⑦ droits : RPC (authenticated, SECURITY DEFINER, search_path '') ; internes service_role seul ; table directe 42501", async () => {
    await schalter(AN);
    for (const f of [...RPC, "tagesbericht_stamm_schreiben(jsonb)"]) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: true, def: true, cfg: ['search_path=""'] });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f).toEqual({ anon: false, auth: false, srv: true, cfg: ['search_path=""'] });
      for (const wer of ["bea", "gf"]) {
        const aufruf = f.startsWith("tagesbericht_signal_anwenden") ? `select public.tagesbericht_signal_anwenden('{}'::jsonb, 1, null)`
          : f.startsWith("tagesbericht_vorrat_ist_lohn") ? "select public.tagesbericht_vorrat_ist_lohn('x')" : `select public.${f}`;
        expect(await code(als(wer, () => q(aufruf))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const wer of ["bea", "gf", null]) {
      expect(await code(als(wer, () => q("select * from public.tagesbericht_signale"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_signale set aktiv = true"))), String(wer)).toBe("42501");
    }
    expect(await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'tagesbericht_signale'`)).toEqual({ rls: true, pol: 0 });
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré (hors le droit semé par G3)").toEqual(rechteErwartet());
    expect(await zaehler(), "rien dans event_log ni app_state").toEqual(zaehlerVorher);
  });

  it("⑦ texte de la migration : aucun DELETE/DROP, aucun droit, pas de tagesbericht_traeger_am définie ; la paie seulement dans les deux listes", async () => {
    const nu = fs.readFileSync(MIG_PFAD, "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/function\s+public\.tagesbericht_traeger_am/i);
    expect(nu).toMatch(/to_regprocedure\('public\.tagesbericht_traeger_am\(text,date\)'\)/);
    expect(nu, "aucun 40001 dans un corps de fonction").not.toMatch(/40001/);
    expect(nu.indexOf("to_regprocedure"), "la garde vient en tête").toBeLessThan(nu.indexOf("create or replace function"));
    const ohneListen = nu.replace(/select array\[[^\]]*\]::text\[\]/g, "").replace(/'[^']*'/g, "''")
      .replace(/tagesbericht_vorrat_(lohn_regeln|lohn_wortteile|ist_lohn)\b/g, "");   // les noms des trois fonctions de la garde
    expect(ohneListen).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|vorschuss|krank/i);
    expect(nu).not.toMatch(/from\s+public\.(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|antraege)/i);
  });

  it("⑧ stamm_schreiben = le corps de D1 (20261125200000) mot pour mot, sauf la branche « signal » ; la base l'a ainsi", async () => {
    const garde = koerperAus(D1_FIXTURE, "tagesbericht_stamm_schreiben");
    const unsere = koerperAus(MIG_PFAD, "tagesbericht_stamm_schreiben");
    const a = garde.split("\n"), b = unsere.split("\n");
    expect(b.length).toBe(a.length);
    const anders = a.map((z, i) => (z === b[i] ? null : i)).filter((i) => i !== null);
    expect(anders.map((i) => b[i].trim())).toEqual([
      "-- Stufe C (20261125210000) : clé tagesbericht:vorrat AUS = le refus d'hier (même message) ; AN = garde paie,",
      "-- fonction et tâche contrôlées, upsert sur typ. Toute la règle vit dans tagesbericht_signal_anwenden.",
      "perform public.tagesbericht_signal_anwenden(o, n + 1, ich);",
    ]);
    expect(b[anders[0] - 1].trim()).toBe("when 'signal' then");
    expect(await prosrc("tagesbericht_stamm_schreiben(jsonb)")).toBe(unsere);
  });

  it("⑨ aller → retour (refus d'hier, corps de D1, signaux gardés, traeger_am de D1 intacte) → re-aller", async () => {
    await schalter(AN);
    const zeilen = await signale();
    const lesenVorher = await vorratLesen("bea");
    const d1 = await prosrc("tagesbericht_traeger_am(text,date)");
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(vorratLesen("bea"))).toBe("42883");
    expect(await meldung(stammSchreiben("gf", [sig("beleg_fehlt")]))).toContain("Signale kommen erst mit Stufe C");
    expect(await prosrc("tagesbericht_stamm_schreiben(jsonb)")).toBe(koerperAus(D1_FIXTURE, "tagesbericht_stamm_schreiben"));
    expect(await signale(), "les lignes restent").toEqual(zeilen);
    expect(await prosrc("tagesbericht_traeger_am(text,date)"), "D1 n'est pas touchée").toBe(d1);
    expect(await code(rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-25') r")), "la base marche").toBe("ok");
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));   // l'inverse se rejoue
    await spielen(db, MIG);
    expect(await vorratLesen("bea")).toEqual(lesenVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteErwartet());
  });

  it("⑪ (wortlaut-532 ⑪, règle 20261021225500) : après D1 et C, aucune fonction de public ne contient 40001 ; les 7 de C non plus", async () => {
    const reste = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosrc ~ '40001'");
    expect(reste.map((r) => r.proname)).toEqual([]);
    for (const f of [...RPC, ...HELFER, "tagesbericht_stamm_schreiben(jsonb)"]) expect(await prosrc(f), f).not.toMatch(/40001/);
  });
});
