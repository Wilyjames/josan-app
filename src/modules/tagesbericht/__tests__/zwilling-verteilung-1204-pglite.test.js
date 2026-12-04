// ============================================================
//  M10 (04.12) — 20261204200500 : DIE NEUE VERTEILUNG ÜBERNEHMEN (lot T16 ; clé SERVEUR netz:verteilung_1204, AUS).
//  DONNÉES : la fixture lecture seule des modèles prod du 28.11 (ids, fonctions, titres d'ÉTAPE ; aucun nom), les délais du
//  catalogue 1204 (katalogModelle-1204.gen.json : ids, fonctions, délais), les 5 Abläufe Q-E et X1…X3 tels que la migration
//  20261202000100 les écrit. Aufgaben, titulaires et Vertretungen INVENTÉS (comptes du monde des bancs) ; aucun nom de personne.
//   ① AUS : 55000 avant toute lecture (aussi hors Leitung), RIEN n'écrit ; inverse (aller → retour → re-aller ; refus sous la clé)
//   ② droits : hors Leitung 42501 pour les trois RPC — rien n'écrit ; la table ne se lit pas en direct
//   ③ refus : sans simulation 55000 ; entrée hors liste, liste incomplète, étape de Lohn (fonction ou classe), motif : 22023 ;
//      stand périmé : PT409 — à chaque refus RIEN n'écrit
//   ④ Übernehmen : EXACTEMENT les 18 étapes (Träger, titre ; Frist inchangée, ancre retirée), une version + 1 par modèle touché,
//      l'Einstufung reportée (aucune étape « neu »), la U-liste reclassée, les étapes de Lohn intactes, les Aufgaben (2 déplacées,
//      7 « Entfällt ab », la « à vérifier » intacte), les Vertretungen par fonction, P2 ; aucune ligne de niveau ni de state ;
//      la trace (qui, quand, pourquoi, avant / après) ; < 1 s
//   ⑤ Zurücksetzen : PT409 si quelque chose a changé depuis ; puis l'état d'avant À L'OCTET (md5 du contenu des tables) ;
//      une seconde fois : PT409 ; < 1 s
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { VERTEILUNG_1204 } from "../zwillingVerteilung.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:verteilung_1204";
const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const INV = lies("supabase/rollback/20261204200500_netz_verteilung_inverse.sql");
const MIG = lies("supabase/migrations/20261204200500_netz_verteilung.sql");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const KAT = JSON.parse(lies("src/lib/zwilling/katalogModelle-1204.gen.json"));
const QE_SQL = lies("supabase/migrations/20261202000100_netz_qe_saisie.sql");
const QE_NEU = JSON.parse(QE_SQL.match(/c_ablaeufe constant jsonb := \$j\$([\s\S]*?)\$j\$::jsonb/)[1]);
const QE_ZUS = JSON.parse(QE_SQL.match(/c_zusaetze constant jsonb := \$j\$([\s\S]*?)\$j\$::jsonb/)[1]);
const FUNKTIONEN = ["verwaltung", "einsatzleitung", "personal_lohn", "projekt_altlasten_steuer", "sicherung", "qm", "ln_ausgang", "bilanz_eingang",
  "buchhaltung", "ausschreibung_qm", "rechnungswesen", "fuhrpark_uebergabe", "material_logistik", "rechnung_unterkunft", "tank_ln", "steuer", "lager_fuhrpark"];
const SCHALTER = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "tagesbericht:vertretung": "an", "tagesbericht:auftrag": "an" };
const FUNKTIONEN_SQL = ["netz_verteilung_an()", "netz_verteilung_leitung()", "netz_verteilung_liste()", "netz_verteilung_zustand()", "netz_verteilung_grund(text)",
  "netz_verteilung_aufgabe(text,integer,text)", "netz_verteilung_lohn(jsonb)", "netz_verteilung_lesen()", "netz_verteilung_uebernehmen(jsonb,text,text,jsonb)",
  "netz_verteilung_zurueck(integer,text)"];
