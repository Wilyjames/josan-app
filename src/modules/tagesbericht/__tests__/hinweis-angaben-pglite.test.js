// ============================================================
//  TAGESBERICHT · A+2b — LES ANGABEN DU DATENSCHUTZHINWEIS (20261125330000) sous un vrai Postgres (PGlite, toutes
//  les migrations ; la nôtre jouée APRÈS les droits de table de Supabase, comme en prod). Données INVENTÉES.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : 25.11.2026.
//   ⓪ sans la migration : aucune RPC (42883), Fassung = 1 ; puis la migration
//   ① refus · anon → 42501 (lire, écrire) ; Mitarbeiter, inactif → 42501
//   ② refus · tagesbericht:modul absent / « aus » → 42501 (lire, écrire), rien écrit
//   ③ clé tagesbericht:datenschutz AUS (absente) : lire (bureau, leitung) et écrire (leitung) MARCHENT
//   ④ refus · écrire : compte bureau, Teamleiter → 42501, rien écrit
//   ⑤ refus · saisie : forme, champ inconnu, type, longueur, saut de ligne, date → 22023 ; "" = null ; trim
//   ②bis deux premiers enregistrements simultanés (aucune ligne) : le second → PT409 (ON CONFLICT … WHERE version)
//   ⑥ refus · version périmée → PT409 (jamais 40001), rien écrit
//   ⑦ rejeu identique → la ligne telle quelle (même version), même avec une version périmée
//   ⑧ fassung : ne bouge pas tant que le texte n'est pas complet ; + 1 à chaque changement d'un texte complet ;
//     tagesbericht_hinweis_lesen / _bestaetigen suivent (« Verstanden » de l'ancienne Fassung → 22023)
//     r3 (k97p A1) : l'appel d'avant A+2b (bestaetigen(p_fassung), un paramètre) ne confirme RIEN → 42501 sinon
//     toujours 22023 « Veraltete Fassung – bitte die Seite neu laden. », rien écrit
//   ⑧bis r2 (verdict k97p) · la Fassung effective = le COUPLE (fassung en base, version du texte du code) : une hausse
//     de l'un OU de l'autre rend la carte due ; « Verstanden » reçoit et stocke le couple ; texte incomplet → 22023 ;
//     330000 pose la version 1 ; la DERNIÈRE migration qui définit tagesbericht_hinweis_textfassung() pose
//     HINWEIS_TEXT_FASSUNG de konstanten.js
//   ⑧ter Textfassung 2 (20261125400000) jouée sur 330000 : garde (P0001 sans 330000), la fonction = 2,
//     même forme et mêmes droits ; la carte revient, (fassung, 1) → 22023, (fassung, 2) confirme ; inverse → 1 ; rejouable
//   ⑧quater Textfassung 3 (20261126210000) jouée sur 400000 : garde (P0001 sous la version 1), la fonction =
//     HINWEIS_TEXT_FASSUNG = 3, la forme de 400000 à l'octet hors `select`, mêmes droits ; la carte revient chez qui a
//     confirmé (fassung, 2), (fassung, 2) → 22023, (fassung, 3) confirme ; inverse = 400000 ① à l'octet → 2 ; rejouable
//   ⑧quinquies Textfassung 4 (20261126240000) jouée sur 210000 : garde (P0001 sous la version 3), la fonction =
//     HINWEIS_TEXT_FASSUNG = 4, la forme de 210000 hors `select`, mêmes droits ; la carte revient chez qui a confirmé
//     (fassung, 3), (fassung, 3) → 22023, (fassung, 4) confirme ; inverse = 210000 ① à l'octet → 3 ; rejouable
//   ⑧sexies Textfassung 5 (20261128301000) jouée sur 240000 : garde (P0001 sous la version 4), la fonction =
//     HINWEIS_TEXT_FASSUNG = 5, la forme de 240000 hors `select`, mêmes droits ; la carte revient chez qui a confirmé
//     (fassung, 4), (fassung, 4) → 22023, (fassung, 5) confirme ; inverse = 240000 ① à l'octet → 4 ; rejouable
//   ⑨ korrekturen : l'ancienne valeur gardée, un rôle, jamais un uuid ; lire ne les rend pas
//   ⑩ event_log / app_state intacts ; table RLS, 0 policy, aucun droit client, classe betrieb ; EXECUTE ;
//     role_permissions intact ; texte de la migration (aucun DELETE, aucun 40001, aucun lien paie)
//   ⑪ aller → retour (hinweis_fassung, hinweis_lesen, hinweis_bestaetigen(int) = le corps de 20261125100000 mot pour
//     mot, fonctions parties, table, colonne et valeurs gardées) → l'inverse se rejoue → re-aller (la Fassung se relit de la table)
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import * as KONST from "../konstanten.js";
import { ANGABEN_FELDER } from "../hinweisAngaben.js";

const MIG = "20261125330000_tagesbericht_hinweis_angaben.sql";
const MIG_TEXT = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125330000_tagesbericht_hinweis_angaben_inverse.sql");
// Textfassung 2 : jouée au ⑧ter seulement (le monde ne la porte pas : sa garde exige 330000)
const MIG_TEXT2 = "20261125400000_tagesbericht_hinweis_textfassung_2.sql";
const INVERSE_TEXT2 = path.join(process.cwd(), "supabase", "rollback", "20261125400000_tagesbericht_hinweis_textfassung_2_inverse.sql");
// Textfassung 3 (Art. 13 v3, M9) : jouée au ⑧quater seulement (sa garde exige la Textfassung 2)
const MIG_TEXT3 = "20261126210000_tagesbericht_hinweis_textfassung3.sql";
const INVERSE_TEXT3 = path.join(process.cwd(), "supabase", "rollback", "20261126210000_tagesbericht_hinweis_textfassung3_inverse.sql");
// Textfassung 4 (Art. 13 v4, M9) : jouée au ⑧quinquies seulement (sa garde exige la Textfassung 3)
const MIG_TEXT4 = "20261126240000_tagesbericht_hinweis_textfassung4.sql";
const INVERSE_TEXT4 = path.join(process.cwd(), "supabase", "rollback", "20261126240000_tagesbericht_hinweis_textfassung4_inverse.sql");
// Textfassung 5 (Art. 13 v5, pièces jointes) : jouée au ⑧sexies seulement (sa garde exige la Textfassung 4)
const MIG_TEXT5 = "20261128301000_tagesbericht_hinweis_textfassung5.sql";
const INVERSE_TEXT5 = path.join(process.cwd(), "supabase", "rollback", "20261128301000_tagesbericht_hinweis_textfassung5_inverse.sql");
/** Le corps de tagesbericht_hinweis_textfassung() tel que le pose la DERNIÈRE migration qui le définit. Tolérant au
 *  formatage (verdict k97p, NIT4) : repéré par le NOM de la fonction, espaces, casse et retours à la ligne libres ;
 *  l'en-tête jusqu'à « as $$ » ne contient aucun « $ » (on ne déborde jamais sur une autre fonction). */
