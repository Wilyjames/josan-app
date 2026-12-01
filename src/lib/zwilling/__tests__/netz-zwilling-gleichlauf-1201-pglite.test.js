// ============================================================
//  ZWILLING · GLEICHLAUF (M9, 01.12) — le MÊME scénario joué par le moteur réel (PGlite : netz_motor_ticken de
//  netz-motor-2, un passage par jour, horloge des écritures recalée au minuit de Berlin du jour joué) et par le jumeau
//  (netz_zwilling_verlauf → rejoue, un passage par jour) : mêmes gestes (aktion, Ablauf, palier, état, jour, destinataires)
//  et mêmes cloches.
//   · escalade avec kein_empfaenger (einsatzleitung sans remplaçant : palier 2 sans personne, on monte au 3) ;
//   · Einspruch de la Leitung sur un rappel de niveau 2 : l'échelle s'arrête ;
//   · plafond par passage en DESTINATAIRES (max_glocken_pro_lauf = 2 ; trois rappels le même jour) ;
//   · paie : niveau 0 et pas même suivie (aucun geste des deux côtés).
//  Seuls les cas où motor-2 et la CIBLE motor-3 du jumeau s'accordent : pas de « nein » sur une fermeture (A), pas de
//  panne > 2 h (B), une GF au plus aussi nombreuse que le plafond (C : motor-3 la laisse sonner seule quand elle le dépasse,
//  motor-2 la fait attendre), au plus 2 cloches par passage donc jamais 3 par destinataire et par jour (C).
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
    "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an" });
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