const HEUTE = "2026-12-04"; const AB = "2026-12-05"; const BIS = "2026-12-04";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
};
const zeit = async (k, sql, p) => { const t = performance.now(); const r = await als(k, sql, p); return { r, ms: performance.now() - t }; };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const SIM = (stand) => ({ art: "verteilung", von: "2026-12-07", stichtag: HEUTE, stand, el_schritte: [38, 27], el_last: [141, 84] });
const lesen = (k = "chefin") => als(k, "select public.netz_verteilung_lesen() r");
const uebernehmen = (k, { vorschlag, grund = "Neue Verteilung laut Analyse", stand, simulation } = {}) =>
  als(k, "select public.netz_verteilung_uebernehmen($1::jsonb, $2, $3, $4::jsonb) r",
    [vorschlag === null ? null : J(vorschlag), grund, stand ?? null, simulation === null ? null : J(simulation === undefined ? SIM(stand) : simulation)]);
const zurueck = (k, version, grund = "Zurück auf vorher") => als(k, "select public.netz_verteilung_zurueck($1, $2) r", [version, grund]);

/** Le CONTENU des tables touchées (md5) : modèles, classes, Aufgaben et Zuordnungen non archivées, Abteilungen posées. */
const inhalt = async () => eins(`select
  (select md5(string_agg(id || '|' || name || '|' || schritte::text || '|' || (archiviert_am is null)::text, ';' order by id)) from public.tagesbericht_ablaeufe) ablaeufe,
  (select md5(string_agg(art || '|' || element || '|' || kategorie || '|' || coalesce(fingerabdruck, '') || '|' || grund, ';' order by art, element)) from public.netz_schutz_klassen) klassen,
  (select md5(string_agg(id::text || '|' || funktion_id || '|' || titel || '|' || position || '|' || gueltig_ab || '|' || coalesce(gueltig_bis::text, ''), ';' order by id))
     from public.tagesbericht_themen where archiviert_am is null) themen,
  (select md5(coalesce(string_agg(id::text || '|' || profil_id || '|' || funktion_id || '|' || art || '|' || gueltig_ab || '|' || coalesce(gueltig_bis::text, '') || '|' || coalesce(rang::text, ''), ';' order by id), ''))
     from public.tagesbericht_zuordnungen where archiviert_am is null) zuordnungen,
  (select md5(coalesce(string_agg(funktion_id || '|' || rolle, ';' order by funktion_id), '')) from public.tagesbericht_funktion_abteilungen where rolle is not null) abteilungen`);
/** TOUT ce qui pourrait bouger (compteurs, dates, archives, trace, niveaux, state) : pour « rien n'écrit ». */
const alles = async () => ({ ...(await inhalt()), ...(await eins(`select
  (select md5(string_agg(id || version || geaendert_am, ';' order by id)) from public.tagesbericht_ablaeufe) av,
  (select md5(string_agg(element || version, ';' order by element)) from public.netz_schutz_klassen) kv,
  (select count(*)::int from public.netz_schutz_klassen_verlauf) kverlauf,
  (select md5(coalesce(string_agg(id || geaendert_am::text || coalesce(archiviert_am::text, ''), ';' order by id), '')) from public.tagesbericht_themen) th,
  (select md5(coalesce(string_agg(id || geaendert_am::text || coalesce(archiviert_am::text, ''), ';' order by id), '')) from public.tagesbericht_zuordnungen) zu,
  (select md5(coalesce(string_agg(funktion_id || coalesce(rolle, '-') || geaendert_am, ';' order by funktion_id), '')) from public.tagesbericht_funktion_abteilungen) ab,
  (select count(*)::int from public.netz_verteilung_versionen) versionen,
  (select md5(coalesce(string_agg(art || element || aktion || stufe, '|' order by art, element, aktion), '')) from public.netz_motor_stufen) stufen`)) });
const modell = async (id) => eins("select version, schritte from public.tagesbericht_ablaeufe where id = $1", [id]);
const alleModelle = async () => Object.fromEntries((await q("select id, version, schritte from public.tagesbericht_ablaeufe order by id")).map((r) => [r.id, r]));