const TEXTFASSUNG_RE = /create\s+or\s+replace\s+function\s+public\.tagesbericht_hinweis_textfassung\s*\(\s*\)[^$]*?\bas\s+\$\$\s*select\s+(\d+)\s*;?\s*\$\$\s*;/gi;
const textFassungWerte = (sql) => [...sql.matchAll(TEXTFASSUNG_RE)].map((m) => Number(m[1]));
const textFassungDerLetztenMigration = () => {
  const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
  const letzte = migrationsListe().filter((f) => textFassungWerte(lies(f)).length > 0).at(-1);
  return { letzte, wert: textFassungWerte(lies(letzte)).at(-1) };
};
const DATENSCHUTZ_TEXT = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125100000_tagesbericht_datenschutz.sql"), "utf8");
const RPC = ["tagesbericht_hinweis_angaben_lesen()", "tagesbericht_hinweis_angaben_schreiben(jsonb,integer)",
  "tagesbericht_hinweis_bestaetigen(integer,integer)"];
const HELFER = ["tagesbericht_hinweis_angaben_json()", "tagesbericht_hinweis_textfassung()"];
// r2 : recréées par 20261125330000 ⑤ (posées par 20261125100000), rendues mot pour mot par l'inverse
const NEU_GEBAUT = ["tagesbericht_hinweis_lesen()", "tagesbericht_hinweis_bestaetigen(integer)"];
const TABELLE = "tagesbericht_hinweis_angaben";

const uid = (i) => `00000000-0000-4000-8000-0000112533${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbha.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbha.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tbha.test",    role: "mitarbeiter", maId: "mia-m-tbha",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(5), email: "ina.inaktiv@tbha.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  ada:  { sub: uid(6), email: "ada.admin@tbha.test",    role: "admin",       drole: "master",     name: "Ada Admin",    aktiv: true },
});
// le Teamleiter du monde commun (_welt.js : drole teamleiter, compte bureau actif)
const SUB = (wer) => (wer === "tom" ? KONTEN.tom.sub : K[wer].sub);
const HEUTE = "2026-11-25";
// des valeurs INVENTÉES (aucune société, aucune personne réelle)
const VOLL = Object.freeze({
  verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt",
  kontakt: "datenschutz@beispiel.invalid",
  auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026",
  rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026",
  freigabe: "Die Geschäftsführung",
  freigabe_am: "2026-11-24",
});
const LEER = Object.freeze(Object.fromEntries(Object.keys(VOLL).map((k) => [k, null])));

let db, rechteVorher, zaehlerVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: SUB(wer), role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const lesen = (wer) => rpc(wer, "select public.tagesbericht_hinweis_angaben_lesen() r");
const schreiben = (wer, felder, version) => rpc(wer, "select public.tagesbericht_hinweis_angaben_schreiben($1::jsonb, $2) r",
  [felder === undefined ? null : JSON.stringify(felder), version]);
const hinweisLesen = (wer) => rpc(wer, "select public.tagesbericht_hinweis_lesen() r");
const VERALTET_ALT = "Veraltete Fassung – bitte die Seite neu laden.";
const bestaetigen = (wer, f, t) => (t === undefined
  ? rpc(wer, "select public.tagesbericht_hinweis_bestaetigen($1::int) r", [f])
  : rpc(wer, "select public.tagesbericht_hinweis_bestaetigen($1::int, $2::int) r", [f, t]));
const textFassungSetzen = (n) => db.exec(`create or replace function public.tagesbericht_hinweis_textfassung() returns int
  language sql immutable security definer set search_path = '' as $$ select ${Number(n)} $$;`);
async function fehlerVon(p) { try { await p; return null; } catch (e) { return { code: e.code, message: e.message }; } }
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:datenschutz') || excluded.value`,
  [JSON.stringify(werte)]);
