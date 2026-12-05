// ============================================================
//  M40-T1G (04.12) — LOT T1-greffe « LE FIL EST COUPÉ » (repris du lot T1 de M10) : GLEICHLAUF (clés netz:schritt_ende_1204 /
//  zwilling:schritt_ende_1204 ; migrations A5 20261204200400 + greffe 20261204201990). Le MÊME scénario joué par le moteur réel (PGlite : netz_motor_ticken, un passage toutes les 6 h, trois
//  jours) et par les DEUX jumeaux (reglerSimulation.rejoue, reglerSimulationSchnell.rejoueSchnell) depuis netz_zwilling_verlauf :
//   ① clé AN : « Erledigt » du porteur (geste humain, relais au niveau 3), condition de fin du catalogue (Glocke) observée, « melden »
//      reçu au niveau 3 : MÊMES GESTES (Ablauf#nr, geste, état, niveau, jour) ; rapide = ancien À L'OCTET (takt 360 et 60 ;
//      testmodus einstellung / aus) ;
//   ② sans `schritt_ende_1204` (clé client AUS) : le jumeau = celui d'hier À L'OCTET (copie HEAD des deux fichiers) sur ce
//      verlauf ET sur un verlauf sans geste « Erledigt ».
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, berlinTag } from "../reglerSimulation.js";
import { rejoueSchnell } from "../reglerSimulationSchnell.js";

const J = (x) => JSON.stringify(x);
const VW = KONTEN.teamleiter.sub;
const EL = KONTEN.einsatzleiter.sub;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04"];
const TAKT = 360;
const ABLAEUFE = [
  ["unterweisung_schulung", [{ nr: 1, funktion_id: "verwaltung", titel: "Termin sichten", frist_werktage: 9 }, { nr: 2, funktion_id: "einsatzleitung", titel: "Unterlagen sichten", frist_werktage: 9 }]],
  ["melde_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Sichten", frist_werktage: 9 }]],
];

/** les deux jumeaux d'HIER (la base m10/a-integration-6-1204 @974bb13f1b), copiés à côté pour l'import (ESM) — le fichier rapide importe « ./reglerSimulation.js » */
function hierLaden() {
  const dir = fs.mkdtempSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/.hier-t1-"));
  for (const f of ["reglerSimulation.js", "reglerSimulationSchnell.js"]) {
    fs.writeFileSync(path.join(dir, f), execFileSync("git", ["show", `974bb13f1b:src/lib/zwilling/${f}`], { encoding: "utf8" }));
  }
  return dir;
}