const ID = (n) => `0000c16a-0000-4000-8000-${String(n).padStart(12, "0")}`;
/** Aufgaben inventées aux positions de la liste (les débuts de titres de la liste ; la suite inventée), les jumelles, une « à vérifier ». */
const AUFGABEN = [
  [1, "einsatzleitung", 9, "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen"],
  [2, "einsatzleitung", 1, "Einsatzleitung"],
  [3, "qm", 4, "Materialbestellung"],
  [4, "verwaltung", 5, "Autoversicherung"], [5, "lager_fuhrpark", 5, "Autoversicherung"],
  [6, "lager_fuhrpark", 2, "Materialvorbereitung"], [7, "material_logistik", 1, "Materialvorbereitung"],
  [8, "lager_fuhrpark", 3, "Ausgabe & Rücknahme Baustellen"], [9, "material_logistik", 2, "Ausgabe & Rücknahme Baustellen"],
  [10, "material_logistik", 3, "Lagerbestand verfolgen"], [11, "lager_fuhrpark", 1, "Lagerbestand verfolgen"],
  [12, "steuer", 9, "Lexoffice – Zuordnung der Eingangsrechnungen (erfundener Zusatz)"], [13, "bilanz_eingang", 4, "Lexoffice – Zuordnung der Eingangsrechnungen (erfundener Zusatz)"],
  [14, "steuer", 10, "Verwaltung der Partner in der Eingangsrechnungs-T. (erfundener Zusatz)"], [15, "bilanz_eingang", 5, "Verwaltung der Partner in der Eingangsrechnungs-T. (erfundener Zusatz)"],
  [16, "rechnung_unterkunft", 4, "Steuerberater — Rechnungen"], [17, "steuer", 1, "Steuerberater — Rechnungen"],
  [18, "tank_ln", 8, "Rechnung – Vorbereitung + Schreiben"],   // « à vérifier » : jamais touchée
  [19, "fuhrpark_uebergabe", 3, "Fahrzeugübergabe"],
];
/** Titulaires (haupt) inventés : comptes Büro du monde des bancs. steuer et rechnungswesen : personne (ohne_inhaber). */
const HAUPT = { einsatzleitung: "einsatzleiter", sicherung: "teamleiter", fuhrpark_uebergabe: "fuhrpark", lager_fuhrpark: "fuhrpark",
  material_logistik: "material", personal_lohn: "lohn", verwaltung: "verwaltung", buchhaltung: "statistiker", bilanz_eingang: "statistiker",
  ln_ausgang: "lnb", tank_ln: "kraftstoff", rechnung_unterkunft: "unterkunft", projekt_altlasten_steuer: "projektmanager", qm: "qm",
  ausschreibung_qm: "fahrgemeinschaft" };

let vor; let vorAlles; let modelleVor; let antwort; let dauer; let leseDauer; let gelesen;
beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q(`select set_config('tb.heute', '${HEUTE}', false)`);
  await schalter(SCHALTER);
  for (const f of FUNKTIONEN) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $1, 1) on conflict (id) do nothing", [f]);
  const frist = new Map(); for (const m of KAT.modelle) for (const s of m.schritte) frist.set(`${m.id}#${s.nr}`, s.frist_werktage);
  const modelle = PROD.map((a) => ({ id: a.id, name: a.name, schritte: a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id, titel: s.titel,
    frist_werktage: frist.get(`${a.id}#${s.nr ?? i + 1}`) ?? 1 })) }));
  for (const z of QE_ZUS) { const m = modelle.find((x) => x.id === z.id); m.schritte.push({ nr: m.schritte.length + 1, ...z.schritt }); }
  for (const m of [...modelle, ...QE_NEU]) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)", [m.id, m.name, J(m.schritte)]);
  }
  for (const [n, f, pos, t] of AUFGABEN) {
    await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, $2, $3, $4, '2026-01-01')", [ID(n), f, t, pos]);
  }
  // deux ancres : fahrzeug#2 (déplacée : l'ancre tombe) et material_qr#3 (reste : l'ancre reste)
  for (const [abl, nr, th] of [["fahrzeug", 2, ID(4)], ["material_qr", 3, ID(11)]]) {
    const m = await modell(abl);
    await q("update public.tagesbericht_ablaeufe set schritte = $2::jsonb where id = $1", [abl, J(m.schritte.map((s) => (s.nr === nr ? { ...s, aufgabe_id: th } : s)))]);
  }
  let n = 100;
  for (const [f, k] of Object.entries(HAUPT)) {
    n += 1;
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, $3, 'haupt', '2026-01-01')", [ID(n), KONTEN[k].sub, f]);
  }
  // une Vertretung existante (rang 1) de l'Einsatzleitung : la neuve prend le rang 2
  await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values ($1, $2, 'einsatzleitung', 'vertretung', '2026-01-01', 1)", [ID(199), KONTEN.verwaltung.sub]);
  modelleVor = await alleModelle();
  vor = await inhalt();
  vorAlles = await alles();
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① AUS", () => {
  it("clé absente : 55000 avant toute lecture, pour les trois RPC, aussi hors Leitung — et RIEN n'écrit", async () => {
    expect(await lesen()).toMatch(/^55000 /);
    expect(await uebernehmen("chefin", { vorschlag: VERTEILUNG_1204, stand: "x" })).toMatch(/^55000 /);
    expect(await zurueck("chefin", 1)).toMatch(/^55000 /);
    for (const k of ["ma", "verwaltung", "ohne"]) expect(await lesen(k), k).toMatch(/^55000 /);
    for (const aus of ["aus", "AN", "true"]) {
      await schalter({ [CLE]: aus });
      expect(await lesen(), aus).toMatch(/^55000 /);
    }
    await ohne(CLE);
    expect(await alles()).toEqual(vorAlles);
  });
  it("inverse : aller → retour (fonctions parties, table restée) → re-aller ; refus 55000 sous la clé", async () => {
    await db.exec("begin");
    await db.exec(INV);
    const n = await eins(`select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname like 'netz_verteilung_%'`);
    expect(n.n).toBe(0);
    expect((await eins("select to_regclass('public.netz_verteilung_versionen') t")).t).toBe("netz_verteilung_versionen");
    await db.exec(MIG);
    for (const f of FUNKTIONEN_SQL) expect((await eins("select to_regprocedure($1) p", [`public.${f}`])).p, f).not.toBeNull();
    await db.exec("rollback");
    await schalter({ [CLE]: "an" });
    await expect(db.exec(INV)).rejects.toThrow(/refusé/);
    await ohne(CLE);
    expect(await alles()).toEqual(vorAlles);
  });
});

