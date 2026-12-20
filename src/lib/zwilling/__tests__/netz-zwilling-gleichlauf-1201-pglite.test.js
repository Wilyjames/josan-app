// ============================================================
//  ZWILLING · GLEICHLAUF (M9, 01.12) — le MÊME scénario joué par le moteur réel (PGlite : netz_motor_ticken de
//  netz-motor-3, un passage par jour, horloge des écritures recalée au minuit de Berlin du jour joué) et par le jumeau
//  (netz_zwilling_verlauf → rejoue, un passage par jour) : mêmes gestes (aktion, Ablauf, palier, état, jour, destinataires)
//  et mêmes cloches.
//   · escalade avec kein_empfaenger (einsatzleitung sans remplaçant : palier 2 sans personne, on monte au 3) ;
//   · Einspruch de la Leitung sur un rappel de niveau 2 : l'échelle s'arrête ;
//   · plafond par passage en DESTINATAIRES (max_glocken_pro_lauf = 2 ; trois rappels le même jour) ;
//   · paie : niveau 0 et pas même suivie (aucun geste des deux côtés).
//  Ce premier monde : les cas où motor-2 et motor-3 s'accordent. M9 (01.12) : les cas où ils DIVERGENT (A, B, C, D, F, H)
//  suivent, plus bas, « Gleichlauf mit motor-3 » (hier : ce monde seul).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { rejoue, berlinTag } from "../reglerSimulation.js";

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const VT = KONTEN.unterkunft.sub;
const TAGE = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08", "2026-11-09", "2026-11-10",
  "2026-11-11", "2026-11-12", "2026-11-13"];

