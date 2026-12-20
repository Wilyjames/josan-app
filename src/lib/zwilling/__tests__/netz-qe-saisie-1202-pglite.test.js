// ============================================================
//  NETZ · LA FICHE Q-E ÉCRITE PAR CODE (M9, 02.12) — 20261202000100_netz_qe_saisie, clé serveur netz:qe_saisie_1202.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Le Stamm : les 15 fonctions et les 48 modèles du
//  staging (fixtures/e1-ablaufvorlagen-staging.json), plus projekt_altlasten_steuer (6 Aufgaben) et ausschreibung_qm (5).
//   ⓪ base (inverse joué) : la fonction n'existe pas, les liens S98, S99, F22, F23, F24 sont sans cible / sans source ;
//   ① clé AUS (absente, « aus », « ja ») : 55000, état identique à l'octet ; anon : pas d'EXECUTE ; non-Leitung : 42501 ;
//   ② préconditions fausses (Aufgabe en trop, X au mauvais nombre de Schritte) : 22023, rien n'est écrit ;
//   ③ AN : 12 Aufgaben (positions dernière + 1), 5 Fristen (clé fristen AN seulement), E1…E5 sous leurs ids, X1…X3 en
//      DERNIÈRE place (nouvelle version) ; le reste du Stamm, les 45 autres modèles et app_state ne bougent pas ;
//   ④ rejeu = zéro changement ; ⑤ ablaufPruefen passe pour les 8 modèles ; ⑥ verdrahten : les 5 liens QE se résolvent ;
//   ⑦ aucun nom de personne ; ⑧ droits, forme, inverse (55000 clé AN ; retire les fonctions, ne touche aucune donnée).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ablaufPruefen } from "../../../modules/tagesbericht/ablauf.js";
import { verdrahten } from "../verdrahtungKern.js";
import { drahtKatalog } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261202000100_netz_qe_saisie.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261202000100_netz_qe_saisie_inverse.sql"), "utf8");
const FIX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"), "utf8"));

const PAS = "projekt_altlasten_steuer", AQM = "ausschreibung_qm";
const NEU = ["ausschreibung_angebot", "qm_jahresbewertung", "steuer_finanzamt", "altfall_klaerung", "projekt_wochenstatus"];
const X = { neue_baustelle: 6, jahresabschluss: 5, nichtkonformitaet: 4 };
const QE = ["S98", "S99", "F22", "F23", "F24"];
const ALT_PAS = ["Großprojekt leiten und nachverfolgen", "Koordination und Überwachung der Projektabwicklung",
  "Bestehende Probleme und alte offene Fälle bearbeiten", "Erarbeitung und Umsetzung von Lösungsmaßnahmen",
  "Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater", "Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer"];
const ALT_AQM = ["Ausschreibungen bearbeiten", "Kontakte zu Projektleitern pflegen", "Qualitätsstandards festlegen und überwachen",
  "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen", "Umsetzung von Qualitätsverbesserungsmaßnahmen"];
const NEU_PAS = ["Steuerbescheide prüfen und Einspruchsfristen überwachen", "Steuervorauszahlungen und Steuertermine überwachen",
  "Altfälle-Liste führen und nachverfolgen", "Projekt-Statusbericht an die Geschäftsführung", "SPEZIALE AUFGABEN", "SONSTIGES"];
