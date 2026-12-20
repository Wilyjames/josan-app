// ============================================================
//  M3 (08.12) — 20261208014700 : UNE PROPOSITION PAR PROTOCOLE (banc pglite du draht R17 / R18 et de la migration).
//  Monde : toutes les migrations de l'arbre SAUF celle-ci (l'état de prod au 07.12) ; on y sème la scène de la capture de
//  la propriétaire — 4 propositions par protocole (R17 + R18, Glocke primaire + jumelle MA) — puis on pose la migration.
//   ① DONNÉES : seules les doubles passent à « automatisch » / doppelt_1208 (mauvais type, jumelle) ; une proposition par
//      protocole reste, du bon type, sur la Glocke primaire ; une jumelle dont la primaire est déjà décidée ferme aussi ;
//      un protocole introuvable n'est pas jugé ; Tankbeleg, autres Abläufe, lignes décidées : à l'octet. Idempotente.
//   ② LA PORTE (tagesbericht_netz_vorschlaege_schreiben) : Übernahme → fahrzeug_nehmen seul, Rückgabe → fahrzeug_rueckgabe
//      seul, la jumelle MA retombe sur la primaire, un Widerruf n'ouvre rien ; « unpassend » compté ; réponse d'hier sinon.
//   ③ L'INDEX unique partiel : deux ouvertes pour le même objet → 23505 ; décidée + ouverte : permis.
//   ④ L'INVERSE : lignes rouvertes, CHECK et porte d'hier (corps à l'octet), fonctions retirées ; la migration se repose.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DATEI = "20261208014700_netz_vorschlag_eindeutig.sql";
const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261208014700_netz_vorschlag_eindeutig_inverse.sql"), "utf8");
const u = (n) => `${n}${n}${n}${n}${n}${n}${n}${n}-${n}${n}${n}${n}-4${n}${n}${n}-8${n}${n}${n}-${n.repeat(12)}`;
const P = { ue1: u("1"), ue2: u("2"), rue: u("3"), weg: u("4"), dec: u("5") };
const FUHRPARK = { fahrzeuge: [], protokolle: [
  { id: P.ue1, art: "uebernahme", kennzeichen: "B-JS 101", ts: "2026-12-07T07:00:00Z" },
  { id: P.ue2, art: "uebernahme", kennzeichen: "B-JS 102", ts: "2026-12-07T07:10:00Z" },
  { id: P.rue, art: "rueckgabe", kennzeichen: "B-JS 103", ts: "2026-12-07T07:20:00Z" },
  { id: P.dec, art: "uebernahme", kennzeichen: "B-JS 105", ts: "2026-12-07T07:40:00Z" },
] };   // P.weg : protocole introuvable (retiré)

let db; let basisDef;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const def = async () => (await eins("select pg_get_functiondef('public.tagesbericht_netz_vorschlaege_schreiben(jsonb,timestamptz,jsonb)'::regprocedure) d")).d;
const ins = (tun, ablauf, nr, anlass, quelle, draht, stand = "offen", t = "2026-12-07T08:00:00Z") => eins(
  `insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe, stand, erstellt_am)
   values ($1, $2, $3, $4, $5, $6, 1, $7, $8) returning id`, [tun, ablauf, nr, anlass, quelle, draht, stand, t]);
const fz = (pid, ablauf, ma = false, stand = "offen", t) => ins("melden", ablauf, ablauf === "fahrzeug_nehmen" ? 2 : 1,
  `fz_protokoll:fz-protokoll${ma ? "-ma" : ""}:${pid}`, "glocke:fz_protokoll", ablauf === "fahrzeug_nehmen" ? "R17" : "R18", stand, t);
const tabelle = async () => (await q(`select id, tun, ablauf_id, nr, anlass, stand, automatisch_grund from public.tagesbericht_netz_vorschlaege order by id`));
const offen = async () => (await q(`select ablauf_id, anlass from public.tagesbericht_netz_vorschlaege where stand = 'offen'`))
  .map((r) => `${r.ablauf_id}|${r.anlass}`).sort();

