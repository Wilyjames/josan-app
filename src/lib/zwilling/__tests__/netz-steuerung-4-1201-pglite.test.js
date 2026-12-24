// ============================================================
//  NETZ — RÉSERVES M3, LOT « netz-steuerung-4 » (M9, 01.12) : 20261201003300 (verlauf : pseudonymes, paie en compte,
//  empreinte), 003400 (simulation serveur, Zurücksetzen, jeton), 003500 (HU-AU / HU+AU), 003600 (ticken : vorgeschlagen,
//  gekappt, ordre de ⓖ) ; inverses corrigés (001500, 001600, 003000, 003100).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé par tb.heute.
//  Chaque point est ROUGE sans ces quatre migrations (sorties de l'arbre) et VERT avec.
//   (1) aucun uuid de personne dans quelle / signal / anlass ; jeton stable dans UNE lecture, pas entre deux ; paie = compte ;
//   (2) l'annonce porte l'empreinte du verlauf, recalculée au serveur à l'annonce ET à l'application ; verlauf AN exigé ;
//   (3) Zurücksetzen : une descente libre, une remontée exige une simulation ; une ligne née après n'est jamais remontée ;
//   (6) set_config ne contourne plus la garde ; le jeton : ni table ni fonction pour authenticated ; 28 fonctions netz_motor_% ;
//   (7) table de libellés HU-AU / HU+AU ; (8a) relais de niveau 1 dans vorgeschlagen ; (8b) gekappt une fois ; (8c) ordre de ⓖ ;
//   (4) l'inverse de 003100 refuse tant que la garde est en place ; (5) ceux de 001500 / 001600 tant qu'une étape « nein » existe ;
//   inverses des quatre migrations : refus sous la clé, corps d'avant à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { simuliereEinstellung } from "../reglerSimulation.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";   // (le rouge se prouve en sortant 003300…003600 de l'arbre)
};
const M30 = lies("migrations", "20261201003000_netz_zwilling_verlauf.sql");
const M32 = lies("migrations", "20261201003200_netz_steuerung_tor.sql");
const M15 = lies("migrations", "20261201001500_netz_motor_schutz_einstellungen_3.sql");
const M16 = lies("migrations", "20261201001600_netz_motor_lauf_reserven_3.sql");
const I15 = lies("rollback", "20261201001500_netz_motor_schutz_einstellungen_3_inverse.sql");
const I16 = lies("rollback", "20261201001600_netz_motor_lauf_reserven_3_inverse.sql");
const I31 = lies("rollback", "20261201003100_netz_steuerung_inverse.sql");
const I33 = lies("rollback", "20261201003300_netz_zwilling_verlauf_2_inverse.sql");
const I34 = lies("rollback", "20261201003400_netz_steuerung_4_inverse.sql");
const I35 = lies("rollback", "20261201003500_netz_motor_schutz_4_inverse.sql");
const I36 = lies("rollback", "20261201003600_netz_motor_lauf_4_inverse.sql");
const I37 = lies("migrations", "20261201003700_netz_steuerung_5.sql") ? lies("rollback", "20261201003700_netz_steuerung_5_inverse.sql") : "";   // M9 (01.12) netz-steuerung-5 : l'inverse de 003400 refuse tant que 003700 est posée
const I39 = lies("migrations", "20261201003900_netz_steuerung_6.sql") ? lies("rollback", "20261201003900_netz_steuerung_6_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 : les inverses de 003400 / 003300 refusent tant que 003900 est posée
const I40 = lies("migrations", "20261201004000_netz_motor_lauf_6.sql") ? lies("rollback", "20261201004000_netz_motor_lauf_6_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 : l'inverse de 003600 refuse tant que 004000 est posée
const I41 = lies("migrations", "20261201004100_netz_testmodus_freigabe.sql") ? lies("rollback", "20261201004100_netz_testmodus_freigabe_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 (1') : l'inverse de 003900 refuse tant que 004100 est posée
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};

const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const GF = KONTEN.chefin.sub;
const HEUTE = "2026-12-01";
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;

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
const J = (x) => JSON.stringify(x);
const verlauf = () => als("chefin", "select public.netz_zwilling_verlauf(28) r");
const melden = (werte, stufen, version, ergebnis) => als("chefin", "select public.netz_steuerung_simulation_melden($1::jsonb, $2::jsonb, $3, $4::jsonb) r",
  [J(werte), J(stufen), version, J(ergebnis)]);
const anwenden = (werte, stufen, grund, version, sim) => als("chefin", "select public.netz_steuerung_anwenden($1::jsonb, $2::jsonb, $3, $4, $5::uuid) r",
  [J(werte), J(stufen), grund, version, sim]);
const version = async () => (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
/** une simulation annoncée sur l'état actuel (l'empreinte que le verlauf rend) */
async function simuliert(werte, stufen) {
  const v = await verlauf();
  const r = await melden(werte, stufen, v.einstellungen.version, { hoch: 1, verlauf_stand: v.stand, verlauf_tage: v.tage });
  return r && r.simulation_id ? r.simulation_id : r;
}
const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e; } };

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an" });
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]'),
    ('bauabnahme', 'Bauabnahme', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abnahme vorbereiten","frist_werktage":1}]'),
    ('lohn_monat', 'Monatsabschluss', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abschluss","frist_werktage":2}]')
    on conflict do nothing`);
  // l'historique : le même uuid de personne dans un anlass, une quelle, un signal ; une ligne de paie de chaque sorte
  const v = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, frist, eroeffnet_am)
    values ('arbeitsunfall', 1, 'arbeitsunfall:' || $1, 'ereignis:arbeitsunfall:' || $1, 'motor', 'einsatzleitung', '2026-11-20', '2026-11-19T08:00:00Z') returning id`, [VW])).id;
  await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, signal, grund, stufe, zustand, erstellt_am, erledigt_am, erledigt_von)
    values ('schliessen:vorgang:' || $1, 'schliessen', $1::uuid, 'arbeitsunfall', 1, 'arbeitsunfall:' || $2, 'ereignis:arbeitsunfall:' || $2, 'erledigt', 1, 'ausgefuehrt',
            '2026-11-20T08:00:00Z', '2026-11-20T09:00:00Z', 'motor')`, [v, VW]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, anlass, quelle, stufe, erstellt_am) values
    ('starten', 'arbeitsunfall', 'arbeitsunfall:' || $1, 'glocke:arbeitsunfall', 1, '2026-11-25T08:00:00Z'),
    ('starten', 'lohn_monat', 'lohn_fehlt:' || $2, 'glocke:lohn_fehlt', 1, '2026-11-25T08:00:00Z')`, [VW, EL]);
  const lv = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am, stand, geschlossen_am, geschlossen_von, grund)
    values ('lohn_monat', 1, 'lohn:' || $1, 'motor', 'verwaltung', '2026-11-20', '2026-11-19T08:00:00Z', 'geschlossen', '2026-11-21T08:00:00Z', 'motor', 'erledigt') returning id`, [EL])).id;
  await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, grund, stufe, zustand, erstellt_am, erledigt_am, erledigt_von)
    values ('schliessen:vorgang:' || $1, 'schliessen', $1::uuid, 'lohn_monat', 1, 'lohn:' || $2, 'erledigt', 1, 'ausgefuehrt', '2026-11-21T08:00:00Z', '2026-11-21T08:00:00Z', 'motor')`, [lv, EL]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-steuerung-4 — verlauf (003300)", () => {
  it("(1) aucun uuid de personne (quelle, signal, anlass) ; jeton stable dans une lecture, pas d'une lecture à l'autre ; paie en compte", async () => {
    const a = await verlauf(); const b = await verlauf();
    const txt = J(a);
    for (const id of [EL, VW, GF]) expect(txt).not.toContain(id);
    const felder = (r) => [...r.vorschlaege.flatMap((p) => [p.anlass, p.quelle]), ...r.vorgaenge.flatMap((v) => [v.anlass, v.signal]),
      ...r.aktionen.map((x) => x.signal), ...Object.keys(r.schutz), ...r.dossiers.map((d) => d.anlass)].filter(Boolean);
    expect(felder(a).filter((x) => UUID.test(x))).toEqual([]);
    const jeton = (r) => r.vorgaenge.find((v) => v.ablauf_id === "arbeitsunfall").anlass.split(":")[1];
    expect(jeton(a)).toMatch(/^pt_[0-9a-f]{12}$/);
    // même uuid → même jeton dans UNE réponse (anlass de l'étape, de la proposition, signal du geste, clé de schutz)
    expect(a.vorschlaege.find((p) => p.ablauf_id === "arbeitsunfall").anlass).toBe(`arbeitsunfall:${jeton(a)}`);
    expect(a.aktionen.find((x) => x.ablauf_id === "arbeitsunfall").signal).toBe(`ereignis:arbeitsunfall:${jeton(a)}`);
    expect(a.schutz).toHaveProperty(`signal:ereignis:arbeitsunfall:${jeton(a)}`);
    expect(jeton(b)).not.toBe(jeton(a));   // rien de stable entre deux lectures
    // paie : un COMPTE, aucune ligne, aucun id
    expect(a.paie).toEqual({ vorschlaege: 1, vorgaenge: 1, aktionen: 1 });
    for (const k of ["vorschlaege", "vorgaenge", "aktionen"]) expect(a[k].filter((x) => x.ablauf_id === "lohn_monat")).toEqual([]);
    // l'empreinte : la même d'une lecture à l'autre (rien n'a changé)
    expect(a.stand).toMatch(/^[0-9a-f]{32}$/);
    expect(b.stand).toBe(a.stand);
    // le jumeau rejoue ce verlauf tel quel
    const s = simuliereEinstellung(a, null, null, { stichtag: a.stichtag, takt: 1440 });
    expect(s.alt.lohn_nur_gezaehlt).toBe(3);
  });
});

