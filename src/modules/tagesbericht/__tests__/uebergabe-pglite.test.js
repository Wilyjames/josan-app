// ============================================================
//  TAGESBERICHT · D4 — ÜBERGABE ET CLOCHES DE LA VERTRETUNG (20261125320000) sous un vrai Postgres (PGlite).
//  Le monde : toutes les migrations ; le module joué après les droits de table de Supabase (comme en prod), dans
//  l'ordre de pose ; puis la CHAÎNE RÉELLE en FIXTURES (__tests__/fixtures/, md5 épinglés, jamais dans
//  supabase/migrations) : D1 (cddb48b1ff, bus kvfh) 200000, B 220000, G3 230000 (du dépôt), E 240000, A+3 310000
//  (TB.2, branche pensive-fermat @2b088865ae = 2c7b702064), puis la nôtre (r1 : ordre de pose A+3 → D4).
//  Jour de Berlin FIXÉ par le banc (tagesbericht_heute() relit `tb.heute`) : mercredi 25.11.2026. Données INVENTÉES.
//   ⓪ refuse sans D1, refuse sans A+3 : la garde lève, rien n'est posé ; md5 des fixtures ; la migration ne redéfinit
//     rien de D1, B, E ni A+3 hors de l'Auskunft et de la purge
//   ① clé AUS (uebergabe absente / « aus », vertretung absente, module absent) → 42501 partout, rien écrit ;
//     le job des cloches : réel 42501, à blanc permis (nombres seuls)
//   ② refus · anon, Mitarbeiter, compte inactif → 42501
//   ③ écrire : le/la titulaire sur SA fenêtre et SA fonction ; rejeu ; version + trace sans texte ; PT409
//   ④ refus nommés (22023 forme, texte > 500, vide, contrôle ; 42501 fenêtre d'autrui, fonction d'autrui, leitung
//     qui écrit un texte, Teamleiter ; 22023 fenêtre archivée / finie)
//   ⑤ qui lit : le porteur `vertretung` jour par jour (traeger_am de D1), « Kann nicht » → le rang suivant ; la
//     leitung (GF et Admin) ; JAMAIS le Teamleiter ; fenêtre « bis auf Weiteres » : bornée à heute + 55 (62 jours)
//   ⑥ NON-FUITE : le remplaçant ne reçoit ni la fenêtre, ni l'id du titulaire, ni un statut, ni un motif
//   ⑦ archiver, schwärzen (titulaire, leitung) ; jamais de DELETE (service_role 42501)
//   ⑧ cloches : porteur du jour, ungedeckt des 3 jours ouvrés à la leitung (jamais le Teamleiter), aucun nom de
//     personne, quelle_id stable, rejeu sans écriture, retrait sans DELETE quand le jour redevient couvert,
//     résurrection datée, changement de porteur, week-end, notification_upsert absente
//   ⑨ Auskunft = corps A+3 + uebergaben : sans note = le JSON d'A+3 au bit près (sections dialog / ziele / vertretung
//     comprises) ; avec : + uebergaben ; le texte = celui d'A+3 avec la seule insertion de D4
//   ⑩ purge : la liste d'A+3 (12) + les notes (13), les 12 comptes comme la purge d'A+3 ; la purge RÉELLE réussit
//     avec une note posée sur une fenêtre à purger (notes effacées AVANT les fenêtres : clé étrangère)
//   ⑪ (wortlaut-532 ⑪) aucune fonction de la maison ne lève 40001 ; PT409 ; texte de la migration ; droits ;
//     ni event_log ni app_state ; aucune table de paie
//   ⑫ aller → retour (corps d'Auskunft et de purge d'A+3 À L'OCTET, table gardée) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125320000_tagesbericht_uebergabe.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125320000_tagesbericht_uebergabe_inverse.sql");
const FIX = path.join(process.cwd(), "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
/** La VRAIE migration de D1 (cddb48b1ff), en fixture de banc — md5 épinglé ; M8.ctrl la remplace à l'intégration. */
const D1_FIXTURE = path.join(FIX, "20261125200000_tagesbericht_vertretung.sql");
const D1_MD5 = "9cb200f70358";
/** La chaîne d'A+3 (TB.2 @2b088865ae), en fixtures : B, E et A+3, md5 épinglés (A+3 = b9758599b121, runbook ; E = b37181f38df9,
 *  le fichier de tb2/int après la garde K14 — était 30f836685707 : intégration TB.2). */
const KETTE_FIX = [["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"], ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"],
  ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"]];
const A3 = path.join(FIX, "20261125310000_tagesbericht_dsgvo_etapes.sql");
const fixSpielen = async (f) => {
  try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(FIX, f), "utf8"))); }
  catch (e) { throw new Error(`${f} (fixture) : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
};

const uid = (i) => `00000000-0000-4000-8000-0000112532${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbu.test",  role: "disposition", drole: "chefin",        name: "Gabi Gerlach",  aktiv: true },
  adm:  { sub: uid(2), email: "anton.admin@tbu.test",   role: "disposition", drole: "master",        name: "Anton Admin",   aktiv: true },
  tl:   { sub: uid(3), email: "theo.team@tbu.test",     role: "disposition", drole: "teamleiter",    name: "Theo Team",     aktiv: true },
  bea:  { sub: uid(4), email: "bea.berg@tbu.test",      role: "disposition", drole: "verwaltung",    name: "Bea Berg",      aktiv: true },
  carl: { sub: uid(5), email: "carl.conrad@tbu.test",   role: "disposition", drole: "lnb",           name: "Carl Conrad",   aktiv: true },
  dora: { sub: uid(6), email: "dora.dahl@tbu.test",     role: "disposition", drole: "verwaltung",    name: "Dora Dahl",     aktiv: true },
  mia:  { sub: uid(7), email: "mia.moser@tbu.test",     role: "mitarbeiter", maId: "mia-m-tbu",      name: "Mia Moser",     aktiv: true },
  ina:  { sub: uid(8), email: "ina.inaktiv@tbu.test",   role: "disposition", drole: "verwaltung",    name: "Ina Inaktiv",   aktiv: false },
});
const HEUTE = "2026-11-25";   // mercredi ; 3 jours ouvrés : 25, 26, 27
const AN = { "tagesbericht:modul": "an", "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an" };

let db, ohneD1Fehler, ohneD1Reste, ohneA3Fehler, ohneA3Reste, vorProsrc, a3Prosrc, vorD4;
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
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul'
    - 'tagesbericht:vertretung' - 'tagesbericht:uebergabe' - 'tagesbericht:datenschutz' - 'tagesbericht:aufbewahrung_loeschen'
    - 'glocke:keine_auferstehung_1064' - 'tagesbericht:dialog' - 'tagesbericht:ziele') || excluded.value`, [JSON.stringify(werte)]);
const heute = (d) => q("select set_config('tb.heute', $1, false)", [d]);
const lesen = (wer) => rpc(wer, "select public.tagesbericht_uebergabe_lesen() r");
const schreiben = (wer, notiz, version = null) =>
  rpc(wer, "select public.tagesbericht_uebergabe_schreiben($1::jsonb, $2) r", [notiz === undefined ? null : JSON.stringify(notiz), version]);
const fenster = (wer, f, version = null) =>
  rpc(wer, "select public.tagesbericht_fenster_schreiben($1::jsonb, $2) r", [JSON.stringify(f), version]);
const kannNicht = (wer, funktion, datum, zurueck = false) =>
  rpc(wer, "select public.tagesbericht_kann_nicht($1, $2::date, $3) r", [funktion, datum, zurueck]);
const glocken = (aus) => als("dienst", () => q(aus === undefined ? "select public.tagesbericht_uebergabe_glocken() r"
  : "select public.tagesbericht_uebergabe_glocken($1) r", aus === undefined ? [] : [aus])).then((r) => r[0].r);
const glockenZeilen = () => q(`select empfaenger_id, quelle_id, typ, prioritaet::text p, titel, text, ziel,
  zurueckgezogen_am is not null zurueck from public.notifications
  where quelle_id like 'tagesbericht:vertretung:%' or quelle_id like 'tagesbericht:ungedeckt:%' order by quelle_id, empfaenger_id`);
const wer = (sub) => Object.keys(K).find((k) => K[k].sub === sub);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const prosrcMd5 = async (sig) => (await eins(`select md5(prosrc) m from pg_proc where oid = to_regprocedure($1)`, [sig]))?.m ?? null;
/** Le bloc « create or replace function public.<name>( … » jusqu'à la ligne « grant execute on function public.<name>( » comprise. */
const block = (sql, name) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(`, a);
  return sql.slice(a, sql.indexOf("\n", g));
};
const lies = (p) => fs.readFileSync(p, "utf8");

