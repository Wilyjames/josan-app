// ============================================================
//  TAGESBERICHT · D5 — FRISTEN (20261126120000) sous un vrai Postgres (PGlite).
//  Le monde : TOUTES les migrations du dépôt sauf la nôtre (la chaîne posée : D1, le calendrier RP, l'Auskunft de
//  380000, la purge de 430000), puis la nôtre. Jour de Berlin FIXÉ par le banc (tagesbericht_heute() relit
//  `tb.heute`) : mercredi 25.11.2026. Données INVENTÉES, des rôles seulement.
//   ⓪ gardes : sans D1 / sans l'Auskunft de 380000 / sans la purge de 430000 → P0001, rien posé (transaction) ;
//     la migration ne redéfinit rien d'autre que l'Auskunft et la purge (toute autre fonction intacte)
//   ① clé AUS (fristen absente, « aus », fristen « an » sans module) → 42501 partout, rien écrit
//   ② refus nommés, un banc par garde (message exact) : anon, Mitarbeiter, compte inactif, sans ligne profiles → 42501 ; compte bureau sur les RPC de la leitung → 42501
//   ③ règles (leitung) : poser, rejeu, changer (version, korrekturen sans uuid), PT409, archiver, liste fermée (22023)
//   ④ qui voit : le titulaire présent ; le remplaçant SEULEMENT le jour où il porte la fonction ; le titulaire absent
//     ne voit rien ; fonction partagée (premier titulaire, puis l'autre quand il est absent) ; Werktag précédent
//   ⑤ erledigen : porteur du jour seul (42501 sinon), jour d'échéance (22023), fenêtre (22023), rejeu, zurück =
//     archivage (jamais de DELETE), zurück d'autrui 42501
//   ⑥ semaine de la leitung : par fonction, erledigt / offen / ueberfaellig, ungedeckt ; AUCUN profil
//   ⑦ client = serveur : fériés RP et échéances 2026–2030 (fristen.js ↔ tagesbericht_frist_termine), liste fermée
//   ⑧ Auskunft (Art. 15) : sans exécution = le JSON d'avant au bit près ; avec : + frist_erledigungen (les siennes)
//   ⑨ purge (Q5) : la table dans la liste fermée (à blanc compté, réel effacé, règle gardée)
//   ⑩ aller → retour (corps de 380000 et 430000 À L'OCTET, md5 + ACL ; blocs identiques aux fichiers) → re-aller
//   ⑪ jamais le code de sérialisation, droits, ni event_log ni app_state, aucune table de paie
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { feiertageRP, fristTermine, regelNorm } from "../fristen.js";

const MIG = "20261126120000_tagesbericht_fristen.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261126120000_tagesbericht_fristen_inverse.sql");
const M380 = path.join(process.cwd(), "supabase", "migrations", "20261125380000_tagesbericht_auskunft_zielgespraech.sql");
const M430 = path.join(process.cwd(), "supabase", "migrations", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql");
const lies = (p) => fs.readFileSync(p, "utf8");

const uid = (i) => `00000000-0000-4000-8000-0000112610${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbfr.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbfr.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
  carl: { sub: uid(3), email: "person-c@tbfr.test",  role: "disposition", drole: "lnb",        name: "Person C",  aktiv: true },
  dora: { sub: uid(4), email: "person-d@tbfr.test",  role: "disposition", drole: "verwaltung", name: "Person D",  aktiv: true },
  mia:  { sub: uid(5), email: "person-m@tbfr.test",  role: "mitarbeiter", maId: "m-tbfr",      name: "Person M",  aktiv: true },
  ina:  { sub: uid(6), email: "person-i@tbfr.test",  role: "disposition", drole: "verwaltung", name: "Person I",  aktiv: false },
  otto: { sub: uid(7), email: "person-o@tbfr.test",  ohneProfil: true,                         name: "Person O" },   // auth.users seul
});
const T = { ust: uid(40), post: uid(41), kasse: uid(42), alt: uid(43) };
const HEUTE = "2026-11-25";   // mercredi
const AN = { "tagesbericht:modul": "an", "tagesbericht:fristen": "an", "tagesbericht:datenschutz": "an" };
const NEU = ["tagesbericht_fristen_an()", "tagesbericht_fristen_konto()", "tagesbericht_frist_zahl(jsonb,integer,integer)",
  "tagesbericht_frist_regel(jsonb)", "tagesbericht_frist_werktag(date)", "tagesbericht_frist_termine(jsonb,date,date)",
  "tagesbericht_frist_faelle(date,date)", "tagesbericht_frist_json(uuid)", "tagesbericht_fristen_lesen()",
  "tagesbericht_frist_erledigen(uuid,date,boolean)", "tagesbericht_frist_regeln()", "tagesbericht_frist_schreiben(jsonb,integer)",
  "tagesbericht_fristen_woche(date)"];
const RPC = ["tagesbericht_fristen_lesen()", "tagesbericht_frist_erledigen(uuid,date,boolean)", "tagesbericht_frist_regeln()",
  "tagesbericht_frist_schreiben(jsonb,integer)", "tagesbericht_fristen_woche(date)"];

let db, vorProsrc, vorAlle, garden, auskunftVor, protoVor;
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
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const codeVon = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul'
    - 'tagesbericht:fristen' - 'tagesbericht:datenschutz' - 'tagesbericht:aufbewahrung_loeschen' - 'tagesbericht:vertretung') || excluded.value`,
[JSON.stringify(werte)]);
const heute = (d) => q("select set_config('tb.heute', $1, false)", [d]);
const lesen = (wer) => rpc(wer, "select public.tagesbericht_fristen_lesen() r");
const erledigen = (wer, frist, datum, zurueck) => rpc(wer, zurueck === undefined
  ? "select public.tagesbericht_frist_erledigen($1::uuid, $2::date) r"
  : "select public.tagesbericht_frist_erledigen($1::uuid, $2::date, $3) r", zurueck === undefined ? [frist, datum] : [frist, datum, zurueck]);