describe("② droits", () => {
  it("clé AN : la Leitung lit ; Büro, Abteilungen, Mitarbeiter, sans profil : 42501 — rien n'écrit", async () => {
    await schalter({ [CLE]: "an" });
    gelesen = await lesen();
    expect(gelesen.liste).toEqual(JSON.parse(J(VERTEILUNG_1204)));   // la liste du serveur = celle du client, à l'octet (JSON)
    expect(gelesen.eintraege.filter((e) => e.zustand === "abweichend")).toEqual([]);
    expect(gelesen.versionen).toEqual([]);
    expect(gelesen.ab).toBe(AB);
    expect(gelesen.ohne_inhaber.sort()).toEqual(["rechnungswesen", "steuer"].filter((f) => VERTEILUNG_1204.some((x) => x.vertreten_durch === f)).sort());
    for (const k of ["verwaltung", "einsatzleiter", "fuhrpark", "qm", "lohn", "teamleiter", "ma", "ohne"]) {
      expect(await lesen(k), k).toMatch(/^42501 /);
      expect(await uebernehmen(k, { vorschlag: gelesen.liste, stand: gelesen.stand }), k).toMatch(/^42501 /);
      expect(await zurueck(k, 1), k).toMatch(/^42501 /);
    }
    expect(await als("chefin", "select count(*) r from public.netz_verteilung_versionen")).toMatch(/^42501 /);
    expect(await alles()).toEqual(vorAlles);
  });
});