let FENSTER_BEA, FENSTER_DORA;
beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  // intégration TB.2 : D1, B, E, A+3 sont aussi dans supabase/migrations ; hors du monde, rejouées ci-dessous depuis les
  // fixtures (même md5, ⓪) ; les autres étapes du module (C, G1, G2, F2, E4, 340000 …) ne sont pas l'objet de ce banc
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && ![...DAVOR, LERNEN, MIG].includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, LERNEN, MIG, ...DEPOT] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heute(HEUTE);
  // ⓪ SANS D1 : la garde doit lever, et rien ne doit rester
  ohneD1Fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  ohneD1Reste = await eins(`select to_regclass('public.tagesbericht_uebergaben') t,
    to_regprocedure('public.tagesbericht_uebergabe_lesen()') l, (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.tagesbericht_auskunft(int)')) a`);
  vorProsrc = { auskunft: await prosrcMd5("public.tagesbericht_auskunft(int)"),
    purgen: await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)") };
  await db.exec(ohneSupabaseExtension(lies(D1_FIXTURE)));
  await fixSpielen(KETTE_FIX[0][0]);   // B 220000
  await spielen(db, LERNEN);           // G3 230000 (dépôt)
  await fixSpielen(KETTE_FIX[1][0]);   // E 240000
  // ⓪ SANS A+3 : la garde doit lever (sinon D4 écraserait l'Auskunft et la purge d'A+3), et rien ne doit rester
  ohneA3Fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  ohneA3Reste = await eins(`select to_regclass('public.tagesbericht_uebergaben') t,
    to_regprocedure('public.tagesbericht_uebergabe_lesen()') l, (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.tagesbericht_auskunft(int)')) a`);
  await fixSpielen(KETTE_FIX[2][0]);   // A+3 310000
  a3Prosrc = { auskunft: await prosrcMd5("public.tagesbericht_auskunft(int)"),
    purgen: await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)") };
  vorD4 = await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`);
  await spielen(db, MIG);
  // le référentiel
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ('tank', 'Tank', 1), ('akten', 'Akten', 2),
    ('ln', 'LN', 3), ('post', 'Post', 4)`);
  await q(`insert into public.tagesbericht_funktionen (id, name, position, archiviert_am) values ('alt', 'Alt', 9, '2026-01-10T10:00:00Z')`);
  const z = (i, wer, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    values ($1, $2, $3, $4, '2026-01-01', $5)`, [uid(20 + i), K[wer].sub, f, art, rang]);
  await z(1, "bea", "tank", "haupt"); await z(2, "carl", "tank", "vertretung", 1); await z(3, "dora", "tank", "vertretung", 2);
  await z(4, "carl", "ln", "haupt"); await z(5, "bea", "akten", "haupt"); await z(8, "carl", "akten", "vertretung", 1);
  await z(6, "dora", "post", "haupt");
  await z(7, "tl", "ln", "vertretung", 2);
  await schalter(AN);
  FENSTER_BEA = (await fenster("bea", { von: "2026-11-25", bis: "2026-11-27" })).id;
  await schalter({});
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("⓪ D1 d'abord", () => {
  it("refuse sans D1 : la garde lève (tagesbericht_traeger_am(text, date) manque), rien n'est posé", () => {
    expect(ohneD1Fehler).toMatch(/D1 \(20261125200000_tagesbericht_vertretung\) doit être posée avant 20261125320000/);
    expect(ohneD1Reste).toEqual({ t: null, l: null, a: vorProsrc.auskunft });
  });
  it("refuse sans A+3 : la garde lève (« A+3 (20261125310000) doit être posée avant »), rien n'est posé, l'Auskunft reste", () => {
    expect(ohneA3Fehler).toMatch(/A\+3 \(20261125310000\) doit être posée avant 20261125320000/);
    expect(ohneA3Reste.t).toBeNull();
    expect(ohneA3Reste.l).toBeNull();
    expect(ohneA3Reste.a).toBe(vorProsrc.auskunft);   // sans A+3, l'Auskunft est encore celle de 100000
    expect(a3Prosrc.auskunft).not.toBe(vorProsrc.auskunft);
  });
  it("les fixtures sont la vraie chaîne (md5 épinglés) : D1, B, E, A+3 ; une fois intégrées dans supabase/migrations, les mêmes fichiers", () => {
    const depot = (f) => md5(lies(path.join(process.cwd(), "supabase", "migrations", f))).slice(0, 12);
    expect(md5(lies(D1_FIXTURE)).slice(0, 12)).toBe(D1_MD5);
    for (const [f, m] of KETTE_FIX) {
      expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
      if (migrationsListe().includes(f)) expect(depot(f), f + " (dépôt)").toBe(m);
    }
    if (migrationsListe().includes("20261125200000_tagesbericht_vertretung.sql")) expect(depot("20261125200000_tagesbericht_vertretung.sql")).toBe(D1_MD5);
  });
  it("la migration ne définit RIEN de D1 (elle l'appelle) ; après D4, toute fonction d'avant (D1, B, E, A+3…) est intacte, sauf l'Auskunft et la purge", async () => {
    const t = lies(MIG_PFAD).replace(/--[^\n]*/g, "");
    expect(t).toContain("to_regprocedure('public.tagesbericht_traeger_am(text,date)')");
    expect(t).toMatch(/public\.tagesbericht_traeger_am\(/);
    for (const n of ["tagesbericht_traeger_am", "tagesbericht_zu_vertreten", "tagesbericht_abwesend_am", "tagesbericht_vertretung_konto",
      "tagesbericht_vertretung_an", "tagesbericht_fenster_schreiben", "tagesbericht_kann_nicht", "tagesbericht_vertretungsplan",
      "tagesbericht_vertretung_lesen", "tagesbericht_fenster_json", "tagesbericht_lesen", "tagesbericht_stamm_lesen", "tagesbericht_stamm_schreiben"]) {
      expect(t, n).not.toMatch(new RegExp(`function\\s+public\\.${n}\\(`));
    }
    expect(t).not.toMatch(/(alter\s+table|create\s+table\s+if\s+not\s+exists)\s+public\.tagesbericht_(fenster|absagen|zuordnungen|funktionen)\b/i);
    const jetzt = Object.fromEntries((await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`)).map((r) => [r.sig, r]));
    const geaendert = vorD4.filter((r) => !jetzt[r.sig] || jetzt[r.sig].m !== r.m || jetzt[r.sig].acl !== r.acl).map((r) => r.sig);
    expect(geaendert.sort()).toEqual(["tagesbericht_aufbewahrung_purgen(date,boolean)", "tagesbericht_auskunft(integer)"]);
  });
});

