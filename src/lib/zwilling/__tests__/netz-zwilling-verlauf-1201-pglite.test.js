// ============================================================
//  NETZ · LOT F (M9, 01.12) — 20261201003000 : netz_zwilling_verlauf(p_tage), l'historique que le jumeau rejoue.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé par tb.heute.
//   ① objet neuf : definer + search_path '', stable, anon non, authenticated oui (la garde est DEDANS) ;
//   ② garde : clé du moteur AUS → 42501 ; un autre compte → 42501 ; clé netz:zwilling_verlauf_1201 AUS → 55000 ;
//      p_tage hors 1…56 → 22023 ;
//   ③ contenu : ids, dates, nombres ; porteur/auteur réduits à oui/non ; aucun uuid de personne, aucun texte d'Anlass ;
//      garde-fous du serveur (paie) ; jours sans porteur / sans remplaçant ; lecture seule (rien d'écrit) ;
//   ④ le jumeau lit ce verlauf tel quel (simuliereEinstellung) ;
//   ⑤ inverse : refuse (55000) tant que la clé est an.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { simuliereEinstellung } from "../reglerSimulation.js";

const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261201003000_netz_zwilling_verlauf_inverse.sql"), "utf8");
const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const GF = KONTEN.chefin.sub;
const HEUTE = "2026-12-01";