describe("③ refus", () => {
  it("sans simulation 55000 ; hors liste, incomplète, Lohn, motif 22023 ; stand périmé PT409 — rien n'écrit", async () => {
    const L = gelesen.liste; const st = gelesen.stand;
    expect(await uebernehmen("chefin", { vorschlag: L, stand: st, simulation: null })).toMatch(/^55000 .*Simulation/);
    expect(await uebernehmen("chefin", { vorschlag: L, stand: st, simulation: {} })).toMatch(/^55000 /);
    expect(await uebernehmen("chefin", { vorschlag: L, stand: st, simulation: { ...SIM(st), stand: "anders" } })).toMatch(/^55000 /);
    expect(await uebernehmen("chefin", { vorschlag: L, stand: st, simulation: { ...SIM(st), art: "frist" } })).toMatch(/^55000 /);
    expect(await uebernehmen("chefin", { vorschlag: L, stand: st, grund: "x" })).toMatch(/^22023 .*Grund/);
    // une entrée hors de la liste (titre changé, cible changée, inventée)
    const anders = L.map((e) => (e.id === "S01" ? { ...e, titel_nachher: "Fahrten zum TÜV" } : e));
    expect(await uebernehmen("chefin", { vorschlag: anders, stand: st })).toMatch(/^22023 .*Liste/);
    const ziel = L.map((e) => (e.id === "S02" ? { ...e, nach: "verwaltung" } : e));
    expect(await uebernehmen("chefin", { vorschlag: ziel, stand: st })).toMatch(/^22023 .*Liste/);
    const extra = [...L, { id: "S99", art: "schritt", ablauf_id: "nachtrag", nr: 1, von: "einsatzleitung", nach: "sicherung", titel_vorher: "x", titel_nachher: "y", klasse: "plan", klasse_nachher: "plan", grund: "erfunden" }];
    expect(await uebernehmen("chefin", { vorschlag: extra, stand: st })).toMatch(/^22023 .*Liste/);
    expect(await uebernehmen("chefin", { vorschlag: L.slice(1), stand: st })).toMatch(/^22023 .*unvollständig/);
    expect(await uebernehmen("chefin", { vorschlag: [...L, L[0]], stand: st })).toMatch(/^22023 .*doppelt/);
    expect(await uebernehmen("chefin", { vorschlag: "x", stand: st })).toMatch(/^22023 /);
    // Lohn : une étape de paie (source ou cible personal_lohn, ou classée paie) — refusée AVANT l'appartenance
    const lohnSchritt = Object.entries(modelleVor).flatMap(([id, m]) => m.schritte.map((s) => ({ id, ...s }))).find((s) => s.funktion_id === "personal_lohn");
    const viaFunktion = { id: "S01", art: "schritt", ablauf_id: lohnSchritt.id, nr: lohnSchritt.nr, von: "personal_lohn", nach: "verwaltung",
      titel_vorher: lohnSchritt.titel, titel_nachher: lohnSchritt.titel, klasse: "plan", klasse_nachher: "plan", grund: "Test" };
    expect(await uebernehmen("chefin", { vorschlag: [viaFunktion, ...L.slice(1)], stand: st })).toMatch(/^22023 Lohn/);
    expect(await uebernehmen("chefin", { vorschlag: [{ ...viaFunktion, von: "verwaltung", nach: "personal_lohn" }, ...L.slice(1)], stand: st })).toMatch(/^22023 Lohn/);
    const paie = await eins(`select k.element from public.netz_schutz_klassen k where k.art = 'schritt' and k.kategorie = 'paie'
      and exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id = split_part(k.element, '#', 1)
                  and (s ->> 'nr') = split_part(k.element, '#', 2) and s ->> 'funktion_id' not in ('personal_lohn')) order by k.element limit 1`);
    expect(paie, "une étape classée paie hors personal_lohn").toBeTruthy();
    const [pa, pn] = paie.element.split("#"); const ps = modelleVor[pa].schritte.find((s) => s.nr === Number(pn));
    const viaKlasse = { ...viaFunktion, ablauf_id: pa, nr: Number(pn), von: ps.funktion_id, nach: "lager_fuhrpark", titel_vorher: ps.titel, titel_nachher: ps.titel };
    expect(await uebernehmen("chefin", { vorschlag: [viaKlasse, ...L.slice(1)], stand: st })).toMatch(/^22023 Lohn/);
    // aucune entrée de la liste n'est de Lohn (le juge, entrée par entrée)
    for (const e of L) expect((await eins("select public.netz_verteilung_lohn($1::jsonb) r", [J(e)])).r, e.id).toBeNull();
    // stand périmé
    expect(await uebernehmen("chefin", { vorschlag: L, stand: "0".repeat(32) })).toMatch(/^PT409 /);
    expect(await alles()).toEqual(vorAlles);
  });
  it("stand périmé après une écriture d'ailleurs (un modèle touché) : PT409 ; rendu, le stand revient", async () => {
    const m = await modell("fahrzeug");
    await q("update public.tagesbericht_ablaeufe set version = version + 1 where id = 'fahrzeug'");
    expect(await uebernehmen("chefin", { vorschlag: gelesen.liste, stand: gelesen.stand })).toMatch(/^PT409 /);
    await q("update public.tagesbericht_ablaeufe set version = $1 where id = 'fahrzeug'", [m.version]);
    expect((await lesen()).stand).toBe(gelesen.stand);
  });
});