describe("NETZ · netz-steuerung-4 — HU-AU / HU+AU (003500)", () => {
  it("(7) table de libellés : HU/AU, HU-AU, HU+AU, HU - AU = pas paie ; AU seul, AU-Bescheinigung = paie", async () => {
    const TABELLE = [
      ["HU/AU fällig", null], ["HU-AU fällig", null], ["HU+AU Termin", null], ["HU - AU", null], ["hu + au", null], ["Fuhrpark HU-AU", null],
      ["AU fehlt", "paie"], ["AU-Bescheinigung anfordern", "paie"], ["HU-AU und AU-Bescheinigung", "paie"], ["Arbeitsunfähigkeit melden", "paie"],
      ["Bauabnahme", null],
    ];
    const ist = [];
    for (const [l] of TABELLE) ist.push([l, (await eins("select public.netz_motor_schutz(null, null, $1) k", [l])).k]);
    expect(ist).toEqual(TABELLE);   // 001500 seul : HU-AU, HU+AU, HU - AU, hu + au, Fuhrpark HU-AU en « paie »
  });
});

describe("NETZ · netz-steuerung-4 — Steuerung (003400)", () => {
  it("(2) l'annonce porte l'empreinte, recalculée au serveur ; verlauf AN exigé ; état changé entre annonce et application = PT409", async () => {
    await schalter({ "netz:steuerung_1201": "an" });
    const V = await version();
    const W = { einspruch_stunden: 6 }; const S = [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 3 }];
    expect(await melden(W, S, V, { hoch: 1 })).toMatch(/^22023 /);   // une simulation déclarée, sans l'état : refusée
    expect(await melden(W, S, V, { hoch: 1, verlauf_stand: "0".repeat(32), verlauf_tage: 28 })).toMatch(/^PT409 /);
    await schalter({ "netz:zwilling_verlauf_1201": "aus" });
    expect(await melden(W, S, V, { hoch: 1, verlauf_stand: "0".repeat(32), verlauf_tage: 28 })).toMatch(/^55000 /);
    await schalter({ "netz:zwilling_verlauf_1201": "an" });
    // l'état bouge entre l'annonce et l'application (un passage du moteur écrit un geste)
    const s1 = await simuliert(W, S);
    expect(s1).toMatch(/^[0-9a-f-]{36}$/);
    await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, erstellt_am)
      values ('sim:banc:1', 'erinnern', 'bauabnahme', 1, 'b1', 1, 'simuliert', true, now())`);
    expect(await anwenden(W, S, "Stand geändert", V, s1)).toMatch(/^PT409 Stand des Netzes/);
    // verlauf AUS à l'application
    const s2 = await simuliert(W, S);
    await schalter({ "netz:zwilling_verlauf_1201": "aus" });
    expect(await anwenden(W, S, "ohne Verlauf", V, s2)).toMatch(/^55000 /);
    await schalter({ "netz:zwilling_verlauf_1201": "an" });
    const r = await anwenden(W, S, "Q-A: Schritt 1 schließt selbst", V, s2);
    expect(r).toMatchObject({ version: V + 1 });
    expect(await eins("select verlauf_stand is not null s, verlauf_tage t from public.netz_steuerung_simulationen where id = $1", [s2])).toEqual({ s: true, t: 28 });
  });

  it("(6) set_config ne contourne plus la garde ; jeton : ni table ni fonction pour authenticated ; consommés ; 28 fonctions netz_motor_%", async () => {
    expect(await als("chefin", `select public.netz_motor_stufe_setzen('schritt', 'arbeitsunfall#2', 'alle', 2, 'roh') r
      from (select set_config('josan.netz_steuerung', 'an', true) x) z`)).toMatch(/^55000 Nur über die Steuerung/);
    expect(await als("chefin", `select public.netz_motor_einstellungen_setzen('{"einspruch_stunden": 3}'::jsonb, 'roh', v) r
      from (select set_config('josan.netz_steuerung', 'an', true) x, (select version from public.netz_motor_einstellungen) v) z`)).toMatch(/^55000 |^42501 /);
    expect(await als("chefin", "insert into public.netz_steuerung_freigaben (xid, fuer) values (txid_current(), 'stufe') returning 1 r")).toMatch(/^42501 /);
    expect(await als("chefin", "select public.netz_steuerung_freigabe_geben('stufe') r")).toMatch(/^42501 /);
    const t = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = 'netz_steuerung_freigaben') pol,
      has_table_privilege('authenticated', 'public.netz_steuerung_freigaben', 'insert') ins, has_table_privilege('anon', 'public.netz_steuerung_freigaben', 'select') anon
      from pg_class c where c.oid = 'public.netz_steuerung_freigaben'::regclass`);
    expect(t).toEqual({ rls: true, pol: 0, ins: false, anon: false });
    expect(await eins("select count(*)::int n, count(*) filter (where verbraucht_am is null)::int offen from public.netz_steuerung_freigaben")).toEqual({ n: 2, offen: 0 });   // (2) : une ligne, une valeur
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_motor\\_%' and p.proname <> 'netz_motor_empfaenger_basis'")).n).toBe(28);   // 24.12 (A5) : la 29e, netz_motor_empfaenger_basis, est le corps d'hier renommé par 20261223141000
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#2'")).toBeUndefined();
  });

  it("(3) Zurücksetzen : descente libre ; remontée → simulation exigée ; une ligne née après n'est jamais remontée", async () => {
    const hoch = await version();   // arbeitsunfall#1 = 3 (posé au (2))
    const S = [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 1 }, { art: "schritt", element: "arbeitsunfall#2", aktion: "alle", stufe: 0 }];
    const sim = await simuliert({}, S);
    expect(await anwenden({}, S, "Schritt 1 wieder vorschlagen", hoch, sim)).toMatchObject({ version: hoch + 1 });
    // retour sur « hoch » : #1 remonterait 1 → 3 : sans simulation, refus
    expect(await als("chefin", "select public.netz_steuerung_zurueck($1, 'zurück auf drei') r", [hoch])).toMatch(/^55000 Zurücksetzen hebt/);
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#1'")).toEqual({ stufe: 1 });
    // avec la simulation du réglage visé (l'instantané de la version) : accepté
    const t = await eins("select werte, stufen from public.netz_steuerung_versionen where version = $1", [hoch]);
    const zs = await simuliert(t.werte, t.stufen);
    const r = await als("chefin", "select public.netz_steuerung_zurueck($1, 'zurück auf drei, simuliert', $2::uuid) r", [hoch, zs]);
    expect(r).toMatchObject({ version: hoch + 2, zurueck_auf: hoch, mit_simulation: true });
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#1'")).toEqual({ stufe: 3 });
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#2'")).toEqual({ stufe: 0 });   // née après « hoch », à 0 : jamais remontée (hier : 1)
    expect(r.nicht_exakt).toEqual([{ art: "schritt", element: "arbeitsunfall#2", aktion: "alle", stufe: 0 }]);
    // descente (retour à la version d'avant, plus sûre) : libre, en un clic
    const d = await als("chefin", "select public.netz_steuerung_zurueck($1, 'wieder vorschlagen') r", [hoch + 1]);
    expect(d).toMatchObject({ version: hoch + 3, mit_simulation: false });
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#1'")).toEqual({ stufe: 1 });
    expect(await eins("select count(*) filter (where verbraucht_am is null)::int offen from public.netz_steuerung_freigaben")).toEqual({ offen: 0 });
  });
});

