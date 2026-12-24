// ============================================================
//  TAGESBERICHT · PURGE Q5 — E4 Zielgespräche (20261125360000) et G1 Auftrag-Empfang (20261125370000) sous un vrai
//  Postgres (PGlite). Lève R1 (23503 sur zielgespraech_ziele.ziel_id) et R2 (tables E4/G1 hors purge) du vote k97p
//  de la purge A+3 (M3, 20261125T105528Z-M3-M8_ersatz-m3-1v9o).
//  Le monde : toutes les migrations ; le module joué après les droits de table de Supabase (comme en prod) ; puis la
//  CHAÎNE RÉELLE en FIXTURES (__tests__/fixtures/, md5 épinglés, jamais dans supabase/migrations) : D1 200000,
//  B 220000, G3 230000 (dépôt), E 240000, E4 300000 (ersatz/tb-e4-zielgespraech-r1 @dc850d28f4), A+3 310000,
//  D4 320000 ; G1 260000 (dépôt) ; F2 280000 ; G1 340000 et F2 350000 (dépôt) ; puis les nôtres.
//  Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) : 15.03.2030 → grenze 01.01.2027.
//  Données INVENTÉES, rôles seulement.
//   (e) les gardes : 360000 sans D4 → P0001 ; 370000 sans 360000 → P0001 ; la purge d'avant reste
//   ROUGE : sans 360000, un objectif échu cité par un entretien → la purge réelle lève 23503, rien n'est effacé
//   (d) à blanc : rien n'est effacé ; faellig compte les nouvelles tables
//   (a) R1 : objectif échu cité par un entretien échu → purge réelle OK, tout part
//   (b) objectif échu cité par un entretien GARDÉ → l'objectif reste, sans 23503
//   (c) un empfang échu part, un empfang non échu reste ; les Aufträge restent
//   (f) le texte : le corps d'avant MOT POUR MOT, plus des lignes ajoutées seulement ; LOCK = DELETE ; droits
//   (g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const M360 = "20261125360000_tagesbericht_purge_zielgespraech.sql";
const M370 = "20261125370000_tagesbericht_purge_auftrag_empfang.sql";
const MIG = (f) => path.join(ROOT, "supabase", "migrations", f);
const INV360 = path.join(ROOT, "supabase", "rollback", "20261125360000_tagesbericht_purge_zielgespraech_inverse.sql");
const INV370 = path.join(ROOT, "supabase", "rollback", "20261125370000_tagesbericht_purge_auftrag_empfang_inverse.sql");
const FIX = path.join(ROOT, "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const F2A = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
/** La vraie chaîne, en fixtures, md5 épinglés. */
const KETTE = {
  d1: ["20261125200000_tagesbericht_vertretung.sql", "9cb200f70358"],
  b: ["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"],
  e: ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"],
  e4: ["20261125300000_tagesbericht_zielgespraech.sql", "c84245982f93"],
  a3: ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"],
  d4: ["20261125320000_tagesbericht_uebergabe.sql", "54c673115e4d"],
  f2: ["20261125280000_tagesbericht_vorschlag.sql", "9e0b099abc50"],
};
const F = "public.tagesbericht_aufbewahrung_purgen(date,boolean)";
const LOESCHEN = "tagesbericht:aufbewahrung_loeschen";
const HEUTE = "2030-03-15";   // grenze = 01.01.2027
const E4_TAB = ["tagesbericht_zielgespraech_ziele", "tagesbericht_zielgespraeche"];
const G1_TAB = ["tagesbericht_auftrag_empfang"];

const uid = (i) => `00000000-0000-4000-8000-0000112536${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbpe.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbpe.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
  carl: { sub: uid(3), email: "person-c@tbpe.test",  role: "disposition", drole: "verwaltung", name: "Person C",  aktiv: true },
});
// objectifs : ZA échu cité par un entretien échu (GA) ; ZB échu cité par un entretien GARDÉ (GB) ;
// ZC gardé cité par un entretien échu (GC)
const Z = { a: uid(31), b: uid(32), c: uid(33) };
const G = { a: uid(41), b: uid(42), c: uid(43) };
const EMP = { alt: uid(51), neu: uid(52) };

let db, d4, rot, ohneD4, ohneD4Pro, ohne360, ohne360Pro, m360, m370, blanc, real;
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
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - '${LOESCHEN}') || excluded.value`,
[JSON.stringify(werte)]);
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const lies = (p) => fs.readFileSync(p, "utf8");
const fixSpielen = (k) => db.exec(ohneSupabaseExtension(lies(path.join(FIX, KETTE[k][0]))));
const roh = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const prosrc = () => eins(`select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure('${F}')`);
const ids = async (t, col = "id") => (await q(`select ${col}::text v from public.${t} order by 1`)).map((r) => r.v);
const anzahl = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const protokolle = () => anzahl("tagesbericht_loeschprotokoll");
/** Le bloc de la fonction : « create or replace function public.tagesbericht_aufbewahrung_purgen( » … « $$; ». */
const block = (sql) => {
  const a = sql.indexOf("create or replace function public.tagesbericht_aufbewahrung_purgen(");
  return sql.slice(a, sql.indexOf("\n$$;\n", a) + 4);
};
/** Les lignes ajoutées si `neu` = `alt` + des lignes insérées SEULEMENT ; sinon null. */
const nurEingefuegt = (alt, neu) => {
  const a = alt.split("\n"); const n = neu.split("\n"); const plus = [];
  let i = 0;
  for (const z of n) { if (i < a.length && z === a[i]) i += 1; else plus.push(z); }
  return i === a.length ? plus : null;
};
const lockListe = (b) => b.slice(b.indexOf("lock table"), b.indexOf("in share row exclusive mode"))
  .match(/public\.(tagesbericht_\w+)/g).map((x) => x.slice(7));