describe("④ Übernehmen", () => {
  it("la liste entière, en un geste (< 1 s)", async () => {
    const t = await zeit("chefin", "select public.netz_verteilung_uebernehmen($1::jsonb, $2, $3, $4::jsonb) r",
      [J(gelesen.liste), "Neue Verteilung laut Analyse vom 04.12", gelesen.stand, J(SIM(gelesen.stand))]);
    antwort = t.r; dauer = t.ms;
    expect(typeof antwort === "object" ? antwort : antwort).toMatchObject({ version: 1, ab: AB, ablaeufe: 14, klassen: 19, aufgaben_neu: 2,
      aufgaben_beendet: 9, abteilungen: 2, uebersprungen: [] });
    expect(dauer).toBeLessThan(1000);
  });
  it("EXACTEMENT les 18 étapes : Träger et titre ; Frist inchangée ; ancre retirée ; tout le reste à l'octet", async () => {
    const nach = await alleModelle();
    const S = new Map(VERTEILUNG_1204.filter((e) => e.art === "schritt").map((e) => [`${e.ablauf_id}#${e.nr}`, e]));
    const touche = new Set([...S.values()].map((e) => e.ablauf_id));
    expect(touche.size).toBe(14);
    let n = 0;
    for (const [id, m] of Object.entries(modelleVor)) {
      expect(nach[id].version, id).toBe(touche.has(id) ? m.version + 1 : m.version);
      expect(nach[id].schritte.length, id).toBe(m.schritte.length);
      m.schritte.forEach((s, i) => {
        const x = S.get(`${id}#${s.nr}`); const neu = nach[id].schritte[i];
        if (!x) { expect(neu, `${id}#${s.nr}`).toEqual(s); return; }
        n += 1;
        expect(s.funktion_id).toBe(x.von); expect(s.titel).toBe(x.titel_vorher);
        expect(neu).toEqual({ nr: s.nr, funktion_id: x.nach, titel: x.titel_nachher, frist_werktage: s.frist_werktage });
      });
    }
    expect(n).toBe(18);
    expect(modelleVor.fahrzeug.schritte[1].aufgabe_id).toBe(ID(4));
    expect(nach.fahrzeug.schritte[1].aufgabe_id).toBeUndefined();
    expect(nach.material_qr.schritte[2].aufgabe_id).toBe(ID(11));
    expect(nach.ln_anforderung.schritte[3].funktion_id).toBe("einsatzleitung");   // ln_anforderung#4 reste
    // Einsatzleitung : 38 → 27 étapes
    const el = (ms) => Object.values(ms).reduce((z, m) => z + m.schritte.filter((s) => s.funktion_id === "einsatzleitung").length, 0);
    expect([el(modelleVor), el(nach)]).toEqual([38, 27]);
  });
  it("Lohn intact : chaque étape de personal_lohn ou classée paie, à l'octet", async () => {
    const nach = await alleModelle();
    const paie = new Set((await q("select element from public.netz_schutz_klassen where art = 'schritt' and kategorie = 'paie'")).map((r) => r.element));
    let n = 0;
    for (const [id, m] of Object.entries(modelleVor)) for (const s of m.schritte) {
      if (s.funktion_id !== "personal_lohn" && !paie.has(`${id}#${s.nr}`)) continue;
      n += 1; expect(nach[id].schritte.find((x) => x.nr === s.nr), `${id}#${s.nr}`).toEqual(s);
    }
    expect(n).toBeGreaterThan(20);
  });
  it("Einstufung reportée : même classe (U-liste : la classe validée) sur la nouvelle empreinte — aucune étape « neu »", async () => {
    for (const e of VERTEILUNG_1204.filter((x) => x.art === "schritt" || x.art === "einstufung")) {
      const el = `${e.ablauf_id}#${e.nr}`;
      const k = await eins("select kategorie, fingerabdruck, geaendert_von, version from public.netz_schutz_klassen where art = 'schritt' and element = $1", [el]);
      expect(k.kategorie, el).toBe(e.klasse_nachher);
      expect(k.fingerabdruck, el).toBe((await eins("select md5($1 || '|' || $2) m", [e.nach || e.funktion_id, e.titel_nachher || e.titel])).m);
      expect(k.geaendert_von).toBe(KONTEN.chefin.sub);
      expect((await eins("select public.netz_schutz_klasse('schritt', $1) r", [el])).r, el).toBe(e.klasse_nachher);   // vivante : pas « neu »
    }
    const u = Object.fromEntries((await q("select element, kategorie from public.netz_schutz_klassen where element in ('material_qr#3','material_verlust#2','mietmaterial#3','tank_kontrolle#2')")).map((r) => [r.element, r.kategorie]));
    expect(u).toEqual({ "material_qr#3": "frei", "material_verlust#2": "plan", "mietmaterial#3": "plan", "tank_kontrolle#2": "plan" });
    // la trace des classes : une ligne « leitung » par élément
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen_verlauf where quelle = 'leitung'")).n).toBe(19);
  });
  it("Aufgaben : 2 déplacées (nouvelle + fin), 7 « Entfällt ab » (fin datée, rien d'effacé), la « à vérifier » intacte", async () => {
    const th = Object.fromEntries((await q("select id, funktion_id, titel, position, gueltig_ab::text ab, gueltig_bis::text bis, archiviert_am from public.tagesbericht_themen")).map((r) => [r.id, r]));
    for (const n of [1, 3, 4, 6, 8, 10, 12, 14, 16]) { expect(th[ID(n)].bis, String(n)).toBe(BIS); expect(th[ID(n)].archiviert_am).toBeNull(); }
    for (const n of [2, 5, 7, 9, 11, 13, 15, 17, 18, 19]) expect(th[ID(n)].bis, String(n)).toBeNull();
    const neu = Object.values(th).filter((t) => !AUFGABEN.some(([n]) => ID(n) === t.id));
    expect(neu.map((t) => [t.funktion_id, t.titel, t.ab, t.bis]).sort()).toEqual([
      ["fuhrpark_uebergabe", "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen", AB, null],
      ["lager_fuhrpark", "Materialbestellung", AB, null]]);
    expect(neu.find((t) => t.funktion_id === "fuhrpark_uebergabe").position).toBe(4);
    expect(neu.find((t) => t.funktion_id === "lager_fuhrpark").position).toBe(6);
    expect((await eins("select count(*)::int n from public.tagesbericht_themen")).n).toBe(AUFGABEN.length + 2);
  });
  it("Vertretungen par fonction : chaque titulaire de la fonction qui remplace, ab demain, rang suivant ; personne ⇒ rien", async () => {
    const z = await q(`select z.funktion_id, z.profil_id, z.gueltig_ab::text ab, z.gueltig_bis, z.rang from public.tagesbericht_zuordnungen z
      where z.art = 'vertretung' and z.archiviert_am is null and z.id <> $1 order by z.funktion_id, z.profil_id`, [ID(199)]);
    const erwartet = [];
    for (const e of VERTEILUNG_1204.filter((x) => x.art === "vertretung")) {
      const wer = HAUPT[e.vertreten_durch]; if (!wer) continue;
      if (HAUPT[e.funktion_id] === wer) continue;   // tient déjà la fonction
      erwartet.push([e.funktion_id, KONTEN[wer].sub]);
    }
    expect(z.map((r) => [r.funktion_id, r.profil_id]).sort()).toEqual(erwartet.sort());
    expect(z.every((r) => r.ab === AB && r.gueltig_bis === null)).toBe(true);
    expect(z.find((r) => r.funktion_id === "einsatzleitung").rang).toBe(2);
    expect(antwort.vertretungen_neu).toBe(erwartet.length);
    expect(antwort.ohne_inhaber.map((x) => x.funktion_id).sort()).toEqual(["steuer", "steuer"]);
    expect(antwort.ausnahmen.map((x) => [x.schritt, x.an])).toEqual([["sicherungsplan#2", "geschaeftsfuehrung"], ["eingangsrechnung#3", "geschaeftsfuehrung"]]);
  });
  it("P2, trace, lecture : Abteilungen posées ; version 1 (qui, pourquoi, avant / après) ; « gilt » ; tout « übernommen »", async () => {
    const ab = Object.fromEntries((await q("select funktion_id, rolle from public.tagesbericht_funktion_abteilungen where funktion_id in ('projekt_altlasten_steuer','ausschreibung_qm')")).map((r) => [r.funktion_id, r.rolle]));
    expect(ab).toEqual({ projekt_altlasten_steuer: "projektmanager", ausschreibung_qm: "qm" });
    const v = await eins("select version, art, grund, geaendert_von, ergebnis, vorher, nachher from public.netz_verteilung_versionen");
    expect(v).toMatchObject({ version: 1, art: "uebernehmen", grund: "Neue Verteilung laut Analyse vom 04.12", geaendert_von: KONTEN.chefin.sub });
    expect(v.ergebnis.stand).toBe(gelesen.stand);
    expect(v.vorher.inhalt).not.toEqual(v.nachher.inhalt);
    const l = await lesen();
    expect(l.versionen[0]).toMatchObject({ version: 1, art: "uebernehmen", gilt: true, von_ich: true });
    expect(l.eintraege.filter((e) => !["uebernommen", "ohne_inhaber"].includes(e.zustand))).toEqual([]);
    expect(l.stand).toBe(antwort.stand);
    // un second geste sur l'état nouveau : rien ne passe (les étapes ne sont plus « avant »)
    expect(await uebernehmen("chefin", { vorschlag: l.liste, stand: l.stand })).toMatch(/^22023 /);
    // aucune ligne de niveau du moteur
    expect((await alles()).stufen).toBe(vorAlles.stufen);
  });
});