let db; let echt; let zwilling; let verlauf; let glockenEcht;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [TAGE[0]]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an" });   // M9 (01.12) netz-steuerung-6 (2) : testmodus=false exige la décision écrite (clé) — le banc joue le réel (hier : sans)
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]'),
    ('pruefung_folge', 'Prüfung', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Prüfen","frist_werktage":0}]'),
    ('lohn_monat', 'Monatsabschluss', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abschluss","frist_werktage":0}]')
    on conflict do nothing`);
  expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"testmodus\": false, \"max_glocken_pro_lauf\": 2}'::jsonb, 'banc', 1) r")).toMatchObject({ version: 2 });
  expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'arbeitsunfall', 'erinnern', 3, 'banc') r")).toMatchObject({ stufe: 3 });
  expect(await als("chefin", "select public.netz_motor_stufe_setzen('ablauf', 'pruefung_folge', 'erinnern', 2, 'banc') r")).toMatchObject({ stufe: 2 });
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify([["arbeitsunfall", "u1", 2], ["arbeitsunfall", "u2", 2], ["arbeitsunfall", "u3", 2], ["pruefung_folge", "p1", 1], ["lohn_monat", "m1", 1]]
      .map(([modell, anlass, n]) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge", abgebrochen: null,
        kontext: { folge: { modell: { id: modell } } }, schritte: Array.from({ length: n }, (_, i) => ({ code: `folge_${i + 1}`, stand: "offen" })) })))]);
  const t0 = (await eins("select now()::text t")).t;
  const mitternacht = async (tag) => (await eins("select ($1::date::timestamp at time zone 'Europe/Berlin')::text t", [tag])).t;
  const s0 = await mitternacht(TAGE[0]);
  await q("update public.netz_motor_uhr set an_seit = $1, echt_seit = $1, stufen_seit = $1, letzter_lauf = now(), letzter_modus = 'echt' where id = 1", [s0]);
  // un jour = un passage ; puis l'horloge des écritures de ce passage est recalée au minuit de Berlin du jour joué
  for (const tag of TAGE) {
    await q("select set_config('tb.heute', $1, false)", [tag]);
    await q("select public.netz_motor_ticken()");
    const d0 = await mitternacht(tag);
    await q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, d0]);
    await q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, d0]);
    // la Leitung fait Einspruch sur le premier rappel (niveau 2) de pruefung_folge, le jour même
    const w = await eins("select id from public.netz_motor_aktionen where ablauf_id = 'pruefung_folge' and aktion = 'erinnern' and zustand = 'wartet' limit 1");
    if (w) {
      expect(await als("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [w.id])).toMatchObject({ zustand: "eingespruch" });
      await q("update public.netz_motor_aktionen set erledigt_am = $2::timestamptz + interval '1 minute' where id = $1", [w.id, d0]);
    }
  }
  echt = await q(`select aktion, ablauf_id, palier, zustand, to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag,
    to_char(erledigt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') etag,
    coalesce(cardinality(empfaenger), 0) n from public.netz_motor_aktionen where not simuliert`);
  glockenEcht = (await eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;
  verlauf = await als("chefin", "select public.netz_zwilling_verlauf($1) r", [TAGE.length - 1]);
  zwilling = rejoue(verlauf, { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen }, { stichtag: TAGE.at(-1), takt: 1440, stufenSchalter: true });
}, 900_000);
afterAll(async () => { await db?.close(); });

const zeile = (x) => `${x.aktion}|${x.ablauf_id}|${x.palier ?? "-"}|${x.zustand}|${x.tag}|${x.n}`;
const ausZwilling = (a) => zeile({ ...a, tag: berlinTag(Date.parse(a.erstellt_am)), n: a.empfaenger });

describe("ZWILLING · Gleichlauf moteur réel / jumeau (même scénario)", () => {
  it("le verlauf couvre la fenêtre jouée", () => {
    expect(verlauf).toMatchObject({ von: TAGE[0], stichtag: TAGE.at(-1) });
    expect(verlauf.einstellungen.werte).toMatchObject({ testmodus: false, max_glocken_pro_lauf: 2 });
  });

  it("mêmes gestes, geste par geste (aktion, Ablauf, palier, état, jour, destinataires)", () => {
    expect(zwilling.aktionen.map(ausZwilling).sort()).toEqual(echt.map(zeile).sort());
    expect(echt.length).toBeGreaterThan(8);
  });

  it("kein_empfaenger : palier 2 sans personne, l'échelle monte au 3 (des deux côtés)", () => {
    const p = (rows, f) => rows.filter((x) => x.ablauf_id === "arbeitsunfall" && x.aktion === "erinnern").map(f).sort();
    const e = p(echt, (x) => `${x.palier}:${x.zustand}`); const z = p(zwilling.aktionen, (x) => `${x.palier}:${x.zustand}`);
    expect(e.filter((x) => x === "2:kein_empfaenger")).toHaveLength(3);
    expect(e.filter((x) => x === "3:ausgefuehrt")).toHaveLength(3);
    expect(z).toEqual(e);
  });

  it("Einspruch : l'échelle de pruefung_folge s'arrête au rappel 1 (des deux côtés)", () => {
    const f = (rows) => rows.filter((x) => x.ablauf_id === "pruefung_folge").map((x) => `${x.aktion}:${x.palier}:${x.zustand}`);
    expect(f(echt)).toEqual(["erinnern:1:eingespruch"]);
    expect(f(zwilling.aktionen)).toEqual(["erinnern:1:eingespruch"]);
  });

  it("plafond en destinataires : au plus 2 par jour, mêmes cloches ; GF pas plus nombreuse que le plafond (sinon motor-2 et motor-3 divergent)", () => {
    const proTag = new Map();
    for (const x of echt) if (x.zustand === "ausgefuehrt") proTag.set(x.etag, (proTag.get(x.etag) || 0) + x.n);   // le jour où elle sonne
    expect(Math.max(...proTag.values())).toBeLessThanOrEqual(2);
    expect(zwilling.summe.glocken.empfaenger).toBe(glockenEcht);
    expect(zwilling.summe.blockiert.gekappt).toBeGreaterThan(0);
    expect(verlauf.gf_anzahl).toBeLessThanOrEqual(2);
    expect(echt.filter((x) => x.palier === 4).map((x) => x.n).every((n) => n === verlauf.gf_anzahl)).toBe(true);
    expect(zwilling.summe.blockiert.pro_empfaenger).toBe(0);
  });

  it("paie : niveau 0 et pas même suivie — aucun geste des deux côtés", () => {
    expect(echt.filter((x) => x.ablauf_id === "lohn_monat")).toEqual([]);
    expect(zwilling.aktionen.filter((x) => x.ablauf_id === "lohn_monat")).toEqual([]);
    expect(verlauf.vorgaenge.filter((v) => v.ablauf_id === "lohn_monat")).toEqual([]);
    expect(verlauf.schutz["ablauf:lohn_monat"]).toBe("paie");
  });
});

// ============================================================
//  GLEICHLAUF MIT motor-3 (M9, 01.12) — les cas où motor-2 et motor-3 DIVERGENT : le même scénario joué par le moteur réel
//  (20261201001500 / 001600, PGlite) et par le jumeau, comparé geste par geste et cloche par cloche (destinataire = rôle du
//  jour, jour de Berlin, palier). Un monde PGlite par scénario (les plafonds par jour ne se mêlent pas).
//   A « nein » sur une fermeture / fait nouveau / nicht_mehr_verfolgen ; B coupure de 3 h ; D HU/AU ≠ paie, AU = paie
//     (monde « echt ») ; C plafond par destinataire et par jour, arriéré lissé, palier 4 = une unité, GF de 2 et de 5 ;
//   F n_neu une fois dans le relais simulé ; H « würde vorgeschlagen » bloque, compteurs (monde « test »).
//  DONNÉES INVENTÉES.
// ============================================================
const GF_POOL = ["chefin", "statistiker", "projektmanager", "kraftstoff", "material", "qm"];
const ROLLE = { [EL]: "traeger:einsatzleitung", [VW]: "traeger:verwaltung", [VT]: "vertretung:verwaltung" };

/** Un monde, un scénario, joué jour par jour (takt minutes entre deux passages, comme le jumeau) ; l'horloge des écritures de
 *  chaque passage est recalée à son heure (minuit de Berlin + k·takt), celle d'un geste humain à cette heure + 1 min. */
async function szenario({ ablaeufe, stufen = [], werte = {}, schalter: sch = {}, test = false, takt = 1440, tage = TAGE, backlog = 0,
  gf = null, ketten = () => [], vorPass = async () => {}, nachPass = async () => {} }) {
  const db = await weltAufbauen();
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await Q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  const heute = (t) => Q("select set_config('tb.heute', $1, false)", [t]);
  await heute(tage[0]);
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", ...sch })]);   // M9 (01.12) netz-steuerung-6 (2) : testmodus=false exige la clé (hier : sans)
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null),
    (gen_random_uuid(), $3, 'verwaltung', 'vertretung', '2026-01-01', 1)`, [EL, VW, VT]);
  for (const [id, name, schritte] of ablaeufe) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, JSON.stringify(schritte)]);
  }
  if (gf != null) for (const [i, k] of GF_POOL.entries()) await Q("update public.profiles set drole = $2 where id = $1", [KONTEN[k].sub, i < gf ? "chefin" : k]);
  const gfLeute = (await E1("select public.netz_motor_empfaenger(4, null, $1::date)::text[] e", [tage[0]])).e;
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r", [JSON.stringify({ testmodus: test, ...werte })])).toMatchObject({ version: 2 });
  for (const [element, aktion, st] of stufen) {
    expect(await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, $3, 'banc') r", [element, aktion, st])).toMatchObject({ stufe: st });
  }
  for (let i = 0; i < backlog; i += 1) {   // l'arriéré : ouvert avant la fenêtre, échéance passée, suivi par le moteur (pas de dossier)
    await Q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
      values ('bauabnahme', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`r${i}`, VW]);
  }
  const mitternacht = async (tag) => Date.parse((await E1("select to_char(($1::date::timestamp at time zone 'Europe/Berlin') at time zone 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') t", [tag])).t);
  const iso = (t) => new Date(t).toISOString();
  const s0 = iso(await mitternacht(tage[0]));
  await Q(`update public.netz_motor_uhr set an_seit = $1, echt_seit = $2, stufen_seit = $3, letzter_lauf = now(), letzter_modus = $4 where id = 1`,
    [s0, test ? null : s0, sch["netz:stufen_1201"] === "an" ? s0 : null, test ? "test" : "echt"]);
  const jetzt = async () => (await E1("select clock_timestamp()::text t")).t;
  /** toute écriture postérieure à t0 prend l'heure P (les délais gardent leur longueur) */
  const umstellen = async (t0, P) => {
    await Q(`update public.netz_motor_aktionen set faellig_ab = case when faellig_ab >= $1::timestamptz then $2::timestamptz + (faellig_ab - erstellt_am) else faellig_ab end,
      erstellt_am = case when erstellt_am >= $1::timestamptz then $2::timestamptz else erstellt_am end,
      erledigt_am = case when erledigt_am >= $1::timestamptz then $2::timestamptz else erledigt_am end`, [t0, P]);
    await Q(`update public.netz_motor_vorgaenge set eroeffnet_am = case when eroeffnet_am >= $1::timestamptz then $2::timestamptz else eroeffnet_am end,
      geschlossen_am = case when geschlossen_am >= $1::timestamptz then $2::timestamptz else geschlossen_am end`, [t0, P]);
  };
  const zaehler = [];
  const ctx = { Q, E1, ALS, heute };
  for (const tag of tage) {
    await heute(tag);
    const m = await mitternacht(tag);
    for (let k = 0; k * takt < 1440; k += 1) {
      const P = iso(m + k * takt * 60_000);
      const liste = ketten(tag, k);
      await Q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
        [JSON.stringify(liste.map(([modell, anlass, staende]) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge", abgebrochen: null,
          kontext: { folge: { modell: { id: modell } } }, schritte: staende.map((s, i) => ({ code: `folge_${i + 1}`, stand: s })) })))]);
      await vorPass({ ...ctx, tag, k, P });
      const t0 = await jetzt();
      zaehler.push((await E1("select public.netz_motor_ticken() r")).r);
      await umstellen(t0, P);
      const t1 = await jetzt();
      await nachPass({ ...ctx, tag, k, P });
      await umstellen(t1, iso(Date.parse(P) + 60_000));   // un geste humain : une minute après le passage
    }
  }
  const echt = await Q(`select schluessel, aktion, ablauf_id, anlass, palier, zustand, stufe, simuliert, grund,
      to_char(erstellt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') tag, to_char(erledigt_am at time zone 'Europe/Berlin', 'YYYY-MM-DD') etag,
      coalesce(cardinality(empfaenger), 0) n, coalesce(empfaenger::text[], '{}') e
    from public.netz_motor_aktionen order by erstellt_am, schluessel`);
  const notif = await Q("select quelle_id, empfaenger_id::text e from public.notifications where typ = 'netz_motor'");
  const verlauf = await ALS("chefin", "select public.netz_zwilling_verlauf($1) r", [tage.length - 1]);
  const zwilling = rejoue(verlauf, { werte: verlauf.einstellungen.werte, stufen: verlauf.stufen },
    { stichtag: tage.at(-1), takt, stufenSchalter: verlauf.schalter.stufen_an });
  return { db, ...ctx, echt, notif, verlauf, zwilling, zaehler, gfLeute };
}