describe("① clé AUS", () => {
  it.each([
    ["aucune clé", {}],
    ["module + vertretung, uebergabe absente", { "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" }],
    ["uebergabe « aus »", { ...AN, "tagesbericht:uebergabe": "aus" }],
    ["uebergabe « AN » (autre valeur)", { ...AN, "tagesbericht:uebergabe": "AN" }],
    ["vertretung absente", { "tagesbericht:modul": "an", "tagesbericht:uebergabe": "an" }],
    ["module absent", { "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an" }],
  ])("refus · %s → 42501 partout, rien écrit ; le job refuse le réel, à blanc permis", async (_n, k) => {
    await schalter(k);
    const vorher = (await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n;
    for (const w of ["bea", "carl", "gf", "adm"]) expect(await code(lesen(w)), w).toBe("42501");
    expect(await code(schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Hallo" }))).toBe("42501");
    expect(await code(glocken(true))).toBe("42501");
    const blind = await glocken();
    expect(blind.ausgefuehrt).toBe(false);
    expect((await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n).toBe(vorher);
    expect(await glockenZeilen()).toEqual([]);
    await schalter({});
  });
});

describe("② refus de compte", () => {
  it("refus · anon, Mitarbeiter, compte inactif → 42501 (lire et écrire)", async () => {
    await schalter(AN);
    for (const w of [null, "mia", "ina"]) {
      expect(await code(lesen(w)), String(w)).toBe("42501");
      expect(await code(schreiben(w, { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "x" })), String(w)).toBe("42501");
    }
    expect(await code(als(null, () => q("select public.tagesbericht_uebergabe_glocken() r")))).toBe("42501");
    expect(await code(als("gf", () => q("select public.tagesbericht_uebergabe_glocken() r")))).toBe("42501");
    for (const f of ["tagesbericht_uebergabe_an()", "tagesbericht_uebergabe_konto()", `tagesbericht_uebergabe_json('${uid(99)}')`,
      `tagesbericht_uebergabe_tage('${uid(99)}', '${uid(99)}')`]) {
      expect(await code(als("gf", () => q(`select public.${f}`))), f).toBe("42501");
    }
    expect(await code(als("bea", () => q("select * from public.tagesbericht_uebergaben")))).toBe("42501");
    expect(await code(als("gf", () => q("select * from public.tagesbericht_uebergaben")))).toBe("42501");
  });
});

let NOTIZ;
describe("③ écrire (titulaire)", () => {
  it("la titulaire écrit sa note sur SA fenêtre et SA fonction : texte coupé aux bords, version 1", async () => {
    await schalter(AN);
    const r = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "  Belege liegen im Fach.\r\nBitte Freitag abgleichen.  ", grund: "krank" });
    NOTIZ = r.id;
    expect(r).toMatchObject({ fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Belege liegen im Fach.\nBitte Freitag abgleichen.", version: 1, archiviert: false });
    expect(Object.keys(r).sort()).toEqual(["archiviert", "fenster_id", "funktion_id", "geaendert_am", "id", "text", "version"]);
    const zeile = await eins("select * from public.tagesbericht_uebergaben where id = $1", [NOTIZ]);
    expect(zeile.profil_id).toBe(K.bea.sub);
    expect(zeile.korrekturen).toEqual([]);
    expect(JSON.stringify(zeile)).not.toMatch(/krank/);
  });
  it("rejeu identique (même avec une version dépassée) → la note telle quelle, rien ne bouge", async () => {
    const r = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Belege liegen im Fach.\nBitte Freitag abgleichen." }, 0);
    expect(r.version).toBe(1);
    const r2 = await schreiben("bea", { id: NOTIZ, text: "Belege liegen im Fach.\nBitte Freitag abgleichen." }, 7);
    expect(r2.version).toBe(1);
  });
  it("changer : version lue → version + 1, trace { art:'text_geaendert', am, durch:'selbst' } SANS l'ancien texte", async () => {
    const r = await schreiben("bea", { id: NOTIZ, text: "Belege im Fach links." }, 1);
    expect(r).toMatchObject({ version: 2, text: "Belege im Fach links." });
    const k = (await eins("select korrekturen from public.tagesbericht_uebergaben where id = $1", [NOTIZ])).korrekturen;
    expect(k.map((x) => Object.keys(x).sort())).toEqual([["am", "art", "durch"]]);
    expect(k[0]).toMatchObject({ art: "text_geaendert", durch: "selbst" });
    expect(JSON.stringify(k)).not.toMatch(/Freitag|Fach/);
  });
  it("refus · version dépassée → PT409 (jamais 40001) ; une neuve avec une version ≠ 0 → PT409 ; rien écrit", async () => {
    expect(await code(schreiben("bea", { id: NOTIZ, text: "Andere Fassung" }, 1))).toBe("PT409");
    expect(await code(schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Andere Fassung" }, null))).toBe("PT409");
    expect(await code(schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "akten", text: "Akten neu" }, 3))).toBe("PT409");
    expect((await eins("select text, version from public.tagesbericht_uebergaben where id = $1", [NOTIZ]))).toEqual({ text: "Belege im Fach links.", version: 2 });
    expect((await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n).toBe(1);
  });
  it("une note par (fenêtre, fonction) : écrire sans id sur la même paire = changer la note existante (version lue)", async () => {
    const r = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Belege im Fach rechts." }, 2);
    expect(r).toMatchObject({ id: NOTIZ, version: 3 });
  });
});

describe("④ refus nommés", () => {
  it.each([
    ["pas un objet", "[1]", "22023"],
    ["null", undefined, "22023"],
    ["id mal formé", { id: "nicht-uuid", text: "x" }, "22023"],
    ["id inconnu", { id: uid(98), text: "x" }, "22023"],
    ["fenêtre inconnue", { fenster_id: uid(97), funktion_id: "tank", text: "x" }, "22023"],
    ["sans fonction", { fenster_id: "FB", text: "x" }, "22023"],
    ["texte pas une chaîne", { fenster_id: "FB", funktion_id: "akten", text: 5 }, "22023"],
    ["texte vide", { fenster_id: "FB", funktion_id: "akten", text: "  \n " }, "22023"],
    ["texte de 501 caractères", { fenster_id: "FB", funktion_id: "akten", text: "x".repeat(501) }, "22023"],
    ["caractère de contrôle", { fenster_id: "FB", funktion_id: "akten", text: "a\u0007b" }, "22023"],
    ["fonction où elle n'est pas titulaire (LN est à Carl)", { fenster_id: "FB", funktion_id: "ln", text: "x" }, "42501"],
    ["fonction d'autrui (post est à Dora)", { fenster_id: "FB", funktion_id: "post", text: "x" }, "42501"],
    ["fonction archivée", { fenster_id: "FB", funktion_id: "alt", text: "x" }, "42501"],
    ["archiver sans note", { fenster_id: "FB", funktion_id: "akten", archiviert: true }, "22023"],
  ])("refus · %s → %s, rien écrit", async (_n, notiz, erwartet) => {
    const n = typeof notiz === "string" ? notiz
      : notiz === undefined ? undefined : JSON.parse(JSON.stringify(notiz).replace('"FB"', JSON.stringify(FENSTER_BEA)));
    const vorher = (await eins("select count(*)::int n, sum(version)::int v from public.tagesbericht_uebergaben"));
    const r = typeof n === "string"
      ? await code(rpc("bea", "select public.tagesbericht_uebergabe_schreiben($1::jsonb, null) r", [n]))
      : await code(schreiben("bea", n));
    expect(r).toBe(erwartet);
    expect(await eins("select count(*)::int n, sum(version)::int v from public.tagesbericht_uebergaben")).toEqual(vorher);
  });
  it("500 caractères exactement : accepté (et archivée ensuite)", async () => {
    const r = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "akten", text: "ä".repeat(500) });
    expect(r.text).toHaveLength(500);
    await schreiben("bea", { id: r.id, archiviert: true }, 1);
  });
  it("refus · la fenêtre d'autrui → 42501 : un collègue, le remplaçant, le Teamleiter, et la leitung qui écrit un TEXTE", async () => {
    for (const w of ["carl", "dora", "tl", "gf", "adm"]) {
      expect(await code(schreiben(w, { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Fremd" })), w).toBe("42501");
      expect(await code(schreiben(w, { id: NOTIZ, text: "Fremd" }, 3)), w).toBe("42501");
    }
    expect(await code(schreiben("tl", { id: NOTIZ, archiviert: true }, 3))).toBe("42501");
    expect(await code(schreiben("carl", { id: NOTIZ, schwaerzen: true }, 3))).toBe("42501");
  });
  it("refus · fenêtre archivée → 22023 ; fenêtre finie depuis plus de 7 jours → 22023", async () => {
    await schalter(AN);
    const alt = await fenster("bea", { von: "2026-11-02", bis: "2026-11-06" });
    expect(await meldung(schreiben("bea", { fenster_id: alt.id, funktion_id: "tank", text: "Spät" }))).toMatch(/^22023 Abwesenheit liegt mehr als 7 Tage zurück/);
    const neu = await fenster("bea", { von: "2026-12-07", bis: "2026-12-08" });
    await fenster("bea", { id: neu.id, archiviert: true }, neu.version);
    expect(await meldung(schreiben("bea", { fenster_id: neu.id, funktion_id: "tank", text: "Weg" }))).toMatch(/^22023 Abwesenheit ist archiviert/);
  });
});

describe("⑤ qui lit", () => {
  it("le porteur `vertretung` (Carl, rang 1) : la note de Tank, avec SES jours (25, 26, 27) ; Dora (rang 2) : rien", async () => {
    await schalter(AN);
    const c = await lesen("carl");
    expect(c.fuer_mich).toEqual([{ id: NOTIZ, funktion_id: "tank", funktion: "Tank", text: "Belege im Fach rechts.", tage: ["2026-11-25", "2026-11-26", "2026-11-27"] }]);
    expect((await lesen("dora")).fuer_mich).toEqual([]);
    expect(c.leitung).toBeUndefined();
  });
  it("« Kann nicht » de Carl le 26 → Dora porte le 26 et lit la note pour ce jour seul ; Carl garde 25 et 27", async () => {
    await kannNicht("carl", "tank", "2026-11-26");
    expect((await lesen("dora")).fuer_mich.map((x) => [x.id, x.tage])).toEqual([[NOTIZ, ["2026-11-26"]]]);
    expect((await lesen("carl")).fuer_mich[0].tage).toEqual(["2026-11-25", "2026-11-27"]);
    await kannNicht("carl", "tank", "2026-11-26", true);
    expect((await lesen("dora")).fuer_mich).toEqual([]);
  });
  it("la titulaire lit les siennes (eigene : sa fenêtre, ses fonctions, la note) ; elle n'est jamais « für mich »", async () => {
    const b = await lesen("bea");
    const f = b.eigene.find((x) => x.fenster_id === FENSTER_BEA);
    expect(f).toMatchObject({ von: "2026-11-25", bis: "2026-11-27" });
    expect(f.funktionen.map((x) => [x.funktion_id, x.notiz ? x.notiz.version : null])).toEqual([["tank", 3], ["akten", null]]);
    expect(b.fuer_mich).toEqual([]);
  });
  it("la leitung (GF ET Admin) lit toutes les notes actives ; JAMAIS le Teamleiter (qui ne lit que lui-même)", async () => {
    for (const w of ["gf", "adm"]) {
      const l = (await lesen(w)).leitung;
      expect(l.map((x) => [x.id, x.profil_id, x.funktion, x.von, x.bis]), w).toEqual([[NOTIZ, K.bea.sub, "Tank", "2026-11-25", "2026-11-27"]]);
    }
    const t = await lesen("tl");
    expect(t.leitung).toBeUndefined();
    expect(t.fuer_mich).toEqual([]);   // remplaçant de LN (rang 2), mais LN est porté par Carl
    expect(JSON.stringify(t)).not.toMatch(/Belege/);
  });
  it("fenêtre « bis auf Weiteres » : la note se lit tant que la fenêtre est ouverte, jour par jour, bornée à heute + 55 (62 jours, la borne de D1)", async () => {
    const offen = await fenster("dora", { von: "2026-11-30", bis: null });
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values ($1, $2, 'post', 'vertretung', '2026-01-01', 1)", [uid(40), K.carl.sub]);
    const n = await schreiben("dora", { fenster_id: offen.id, funktion_id: "post", text: "Post bitte täglich holen." });
    const tage = (await lesen("carl")).fuer_mich.find((x) => x.id === n.id).tage;
    expect(tage[0]).toBe("2026-11-30");
    expect(tage.at(-1)).toBe("2027-01-19");   // heute + 55 ; les week-ends et fériés RP : personne n'est appelé
    expect(tage).not.toContain("2026-12-05");
    expect(tage).not.toContain("2026-12-25");
    await schreiben("dora", { id: n.id, archiviert: true }, 1);
    await q("update public.tagesbericht_zuordnungen set archiviert_am = now() where id = $1", [uid(40)]);
    await fenster("dora", { id: offen.id, archiviert: true }, offen.version);
  });
});

describe("⑥ non-fuite", () => {
  it("le remplaçant ne reçoit ni la fenêtre (von/bis), ni l'id ou le nom de la titulaire, ni un statut, ni la quelle, ni une date de pose", async () => {
    await schalter(AN);
    await q("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, '2026-11-25', 'krank')", [K.bea.sub]);
    const c = await lesen("carl");
    for (const e of c.fuer_mich) expect(Object.keys(e).sort()).toEqual(["funktion", "funktion_id", "id", "tage", "text"]);
    const t = JSON.stringify(c.fuer_mich);
    expect(t).not.toContain(K.bea.sub);
    expect(t).not.toContain(FENSTER_BEA);
    expect(t).not.toMatch(/Bea|krank|urlaub|frei|selbst|leitung|quelle|von|bis|erstellt|geaendert|profil/);
  });
  it("la table et le JSON n'ont aucune colonne ni clé de motif, de catégorie ou de statut", async () => {
    const spalten = (await q(`select column_name c from information_schema.columns where table_schema = 'public'
      and table_name = 'tagesbericht_uebergaben' order by ordinal_position`)).map((x) => x.c);
    expect(spalten).toEqual(["id", "fenster_id", "funktion_id", "profil_id", "text", "version", "erstellt_am", "geaendert_am", "korrekturen", "archiviert_am"]);
  });
});

describe("⑦ archiver, schwärzen ; jamais de DELETE", () => {
  it("la leitung SCHWÄRZT une note (texte → null, archivée, trace durch 'leitung') ; rejeu = la note ; plus lisible pour le remplaçant", async () => {
    await schalter(AN);
    const n = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "akten", text: "Ich bin krank, Akten liegen bei Carl." });
    const r = await schreiben("gf", { id: n.id, schwaerzen: true }, 1);
    expect(r).toMatchObject({ text: null, archiviert: true, version: 2 });
    expect(await schreiben("gf", { id: n.id, schwaerzen: true }, 2)).toMatchObject({ text: null, version: 2 });
    const k = (await eins("select korrekturen from public.tagesbericht_uebergaben where id = $1", [n.id])).korrekturen;
    expect(k).toEqual([expect.objectContaining({ art: "geschwaerzt", durch: "leitung" })]);
    expect(JSON.stringify(k)).not.toMatch(/krank|Carl/);
    expect(await meldung(schreiben("bea", { id: n.id, text: "neu" }, 2))).toMatch(/^22023 Übergabe ist archiviert/);
  });
  it("la titulaire archive (trace durch 'selbst') : le remplaçant ne la lit plus ; une neuve peut suivre ; l'Admin schwärzt aussi", async () => {
    const r = await schreiben("bea", { id: NOTIZ, archiviert: true }, 3);
    expect(r).toMatchObject({ archiviert: true, version: 4, text: "Belege im Fach rechts." });
    expect((await lesen("carl")).fuer_mich).toEqual([]);
    expect(await schreiben("bea", { id: NOTIZ, archiviert: true }, 1)).toMatchObject({ version: 4 });   // rejeu
    const neu = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "tank", text: "Neue Übergabe für Tank." });
    expect(neu.id).not.toBe(NOTIZ);
    NOTIZ = neu.id;
    const x = await schreiben("bea", { fenster_id: FENSTER_BEA, funktion_id: "akten", text: "Akten: nichts offen." });
    expect(await schreiben("adm", { id: x.id, schwaerzen: true }, 1)).toMatchObject({ text: null, archiviert: true });
    expect((await lesen("carl")).fuer_mich.map((e) => e.id)).toEqual([NOTIZ]);
  });
  it("refus · archiver avec une version dépassée → PT409", async () => {
    expect(await code(schreiben("bea", { id: NOTIZ, archiviert: true }, 9))).toBe("PT409");
  });
  it("refus · service_role : ni DELETE ni TRUNCATE (42501), les lignes restent", async () => {
    const n = (await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n;
    expect(await code(als("dienst", () => q("delete from public.tagesbericht_uebergaben")))).toBe("42501");
    expect(await code(als("dienst", () => q("truncate public.tagesbericht_uebergaben")))).toBe("42501");
    expect((await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n).toBe(n);
    const rechte = await eins(`select has_table_privilege('service_role', 'public.tagesbericht_uebergaben', 'select') s,
      has_table_privilege('service_role', 'public.tagesbericht_uebergaben', 'update') u,
      has_table_privilege('service_role', 'public.tagesbericht_uebergaben', 'delete') d,
      has_table_privilege('authenticated', 'public.tagesbericht_uebergaben', 'select') a,
      has_table_privilege('anon', 'public.tagesbericht_uebergaben', 'select') x`);
    expect(rechte).toEqual({ s: true, u: true, d: false, a: false, x: false });
  });
});

describe("⑧ cloches", () => {
  const NAMEN = Object.values(K).flatMap((k) => [k.name, ...k.name.split(" "), k.email]);
  it("à blanc (défaut) : des nombres seulement, rien écrit", async () => {
    await schalter(AN);
    const r = await glocken();
    expect(r).toEqual({ heute: HEUTE, ausgefuehrt: false, glocke: "da", soll: 2, senden: 2, zurueckziehen: 0, unveraendert: 0 });
    expect(await glockenZeilen()).toEqual([]);
  });
  it("réel : le porteur `vertretung` d'aujourd'hui reçoit « Funktion Tank heute zu vertreten » (et Akten) ; aucun nom de personne ; quelle_id stable", async () => {
    const r = await glocken(true);
    expect(r).toMatchObject({ ausgefuehrt: true, soll: 2, senden: 2 });
    const z = await glockenZeilen();
    expect(z.map((x) => [wer(x.empfaenger_id), x.quelle_id])).toEqual([["carl", "tagesbericht:vertretung:akten:2026-11-25"], ["carl", "tagesbericht:vertretung:tank:2026-11-25"]]);
    expect(z[1]).toEqual({ empfaenger_id: K.carl.sub, quelle_id: "tagesbericht:vertretung:tank:2026-11-25", typ: "tagesbericht_vertretung",
      p: "wichtig", titel: "Funktion Tank heute zu vertreten", text: "Tagesbericht · 25.11.2026 · Übergabe und Aufgaben in „Mein Tagesbericht“.",
      ziel: { view: "tagesbericht" }, zurueck: false });
    for (const n of NAMEN) expect(JSON.stringify(z), n).not.toContain(n);
  });
  it("rejeu : rien n'est réécrit (unveraendert), la cloche garde son âge", async () => {
    const vor = await eins("select created_at from public.notifications where quelle_id = 'tagesbericht:vertretung:tank:2026-11-25'");
    expect(await glocken(true)).toMatchObject({ senden: 0, unveraendert: 2, zurueckziehen: 0 });
    expect(await eins("select created_at from public.notifications where quelle_id = 'tagesbericht:vertretung:tank:2026-11-25'")).toEqual(vor);
  });
  it("ungedeckt : la leitung (GF, Admin) reçoit une cloche par (fonction, jour ouvré) des 3 jours ouvrés ; jamais le Teamleiter ni un compte bureau", async () => {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ('frei', 'Ohne Leute', 5)");
    FENSTER_DORA = (await fenster("dora", { von: "2026-11-26", bis: "2026-11-26" })).id;   // Post n'a plus personne le 26
    const r = await glocken(true);
    const z = (await glockenZeilen()).filter((x) => x.typ === "tagesbericht_ungedeckt");
    // « Ohne Leute » n'a personne : ungedeckt les trois jours ; Post le 26
    expect(z.map((x) => [wer(x.empfaenger_id), x.quelle_id]).sort()).toEqual([
      ["adm", "tagesbericht:ungedeckt:frei:2026-11-25"], ["adm", "tagesbericht:ungedeckt:frei:2026-11-26"], ["adm", "tagesbericht:ungedeckt:frei:2026-11-27"],
      ["adm", "tagesbericht:ungedeckt:post:2026-11-26"],
      ["gf", "tagesbericht:ungedeckt:frei:2026-11-25"], ["gf", "tagesbericht:ungedeckt:frei:2026-11-26"], ["gf", "tagesbericht:ungedeckt:frei:2026-11-27"],
      ["gf", "tagesbericht:ungedeckt:post:2026-11-26"]].sort());
    expect(r.senden).toBe(8);
    const p = z.find((x) => x.quelle_id === "tagesbericht:ungedeckt:post:2026-11-26");
    expect(p).toMatchObject({ titel: "Funktion Post am 26.11. ungedeckt", ziel: { view: "tagesberichte_team" }, p: "wichtig",
      text: "Niemand trägt die Funktion an diesem Werktag — bitte den Vertretungsplan prüfen." });
    for (const n of NAMEN) expect(JSON.stringify(z), n).not.toContain(n);
  });
  it("le jour redevient couvert → la cloche est RETIRÉE (zurueckgezogen_am), jamais supprimée ; aucune autre ne bouge", async () => {
    const n = (await eins("select count(*)::int n from public.notifications")).n;
    const f = await eins("select version from public.tagesbericht_fenster where id = $1", [FENSTER_DORA]);
    await fenster("dora", { id: FENSTER_DORA, archiviert: true }, f.version);
    const r = await glocken(true);
    expect(r).toMatchObject({ zurueckziehen: 2, senden: 0 });
    expect((await eins("select count(*)::int n from public.notifications")).n).toBe(n);
    const z = await glockenZeilen();
    expect(z.filter((x) => x.zurueck).map((x) => [wer(x.empfaenger_id), x.quelle_id]).sort())
      .toEqual([["adm", "tagesbericht:ungedeckt:post:2026-11-26"], ["gf", "tagesbericht:ungedeckt:post:2026-11-26"]]);
  });
  it("redevenu ungedeckt (garde anti-résurrection « an ») → la cloche revit, avec un texte daté « erneut gemeldet »", async () => {
    await schalter({ ...AN, "glocke:keine_auferstehung_1064": "an" });
    FENSTER_DORA = (await fenster("dora", { von: "2026-11-26", bis: "2026-11-26" })).id;
    expect(await glocken(true)).toMatchObject({ senden: 2 });
    const z = (await glockenZeilen()).filter((x) => x.quelle_id === "tagesbericht:ungedeckt:post:2026-11-26");
    expect(z.map((x) => x.zurueck)).toEqual([false, false]);
    for (const x of z) expect(x.text).toMatch(/^Niemand trägt .* · erneut gemeldet \d\d\.\d\d\. \d\d:\d\d$/);
    await schalter(AN);
  });
  it("le porteur change (« Kann nicht » de Carl aujourd'hui) → sa cloche est retirée, Dora (rang 2) reçoit la sienne", async () => {
    await kannNicht("carl", "tank", "2026-11-25");
    await glocken(true);
    const z = (await glockenZeilen()).filter((x) => x.typ === "tagesbericht_vertretung");
    expect(z.map((x) => [wer(x.empfaenger_id), x.quelle_id.split(":")[2], x.zurueck])).toEqual([["carl", "akten", false], ["carl", "tank", true], ["dora", "tank", false]]);
    await kannNicht("carl", "tank", "2026-11-25", true);
  });
  it("week-end : personne n'est appelé (aucune cloche « heute zu vertreten ») ; les 3 jours ouvrés suivants seulement", async () => {
    await heute("2026-11-28");
    const r = await glocken();
    expect(r.heute).toBe("2026-11-28");
    expect(r.soll).toBe(6);   // « Ohne Leute » lundi 30.11, mardi 1.12, mercredi 2.12 × GF, Admin
    await heute(HEUTE);
  });
  it("notification_upsert absente → rien n'est écrit, glocke « fehlt »", async () => {
    await db.exec("alter function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) rename to notification_upsert_weg");
    try {
      const vor = await glockenZeilen();
      const r = await glocken(true);
      expect(r).toMatchObject({ glocke: "fehlt", ausgefuehrt: false });
      expect(await glockenZeilen()).toEqual(vor);
    } finally {
      await db.exec("alter function public.notification_upsert_weg(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) rename to notification_upsert");
    }
  });
  it("le job est service_role SEUL ; sans clé (AUS) le réel refuse et les cloches existantes restent telles quelles", async () => {
    const vor = await glockenZeilen();
    await schalter({});
    expect(await code(glocken(true))).toBe("42501");
    expect(await glockenZeilen()).toEqual(vor);
    const r = await eins(`select has_function_privilege('authenticated', 'public.tagesbericht_uebergabe_glocken(boolean)', 'execute') a,
      has_function_privilege('service_role', 'public.tagesbericht_uebergabe_glocken(boolean)', 'execute') s`);
    expect(r).toEqual({ a: false, s: true });
  });
});

describe("⑨ Auskunft (Art. 15)", () => {
  const ALT = () => block(lies(A3), "tagesbericht_auskunft")
    .replace("create or replace function public.tagesbericht_auskunft(", "create or replace function public.tagesbericht_auskunft_gestern(")
    .replace(/\nrevoke[\s\S]*$/, "");
  it("Auskunft = corps A+3 + uebergaben · sans note : le JSON d'A+3, au bit près (sommaire et année), sections d'A+3 comprises", async () => {
    await db.exec(ALT());
    await schalter({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an",
      "tagesbericht:dialog": "an", "tagesbericht:ziele": "an" });
    await q("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, '2026-11-24', 'buero')", [K.tl.sub]);
    for (const w of ["tl", "gf"]) {
      for (const j of [null, 2026]) {
        const heuteR = await als(w, () => q("select public.tagesbericht_auskunft($1)::text r", [j]));
        const gestern = await als(w, () => q("select public.tagesbericht_auskunft_gestern($1)::text r", [j]));
        expect(heuteR[0].r, `${w} ${j}`).toBe(gestern[0].r);
      }
    }
  });
  it("Auskunft = corps A+3 + uebergaben · avec note : les sections d'A+3 telles quelles (vertretung : fenster, absagen) + `uebergaben` (korrekturen sans texte) ; l'année : celle d'A+3", async () => {
    await kannNicht("carl", "tank", "2026-11-27");
    const b = await als("bea", () => q("select public.tagesbericht_auskunft() r")).then((r) => r[0].r);
    const gestern = await als("bea", () => q("select public.tagesbericht_auskunft_gestern() r")).then((r) => r[0].r);
    expect(Object.keys(b).sort()).toEqual([...Object.keys(gestern), "uebergaben"].sort());
    for (const k of Object.keys(gestern)) expect(b[k], k).toEqual(gestern[k]);
    expect(b.uebergaben.map((u) => [u.funktion_id, u.archiviert, u.text === null])).toEqual(
      [["tank", true, false], ["akten", true, false], ["akten", true, true], ["tank", false, false], ["akten", true, true]]);
    expect(b.uebergaben.flatMap((u) => u.korrekturen).map((k) => k.art + "/" + k.durch).sort()).toEqual(
      ["archiviert/selbst", "archiviert/selbst", "geschwaerzt/leitung", "geschwaerzt/leitung", "text_geaendert/selbst", "text_geaendert/selbst"].sort());
    expect(JSON.stringify(b.uebergaben)).not.toMatch(/Ich bin krank|Belege liegen/);
    // Carl a une absage et (plus tard) une fenêtre, mais aucune note : le JSON d'hier, au bit près
    const c = await als("carl", () => q("select public.tagesbericht_auskunft()::text r")).then((r) => r[0].r);
    expect(c).toBe(await als("carl", () => q("select public.tagesbericht_auskunft_gestern()::text r")).then((r) => r[0].r));
    expect(JSON.parse(c).vertretung.absagen.length).toBeGreaterThan(0);   // la section d'A+3 est gardée
    expect(b.vertretung.fenster.length).toBeGreaterThan(0);
    for (const w of ["bea", "carl"]) {
      const j = await als(w, () => q("select public.tagesbericht_auskunft(2026)::text r")).then((r) => r[0].r);
      expect(j).toBe(await als(w, () => q("select public.tagesbericht_auskunft_gestern(2026)::text r")).then((r) => r[0].r));
    }
    // le texte : celui d'A+3, coupé en UN point (avant le « return v_aus » du sommaire), où s'insère seul le bloc de D4
    const a3 = block(lies(A3), "tagesbericht_auskunft");
    const d4 = block(lies(MIG_PFAD), "tagesbericht_auskunft");
    const k = a3.indexOf("    return v_aus;\n  end if;\n  v_aus := jsonb_build_object(\n    'jahr'");
    expect(k).toBeGreaterThan(1000);
    expect(d4.startsWith(a3.slice(0, k))).toBe(true);
    expect(d4.endsWith(a3.slice(k))).toBe(true);
    const zusatz = d4.slice(k, d4.length - (a3.length - k));
    expect(zusatz).toMatch(/^ {4}-- D4 \(20261125320000\)/);
    expect(zusatz).toMatch(/'uebergaben'/);
    expect(zusatz).not.toMatch(/tagesbericht_(fenster|absagen|rueckmeldungen|ziele)\b/);
    await db.exec("drop function public.tagesbericht_auskunft_gestern(int)");
  });
  it("refus · clé datenschutz absente → 42501 (inchangé)", async () => {
    await schalter(AN);
    expect(await code(als("bea", () => q("select public.tagesbericht_auskunft()")))).toBe("42501");
  });
});

describe("⑩ purge (Q5) : la liste d'A+3 + les notes", () => {
  const ALT = () => block(lies(A3), "tagesbericht_aufbewahrung_purgen")
    .replace("create or replace function public.tagesbericht_aufbewahrung_purgen(", "create or replace function public.tagesbericht_purgen_gestern(")
    .replace(/\ncomment on[\s\S]*$/, "");
  it("à blanc : les 12 tables d'A+3 comptent comme la purge d'A+3 ; les notes s'ajoutent ; la note d'une fenêtre finie échoit, une fenêtre ouverte garde la sienne", async () => {
    await db.exec(ALT());
    await heute("2030-01-05");
    await schalter({});
    const r = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen() r")).then((x) => x[0].r);
    const g = await als("dienst", () => q("select public.tagesbericht_purgen_gestern() r")).then((x) => x[0].r);
    for (const k of ["vorher", "faellig", "geloescht", "nachher"]) {
      const { tagesbericht_uebergaben: u, ...rest } = r[k];
      expect(rest, k).toEqual(g[k]);
      expect(Object.keys(rest).length, k).toBe(12);
      expect(typeof u, k).toBe("number");
    }
    const alle = (await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n;
    const faellig = (await eins(`select count(*)::int n from public.tagesbericht_uebergaben u join public.tagesbericht_fenster w on w.id = u.fenster_id
      where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < '2027-01-01'`)).n;
    expect(r.vorher.tagesbericht_uebergaben).toBe(alle);
    expect(r.faellig.tagesbericht_uebergaben).toBe(faellig);
    expect(faellig).toBeGreaterThan(0);
  });
  it("réel (clé aufbewahrung_loeschen) : la purge réelle RÉUSSIT avec des notes posées sur des fenêtres à purger (notes avant fenêtres) ; compte AVANT / APRÈS ; une note d'une fenêtre ouverte RESTE ; rejeu = 0", async () => {
    const offen = await (async () => { await heute(HEUTE); await schalter(AN); const f = await fenster("carl", { von: "2026-12-01", bis: null });
      await schreiben("carl", { fenster_id: f.id, funktion_id: "ln", text: "LN offen." }); return f.id; })();
    await heute("2030-01-05");
    await schalter({ "tagesbericht:aufbewahrung_loeschen": "an" });
    const r = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen(null, true) r")).then((x) => x[0].r);
    expect(r.geloescht.tagesbericht_uebergaben).toBe(r.faellig.tagesbericht_uebergaben);
    expect(r.nachher.tagesbericht_uebergaben).toBe(r.vorher.tagesbericht_uebergaben - r.geloescht.tagesbericht_uebergaben);
    expect((await q("select fenster_id from public.tagesbericht_uebergaben")).map((x) => x.fenster_id)).toEqual([offen]);
    // la fenêtre de Bea (bis 27.11.2026 < 01.01.2027) est partie AVEC A+3, et ses notes AVANT elle
    expect(r.geloescht.tagesbericht_fenster).toBeGreaterThan(0);
    expect(await eins("select count(*)::int n from public.tagesbericht_fenster where id = $1", [FENSTER_BEA])).toEqual({ n: 0 });
    expect(r.geloescht.tagesbericht_uebergaben).toBeGreaterThan(0);
    const p = await eins("select zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 1");
    expect(Object.keys(p.zahlen.geloescht).sort()).toEqual(["tagesbericht_absagen", "tagesbericht_eintraege", "tagesbericht_erinnerungen", "tagesbericht_faden_gelesen",
      "tagesbericht_fenster", "tagesbericht_gf_punkte", "tagesbericht_rueckmeldungen", "tagesbericht_tage", "tagesbericht_uebergaben", "tagesbericht_weitergaben",
      "tagesbericht_ziel_messpunkte", "tagesbericht_ziel_schritte", "tagesbericht_ziele"]);
    const r2 = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen(null, true) r")).then((x) => x[0].r);
    expect(r2.geloescht.tagesbericht_uebergaben).toBe(0);
    await db.exec("drop function public.tagesbericht_purgen_gestern(date, boolean)");
    await heute(HEUTE);
    await schalter({});
  });
  it("le texte : chaque DELETE de la migration est dans la purge (celle d'A+3 + les notes, AVANT les fenêtres) ; ni TRUNCATE ni DROP TABLE ; les lignes d'A+3 toutes gardées, dans l'ordre", () => {
    const t = lies(MIG_PFAD).replace(/--[^\n]*/g, "");
    const purge = block(t, "tagesbericht_aufbewahrung_purgen");
    const deletes = [...t.matchAll(/\bdelete\s+from\s+public\.(\w+)/gi)].map((m) => m[1]);
    expect(deletes).toEqual(["tagesbericht_eintraege", "tagesbericht_tage", "tagesbericht_erinnerungen", "tagesbericht_rueckmeldungen",
      "tagesbericht_faden_gelesen", "tagesbericht_gf_punkte", "tagesbericht_weitergaben", "tagesbericht_ziel_messpunkte", "tagesbericht_ziel_schritte",
      "tagesbericht_ziele", "tagesbericht_absagen", "tagesbericht_uebergaben", "tagesbericht_fenster"]);
    expect([...purge.matchAll(/\bdelete\s+from/gi)]).toHaveLength(13);
    // chaque ligne du corps d'A+3 se retrouve, dans l'ordre, dans le nôtre — sauf exactement les deux qu'on étend
    const a3 = block(lies(A3), "tagesbericht_aufbewahrung_purgen").split("\n");
    const d4 = block(lies(MIG_PFAD), "tagesbericht_aufbewahrung_purgen").split("\n");
    let j = 0; const fehlt = [];
    for (const z of a3) { const i = d4.indexOf(z, j); if (i === -1) fehlt.push(z.trim().slice(0, 40)); else j = i + 1; }
    expect(fehlt).toEqual(["public.tagesbericht_ziele, public.tagesb", "'Tagesbericht A+ (Q5) + A+3 : Aufbewahru"]);
    expect(t).not.toMatch(/\btruncate\b|\bdrop\s+table\b/i);
  });
});

describe("⑪ la maison", () => {
  it("(wortlaut-532 ⑪) plus une seule fonction de la maison ne lève 40001 ; nos écrivains portent PT409", async () => {
    const reste = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosrc ~ '40001'");
    expect(reste.map((r) => r.proname)).toEqual([]);
    const pt = await eins(`select (select count(*) from regexp_matches(p.prosrc, 'PT409', 'g'))::int n from pg_proc p
      where p.oid = 'public.tagesbericht_uebergabe_schreiben(jsonb,integer)'::regprocedure`);
    expect(pt.n).toBe(4);
    expect(lies(MIG_PFAD).replace(/--[^\n]*/g, "")).not.toMatch(/40001/);
  });
  it("fonctions : SECURITY DEFINER, search_path '' ; EXECUTE : 2 RPC authenticated + service_role (jamais anon), le reste service_role seul", async () => {
    const f = await q(`select p.proname, p.prosecdef d, p.proconfig c,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('service_role', p.oid, 'execute') dienst
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'tagesbericht_uebergabe%' order by 1`);
    expect(f.map((x) => x.proname)).toEqual(["tagesbericht_uebergabe_an", "tagesbericht_uebergabe_glocken", "tagesbericht_uebergabe_json",
      "tagesbericht_uebergabe_konto", "tagesbericht_uebergabe_lesen", "tagesbericht_uebergabe_schreiben", "tagesbericht_uebergabe_tage"]);
    for (const x of f) {
      expect(x.d, x.proname).toBe(true);
      expect(x.c, x.proname).toEqual(['search_path=""']);
      expect(x.anon, x.proname).toBe(false);
      expect(x.dienst, x.proname).toBe(true);
      expect(x.auth, x.proname).toBe(["tagesbericht_uebergabe_lesen", "tagesbericht_uebergabe_schreiben"].includes(x.proname));
    }
    const a = await eins(`select has_function_privilege('authenticated', 'public.tagesbericht_auskunft(int)', 'execute') a,
      has_function_privilege('anon', 'public.tagesbericht_auskunft(int)', 'execute') b,
      has_function_privilege('authenticated', 'public.tagesbericht_aufbewahrung_purgen(date,boolean)', 'execute') c`);
    expect(a).toEqual({ a: true, b: false, c: false });
  });
  it("table : RLS activée, AUCUNE policy ; classe 'betrieb'", async () => {
    expect(await eins("select relrowsecurity r from pg_class where oid = 'public.tagesbericht_uebergaben'::regclass")).toEqual({ r: true });
    expect((await eins("select count(*)::int n from pg_policies where tablename = 'tagesbericht_uebergaben'")).n).toBe(0);
    expect(await eins("select klasse from public.tabellen_klassen where tabelle = 'tagesbericht_uebergaben'")).toEqual({ klasse: "betrieb" });
  });
  it("ni event_log ni app_state : écrire, archiver et sonner n'y laissent rien", async () => {
    await schalter(AN);
    const vor = await zaehler();
    const f = await fenster("bea", { von: "2026-12-14", bis: "2026-12-15" });
    const n = await schreiben("bea", { fenster_id: f.id, funktion_id: "tank", text: "Kurz." });
    await schreiben("bea", { id: n.id, text: "Kurz und klar." }, 1);
    await schreiben("bea", { id: n.id, archiviert: true }, 2);
    await glocken(true);
    await lesen("gf");
    const nach = await zaehler();
    expect(nach.app_state).toBe(vor.app_state);
    expect((await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht_uebergaben%'")).n).toBe(0);
    await schalter({});
  });
  it("PAIE : aucun objet de paie, d'Urlaub, d'Abwesenheit RH, de Zeitbefund ni du Stundenzettel n'est nommé par le code de la migration", () => {
    const t = lies(MIG_PFAD).replace(/--[^\n]*/g, "").toLowerCase();
    expect(t).not.toMatch(/public\.\w*(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)|app_state|event_log/);
  });
});

describe("⑫ aller → retour → re-aller", () => {
  it("l'inverse remet tagesbericht_auskunft et la purge d'A+3 (20261125310000) À L'OCTET : le texte, puis le corps en base", async () => {
    const inv = lies(INVERSE);
    expect(block(inv, "tagesbericht_auskunft")).toBe(block(lies(A3), "tagesbericht_auskunft"));
    expect(block(inv, "tagesbericht_aufbewahrung_purgen")).toBe(block(lies(A3), "tagesbericht_aufbewahrung_purgen"));
    expect(block(inv, "tagesbericht_auskunft").length).toBeGreaterThan(2000);
    const zeilen = (await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n;
    await db.exec(ohneSupabaseExtension(inv));
    expect(await prosrcMd5("public.tagesbericht_auskunft(int)")).toBe(a3Prosrc.auskunft);
    expect(await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)")).toBe(a3Prosrc.purgen);
    expect(await prosrcMd5("public.tagesbericht_stufen_schwaerzen(text,uuid,text,integer)")).not.toBeNull();   // A+3 intacte
    expect((await q("select proname from pg_proc where proname like 'tagesbericht_uebergabe%'"))).toEqual([]);
    expect((await eins("select count(*)::int n from public.tagesbericht_uebergaben")).n).toBe(zeilen);
    expect(await prosrcMd5("public.tagesbericht_traeger_am(text,date)")).not.toBeNull();   // D1 intacte
  });
  it("re-aller : la migration se rejoue, les notes se relisent", async () => {
    await spielen(db, MIG);
    await schalter(AN);
    const b = await lesen("carl");
    expect(b.eigene.flatMap((f) => f.funktionen).filter((x) => x.notiz).map((x) => x.notiz.text)).toEqual(["LN offen."]);
    expect(await prosrcMd5("public.tagesbericht_auskunft(int)")).not.toBe(a3Prosrc.auskunft);
    await schalter({});
  });
});
