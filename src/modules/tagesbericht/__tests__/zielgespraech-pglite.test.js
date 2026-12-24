// ============================================================
//  TAGESBERICHT · E4 — ZIELGESPRÄCH (20261125300000, clé tagesbericht:zielgespraech) sous un vrai Postgres
//  (PGlite, toutes les migrations ; celles du module jouées APRÈS les droits de table de Supabase, comme en prod ;
//  B (Dialog) et E (Ziele) joués avant, la nôtre à part pour mesurer avant / après). Données INVENTÉES, noms de
//  démo, aucun uuid réel. Le jour de Berlin est FIXÉ par le banc (tagesbericht_heute() relit `tb.heute`).
//   ⓪ sans la migration : aucune RPC ; puis la migration (rejouable) ; refus · clé absente / « aus », clé ziele
//     absente, module absent → 42501 partout, rien écrit
//   ① refus · anon, Mitarbeiter, bureau inactif → 42501
//   ② planen : la GF seule ouvre ; refus · Admin, bureau, Teamleiter → 42501 ; refus · soi, Mitarbeiter, inactif,
//     date hors bornes, deuxième entretien planifié, kennung prise → 22023 ; rejeu ; cloche neutre à la personne
//   ③ préparation privée : la leitung ne la lit pas avant « freigeben » ; refus · objectif d'un autre marqué,
//     clé hors liste, autre personne (42501), après freigabe → 22023 ; freigeben → cloche à la GF
//   ④ protocole : structure fermée ; refus · échelle / note / classement / prime (P4) → 22023 (clé de tête et
//     clé imbriquée), valeur numérique → 22023, objectif d'un collègue → 22023 ; refus · GF qui n'a pas ouvert,
//     Admin, personne → 42501 ; brouillon invisible à la personne ; version périmée → PT409
//   ⑫ aucune fonction de 20261125300000 ne contient 40001 (règle de la maison : PT409, jamais rejoué)
//   ⑤ abschliessen : refus · protocole vide, date future → 22023 ; la personne voit le protocole ; cloche
//   ⑥ bestätigen : les Entwicklungsziele CONVENUS naissent (sans verdict, Stand offen, lisibles par la personne et
//     la leitung) ; refus · bestätigen d'un autre (GF comprise) → 42501, deux fois → 22023
//   ⑦ Stellungnahme : aucun objectif créé, texte gardé ; refus · après 14 jours (nicht bestätigt) → 22023
//   ⑧ absagen (archivé, jamais supprimé) ; Übersicht : des dates, aucun chiffre ni uuid de GF ; refus · bureau
//   ⑨ Brandmauer : aucune référence à une note, un classement, une rémunération, la paie ; colonnes en liste
//     fermée ; aucune FK venue d'ailleurs, aucun trigger ; les fichiers client E4 non plus
//   ⑩ tables et internes en direct → 42501 ; EXECUTE ; RLS ; aucun droit neuf ; rien dans event_log / app_state
//   ⑪ aller → retour (fonctions parties, tables et objectifs gardés, E et B marchent) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { PROTOKOLL_SCHLUESSEL } from "../zielgespraech.js";

const MIG = "20261125300000_tagesbericht_zielgespraech.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125300000_tagesbericht_zielgespraech_inverse.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql", "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql"];
const ANDERE = ["20261125230000_tagesbericht_lernen.sql"];   // G3 (Lernen) : lit les tables du lot 1, hors du monde
const RPC = ["tagesbericht_zielgespraech_lesen(uuid)", "tagesbericht_zielgespraech_schreiben(jsonb)", "tagesbericht_zielgespraeche_uebersicht()"];
const HELFER = ["tagesbericht_zielgespraech_an()", "tagesbericht_zielgespraech_konto()", "tagesbericht_zielgespraech_ziel_sichtbar(uuid,uuid)",
  "tagesbericht_zielgespraech_protokoll_pruefen(uuid,jsonb)", "tagesbericht_zielgespraech_json(uuid,uuid)"];
const TABELLEN = ["tagesbericht_zielgespraeche", "tagesbericht_zielgespraech_ziele"];