const deleteListe = (b) => [...b.matchAll(/delete from public\.(tagesbericht_\w+)/g)].map((m) => m[1]);
const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*aufbewahrung_purgen[^\n]*/gim);

async function daten() {
  await q("insert into public.tagesbericht_funktionen (id, name) values ('tank', 'Tank') on conflict do nothing");
  const ziel = (id, wer, von, bis) => q(`insert into public.tagesbericht_ziele (id, art, profil_id, titel, von, bis, messart, stand)
    values ($1, 'person', $2, 'Entwicklungsziel Banc', $3, $4, 'meilensteine', 'offen')`, [id, K[wer].sub, von, bis]);
  await ziel(Z.a, "bea", "2026-01-01", "2026-06-30");    // échu
  await ziel(Z.b, "carl", "2026-01-01", "2026-06-30");   // échu, mais cité par un entretien gardé
  await ziel(Z.c, "carl", "2027-01-01", "2027-06-30");   // gardé
  const gespraech = (id, wer, datum) => q(`insert into public.tagesbericht_zielgespraeche
    (id, profil_id, gf_id, datum, status, gefuehrt_am, protokoll) values ($1, $2, $3, $4, 'gefuehrt', $4, '{"vereinbarungen":["Banc"]}'::jsonb)`,
  [id, K[wer].sub, K.gf.sub, datum]);
  await gespraech(G.a, "bea", "2026-05-01");    // échu
  await gespraech(G.b, "carl", "2027-02-01");   // gardé
  await gespraech(G.c, "carl", "2026-03-01");   // échu
  await q(`insert into public.tagesbericht_zielgespraech_ziele (gespraech_id, ziel_id) values ($1, $2), ($3, $4), ($5, $6)`,
    [G.a, Z.a, G.b, Z.b, G.c, Z.c]);
  // G1 : deux Aufträge, une quittance chacun (index unique) ; l'une échue, l'autre gardée
  await q(`insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist, erstellt_am) values
    ('tba-banc-alt-0001', 'tank', 'verwaltung', '2026-04-10T12:00:00Z', '2026-04-01T08:00:00Z'),
    ('tba-banc-neu-0001', 'tank', 'verwaltung', '2027-03-10T12:00:00Z', '2027-03-01T08:00:00Z')`);
  await q(`insert into public.tagesbericht_auftrag_empfang (id, auftrag_id, profil_id, art, grund, datum, am) values
    ($1, 'tba-banc-alt-0001', $2, 'haupt', 'haupt', '2026-04-01', '2026-04-01T09:00:00Z'),
    ($3, 'tba-banc-neu-0001', $4, 'haupt', 'haupt', '2027-03-01', '2027-03-01T09:00:00Z')`, [EMP.alt, K.bea.sub, EMP.neu, K.carl.sub]);
  // un jour échu de la liste d'A+1 : témoin du « tout ou rien »
  await q("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, '2026-02-02', 'buero'), ($1, '2027-02-02', 'buero')", [K.bea.sub]);
}