/** une ligne comparable : geste, Ablauf, palier, état, jour de création, jour d'exécution, destinataires (nombre, rôle) */
const linie = (x) => `${x.aktion}|${x.ablauf_id}|${x.palier ?? "-"}|${x.zustand}|${x.tag}|${x.etag ?? "-"}|${x.n}|${x.rolle ?? "-"}`;
const echtLinie = (gfLeute) => (x) => linie({ ...x, etag: x.simuliert ? null : x.etag,
  rolle: x.n === 0 ? null : x.palier === 4 && x.e.every((p) => gfLeute.includes(p)) ? "gf" : x.e.map((p) => ROLLE[p] || `?${p}`).join("+") });
const zwLinie = (a) => linie({ ...a, tag: berlinTag(Date.parse(a.erstellt_am)),
  etag: a.zustand === "simuliert" || !a.erledigt_am ? null : berlinTag(Date.parse(a.erledigt_am)), n: a.empfaenger });
const ohneHalt = (rows) => rows.filter((x) => !x.schluessel.startsWith("halt:"));
const summe = (zs, k) => zs.reduce((s, z) => s + (z[k] || 0), 0);

describe("ZWILLING · Gleichlauf mit motor-3 — A (nein / fait nouveau / arrêt), B (coupure de 3 h), D (HU/AU)", () => {
  let S; let uhrVor; let uhrNach;
  const KETTEN = {
    "2026-11-02": { a1: ["offen"], u1: ["offen", "offen"], k1: ["offen", "offen"] },
    "2026-11-03": { a1: ["erledigt"], u1: ["erledigt", "offen"], k1: ["erledigt", "offen"] },
    "2026-11-04": { a1: ["erledigt"] }, "2026-11-05": { a1: ["offen"] }, "2026-11-06": { a1: ["erledigt"] }, "2026-11-09": { a1: ["offen"] },
  };
  beforeAll(async () => {
    let stand = {};
    S = await szenario({
      schalter: { "netz:stufen_1201": "an" },
      ablaeufe: [
        ["bauabnahme", "Bauabnahme", [{ nr: 1, funktion_id: "verwaltung", titel: "Abnahme vorbereiten", frist_werktage: 1 }]],
        ["pruefung_folge", "Prüfung", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 0 }]],
        ["arbeitsunfall", "Arbeitsunfall", [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall aufnehmen", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", titel: "BG melden", frist_werktage: 1 }]],
        ["kette_eins", "Kette eins", [{ nr: 1, funktion_id: "verwaltung", titel: "Vorbereiten", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", titel: "Nachfassen", frist_werktage: 1 }]],
        ["fuhrpark_tuev", "Fuhrpark HU/AU", [{ nr: 1, funktion_id: "verwaltung", titel: "HU/AU-Termin vereinbaren", frist_werktage: 2 }]],
        ["nachweis_b", "Nachweis", [{ nr: 1, funktion_id: "verwaltung", titel: "AU-Bescheinigung anfordern", frist_werktage: 1 }]],
        ["meldung_af", "Meldung", [{ nr: 1, funktion_id: "verwaltung", titel: "Arbeitsunfähigkeit melden", frist_werktage: 1 }]],
      ],
      stufen: [["bauabnahme", "erinnern", 3], ["pruefung_folge", "erinnern", 2], ["arbeitsunfall", "schliessen", 3], ["arbeitsunfall", "weitergeben", 2],
        ["kette_eins", "schliessen", 3], ["kette_eins", "weitergeben", 1]],
      ketten: (tag) => {
        stand = { ...stand, ...(KETTEN[tag] || {}) };
        if (tag === TAGE[0]) stand = { ...stand, p1: ["offen"], t1: ["offen"], n1: ["offen"], m1: ["offen"] };
        const modell = { a1: "bauabnahme", u1: "arbeitsunfall", k1: "kette_eins", p1: "pruefung_folge", t1: "fuhrpark_tuev", n1: "nachweis_b", m1: "meldung_af" };
        return Object.entries(stand).map(([anlass, s]) => [modell[anlass], anlass, s]);
      },
      vorPass: async ({ Q, E1, tag }) => {
        if (tag !== "2026-11-04") return;
        uhrVor = await E1("select an_seit::text a, echt_seit::text e, stufen_seit::text s from public.netz_motor_uhr");
        await Q("update public.netz_motor_uhr set letzter_lauf = now() - interval '3 hours' where id = 1");   // B : LA COUPURE, 3 h sans passage
      },
      nachPass: async ({ E1, ALS, tag }) => {
        if (tag === "2026-11-04") uhrNach = await E1("select an_seit::text a, echt_seit::text e, stufen_seit::text s from public.netz_motor_uhr");
        if (tag === "2026-11-03") {
          const c = await E1("select id from public.netz_motor_aktionen where ablauf_id = 'bauabnahme' and aktion = 'schliessen' and zustand = 'vorgeschlagen'");
          expect(await ALS("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [c.id])).toMatchObject({ zustand: "abgelehnt" });   // A
          const p = await E1("select id from public.netz_motor_aktionen where ablauf_id = 'pruefung_folge' and aktion = 'erinnern' and zustand = 'wartet'");
          expect(await ALS("chefin", "select public.netz_motor_entscheiden($1, 'nein') r", [p.id])).toMatchObject({ zustand: "eingespruch" });   // B
        }
        if (tag === "2026-11-06") {
          const c = await E1("select id, schluessel from public.netz_motor_aktionen where ablauf_id = 'bauabnahme' and aktion = 'schliessen' and zustand = 'vorgeschlagen'");
          expect(c.schluessel).toMatch(/^schliessen:vorgang:[0-9a-f-]{36}:1$/);   // reproposée sur le fait nouveau
          expect(await ALS("chefin", "select public.netz_motor_entscheiden($1, 'nicht_mehr_verfolgen') r", [c.id])).toMatchObject({ vorgang: "geschlossen", grund: "nicht_verfolgt" });
        }
      },
    });
  }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("mêmes gestes, geste par geste (aktion, Ablauf, palier, état, jours, destinataires et leur rôle)", () => {
    const e = ohneHalt(S.echt).map(echtLinie(S.gfLeute)).sort();
    expect(S.zwilling.aktionen.map(zwLinie).sort()).toEqual(e);
    expect(e.length).toBeGreaterThan(8);
  });

  it("A · « nein » : l'étape reste ouverte (escalade) ; fermeture reproposée sur le fait nouveau seulement ; nicht_mehr_verfolgen arrête le suivi", async () => {
    const f = (rows, z) => rows.filter((x) => x.ablauf_id === "bauabnahme").map((x) => `${x.aktion}:${x.palier ?? "-"}:${x.zustand}:${z(x)}`);
    const erwartet = ["schliessen:-:abgelehnt:2026-11-03", "erinnern:1:ausgefuehrt:2026-11-04", "erinnern:2:ausgefuehrt:2026-11-05", "schliessen:-:hinfaellig:2026-11-06"];
    expect(f(ohneHalt(S.echt), (x) => x.tag)).toEqual(erwartet);
    expect(f(S.zwilling.aktionen, (x) => berlinTag(Date.parse(x.erstellt_am)))).toEqual(erwartet);
    // pas reproposée le 04 (même fait) ; reproposée le 06 sous la clé :1 des deux côtés
    expect(S.zwilling.aktionen.filter((x) => x.ablauf_id === "bauabnahme" && x.aktion === "schliessen").map((x) => x.schluessel.replace(/[0-9a-f-]{36}/, "<id>")))
      .toEqual(["schliessen:vorgang:<id>", "schliessen:vorgang:<id>:1"]);
    expect(await S.E1("select stand, grund from public.netz_motor_vorgaenge where ablauf_id = 'bauabnahme'")).toEqual({ stand: "geschlossen", grund: "nicht_verfolgt" });
    expect(S.echt.filter((x) => x.schluessel.startsWith("halt:")).map((x) => [x.aktion, x.grund, x.zustand, x.etag])).toEqual([["schliessen", "nicht_verfolgt", "ausgefuehrt", "2026-11-06"]]);
    expect(S.zwilling.summe.schritte.mensch_geschlossen).toBe(1);   // le jumeau ferme l'étape à l'arrêt : plus aucun geste (le dossier rouvert le 09 ne la rouvre pas)
  });

  it("B · coupure de 3 h : rien remis à zéro ; l'Einspruch tient ; le relais part ; une cloche par quelle_id", () => {
    expect(uhrNach).toEqual(uhrVor);
    const p = (rows) => rows.filter((x) => x.ablauf_id === "pruefung_folge").map((x) => `${x.aktion}:${x.palier}:${x.zustand}`);
    expect(p(S.echt)).toEqual(["erinnern:1:eingespruch"]);
    expect(p(S.zwilling.aktionen)).toEqual(["erinnern:1:eingespruch"]);
    const r = (rows, d) => rows.filter((x) => x.ablauf_id === "arbeitsunfall" && x.aktion === "weitergeben").map((x) => `${x.zustand}:${d(x)}`);
    expect(r(S.echt, (x) => x.etag)).toEqual(["ausgefuehrt:2026-11-04"]);
    expect(r(S.zwilling.aktionen, (x) => berlinTag(Date.parse(x.erledigt_am)))).toEqual(["ausgefuehrt:2026-11-04"]);
    const proQuelle = new Map(); for (const n of S.notif) proQuelle.set(n.quelle_id, (proQuelle.get(n.quelle_id) || 0) + 1);
    expect([...proQuelle.values()].every((n) => n === 1)).toBe(true);
    expect(S.notif.length).toBe(S.zwilling.summe.glocken.empfaenger);
    expect(summe(S.zaehler, "glocken")).toBe(S.zwilling.summe.gelaeutet);
  });

  it("D · « HU/AU » n'est pas de la paie (suivi) ; « AU-Bescheinigung » et « Arbeitsunfähig… » le sont (rien, des deux côtés)", () => {
    expect(S.verlauf.schutz).toMatchObject({ "ablauf:fuhrpark_tuev": null, "schritt:fuhrpark_tuev#1": null, "ablauf:nachweis_b": "paie",
      "schritt:nachweis_b#1": "paie", "ablauf:meldung_af": "paie", "schritt:meldung_af#1": "paie" });
    const f = (rows, a) => rows.filter((x) => x.ablauf_id === a).map((x) => `${x.aktion}:${x.palier}:${x.zustand}`);
    expect(f(S.echt, "fuhrpark_tuev")).toEqual(["erinnern:1:vorgeschlagen"]);
    expect(f(S.zwilling.aktionen, "fuhrpark_tuev")).toEqual(["erinnern:1:vorgeschlagen"]);
    for (const a of ["nachweis_b", "meldung_af"]) {
      expect(f(S.echt, a)).toEqual([]);
      expect(f(S.zwilling.aktionen, a)).toEqual([]);
      expect(S.verlauf.vorgaenge.filter((v) => v.ablauf_id === a)).toEqual([]);
    }
  });

  it("H (réel) · vorgeschlagen : moteur et jumeau comptent TOUS les gestes de niveau 1 créés par un passage, le relais né dans ⓖ compris", () => {   // M9 (01.12) netz-steuerung-4 (8a) (hier : le moteur oubliait le relais, écart de 1 figé)
    const eins = ohneHalt(S.echt).filter((x) => x.stufe === 1).length;
    expect(S.zwilling.summe.vorgeschlagen).toBe(eins);
    expect(S.zwilling.summe.wuerde_vorgeschlagen).toBe(eins);
    const relais = ohneHalt(S.echt).filter((x) => x.aktion === "weitergeben" && x.stufe === 1);
    expect(relais.map((x) => x.ablauf_id)).toEqual(["kette_eins"]);
    expect(summe(S.zaehler, "vorgeschlagen")).toBe(eins);   // M9 (01.12) netz-steuerung-4 (8a) : 20261201003600 compte le relais créé par netz_motor_ausfuehren (hier : eins - relais.length)
    expect(summe(S.zaehler, "wuerde_laeuten")).toBe(0);
    expect(S.zwilling.summe.wuerde_laeuten).toBe(0);
  });
});

for (const [nGF, maxLauf] of [[2, 4], [5, 4]]) {
  describe(`ZWILLING · Gleichlauf mit motor-3 — C (GF de ${nGF}, ${maxLauf} unités par passage) : plafond par destinataire et par jour, arriéré lissé, palier 4 = une unité`, () => {
    let S;
    beforeAll(async () => {
      S = await szenario({
        schalter: { "netz:stufen_1201": "an" }, gf: nGF, backlog: 4, werte: { max_glocken_pro_lauf: maxLauf },
        ablaeufe: [
          ["bauabnahme", "Bauabnahme", [{ nr: 1, funktion_id: "verwaltung", titel: "Abnahme vorbereiten", frist_werktage: 1 }]],
          ["einsatz_check", "Einsatzcheck", [{ nr: 1, funktion_id: "einsatzleitung", titel: "Lage pruefen", frist_werktage: 0 }]],
        ],
        stufen: [["bauabnahme", "erinnern", 3], ["einsatz_check", "erinnern", 3]],
        ketten: () => [["einsatz_check", "x1", ["offen"]]],
      });
    }, 900_000);
    afterAll(async () => { await S?.db.close(); });

    it("mêmes gestes, cloche par cloche (destinataire, jour, palier)", () => {
      expect(S.gfLeute.length).toBe(nGF);
      expect(S.verlauf.gf_anzahl).toBe(nGF);
      // sans l'Ablauf : quand 4 rappels du même palier visent la même personne le même jour, le moteur choisit celui qui attend
      // par l'id du geste (uuid au hasard, ordre faellig_ab, erstellt_am, id) — la cloche (destinataire, jour, palier) est la même
      // M9 (01.12) netz-steuerung-4 (8c) : à égalité, ⓖ suit l'ordre de ⓕ (échéance, id de l'étape) des deux côtés — la ligne entière,
      // Ablauf compris (hier : sans l'Ablauf, « le moteur choisit par l'id du geste, uuid au hasard »)
      expect(S.zwilling.aktionen.map(zwLinie).sort()).toEqual(S.echt.map(echtLinie(S.gfLeute)).sort());
      expect(S.echt.filter((x) => x.zustand === "ausgefuehrt").length).toBeGreaterThan(15);
    });

    it("≤ 3 cloches par personne et par jour ; le plafond a mordu (EL le 05, GF le 09) des deux côtés", () => {
      const pro = new Map();
      for (const x of S.echt) if (x.zustand === "ausgefuehrt") for (const p of x.e) pro.set(`${p}|${x.etag}`, (pro.get(`${p}|${x.etag}`) || 0) + 1);
      expect(Math.max(...pro.values())).toBe(3);
      const gewartet = (rows, tag, etag) => rows.filter((x) => x.zustand === "ausgefuehrt" && tag(x) !== etag(x)).map((x) => `${x.palier}:${tag(x)}>${etag(x)}`).sort();
      const e = gewartet(S.echt, (x) => x.tag, (x) => x.etag);
      expect(e).toEqual(["3:2026-11-05>2026-11-06", "4:2026-11-09>2026-11-10"]);
      expect(gewartet(S.zwilling.aktionen, (x) => berlinTag(Date.parse(x.erstellt_am)), (x) => berlinTag(Date.parse(x.erledigt_am)))).toEqual(e);
      expect(S.zwilling.summe.blockiert.gekappt).toBe(summe(S.zaehler, "gekappt"));   // (le moteur ne sépare pas le plafond par destinataire)
      // M9 (01.12) netz-steuerung-4 (8b) : un geste retenu compte UNE fois par passage (un passage par jour) : Σ gekappt = Σ jours d'attente
      // des gestes du moteur (hier : deux fois, un par tour de ⓖ)
      const tage = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
      const gewartetTage = S.echt.filter((x) => !x.simuliert && x.etag && x.zustand === "ausgefuehrt").reduce((n, x) => n + tage(x.tag, x.etag), 0)
        + S.echt.filter((x) => x.zustand === "wartet").reduce((n, x) => n + tage(x.tag, TAGE.at(-1)) + 1, 0);
      expect(summe(S.zaehler, "gekappt")).toBe(gewartetTage);
      expect(S.zwilling.summe.blockiert.pro_empfaenger).toBeGreaterThan(0);
    });

    it("arriéré lissé : 3 étapes partent au début, la 4e un jour ouvré plus tard (début + floor(rang / 3))", () => {
      const p1 = (rows, d) => rows.filter((x) => x.ablauf_id === "bauabnahme" && x.palier === 1).map(d).sort();
      const e = p1(S.echt, (x) => x.tag);
      expect(e).toEqual(["2026-11-03", "2026-11-03", "2026-11-03", "2026-11-04"]);
      expect(p1(S.zwilling.aktionen, (x) => berlinTag(Date.parse(x.erstellt_am)))).toEqual(e);
    });

    it(`palier 4 : toute la GF (${nGF}) sonne et compte UNE unité (≤ ${maxLauf} unités par passage)`, () => {
      const p4 = S.echt.filter((x) => x.palier === 4 && x.zustand === "ausgefuehrt");
      expect(p4.map((x) => x.etag).sort()).toEqual(["2026-11-09", "2026-11-09", "2026-11-09", "2026-11-10", "2026-11-10"]);
      expect(p4.every((x) => x.n === nGF)).toBe(true);
      const einheiten = new Map();
      for (const x of S.echt) if (x.zustand === "ausgefuehrt") einheiten.set(x.etag, (einheiten.get(x.etag) || 0) + (x.palier === 4 ? 1 : x.n));
      expect(Math.max(...einheiten.values())).toBe(maxLauf);
      expect(S.zwilling.aktionen.filter((x) => x.palier === 4 && x.zustand === "ausgefuehrt").map((x) => `${x.empfaenger}:${berlinTag(Date.parse(x.erledigt_am))}`).sort())
        .toEqual(p4.map((x) => `${x.n}:${x.etag}`).sort());
      expect(S.zwilling.summe.gelaeutet).toBe(S.notif.length);
    });
  });
}

describe("ZWILLING · Gleichlauf mit motor-3 — F (n_neu une fois) et H (würde vorgeschlagen / würde läuten), mode test", () => {
  let S;
  beforeAll(async () => {
    S = await szenario({
      test: true, werte: { max_aktionen_pro_lauf: 2 },
      ablaeufe: [
        ["arbeitsunfall", "Arbeitsunfall", [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall aufnehmen", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", titel: "BG melden", frist_werktage: 1 }]],
        ["bauabnahme", "Bauabnahme", [{ nr: 1, funktion_id: "verwaltung", titel: "Abnahme vorbereiten", frist_werktage: 1 }]],
        ["geraete_pruefung", "Geraetepruefung", [{ nr: 1, funktion_id: "verwaltung", titel: "Pruefen", frist_werktage: 1 }]],
      ],
      stufen: [["bauabnahme", "erinnern", 1], ["geraete_pruefung", "erinnern", 3]],
      ketten: (tag) => [
        ["arbeitsunfall", "f1", tag === TAGE[0] ? ["offen", "offen"] : ["erledigt", "offen"]],
        ["arbeitsunfall", "f2", tag === TAGE[0] ? ["offen", "offen"] : ["erledigt", "offen"]],
        ...(tag >= "2026-11-05" ? [["bauabnahme", "h1", ["offen"]], ["geraete_pruefung", "h3", ["offen"]]] : []),
      ],
    });
  }, 900_000);
  afterAll(async () => { await S?.db.close(); });

  it("mêmes gestes simulés, geste par geste (aucune cloche réelle)", () => {
    expect(S.echt.every((x) => x.simuliert)).toBe(true);
    expect(S.zwilling.aktionen.map(zwLinie).sort()).toEqual(S.echt.map(echtLinie(S.gfLeute)).sort());
    expect(S.notif).toEqual([]);
  });

  it("F · deux fermetures + leurs relais simulés le même passage : n_neu = 2, rien de gekappt (des deux côtés)", () => {
    expect(S.zaehler[1]).toMatchObject({ lauf: "test", neu: 2, gekappt: 0 });
    const f = (rows, d) => rows.filter((x) => x.ablauf_id === "arbeitsunfall" && x.aktion !== "erinnern").map((x) => `${x.aktion}:${d(x)}`).sort();
    const e = f(S.echt, (x) => x.tag);
    expect(e).toEqual(["schliessen:2026-11-03", "schliessen:2026-11-03", "weitergeben:2026-11-03", "weitergeben:2026-11-03"]);
    expect(f(S.zwilling.aktionen, (x) => berlinTag(Date.parse(x.erstellt_am)))).toEqual(e);
  });

  it("H · un rappel simulé de niveau 1 bloque la montée ; niveau 3 monte jusqu'à la GF (des deux côtés)", () => {
    const f = (rows, a) => rows.filter((x) => x.ablauf_id === a && x.aktion === "erinnern").map((x) => `${x.palier}:${x.stufe}`).sort();
    expect(f(S.echt, "bauabnahme")).toEqual(["1:1"]);
    expect(f(S.zwilling.aktionen, "bauabnahme")).toEqual(["1:1"]);
    expect(f(S.echt, "geraete_pruefung")).toEqual(["1:3", "2:3", "3:3", "4:3"]);
    expect(f(S.zwilling.aktionen, "geraete_pruefung")).toEqual(f(S.echt, "geraete_pruefung"));
    expect(f(S.echt, "arbeitsunfall")).toEqual(["1:1", "1:1"]);
    expect(f(S.zwilling.aktionen, "arbeitsunfall")).toEqual(["1:1", "1:1"]);
  });

  it("H · compteurs : Σ vorgeschlagen = vorgeschlagen du jumeau, Σ wuerde_laeuten = wuerde_laeuten, Σ glocken = gelaeutet = 0", () => {
    expect(summe(S.zaehler, "vorgeschlagen")).toBe(7);
    expect(S.zwilling.summe.vorgeschlagen).toBe(7);
    expect(summe(S.zaehler, "wuerde_laeuten")).toBe(3 + S.verlauf.gf_anzahl);
    expect(S.zwilling.summe.wuerde_laeuten).toBe(3 + S.verlauf.gf_anzahl);
    expect(summe(S.zaehler, "glocken")).toBe(0);
    expect(S.zwilling.summe.gelaeutet).toBe(0);
  });
});