const S = {};
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI] });
  basisDef = await def();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:netz":"an"}'::jsonb)
           on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`, [J(FUHRPARK)]);
  // la scène de la capture : 4 propositions par protocole (R17 + R18 × primaire + jumelle)
  for (const pid of [P.ue1, P.ue2, P.rue, P.weg]) for (const ablauf of ["fahrzeug_nehmen", "fahrzeug_rueckgabe"]) for (const ma of [false, true])
    S[`${pid}|${ablauf}|${ma}`] = (await fz(pid, ablauf, ma)).id;
  // une primaire déjà acceptée, sa jumelle encore ouverte
  S.decFp = (await fz(P.dec, "fahrzeug_nehmen", false, "angenommen")).id;
  S.decMa = (await fz(P.dec, "fahrzeug_nehmen", true)).id;
  // ce qui ne bouge pas : Tankbelege (un par Beleg), un départ, une ligne décidée de mauvais type
  for (const n of ["a", "b", "c"]) await ins("melden", "tankbeleg", 2, `tankbeleg_eingereicht:tankbeleg-eingereicht:${u(n)}`, "glocke:tankbeleg_eingereicht", "R12");
  await ins("starten", "fahrzeug_rueckgabe", null, "fahrzeug_entzogen:fz-entzug:fz-1:ma-x", "glocke:fahrzeug_entzogen", "S59");
  S.altVerworfen = (await fz(P.dec, "fahrzeug_rueckgabe", false, "verworfen", "2026-12-06T08:00:00Z")).id;
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① la migration — données", () => {
  let vorher; let nachher;
  it("pose sans erreur ; seules les doubles ferment (doppelt_1208), une par protocole reste", async () => {
    vorher = await tabelle();
    expect(vorher.filter((r) => r.stand === "offen")).toHaveLength(21);
    await db.exec(MIG);
    nachher = await tabelle();
    const zu = nachher.filter((r) => r.automatisch_grund === "doppelt_1208");
    expect(zu.every((r) => r.stand === "automatisch")).toBe(true);
    // ue1, ue2 : R18 ×2 (mauvais type) + jumelle R17 = 3 chacun ; rue : R17 ×2 + jumelle R18 = 3 ; weg : jumelles seules (2) ;
    // dec : la jumelle (la primaire est acceptée) = 1 → 12
    expect(zu).toHaveLength(12);
    expect(await offen()).toEqual([
      `fahrzeug_nehmen|fz_protokoll:fz-protokoll:${P.ue1}`, `fahrzeug_nehmen|fz_protokoll:fz-protokoll:${P.ue2}`,
      `fahrzeug_nehmen|fz_protokoll:fz-protokoll:${P.weg}`,
      `fahrzeug_rueckgabe|fahrzeug_entzogen:fz-entzug:fz-1:ma-x`, `fahrzeug_rueckgabe|fz_protokoll:fz-protokoll:${P.rue}`,
      `fahrzeug_rueckgabe|fz_protokoll:fz-protokoll:${P.weg}`,
      ...["a", "b", "c"].map((n) => `tankbeleg|tankbeleg_eingereicht:tankbeleg-eingereicht:${u(n)}`)].sort());
    // UPDATE seul : aucune ligne perdue ; les lignes non fermées, à l'octet
    expect(nachher).toHaveLength(vorher.length);
    const zuIds = new Set(zu.map((r) => r.id));
    expect(J(nachher.filter((r) => !zuIds.has(r.id)))).toBe(J(vorher.filter((r) => !zuIds.has(r.id))));
    expect(nachher.find((r) => r.id === S.decMa).automatisch_grund).toBe("doppelt_1208");
    expect(nachher.find((r) => r.id === S.altVerworfen).stand).toBe("verworfen");
    // le compteur « Heute erledigt » (netz_automatik_heute) ne compte que stufe3 : doppelt_1208 n'y entre pas
    expect((await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where stand = 'automatisch' and automatisch_grund = 'stufe3'")).n).toBe(0);
  });
  it("idempotente : un second passage ne change rien", async () => {
    await db.exec(MIG);
    expect(J(await tabelle())).toBe(J(nachher));
  });
});

describe("② la porte — le draht suit le type réel du protocole", () => {
  const zeile = (ablauf, pid, ma = false, extra = {}) => ({ tun: "melden", ablauf_id: ablauf, nr: ablauf === "fahrzeug_nehmen" ? 2 : 1,
    anlass: `fz_protokoll:fz-protokoll${ma ? "-ma" : ""}:${pid}`, quelle: "glocke:fz_protokoll", draht_id: ablauf === "fahrzeug_nehmen" ? "R17" : "R18", stufe: 1, ...extra });
  const schreiben = async (zeilen) => (await eins("select public.tagesbericht_netz_vorschlaege_schreiben($1::jsonb, now(), '{}'::jsonb) r", [J(zeilen)])).r;
  it("un protocole neuf de chaque type, ses deux Glocken, R17 + R18 : UNE proposition, du bon Ablauf, sur la primaire", async () => {
    const neu = { ue: u("6"), rue: u("7") };
    await q(`update public.app_state set value = $1 where key = 'state:fuhrpark'`, [J({ ...FUHRPARK, protokolle: [...FUHRPARK.protokolle,
      { id: neu.ue, art: "uebernahme", kennzeichen: "B-JS 106" }, { id: neu.rue, art: "rueckgabe", kennzeichen: "B-JS 107" }] })]);
    const r = await schreiben([
      zeile("fahrzeug_nehmen", neu.ue), zeile("fahrzeug_nehmen", neu.ue, true), zeile("fahrzeug_rueckgabe", neu.ue), zeile("fahrzeug_rueckgabe", neu.ue, true),
      zeile("fahrzeug_rueckgabe", neu.rue, true), zeile("fahrzeug_rueckgabe", neu.rue), zeile("fahrzeug_nehmen", neu.rue), zeile("fahrzeug_nehmen", neu.rue, true),
      { ...zeile("fahrzeug_nehmen", neu.ue), anlass: `fz_protokoll:fz-protokoll-widerruf:${neu.ue}` },
      { ...zeile("fahrzeug_nehmen", u("8")) },   // protocole introuvable
      { tun: "melden", ablauf_id: "tankbeleg", nr: 2, anlass: `tankbeleg_eingereicht:tankbeleg-eingereicht:${u("9")}`, quelle: "glocke:tankbeleg_eingereicht", draht_id: "R12", stufe: 1 },
    ]);
    expect(r).toEqual({ neu: 3, schon_da: 2, ungueltig: 0, unpassend: 6 });
    const neuOffen = (await offen()).filter((x) => x.includes(neu.ue) || x.includes(neu.rue));
    // la jumelle MA arrivée AVANT la primaire (neu.rue) : écrite sous l'Anlass primaire, la primaire retombe sur l'index
    expect(neuOffen).toEqual([`fahrzeug_nehmen|fz_protokoll:fz-protokoll:${neu.ue}`, `fahrzeug_rueckgabe|fz_protokoll:fz-protokoll:${neu.rue}`]);
    expect((await eins("select letzte_zaehler z from public.tagesbericht_netz_uhr where id = 1")).z.unpassend).toBe(6);
  });
  it("sans Glocke fz_protokoll : la réponse d'hier, à l'octet (aucune clé « unpassend »)", async () => {
    const r = await schreiben([{ tun: "melden", ablauf_id: "tankbeleg", nr: 2, anlass: "tankbeleg_eingereicht:x-1", quelle: "glocke:tankbeleg_eingereicht", draht_id: "R12", stufe: 1 }]);
    expect(r).toEqual({ neu: 1, schon_da: 0, ungueltig: 0 });
  });
  it("une autre quelle vers les mêmes Abläufe (S59 fahrzeug_entzogen) n'est pas touchée", async () => {
    const r = await schreiben([{ tun: "starten", ablauf_id: "fahrzeug_rueckgabe", nr: null, anlass: "fahrzeug_entzogen:fz-entzug:fz-2:ma-y", quelle: "glocke:fahrzeug_entzogen", draht_id: "S59", stufe: 1 }]);
    expect(r).toEqual({ neu: 1, schon_da: 0, ungueltig: 0 });
  });
  it("AUS (tagesbericht:netz absente) : { aus: true }, rien écrit", async () => {
    await q("update public.app_config set value = value - 'tagesbericht:netz' where key = 'read_from'");
    expect(await schreiben([zeile("fahrzeug_nehmen", P.ue1)])).toEqual({ aus: true });
    await q(`update public.app_config set value = value || '{"tagesbericht:netz":"an"}'::jsonb where key = 'read_from'`);
  });
});

describe("③ l'index unique partiel", () => {
  it("deux propositions OUVERTES pour le même objet (primaire et jumelle) : 23505 ; une décidée à côté : permis", async () => {
    let code = null;
    // u("6") : l'Übernahme écrite en ② (primaire ouverte) ; sa jumelle n'existe pas encore (seul l'index partiel peut refuser)
    try { await fz(u("6"), "fahrzeug_nehmen", true, "offen", "2026-12-08T08:00:00Z"); } catch (e) { code = e.code; }
    expect(code).toBe("23505");
    await fz(u("6"), "fahrzeug_nehmen", true, "verworfen", "2026-12-08T08:00:00Z");
    expect((await eins(`select public.netz_vorschlag_objekt('fz_protokoll:fz-protokoll-ma:${P.ue1}') o`)).o).toBe(`fz_protokoll:${P.ue1}`);
    expect((await eins("select public.netz_vorschlag_objekt('tankbeleg_eingereicht:x-1') o")).o).toBe("tankbeleg_eingereicht:x-1");
    expect((await eins(`select public.netz_fz_protokoll_art($1) a`, [P.rue])).a).toBe("rueckgabe");
    expect((await eins(`select public.netz_fz_protokoll_art($1) a`, [P.weg])).a).toBe(null);
  });
  it("droits : les deux fonctions neuves, service_role seul ; definer et search_path vide pour la lecture du protocole", async () => {
    for (const f of ["netz_vorschlag_objekt(text)", "netz_fz_protokoll_art(text)"]) {
      expect((await eins(`select has_function_privilege('authenticated', 'public.${f}', 'execute') x`)).x).toBe(false);
      expect((await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') x`)).x).toBe(false);
      expect((await eins(`select has_function_privilege('service_role', 'public.${f}', 'execute') x`)).x).toBe(true);
    }
    const p = await eins("select prosecdef, proconfig from pg_proc where proname = 'netz_fz_protokoll_art'");
    expect(p.prosecdef).toBe(true); expect(p.proconfig).toEqual(["search_path=\"\""]);
  });
});

