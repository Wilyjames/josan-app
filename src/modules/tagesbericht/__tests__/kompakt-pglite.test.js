// ============================================================
//  TAGESBERICHT · KOMPAKT — le Geplant DU JOUR (20261126100000, clé tagesbericht:kompakt) sous un vrai Postgres (PGlite).
//  Le monde : toutes les migrations du dépôt SAUF la nôtre ; des jours écrits AVANT elle (le passé) ; puis la nôtre.
//  Données INVENTÉES, rôles seulement. ROUGE sans le lot : la migration et l'inverse n'existent pas.
//   ① clé AUS (absente) : le passé et le JSON d'hier au bit près (lesen, auskunft) ; un envoi d'hier rend les mêmes
//      clés ; un texte de Geplant du jour → 42501, rien écrit ; null passe
//   ② clé AN : écrire puis relire le Geplant du jour (lesen, auskunft) ; un envoi SANS la clé « geplant » le garde ;
//      le changer laisse le FAIT dans korrekturen, jamais le contenu ; jour futur, longueur, type → 22023 ; rejeu identique
//   ③ un jour ANCIEN garde ses Geplant / Zielbezug par Aufgabe (version et geaendert_am inchangés, relus tels quels)
//   ④ Schwärzen (Art. 17) : « geplant » sans tâche efface le Geplant du jour ; sans lui, le refus d'hier
//   ⑤ le texte : SECURITY DEFINER, search_path '', droits ; aucun DELETE ; les blocs de l'inverse = les corps d'avant
//   ⑥ aller → retour (md5 du prosrc + ACL à l'octet, colonne gardée si elle porte des données, retirée sinon) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261126100000_tagesbericht_kompakt.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261126100000_tagesbericht_kompakt_inverse.sql");
const BASIS = path.join(ROOT, "supabase", "migrations", "20261124210000_tagesbericht_basis.sql");
const FIX6 = path.join(ROOT, "supabase", "migrations", "20261125120000_tagesbericht_kein_40001.sql");
const FUNKTIONEN = ["tagesbericht_tag_json(uuid)", "tagesbericht_tag_schreiben(date,jsonb,integer)",
  "tagesbericht_text_schwaerzen(uuid,date,uuid,text,integer)", "tagesbericht_tag_erfasst(uuid)", "tagesbericht_team(date,date)"];
const ERINNERUNG = path.join(ROOT, "supabase", "migrations", "20261124230000_tagesbericht_erinnerung.sql");

const uid = (i) => `00000000-0000-4000-8000-0000112610${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:  { sub: uid(1), email: "leitung-a@tbkp.test", role: "disposition", drole: "chefin",     name: "Leitung A" },
  bea: { sub: uid(2), email: "person-b@tbkp.test",  role: "disposition", drole: "verwaltung", name: "Person B" },
});
const T = { tank: uid(11), akte: uid(12) };
const SCHLUESSEL = ["tagesbericht:modul", "tagesbericht:datenschutz", "tagesbericht:kompakt"];

let db, TAG, J, vorher, altLesen, altAuskunft, altZeile, altAntwort;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - ${SCHLUESSEL.map((k) => `'${k}'`).join(" - ")})
    || excluded.value`, [JSON.stringify(werte)]);
const schreiben = (wer, datum, t, version = null) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const lesen = (wer, von, bis) => rpc(wer, "select public.tagesbericht_lesen(null, $1, $2) r", [von, bis]);
const auskunft = (wer, jahr) => rpc(wer, "select public.tagesbericht_auskunft($1::int) r", [jahr]);
const schwaerzen = (wer, datum, thema, feld, version) =>
  rpc(wer, "select public.tagesbericht_text_schwaerzen(null, $1, $2, $3, $4) r", [datum, thema, feld, version]);