const NEU_AQM = ["Vergabeportale und Ausschreibungen sichten", "Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten",
  "Angebotsunterlagen zusammenstellen und Abgabefristen überwachen", "Jährliche QM-Bewertung (Management-Review)", "SPEZIALE AUFGABEN", "SONSTIGES"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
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
async function anon(sql) {
  await db.exec("begin");
  try { await db.exec("set local role anon"); await q(sql); await db.exec("commit"); return "ok"; } catch (e) { await db.exec("rollback"); return e.code; }
}
/** Dans une transaction annulée : ce que voit fn, puis rien ne reste. */
async function probe(fn) {
  await db.exec("begin");
  try { return await fn(); } finally { await db.exec("rollback"); }
}
const erfassen = () => als("chefin", "select public.netz_qe_saisie_1202() r");
const schalter = (v) => q(`update public.app_config set value = ${v === null ? "value - 'netz:qe_saisie_1202'" : `value || jsonb_build_object('netz:qe_saisie_1202', '${v}')`} where key = 'read_from'`);
const fristenSchalter = (an) => q(`update public.app_config set value = value || jsonb_build_object('tagesbericht:fristen', '${an ? "an" : "aus"}') where key = 'read_from'`);
/** L'état complet de ce que la fiche peut toucher (et de app_state, où vivent les dossiers en cours). */
const STAND_SQL = `select
  (select jsonb_agg(to_jsonb(f) order by f.id) from public.tagesbericht_funktionen f) f,
  (select jsonb_agg(to_jsonb(t) order by t.funktion_id, t.position, t.id) from public.tagesbericht_themen t) t,
  (select jsonb_agg(to_jsonb(x) order by x.thema_id, x.id) from public.tagesbericht_fristen x) x,
  (select jsonb_agg(to_jsonb(a) order by a.id) from public.tagesbericht_ablaeufe a) a,
  (select jsonb_agg(jsonb_build_array(s.key, s.value) order by s.key) from public.app_state s) s`;
const stand = async () => JSON.stringify((await q(STAND_SQL))[0]);
const modelle = async () => q("select id, name, version, schritte, archiviert_am is not null archiviert from public.tagesbericht_ablaeufe order by id");
const modell = async (id) => (await q("select id, name, version, schritte, archiviert_am from public.tagesbericht_ablaeufe where id = $1", [id]))[0];
const themen = async (f) => q("select id, titel, position, gueltig_ab::text ab, gueltig_bis, archiviert_am from public.tagesbericht_themen where funktion_id = $1 order by position", [f]);
const funktionen = async () => (await q("select id, name, archiviert_am from public.tagesbericht_funktionen order by position, id")).map((f) => ({ id: f.id, name: f.name, archiviert: !!f.archiviert_am }));
const lage = async () => ({
  funktionen: await funktionen(),
  aufgaben: (await q("select id, funktion_id, titel, gueltig_ab::text gueltig_ab, gueltig_bis::text gueltig_bis, archiviert_am from public.tagesbericht_themen"))
    .map((a) => ({ id: a.id, funktion_id: a.funktion_id, titel: a.titel, gueltig_ab: a.gueltig_ab, gueltig_bis: a.gueltig_bis, archiviert: !!a.archiviert_am })),
  ablaeufe: (await modelle()).map((m) => ({ id: m.id, name: m.name, schritte: m.schritte, archiviert: m.archiviert })),
});
const qeBefunde = (l) => verdrahten({ ...l, draehte: drahtKatalog(true), register: KERN.register }).befunde
  .filter((b) => QE.includes(b.draht)).map((b) => `${b.draht}:${b.code}`).sort();

let BASIS, VOR_X;
beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an","tagesbericht:ablauf":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  for (const f of FIX.funktionen) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3)", [f.id, f.name, f.position]);
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values ($1, 'Projektmanagement, Altlasten & Steuern', 90),
    ($2, 'Ausschreibungen & Qualitätsmanagement', 91)`, [PAS, AQM]);
  for (const m of FIX.modelle) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3)", [m.id, m.name, JSON.stringify(m.schritte)]);
  for (const [f, liste] of [[PAS, ALT_PAS], [AQM, ALT_AQM]]) {
    for (const [i, t] of liste.entries()) await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values (gen_random_uuid(), $1, $2, $3, '2026-11-27')", [f, t, i]);
  }
  // une Aufgabe d'une autre fonction, avec sa Frist : ne doit pas bouger
  await q("insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ('55555555-5555-4555-8555-555555555555', 'steuer', 'Umsatzsteuer prüfen', 0, '2026-08-01')");
  await q(`insert into public.tagesbericht_fristen (thema_id, regel, gueltig_ab) values ('55555555-5555-4555-8555-555555555555', '{"art":"monatlich","tag":10}', '2026-11-01')`);
  // un dossier en cours (copie figée de neue_baustelle) dans app_state : ne doit pas bouger
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1::jsonb) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ ketten: [{ id: "k-qe-1", kette: "funktion_folge", kontext: { folge: { modell: { id: "neue_baustelle", version: 1 }, schritte: FIX.modelle.find((m) => m.id === "neue_baustelle").schritte } } }] })]);
  BASIS = await lage();
  VOR_X = Object.fromEntries(await Promise.all(Object.keys(X).map(async (id) => [id, await modell(id)])));
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · 20261202000100 — la fiche Q-E par code", () => {
  it("⓪ base (inverse joué) : la porte n'existe pas ; les liens QE ne se résolvent pas (rouge contre la base)", async () => {
    await db.exec(INV);
    expect(await erfassen()).toMatch(/^42883 /);
    expect(qeBefunde(BASIS)).toEqual(["F22:draht_quelle_unbekannt", "F23:draht_quelle_unbekannt", "F24:draht_quelle_unbekannt",
      "S98:draht_ziel_unbekannt", "S99:draht_ziel_unbekannt"]);
    await db.exec(MIG);
  });

  it("① clé AUS (absente, « aus », « ja ») : 55000 et état identique à l'octet ; anon sans EXECUTE ; non-Leitung 42501", async () => {
    const vorher = await stand();
    for (const v of [null, "aus", "ja", "AN"]) {
      await schalter(v);
      expect(await erfassen(), String(v)).toMatch(/^55000 .*netz:qe_saisie_1202/);
      expect(await als("lnb", "select public.netz_qe_saisie_1202() r"), String(v)).toMatch(/^55000 /);   // la clé AVANT le rôle
    }
    await schalter(null);
    expect(await anon("select public.netz_qe_saisie_1202()")).toBe("42501");
    await schalter("an");
    expect(await als("lnb", "select public.netz_qe_saisie_1202() r")).toMatch(/^42501 /);
    expect(await als("ma", "select public.netz_qe_saisie_1202() r")).toMatch(/^42501 /);
    await schalter(null);
    expect(await stand()).toBe(vorher);
  });

  it("② préconditions fausses : 22023, rien n'est écrit (Aufgabe en trop, X au mauvais nombre de Schritte, fonction archivée)", async () => {
    await schalter("an");
    const vorher = await stand();
    const fall = async (vor) => probe(async () => { await q(vor); return (await q("select public.netz_qe_saisie_1202()::text r").catch((e) => [{ r: `${e.code} ${e.message}` }]))[0].r; });
    await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    try {
      expect(await fall(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values (gen_random_uuid(), '${PAS}', 'Noch eine', 9, '2026-11-27')`))
        .toMatch(/^22023 .*projekt_altlasten_steuer“ hat 7 aktuelle Aufgaben statt 6/);
      expect(await fall(`update public.tagesbericht_ablaeufe set schritte = schritte - 5 where id = 'neue_baustelle'`))
        .toMatch(/^22023 .*neue_baustelle“ hat 5 Schritte statt 6/);
      expect(await fall(`update public.tagesbericht_ablaeufe set archiviert_am = now() where id = 'jahresabschluss'`))
        .toMatch(/^22023 .*jahresabschluss“ fehlt oder ist archiviert/);
      expect(await fall(`update public.tagesbericht_funktionen set archiviert_am = now() where id = '${AQM}'`))
        .toMatch(/^22023 .*ausschreibung_qm“ fehlt oder ist archiviert/);
    } finally { await q("select set_config('request.jwt.claims', '', false)"); }
    expect(await stand()).toBe(vorher);
    await schalter(null);
  });

  it("③ AN (Fristen AUS) : 12 Aufgaben, E1…E5, X1…X3 ; Fristen comptées « fristen_aus » et non posées", async () => {
    await schalter("an");
    const altThemen = JSON.stringify(await q("select * from public.tagesbericht_themen where not (funktion_id in ($1, $2) and gueltig_ab = '2026-12-01') order by id", [PAS, AQM]));
    const andere = JSON.stringify((await modelle()).filter((m) => !(m.id in X)));
    const ketten = JSON.stringify(await q("select value from public.app_state where key = 'state:ketten'"));
    const r = await erfassen();
    expect(r).toEqual({ aufgaben: { neu: 12, schon_da: 0 }, fristen: { neu: 0, schon_da: 0, fristen_aus: 5 },
      ablaeufe: { neu: 5, schon_da: 0 }, ergaenzt: { neu: 3, schon_da: 0 },
      offen: ["P1 Projektende (Aufgabe 10, QE2)", "P2 Abteilung", "P5 Frist Aufgabe 8", "Anker fest steuer_finanzamt#5"] });
    // §2 : l'ordre et les positions (dernière + 1), gültig ab 01.12.2026, aucune fin
    for (const [f, alt, neu] of [[PAS, ALT_PAS, NEU_PAS], [AQM, ALT_AQM, NEU_AQM]]) {
      const t = await themen(f);
      expect(t.map((x) => x.titel)).toEqual([...alt, ...neu]);
      expect(t.map((x) => x.position)).toEqual([...alt, ...neu].map((_, i) => i));
      expect(t.slice(alt.length).every((x) => x.ab === "2026-12-01" && x.gueltig_bis === null && x.archiviert_am === null)).toBe(true);
    }
    expect((await q("select count(*)::int n from public.tagesbericht_fristen"))[0].n).toBe(1);
    // §3 : E1…E5, version 1, sans ancre
    for (const id of NEU) {
      const m = await modell(id);
      expect(m, id).toMatchObject({ id, version: 1, archiviert_am: null });
      expect(m.schritte.every((s) => !("aufgabe_id" in s)), id).toBe(true);
    }
    expect((await modell("ausschreibung_angebot")).name).toBe("Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe");
    expect((await modell("qm_jahresbewertung")).name).toBe("QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen");
    expect((await modell("steuer_finanzamt")).name).toBe("Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung");
    expect((await modell("altfall_klaerung")).name).toBe("Altfall: Klärung eines offenen Altfalls");
    expect((await modell("projekt_wochenstatus")).name).toBe("Großprojekt: Wochenstand und Steuerung");
    const schritte = Object.fromEntries(await Promise.all(NEU.map(async (id) => [id, (await modell(id)).schritte])));
    expect(Object.values(schritte).map((s) => s.length)).toEqual([6, 4, 5, 3, 3]);
    expect(schritte.ausschreibung_angebot.map((s) => [s.funktion_id, s.frist_werktage])).toEqual([[AQM, 2], ["rechnungswesen", 3], ["sicherung", 3], ["rechnungswesen", 3], [AQM, 2], [AQM, 1]]);
    expect(schritte.qm_jahresbewertung.map((s) => [s.funktion_id, s.frist_werktage])).toEqual([[AQM, 10], ["qm", 5], [AQM, 5], ["qm", 3]]);
    expect(schritte.steuer_finanzamt.map((s) => [s.funktion_id, s.frist_werktage])).toEqual([[PAS, 1], ["buchhaltung", 3], [PAS, 5], [PAS, 3], ["buchhaltung", 2]]);
    expect(schritte.altfall_klaerung.map((s) => [s.funktion_id, s.frist_werktage])).toEqual([[PAS, 5], [PAS, 5], [PAS, 10]]);
    expect(schritte.projekt_wochenstatus.map((s) => [s.funktion_id, s.frist_werktage])).toEqual([[PAS, 2], ["rechnungswesen", 2], [PAS, 1]]);
    expect(schritte.steuer_finanzamt[1].titel).toBe("Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen");
    expect(schritte.steuer_finanzamt[2].titel).toBe("Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF");
    // §4 : X en DERNIÈRE place, nouvelle version, étapes d'avant à l'identique
    for (const [id, n] of Object.entries(X)) {
      const m = await modell(id);
      expect(m.version, id).toBe(VOR_X[id].version + 1);
      expect(m.name, id).toBe(VOR_X[id].name);
      expect(m.schritte.length, id).toBe(n + 1);
      expect(JSON.stringify(m.schritte.slice(0, n)), id).toBe(JSON.stringify(VOR_X[id].schritte));
    }
    expect((await modell("neue_baustelle")).schritte[6]).toEqual({ nr: 7, funktion_id: AQM, frist_werktage: 5,
      titel: "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart" });
    expect((await modell("jahresabschluss")).schritte[5]).toEqual({ nr: 6, funktion_id: PAS, frist_werktage: 10,
      titel: "Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen" });
    expect((await modell("nichtkonformitaet")).schritte[4]).toEqual({ nr: 5, funktion_id: AQM, frist_werktage: 2,
      titel: "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten" });
    // le reste : intact
    expect(JSON.stringify(await q("select * from public.tagesbericht_themen where not (funktion_id in ($1, $2) and gueltig_ab = '2026-12-01') order by id", [PAS, AQM]))).toBe(altThemen);
    expect(JSON.stringify((await modelle()).filter((m) => !(m.id in X) && !NEU.includes(m.id)))).toBe(andere);
    expect(JSON.stringify(await q("select value from public.app_state where key = 'state:ketten'"))).toBe(ketten);
    expect((await q("select count(*)::int n from public.tagesbericht_ablaeufe"))[0].n).toBe(FIX.modelle.length + 5);
    // écrit au nom de la Leitung, comme l'écran
    expect((await q("select distinct geaendert_von::text g from public.tagesbericht_ablaeufe where id = any($1)", [[...NEU, ...Object.keys(X)]])).map((x) => x.g)).toEqual([KONTEN.chefin.sub]);
  });

  it("④ Fristen AN : les 5 Fristen (et elles seules) ; puis rejeu = zéro changement, clé AN comme AUS→AN", async () => {
    await fristenSchalter(true);
    const r = await erfassen();
    expect(r).toMatchObject({ aufgaben: { neu: 0, schon_da: 12 }, fristen: { neu: 5, schon_da: 0, fristen_aus: 0 },
      ablaeufe: { neu: 0, schon_da: 5 }, ergaenzt: { neu: 0, schon_da: 3 } });
    const regeln = await q(`select t.funktion_id f, t.titel, x.regel from public.tagesbericht_fristen x join public.tagesbericht_themen t on t.id = x.thema_id
      where t.funktion_id in ($1, $2) and x.archiviert_am is null order by t.funktion_id, t.position`, [PAS, AQM]);
    expect(regeln).toEqual([
      { f: AQM, titel: "Vergabeportale und Ausschreibungen sichten", regel: { art: "woechentlich", wochentag: 1 } },
      { f: AQM, titel: "Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten", regel: { art: "quartalsweise", monat: 1, tag: 15 } },
      { f: AQM, titel: "Jährliche QM-Bewertung (Management-Review)", regel: { art: "jaehrlich", monat: 1, tag: 15 } },
      { f: PAS, titel: "Altfälle-Liste führen und nachverfolgen", regel: { art: "monatlich", tag: 15 } },
      { f: PAS, titel: "Projekt-Statusbericht an die Geschäftsführung", regel: { art: "woechentlich", wochentag: 5 } },
    ]);
    // P5 : l'Aufgabe 8 reste sans Frist
    expect(regeln.some((x) => x.titel === "Steuervorauszahlungen und Steuertermine überwachen")).toBe(false);
    const vorher = await stand();
    expect(await erfassen()).toMatchObject({ aufgaben: { neu: 0, schon_da: 12 }, fristen: { neu: 0, schon_da: 5 },
      ablaeufe: { neu: 0, schon_da: 5 }, ergaenzt: { neu: 0, schon_da: 3 } });
    expect(await stand()).toBe(vorher);
    // une Frist retirée par la Leitung n'est jamais reposée ; un Ablauf modifié par la Leitung n'est jamais réécrit
    // M9 (02.12) réserve (4) de M3 : une Aufgabe qui REÇOIT une Frist (Altfälle-Liste, monatlich 15) — hier : SONSTIGES, sans Frist, ne testait rien
    const ALTFAELLE = "(select id from public.tagesbericht_themen where titel = 'Altfälle-Liste führen und nachverfolgen' and funktion_id = $1)";
    expect((await q(`select count(*)::int n from public.tagesbericht_fristen where thema_id = ${ALTFAELLE} and archiviert_am is null`, [PAS]))[0].n).toBe(1);
    await q(`update public.tagesbericht_fristen set archiviert_am = now() where thema_id = ${ALTFAELLE}`, [PAS]);
    await q("update public.tagesbericht_ablaeufe set name = 'Altfall (geändert)', version = version + 1 where id = 'altfall_klaerung'");
    const danach = await stand();
    expect(await erfassen()).toMatchObject({ fristen: { neu: 0, schon_da: 5 }, ablaeufe: { neu: 0, schon_da: 5 } });
    expect((await q(`select count(*)::int n from public.tagesbericht_fristen where thema_id = ${ALTFAELLE} and archiviert_am is null`, [PAS]))[0].n).toBe(0);
    expect(await stand()).toBe(danach);
    await schalter("aus");
    expect(await erfassen()).toMatch(/^55000 /);
    expect(await stand()).toBe(danach);
  });

  it("⑤ ablaufPruefen passe pour les 8 modèles (5 neufs, 3 complétés), avec les fonctions du serveur", async () => {
    const fk = await funktionen();
    for (const id of [...NEU, ...Object.keys(X)]) expect(ablaufPruefen(await modell(id), { funktionen: fk }), id).toEqual({ ok: true });
  });

  it("⑥ verdrahten (drahtKatalog(true)) : S98, S99, F22, F23, F24 se résolvent — ni cible ni source inconnue", async () => {
    const l = await lage();
    const v = verdrahten({ ...l, draehte: drahtKatalog(true), register: KERN.register });
    expect(v.befunde.filter((b) => QE.includes(b.draht) && /draht_(ziel|quelle)_unbekannt/.test(b.code))).toEqual([]);
    expect(v.startet.filter((d) => QE.includes(d.id)).map((d) => d.id).sort()).toEqual([...QE].sort());
    // le catalogue d'hier (sans QE) : aucun constat neuf de lien
    const avant = verdrahten({ ...BASIS, draehte: drahtKatalog(false), register: KERN.register }).befunde.filter((b) => b.draht).map((b) => `${b.draht}:${b.code}`).sort();
    const apres = verdrahten({ ...l, draehte: drahtKatalog(false), register: KERN.register }).befunde.filter((b) => b.draht).map((b) => `${b.draht}:${b.code}`).sort();
    expect(apres).toEqual(avant);
  });

  it("⑦ aucun nom de personne, aucun uuid de personne : ni dans les lignes écrites, ni dans la migration ou l'inverse", async () => {
    const namen = (await q("select name from public.profiles where name is not null")).map((x) => x.name).filter(Boolean);
    expect(namen.length).toBeGreaterThan(0);
    const geschrieben = JSON.stringify(await q(`select titel from public.tagesbericht_themen where gueltig_ab = '2026-12-01'
      union all select name || ' ' || schritte::text from public.tagesbericht_ablaeufe where id = any($1)`, [[...NEU, ...Object.keys(X)]]));
    for (const n of namen) for (const teil of n.split(/\s+/)) expect(geschrieben.includes(teil), teil).toBe(false);
    const profile = (await q("select id::text i from public.profiles")).map((x) => x.i);
    for (const txt of [MIG, INV]) {
      for (const p of profile) expect(txt.includes(p)).toBe(false);
      expect(txt).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/);
    }
  });

  it("⑧ droits et forme ; l'inverse refuse (55000) clé AN, puis retire les fonctions sans toucher aux données ; migration rejouable", async () => {
    const r = (await q(`select has_function_privilege('authenticated', 'public.netz_qe_saisie_1202()', 'execute') a,
      has_function_privilege('anon', 'public.netz_qe_saisie_1202()', 'execute') n,
      has_function_privilege('service_role', 'public.netz_qe_saisie_1202()', 'execute') s,
      has_function_privilege('authenticated', 'public.netz_qe_saisie_an()', 'execute') ka,
      (select prosecdef from pg_proc where oid = 'public.netz_qe_saisie_1202()'::regprocedure) d,
      (select proconfig from pg_proc where oid = 'public.netz_qe_saisie_1202()'::regprocedure) c,
      (select proconfig from pg_proc where oid = 'public.netz_qe_saisie_an()'::regprocedure) kc`))[0];
    expect(r).toMatchObject({ a: true, n: false, s: true, ka: false, d: true, c: ['search_path=""'], kc: ['search_path=""'] });
    const code = MIG.replace(/^--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\btruncate\b|\bcreate\s+table\b|\balter\s+table\b|\bgrant\s+[a-z, ]+\s+on\s+table\b/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(code).toContain("coalesce((select value->>'netz:qe_saisie_1202' from public.app_config where key='read_from'),'') = 'an'");
    expect(INV.replace(/^--.*$/gm, "")).not.toMatch(/\bdelete\b|\btruncate\b|\bupdate\b|\binsert\b/i);
    const vorher = await stand();
    await schalter("an");
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await schalter("aus");
    await db.exec(INV);
    expect((await q("select to_regprocedure('public.netz_qe_saisie_1202()') a, to_regprocedure('public.netz_qe_saisie_an()') b"))[0]).toEqual({ a: null, b: null });
    expect(await stand()).toBe(vorher);
    await db.exec(MIG);
    await db.exec(MIG);
    expect(await stand()).toBe(vorher);
  });
});
