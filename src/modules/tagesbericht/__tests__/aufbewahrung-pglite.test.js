// ============================================================
//  TAGESBERICHT · A+1b — AUFBEWAHRUNG (20261125110000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  les migrations du module jouées APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part ;
//  A+1a (20261125100000) HORS du monde : la purge ne dépend que des tables du lot 1 et du lot 5).
//  EXCEPTION NOMMÉE à « jamais de DELETE » (Q5 du propriétaire). Fiche TB.2 FICHE 2. Données INVENTÉES.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : samedi 05.01.2030.
//   ⓐ refus · bureau, GF (authenticated), anon → 42501 (à blanc comme réel) ; le protocole ne se lit pas en direct
//   ⓑ à blanc par défaut : sans paramètre → ausgefuehrt false, faellig > 0, vorher = nachher, rien effacé, 1 protocole
//   ⓒ refus · Stichtag futur → 22023, aucun protocole
//   ⓒbis refus · Stichtag avant le 01.01.2026 (2025-12-31) → 22023, à blanc comme réel ; 01.01.2026 accepté (A+1c)
//   ⓓ refus · p_ausfuehren sans tagesbericht:aufbewahrung_loeschen (absente, « aus », autre valeur, module seul)
//     → 42501, rien effacé, aucun protocole ; à blanc sans aucune clé (comme avant)
//   ⓓbis refus · tagesbericht:datenschutz = an (et module = an) mais aufbewahrung_loeschen absente → 42501 (A+1c :
//     la clé d'A+1a n'arme plus la purge) ; le texte de la migration ne lit plus tagesbericht:datenschutz
//   ⓔ accepté avec la clé propre tagesbericht:aufbewahrung_loeschen = an (seule, sans datenschutz ni module) ;
//     échéance : Stichtag 01.01.2030 → 31.12.2026 effacé avec ses entrées, 01.01.2027 gardé ; rappels même règle ;
//     vorher − geloescht = nachher ; jours archivés compris ; ⓔbis compte faux → P0001, TOUT annulé
//   ⓕ liste fermée : comptes identiques pour toute autre table (référentiel, event_log, app_state, paie, temps,
//     Urlaub ; protocole + 1 par appel) ; relevé du texte : chaque DELETE vise une des trois tables, ni TRUNCATE ni DROP
//   ⓖ rejeu : second appel réel → geloescht à 0
//   ⓘ verrou (A+1c) : SHARE ROW EXCLUSIVE sur les trois tables pris au réel SEUL ; à blanc, aucun (pg_locks de la
//     transaction, mesuré avant rollback)
//   ⓗ aller → retour (fonction partie, protocole et lignes gardés) → re-aller : à blanc rend les mêmes faellig
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125110000_tagesbericht_aufbewahrung.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125110000_tagesbericht_aufbewahrung_inverse.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql"];
const DATENSCHUTZ = "20261125100000_tagesbericht_datenschutz.sql";
// F2 (20261125280000) lit les tables du lot 1 : hors du monde (son banc : vorschlag-pglite.test.js)
const VORSCHLAG = "20261125280000_tagesbericht_vorschlag.sql";
const LOESCHEN = "tagesbericht:aufbewahrung_loeschen";
// l'étape D (20261125200000) suit le lot 1 : hors du monde (elle lit les tables du lot 1)
const VERTRETUNG = "20261125200000_tagesbericht_vertretung.sql";
const F = "tagesbericht_aufbewahrung_purgen(date,boolean)";
const LISTE = ["tagesbericht_eintraege", "tagesbericht_tage", "tagesbericht_erinnerungen"];
const REFERENZ = ["tagesbericht_funktionen", "tagesbericht_themen", "tagesbericht_zuordnungen", "tagesbericht_personen",
  "tagesbericht_einstellungen", "tagesbericht_signale"];

const uid = (i) => `00000000-0000-4000-8000-0000112511${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbab.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbab.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbab.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
});
const T = { tank: uid(11), ln: uid(12) };
const HEUTE = "2030-01-05";

let db, alleVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const purgen = (wer, stichtag, aus) => als(wer, () => (stichtag === undefined && aus === undefined
  ? q("select public.tagesbericht_aufbewahrung_purgen() r")
  : q("select public.tagesbericht_aufbewahrung_purgen($1, $2) r", [stichtag ?? null, aus ?? null]))).then((r) => r[0].r);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:datenschutz' - 'tagesbericht:aufbewahrung_loeschen') || excluded.value`,
  [JSON.stringify(werte)]);