describe("⑤ Zurücksetzen", () => {
  it("quelque chose a changé depuis : PT409, rien n'écrit", async () => {
    const m = await modell("fahrzeug");
    const s = m.schritte.map((x) => (x.nr === 1 ? { ...x, frist_werktage: x.frist_werktage + 1 } : x));
    await q("update public.tagesbericht_ablaeufe set schritte = $1::jsonb where id = 'fahrzeug'", [J(s)]);
    const a = await alles();
    expect(await zurueck("chefin", 1)).toMatch(/^PT409 /);
    expect(await alles()).toEqual(a);
    await q("update public.tagesbericht_ablaeufe set schritte = $1::jsonb where id = 'fahrzeug'", [J(m.schritte)]);
  });
  it("l'état d'avant À L'OCTET (md5 du contenu : modèles, classes, Aufgaben, Zuordnungen, Abteilungen) ; < 1 s ; puis PT409", async () => {
    expect(await zurueck("chefin", 1, "x")).toMatch(/^22023 /);
    expect(await zurueck("chefin", 7)).toMatch(/^22023 /);
    const t = await zeit("chefin", "select public.netz_verteilung_zurueck(1, 'Zurück auf vorher') r");
    expect(t.r).toMatchObject({ version: 2, zurueck_auf: 1 });
    expect(t.ms).toBeLessThan(1000);
    expect(await inhalt()).toEqual(vor);
    const nach = await alleModelle();
    for (const [id, m] of Object.entries(modelleVor)) expect(nach[id].schritte, id).toEqual(m.schritte);
    expect(await zurueck("chefin", 1)).toMatch(/^PT409 /);
    const l = await lesen();
    expect(l.versionen.map((x) => [x.version, x.art, x.gilt])).toEqual([[2, "zurueck", false], [1, "uebernehmen", false]]);
    expect(l.eintraege).toEqual(gelesen.eintraege);   // chaque entrée revenue à son état lu avant le geste
    // et la liste se reprend (même geste, nouveau stand)
    const r = await uebernehmen("chefin", { vorschlag: l.liste, stand: l.stand });
    expect(r).toMatchObject({ version: 3, ablaeufe: 14, klassen: 19 });
    const z = await zurueck("chefin", 3);
    expect(z).toMatchObject({ version: 4, zurueck_auf: 3 });
    expect(await inhalt()).toEqual(vor);
  });
  it("lecture < 1 s", async () => {
    const t = await zeit("chefin", "select public.netz_verteilung_lesen() r");
    leseDauer = t.ms;
    expect(leseDauer).toBeLessThan(1000);
    console.log(`[T16] übernehmen ${Math.round(dauer)} ms · lesen ${Math.round(leseDauer)} ms`);
  });
});