describe("NETZ · netz-steuerung-4 — ticken (003600)", () => {
  const A_FRUEH = "00000000-0000-4000-8000-0000000000a2"; const A_SPAET = "00000000-0000-4000-8000-0000000000a1";
  const G_FRUEH = "ffffffff-0000-4000-8000-0000000000f1"; const G_SPAET = "00000000-0000-4000-8000-0000000000f2";
  beforeAll(async () => {
    await schalter({ "netz:steuerung_1201": "aus", "netz:stufen_1201": "an", "netz:testmodus_1201": "aus", "netz:echtbetrieb_freigabe": "an" });   // M9 (01.12) netz-steuerung-6 (1') : un passage réel exige la décision écrite (hier : sans)
    await q("update public.netz_motor_vorgaenge set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = 'motor', grund = 'banc' where stand = 'offen'");
    await q("update public.netz_motor_aktionen set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = now() where zustand in ('wartet', 'vorgeschlagen')");
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"testmodus\": false, \"max_glocken_pro_lauf\": 1}'::jsonb where id = 1");
    await q("update public.tagesbericht_netz_vorschlaege set stand = 'verworfen' where stand = 'offen'");
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'bauabnahme', 'erinnern', 3), ('schritt', 'arbeitsunfall#1', 'alle', 3),
      ('schritt', 'arbeitsunfall#2', 'alle', 1)
      on conflict (art, element, aktion) do update set stufe = excluded.stufe`);
    await q("insert into public.app_state (key, value) values ('state:ketten', '[]') on conflict (key) do update set value = excluded.value");
    await q("update public.netz_motor_uhr set an_seit = now() - interval '5 days', echt_seit = now() - interval '5 days', stufen_seit = now() - interval '5 days', letzter_lauf = now() where id = 1");
    // deux étapes : l'id la plus petite a l'échéance la plus TARDIVE ; leurs rappels, nés du même passage, l'id du geste à l'inverse
    for (const [id, anlass, frist] of [[A_FRUEH, "o1", "2026-11-20"], [A_SPAET, "o2", "2026-11-25"]]) {
      await q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ($1, 'bauabnahme', 1, $2, 'motor', 'verwaltung', $3, $4, now() - interval '4 days')`, [id, anlass, VW, frist]);
    }
    for (const [id, vg] of [[G_FRUEH, A_FRUEH], [G_SPAET, A_SPAET]]) {
      await q(`insert into public.netz_motor_aktionen (id, schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, palier, stufe, zustand, faellig_ab, erstellt_am)
        values ($1, 'banc:erinnern:' || $2, 'erinnern', $2::uuid, 'bauabnahme', 1, 'o', 1, 3, 'wartet', now() - interval '1 hour', now() - interval '1 hour')`, [id, vg]);
    }
  });

  it("(8c) ⓖ à égalité suit l'ordre de ⓕ (échéance) ; (8b) le geste retenu compte UNE fois", async () => {
    const r = (await eins("select public.netz_motor_ticken() r")).r;
    expect(r).toMatchObject({ lauf: "echt", ausgefuehrt: 1, glocken: 1 });
    expect(await eins("select zustand from public.netz_motor_aktionen where id = $1", [G_FRUEH])).toEqual({ zustand: "ausgefuehrt" });   // hier : G_SPAET (l'id du geste)
    expect(await eins("select zustand from public.netz_motor_aktionen where id = $1", [G_SPAET])).toEqual({ zustand: "wartet" });
    expect(r.gekappt).toBe(1);   // hier : 2 (un par tour)
  });

  it("(8a) le relais de niveau 1 créé en fermant (ⓖ) entre dans vorgeschlagen", async () => {
    await q("update public.netz_motor_aktionen set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = now() where zustand = 'wartet'");
    const v = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist, eroeffnet_am)
      values ('arbeitsunfall', 1, 'r1', 'motor', 'einsatzleitung', '2026-12-10', now() - interval '1 day') returning id`)).id;
    await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, grund, stufe, zustand, faellig_ab, erstellt_am)
      values ('banc:schliessen:' || $1, 'schliessen', $1::uuid, 'arbeitsunfall', 1, 'r1', 'erledigt', 3, 'wartet', now() - interval '1 hour', now() - interval '1 hour')`, [v]);
    const r = (await eins("select public.netz_motor_ticken() r")).r;
    expect(await q("select stufe, zustand from public.netz_motor_aktionen where vorgang_id = $1 and aktion = 'weitergeben'", [v])).toEqual([{ stufe: 1, zustand: "vorgeschlagen" }]);
    expect(r.vorgeschlagen).toBe(1);   // hier : 0
  });
});