const anzahl = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const protokolle = () => anzahl("tagesbericht_loeschprotokoll");
const zahlen = async (liste = LISTE) => Object.fromEntries(await Promise.all(liste.map(async (t) => [t, await anzahl(t)])));
/** Le nombre de lignes de CHAQUE table du schéma public (partitions comprises), sauf les trois de la liste fermée. */
async function alleAnderen() {
  const tabellen = (await q(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition order by 1`)).map((x) => x.t);
  const out = {};
  for (const t of tabellen) if (!LISTE.includes(t)) out[t] = await anzahl(t);
  // les bascules de la clé par le banc (app_config) sont journalisées par la maison : hors du compte
  out.event_log = (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n;
  out.event_log_tagesbericht = (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n;
  return out;
}
const tag = async (wer, datum, extra = {}) => (await eins(`insert into public.tagesbericht_tage (profil_id, datum, status, archiviert_am)
  values ($1, $2, 'buero', $3) returning id`, [K[wer].sub, datum, extra.archiviert ? "2029-01-01T00:00:00Z" : null])).id;
const eintrag = (tagId, thema, text) => q("insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt) values ($1, $2, $3)", [tagId, thema, text]);
const erinnerung = (an, tagDatum, extra = {}) => q(`insert into public.tagesbericht_erinnerungen (an_profil, von_profil, tage, tag, kanal, archiviert_am)
  values ($1, $2, $3::date[], $4, $5, $6)`, [K[an].sub, K.gf.sub, [tagDatum], tagDatum, extra.archiviert ? "fehlgeschlagen" : "team",
  extra.archiviert ? "2029-01-01T00:00:00Z" : null]);

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  // D (20261125200000), C (20261125210000), B (20261125220000), G3 (20261125230000) E (20261125240000) et A+3 (20261125310000) lisent les tables du lot 1 : hors du monde (rejouée après la base, elle n'est pas l'objet de ce banc)
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, DATENSCHUTZ, MIG, "20261125120000_tagesbericht_kein_40001.sql", VERTRETUNG, "20261125230000_tagesbericht_lernen.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", VORSCHLAG, "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql"] });   // G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // F2 (280000) hors du monde (intégration TB.2) ; E4 (300000) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int) ; A+2b (330000) hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  // le référentiel (posé en base : il n'est pas l'objet du banc, il doit rester)
  await q("insert into public.tagesbericht_funktionen (id, name) values ('tank', 'Tank'), ('ln', 'LN')");
  await q("insert into public.tagesbericht_themen (id, funktion_id, titel, gueltig_ab) values ($1, 'tank', 'Tankbelege', '2026-01-01'), ($2, 'ln', 'LN schreiben', '2026-01-01')", [T.tank, T.ln]);
  await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis) values ($1, $2, 'tank', 'haupt', '2026-01-01', '2026-12-31'), ($3, $4, 'ln', 'haupt', '2026-01-01', null)",
    [uid(21), K.bea.sub, uid(22), K.carl.sub]);
  await q("insert into public.tagesbericht_personen (profil_id, std_von, std_bis, farbe) values ($1, '08:00', '14:00', 'saphir')", [K.bea.sub]);
  await q("insert into public.tagesbericht_signale (typ, funktion_id, thema_id) values ('banc_signal', 'tank', $1)", [T.tank]);
  // les jours : échus (< 01.01.2027 au Stichtag 2030) et gardés
  const b1 = await tag("bea", "2026-03-02"); await eintrag(b1, T.tank, "Bea Maerz"); await eintrag(b1, T.ln, "Bea LN Maerz");
  const b2 = await tag("bea", "2026-12-31"); await eintrag(b2, T.tank, "Bea Silvester");
  const b3 = await tag("bea", "2026-06-01", { archiviert: true }); await eintrag(b3, T.tank, "Bea archiviert");
  await tag("carl", "2026-05-05");
  const k1 = await tag("bea", "2027-01-01"); await eintrag(k1, T.tank, "Bea Neujahr 2027");
  const k2 = await tag("carl", "2029-12-31"); await eintrag(k2, T.ln, "Carl 2029");
  await erinnerung("bea", "2026-12-31");
  await erinnerung("carl", "2026-04-01", { archiviert: true });
  await erinnerung("bea", "2027-01-01");
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · A+1b · Aufbewahrung (purge Q5)", () => {
  it("⓪ sans la migration : aucune fonction, aucune table de protocole ; puis la migration se joue (rien n'est effacé à la pose)", async () => {
    expect((await eins(`select to_regprocedure('public.${F}')::text p`)).p).toBeNull();
    expect((await eins("select to_regclass('public.tagesbericht_loeschprotokoll')::text t")).t).toBeNull();
    const vorher = await zahlen();
    await spielen(db, MIG);
    expect((await eins(`select to_regprocedure('public.${F}')::text p`)).p).not.toBeNull();
    expect(await zahlen(), "la pose n'efface rien").toEqual(vorher);
    expect(await protokolle()).toBe(0);
    alleVorher = await alleAnderen();
  });

  it("ⓐ refus · bureau, GF (authenticated), anon → 42501, à blanc comme réel ; le protocole ne se lit pas en direct", async () => {
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", [LOESCHEN]: "an" });
    const vorher = await zahlen();
    for (const wer of ["bea", "gf", null]) {
      expect(await code(purgen(wer)), String(wer)).toBe("42501");
      expect(await code(purgen(wer, "2030-01-01", true)), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("select * from public.tagesbericht_loeschprotokoll"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen) values (current_date, current_date, false, '{}')"))), String(wer)).toBe("42501");
    }
    expect(await zahlen()).toEqual(vorher);
    expect(await protokolle()).toBe(0);
    expect(await eins(`select has_function_privilege('anon', 'public.${F}', 'execute') anon,
      has_function_privilege('authenticated', 'public.${F}', 'execute') auth,
      has_function_privilege('service_role', 'public.${F}', 'execute') srv,
      (select prosecdef from pg_proc where oid = 'public.${F}'::regprocedure) def,
      (select proconfig from pg_proc where oid = 'public.${F}'::regprocedure) cfg`))
      .toEqual({ anon: false, auth: false, srv: true, def: true, cfg: ['search_path=""'] });
    expect(await eins(`select c.relrowsecurity rls,
        (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
        has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
        has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
        (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'tagesbericht_loeschprotokoll'`))
      .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
  });

  it("ⓑ à blanc par défaut : sans paramètre → ausgefuehrt false, faellig > 0, vorher = nachher, rien effacé, une ligne de protocole", async () => {
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", [LOESCHEN]: "an" });   // clés allumées : à blanc quand même
    const vorher = await zahlen();
    const r = await purgen("dienst");
    expect(r).toMatchObject({ stichtag: HEUTE, grenze: "2027-01-01", ausgefuehrt: false });
    expect(r.vorher).toEqual(vorher);
    expect(r.nachher).toEqual(vorher);
    expect(r.faellig).toEqual({ tagesbericht_eintraege: 4, tagesbericht_tage: 4, tagesbericht_erinnerungen: 2 });
    expect(r.geloescht).toEqual({ tagesbericht_eintraege: 0, tagesbericht_tage: 0, tagesbericht_erinnerungen: 0 });
    expect(await zahlen(), "rien effacé").toEqual(vorher);
    expect(await protokolle()).toBe(1);
    const p = await eins("select stichtag::text, grenze::text, ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll");
    expect(p).toEqual({ stichtag: HEUTE, grenze: "2027-01-01", ausgefuehrt: false, zahlen: r });
    // p_ausfuehren null = à blanc
    expect((await purgen("dienst", null, null)).ausgefuehrt).toBe(false);
    expect(await zahlen()).toEqual(vorher);
    expect(await protokolle()).toBe(2);
    // le protocole : des nombres seulement (aucun texte, aucun uuid, aucune date de rapport)
    const json = JSON.stringify(await q("select zahlen from public.tagesbericht_loeschprotokoll"));
    expect(json).not.toMatch(/Bea|Carl|0000-4000|2026-|2029-|buero/);
  });

  it("ⓑbis « Nie löschen » (FIX5, M8 point 4) : service_role lit et ajoute au protocole, mais ni UPDATE, ni DELETE, ni TRUNCATE → 42501, les lignes restent", async () => {
    const vorher = await q("select * from public.tagesbericht_loeschprotokoll order by am, id");
    expect(vorher.length, "le protocole a des lignes (ⓑ)").toBeGreaterThan(0);
    for (const sql of [
      "update public.tagesbericht_loeschprotokoll set ausgefuehrt = true",
      "update public.tagesbericht_loeschprotokoll set zahlen = '{}'::jsonb where id = (select min(id::text)::uuid from public.tagesbericht_loeschprotokoll)",
      "delete from public.tagesbericht_loeschprotokoll",
      "truncate public.tagesbericht_loeschprotokoll",
    ]) expect(await code(als("dienst", () => q(sql))), sql).toBe("42501");
    expect(await q("select * from public.tagesbericht_loeschprotokoll order by am, id"), "rien n'a bougé").toEqual(vorher);
    expect(await eins(`select has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'select') sel,
        has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'insert') ins,
        has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'update') upd,
        has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'delete') del,
        has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'truncate') trunc,
        has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'references') ref,
        has_table_privilege('service_role', 'public.tagesbericht_loeschprotokoll', 'trigger') trg`))
      .toEqual({ sel: true, ins: true, upd: false, del: false, trunc: false, ref: false, trg: false });
    // la lecture directe du service_role marche (les autres : 42501, ⓐ)
    expect((await als("dienst", () => q("select count(*)::int n from public.tagesbericht_loeschprotokoll")))[0].n).toBe(vorher.length);
  });

  it("ⓒ refus · Stichtag futur → 22023, aucun protocole", async () => {
    const n = await protokolle();
    expect(await code(purgen("dienst", "2030-01-06"))).toBe("22023");
    expect(await code(purgen("dienst", "2030-01-06", true))).toBe("22023");
    expect(await protokolle()).toBe(n);
  });

  it("ⓒbis refus · Stichtag 2025-12-31 (avant le Tagesbericht) → 22023, à blanc comme réel avec la clé ; 01.01.2026 accepté à blanc", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vorher = await zahlen();
    const n = await protokolle();
    expect(await code(purgen("dienst", "2025-12-31"))).toBe("22023");
    expect(await code(purgen("dienst", "2025-12-31", false))).toBe("22023");
    expect(await code(purgen("dienst", "2025-12-31", true))).toBe("22023");
    expect(await code(purgen("dienst", "1999-01-01", true))).toBe("22023");
    expect(await zahlen(), "rien effacé").toEqual(vorher);
    expect(await protokolle(), "aucun protocole").toBe(n);
    const r = await purgen("dienst", "2026-01-01");   // la borne elle-même : permise (à blanc, rien n'est dû)
    expect(r).toMatchObject({ stichtag: "2026-01-01", grenze: "2023-01-01", ausgefuehrt: false });
    expect(r.faellig).toEqual({ tagesbericht_eintraege: 0, tagesbericht_tage: 0, tagesbericht_erinnerungen: 0 });
    expect(await protokolle()).toBe(n + 1);
    await schalter({});
  });

  it("ⓓ refus · p_ausfuehren sans tagesbericht:aufbewahrung_loeschen (absente, « aus », autre valeur, module seul) → 42501, rien effacé, aucun protocole", async () => {
    const vorher = await zahlen();
    const n = await protokolle();
    for (const werte of [{}, { "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", [LOESCHEN]: "aus" },
      { [LOESCHEN]: "AN" }, { [LOESCHEN]: true }, { [LOESCHEN]: "ja" }, { [LOESCHEN]: null }]) {
      await schalter(werte);
      expect(await code(purgen("dienst", "2030-01-01", true)), JSON.stringify(werte)).toBe("42501");
      expect(await code(purgen("dienst", null, true)), JSON.stringify(werte)).toBe("42501");
    }
    expect(await zahlen()).toEqual(vorher);
    expect(await protokolle()).toBe(n);
    // à blanc, la clé n'est pas exigée (module allumé ou non : seul le service_role compte)
    await schalter({ "tagesbericht:modul": "an" });
    expect((await purgen("dienst")).ausgefuehrt).toBe(false);
    expect(await protokolle()).toBe(n + 1);
  });

  it("ⓓbis refus · tagesbericht:datenschutz = an (module = an) mais aufbewahrung_loeschen absente → 42501, rien effacé, aucun protocole", async () => {
    const vorher = await zahlen();
    const n = await protokolle();
    for (const werte of [{ "tagesbericht:datenschutz": "an" }, { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an" },
      { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", [LOESCHEN]: "aus" }]) {
      await schalter(werte);
      expect(await code(purgen("dienst", "2030-01-01", true)), JSON.stringify(werte)).toBe("42501");
      expect(await code(purgen("dienst", null, true)), JSON.stringify(werte)).toBe("42501");
    }
    expect(await zahlen()).toEqual(vorher);
    expect(await protokolle()).toBe(n);
    // le texte : la purge lit SA clé, plus jamais celle d'A+1a
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/tagesbericht:datenschutz/);
    expect(nu).toMatch(/c\.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'/);
    await schalter({});
  });

  it("ⓔbis refus · compte AVANT / APRÈS faux (une écriture glissée pendant l'effacement) → P0001, TOUT annulé, aucun protocole", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vorher = await zahlen();
    const n = await protokolle();
    await db.exec(`create function public.banc_glisser() returns trigger language plpgsql as $$ begin
        insert into public.tagesbericht_erinnerungen (an_profil, von_profil, tage, tag, kanal, archiviert_am)
        values ('${K.carl.sub}', '${K.gf.sub}', '{2029-12-01}', '2029-12-20', 'fehlgeschlagen', now());
        return null; end $$;
      create trigger banc_glisser after delete on public.tagesbericht_tage for each statement execute function public.banc_glisser();`);
    try {
      expect(await code(purgen("dienst", "2030-01-01", true))).toBe("P0001");
    } finally {
      await db.exec("drop trigger banc_glisser on public.tagesbericht_tage; drop function public.banc_glisser();");
    }
    expect(await zahlen(), "tout est annulé").toEqual(vorher);
    expect(await protokolle()).toBe(n);
  });

  it("ⓔ accepté avec la clé propre aufbewahrung_loeschen = an (seule) ; échéance : Stichtag 01.01.2030 → 31.12.2026 effacé avec ses entrées, 01.01.2027 gardé ; rappels même règle ; jours archivés compris", async () => {
    await schalter({ [LOESCHEN]: "an" });   // ni datenschutz, ni module : la clé propre suffit au service_role
    const vorher = await zahlen();
    const r = await purgen("dienst", "2030-01-01", true);
    expect(r).toMatchObject({ stichtag: "2030-01-01", grenze: "2027-01-01", ausgefuehrt: true });
    expect(r.vorher).toEqual(vorher);
    expect(r.geloescht).toEqual({ tagesbericht_eintraege: 4, tagesbericht_tage: 4, tagesbericht_erinnerungen: 2 });
    expect(r.geloescht).toEqual(r.faellig);
    for (const t of LISTE) expect(r.vorher[t] - r.geloescht[t], t).toBe(r.nachher[t]);
    expect(await zahlen()).toEqual(r.nachher);
    expect((await q("select datum::text d from public.tagesbericht_tage order by 1")).map((x) => x.d)).toEqual(["2027-01-01", "2029-12-31"]);
    expect((await q("select erledigt from public.tagesbericht_eintraege order by 1")).map((x) => x.erledigt)).toEqual(["Bea Neujahr 2027", "Carl 2029"]);
    expect((await q("select tag::text d from public.tagesbericht_erinnerungen order by 1")).map((x) => x.d)).toEqual(["2027-01-01"]);
    const p = await eins("select ausgefuehrt, zahlen from public.tagesbericht_loeschprotokoll where ausgefuehrt");
    expect(p).toEqual({ ausgefuehrt: true, zahlen: r });
  });

  it("ⓕ liste fermée : toute autre table garde son compte (référentiel, event_log, app_state, paie, temps, Urlaub) ; protocole + 1 par appel", async () => {
    const nachher = await alleAnderen();
    const n = nachher.tagesbericht_loeschprotokoll;
    expect(n).toBe(alleVorher.tagesbericht_loeschprotokoll + 5);   // ⓑ ×2, ⓒbis ×1 (01.01.2026 à blanc), ⓓ ×1 (à blanc), ⓔ ×1 ; les refus (ⓐ ⓒ ⓒbis ⓓ ⓓbis ⓔbis) : aucun
    const ohne = (o) => Object.fromEntries(Object.entries(o).filter(([t]) => t !== "tagesbericht_loeschprotokoll"));
    const diff = Object.keys(nachher).filter((t) => nachher[t] !== alleVorher[t]).map((t) => `${t}:${alleVorher[t]}→${nachher[t]}`);
    expect(diff, "seul le protocole bouge").toEqual([`tagesbericht_loeschprotokoll:${alleVorher.tagesbericht_loeschprotokoll}→${n}`]);
    expect(ohne(nachher)).toEqual(ohne(alleVorher));
    for (const t of [...REFERENZ, "event_log", "app_state"]) expect(t in nachher, t).toBe(true);
    for (const t of REFERENZ) expect(nachher[t], t).toBeGreaterThan(0);
    const zeugen = Object.keys(nachher);
    expect(zeugen.filter((t) => /^lohn/.test(t)).length, "tables de paie présentes dans le monde").toBeGreaterThan(5);
    expect(zeugen).toEqual(expect.arrayContaining(["zeitbefunde", "urlaub_konto", "urlaub_buchungen", "lohn_abrechnungen"]));
    // le texte de la migration : chaque DELETE vise une des trois tables ; ni TRUNCATE, ni DROP, ni droit
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    const deletes = [...nu.matchAll(/\bdelete\s+from\s+([a-z0-9_."]+)/gi)].map((m) => m[1]);
    expect(deletes).toEqual(["public.tagesbericht_eintraege", "public.tagesbericht_tage", "public.tagesbericht_erinnerungen"]);
    expect((nu.match(/\bdelete\b/gi) || []).length, "aucun autre DELETE").toBe(3);
    expect(nu).not.toMatch(/\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu).not.toMatch(/\bexecute\s+(format|'|\$)/i);   // aucun SQL dynamique
    expect(nu).toMatch(/grant execute on function public\.tagesbericht_aufbewahrung_purgen\(date, boolean\) to service_role;/);
    expect(nu).not.toMatch(/grant execute[^;]*\b(authenticated|anon)\b/i);
  });

  it("ⓖ rejeu : un second appel réel → geloescht à 0, rien de plus effacé", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vorher = await zahlen();
    const r = await purgen("dienst", "2030-01-01", true);
    expect(r.geloescht).toEqual({ tagesbericht_eintraege: 0, tagesbericht_tage: 0, tagesbericht_erinnerungen: 0 });
    expect(r.faellig).toEqual(r.geloescht);
    expect(await zahlen()).toEqual(vorher);
  });

  it("ⓘ verrou : SHARE ROW EXCLUSIVE sur les trois tables au réel seulement ; à blanc, aucun verrou de ce mode (pg_locks avant rollback)", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const n = await protokolle();
    /** Joue l'appel dans une transaction, relit les verrous de CETTE session sur les trois tables, puis annule tout. */
    async function verrous(aus) {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await db.exec("set local role service_role");
        await q("select public.tagesbericht_aufbewahrung_purgen(null, $1) r", [aus]);
        await db.exec("reset role");
        return (await q(`select c.relname t, l.mode from pg_locks l join pg_class c on c.oid = l.relation
          where l.pid = pg_backend_pid() and l.locktype = 'relation' and l.granted and c.relname = any($1) order by 1, 2`, [LISTE]));
      } finally { await db.exec("rollback"); }
    }
    const blanc = await verrous(false);
    expect(blanc.filter((x) => x.mode === "ShareRowExclusiveLock"), "à blanc : aucun verrou SHARE ROW EXCLUSIVE").toEqual([]);
    expect(blanc.every((x) => x.mode === "AccessShareLock"), JSON.stringify(blanc)).toBe(true);   // les seules lectures
    const reel = await verrous(true);
    expect(reel.filter((x) => x.mode === "ShareRowExclusiveLock").map((x) => x.t).sort(), "réel : les trois tables").toEqual([...LISTE].sort());
    expect(await protokolle(), "tout annulé").toBe(n);
    await schalter({});
  });

  it("ⓗ aller → retour (fonction partie, protocole et lignes gardés) → re-aller : à blanc rend les mêmes faellig", async () => {
    await schalter({});
    // un jour de plus devient échu en 2031 (2027) : à blanc avant / après le retour
    await q("select set_config('tb.heute', '2031-02-01', false)");
    const vor = await purgen("dienst");
    expect(vor.faellig).toEqual({ tagesbericht_eintraege: 1, tagesbericht_tage: 1, tagesbericht_erinnerungen: 1 });
    const prot = await q("select * from public.tagesbericht_loeschprotokoll order by am, id");
    const daten = await zahlen();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    expect((await eins(`select to_regprocedure('public.${F}')::text p`)).p).toBeNull();
    expect(await code(purgen("dienst"))).toBe("42883");
    expect(await q("select * from public.tagesbericht_loeschprotokoll order by am, id"), "le protocole reste").toEqual(prot);
    expect(await zahlen(), "les lignes restent").toEqual(daten);
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await q("select * from public.tagesbericht_loeschprotokoll order by am, id")).toEqual(prot);
    const nach = await purgen("dienst");
    expect(nach.faellig).toEqual(vor.faellig);
    expect(nach.vorher).toEqual(vor.vorher);
    expect(await zahlen()).toEqual(daten);
    await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  });
});