let db;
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
const zaehlen = async () => (await eins(`select (select count(*) from public.netz_motor_aktionen) + (select count(*) from public.netz_motor_vorgaenge)
  + (select count(*) from public.netz_motor_stufen) + (select count(*) from public.notifications) n`)).n;

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]'),
    ('lohn_monat', 'Monatsabschluss', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abschluss","frist_werktage":2}]')
    on conflict do nothing`);
  // l'historique : une étape suivie (porteur), sa fermeture calculée, un geste refusé par la GF, une proposition
  const v = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, traeger_art, frist, eroeffnet_am)
    values ('arbeitsunfall', 1, 'u1', 'dossier', 'einsatzleitung', $1, 'haupt', '2026-11-20', '2026-11-19T08:00:00Z') returning id`, [EL])).id;
  await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, grund, stufe, zustand, erstellt_am, erledigt_am, erledigt_von)
    values ('schliessen:vorgang:' || $1, 'schliessen', $1::uuid, 'arbeitsunfall', 1, 'u1', 'erledigt', 1, 'abgelehnt', '2026-11-20T08:00:00Z', '2026-11-20T09:00:00Z', $2)`, [v, GF]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, anlass, quelle, stufe, erstellt_am)
    values ('starten', 'arbeitsunfall', 'arbeitsunfall:w1', 'glocke:arbeitsunfall', 1, '2026-11-25T08:00:00Z')`);
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify([{ id: "funktion_folge:arbeitsunfall:u1", kette: "funktion_folge", kontext: { anlass: "GEHEIM Text", folge: { modell: { id: "arbeitsunfall" } } },
      schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }] }])]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · lot F · netz_zwilling_verlauf (20261201003000)", () => {
  it("① objet neuf : definer, search_path '', stable ; anon non, authenticated oui", async () => {
    const f = await eins(`select p.prosecdef d, p.proconfig c, p.provolatile v, has_function_privilege('anon', p.oid, 'execute') anon,
      has_function_privilege('authenticated', p.oid, 'execute') auth from pg_proc p where p.oid = 'public.netz_zwilling_verlauf(integer)'::regprocedure`);
    expect(f).toEqual({ d: true, c: ['search_path=""'], v: "v", anon: false, auth: true });   // M9 (01.12) netz-steuerung-4 (1) : volatile, un sel par lecture (20261201003300) (hier : "s")
  });

  it("② garde : moteur AUS 42501 ; clé AUS 55000 (Leitung) ; autre compte 42501 ; p_tage 22023", async () => {
    expect(await als("chefin", "select public.netz_zwilling_verlauf() r")).toMatch(/^42501 /);   // netz:motor_1201 AUS
    await schalter({ "netz:motor_1201": "an" });
    expect(await als("chefin", "select public.netz_zwilling_verlauf() r")).toMatch(/^55000 .*ausgeschaltet/);
    expect(await als("lnb", "select public.netz_zwilling_verlauf() r")).toMatch(/^42501 /);
    await schalter({ "netz:zwilling_verlauf_1201": "an" });
    for (const k of ["lnb", "einsatzleiter", "ma", "verwaltung"]) expect(await als(k, "select public.netz_zwilling_verlauf() r"), k).toMatch(/^42501 /);
    for (const t of [0, 57, null]) expect(await als("chefin", "select public.netz_zwilling_verlauf($1) r", [t]), String(t)).toMatch(/^22023 /);
  });

  it("③ contenu : ids, dates, nombres ; oui/non ; aucun uuid de personne, aucun texte ; garde-fous ; lecture seule", async () => {
    const n0 = await zaehlen();
    const r = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    expect(await zaehlen()).toBe(n0);
    expect(r.stand).toMatch(/^[0-9a-f]{32}$/);   // M9 (01.12) netz-steuerung-4 (2) : l'empreinte de l'état d'entrée
    expect(r).toMatchObject({ format: 2, stichtag: HEUTE, von: "2026-11-03", tage: 28, schalter: { stufen_an: false, testmodus: true } });
    expect(r.einstellungen).toMatchObject({ version: 1 });
    expect(r.einstellungen.werte).toHaveProperty("paliers");
    const txt = JSON.stringify(r);
    for (const id of [EL, VW, GF]) expect(txt).not.toContain(id);
    expect(txt).not.toMatch(/GEHEIM|Unfall aufnehmen|Monatsabschluss|BG melden/);
    expect(r.vorgaenge).toHaveLength(1);
    expect(r.vorgaenge[0]).toMatchObject({ ablauf_id: "arbeitsunfall", nr: 1, anlass: "u1", traeger_da: true, herkunft: "dossier", stand: "offen" });
    expect(r.vorgaenge[0]).not.toHaveProperty("traeger");
    expect(r.aktionen[0]).toMatchObject({ aktion: "schliessen", zustand: "abgelehnt", durch_mensch: true, durch_motor: false, empfaenger_n: 0 });
    expect(r.aktionen[0]).not.toHaveProperty("erledigt_von");
    expect(r.vorschlaege.map((p) => [p.tun, p.quelle, p.stand])).toEqual([["starten", "glocke:arbeitsunfall", "offen"]]);
    expect(r.ablaeufe.find((a) => a.id === "arbeitsunfall").schritte).toEqual([{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", frist_werktage: 1 }]);
    expect(r.schutz).toMatchObject({ "ablauf:lohn_monat": "paie", "schritt:lohn_monat#1": "paie", "ablauf:arbeitsunfall": null, "signal:glocke:arbeitsunfall": null });
    expect(r.dossiers).toEqual([{ modell: "arbeitsunfall", anlass: "u1", abgebrochen: false, schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }] }]);
    const vw = r.funktionen.find((f) => f.id === "verwaltung");
    expect(vw.ohne_traeger).toEqual([]);
    expect(vw.ohne_vertretung).toHaveLength(29);   // aucun remplaçant en verwaltung : chaque jour de la fenêtre
    expect(r.feiertage).toContain("2026-12-25");
    expect(r.feiertage).not.toContain("2026-12-24");
    expect(r.gf_anzahl).toBeGreaterThan(0);
  });

  it("④ le jumeau lit ce verlauf tel quel", async () => {
    const r = await als("chefin", "select public.netz_zwilling_verlauf(28) r");
    const eins1 = { schliessen: 1, erinnern: 1, starten: 1, weitergeben: 1 };
    const s = simuliereEinstellung(r, { werte: { ...r.einstellungen.werte, testmodus: false, stufen_standard: eins1 }, stufen: r.stufen },
      { werte: { ...r.einstellungen.werte, testmodus: false, stufen_standard: eins1 },
        stufen: [...r.stufen, { art: "ablauf", element: "arbeitsunfall", aktion: "schliessen", stufe: 3 }, { art: "ablauf", element: "lohn_monat", aktion: "alle", stufe: 3 }] },
      { stichtag: r.stichtag, takt: 60 });
    expect(s.von).toBe("2026-11-03");
    expect(s.stufen.hoch.some((x) => x.element === "arbeitsunfall#1" && x.aktion === "schliessen")).toBe(true);
    expect(s.stufen.hoch.some((x) => x.element.startsWith("lohn_monat"))).toBe(false);
  });

  it("⑤ inverse : refuse (55000) tant que la clé est an ; ensuite il tombe et se rejoue", async () => {
    let e = null;
    try { await db.exec(INV); } catch (x) { e = x; }
    expect(e?.code).toBe("55000");
    await schalter({ "netz:zwilling_verlauf_1201": "aus" });
    const steuerung = (await eins("select to_regprocedure('public.netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)') is not null s")).s;
    e = null;
    try { await db.exec(INV); } catch (x) { e = x; }
    if (steuerung) { expect(e?.code).toBe("55000"); return; }
    expect(e).toBeNull();
    expect((await eins("select to_regprocedure('public.netz_zwilling_verlauf(integer)') f")).f).toBeNull();
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261201003000_netz_zwilling_verlauf.sql"), "utf8")));
    expect(await als("chefin", "select public.netz_zwilling_verlauf() r")).toMatch(/^55000 /);
  });
});