describe("④ l'inverse", () => {
  it("rouvre les seules lignes doppelt_1208, rend la porte d'hier À L'OCTET, retire index et fonctions ; rejouable ; la migration se repose", async () => {
    const zuIds = (await q("select id from public.tagesbericht_netz_vorschlaege where automatisch_grund = 'doppelt_1208'")).map((r) => r.id);
    expect(zuIds).toHaveLength(12);
    await db.exec(INV);
    expect((await q(`select stand, automatisch_grund, automatisch_am from public.tagesbericht_netz_vorschlaege where id = any($1::uuid[])`, [zuIds]))
      .every((r) => r.stand === "offen" && r.automatisch_grund === null && r.automatisch_am === null)).toBe(true);
    expect(await def()).toBe(basisDef);
    expect((await eins("select to_regprocedure('public.netz_vorschlag_objekt(text)') f, to_regprocedure('public.netz_fz_protokoll_art(text)') g, to_regclass('public.tagesbericht_netz_vorschlaege_offen_eindeutig') i")))
      .toEqual({ f: null, g: null, i: null });
    let code = null;
    try { await q("update public.tagesbericht_netz_vorschlaege set stand = 'automatisch', automatisch_grund = 'doppelt_1208' where id = $1", [zuIds[0]]); } catch (e) { code = e.code; }
    expect(code).toBe("23514");
    await db.exec(INV);   // rejouable
    await db.exec(MIG);   // et la migration se repose sur l'état rouvert : les 12, plus la primaire u("6") dont la jumelle est décidée (③)
    expect((await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where automatisch_grund = 'doppelt_1208'")).n).toBe(13);
  });
});