const regeln = (wer) => rpc(wer, "select public.tagesbericht_frist_regeln() r");
const schreiben = (wer, frist, version = null) =>
  rpc(wer, "select public.tagesbericht_frist_schreiben($1::jsonb, $2) r", [frist === undefined ? null : JSON.stringify(frist), version]);
const woche = (wer, von) => rpc(wer, "select public.tagesbericht_fristen_woche($1::date) r", [von]);
const auskunft = (wer) => rpc(wer, "select public.tagesbericht_auskunft() r");
const prosrcMd5 = async (sig) => (await eins("select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure($1)", [sig])) ?? null;
const termineServer = (regel, von, bis) => eins("select public.tagesbericht_frist_termine($1::jsonb, $2::date, $3::date)::text[] t",
  [JSON.stringify(regel), von, bis]).then((r) => r.t);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const block = (sql, name) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(`, a);
  return sql.slice(a, sql.indexOf("\n", g) + 1);
};
/** La migration dans une transaction annulée : ce qu'elle lève, et ce qui reste après l'annulation. */
async function gardeProbe(vorbereiten) {
  await db.exec("begin");
  let fehler;
  try {
    await db.exec(vorbereiten);
    fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  } finally { await db.exec("rollback"); }
  return fehler;
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG, "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql"] });   // intégration M9 : 200000 vient après dans l’ordre de pose
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    if (!k.ohneProfil) await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heute(HEUTE);
  // le référentiel (avant la migration : l'Auskunft d'avant se lit sur les MÊMES données)
  await q(`insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('buch', 'Buchhaltung', 1, false),
    ('post', 'Post', 2, false), ('kasse', 'Kasse', 3, true)`);
  await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values
    ($1, 'buch', 'Umsatzsteuer', 1, '2026-01-01'), ($2, 'post', 'Postausgang', 1, '2026-01-01'),
    ($3, 'kasse', 'Kassenabschluss', 1, '2026-01-01')`, [T.ust, T.post, T.kasse]);
  await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab, archiviert_am) values
    ($1, 'buch', 'Alt', 2, '2026-01-01', now())`, [T.alt]);
  const z = (i, wer, f, art, rang = null, ab = "2026-01-01") => q(`insert into public.tagesbericht_zuordnungen
    (id, profil_id, funktion_id, art, gueltig_ab, rang) values ($1, $2, $3, $4, $5, $6)`, [uid(20 + i), K[wer].sub, f, art, ab, rang]);
  await z(1, "bea", "buch", "haupt"); await z(2, "carl", "buch", "vertretung", 1);
  await z(3, "dora", "post", "haupt");
  await z(4, "bea", "kasse", "haupt"); await z(5, "dora", "kasse", "haupt", null, "2026-02-01");
  // bea absente le vendredi 27.11 (une fenêtre de D1, posée telle quelle : aucun motif)
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-11-27', '2026-11-27', 'selbst')`,
    [uid(30), K.bea.sub]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an" });
  auskunftVor = { bea: await auskunft("bea"), carl: await auskunft("carl") };
  vorProsrc = { auskunft: await prosrcMd5("public.tagesbericht_auskunft(int)"),
    purgen: await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)") };
  vorAlle = await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`);
  // ⓪ les gardes : chaque prérequis retiré DANS une transaction annulée
  garden = {
    d1: await gardeProbe("drop function public.tagesbericht_traeger_am(text, date) cascade;"),
    rp: await gardeProbe("drop function public.tagesbericht_feiertage_rp(int) cascade;"),
    auskunft: await gardeProbe(ohneSupabaseExtension(block(lies(path.join(process.cwd(), "supabase", "migrations", "20261125350000_tagesbericht_auskunft_vorschlag.sql")), "tagesbericht_auskunft"))),
    purge: await gardeProbe(ohneSupabaseExtension(block(lies(path.join(process.cwd(), "supabase", "migrations", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql")), "tagesbericht_aufbewahrung_purgen"))),
  };
  garden.reste = await eins(`select to_regclass('public.tagesbericht_fristen') t, to_regprocedure('public.tagesbericht_fristen_lesen()') l,
    (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.tagesbericht_auskunft(int)')) a`);
  protoVor = (await eins("select count(*)::int n from public.tagesbericht_loeschprotokoll")).n;
  await spielen(db, MIG);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("⓪ les gardes et le périmètre", () => {
  it("sans D1, sans le calendrier RP, sans l'Auskunft de 380000, sans la purge de 430000 : P0001 nommé, rien posé", () => {
    expect(garden.d1).toMatch(/^P0001 D1 \(20261125200000_tagesbericht_vertretung\) doit être posée avant 20261126120000/);
    expect(garden.rp).toMatch(/^P0001 20261124230000_tagesbericht_erinnerung doit être posée avant 20261126120000/);
    expect(garden.auskunft).toMatch(/^P0001 20261125380000_tagesbericht_auskunft_zielgespraech doit être posée avant/);
    expect(garden.purge).toMatch(/^P0001 20261125430000_tagesbericht_purge_ablauf_verlauf doit être posée avant/);
    expect(garden.reste).toEqual({ t: null, l: null, a: vorProsrc.auskunft.m });
  });
  it("hors de l'Auskunft et de la purge, AUCUNE fonction d'avant ne change (corps, droits) ; les 13 neuves existent", async () => {
    const nach = new Map((await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`)).map((r) => [r.sig, r]));
    for (const v of vorAlle) {
      if (/^tagesbericht_(auskunft|aufbewahrung_purgen)\(/.test(v.sig)) continue;
      expect(nach.get(v.sig), v.sig).toEqual(v);
    }
    const neu = [...nach.keys()].filter((s) => !vorAlle.some((v) => v.sig === s)).map((s) => s.replace(/^public\./, ""));
    expect(neu.sort()).toEqual([...NEU].sort());
  });
});

describe("① clé AUS : 42501 partout, rien écrit", () => {
  for (const [nom, karte] of [["fristen absente", { "tagesbericht:modul": "an" }], ["fristen « aus »", { "tagesbericht:modul": "an", "tagesbericht:fristen": "aus" }],
    ["fristen « an » sans module", { "tagesbericht:fristen": "an" }], ["autre valeur", { "tagesbericht:modul": "an", "tagesbericht:fristen": "true" }]]) {
    it(nom, async () => {
      await schalter(karte);
      const vor = (await eins("select count(*)::int n from public.tagesbericht_fristen")).n;
      expect(await codeVon(lesen("bea"))).toBe("42501");
      expect(await codeVon(erledigen("bea", uid(99), HEUTE))).toBe("42501");
      expect(await codeVon(regeln("gf"))).toBe("42501");
      expect(await codeVon(schreiben("gf", { thema_id: T.ust, regel: { art: "monatlich", tag: 10 } }))).toBe("42501");
      expect(await codeVon(woche("gf", "2026-11-23"))).toBe("42501");
      expect((await eins("select count(*)::int n from public.tagesbericht_fristen")).n).toBe(vor);
      await schalter(AN);
    });
  }
});

describe("② refus nommés", () => {
  // Les cinq RPC pour une personne : « code message » de chacune. Le message exact nomme la garde qui refuse,
  // si bien que chaque banc ROUGIT quand on retire SA garde (une autre garde plus loin refuserait autrement).
  const fuenf = async (wer) => ({
    lesen: await meldung(lesen(wer)),
    regeln: await meldung(regeln(wer)),
    schreiben: await meldung(schreiben(wer, { thema_id: T.ust, regel: { art: "monatlich", tag: 10 } })),
    woche: await meldung(woche(wer, "2026-11-23")),
    erledigen: await meldung(erledigen(wer, uid(99), HEUTE)),
  });
  const alle = (f) => ({ lesen: f("tagesbericht_fristen_lesen"), regeln: f("tagesbericht_frist_regeln"),
    schreiben: f("tagesbericht_frist_schreiben"), woche: f("tagesbericht_fristen_woche"), erledigen: f("tagesbericht_frist_erledigen") });
  const ohneZeile = async () => (await eins("select count(*)::int n from public.profiles where id = $1", [K.otto.sub])).n;

  it("anon → 42501 : aucun EXECUTE sur les cinq RPC (garde = les droits)", async () => {
    await schalter(AN);
    expect(await fuenf(null)).toEqual(alle((f) => `42501 permission denied for function ${f}`));
  });
  it("Mitarbeiter → 42501 « Büro-Konto » (garde = role disposition)", async () => {
    await schalter(AN);
    expect(await fuenf("mia")).toEqual(alle(() => "42501 Keine Berechtigung — der Tagesbericht gehört zu einem Büro-Konto"));
  });
  it("compte inactif → 42501 (garde = aktiv)", async () => {
    await schalter(AN);
    expect(await fuenf("ina")).toEqual(alle(() => "42501 Keine Berechtigung"));
  });
  it("sans ligne profiles (auth.users seul) → 42501 (garde = not found)", async () => {
    await schalter(AN);
    expect(await ohneZeile()).toBe(0);
    expect(await fuenf("otto")).toEqual(alle(() => "42501 Keine Berechtigung"));
    expect(await ohneZeile()).toBe(0);
  });
  it("un compte bureau ne pose ni ne lit les règles, ni la semaine de la leitung → 42501", async () => {
    expect(await meldung(regeln("bea"))).toMatch(/^42501 Keine Berechtigung — Fristen legt die Leitung fest/);
    expect(await meldung(schreiben("bea", { thema_id: T.ust, regel: { art: "monatlich", tag: 10 } }))).toMatch(/^42501/);
    expect(await meldung(woche("bea", "2026-11-23"))).toMatch(/^42501 Keine Berechtigung — die Fristen-Übersicht gehört der Leitung/);
  });
});

let F_UST, F_POST, F_KASSE;
describe("③ règles (leitung)", () => {
  it("poser, rejeu identique, forme canonique (champs en trop ignorés)", async () => {
    await schalter(AN);
    const a = await schreiben("gf", { thema_id: T.ust, regel: { art: "woechentlich", wochentag: 5, notiz: "x" }, gueltig_ab: "2026-11-01" });
    expect(a).toMatchObject({ thema_id: T.ust, regel: { art: "woechentlich", wochentag: 5 }, gueltig_ab: "2026-11-01", version: 1, archiviert: false });
    F_UST = a.id;
    expect(await schreiben("gf", { thema_id: T.ust, regel: { art: "woechentlich", wochentag: 5 }, gueltig_ab: "2026-11-01" })).toEqual(a);
    expect(await schreiben("gf", { id: F_UST, regel: { art: "woechentlich", wochentag: 5 } })).toEqual(a);
    F_POST = (await schreiben("gf", { thema_id: T.post, regel: { art: "monatlich_letzter" }, gueltig_ab: "2026-10-01" })).id;
    F_KASSE = (await schreiben("gf", { thema_id: T.kasse, regel: { art: "woechentlich", wochentag: 3 }, gueltig_ab: "2026-11-25" })).id;
    expect((await regeln("gf")).map((r) => r.id).sort()).toEqual([F_UST, F_POST, F_KASSE].sort());
    expect(await regeln("gf")).toHaveLength(3);
  });
  it("liste fermée : 22023 pour une règle hors liste, une tâche archivée ou inconnue, gueltig_ab hors borne, forme", async () => {
    for (const regel of [{ art: "jaehrlich", monat: 2, tag: 30 }, { art: "jaehrlich", monat: 4, tag: 31 }, { art: "monatlich", tag: 0 },
      { art: "monatlich", tag: 32 }, { art: "monatlich", tag: "10" }, { art: "monatlich", tag: 10.5 }, { art: "woechentlich", wochentag: 8 },
      { art: "quartalsweise", monat: 4, tag: 1 }, { art: "taeglich" }, null, "monatlich"]) {
      expect(await meldung(schreiben("gf", { thema_id: T.ust, regel }, 1)), JSON.stringify(regel)).toMatch(/^22023 Regel ungültig/);
    }
    // uid(44) n'est pas une tâche : une règle VALIDE sur elle est refusée aussi
    expect(await meldung(schreiben("gf", { thema_id: uid(44), regel: { art: "monatlich", tag: 10 } }))).toMatch(/^22023 Aufgabe unbekannt/);
    expect(await meldung(schreiben("gf", { thema_id: T.alt, regel: { art: "monatlich", tag: 10 } }))).toMatch(/^22023 Aufgabe unbekannt/);
    expect(await meldung(schreiben("gf", { thema_id: T.ust, regel: { art: "jaehrlich", monat: 2, tag: 30 } }, 1))).toMatch(/^22023 Regel ungültig/);
    expect(await meldung(schreiben("gf", { thema_id: T.ust, gueltig_ab: "2025-12-31" }, 1))).toMatch(/^22023 gültig ab/);
    expect(await meldung(schreiben("gf", { thema_id: "pas-un-uuid" }))).toMatch(/^22023 Eingabe ungültig/);
    expect(await meldung(schreiben("gf", [1, 2]))).toMatch(/^22023 Eingabe ungültig/);
    expect(await meldung(schreiben("gf", {}))).toMatch(/^22023 Aufgabe fehlt/);
    expect(await meldung(schreiben("gf", { id: F_UST, thema_id: T.post }, 1))).toMatch(/^22023 Eine Frist wechselt nie die Aufgabe/);
    expect((await schreiben("gf", { thema_id: uid(45), regel: { art: "jaehrlich", monat: 2, tag: 29 } }).catch((e) => e.code))).toBe("22023");
  });
  it("changer : version dépassée → PT409 (jamais le code de sérialisation) ; juste → version 2, korrekturen { feld, vorher, am } sans uuid", async () => {
    expect(await meldung(schreiben("gf", { id: F_UST, regel: { art: "woechentlich", wochentag: 4 } }, 9))).toMatch(/^PT409 Ein anderes Gerät war schneller/);
    expect(await meldung(schreiben("gf", { thema_id: T.ust, regel: { art: "woechentlich", wochentag: 4 } }))).toMatch(/^PT409/);
    const b = await schreiben("gf", { id: F_UST, regel: { art: "woechentlich", wochentag: 4 } }, 1);
    expect(b).toMatchObject({ id: F_UST, version: 2, regel: { art: "woechentlich", wochentag: 4 } });
    const kor = (await eins("select korrekturen k from public.tagesbericht_fristen where id = $1", [F_UST])).k;
    expect(kor).toHaveLength(1);
    expect(kor[0]).toMatchObject({ feld: "regel", vorher: { art: "woechentlich", wochentag: 5 } });
    expect(JSON.stringify(kor)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
    // retour à vendredi (le banc s'en sert plus bas)
    expect((await schreiben("gf", { id: F_UST, regel: { art: "woechentlich", wochentag: 5 } }, 2)).version).toBe(3);
  });
  it("archiver (version) ; rejeu de l'archivage tel quel ; changer une règle archivée → 22023 ; une NOUVELLE règle sur la tâche ensuite", async () => {
    const x = await schreiben("gf", { thema_id: T.post, regel: { art: "monatlich_letzter" } });
    expect(x.id).toBe(F_POST);
    expect(await meldung(schreiben("gf", { id: F_POST, archiviert: true }, 7))).toMatch(/^PT409/);
    const a = await schreiben("gf", { id: F_POST, archiviert: true }, x.version);
    expect(a).toMatchObject({ archiviert: true, version: x.version + 1 });
    expect(await schreiben("gf", { id: F_POST, archiviert: true }, 1)).toEqual(a);
    expect(await meldung(schreiben("gf", { id: F_POST, regel: { art: "monatlich", tag: 3 } }, a.version))).toMatch(/^22023 Frist ist archiviert/);
    const neu = await schreiben("gf", { thema_id: T.post, regel: { art: "monatlich_letzter" }, gueltig_ab: "2026-10-01" });
    expect(neu.id).not.toBe(F_POST);
    F_POST = neu.id;
    expect((await eins("select count(*)::int n from public.tagesbericht_fristen where thema_id = $1", [T.post])).n).toBe(2);
    expect((await regeln("gf")).map((r) => r.id)).not.toContain(a.id);
  });
});

const tage = (r) => r.fristen.map((f) => `${f.thema_id === T.ust ? "ust" : f.thema_id === T.post ? "post" : "kasse"}:${f.faellig_am}`);
describe("④ qui voit : le porteur du jour d'échéance (tagesbericht_traeger_am de D1)", () => {
  it("le titulaire présent voit ses échéances de [heute − 28 ; heute + 7], en retard comprises ; PAS le vendredi où il est absent", async () => {
    const r = await lesen("bea");
    expect(r).toMatchObject({ heute: HEUTE, von: "2026-10-28", bis: "2026-12-02" });
    // ust : vendredis depuis le 01.11 (gueltig_ab) : 06, 13, 20 (en retard) ; 27 : bea absente → pas à elle
    // kasse (partagée, bea premier titulaire) : mercredis depuis le 25.11 : 25, 02.12
    expect(tage(r)).toEqual(["ust:2026-11-06", "ust:2026-11-13", "ust:2026-11-20", "kasse:2026-11-25", "kasse:2026-12-02"]);
    expect(r.fristen.find((f) => f.faellig_am === "2026-11-20")).toMatchObject({ ueberfaellig: true, erledigt: false, funktion: "Buchhaltung", titel: "Umsatzsteuer" });
    expect(r.fristen.find((f) => f.faellig_am === "2026-11-25")).toMatchObject({ ueberfaellig: false, erledigt: false });
  });
  it("le remplaçant voit SEULEMENT le jour où il porte la fonction (27.11) ; ni les jours d'avant, ni la fonction d'un autre", async () => {
    expect(tage(await lesen("carl"))).toEqual(["ust:2026-11-27"]);
  });
  it("le titulaire absent ne voit rien de ce jour ; fonction partagée : quand le premier titulaire est absent, l'autre porte", async () => {
    await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-12-02', '2026-12-02', 'leitung')`, [uid(31), K.bea.sub]);
    expect(tage(await lesen("bea"))).not.toContain("kasse:2026-12-02");
    // post (dernier Werktag, depuis le 01.10) : sam. 31.10 → ven. 30.10 (en retard, ≥ heute − 28) ; lun. 30.11
    expect(tage(await lesen("dora"))).toEqual(["post:2026-10-30", "post:2026-11-30", "kasse:2026-12-02"]);
    await q("update public.tagesbericht_fenster set archiviert_am = now() where id = $1", [uid(31)]);
    expect(tage(await lesen("dora"))).toEqual(["post:2026-10-30", "post:2026-11-30"]);
  });
  it("Werktag précédent : le dernier Werktag d'octobre 2026 (sam. 31.10 → ven. 30.10) ; novembre → lun. 30.11", async () => {
    expect(await termineServer({ art: "monatlich_letzter" }, "2026-10-01", "2026-12-31")).toEqual(["2026-10-30", "2026-11-30", "2026-12-31"]);
    expect(await termineServer({ art: "jaehrlich", monat: 10, tag: 3 }, "2026-01-01", "2026-12-31")).toEqual(["2026-10-02"]);
  });
});

describe("⑤ erledigen", () => {
  it("le porteur du jour coche ; rejeu = le même état ; l'autre personne → 42501", async () => {
    const a = await erledigen("carl", F_UST, "2026-11-27");
    expect(a).toMatchObject({ frist_id: F_UST, faellig_am: "2026-11-27", erledigt: true });
    expect(await erledigen("carl", F_UST, "2026-11-27")).toEqual(a);
    expect(await meldung(erledigen("bea", F_UST, "2026-11-27"))).toMatch(/^42501 Keine Berechtigung — die Frist gehört, wer die Funktion an diesem Tag trägt/);
    expect(await meldung(erledigen("carl", F_UST, "2026-11-20"))).toMatch(/^42501/);
    expect(await meldung(erledigen("gf", F_UST, "2026-11-20"))).toMatch(/^42501/);
    expect((await lesen("carl")).fristen[0]).toMatchObject({ faellig_am: "2026-11-27", erledigt: true, ueberfaellig: false });
  });
  it("22023 : pas un jour d'échéance, hors [heute − 28 ; heute + 7], règle inconnue ou archivée, forme", async () => {
    expect(await meldung(erledigen("bea", F_UST, "2026-11-19"))).toMatch(/^22023 Kein Fälligkeitstag dieser Frist/);
    expect(await meldung(erledigen("bea", F_UST, "2026-10-23"))).toMatch(/^22023 Fälligkeit außerhalb/);
    expect(await meldung(erledigen("bea", F_UST, "2026-12-04"))).toMatch(/^22023 Fälligkeit außerhalb/);
    expect(await meldung(erledigen("bea", uid(99), "2026-11-20"))).toMatch(/^22023 Frist unbekannt oder archiviert/);
    const alt = (await eins("select id from public.tagesbericht_fristen where thema_id = $1 and archiviert_am is not null", [T.post])).id;
    expect(await meldung(erledigen("dora", alt, "2026-11-30"))).toMatch(/^22023 Frist unbekannt oder archiviert/);
    expect(await meldung(erledigen("bea", null, "2026-11-20"))).toMatch(/^22023 Eingabe ungültig/);
  });
  it("une coche en retard : bea coche le 20.11 ; zurück = ARCHIVÉE (jamais supprimée) ; zurück d'autrui → 42501 ; re-coche", async () => {
    await erledigen("bea", F_UST, "2026-11-20");
    expect(tage(await lesen("bea"))).not.toContain("ust:2026-11-20");   // une échéance passée faite ne se montre plus
    expect(await meldung(erledigen("carl", F_UST, "2026-11-27", true))).toMatch(/^ok/);
    const z = await erledigen("bea", F_UST, "2026-11-20", true);
    expect(z).toEqual({ frist_id: F_UST, faellig_am: "2026-11-20", erledigt: false, erledigt_am: null });
    expect(tage(await lesen("bea"))).toContain("ust:2026-11-20");
    const zeilen = await q("select erledigt_von, archiviert_am is not null arch from public.tagesbericht_frist_erledigt where frist_id = $1 order by erledigt_am", [F_UST]);
    expect(zeilen.map((x) => x.arch)).toEqual([true, true]);   // carl 27.11 (retiré ci-dessus) et bea 20.11 : archivées, pas supprimées
    await erledigen("bea", F_UST, "2026-11-20");
    await erledigen("carl", F_UST, "2026-11-27");
    expect(await meldung(erledigen("bea", F_UST, "2026-11-27", true))).toMatch(/^42501 Keine Berechtigung — die Frist gehört/);
    // une coche d'une AUTRE personne sur un jour que bea porte (02.12, kasse) : bea ne la retire pas
    await q(`insert into public.tagesbericht_frist_erledigt (frist_id, faellig_am, erledigt_von) values ($1, '2026-12-02', $2)`, [F_KASSE, K.gf.sub]);
    expect(await meldung(erledigen("bea", F_KASSE, "2026-12-02", true))).toMatch(/^42501 Keine Berechtigung — nur wer erledigt hat, nimmt zurück/);
    expect((await eins("select count(*)::int n from public.tagesbericht_frist_erledigt")).n).toBe(5);
  });
  it("jamais de DELETE : service_role n'a ni DELETE ni TRUNCATE sur les deux tables", async () => {
    for (const t of ["tagesbericht_fristen", "tagesbericht_frist_erledigt"]) {
      expect(await codeVon(als("dienst", () => q(`delete from public.${t}`))), t).toBe("42501");
      expect(await codeVon(als("dienst", () => q(`truncate public.${t}`))), t).toBe("42501");
      expect(await codeVon(als("bea", () => q(`select * from public.${t}`))), t).toBe("42501");
    }
  });
});

describe("⑥ la semaine de la leitung : par fonction, jamais par personne", () => {
  it("erledigt / offen / ueberfaellig, ungedeckt ; aucun profil, aucun nom", async () => {
    const w = await woche("gf", "2026-11-23");
    expect(w).toMatchObject({ von: "2026-11-23", bis: "2026-11-29", heute: HEUTE });
    expect(w.funktionen.map((f) => f.funktion_id)).toEqual(["buch", "kasse"]);
    expect(w.funktionen[0].termine).toEqual([expect.objectContaining({ thema_id: T.ust, faellig_am: "2026-11-27", zustand: "erledigt", ungedeckt: false })]);
    expect(w.funktionen[1].termine).toEqual([expect.objectContaining({ faellig_am: "2026-11-25", zustand: "offen" })]);
    const v = await woche("gf", "2026-11-16");
    expect(v.funktionen[0].termine).toEqual([expect.objectContaining({ faellig_am: "2026-11-20", zustand: "erledigt" })]);
    const alt = await woche("gf", "2026-11-09");
    expect(alt.funktionen[0].termine).toEqual([expect.objectContaining({ faellig_am: "2026-11-13", zustand: "ueberfaellig" })]);
    const text = JSON.stringify([w, v, alt]);
    for (const k of Object.values(K)) { expect(text).not.toContain(k.sub); expect(text).not.toContain(k.name); }
    expect(text).not.toMatch(/erledigt_von|profil|traeger/);
    expect(await meldung(woche("gf", "2028-01-03"))).toMatch(/^22023 Woche ungültig/);
  });
  it("ungedeckt : un jour où personne ne porte la fonction (titulaire et remplaçant absents)", async () => {
    await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-12-04', '2026-12-04', 'leitung'),
      ($3, $4, '2026-12-04', '2026-12-04', 'leitung')`, [uid(32), K.bea.sub, uid(33), K.carl.sub]);
    const w = await woche("gf", "2026-11-30");
    expect(w.funktionen.find((f) => f.funktion_id === "buch").termine).toEqual([expect.objectContaining({ faellig_am: "2026-12-04", ungedeckt: true, zustand: "offen" })]);
    await q("update public.tagesbericht_fenster set archiviert_am = now() where id in ($1, $2)", [uid(32), uid(33)]);
  });
});

describe("⑦ client = serveur (2026–2030)", () => {
  it("les fériés RP : fristen.js feiertageRP(j) = tagesbericht_feiertage_rp(j), les 11 jours nommés", async () => {
    for (let j = 2026; j <= 2030; j += 1) {
      const s = (await eins("select array(select x::text from unnest(public.tagesbericht_feiertage_rp($1)) x order by 1) t", [j])).t;
      expect(feiertageRP(j), String(j)).toEqual(s);
      expect(s).toHaveLength(11);
    }
    expect(feiertageRP(2027)).toEqual(["2027-01-01", "2027-03-26", "2027-03-29", "2027-05-01", "2027-05-06", "2027-05-17", "2027-05-27",
      "2027-10-03", "2027-11-01", "2027-12-25", "2027-12-26"]);
  });
  it("les échéances : fristTermine = tagesbericht_frist_termine pour chaque règle de la liste fermée, sur 2026–2030", async () => {
    const REGELN = [
      ...[1, 3, 10, 15, 28, 29, 30, 31].map((tag) => ({ art: "monatlich", tag })), { art: "monatlich_letzter" },
      ...[1, 2, 3, 4, 5, 6, 7].map((wochentag) => ({ art: "woechentlich", wochentag })),
      { art: "quartalsweise", monat: 1, tag: 10 }, { art: "quartalsweise", monat: 3, tag: 31 }, { art: "quartalsweise", monat: 2, tag: 29 },
      ...[[1, 1], [2, 29], [3, 31], [5, 1], [5, 31], [10, 3], [11, 1], [12, 24], [12, 25], [12, 31]].map(([monat, tag]) => ({ art: "jaehrlich", monat, tag })),
    ];
    for (const r of REGELN) {
      for (const [von, bis] of [["2026-01-01", "2027-06-30"], ["2027-07-01", "2028-12-31"], ["2029-01-01", "2030-12-31"]]) {
        expect(fristTermine(r, von, bis), JSON.stringify(r) + von).toEqual(await termineServer(r, von, bis));
      }
    }
    const jahre = [];
    for (let j = 2026; j <= 2030; j += 1) jahre.push(...await termineServer({ art: "jaehrlich", monat: 2, tag: 29 }, `${j}-01-01`, `${j}-12-31`));
    expect(await termineServer({ art: "monatlich", tag: 1 }, "2026-01-01", "2028-03-12")).toEqual([]);   // plus de 800 jours : rien
    expect(jahre).toEqual(["2026-02-27", "2027-02-26", "2028-02-29", "2029-02-28", "2030-02-28"]);
  });
  it("la liste fermée : regelNorm = tagesbericht_frist_regel, entrée par entrée", async () => {
    const EIN = [{ art: "monatlich", tag: 10 }, { art: "monatlich", tag: 31, x: 1 }, { art: "monatlich", tag: 0 }, { art: "monatlich", tag: "5" },
      { art: "monatlich_letzter", tag: 3 }, { art: "woechentlich", wochentag: 7 }, { art: "woechentlich", wochentag: 0 },
      { art: "quartalsweise", monat: 3, tag: 31 }, { art: "quartalsweise", monat: 4, tag: 1 }, { art: "jaehrlich", monat: 2, tag: 29 },
      { art: "jaehrlich", monat: 2, tag: 30 }, { art: "jaehrlich", monat: 4, tag: 31 }, { art: "jaehrlich", monat: 13, tag: 1 },
      { art: "taeglich" }, { art: 5 }, {}, [], "x", 3];
    for (const e of EIN) {
      const s = (await eins("select public.tagesbericht_frist_regel($1::jsonb) r", [JSON.stringify(e)])).r;
      expect(regelNorm(e), JSON.stringify(e)).toEqual(s);
    }
  });
});

describe("⑧ Auskunft (Art. 15)", () => {
  it("sans exécution : le JSON d'avant au bit près (dora n'a rien coché ; bea et carl avant D5 = la même chose que l'Auskunft d'avant)", async () => {
    await schalter(AN);
    const d = await auskunft("dora");
    expect(d).not.toHaveProperty("frist_erledigungen");
    // le corps d'avant, rejoué sur les mêmes données : bea et carl, sans leurs coches, rendent l'Auskunft d'avant
    await db.exec("begin");
    try {
      await q("update public.tagesbericht_frist_erledigt set erledigt_von = $1", [K.dora.sub]);
      expect(await auskunft("bea")).toEqual(auskunftVor.bea);
      expect(await auskunft("carl")).toEqual(auskunftVor.carl);
    } finally { await db.exec("rollback"); }
  });
  it("avec : + frist_erledigungen — les SIENNES seulement (archivées comprises), sans erledigt_von ni autre personne", async () => {
    const a = await auskunft("bea");
    expect(a.frist_erledigungen.map((x) => [x.faellig_am, x.archiviert])).toEqual([["2026-11-20", true], ["2026-11-20", false]]);
    expect(a.frist_erledigungen[0]).toMatchObject({ frist_id: F_UST, thema_id: T.ust, titel: "Umsatzsteuer" });
    expect(Object.keys(a.frist_erledigungen[0]).sort()).toEqual(["archiviert", "erledigt_am", "faellig_am", "frist_id", "thema_id", "titel"]);
    const c = await auskunft("carl");
    expect(c.frist_erledigungen.map((x) => x.faellig_am)).toEqual(["2026-11-27", "2026-11-27"]);
    expect(JSON.stringify(c.frist_erledigungen)).not.toContain(K.bea.sub);
    // seule l'insertion D5 sépare l'Auskunft de celle d'avant
    const { frist_erledigungen: _weg, ...rest } = a;
    expect(rest).toEqual(auskunftVor.bea);
  });
});

describe("⑨ purge (Q5) : la table des exécutions dans la liste fermée", () => {
  it("à blanc : compte vorher / faellig ; réel (clé) : les exécutions échues partent, la règle reste ; protocole", async () => {
    await heute("2030-03-15");   // grenze = 01.01.2027
    try {
      const blanc = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen() r")).then((r) => r[0].r);
      expect(blanc.vorher.tagesbericht_frist_erledigt).toBe(5);
      expect(blanc.faellig.tagesbericht_frist_erledigt).toBe(5);
      expect(blanc.geloescht.tagesbericht_frist_erledigt).toBe(0);
      expect((await eins("select count(*)::int n from public.tagesbericht_frist_erledigt")).n).toBe(5);
      await schalter({ ...AN, "tagesbericht:aufbewahrung_loeschen": "an" });
      const echt = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen(null, true) r")).then((r) => r[0].r);
      expect(echt.geloescht.tagesbericht_frist_erledigt).toBe(5);
      expect(echt.nachher.tagesbericht_frist_erledigt).toBe(0);
      expect((await eins("select count(*)::int n from public.tagesbericht_frist_erledigt")).n).toBe(0);
      expect((await eins("select count(*)::int n from public.tagesbericht_fristen")).n).toBe(4);
      expect((await eins("select count(*)::int n from public.tagesbericht_loeschprotokoll")).n).toBe(protoVor + 2);
    } finally {
      await heute(HEUTE);
      await schalter(AN);
    }
    // la purge réelle a aussi effacé les fenêtres de 2026 (liste fermée d'avant) : la fenêtre de bea revient, carl re-coche
    await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-11-27', '2026-11-27', 'selbst')`,
      [uid(34), K.bea.sub]);
    await erledigen("carl", F_UST, "2026-11-27");
  });
  it("le texte : le corps de 430000 MOT POUR MOT, plus les seules lignes D5 (LOCK, AVANT, dû, DELETE, APRÈS, commentaire)", () => {
    const alt = block(lies(M430), "tagesbericht_aufbewahrung_purgen").split("\n");
    const neu = block(lies(MIG_PFAD), "tagesbericht_aufbewahrung_purgen").split("\n");
    const plus = neu.filter((l) => !alt.includes(l));
    expect(alt.filter((l) => !neu.includes(l))).toHaveLength(1);   // la seule ligne changée : le commentaire de la fonction
    expect(plus.filter((l) => !/tagesbericht_frist_erledigt|D5 \(20261126120000\)|grenze ; aucune table ne la cite/.test(l))).toEqual([]);
    expect(plus.filter((l) => /^\s*delete from/.test(l))).toEqual(["    delete from public.tagesbericht_frist_erledigt r where r.faellig_am < grenze;"]);
  });
});

describe("⑩ aller → retour → re-aller", () => {
  it("les blocs de l'inverse sont ceux des fichiers 380000 et 430000, à l'octet (cmp)", () => {
    const inv = lies(INVERSE);
    expect(block(inv, "tagesbericht_auskunft")).toBe(block(lies(M380), "tagesbericht_auskunft"));
    expect(block(inv, "tagesbericht_aufbewahrung_purgen")).toBe(block(lies(M430), "tagesbericht_aufbewahrung_purgen"));
    const ohneBloecke = inv.replace(block(inv, "tagesbericht_auskunft"), "").replace(block(inv, "tagesbericht_aufbewahrung_purgen"), "");
    expect(ohneBloecke).not.toMatch(/drop table|delete from|truncate|update public|insert into/i);
    expect(ohneBloecke.match(/^drop function if exists public\.tagesbericht_frist\w*\(/gm)).toHaveLength(NEU.length);
  });
  it("retour : fonctions D5 parties, Auskunft et purge = corps d'avant (md5 + ACL), tables et lignes gardées ; re-aller : tout se relit", async () => {
    const regelnVor = await regeln("gf");
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));
    for (const s of NEU) expect((await eins("select to_regprocedure($1) p", [`public.${s}`])).p, s).toBeNull();
    expect(await prosrcMd5("public.tagesbericht_auskunft(int)")).toEqual(vorProsrc.auskunft);
    expect(await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)")).toEqual(vorProsrc.purgen);
    expect((await eins("select count(*)::int n from public.tagesbericht_fristen")).n).toBe(4);
    expect((await eins("select count(*)::int n from public.tagesbericht_frist_erledigt")).n).toBe(1);
    expect(await auskunft("dora")).not.toHaveProperty("frist_erledigungen");
    await spielen(db, MIG);
    expect(await regeln("gf")).toEqual(regelnVor);
    expect(tage(await lesen("carl"))).toEqual(["ust:2026-11-27"]);
    expect((await lesen("carl")).fristen[0].erledigt).toBe(true);
  });
});