const MODUL = { "tagesbericht:modul": "an" };
const BEIDE = { ...MODUL, "tagesbericht:datenschutz": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const zeile = () => eins(`select to_jsonb(x) v from public.${TABELLE} x`).then((r) => (r ? r.v : null));
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  expect(migrationsListe()).toContain(MIG_TEXT2);
  expect(migrationsListe()).toContain(MIG_TEXT3);
  expect(migrationsListe()).toContain(MIG_TEXT4);
  expect(migrationsListe()).toContain(MIG_TEXT5);
  db = await weltAufbauen({ ohne: [MIG, MIG_TEXT2, MIG_TEXT3, MIG_TEXT4, MIG_TEXT5, "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql"] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · A+2b · Angaben des Datenschutzhinweises (serveur)", () => {
  it("⓪ sans la migration : aucune RPC (42883), Fassung = 1 ; puis la migration se joue", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect((await eins("select public.tagesbericht_hinweis_fassung() f")).f).toBe(1);
    await schalter(MODUL);
    expect(await code(lesen("gf"))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    expect(await zeile(), "aucune ligne posée par la migration").toBeNull();
    expect((await eins("select public.tagesbericht_hinweis_fassung() f")).f, "sans ligne : 1 = HINWEIS_FASSUNG (défaut)").toBe(KONST.HINWEIS_FASSUNG);
  });

  it("① refus · anon (lire, écrire) → 42501 ; Mitarbeiter et compte inactif → 42501 ; rien écrit", async () => {
    await schalter(MODUL);
    for (const wer of [null, "mia", "ina"]) {
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(schreiben(wer, { kontakt: "x@beispiel.invalid" }, 0)), String(wer)).toBe("42501");
    }
    expect(await zeile()).toBeNull();
  });

  it("② refus · tagesbericht:modul absent, « aus » ou autre (même datenschutz « an ») → 42501 pour lire et écrire, rien écrit", async () => {
    for (const werte of [{}, { "tagesbericht:modul": "aus" }, { "tagesbericht:modul": "ja" }, { "tagesbericht:datenschutz": "an" },
      { "tagesbericht:modul": "aus", "tagesbericht:datenschutz": "an" }]) {
      await schalter(werte);
      for (const wer of ["gf", "ada", "bea"]) {
        const w = JSON.stringify(werte) + " " + wer;
        expect(await code(lesen(wer)), w).toBe("42501");
        expect(await code(schreiben(wer, { kontakt: "x@beispiel.invalid" }, 0)), w).toBe("42501");
      }
    }
    expect(await zeile()).toBeNull();
  });

  it("②bis deux premiers enregistrements simultanés (aucune ligne à verrouiller) : le second → PT409, rien écrit", async () => {
    // la course simulée : entre la lecture (aucune ligne, rien à verrouiller) et l'insert, la RPC appelle
    // tagesbericht_heute() (la date de la signature) ; le banc lui fait poser la ligne d'un « autre appareil » à ce
    // moment-là — comme un premier enregistrement validé entre les deux
    await schalter(MODUL);
    expect(await zeile()).toBeNull();
    await db.exec(`create or replace function public.tagesbericht_heute() returns date language plpgsql volatile set search_path = ''
      as $f$ begin
        if current_setting('tb.anderes_geraet', true) = '1' then
          perform set_config('tb.anderes_geraet', '', false);
          insert into public.${TABELLE} (id, kontakt, version, fassung) values (1, 'anderes-geraet@beispiel.invalid', 1, 1);
        end if;
        return coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date;
      end $f$;`);
    try {
      await q("select set_config('tb.anderes_geraet', '1', false)");
      const f = await fehlerVon(schreiben("gf", { verantwortlich: VOLL.verantwortlich, freigabe_am: VOLL.freigabe_am }, 0));
      expect(f && f.code, "le second appareil, version 0 lue").toBe("PT409");
      expect(f.message).toBe("Ein anderes Gerät war schneller — bitte neu laden");
    } finally {
      await q("select set_config('tb.anderes_geraet', '', false)");
      await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
        as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
    }
    expect(await zeile(), "l'appel refusé n'a rien laissé (la ligne de l'autre appareil part avec lui)").toBeNull();
  });

  it("③ clé tagesbericht:datenschutz AUS : lire (bureau, GF, admin) et écrire (GF) MARCHENT — la GF remplit avant l'allumage", async () => {
    await schalter(MODUL);
    expect(await code(hinweisLesen("bea")), "le Hinweis lui-même reste éteint").toBe("42501");
    const leer = { felder: LEER, version: 0, fassung: 1, vollstaendig: false, geaendert_am: null };
    for (const wer of ["bea", "gf", "ada", "tom"]) expect(await lesen(wer), String(wer)).toEqual(leer);
    const r = await schreiben("gf", { verantwortlich: VOLL.verantwortlich }, 0);
    expect(r).toMatchObject({ felder: { ...LEER, verantwortlich: VOLL.verantwortlich }, version: 1, fassung: 1, vollstaendig: false });
    expect(typeof r.geaendert_am).toBe("string");
    expect(await lesen("bea"), "le bureau lit la même chose").toEqual(r);
  });

  it("④ refus · écrire : compte bureau, Teamleiter → 42501 (droit EXISTANT sonder.vollzugriff), rien écrit ; l'admin (leitung) écrit", async () => {
    await schalter(MODUL);
    expect(KONTEN.tom.drole, "le Teamleiter du monde").toBe("teamleiter");
    const vorher = await zeile();
    for (const wer of ["bea", "tom"]) {
      const f = await fehlerVon(schreiben(wer, { kontakt: VOLL.kontakt }, 1));
      expect(f && f.code, String(wer)).toBe("42501");
      expect(f.message).toMatch(/Geschäftsführung/);
    }
    expect(await zeile()).toEqual(vorher);
    const r = await schreiben("ada", { kontakt: VOLL.kontakt }, 1);
    expect(r).toMatchObject({ version: 2, fassung: 1, vollstaendig: false, felder: { kontakt: VOLL.kontakt } });
  });

  it("⑤ refus · saisie → 22023 avec un message allemand ; \"\" et blancs = null (jamais de chaîne vide) ; trim", async () => {
    await schalter(MODUL);
    const vorher = await zeile();
    const v = vorher.version;
    const faelle = [
      [null, /als Objekt/], [[], /als Objekt/], ["text", /als Objekt/],
      [{ firma: "x" }, /Unbekanntes Feld: firma/],
      [{ kontakt: 12 }, /Kontakt für Datenschutzfragen: Text erwartet/],
      [{ kontakt: { a: 1 } }, /Text erwartet/],
      [{ verantwortlich: "x".repeat(301) }, /höchstens 300 Zeichen/],
      [{ kontakt: "x".repeat(201) }, /höchstens 200 Zeichen/],
      [{ auftragsverarbeiter: "x".repeat(501) }, /höchstens 500 Zeichen/],
      [{ rechtsgrundlagen: "x".repeat(301) }, /höchstens 300 Zeichen/],
      [{ freigabe: "x".repeat(201) }, /höchstens 200 Zeichen/],
      [{ verantwortlich: "Zeile 1\nZeile 2" }, /nur eine Zeile/],
      [{ freigabe: "a\tb" }, /nur eine Zeile/],
      [{ freigabe_am: "24.11.2026" }, /Datum der Unterschrift ungültig/],
      [{ freigabe_am: "2026-02-30" }, /Datum der Unterschrift ungültig/],
      [{ freigabe_am: 20261124 }, /Datum der Unterschrift ungültig/],
      [{ freigabe_am: "2026-11-26" }, /spätestens heute/],
      [{ freigabe_am: "2025-12-31" }, /frühestens 01\.01\.2026/],
    ];
    for (const [felder, msg] of faelle) {
      const f = await fehlerVon(schreiben("gf", felder, v));
      expect(f && f.code, JSON.stringify(felder).slice(0, 60)).toBe("22023");
      expect(f.message, JSON.stringify(felder).slice(0, 60)).toMatch(msg);
    }
    expect(await zeile(), "rien écrit").toEqual(vorher);
    // la longueur maximale passe ; les blancs autour partent ; "" efface (null)
    const r = await schreiben("gf", { verantwortlich: `  ${"v".repeat(300)}  `, kontakt: "   " }, v);
    expect(r.felder.verantwortlich).toBe("v".repeat(300));
    expect(r.felder.kontakt).toBeNull();
    const roh = await zeile();
    expect(roh.kontakt).toBeNull();
    for (const f of ANGABEN_FELDER) expect(roh[f.key], f.key).not.toBe("");
    // les longueurs du client = celles du serveur
    for (const f of ANGABEN_FELDER.filter((x) => x.max)) {
      expect(MIG_TEXT, f.key).toMatch(new RegExp(`${f.key}\\) between 1 and ${f.max}`));
    }
    const r2 = await schreiben("gf", { verantwortlich: VOLL.verantwortlich, kontakt: VOLL.kontakt }, r.version);
    expect(r2.felder).toMatchObject({ verantwortlich: VOLL.verantwortlich, kontakt: VOLL.kontakt });
  });

  it("⑥ refus · version périmée → PT409 « Ein anderes Gerät war schneller — bitte neu laden » (jamais 40001), rien écrit", async () => {
    await schalter(MODUL);
    const vorher = await zeile();
    for (const v of [vorher.version - 1, vorher.version + 1, 0, null]) {
      const f = await fehlerVon(schreiben("gf", { rechtsgrundlagen: VOLL.rechtsgrundlagen }, v));
      expect(f && f.code, String(v)).toBe("PT409");
      expect(f.code).not.toBe("40001");
      expect(f.message).toBe("Ein anderes Gerät war schneller — bitte neu laden");
    }
    expect(await zeile()).toEqual(vorher);
  });

  it("⑦ rejeu identique → la ligne telle quelle (même version, rien écrit), même avec une version périmée ; {} aussi", async () => {
    await schalter(MODUL);
    const vorher = await zeile();
    const gelesen = await lesen("gf");
    const gleich = { verantwortlich: vorher.verantwortlich, kontakt: ` ${vorher.kontakt} ` };
    expect(await schreiben("gf", gleich, vorher.version)).toEqual(gelesen);
    expect(await schreiben("gf", gleich, vorher.version - 1), "un rejeu après coup (ancienne version)").toEqual(gelesen);
    expect(await schreiben("gf", {}, 0)).toEqual(gelesen);
    expect(await zeile(), "rien écrit (ni version, ni korrekturen, ni geaendert_am)").toEqual(vorher);
  });

  it("⑧ fassung : fixe tant que le texte n'est pas complet ; + 1 à chaque changement d'un texte complet ; le Hinweis suit", async () => {
    await schalter(MODUL);
    let a = await lesen("gf");
    expect(a.fassung).toBe(1);
    // compléter : la Fassung reste 1 (le texte n'était pas complet avant)
    a = await schreiben("gf", { auftragsverarbeiter: VOLL.auftragsverarbeiter, rechtsgrundlagen: VOLL.rechtsgrundlagen, freigabe: VOLL.freigabe }, a.version);
    expect(a).toMatchObject({ fassung: 1, vollstaendig: false });
    // r2 · garde « Angaben vollständig » : clé allumée trop tôt, le Hinweis le dit et « Verstanden » est refusé (22023)
    await schalter(BEIDE);
    expect(await hinweisLesen("bea")).toEqual({ aktuell: 1, text_aktuell: 1, fassung: null, text: null, am: null, vollstaendig: false });
    const e0 = await fehlerVon(bestaetigen("bea", 1, 1));
    expect(e0 && e0.code, "texte incomplet").toBe("22023");
    expect(e0.message).toBe("Der Datenschutzhinweis ist noch nicht vollständig");
    expect((await fehlerVon(bestaetigen("bea", 1)))?.message, "l'appel d'avant A+2b : toujours « Veraltete »").toBe(VERALTET_ALT);
    expect((await eins("select hinweis_fassung, hinweis_textfassung from public.tagesbericht_personen where profil_id = $1", [K.bea.sub])) || null,
      "rien écrit").toBeNull();
    await schalter(MODUL);
    a = await schreiben("gf", { freigabe_am: VOLL.freigabe_am }, a.version);
    expect(a).toMatchObject({ felder: VOLL, fassung: 1, vollstaendig: true });
    expect((await eins("select public.tagesbericht_hinweis_fassung() f")).f).toBe(1);
    // la clé allumée : chacun confirme la Fassung 1
    await schalter(BEIDE);
    expect(await hinweisLesen("bea")).toEqual({ aktuell: 1, text_aktuell: 1, fassung: null, text: null, am: null, vollstaendig: true });
    // r3 (k97p A1) : l'appel d'avant A+2b (un paramètre) ne confirme RIEN, même la Fassung courante — ce client montre
    // HINWEIS_TEXT avec ses trous, pas les Angaben ; rien écrit
    {
      const e = await fehlerVon(bestaetigen("bea", 1));
      expect(e && e.code, "l'appel d'avant A+2b, Fassung courante").toBe("22023");
      expect(e.message).toBe(VERALTET_ALT);
      expect((await eins("select hinweis_fassung from public.tagesbericht_personen where profil_id = $1", [K.bea.sub])) || null,
        "rien écrit").toBeNull();
    }
    expect(await bestaetigen("bea", 1, 1), "le couple courant confirme").toMatchObject({ fassung: 1, text: 1 });
    // un changement du texte complet : Fassung 2 ; l'ancienne confirmation ne suffit plus
    a = await schreiben("gf", { kontakt: "dsb@beispiel.invalid" }, a.version);
    expect(a).toMatchObject({ fassung: 2, vollstaendig: true });
    expect((await eins("select public.tagesbericht_hinweis_fassung() f")).f).toBe(2);
    const h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 2, text_aktuell: 1, fassung: 1, text: 1 });
    expect(await code(bestaetigen("bea", 1)), "« Verstanden » de l'ancienne Fassung").toBe("22023");
    expect(await code(bestaetigen("bea", 1, 1)), "« Verstanden » de l'ancienne Fassung (couple)").toBe("22023");
    expect(await code(bestaetigen("bea", 2)), "l'appel d'avant A+2b, Fassung courante 2").toBe("22023");
    expect((await bestaetigen("bea", 2, 1)).fassung).toBe(2);
    // le rejeu identique ne fait pas de Fassung neuve
    expect((await schreiben("gf", { kontakt: "dsb@beispiel.invalid" }, a.version - 1)).fassung).toBe(2);
    // vider un champ d'un texte complet : c'est un changement → Fassung 3, plus complet
    a = await schreiben("gf", { freigabe_am: "" }, a.version);
    expect(a).toMatchObject({ fassung: 3, vollstaendig: false });
    // le recompléter : le texte n'était pas complet → Fassung inchangée (3)
    a = await schreiben("gf", { freigabe_am: "2026-11-25" }, a.version);
    expect(a).toMatchObject({ fassung: 3, vollstaendig: true });
    expect((await hinweisLesen("bea")).aktuell).toBe(3);
    // marche aussi clé datenschutz éteinte (lire et écrire) ; le Hinweis, lui, se tait
    await schalter(MODUL);
    expect((await lesen("bea")).fassung).toBe(3);
    expect(await code(hinweisLesen("bea"))).toBe("42501");
    expect(await code(bestaetigen("bea", 3)), "l'appel d'avant A+2b, clé datenschutz éteinte : 42501 d'abord").toBe("42501");
  });

  it("⑧bis r2 · Fassung effective = (fassung en base, version du texte) : l'une OU l'autre monte → la carte revient ; « Verstanden » stocke le couple", async () => {
    // la version du texte du serveur = celle du code (konstanten.js) : la DERNIÈRE migration qui définit la fonction
    // la pose telle quelle (Textfassung 2 : 20261125400000, ⑧ter ; Textfassung 3 : 20261126210000, ⑧quater ; Textfassung 4 : 20261126240000, ⑧quinquies ; Textfassung 5 : 20261128301000, ⑧sexies) ; 330000,
    // jouée seule ici, pose la version 1
    expect(KONST.HINWEIS_TEXT_FASSUNG, "HINWEIS_TEXT_FASSUNG exportée").toEqual(expect.any(Number));
    expect(textFassungDerLetztenMigration(), "la dernière migration de la fonction = la constante du code")
      .toEqual({ letzte: MIG_TEXT5, wert: KONST.HINWEIS_TEXT_FASSUNG });
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t, "330000 seule : version 1").toBe(1);
    expect(textFassungWerte(MIG_TEXT), "330000 pose la version 1").toEqual([1]);
    // NIT4 : le repérage ne dépend pas du formatage
    expect(textFassungWerte("CREATE OR REPLACE FUNCTION public.tagesbericht_hinweis_textfassung( )\n  RETURNS int LANGUAGE sql IMMUTABLE\n  AS $$\n    select 7\n  $$;")).toEqual([7]);
    await schalter(BEIDE);
    const due = (h) => h.fassung == null || h.text == null || h.fassung < h.aktuell || h.text < h.text_aktuell;
    const person = () => eins("select std_von, std_bis, farbe, geaendert_am, geaendert_von, hinweis_fassung f, hinweis_textfassung t, hinweis_am am from public.tagesbericht_personen where profil_id = $1", [K.bea.sub]);
    // fassung 3 en base (⑧), bea a confirmé (2, 1) : la carte est due
    let h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 3, text_aktuell: 1, fassung: 2, text: 1, vollstaendig: true });
    expect(due(h)).toBe(true);
    h = await bestaetigen("bea", 3, 1);
    expect(h).toMatchObject({ aktuell: 3, text_aktuell: 1, fassung: 3, text: 1 });
    expect(due(h)).toBe(false);
    const p1 = await person();
    expect(p1).toMatchObject({ f: 3, t: 1 });
    // rejeu du même couple : la PREMIÈRE date reste, rien d'autre ne bouge
    expect((await bestaetigen("bea", 3, 1)).am).toBe(h.am);
    expect(await person()).toEqual(p1);
    // un lot à venir change le texte (ex. mention G2, décision n° 6) : la version du texte monte, la fassung en base non
    await textFassungSetzen(2);
    try {
      h = await hinweisLesen("bea");
      expect(h).toMatchObject({ aktuell: 3, text_aktuell: 2, fassung: 3, text: 1 });
      expect(due(h), "la version du texte seule monte : la carte revient").toBe(true);
      for (const [f, t, w] of [[3, 1, "l'ancien texte"], [3, 3, "un texte inconnu"], [2, 2, "l'ancienne fassung"], [null, 2, "null"], [3, null, "null"]]) {
        const e = await fehlerVon(bestaetigen("bea", f, t));
        expect(e && e.code, w).toBe("22023");
        expect(e.message, w).toBe("Veraltete Fassung des Datenschutzhinweises — bitte neu laden");
      }
      expect((await fehlerVon(bestaetigen("bea", 3)))?.message, "l'appel d'avant A+2b").toBe(VERALTET_ALT);
      expect(await person(), "rien écrit").toEqual(p1);
      h = await bestaetigen("bea", 3, 2);
      expect(h).toMatchObject({ aktuell: 3, text_aktuell: 2, fassung: 3, text: 2 });
      expect(due(h)).toBe(false);
      const p2 = await person();
      expect(p2).toMatchObject({ f: 3, t: 2 });
      expect(new Date(p2.am).getTime(), "un couple neuf : une date neuve").toBeGreaterThanOrEqual(new Date(p1.am).getTime());
      expect({ ...p2, f: 0, t: 0, am: 0 }, "std_*, farbe, geaendert_* intouchés").toEqual({ ...p1, f: 0, t: 0, am: 0 });
      // la fassung en base monte seule (la GF change un texte complet) : la carte revient aussi
      const a = await lesen("gf");
      const n = await schreiben("gf", { kontakt: "dsb2@beispiel.invalid" }, a.version);
      expect(n.fassung).toBe(4);
      h = await hinweisLesen("bea");
      expect(h).toMatchObject({ aktuell: 4, text_aktuell: 2, fassung: 3, text: 2 });
      expect(due(h), "la fassung seule monte : la carte revient").toBe(true);
      expect((await bestaetigen("bea", 4, 2))).toMatchObject({ fassung: 4, text: 2 });
    } finally {
      await textFassungSetzen(1);   // la valeur que pose 330000 (jouée seule ici ; la Textfassung 2 : ⑧ter)
    }
    // une confirmation d'avant r2 (couple incomplet : text null) ne vaut plus : la carte revient
    await q("update public.tagesbericht_personen set hinweis_textfassung = null where profil_id = $1", [K.bea.sub]);
    h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 1, fassung: 4, text: null });
    expect(due(h)).toBe(true);
    expect(await bestaetigen("bea", 4, 1)).toMatchObject({ fassung: 4, text: 1 });
  });

  it("⑧ter Textfassung 2 (20261125400000) : garde, fonction = 2, mêmes droits ; la carte revient ; inverse → 1 ; rejouable", async () => {
    const TEXTFASSUNG_2 = 2;   // Art. 13 v3 (M9) : la constante du code est passée à 3 (⑧quater) ; 400000 pose 2
    // ⓪ la garde : sans tagesbericht_hinweis_textfassung() (330000 absente) → P0001, rien posé
    await db.exec("begin");
    try {
      await db.exec("drop function public.tagesbericht_hinweis_textfassung()");
      const e = await fehlerVon(db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG_TEXT2), "utf8")))));
      expect(e && e.code, "garde 330000").toBe("P0001");
    } finally {
      await db.exec("rollback");
    }
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t, "rien posé").toBe(1);
    const fassungTeile = async () => eins("select p.prosrc, p.prosecdef, p.proconfig, p.provolatile, l.lanname from pg_proc p "
      + "join pg_language l on l.oid = p.prolang where p.oid = 'public.tagesbericht_hinweis_textfassung()'::regprocedure");
    const vorher = await fassungTeile();
    await schalter(BEIDE);
    // bea a confirmé (4, 1) au ⑧bis
    expect(await hinweisLesen("bea")).toMatchObject({ aktuell: 4, text_aktuell: 1, fassung: 4, text: 1 });
    await spielen(db, MIG_TEXT2);
    await spielen(db, MIG_TEXT2);   // rejouable
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(TEXTFASSUNG_2);
    const nach = await fassungTeile();
    expect({ ...nach, prosrc: null }, "même forme que 330000 : sql, immutable, SECURITY DEFINER, search_path ''").toEqual({ ...vorher, prosrc: null });
    expect(nach.prosecdef).toBe(true);
    expect(nach.proconfig).toEqual(["search_path=\"\""]);
    const exec = async (rolle) => (await eins("select has_function_privilege($1, 'public.tagesbericht_hinweis_textfassung()', 'execute') x", [rolle])).x;
    for (const [rolle, x] of [["anon", false], ["authenticated", false], ["service_role", true]]) expect(await exec(rolle), rolle).toBe(x);
    expect((await eins("select count(*)::int n from information_schema.routine_privileges where routine_name = 'tagesbericht_hinweis_textfassung' and grantee = 'PUBLIC'")).n, "aucun grant à public").toBe(0);
    // la carte revient ; l'ancien texte ne se confirme plus ; le couple neuf, oui
    let h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: TEXTFASSUNG_2, fassung: 4, text: 1 });
    const e = await fehlerVon(bestaetigen("bea", 4, 1));
    expect(e && e.code, "(4, 1) : l'ancien texte").toBe("22023");
    h = await bestaetigen("bea", 4, TEXTFASSUNG_2);
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: TEXTFASSUNG_2, fassung: 4, text: TEXTFASSUNG_2 });
    // le texte : aucune donnée, aucun droit client, aucun lien paie
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG_TEXT2), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\binsert\b|\bupdate\b/i);
    expect(nu).not.toMatch(/\bgrant\b[^;]*\bto\b[^;]*\b(anon|authenticated|public)\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    // l'inverse : la définition de 330000 ⑤ à l'octet, se rejoue
    const INV2 = fs.readFileSync(INVERSE_TEXT2, "utf8");
    // NIT2 (verdict k97p) : le commentaire dit ce que fait faelligFuer (« < ») — un couple (fassung, 2) confirmé ne
    // rend PAS la carte due sous la version 1
    const inv2Kommentar = INV2.split("\n").filter((z) => z.startsWith("--")).join("\n");
    expect(inv2Kommentar).not.toMatch(/\(la carte revient\)/);
    expect(inv2Kommentar).toMatch(/la carte ne revient PAS/);
    const re = /create or replace function public\.tagesbericht_hinweis_textfassung\(\)[\s\S]*?\ngrant[^\n]*\n/;
    expect(re.exec(INV2)?.[0]).toBe(re.exec(MIG_TEXT)[0]);
    await db.exec(ohneSupabaseExtension(INV2));
    await db.exec(ohneSupabaseExtension(INV2));
    expect(await fassungTeile(), "retour : 330000 à l'octet").toEqual(vorher);
    for (const [rolle, x] of [["anon", false], ["authenticated", false], ["service_role", true]]) expect(await exec(rolle), rolle).toBe(x);
    expect((await hinweisLesen("bea")).text_aktuell).toBe(1);
    // l'état que la suite attend : bea a confirmé (4, 1)
    expect(await bestaetigen("bea", 4, 1)).toMatchObject({ fassung: 4, text: 1 });
  });

  it("⑧quater Textfassung 3 (20261126210000) : garde, fonction = 3, forme de 400000, mêmes droits ; la carte revient ; inverse → 2 ; rejouable", async () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
    const TEXTFASSUNG_3 = 3;   // 210000 pose 3 ; la constante du code est passée à 4 (⑧quinquies)
    expect(textFassungWerte(lies(MIG_TEXT3))).toEqual([TEXTFASSUNG_3]);
    // ⓪ la garde : la version 1 seule (400000 absente) → P0001, rien posé
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(1);
    const e0 = await fehlerVon(db.exec(ohneSupabaseExtension(lies(MIG_TEXT3))));
    expect(e0 && e0.code, "garde 400000").toBe("P0001");
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t, "rien posé").toBe(1);
    const fassungTeile = async () => eins("select p.prosrc, p.prosecdef, p.proconfig, p.provolatile, l.lanname, "
      + "obj_description(p.oid, 'pg_proc') kommentar from pg_proc p "
      + "join pg_language l on l.oid = p.prolang where p.oid = 'public.tagesbericht_hinweis_textfassung()'::regprocedure");
    // la prod d'aujourd'hui : la Textfassung 2 posée, bea a confirmé (4, 2)
    await schalter(BEIDE);
    await spielen(db, MIG_TEXT2);
    expect(await bestaetigen("bea", 4, 2)).toMatchObject({ fassung: 4, text: 2 });
    const vorher = await fassungTeile();
    await spielen(db, MIG_TEXT3);
    await spielen(db, MIG_TEXT3);   // rejouable
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(TEXTFASSUNG_3);
    const nach = await fassungTeile();
    expect({ ...nach, prosrc: null }, "la forme de 400000 : sql, immutable, SECURITY DEFINER, search_path '', même commentaire").toEqual({ ...vorher, prosrc: null });
    const exec = async (rolle) => (await eins("select has_function_privilege($1, 'public.tagesbericht_hinweis_textfassung()', 'execute') x", [rolle])).x;
    for (const [rolle, x] of [["anon", false], ["authenticated", false], ["service_role", true]]) expect(await exec(rolle), rolle).toBe(x);
    expect((await eins("select count(*)::int n from information_schema.routine_privileges where routine_name = 'tagesbericht_hinweis_textfassung' and grantee = 'PUBLIC'")).n, "aucun grant à public").toBe(0);
    // la carte revient chez qui a confirmé la version 2 ; (4, 2) ne se confirme plus ; (4, 3), oui
    let h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 3, fassung: 4, text: 2 });
    const e = await fehlerVon(bestaetigen("bea", 4, 2));
    expect(e && e.code, "(4, 2) : l'ancien texte").toBe("22023");
    h = await bestaetigen("bea", 4, 3);
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 3, fassung: 4, text: 3 });
    // le texte : aucune donnée, aucun droit client, aucun lien paie
    const nu = lies(MIG_TEXT3).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\binsert\b|\bupdate\b/i);
    expect(nu).not.toMatch(/\bgrant\b[^;]*\bto\b[^;]*\b(anon|authenticated|public)\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    // l'inverse : la définition de 400000 ① à l'octet, se rejoue
    const INV3 = fs.readFileSync(INVERSE_TEXT3, "utf8");
    const re = /create or replace function public\.tagesbericht_hinweis_textfassung\(\)[\s\S]*?\ngrant[^\n]*\n/;
    expect(re.exec(INV3)?.[0]).toBe(re.exec(lies(MIG_TEXT2))[0]);
    expect(INV3.split("\n").filter((z) => z.startsWith("--")).join("\n")).toMatch(/la carte ne revient PAS/);
    await db.exec(ohneSupabaseExtension(INV3));
    await db.exec(ohneSupabaseExtension(INV3));
    expect(await fassungTeile(), "retour : 400000 à l'octet").toEqual(vorher);
    expect((await hinweisLesen("bea")).text_aktuell).toBe(2);
    // l'état que la suite attend : la version 1 (330000), bea a confirmé (4, 1)
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE_TEXT2, "utf8"))));
    expect(await bestaetigen("bea", 4, 1)).toMatchObject({ fassung: 4, text: 1 });
  });

  it("⑧quinquies Textfassung 4 (20261126240000) : garde, fonction = 4, forme de 210000, mêmes droits ; la carte revient chez qui a confirmé la v3 ; inverse = 210000 ① → 3 ; rejouable", async () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
    const TEXTFASSUNG_4 = 4;   // 240000 pose 4 ; la constante du code est passée à 5 (⑧sexies)
    expect(textFassungWerte(lies(MIG_TEXT4))).toEqual([TEXTFASSUNG_4]);
    // ⓪ la garde : la version 1 seule, puis la version 2 seule (210000 absente) → P0001, rien posé
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(1);
    const e0 = await fehlerVon(db.exec(ohneSupabaseExtension(lies(MIG_TEXT4))));
    expect(e0 && e0.code, "garde 210000 (version 1)").toBe("P0001");
    await spielen(db, MIG_TEXT2);
    const e1 = await fehlerVon(db.exec(ohneSupabaseExtension(lies(MIG_TEXT4))));
    expect(e1 && e1.code, "garde 210000 (version 2)").toBe("P0001");
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t, "rien posé").toBe(2);
    const fassungTeile = async () => eins("select p.prosrc, p.prosecdef, p.proconfig, p.provolatile, l.lanname, "
      + "obj_description(p.oid, 'pg_proc') kommentar from pg_proc p "
      + "join pg_language l on l.oid = p.prolang where p.oid = 'public.tagesbericht_hinweis_textfassung()'::regprocedure");
    // la Textfassung 3 posée, bea a confirmé (4, 3)
    await schalter(BEIDE);
    await spielen(db, MIG_TEXT3);
    expect(await bestaetigen("bea", 4, 3)).toMatchObject({ fassung: 4, text: 3 });
    const vorher = await fassungTeile();
    await spielen(db, MIG_TEXT4);
    await spielen(db, MIG_TEXT4);   // rejouable
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(TEXTFASSUNG_4);
    expect({ ...(await fassungTeile()), prosrc: null }, "la forme de 210000 : sql, immutable, SECURITY DEFINER, search_path '', même commentaire").toEqual({ ...vorher, prosrc: null });
    const exec = async (rolle) => (await eins("select has_function_privilege($1, 'public.tagesbericht_hinweis_textfassung()', 'execute') x", [rolle])).x;
    for (const [rolle, x] of [["anon", false], ["authenticated", false], ["service_role", true]]) expect(await exec(rolle), rolle).toBe(x);
    expect((await eins("select count(*)::int n from information_schema.routine_privileges where routine_name = 'tagesbericht_hinweis_textfassung' and grantee = 'PUBLIC'")).n, "aucun grant à public").toBe(0);
    // la carte redevient due chez qui a confirmé la v3 ; (4, 3) ne se confirme plus ; (4, 4), oui
    let h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 4, fassung: 4, text: 3 });
    const e = await fehlerVon(bestaetigen("bea", 4, 3));
    expect(e && e.code, "(4, 3) : l'ancien texte").toBe("22023");
    h = await bestaetigen("bea", 4, 4);
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 4, fassung: 4, text: 4 });
    // le texte : aucune donnée, aucun droit client, aucun lien paie
    const nu = lies(MIG_TEXT4).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\binsert\b|\bupdate\b/i);
    expect(nu).not.toMatch(/\bgrant\b[^;]*\bto\b[^;]*\b(anon|authenticated|public)\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    // l'inverse : la définition de 210000 ① à l'octet, se rejoue
    const INV4 = fs.readFileSync(INVERSE_TEXT4, "utf8");
    const re = /create or replace function public\.tagesbericht_hinweis_textfassung\(\)[\s\S]*?\ngrant[^\n]*\n/;
    expect(re.exec(INV4)?.[0]).toBe(re.exec(lies(MIG_TEXT3))[0]);
    expect(INV4.split("\n").filter((z) => z.startsWith("--")).join("\n")).toMatch(/la carte ne revient PAS/);
    await db.exec(ohneSupabaseExtension(INV4));
    await db.exec(ohneSupabaseExtension(INV4));
    expect(await fassungTeile(), "retour : 210000 à l'octet").toEqual(vorher);
    expect((await hinweisLesen("bea")).text_aktuell).toBe(3);
    // l'état que la suite attend : la version 1 (330000), bea a confirmé (4, 1)
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE_TEXT3, "utf8"))));
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE_TEXT2, "utf8"))));
    expect(await bestaetigen("bea", 4, 1)).toMatchObject({ fassung: 4, text: 1 });
  });

  it("⑧sexies Textfassung 5 (20261128301000) : garde, fonction = HINWEIS_TEXT_FASSUNG = 5, forme de 240000, mêmes droits ; la carte revient chez qui a confirmé la v4 ; inverse = 240000 ① → 4 ; rejouable", async () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
    expect(KONST.HINWEIS_TEXT_FASSUNG).toBe(5);
    expect(textFassungWerte(lies(MIG_TEXT5))).toEqual([KONST.HINWEIS_TEXT_FASSUNG]);
    // ⓪ la garde : la version 1, puis la version 3 (240000 absente) → P0001, rien posé
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(1);
    const e0 = await fehlerVon(db.exec(ohneSupabaseExtension(lies(MIG_TEXT5))));
    expect(e0 && e0.code, "garde 240000 (version 1)").toBe("P0001");
    await spielen(db, MIG_TEXT2);
    await spielen(db, MIG_TEXT3);
    const e1 = await fehlerVon(db.exec(ohneSupabaseExtension(lies(MIG_TEXT5))));
    expect(e1 && e1.code, "garde 240000 (version 3)").toBe("P0001");
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t, "rien posé").toBe(3);
    const fassungTeile = async () => eins("select p.prosrc, p.prosecdef, p.proconfig, p.provolatile, l.lanname, "
      + "obj_description(p.oid, 'pg_proc') kommentar from pg_proc p "
      + "join pg_language l on l.oid = p.prolang where p.oid = 'public.tagesbericht_hinweis_textfassung()'::regprocedure");
    // la Textfassung 4 posée (la prod d'aujourd'hui), bea a confirmé (4, 4)
    await schalter(BEIDE);
    await spielen(db, MIG_TEXT4);
    expect(await bestaetigen("bea", 4, 4)).toMatchObject({ fassung: 4, text: 4 });
    const vorher = await fassungTeile();
    await spielen(db, MIG_TEXT5);
    await spielen(db, MIG_TEXT5);   // rejouable
    expect((await eins("select public.tagesbericht_hinweis_textfassung() t")).t).toBe(KONST.HINWEIS_TEXT_FASSUNG);
    expect({ ...(await fassungTeile()), prosrc: null }, "la forme de 240000 : sql, immutable, SECURITY DEFINER, search_path '', même commentaire").toEqual({ ...vorher, prosrc: null });
    const exec = async (rolle) => (await eins("select has_function_privilege($1, 'public.tagesbericht_hinweis_textfassung()', 'execute') x", [rolle])).x;
    for (const [rolle, x] of [["anon", false], ["authenticated", false], ["service_role", true]]) expect(await exec(rolle), rolle).toBe(x);
    expect((await eins("select count(*)::int n from information_schema.routine_privileges where routine_name = 'tagesbericht_hinweis_textfassung' and grantee = 'PUBLIC'")).n, "aucun grant à public").toBe(0);
    // la carte redevient due chez qui a confirmé la v4 ; (4, 4) ne se confirme plus ; (4, 5), oui
    let h = await hinweisLesen("bea");
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 5, fassung: 4, text: 4 });
    const e = await fehlerVon(bestaetigen("bea", 4, 4));
    expect(e && e.code, "(4, 4) : l'ancien texte").toBe("22023");
    h = await bestaetigen("bea", 4, 5);
    expect(h).toMatchObject({ aktuell: 4, text_aktuell: 5, fassung: 4, text: 5 });
    // le texte : aucune donnée, aucun droit client, aucun lien paie
    const nu = lies(MIG_TEXT5).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\binsert\b|\bupdate\b/i);
    expect(nu).not.toMatch(/\bgrant\b[^;]*\bto\b[^;]*\b(anon|authenticated|public)\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    // l'inverse : la définition de 240000 ① à l'octet, se rejoue
    const INV5 = fs.readFileSync(INVERSE_TEXT5, "utf8");
    const re = /create or replace function public\.tagesbericht_hinweis_textfassung\(\)[\s\S]*?\ngrant[^\n]*\n/;
    expect(re.exec(INV5)?.[0]).toBe(re.exec(lies(MIG_TEXT4))[0]);
    expect(INV5.split("\n").filter((z) => z.startsWith("--")).join("\n")).toMatch(/la carte ne revient PAS/);
    await db.exec(ohneSupabaseExtension(INV5));
    await db.exec(ohneSupabaseExtension(INV5));
    expect(await fassungTeile(), "retour : 240000 à l'octet").toEqual(vorher);
    expect((await hinweisLesen("bea")).text_aktuell).toBe(4);
    // l'état que la suite attend : la version 1 (330000), bea a confirmé (4, 1)
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE_TEXT4, "utf8"))));
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE_TEXT3, "utf8"))));
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE_TEXT2, "utf8"))));
    expect(await bestaetigen("bea", 4, 1)).toMatchObject({ fassung: 4, text: 1 });
  });

  it("⑨ korrekturen : l'ANCIENNE valeur gardée (règle de la maison), le rôle « leitung », jamais un uuid ; lire ne les rend pas", async () => {
    await schalter(MODUL);
    const roh = await zeile();
    const korr = roh.korrekturen;
    expect(Array.isArray(korr) && korr.length).toBeGreaterThanOrEqual(8);
    for (const k of korr) {
      expect(Object.keys(k).sort()).toEqual(["am", "durch", "feld", "version", "vorher"]);
      expect(k.durch).toBe("leitung");
    }
    const kontakt = korr.filter((k) => k.feld === "kontakt").map((k) => k.vorher);
    expect(kontakt).toContain(VOLL.kontakt);   // la valeur d'avant « dsb@… »
    const datum = korr.filter((k) => k.feld === "freigabe_am").map((k) => k.vorher);
    expect(datum).toContain(VOLL.freigabe_am);
    const s = JSON.stringify(korr);
    for (const k of [...Object.values(K), ...Object.values(KONTEN)]) expect(s, k.email).not.toContain(k.sub);
    expect(s).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/);
    const l = await lesen("gf");
    expect(Object.keys(l).sort()).toEqual(["fassung", "felder", "geaendert_am", "version", "vollstaendig"]);
    expect(JSON.stringify(l)).not.toContain("korrekturen");
    // les versions des korrekturen montent avec la ligne
    expect(Math.max(...korr.map((k) => k.version))).toBe(roh.version);
  });

  it("⑩ event_log / app_state intacts ; table RLS 0 policy, aucun droit client, classe betrieb ; EXECUTE ; role_permissions intact ; texte", async () => {
    expect(await zaehler(), "aucune ligne neuve dans event_log ni app_state").toEqual(zaehlerVorher);
    const t = await eins("select relrowsecurity r from pg_class where oid = $1::regclass", [`public.${TABELLE}`]);
    expect(t.r).toBe(true);
    expect((await eins("select count(*)::int n from pg_policies where tablename = $1", [TABELLE])).n).toBe(0);
    for (const rolle of ["anon", "authenticated", "public"]) {
      const g = await q("select privilege_type from information_schema.role_table_grants where table_name = $1 and grantee = $2", [TABELLE, rolle]);
      expect(g, rolle).toEqual([]);
    }
    for (const wer of [null, "bea", "gf"]) {
      expect(await code(als(wer, () => q(`select * from public.${TABELLE}`))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q(`update public.${TABELLE} set kontakt = 'x'`))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q(`delete from public.${TABELLE}`))), String(wer)).toBe("42501");
      for (const f of [...HELFER, "tagesbericht_hinweis_fassung()"]) {
        expect(await code(als(wer, () => q(`select public.${f}`))), `${wer} ${f}`).toBe("42501");
      }
    }
    expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [TABELLE])).klasse).toBe("betrieb");
    const exec = async (f, rolle) => (await eins(`select has_function_privilege($1, 'public.${f}', 'execute') x`, [rolle])).x;
    for (const f of [...RPC, ...NEU_GEBAUT]) {
      expect(await exec(f, "anon"), f).toBe(false);
      expect(await exec(f, "authenticated"), f).toBe(true);
      expect(await exec(f, "service_role"), f).toBe(true);
      const p = await eins("select prosecdef, proconfig from pg_proc where oid = $1::regprocedure", [`public.${f}`]);
      expect(p.prosecdef, f).toBe(true);
      expect(p.proconfig, f).toEqual(["search_path=\"\""]);
    }
    for (const f of [...HELFER, "tagesbericht_hinweis_fassung()"]) {
      expect(await exec(f, "anon"), f).toBe(false);
      expect(await exec(f, "authenticated"), f).toBe(false);
      expect(await exec(f, "service_role"), f).toBe(true);
    }
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    // le texte : aucun DELETE, aucun droit, aucun lien paie, aucun 40001 ; chaque appel à une fonction du module gardé
    const nu = MIG_TEXT.replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(MIG_TEXT).not.toContain("40001");
    // la clé datenschutz n'est PAS lue par les Angaben (①–④) ; seul le Hinweis recréé au ⑤ (r2) passe par elle
    const vorR2 = MIG_TEXT.split("-- ⑤ ----")[0].replace(/--[^\n]*/g, "");
    expect(MIG_TEXT.split("-- ⑤ ----").length, "une seule section ⑤").toBe(2);
    expect(vorR2).not.toMatch(/tagesbericht:datenschutz|tagesbericht_datenschutz_/);
    expect(nu).not.toMatch(/tagesbericht:datenschutz/);
    expect(nu).toMatch(/to_regprocedure\('public\.tagesbericht_datenschutz_konto\(\)'\) is null/);
    expect(nu).toMatch(/to_regprocedure\('public\.tagesbericht_konto\(\)'\) is null/);
    expect(nu).toMatch(/to_regprocedure\('public\.tagesbericht_heute\(\)'\) is null/);
    const reste = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace "
      + "where n.nspname = 'public' and p.prosrc ~ '40001'");
    expect(reste.map((r) => r.proname), "wortlaut-532 ⑪").toEqual([]);
  });

  it("⑪ aller → retour (hinweis_fassung = 20261125100000 mot pour mot ; fonctions parties ; table gardée) → l'inverse se rejoue → re-aller", async () => {
    await schalter(BEIDE);
    const vorher = await lesen("gf");
    const roh = await zeile();
    expect(roh.fassung).toBe(4);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("gf"))).toBe("42883");
    // le corps de 20261125100000, mot pour mot, et ses attributs
    const alt = /create or replace function public\.tagesbericht_hinweis_fassung\(\)[\s\S]*?as \$\$([\s\S]*?)\$\$;/.exec(DATENSCHUTZ_TEXT);
    expect(alt && alt[1]).toBe(" select 1 ");
    const inv = /create or replace function public\.tagesbericht_hinweis_fassung\(\)[\s\S]*?\$\$;/.exec(__anwenden(() => fs.readFileSync(INVERSE, "utf8")));
    const orig = /create or replace function public\.tagesbericht_hinweis_fassung\(\)[\s\S]*?\$\$;/.exec(DATENSCHUTZ_TEXT);
    expect(inv[0], "la définition de l'inverse = celle de 20261125100000").toBe(orig[0]);
    const p = await eins("select prosrc, provolatile, prosecdef, proconfig, obj_description(oid, 'pg_proc') c from pg_proc where oid = 'public.tagesbericht_hinweis_fassung()'::regprocedure");
    expect(p).toEqual({ prosrc: " select 1 ", provolatile: "i", prosecdef: false, proconfig: ["search_path=\"\""], c: null });
    for (const [rolle, x] of [["anon", false], ["authenticated", false], ["service_role", true]]) {
      expect((await eins("select has_function_privilege($1, 'public.tagesbericht_hinweis_fassung()', 'execute') x", [rolle])).x, rolle).toBe(x);
    }
    expect((await eins("select public.tagesbericht_hinweis_fassung() f")).f).toBe(1);
    // r2 : le Hinweis et l'appel à un paramètre reprennent le corps de 20261125100000 mot pour mot (droits compris)
    const INV_TEXT = fs.readFileSync(INVERSE, "utf8");
    for (const kopf of ["tagesbericht_hinweis_lesen\\(\\)", "tagesbericht_hinweis_bestaetigen\\(p_fassung int\\)"]) {
      const re = new RegExp(`create or replace function public\\.${kopf}[\\s\\S]*?\\n\\$\\$;\\nrevoke[^\\n]*\\ngrant[^\\n]*\\n`);
      const o = re.exec(DATENSCHUTZ_TEXT);
      expect(o, kopf).not.toBeNull();
      expect(re.exec(INV_TEXT)?.[0], kopf).toBe(o[0]);
    }
    for (const f of NEU_GEBAUT) {
      expect((await eins(`select prosrc from pg_proc where oid = 'public.${f}'::regprocedure`)).prosrc, f).not.toMatch(/textfassung|vollstaendig/);
      for (const [rolle, x] of [["anon", false], ["authenticated", true], ["service_role", true]]) {
        expect((await eins(`select has_function_privilege($1, 'public.${f}', 'execute') x`, [rolle])).x, `${f} ${rolle}`).toBe(x);
      }
    }
    expect((await hinweisLesen("bea")), "le Hinweis revient à la Fassung 1, forme d'avant r2").toEqual({ aktuell: 1, fassung: 4, am: expect.any(String) });
    expect((await eins("select hinweis_textfassung t from public.tagesbericht_personen where profil_id = $1", [K.bea.sub])).t,
      "la colonne et sa valeur restent").toBe(1);
    expect(await zeile(), "la table et ses valeurs restent").toEqual(roh);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));   // l'inverse se rejoue
    expect(await zeile()).toEqual(roh);
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await lesen("gf"), "re-aller : les valeurs se relisent").toEqual(vorher);
    expect((await eins("select public.tagesbericht_hinweis_fassung() f")).f, "la Fassung se relit de la table").toBe(4);
    expect(await hinweisLesen("bea"), "re-aller : le couple confirmé se relit").toMatchObject({ aktuell: 4, text_aktuell: 1, fassung: 4, text: 1, vollstaendig: true });
    expect(await zaehler()).toEqual(zaehlerVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  });
});