describe("NETZ · netz-steuerung-4 — inverses", () => {
  it("(5) les inverses de 001500 / 001600 refusent tant qu'une étape « nein » / arrêtée existe (clés éteintes)", async () => {
    await schalter({ "netz:motor_1201": "aus", "netz:stufen_1201": "aus", "netz:testmodus_1201": "aus", "netz:steuerung_1201": "aus", "netz:zwilling_verlauf_1201": "aus", "netz:echtbetrieb_freigabe": "aus" });   // M9 (01.12) netz-steuerung-6 (1') : + freigabe (hier : sans)
    const v = (await eins(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, frist) values ('bauabnahme', 1, 'n1', 'motor', 'verwaltung', '2026-12-10') returning id`)).id;
    await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, grund, stufe, zustand, erledigt_am, erledigt_von)
      values ('banc:nein:' || $1, 'schliessen', $1::uuid, 'bauabnahme', 1, 'n1', 'erledigt', 1, 'abgelehnt', now(), $2)`, [v, GF]);
    for (const inv of [I16, I15]) {
      const e = await ex(inv);
      expect(e?.code).toBe("55000");
      expect(e?.message).toMatch(/nein/);
    }
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_entscheiden(uuid,text)'::regprocedure")).s).toBe(korpus(M16, "netz_motor_entscheiden"));   // rien n'a été rendu
  });

  it("(4) l'inverse de 003100 refuse tant que la garde des setters est en place (pg_proc), clé éteinte", async () => {
    const e = await ex(I31);
    expect(e?.code).toBe("55000");
    expect(e?.message).toMatch(/Garde der Steuerung/);
  });

  it("inverses de 003600, 003500, 003400, 003300 : refus sous la clé ; puis corps d'avant à l'octet", async () => {
    await schalter({ "netz:motor_1201": "an", "netz:steuerung_1201": "an", "netz:zwilling_verlauf_1201": "an" });
    for (const inv of [I36, I35, I34, I33]) expect((await ex(inv))?.code).toBe("55000");
    await schalter({ "netz:motor_1201": "aus", "netz:steuerung_1201": "aus", "netz:echtbetrieb_freigabe": "aus" });   // M9 (01.12) netz-steuerung-6 (1') : + freigabe (hier : deux clés)
    expect((await ex(I33))?.code).toBe("55000");   // la clé verlauf est an
    await schalter({ "netz:zwilling_verlauf_1201": "aus" });
    expect((await ex(I33))?.message).toMatch(/003400/);   // la Steuerung lit encore l'empreinte
    for (const inv of [I41, I40, I39]) if (inv) expect(await ex(inv)).toBeNull();   // M9 (01.12) netz-steuerung-6 (1') : 004100 d'abord (hier : [I40, I39])   // M9 (01.12) netz-steuerung-6 : 004000 puis 003900 d'abord (hier : sans)
    if (I37) expect(await ex(I37)).toBeNull();   // M9 (01.12) netz-steuerung-5 : 003700 d'abord (hier : sans)
    for (const inv of [I36, I35, I34, I33]) expect(await ex(inv)).toBeNull();
    const body = async (sig) => (await eins("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).s;
    expect(await body("public.netz_motor_ticken()")).toBe(korpus(M16, "netz_motor_ticken"));
    expect(await body("public.netz_motor_schutz(text,integer,text)")).toBe(korpus(M15, "netz_motor_schutz"));
    expect(await body("public.netz_motor_stufe_setzen(text,text,text,integer,text)")).toBe(korpus(M32, "netz_motor_stufe_setzen"));
    expect(await body("public.netz_motor_einstellungen_setzen(jsonb,text,integer)")).toBe(korpus(M32, "netz_motor_einstellungen_setzen"));
    expect(await body("public.netz_zwilling_verlauf(integer)")).toBe(korpus(M30, "netz_zwilling_verlauf"));
    expect(await eins("select to_regprocedure('public.netz_steuerung_zurueck(integer,text,uuid)') a, to_regprocedure('public.netz_zwilling_verlauf_roh(integer,text)') b")).toEqual({ a: null, b: null });
    expect((await eins("select count(*)::int n from public.netz_steuerung_freigaben")).n).toBeGreaterThan(0);   // la table et ses lignes restent
  });
});