describe("⑪ règles de la maison", () => {
  it("aucune fonction D5 ne contient le code de sérialisation ; la migration non plus ; PT409 seulement", async () => {
    for (const s of NEU) {
      const src = (await eins("select prosrc from pg_proc where oid = to_regprocedure($1)", [`public.${s}`])).prosrc;
      expect(src, s).not.toContain("40001");
    }
    expect(lies(MIG_PFAD)).not.toContain("40001");
    expect(lies(MIG_PFAD)).toContain("errcode = 'PT409'");
  });
  it("droits : RPC = authenticated + service_role (jamais anon ni public) ; internes = service_role seul ; SECURITY DEFINER + search_path ''", async () => {
    const rows = await q(`select p.oid::regprocedure::text sig, p.prosecdef d, p.proconfig c,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('service_role', p.oid, 'execute') dienst
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname ~ '^tagesbericht_frist'`);
    expect(rows).toHaveLength(NEU.length);
    for (const r of rows) {
      const istRpc = RPC.includes(r.sig.replace(/^public\./, "").replace(/, /g, ","));
      expect(r.anon, r.sig).toBe(false);
      expect(r.auth, r.sig).toBe(istRpc);
      expect(r.dienst, r.sig).toBe(true);
      expect(r.c, r.sig).toEqual(["search_path=\"\""]);
      if (istRpc) expect(r.d, r.sig).toBe(true);
    }
  });
  it("RLS activée, aucune policy, rien pour anon / authenticated ; ni event_log ni app_state écrits ; aucune table de paie", async () => {
    for (const t of ["tagesbericht_fristen", "tagesbericht_frist_erledigt"]) {
      const r = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = $1) pol,
        has_table_privilege('anon', c.oid, 'select') anon, has_table_privilege('authenticated', c.oid, 'select') auth
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, pol: 0, anon: false, auth: false });
      expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [t])).klasse).toBe("betrieb");
    }
    const vor = await zaehler();
    await lesen("bea");
    await erledigen("bea", F_UST, "2026-11-13");
    await schreiben("gf", { id: F_KASSE, regel: { art: "woechentlich", wochentag: 2 } }, 1);
    await woche("gf", "2026-11-23");
    expect(await zaehler()).toEqual(vor);
    const t = lies(MIG_PFAD).replace(/--[^\n]*/g, "");   // le texte entier (l'Auskunft et la purge reprises comprises)
    expect(t).not.toMatch(/\b(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)\w*\b/i);
    // les objets neufs (avant ⑤ : la purge reprise de 430000 écrit app_state, c'est son exception nommée G2c)
    const neu = lies(MIG_PFAD).split("-- ⑤ ---")[0].replace(/--[^\n]*/g, "");
    expect(neu).not.toMatch(/insert into public\.(event_log|app_state)|update public\.app_state|delete from/);
  });
});