async function szenario() {
  const db = await weltAufbauen();
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(TAGE[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an", "netz:schritt_ende_1204": "an" })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  const klasse = (art, element, fp) => Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, 'frei', 'Banc T1', md5($3)) on conflict (art, element) do update set kategorie = 'frei', fingerabdruck = excluded.fingerabdruck`, [art, element, fp]);
  for (const [id, schritte] of ABLAEUFE) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, id, J(schritte)]);
    await klasse("ablauf", id, id);
    for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, `${s.funktion_id}|${s.titel}`);
  }
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) for (const a of ["schliessen", "weitergeben"]) await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  const us1 = (await E1(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
    values ('unterweisung_schulung', 1, 'obj1', 'motor', 'verwaltung', $1, '2026-11-20', '2026-10-30 08:00+00') returning id`, [VW])).id;
  await Q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
    values ('melde_ablauf', 1, 'obj2', 'motor', 'verwaltung', $1, '2026-11-20', '2026-10-30 08:00+00')`, [VW]);
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(TAGE[0]));
  await Q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const dauer = []; let n = 0; let erledigt = null;
  for (const tag of TAGE) {
    await heute(tag);
    const m = await mitternacht(tag);
    for (let k = 0; k * TAKT < 1440; k += 1) {
      const P = iso(m + k * TAKT * 60_000);
      const t0 = await jetzt();
      if (n === 2) erledigt = await ALS("teamleiter", "select public.netz_schritt_erledigt($1) r", [us1]);   // le porteur, juste avant le passage
      if (n === 6) {   // les faits de fin : la Glocke du catalogue de l'étape 2, un « melden » reçu au niveau 3
        await Q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'schulung_angekuendigt', 'Banc', 'obj1')", [EL]);
        await Q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, automatisch_am, automatisch_grund)
          values ('melden', 'melde_ablauf', 1, 'x_gemeldet:obj2', 'glocke:x_gemeldet', 1, 'automatisch', now(), 'stufe3')`);
      }
      const t = performance.now();
      await Q("select public.netz_motor_ticken()");
      dauer.push(performance.now() - t);
      await umstellen(t0, P);
      n += 1;
    }
  }
  const echt = await Q(`select schluessel, aktion, ablauf_id, nr, zustand, stufe, to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag
    from public.netz_motor_aktionen where not simuliert order by erstellt_am, schluessel`);
  const vorgaenge = await Q("select ablauf_id || '#' || nr || '|' || stand || '|' || coalesce(grund, '-') z from public.netz_motor_vorgaenge order by ablauf_id, nr");
  const verlauf0 = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  const ende = await ALS("chefin", "select public.netz_schritt_ende_lesen() r");
  const verlauf = { ...verlauf0, schritt_ende_1204: ende };
  const ein = { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen };
  const opts = { stichtag: TAGE.at(-1), takt: TAKT, stufenSchalter: verlauf.schalter.stufen_an };
  return { db, echt, vorgaenge, erledigt, verlauf0, verlauf, ein, opts, dauer, alt: rejoue(verlauf, ein, opts), schnell: rejoueSchnell(verlauf, ein, opts) };
}

const GESTEN = new Set(["schliessen", "weitergeben", "starten"]);
const ohneId = (s) => String(s).replace(/:[0-9a-f]{8}-[0-9a-f-]{27}(:\d+)?/g, ":ID");
const linieEcht = (S) => S.echt.filter((a) => GESTEN.has(a.aktion)).map((a) => `${ohneId(a.schluessel)}|${a.ablauf_id}#${a.nr}|${a.zustand}|${a.stufe}|${a.tag}`).sort();
const linieZw = (r) => r.aktionen.filter((a) => GESTEN.has(a.aktion)).map((a) => `${ohneId(a.schluessel)}|${a.ablauf_id}#${a.nr}|${a.zustand}|${a.stufe}|${berlinTag(Date.parse(a.erstellt_am))}`).sort();

describe("① clé AN : moteur = jumeau ancien = jumeau rapide", () => {
  let S;
  beforeAll(async () => { S = await szenario(); }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("moteur : Erledigt → relais → étape 2 fermée sur la Glocke du catalogue ; melden → fermée ; tout au niveau 3", () => {
    expect(S.erledigt).toMatchObject({ zustand: "ausgefuehrt", stand: "geschlossen" });
    expect(S.vorgaenge.map((x) => x.z)).toEqual(["melde_ablauf#1|geschlossen|fakt_da", "unterweisung_schulung#1|geschlossen|erledigt", "unterweisung_schulung#2|geschlossen|fakt_da"]);
    const z = linieEcht(S);
    console.log(`[schritt_ende] moteur AN : ${J(z)}`);
    expect(z.filter((x) => x.startsWith("erledigt:"))).toHaveLength(1);
    expect(z.some((x) => /^weitergeben:ID\|unterweisung_schulung#2\|ausgefuehrt\|3\|/.test(x))).toBe(true);
    expect(z.some((x) => /^schliessen:vorgang:ID\|unterweisung_schulung#2\|ausgefuehrt\|3\|/.test(x))).toBe(true);
    expect(z.some((x) => /^schliessen:vorgang:ID\|melde_ablauf#1\|ausgefuehrt\|3\|/.test(x))).toBe(true);
    expect(z.filter((x) => /\|melde_ablauf#2\||\|unterweisung_schulung#3\|/.test(x))).toEqual([]);   // décision M10 n° 2 : pas de relais après la dernière étape
  });
  it("jumeau ancien = moteur (décision 2 comprise : aucun relais après la dernière étape) ; rapide = moteur ; rapide = ancien À L'OCTET (takt 360 et 60 ; testmodus einstellung / aus)", () => {
    expect(linieZw(S.alt)).toEqual(linieEcht(S));
    expect(linieZw(S.schnell)).toEqual(linieEcht(S));
    expect(J(S.schnell)).toBe(J(S.alt));
    for (const takt of [360, 60]) for (const testmodus of ["einstellung", "aus"]) {
      const o = { ...S.opts, takt, testmodus };
      expect(J(rejoueSchnell(S.verlauf, S.ein, o)), `${takt} ${testmodus}`).toBe(J(rejoue(S.verlauf, S.ein, o)));
    }
  });
  it("② sans `schritt_ende_1204` (clé client AUS) : chaque jumeau = celui d'hier (base 974bb13f1b) à l'octet", async () => {
    const dir = hierLaden();
    try {
      const hA = await import(path.join(dir, "reglerSimulation.js"));
      const hS = await import(path.join(dir, "reglerSimulationSchnell.js"));
      const ohneErledigt = { ...S.verlauf0, aktionen: S.verlauf0.aktionen.filter((a) => !String(a.schluessel).startsWith("erledigt:")) };
      for (const v of [S.verlauf0, ohneErledigt]) for (const takt of [360, 60]) for (const testmodus of ["einstellung", "aus"]) {
        const o = { ...S.opts, takt, testmodus };
        expect(J(rejoue(v, S.ein, o))).toBe(J(hA.rejoue(v, S.ein, o)));
        expect(J(rejoueSchnell(v, S.ein, o))).toBe(J(hS.rejoueSchnell(v, S.ein, o)));
      }
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
  it("temps : un passage du moteur (clé AN) — mesuré", () => {
    const max = Math.max(...S.dauer);
    console.log(`[schritt_ende] passage AN (petit monde) : max ${Math.round(max)} ms sur ${S.dauer.length}`);
    expect(max).toBeLessThan(1000);
  });
});