const tagVon = (bericht, datum) => (bericht.tage || []).find((g) => g.datum === datum);
const lies = (p) => fs.readFileSync(p, "utf8");
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const stand = async () => q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl, p.prosecdef s, p.proconfig::text c
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'tagesbericht%' order by 1`);
const spalten = async () => q(`select column_name, data_type, is_nullable from information_schema.columns
  where table_schema = 'public' and table_name = 'tagesbericht_tage' order by ordinal_position`);
const ohneZeit = (x) => JSON.parse(JSON.stringify(x), (k, v) => (k === "geaendert_am" ? "·" : v));
/** Le bloc « create or replace function public.<name>( … » jusqu'à la ligne « grant execute on function public.<sig> » comprise. */
const block = (sql, name, sig) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(${sig})`, a);
  return sql.slice(a, sql.indexOf("\n", g) + 1);
};

beforeAll(async () => {
  // P1 (24.12) : + 20261223600000, qui repose l'écriture d'un jour en partant du corps de MIG, et 20261223149100, qui greffe sa lecture dans tagesbericht_team
  db = await weltAufbauen({ ohne: [MIG, "20261223600000_tagesbericht_voraus_zuruecknehmen.sql", "20261223149100_planspiel_alles_lesen_1_1223.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql"] });   // intégration M9 : le monde d’AVANT 100000 dans l’ordre de pose (110000, 120000, 200000, 210000 et 230000 viennent après)
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, $3, $4, $5, true)",
      [k.sub, k.email, k.role, k.drole, k.name]);
  }
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an" });
  TAG = await eins(`select (public.tagesbericht_heute() - 3)::text alt, (public.tagesbericht_heute() - 2)::text a,
    (public.tagesbericht_heute() - 1)::text b, public.tagesbericht_heute()::text h, (public.tagesbericht_heute() + 3)::text z`);
  J = Number(TAG.alt.slice(0, 4));
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.akte, funktion_id: "tank", titel: "Akten ablegen", position: 2, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ])]);
  // le PASSÉ : un jour écrit avant le lot, avec Geplant et Zielbezug par Aufgabe
  await schreiben("bea", TAG.alt, { status: "buero", von: "08:00", bis: "16:00", eintraege: [
    { thema_id: T.tank, erledigt: "Belege geprüft", geplant: "Rest morgen", zielbezug: "Quote halten · Drucker kaputt" },
    { thema_id: T.akte, erledigt: "abgelegt", geplant: "Archiv Freitag" }] });
  // la réponse d'hier à un envoi d'hier (jour neuf), avant le lot
  altAntwort = await schreiben("bea", TAG.a, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "vorher" }] });
  vorher = await stand();
  altLesen = await lesen("bea", TAG.alt, TAG.h);
  altAuskunft = await auskunft("bea", J);
  altZeile = await eins("select version, geaendert_am::text g from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.alt]);
  await spielen(MIG_PFAD);
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("kompakt · 20261126100000 — le Geplant du jour", () => {
  it("① clé AUS : le passé et le JSON d'hier au bit près ; un texte de Geplant du jour est refusé, rien écrit", async () => {
    expect(JSON.stringify(await lesen("bea", TAG.alt, TAG.h))).toBe(JSON.stringify(altLesen));
    expect(JSON.stringify(await auskunft("bea", J))).toBe(JSON.stringify(altAuskunft));
    const neu = await schreiben("bea", TAG.b, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "vorher" }] });
    expect(Object.keys(neu).sort()).toEqual(Object.keys(altAntwort).sort());
    expect(neu).not.toHaveProperty("geplant");
    expect(await meldung(schreiben("bea", TAG.b, { status: "buero", geplant: "Morgen: Akten",
      eintraege: [{ thema_id: T.tank, erledigt: "vorher" }] }, neu.version)))
      .toBe("42501 Geplant des Tages ist ausgeschaltet");
    const z = await eins("select version, geplant from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.b]);
    expect(z).toEqual({ version: neu.version, geplant: null });
    // null (vider) passe, sans rien changer : rejeu identique, même version
    const nul = await schreiben("bea", TAG.b, { status: "buero", geplant: null, eintraege: [{ thema_id: T.tank, erledigt: "vorher" }] }, neu.version);
    expect(nul.version).toBe(neu.version);
    expect(nul).not.toHaveProperty("geplant");
  });

  it("② clé AN : écrire et relire le Geplant du jour ; absent = gardé ; changé = le fait seul ; refus nommés", async () => {
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:kompakt": "an" });
    const t1 = await schreiben("bea", TAG.h, { status: "buero", geplant: "  - Akten Freitag\n- Belege Montag  ",
      eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }, { thema_id: T.akte, erledigt: "abgelegt" }] });
    expect(t1.geplant).toBe("- Akten Freitag\n- Belege Montag");
    expect(t1.eintraege.map((e) => [e.geplant, e.zielbezug])).toEqual([[null, null], [null, null]]);
    const gelesen = tagVon(await lesen("bea", TAG.h, TAG.h), TAG.h);
    expect(gelesen.geplant).toBe("- Akten Freitag\n- Belege Montag");
    expect(tagVon(await auskunft("bea", J), TAG.h).geplant).toBe("- Akten Freitag\n- Belege Montag");
    // un envoi d'hier (sans la clé « geplant ») le garde
    const t2 = await schreiben("bea", TAG.h, { status: "homeoffice", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }, t1.version);
    expect(t2.geplant).toBe("- Akten Freitag\n- Belege Montag");
    // rejeu identique : même version
    const t3 = await schreiben("bea", TAG.h, { status: "homeoffice", geplant: "- Akten Freitag\n- Belege Montag",
      eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }, t2.version);
    expect(t3.version).toBe(t2.version);
    // le changer : le FAIT dans korrekturen, jamais le contenu
    const t4 = await schreiben("bea", TAG.h, { status: "homeoffice", geplant: "Akten Montag",
      eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }, t3.version);
    expect(t4.geplant).toBe("Akten Montag");
    const korr = (await eins("select korrekturen k from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.h])).k;
    const g = korr.filter((x) => x.feld === "geplant");
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ feld: "geplant", art: "text_geaendert" });
    expect(JSON.stringify(korr)).not.toMatch(/Akten Freitag/);
    // refus nommés, rien écrit
    expect(await meldung(schreiben("bea", TAG.z, { status: "urlaub", geplant: "Urlaub planen" })))
      .toBe("22023 Im Voraus nur Urlaub oder Frei, ohne Uhrzeit und ohne Text");
    expect(await meldung(schreiben("bea", TAG.h, { status: "homeoffice", geplant: "x".repeat(20001) }, t4.version)))
      .toBe("22023 geplant: höchstens 20000 Zeichen");
    expect(await meldung(schreiben("bea", TAG.h, { status: "homeoffice", geplant: 7 }, t4.version))).toBe("22023 geplant: Text erwartet");
    expect((await eins("select geplant from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.h])).geplant).toBe("Akten Montag");
    // vider : null
    const t5 = await schreiben("bea", TAG.h, { status: "homeoffice", geplant: "", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }, t4.version);
    expect(t5).not.toHaveProperty("geplant");
    const t6 = await schreiben("bea", TAG.h, { status: "homeoffice", geplant: "Akten Montag", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }, t5.version);
    // la clé repasse AUS : le texte INCHANGÉ (un client resté ouvert) passe, un texte neuf est refusé, rien écrit
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an" });
    const t7 = await schreiben("bea", TAG.h, { status: "buero", geplant: "Akten Montag", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }, t6.version);
    expect(t7.geplant).toBe("Akten Montag");
    expect(await meldung(schreiben("bea", TAG.h, { status: "buero", geplant: "Akten Dienstag" }, t7.version))).toBe("42501 Geplant des Tages ist ausgeschaltet");
    expect((await eins("select geplant from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.h])).geplant).toBe("Akten Montag");
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:kompakt": "an" });
  });

  it("③ un jour ANCIEN garde ses Geplant / Zielbezug par Aufgabe, jamais réécrit", async () => {
    const z = await eins("select version, geaendert_am::text g, geplant from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.alt]);
    expect(z).toEqual({ ...altZeile, geplant: null });
    const alt = tagVon(await lesen("bea", TAG.alt, TAG.alt), TAG.alt);
    expect(alt).toEqual(tagVon(altLesen, TAG.alt));
    expect(alt.eintraege.map((e) => e.geplant)).toEqual(expect.arrayContaining(["Rest morgen", "Archiv Freitag"]));
    expect(alt.eintraege.some((e) => e.zielbezug === "Quote halten · Drucker kaputt")).toBe(true);
    expect(alt).not.toHaveProperty("geplant");
  });

  it("④ Schwärzen : « geplant » sans tâche efface le Geplant du jour ; sans lui, le refus d'hier", async () => {
    expect(await meldung(schwaerzen("bea", TAG.alt, null, "geplant", altZeile.version))).toBe("22023 Schwärzen: Feld ungültig");
    const v = (await eins("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.h])).version;
    const r = await schwaerzen("bea", TAG.h, null, "geplant", v);
    expect(r).not.toHaveProperty("geplant");
    expect(r.version).toBe(v + 1);
    const korr = (await eins("select korrekturen k from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.h])).k;
    expect(korr[korr.length - 1]).toMatchObject({ art: "geschwaerzt", feld: "geplant", thema_id: null, durch: "selbst" });
    // le Geplant d'une Aufgabe se noircit comme hier
    const a = await schwaerzen("bea", TAG.alt, T.tank, "geplant", altZeile.version);
    expect(a.eintraege.find((e) => e.thema_id === T.tank).geplant).toBeNull();
  });

  it("⑤ le texte : DEFINER, search_path '', droits ; aucun DELETE ; l'inverse rend les corps d'avant mot pour mot", async () => {
    const nach = await stand();
    for (const sig of FUNKTIONEN) {
      const n = nach.find((x) => x.sig === sig), v = vorher.find((x) => x.sig === sig);
      expect(n.s, sig).toBe(true);
      expect(n.c, sig).toBe('{"search_path=\\"\\""}');
      expect(n.acl, sig).toBe(v.acl);
      expect(n.m, sig).not.toBe(v.m);
    }
    const an = nach.find((x) => x.sig === "tagesbericht_kompakt_an()");
    expect(an.s).toBe(true);
    expect(an.acl).not.toMatch(/authenticated=|anon=|^\{=X/);
    // seules nos trois fonctions changent, une naît
    expect(nach.filter((x) => !vorher.some((v) => v.sig === x.sig && v.m === x.m)).map((x) => x.sig).sort())
      .toEqual([...FUNKTIONEN, "tagesbericht_kompakt_an()"].sort());
    const mig = lies(MIG_PFAD), inv = lies(INVERSE);
    expect(mig).not.toMatch(/\bdelete\s+from\b/i);
    expect(inv).not.toMatch(/\bdelete\s+from\b/i);
    expect(block(inv, "tagesbericht_tag_json", "uuid")).toBe(block(lies(BASIS), "tagesbericht_tag_json", "uuid"));
    expect(block(inv, "tagesbericht_tag_schreiben", "date, jsonb, int")).toBe(block(lies(FIX6), "tagesbericht_tag_schreiben", "date, jsonb, int"));
    expect(block(inv, "tagesbericht_text_schwaerzen", "uuid, date, uuid, text, int"))
      .toBe(block(lies(FIX6), "tagesbericht_text_schwaerzen", "uuid, date, uuid, text, int"));
    expect(block(inv, "tagesbericht_tag_erfasst", "uuid")).toBe(block(lies(ERINNERUNG), "tagesbericht_tag_erfasst", "uuid"));
    expect(block(inv, "tagesbericht_team", "date, date")).toBe(block(lies(BASIS), "tagesbericht_team", "date, date"));
  });

  it("⑤bis R2 (k97p) : un jour qui n'a QUE le Geplant du jour est saisi — tag_erfasst, soll_tage, nachgetragen, team", async () => {
    const d = (await eins(`select max(x)::date::text d from generate_series(public.tagesbericht_heute() - 20, public.tagesbericht_heute() - 8, interval '1 day') x
      where extract(isodow from x) < 6 and not (x::date = any (public.tagesbericht_feiertage_rp(extract(year from x)::int)))`)).d;
    const r = await schreiben("bea", d, { status: null, geplant: "Nur der Plan", eintraege: [] });
    expect(r.geplant).toBe("Nur der Plan");
    expect(r.nachgetragen).toBe(true);                                   // v_nach : le jour DEVIENT saisi, > 7 jours après
    const id = (await eins("select id from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, d])).id;
    expect((await eins("select public.tagesbericht_tag_erfasst($1) e", [id])).e).toBe(true);
    expect((await eins("select erfasst from public.tagesbericht_soll_tage($1, $2, $2) where datum = $2", [K.bea.sub, d])).erfasst).toBe(true);
    const team = await rpc("gf", "select public.tagesbericht_team($1, $1) r", [d]);
    const t = team.personen.find((p) => p.profil_id === K.bea.sub).tage.find((x) => x.datum === d);
    expect(t).toMatchObject({ n_erledigt: 0, n_geplant: 1, n_ziel: 0 });
    // v_war_erfasst : le jour était déjà saisi par son seul Geplant — ajouter un texte ne le rend pas « nachgetragen » une 2e fois
    const r2 = await schreiben("bea", d, { status: null, geplant: "Nur der Plan", eintraege: [{ thema_id: T.tank, erledigt: "doch was" }] }, r.version);
    expect(r2.nachgetragen).toBe(true);
    const k = (await eins("select korrekturen k from public.tagesbericht_tage where id = $1", [id])).k;
    expect(k).toEqual([]);
    // vidé : plus saisi (rien d'autre), le compte d'hier
    const r3 = await schreiben("bea", d, { status: null, geplant: null, eintraege: [{ thema_id: T.tank, erledigt: null }] }, r2.version);
    expect(r3).not.toHaveProperty("geplant");
    expect((await eins("select public.tagesbericht_tag_erfasst($1) e", [id])).e).toBe(false);
  });

  it("⑥ aller → retour (corps et droits à l'octet ; la colonne reste tant qu'elle porte des données) → re-aller", async () => {
    const spaltenVorher = (await spalten()).filter((s) => s.column_name !== "geplant");
    await db.query("update public.tagesbericht_tage set geplant = 'Daten' where profil_id = $1 and datum = $2", [K.bea.sub, TAG.h]);
    await spielen(INVERSE);
    expect(await stand()).toEqual(vorher);
    expect((await spalten()).map((s) => s.column_name)).toContain("geplant");   // donnée présente : la colonne reste
    expect(JSON.stringify(await lesen("bea", TAG.alt, TAG.alt))).not.toMatch(/"geplant":"Daten"/);
    await spielen(MIG_PFAD);
    expect(tagVon(await lesen("bea", TAG.h, TAG.h), TAG.h).geplant).toBe("Daten");
    // sans donnée : la colonne part, le schéma d'avant
    await db.query("update public.tagesbericht_tage set geplant = null");
    await spielen(INVERSE);
    expect(await stand()).toEqual(vorher);
    expect(await spalten()).toEqual(spaltenVorher);
    await spielen(MIG_PFAD);
    expect((await spalten()).map((s) => s.column_name)).toContain("geplant");
    expect(ohneZeit(await schreiben("bea", TAG.b, { status: "buero", geplant: "wieder", eintraege: [{ thema_id: T.tank, erledigt: "vorher" }] },
      (await eins("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, TAG.b])).version)).geplant).toBe("wieder");
  });
});