const uid = (i) => `00000000-0000-4000-8000-0000112530${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbzg.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  gf2:  { sub: uid(2), email: "gero.gast@tbzg.test",    role: "disposition", drole: "chefin",     name: "Gero Gast",    aktiv: true },
  ada:  { sub: uid(3), email: "ada.admin@tbzg.test",    role: "disposition", drole: "master",     name: "Ada Admin",    aktiv: true },
  tom:  { sub: uid(4), email: "tom.leiter@tbzg.test",   role: "disposition", drole: "teamleiter", name: "Tom Leiter",   aktiv: true },
  bea:  { sub: uid(5), email: "bea.berg@tbzg.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(6), email: "carl.conrad@tbzg.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  dora: { sub: uid(7), email: "dora.doll@tbzg.test",    role: "disposition", drole: "verwaltung", name: "Dora Doll",    aktiv: true },
  mia:  { sub: uid(8), email: "mia.moser@tbzg.test",    role: "mitarbeiter", maId: "mia-m-tbzg",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(9), email: "ina.inaktiv@tbzg.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
});
const T = { dispo: uid(11), abr: uid(12) };
const Z = { dispoQ4: uid(31), abrQ4: uid(32), carlEntw: uid(33) };
const G = { bea: uid(41), carl: uid(42), dora: uid(43), bea2: uid(44) };
const HEUTE = "2026-11-20";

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
const heuteSetzen = (d) => q("select set_config('tb.heute', $1, false)", [d]);
const lesen = (wer, profil = null) => rpc(wer, "select public.tagesbericht_zielgespraech_lesen($1) r", [profil]);
const op = (wer, o) => rpc(wer, "select public.tagesbericht_zielgespraech_schreiben($1::jsonb) r", [JSON.stringify(o)]);
const uebersicht = (wer) => rpc(wer, "select public.tagesbericht_zielgespraeche_uebersicht() r");
const zieleLesen = (wer) => rpc(wer, "select public.tagesbericht_ziele_lesen('2026-10-01', '2027-06-30') r");
const zs = (wer, ops) => rpc(wer, "select public.tagesbericht_ziele_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:ziele'
    - 'tagesbericht:zielgespraech') || excluded.value`, [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const stand = () => q(`select 'g' t, to_jsonb(x)::text v from public.tagesbericht_zielgespraeche x
  union all select 'l', to_jsonb(l)::text from public.tagesbericht_zielgespraech_ziele l
  union all select 'z', to_jsonb(z)::text from public.tagesbericht_ziele z
  union all select 's', to_jsonb(s)::text from public.tagesbericht_ziel_schritte s order by 1, 2`);
const glocken = (wer) => q(`select quelle_id, typ, prioritaet::text prio, titel, text, ziel, zurueckgezogen_am
  from public.notifications where empfaenger_id = $1 and quelle_id like 'tb:zg%' order by created_at, quelle_id`, [K[wer].sub]);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const gespraech = async (wer, id, profil = null) => ((await lesen(wer, profil)).gespraeche || []).find((g) => g.id === id) || null;
const version = async (id) => (await eins("select version from public.tagesbericht_zielgespraeche where id = $1", [id])).version;

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, ...ANDERE, MIG, "20261125200000_tagesbericht_vertretung.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql"] });   // D1, C, G1, F2, A+3 (tb2/int2) : hors du monde d'E4 (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heuteSetzen(HEUTE);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ziele": "an" });
  await stammSchreiben([
    { art: "funktion", id: "dispo", name: "Disposition", position: 1 },
    { art: "funktion", id: "abr", name: "Abrechnung", position: 2 },
    { art: "thema", id: T.dispo, funktion_id: "dispo", titel: "Tagesplanung", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.abr, funktion_id: "abr", titel: "Leistungsnachweise prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "dispo", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "abr", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.dora.sub, funktion_id: "abr", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ]);
  await zs("gf", [
    { art: "ziel", id: Z.dispoQ4, typ: "funktion", funktion_id: "dispo", titel: "Rückmeldungen der Baustellen schneller",
      von: "2026-10-01", bis: "2026-12-31", messart: "meilensteine" },
    { art: "ziel", id: Z.abrQ4, typ: "funktion", funktion_id: "abr", titel: "LN vollständig vor Monatsende",
      von: "2026-10-01", bis: "2026-12-31", messart: "janein" },
    { art: "ziel", id: Z.carlEntw, typ: "person", profil_id: K.carl.sub, titel: "Demo: Einarbeitung Abrechnung",
      von: "2026-10-01", bis: "2027-03-31", messart: "janein" },
  ]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

const PLAN_BEA = { art: "planen", id: G.bea, profil_id: K.bea.sub, datum: "2026-11-24" };

describe("Tagesbericht · E4 · Zielgespräch", () => {
  it("⓪ sans la migration : aucune RPC ; puis la migration se joue (et se rejoue)", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(lesen("bea"))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("⓪ refus · clé absente / « aus », clé ziele absente, module absent : toutes les RPC → 42501, rien écrit", async () => {
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an", "tagesbericht:ziele": "an" },
      { "tagesbericht:modul": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:zielgespraech": "an" },
      { "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an" }]) {
      await schalter(werte);
      expect(await code(lesen("bea")), JSON.stringify(werte)).toBe("42501");
      expect(await code(lesen("gf", K.bea.sub))).toBe("42501");
      expect(await code(op("gf", PLAN_BEA))).toBe("42501");
      expect(await code(uebersicht("gf"))).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif → 42501", async () => {
    await schalter(AN);
    for (const wer of [null, "mia", "ina"]) {
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(op(wer, PLAN_BEA)), String(wer)).toBe("42501");
      expect(await code(uebersicht(wer)), String(wer)).toBe("42501");
    }
  });

  it("② planen : la GF seule ouvre ; refus · Admin, bureau, Teamleiter (42501) ; soi, Mitarbeiter, inactif, date, doublon, kennung (22023) ; rejeu ; cloche neutre", async () => {
    await schalter(AN);
    for (const wer of ["ada", "bea", "tom", "carl"]) expect(await code(op(wer, PLAN_BEA)), wer).toBe("42501");
    expect(await code(op("gf", { ...PLAN_BEA, profil_id: K.gf.sub })), "soi").toBe("22023");
    expect(await code(op("gf", { ...PLAN_BEA, profil_id: K.mia.sub })), "Mitarbeiter").toBe("22023");
    expect(await code(op("gf", { ...PLAN_BEA, profil_id: K.ina.sub })), "inactif").toBe("22023");
    expect(await code(op("gf", { ...PLAN_BEA, datum: "2026-10-01" })), "plus de 30 jours en arrière").toBe("22023");
    expect(await code(op("gf", { ...PLAN_BEA, datum: "2027-12-01" })), "plus d'un an").toBe("22023");
    expect(await code(op("gf", { ...PLAN_BEA, note: 2 })), "clé hors liste").toBe("22023");
    expect(await code(op("gf", { art: "bewertung", id: G.bea })), "art inconnue").toBe("22023");
    const g = await op("gf", PLAN_BEA);
    expect(g).toMatchObject({ id: G.bea, profil_id: K.bea.sub, datum: "2026-11-24", status: "geplant", vorbereitet: false, eigen_gf: true });
    expect(JSON.stringify(g)).not.toContain(K.gf.sub);
    expect(await op("gf", PLAN_BEA), "rejeu : la même ligne").toEqual(g);
    expect(await code(op("gf", { ...PLAN_BEA, datum: "2026-11-25" })), "kennung déjà prise").toBe("22023");
    expect(await code(op("gf", { ...PLAN_BEA, id: G.bea2 })), "un seul entretien planifié par personne").toBe("22023");
    const gl = await glocken("bea");
    expect(gl).toHaveLength(1);
    expect(gl[0]).toMatchObject({ quelle_id: `tb:zg:${G.bea}:konto:${K.bea.sub}`, typ: "tagesbericht_zielgespraech", prio: "wichtig", titel: "Zielgespräch am 24.11.2026" });
    expect(await glocken("ada")).toEqual([]);
    // la personne lit SON entretien ; un collègue ne lit pas celui d'un autre ; la leitung (Admin comprise) lit
    expect((await lesen("bea")).gespraeche.map((x) => x.id)).toEqual([G.bea]);
    expect(await code(lesen("carl", K.bea.sub)), "collègue").toBe("42501");
    expect(await code(lesen("tom", K.bea.sub)), "Teamleiter").toBe("42501");
    expect((await lesen("ada", K.bea.sub)).gespraeche.map((x) => x.id)).toEqual([G.bea]);
    expect((await lesen("carl")).gespraeche).toEqual([]);
    // verschieben : la GF qui a ouvert ; une autre GF → 42501
    expect(await code(op("gf2", { art: "verschieben", id: G.bea, version: 1, datum: "2026-11-26" }))).toBe("42501");
    const v = await op("gf", { art: "verschieben", id: G.bea, version: 1, datum: "2026-11-19", termin_ref: "dispo-termin-demo-1" });
    expect(v).toMatchObject({ datum: "2026-11-19", termin_ref: "dispo-termin-demo-1", version: 2 });
    expect(await code(op("gf", { art: "verschieben", id: G.bea, version: 1, datum: "2026-11-23" })), "version périmée → PT409").toBe("PT409");
    expect((await glocken("bea"))[0].titel).toBe("Zielgespräch am 19.11.2026");
  });

  it("③ préparation privée jusqu'à « freigeben » ; refus · objectif d'un autre, clé hors liste, autre personne, après freigabe", async () => {
    await schalter(AN);
    const v = await version(G.bea);
    expect(await code(op("bea", { art: "vorbereiten", id: G.bea, version: v, markiert: [Z.abrQ4] })), "objectif d'une fonction qu'elle ne tient pas").toBe("22023");
    expect(await code(op("bea", { art: "vorbereiten", id: G.bea, version: v, markiert: [Z.carlEntw] })), "Entwicklungsziel d'un autre").toBe("22023");
    expect(await code(op("bea", { art: "vorbereiten", id: G.bea, version: v, punkte: "x", bewertung: 3 }))).toBe("22023");
    expect(await code(op("bea", { art: "vorbereiten", id: G.bea, version: v, punkte: 5 })), "nombre").toBe("22023");
    expect(await code(op("carl", { art: "vorbereiten", id: G.bea, version: v, punkte: "x" })), "autre personne").toBe("42501");
    expect(await code(op("gf", { art: "vorbereiten", id: G.bea, version: v, punkte: "x" })), "la GF ne prépare pas à la place").toBe("42501");
    const r = await op("bea", { art: "vorbereiten", id: G.bea, version: v, markiert: [Z.dispoQ4, Z.dispoQ4], punkte: "Demo: Weiterbildung Tourenplanung" });
    expect(r.vorbereitung).toEqual({ markiert: [Z.dispoQ4], punkte: "Demo: Weiterbildung Tourenplanung" });
    // la leitung ne lit pas la préparation non freigegeben
    for (const wer of ["gf", "ada"]) {
      const g = await gespraech(wer, G.bea, K.bea.sub);
      expect(g.vorbereitung, wer).toBeNull();
      expect(JSON.stringify(g), wer).not.toContain("Weiterbildung");
    }
    const f = await op("bea", { art: "freigeben", id: G.bea, version: r.version });
    expect(f).toMatchObject({ vorbereitet: true, freigegeben_am: HEUTE });
    expect((await gespraech("gf", G.bea, K.bea.sub)).vorbereitung).toEqual({ markiert: [Z.dispoQ4], punkte: "Demo: Weiterbildung Tourenplanung" });
    expect(await code(op("bea", { art: "vorbereiten", id: G.bea, version: f.version, punkte: "später" })), "après freigabe").toBe("22023");
    expect(await code(op("bea", { art: "freigeben", id: G.bea, version: f.version })), "deux fois").toBe("22023");
    expect((await glocken("gf")).map((x) => [x.quelle_id, x.prio, x.titel])).toEqual([[`tb:zgv:${G.bea}:konto:${K.gf.sub}`, "info", "Zielgespräch: Vorbereitung freigegeben"]]);
  });

  it("④ protocole : structure fermée ; refus · échelle, note, classement, prime (P4), nombres, objectif d'un collègue ; GF qui n'a pas ouvert, Admin, personne ; brouillon invisible", async () => {
    await schalter(AN);
    const v = await version(G.bea);
    const base = { art: "protokoll", id: G.bea, version: v };
    for (const k of ["note", "bewertung", "score", "rang", "stufe", "gesamteindruck", "sterne", "gehalt", "bonus", "praemie", "leistung"]) {
      expect(await code(op("gf", { ...base, [k]: "gut" })), "op." + k).toBe("22023");
    }
    expect(await code(op("gf", { ...base, rueckblick: [{ ziel_id: Z.dispoQ4, text: "ok", note: 2 }] })), "rueckblick.note").toBe("22023");
    expect(await code(op("gf", { ...base, unterstuetzung: [{ text: "Schulung", wer: "leitung", praemie: 100 }] })), "unterstuetzung.praemie").toBe("22023");
    expect(await code(op("gf", { ...base, entwicklungsziele: [{ titel: "x", messart: "janein", bis: "2027-06-30", bonus: true }] })), "entwicklungsziele.bonus").toBe("22023");
    expect(await code(op("gf", { ...base, rueckblick: [{ ziel_id: Z.dispoQ4, text: 4 }] })), "un nombre au lieu d'une phrase").toBe("22023");
    expect(await code(op("gf", { ...base, vereinbarungen: 3 })), "nombre").toBe("22023");
    expect(await code(op("gf", { ...base, rueckblick: [{ ziel_id: Z.carlEntw, text: "x" }] })), "objectif d'un collègue").toBe("22023");
    expect(await code(op("gf", { ...base, entwicklungsziele: [{ titel: "x", messart: "messpunkt", bis: "2027-06-30" }] })), "Kennzahl").toBe("22023");
    expect(await code(op("gf", { ...base, entwicklungsziele: [{ titel: "x", messart: "janein", bis: "2026-11-25" }] })), "bis trop tôt").toBe("22023");
    expect(await code(op("gf", { ...base, unterstuetzung: [{ text: "x", wer: "kollege" }] })), "wer").toBe("22023");
    expect(await code(op("gf2", { ...base, vereinbarungen: "x" })), "une autre GF").toBe("42501");
    expect(await code(op("ada", { ...base, vereinbarungen: "x" })), "Admin").toBe("42501");
    expect(await code(op("bea", { ...base, vereinbarungen: "x" })), "la personne").toBe("42501");
    const PROT = {
      rueckblick: [{ ziel_id: Z.dispoQ4, text: "Demo: Rückfragen der Baustellen gesammelt" }],
      unterstuetzung: [{ text: "Demo: Zugang zur Bautagesliste", wer: "leitung", bis: "2026-12-15" }, { text: "Demo: Liste pflegen", wer: "person", bis: null }],
      entwicklungsziele: [{ titel: "Demo: Tourenplanung vertiefen", beschreibung: "Demo", messart: "meilensteine", bis: "2027-06-30", schritte: ["Demo: Schulung", "Demo: Praxis"] }],
    };
    const p = await op("gf", { ...base, ...PROT });
    expect(Object.keys(p.protokoll).sort()).toEqual([...PROTOKOLL_SCHLUESSEL].sort());
    expect(p.protokoll.entwicklungsziele[0]).toEqual({ ...PROT.entwicklungsziele[0] });
    // une partie envoyée seule remplace seulement elle-même
    const p2 = await op("gf", { art: "protokoll", id: G.bea, version: p.version, vereinbarungen: "Demo: in drei Monaten kurz sprechen" });
    expect(p2.protokoll.rueckblick).toEqual(PROT.rueckblick);
    expect(p2.protokoll.vereinbarungen).toBe("Demo: in drei Monaten kurz sprechen");
    expect(await code(op("gf", { art: "protokoll", id: G.bea, version: p.version, vereinbarungen: "x" })), "version périmée → PT409").toBe("PT409");
    // le brouillon n'est pas montré à la personne
    expect((await gespraech("bea", G.bea)).protokoll).toBeNull();
    // aucune valeur numérique dans le protocole gardé
    const roh = await eins("select protokoll from public.tagesbericht_zielgespraeche where id = $1", [G.bea]);
    expect(JSON.stringify(roh.protokoll)).not.toMatch(/:\s*-?\d/);
  });

  it("⑤ abschliessen : refus · protocole vide, date future ; la personne voit le protocole ; cloche à la personne", async () => {
    await schalter(AN);
    await op("gf", { art: "planen", id: G.dora, profil_id: K.dora.sub, datum: "2026-11-27" });
    expect(await code(op("gf", { art: "abschliessen", id: G.dora, version: 1 })), "date future").toBe("22023");
    await op("gf", { art: "verschieben", id: G.dora, version: 1, datum: "2026-11-19" });
    expect(await code(op("gf", { art: "abschliessen", id: G.dora, version: 2 })), "protocole vide").toBe("22023");
    expect(await code(op("bea", { art: "abschliessen", id: G.bea, version: await version(G.bea) })), "la personne").toBe("42501");
    const g = await op("gf", { art: "abschliessen", id: G.bea, version: await version(G.bea) });
    expect(g).toMatchObject({ status: "gefuehrt", gefuehrt_am: HEUTE, frist_bis: "2026-12-04", nicht_bestaetigt: false });
    const sieht = await gespraech("bea", G.bea);
    expect(sieht.protokoll.rueckblick[0].text).toBe("Demo: Rückfragen der Baustellen gesammelt");
    expect(await code(op("gf", { art: "protokoll", id: G.bea, version: g.version, vereinbarungen: "y" })), "clos").toBe("22023");
    const gl = (await glocken("bea")).filter((x) => !x.zurueckgezogen_am);
    expect(gl.map((x) => [x.quelle_id, x.titel])).toEqual([[`tb:zgp:${G.bea}:konto:${K.bea.sub}`, "Zielgespräch: Protokoll zur Bestätigung"]]);
    expect((await glocken("gf")).filter((x) => !x.zurueckgezogen_am)).toEqual([]);
    for (const x of [...await glocken("bea"), ...await glocken("gf")]) expect(JSON.stringify([x.titel, x.text])).not.toMatch(/Demo|Weiterbildung|Tourenplanung/);
  });

  it("⑥ bestätigen : les Entwicklungsziele convenus naissent sans verdict ; refus · bestätigen d'un autre (GF comprise) → 42501, deux fois → 22023", async () => {
    await schalter(AN);
    const v = await version(G.bea);
    for (const wer of ["gf", "ada", "carl"]) expect(await code(op(wer, { art: "bestaetigen", id: G.bea, version: v })), wer).toBe("42501");
    expect((await zieleLesen("bea")).ziele.filter((z) => z.art === "person")).toEqual([]);
    const g = await op("bea", { art: "bestaetigen", id: G.bea, version: v });
    expect(g).toMatchObject({ status: "bestaetigt", bestaetigt_am: HEUTE });
    expect(g.ziele).toHaveLength(1);
    const z = (await zieleLesen("bea")).ziele.find((x) => x.id === g.ziele[0]);
    expect(z).toMatchObject({ art: "person", profil_id: K.bea.sub, titel: "Demo: Tourenplanung vertiefen", von: HEUTE, bis: "2027-06-30",
      messart: "meilensteine", stand: "offen", ergebnis: null, warum: null, status: "aktiv" });
    expect(z.schritte.map((s) => s.titel)).toEqual(["Demo: Schulung", "Demo: Praxis"]);
    expect((await zieleLesen("gf")).ziele.map((x) => x.id)).toContain(z.id);
    expect((await zieleLesen("carl")).ziele.map((x) => x.id), "un collègue ne lit pas l'Entwicklungsziel").not.toContain(z.id);
    // la personne tient son Stand (E) ; la leitung ne pose jamais un Ergebnis sur un Entwicklungsziel (E)
    expect(await code(zs("bea", [{ art: "stand", ziel_id: z.id, stand: "in_arbeit", version: z.version }]))).toBe("ok");
    expect(await code(zs("gf", [{ art: "abschluss", ziel_id: z.id, ergebnis: "erreicht", version: z.version + 1 }]))).toBe("22023");
    expect(await code(op("bea", { art: "bestaetigen", id: G.bea, version: g.version })), "deux fois").toBe("22023");
    expect(await code(op("bea", { art: "stellungnahme", id: G.bea, version: g.version, text: "x" })), "après bestätigt").toBe("22023");
    expect((await glocken("bea")).filter((x) => !x.zurueckgezogen_am)).toEqual([]);
    expect((await glocken("gf")).filter((x) => !x.zurueckgezogen_am).map((x) => x.titel)).toEqual(["Zielgespräch: Protokoll bestätigt"]);
  });

  it("⑦ Stellungnahme : aucun objectif créé, texte gardé ; refus · texte vide, après 14 jours (nicht bestätigt) → 22023", async () => {
    await schalter(AN);
    await op("gf", { art: "protokoll", id: G.dora, version: await version(G.dora), vereinbarungen: "Demo: Vertretung Abrechnung üben",
      entwicklungsziele: [{ titel: "Demo: Abrechnung lernen", messart: "janein", bis: "2027-05-31" }] });
    const g = await op("gf", { art: "abschliessen", id: G.dora, version: await version(G.dora) });
    expect(await code(op("dora", { art: "stellungnahme", id: G.dora, version: g.version, text: "  " }))).toBe("22023");
    const s = await op("dora", { art: "stellungnahme", id: G.dora, version: g.version, text: "Demo: Ich sehe das Ziel anders." });
    expect(s).toMatchObject({ status: "stellungnahme", stellungnahme: "Demo: Ich sehe das Ziel anders.", ziele: [] });
    expect((await zieleLesen("dora")).ziele.filter((z) => z.art === "person"), "rien n'est convenu").toEqual([]);
    expect((await gespraech("gf", G.dora, K.dora.sub)).stellungnahme).toBe("Demo: Ich sehe das Ziel anders.");
    // Carl : un entretien clos, sans réponse en 14 jours
    await op("gf", { art: "planen", id: G.carl, profil_id: K.carl.sub, datum: "2026-11-20" });
    await op("gf", { art: "protokoll", id: G.carl, version: 1, rueckblick: [{ ziel_id: Z.carlEntw, text: "Demo: läuft" }] });
    await op("gf", { art: "abschliessen", id: G.carl, version: 2 });
    await heuteSetzen("2026-12-05");
    try {
      const c = await gespraech("carl", G.carl);
      expect(c).toMatchObject({ status: "gefuehrt", nicht_bestaetigt: true });
      expect(await code(op("carl", { art: "bestaetigen", id: G.carl, version: 3 })), "après 14 jours").toBe("22023");
      expect(await code(op("carl", { art: "stellungnahme", id: G.carl, version: 3, text: "x" })), "après 14 jours").toBe("22023");
      const u = await uebersicht("gf");
      expect(u.personen.find((p) => p.profil_id === K.carl.sub)).toEqual({ profil_id: K.carl.sub, letztes: "2026-11-20", naechstes: null, status: "nicht_bestaetigt" });
    } finally { await heuteSetzen(HEUTE); }
  });

  it("⑧ absagen (archivé, jamais supprimé) ; Übersicht : des dates et un statut, aucun chiffre ; refus · bureau → 42501", async () => {
    await schalter(AN);
    await op("gf", { art: "planen", id: G.bea2, profil_id: K.bea.sub, datum: "2027-01-15" });
    expect(await code(op("bea", { art: "absagen", id: G.bea2, version: 1 }))).toBe("42501");
    const a = await op("gf", { art: "absagen", id: G.bea2, version: 1 });
    expect(a.status).toBe("abgesagt");
    expect((await eins("select count(*)::int n from public.tagesbericht_zielgespraeche where id = $1 and archiviert_am is not null", [G.bea2])).n).toBe(1);
    expect((await lesen("bea")).gespraeche.map((x) => x.id), "archivé : plus lu").toEqual([G.bea]);
    expect((await glocken("bea")).filter((x) => x.quelle_id.includes(G.bea2) && !x.zurueckgezogen_am)).toEqual([]);
    const u = await uebersicht("gf");
    expect(u.personen.map((p) => p.profil_id)).toEqual([K.bea.sub, K.carl.sub, K.dora.sub]);
    for (const p of u.personen) expect(Object.keys(p).sort()).toEqual(["letztes", "naechstes", "profil_id", "status"]);
    expect(u.personen[0]).toEqual({ profil_id: K.bea.sub, letztes: HEUTE, naechstes: null, status: "bestaetigt" });
    expect(JSON.stringify(u)).not.toContain(K.gf.sub);
    expect((await uebersicht("ada")).darf_planen, "l'Admin lit, n'ouvre pas").toBe(false);
    for (const wer of ["bea", "tom"]) expect(await code(uebersicht(wer)), wer).toBe("42501");
  });

  it("⑨ Brandmauer : aucune référence à une note, un classement, une rémunération, la paie ; colonnes fermées ; aucune FK d'ailleurs ; fichiers client", async () => {
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/notation|bewertung|lohn|pr(ae|ä)mie|bonus|gehalt|koordination|\bscore\b|\brang\b|ranking|\bnote\b|\bstufe\b|sterne/i);
    expect(nu).not.toMatch(/\b(urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    const spalten = async (t) => (await q(`select column_name c from information_schema.columns where table_schema = 'public' and table_name = $1 order by 1`, [t])).map((x) => x.c);
    expect(await spalten("tagesbericht_zielgespraeche")).toEqual(["archiviert_am", "bestaetigt_am", "datum", "erstellt_am", "freigegeben_am",
      "geaendert_am", "gefuehrt_am", "gf_id", "id", "korrekturen", "profil_id", "protokoll", "status", "stellungnahme", "stellungnahme_am",
      "termin_ref", "version", "vorbereitung"]);
    expect(await spalten("tagesbericht_zielgespraech_ziele")).toEqual(["erstellt_am", "gespraech_id", "ziel_id"]);
    const fk = await q(`select c.conrelid::regclass::text von from pg_constraint c
      where c.contype = 'f' and c.confrelid::regclass::text in ('tagesbericht_zielgespraeche', 'public.tagesbericht_zielgespraeche')`);
    for (const x of fk) expect(x.von.replace(/^public\./, ""), x.von).toMatch(/^tagesbericht_/);
    expect((await eins(`select count(*)::int n from pg_trigger t join pg_class c on c.oid = t.tgrelid
      where not t.tgisinternal and c.relname in ('tagesbericht_zielgespraeche', 'tagesbericht_zielgespraech_ziele')`)).n).toBe(0);
    // aucune valeur numérique dans un protocole gardé (toutes lignes)
    for (const r of await q("select protokoll::text p from public.tagesbericht_zielgespraeche")) expect(r.p).not.toMatch(/:\s*-?\d/);
    const wurzel = path.join(process.cwd(), "src", "modules", "tagesbericht");
    for (const f of ["zielgespraech.js", "zielgespraechRepository.js", "components/MeinZielgespraech.jsx", "components/ZielgespraecheTeam.jsx"]) {
      const p = path.join(wurzel, f);
      expect(fs.existsSync(p), f).toBe(true);
      const code_ = fs.readFileSync(p, "utf8").replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "");
      expect(code_, f).not.toMatch(/notation|lohn|pr(ae|ä)mie|bonus|gehalt|koordination|ranking|\bscore\b|bewertung|sterne/i);
      expect(code_, f).not.toMatch(/(from|import)\s*\(?\s*["'][^"']*\/(notation|lohn[^"']*|statistik|koordination|abwesenheit|urlaub)[/"']/i);
    }
  });

  it("⑩ refus · tables et internes en direct → 42501 ; EXECUTE ; RLS ; aucun droit neuf ; rien dans event_log ni app_state", async () => {
    await schalter(AN);
    for (const wer of ["bea", "gf", null]) {
      for (const t of TABELLEN) {
        expect(await code(als(wer, () => q(`select * from public.${t}`))), `${wer} ${t}`).toBe("42501");
        expect(await code(als(wer, () => q(`update public.${t} set erstellt_am = erstellt_am`))), `${wer} ${t}`).toBe("42501");
      }
      for (const f of HELFER) {
        const n = (f.match(/uuid/g) || []).length;
        const arg = f.includes("jsonb") ? `'${K.bea.sub}'::uuid, '{}'::jsonb` : n === 2 ? `'${K.bea.sub}'::uuid, '${Z.dispoQ4}'::uuid` : "";
        expect(await code(als(wer, () => q(`select public.${f.replace(/\(.*\)/, "")}(${arg})`))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const f of RPC) {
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
    }
    for (const t of TABELLEN) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select k.klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    expect(await zaehler()).toEqual(zaehlerVorher);
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state|grant\s+\w+\s+on\s+function[^;]*\bto\s+anon/i);
    // aucune fonction de E ni de B, ni de la Stufe A, n'est redéfinie
    expect(nu).not.toMatch(/create or replace function public\.tagesbericht_(ziele_|zielbezug|messpunkt|hindernis|ziel_json|werktag|dialog_|rueckmeldung|gf_punkt|weitergabe|themen_am|tag_schreiben|lesen\(|team\(|konto\()/);
  });

  it("⑫ aucune fonction de 20261125300000 ne contient 40001 (le conflit de version est PT409, jamais rejoué)", async () => {
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toContain("40001");
    expect(nu).toContain("errcode = 'PT409'");
    for (const f of [...RPC, ...HELFER]) {
      const src = (await eins(`select prosrc s from pg_proc where oid = 'public.${f}'::regprocedure`)).s;
      expect(src, f).not.toContain("40001");
    }
  });

  it("⑪ aller → retour (fonctions parties, tables et objectifs gardés, E et B marchent) → re-aller", async () => {
    await schalter(AN);
    const vorher = await lesen("bea");
    const uVorher = await uebersicht("gf");
    const zeilen = await stand();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("bea"))).toBe("42883");
    expect(await stand(), "tables et valeurs gardées").toEqual(zeilen);
    expect(await code(zieleLesen("bea")), "E marche").toBe("ok");
    expect(await code(rpc("bea", "select public.tagesbericht_dialog_lesen(null, '2026-11-01', '2026-11-20') r")), "la porte B répond (clé dialog AUS)").toBe("42501");
    expect(await code(rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-20') r")), "la base marche").toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    expect(await lesen("bea")).toEqual(vorher);
    expect(await uebersicht("gf")).toEqual(uVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  });
});