beforeAll(async () => {
  for (const f of [M360, M370]) expect(migrationsListe()).toContain(f);
  // intégration TB.2 : la chaîne (D1, B, E, A+3, D4, F2, E4) est aussi dans supabase/migrations ; hors du monde, rejouée
  // depuis les fixtures (même md5, ⓪) ; les autres étapes du module ne sont pas l'objet de ce banc (comme auftrag-auskunft)
  const OHNE = [...DAVOR, LERNEN, G1, G1A, F2A, M360, M370, "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql"];   // E4-Auskunft (380000 exige E4, une fixture) : hors de ce monde
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && !OHNE.includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...OHNE, ...DEPOT] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await fixSpielen("d1");
  await fixSpielen("b");
  await spielen(db, LERNEN);
  await fixSpielen("e");
  await fixSpielen("e4");
  await fixSpielen("a3");
  // (e) 360000 SANS D4 : P0001, la purge d'A+3 reste
  const vorD4 = await prosrc();
  ohneD4 = await meldung(roh(MIG(M360)));
  ohneD4Pro = [vorD4, await prosrc()];
  await fixSpielen("d4");
  await spielen(db, G1);
  await fixSpielen("f2");
  await spielen(db, G1A);
  await spielen(db, F2A);
  d4 = await prosrc();
  // (e) 370000 SANS 360000 : P0001, la purge de D4 reste
  ohne360 = await meldung(roh(MIG(M370)));
  ohne360Pro = await prosrc();

  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await daten();

  // ROUGE : sans 360000, la purge réelle bute sur zielgespraech_ziele.ziel_id → 23503, TOUT est annulé
  await schalter({ [LOESCHEN]: "an" });
  const vor = { tage: await anzahl("tagesbericht_tage"), ziele: await anzahl("tagesbericht_ziele"), p: await protokolle() };
  rot = { meldung: await meldung(purgen("dienst", HEUTE, true)) };
  rot.nach = { tage: await anzahl("tagesbericht_tage"), ziele: await anzahl("tagesbericht_ziele"), p: await protokolle() };
  rot.vor = vor;
  await schalter({});

  await spielen(db, M360);
  m360 = await prosrc();
  await spielen(db, M370);
  m370 = await prosrc();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · purge Q5 · E4 Zielgespräche (360000) et G1 Auftrag-Empfang (370000)", () => {
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés) ; une fois intégrée dans supabase/migrations, le même fichier", () => {
    for (const [f, m] of Object.values(KETTE)) {
      expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
      if (migrationsListe().includes(f)) expect(md5(lies(path.join(process.cwd(), "supabase", "migrations", f))).slice(0, 12), f + " (dépôt)").toBe(m);   // intégration TB.2
    }
  });

  it("(e) gardes : 360000 sans D4 → P0001 ; 370000 sans 360000 → P0001 ; la purge d'avant reste", () => {
    expect(ohneD4).toMatch(/^P0001 D4 \(20261125320000_tagesbericht_uebergabe\) doit être posée avant 20261125360000/);
    expect(ohneD4Pro[1]).toEqual(ohneD4Pro[0]);
    expect(ohne360).toMatch(/^P0001 E4-Purge \(20261125360000_tagesbericht_purge_zielgespraech\) doit être posée avant 20261125370000/);
    expect(ohne360Pro).toEqual(d4);
    expect(new Set([d4.m, m360.m, m370.m]).size).toBe(3);
    expect([m360.acl, m370.acl], "ACL inchangée").toEqual([d4.acl, d4.acl]);
  });

  it("ROUGE (sans 360000) : un objectif échu cité par un entretien → 23503, rien effacé, aucun protocole", () => {
    expect(rot.meldung).toMatch(/^23503 .*tagesbericht_zielgespraech_ziele/);
    expect(rot.nach).toEqual(rot.vor);
  });

  it("(d) à blanc : rien n'est effacé ; faellig compte E4 et G1 ; nachher = vorher", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vor = {}; for (const t of [...E4_TAB, ...G1_TAB, "tagesbericht_ziele", "tagesbericht_tage"]) vor[t] = await ids(t, t === "tagesbericht_zielgespraech_ziele" ? "gespraech_id" : "id");
    blanc = await purgen("dienst");
    expect(blanc.ausgefuehrt).toBe(false);
    for (const t of [...E4_TAB, ...G1_TAB]) {
      expect(blanc.vorher, t).toHaveProperty(t);
      expect(blanc.geloescht[t], t).toBe(0);
    }
    expect(blanc.nachher).toEqual(blanc.vorher);
    expect(blanc.faellig).toMatchObject({ tagesbericht_zielgespraech_ziele: 2, tagesbericht_zielgespraeche: 2,
      tagesbericht_auftrag_empfang: 1, tagesbericht_ziele: 1, tagesbericht_tage: 1 });
    for (const [t, v] of Object.entries(vor)) expect(await ids(t, t === "tagesbericht_zielgespraech_ziele" ? "gespraech_id" : "id"), t).toEqual(v);
    expect(Object.keys(blanc.vorher)).toHaveLength(16);
    await schalter({});
  });

  it("(a)(b)(c) purge réelle : plus de 23503 ; tout l'échu part ; l'objectif cité par un entretien gardé reste", async () => {
    // refus inchangés : authenticated, anon → 42501 ; sans la clé → 42501
    for (const wer of ["gf", null]) expect(await code(purgen(wer, HEUTE, true)), String(wer)).toBe("42501");
    expect(await code(purgen("dienst", HEUTE, true)), "sans la clé").toBe("42501");
    await schalter({ [LOESCHEN]: "an" });
    const p = await protokolle();
    real = await purgen("dienst", HEUTE, true);
    expect(real.ausgefuehrt).toBe(true);
    expect(real.geloescht).toEqual(real.faellig);
    for (const t of Object.keys(real.vorher)) expect(real.vorher[t] - real.geloescht[t], t).toBe(real.nachher[t]);
    // (a) R1 : l'objectif échu ZA, son entretien échu GA et leur lien partent
    expect(await ids("tagesbericht_ziele")).toEqual([Z.b, Z.c].sort());
    expect(await ids("tagesbericht_zielgespraeche")).toEqual([G.b]);
    // (b) ZB (échu) reste, cité par GB (gardé) ; le lien de GC (échu) vers ZC (gardé) part, ZC reste
    expect(await q("select gespraech_id::text g, ziel_id::text z from public.tagesbericht_zielgespraech_ziele")).toEqual([{ g: G.b, z: Z.b }]);
    // (c) l'empfang échu part, l'autre reste ; les deux Aufträge restent
    expect(await ids("tagesbericht_auftrag_empfang")).toEqual([EMP.neu]);
    expect(await ids("tagesbericht_auftraege")).toEqual(["tba-banc-alt-0001", "tba-banc-neu-0001"]);
    // le reste de la liste fermée a suivi (tout ou rien levé)
    expect(await q("select datum::text d from public.tagesbericht_tage")).toEqual([{ d: "2027-02-02" }]);
    expect(real.geloescht).toMatchObject({ tagesbericht_zielgespraech_ziele: 2, tagesbericht_zielgespraeche: 2,
      tagesbericht_auftrag_empfang: 1, tagesbericht_ziele: 1, tagesbericht_tage: 1 });
    // protocole : une ligne, des entiers par table, sans contenu
    expect(await protokolle()).toBe(p + 1);
    const z = (await eins("select zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 1")).zahlen;
    expect(Object.keys(z).sort()).toEqual(["ausgefuehrt", "faellig", "geloescht", "grenze", "nachher", "stichtag", "vorher"]);
    for (const k of ["vorher", "faellig", "geloescht", "nachher"]) {
      expect(Object.keys(z[k]).sort(), k).toEqual(Object.keys(real.vorher).sort());
      for (const v of Object.values(z[k])) expect(Number.isInteger(v)).toBe(true);
    }
    expect(JSON.stringify(z)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Banc|tba-/);
    // rejeu : rien de plus
    const zwei = await purgen("dienst", HEUTE, true);
    expect(Object.values(zwei.geloescht).every((n) => n === 0)).toBe(true);
    await schalter({});
  });

  it("(f) le texte : le corps d'avant MOT POUR MOT + des lignes ajoutées seulement ; LOCK = DELETE ; droits ; jamais 40001", async () => {
    const bD4 = block(lies(path.join(FIX, KETTE.d4[0])));
    const b360 = block(lies(MIG(M360)));
    const b370 = block(lies(MIG(M370)));
    const plus360 = nurEingefuegt(bD4, b360);
    const plus370 = nurEingefuegt(b360, b370);
    expect(plus360, "360000 = D4 + insertions").not.toBeNull();
    expect(plus370, "370000 = 360000 + insertions").not.toBeNull();
    for (const z of plus360) expect(z, "360000 n'ajoute que de l'E4").toMatch(/zielgespraech|zg\.|-- E4 |-- ses liens|-- un objectif cité/);
    for (const z of plus370) expect(z, "370000 n'ajoute que du G1").toMatch(/auftrag_empfang|^\s*-- (G1|est échu)/);
    expect(plus360.length).toBe(20);
    expect(plus370.length).toBe(8);
    for (const b of [bD4, b360, b370]) expect(lockListe(b)).toEqual(deleteListe(b));
    expect(deleteListe(b370)).toEqual(["tagesbericht_eintraege", "tagesbericht_tage", "tagesbericht_erinnerungen",
      "tagesbericht_rueckmeldungen", "tagesbericht_faden_gelesen", "tagesbericht_gf_punkte", "tagesbericht_weitergaben",
      "tagesbericht_ziel_messpunkte", "tagesbericht_ziel_schritte", "tagesbericht_zielgespraech_ziele",
      "tagesbericht_zielgespraeche", "tagesbericht_auftrag_empfang", "tagesbericht_ziele", "tagesbericht_absagen",
      "tagesbericht_uebergaben", "tagesbericht_fenster"]);
    for (const f of [M360, M370]) {
      const t = lies(MIG(f)); const nu = t.replace(/--[^\n]*/g, "");
      expect(grants(t), f + " : les droits de D4 mot pour mot").toEqual(grants(lies(path.join(FIX, KETTE.d4[0]))));
      expect(nu.match(/create or replace function/g), f + " : une seule fonction").toHaveLength(1);
      expect(nu).not.toMatch(/\bto\s+(anon|public)\b|grant all|40001|\btruncate\b|\bdrop\b|alter\s+table|create\s+table/i);
      expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*errcode = 'P0001'[\s\S]*errcode = 'P0001'[\s\S]*\$garde\$;/);
    }
    expect(await eins(`select has_function_privilege('anon', '${F}', 'execute') anon,
      has_function_privilege('authenticated', '${F}', 'execute') auth,
      has_function_privilege('service_role', '${F}', 'execute') dienst,
      (select proconfig from pg_proc where oid = '${F}'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = '${F}'::regprocedure) def`))
      .toEqual({ anon: false, auth: false, dienst: true, cfg: ['search_path=""'], def: true });
    expect((await prosrc()).acl).toBe(d4.acl);
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).toMatch(/_zielgespraech_ziele, _zielgespraeche, _auftrag_empfang, _ziele/);
  });

  it("(g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller", async () => {
    expect(block(lies(INV370)), "l'inverse de 370000 porte le bloc de 360000").toBe(block(lies(MIG(M360))));
    expect(block(lies(INV360)), "l'inverse de 360000 porte le bloc de D4").toBe(block(lies(path.join(FIX, KETTE.d4[0]))));
    await roh(INV370);
    expect(await prosrc(), "retour 370000 : 360000 à l'octet").toEqual(m360);
    await roh(INV370);
    expect(await prosrc()).toEqual(m360);
    await roh(INV360);
    expect(await prosrc(), "retour 360000 : D4 à l'octet").toEqual(d4);
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).not.toMatch(/zielgespraech/);
    await spielen(db, M360);
    expect(await prosrc()).toEqual(m360);
    await spielen(db, M370);
    await spielen(db, M370);
    expect(await prosrc(), "re-aller").toEqual(m370);
    await schalter({ [LOESCHEN]: "an" });
    const z = await purgen("dienst");
    expect(Object.keys(z.vorher)).toHaveLength(16);
    await schalter({});
  });
});
