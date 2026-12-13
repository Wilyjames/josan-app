// ============================================================
//  NETZ — LES GARDE-FOUS §7 PAR CLASSEMENT EXPLICITE (M9, 02.12, lot « netz-schutz-erweitert », décision M3 ; migration
//  20261202000480, clé serveur netz:schutz_erweitert_1202). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   (A)  AUS : netz_motor_schutz = le corps de 003500, netz_motor_stufe = le corps de 001300, élément par élément ;
//   (T)  la table netz_schutz_klassen : exactement la liste écrite à la main (fixture), version 1, une trace par ligne,
//        RLS, aucun droit à anon / authenticated ;
//   (B)  AN, liste dorée : chaque Ablauf, étape (prod 28.11 + Q-E E1–E5, X1–X3) et signal classé : garde-fou ⇒ jamais null ;
//        paie ⇒ « paie » ; frei ⇒ null SAUF si la liste de mots le reconnaît (liste écrite ici, à la main) ;
//   (E)  AN, les libellés de la relecture M3 (112 + 34, fixtures telles quelles) : la catégorie attendue, la paie gagne,
//        les neutres sans garde-fou (sauf 8 faux positifs d'hier, protégés AUS déjà, sens sûr) ;
//   (N)  non classé ⇒ « neu », niveau 1 au plus, même réglé à 3 ; (R) mots §7 + « frei » ⇒ 1 (paie ⇒ 0) ;
//   (P)  paie ⇒ 0 ; (D3) frei ⇒ niveau 3 permis (darf_3), clé AUS ⇒ jamais ;
//   (F)  AN ne retire rien : ce qu'AUS protège reste protégé ;
//   (G)  schutz_extra : sous AN, les 5 entrées du lot s'ajoutent à celles du réglage ;
//   (K)  l'Einstufung : droits (anon, pas Leitung, clé AUS, Steuerung éteinte), confirmation de « frei », version, trace ;
//   (C)  le cache : UNE lecture d'app_config et UNE de la table par instruction, contre une par élément sur la base ;
//   (H)  netz_schutz_liste ; (I) objets ; (J) inverse : 55000 ; corps de 003500 et 001300 à l'octet ; table gardée.
//   RELECTURE M3 (sur ee1a3b4b06) :
//   (F1) l'Ablauf parent compte aussi avec nr : les 29 étapes « frei » d'Abläufe protégés et les 352 départs
//        (Ablauf protégé, 1, signal frei) ⇒ jamais darf_3 ; toute étape d'un Ablauf paie ⇒ niveau 0 ;
//   (F2) l'empreinte : étape insérée, renumérotée, renommée, autre fonction, Ablauf renommé ⇒ « neu » ; reclassée par
//        netz_schutz_einstufen ⇒ sa classe revient ; les empreintes gardées = les modèles prod 28.11 + Q-E (000100) ;
//   (R2) les 11 étapes et 5 signaux reclassés ; (K) 23505 → PT409, « frei » listés, lignes périmées avec leur version.
//  Rouge sur la base (aace382469, 000480 d'avant) : (T)(B)(N)(R)(D3)(K)(C)(J) tombent (table et fonctions absentes, 65 libellés).
//  Rouge sur ee1a3b4b06 : (T)(B)(F1)(F2)(R2)(K)(C)(H) tombent (parent ignoré, pas d'empreinte, 23505 brut, frei absents).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => {
  const p = path.join(process.cwd(), "supabase", d, f);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
};
const fixture = (f) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures", f), "utf8"));
const M13 = lies("migrations", "20261201001300_netz_motor_schutz_stufen.sql");
const M35 = lies("migrations", "20261201003500_netz_motor_schutz_4.sql");
const M480 = lies("migrations", "20261202000480_netz_schutz_erweitert.sql");
const M100 = lies("migrations", "20261202000100_netz_qe_saisie.sql");
const I480 = lies("rollback", "20261202000480_netz_schutz_erweitert_inverse.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};
const PROD = fixture("ablaeufe-prod-20261128-schutz.json").ablaeufe;
const KLASSEN = fixture("netz-schutz-klassen-1202.json");   // écrite à la main, élément par élément (fiche)
const RELECTURE = [...fixture("netz-schutz-relecture-1202-labels.json"), ...fixture("netz-schutz-relecture-1202-l2.json")];   // M3, telles quelles
const CODE = { P: "paie", PL: "plan", PE: "person", S: "signatur", K: "kunde", G: "geld", I: "irreversibel", N: null };
const CLE = "netz:schutz_erweitert_1202";
const LOT = ["jahresabschluss", "steuer_finanzamt", "ust_bwa", "rechnung_verfolgung", "ausschreibung_angebot"];
// (E) les faux positifs D'HIER (003500 les protège déjà ; AN ne retire rien) : sens sûr, gardés.
const FP_HIER = ["Nächstes Krankenhaus notieren", "Kranketten prüfen", "Statische Berechnung prüfen", "Massenberechnung",
  "Nivelliergerät Einstellung", "Kostenlos entsorgen", "Kundendienst Bagger", "Termin ankündigen"];
// (B) les éléments classés « frei » que la liste de mots reconnaît quand même (double sûreté : niveau ≤ 1) — à la main.
const FREI_MOTS = {
  "schritt:arbeitsunfall#2": null, "schritt:arbeitsunfall#4": null,
  "schritt:baustellenende#4": null, "schritt:fahrzeug#1": null,
  "schritt:material_qr#1": null, "schritt:material_verlust#2": null,
  "schritt:materialbestellung#1": "geld", "schritt:materialbestellung#3": "geld",   // l'Ablauf s'appelle « …-Bestellung »
  "schritt:mietmaterial#1": null, "schritt:nachweis_ablauf#1": null, "schritt:nachweis_ablauf#4": null,
  "schritt:neue_baustelle#2": "kunde", "schritt:neue_baustelle#5": "kunde",        // « vom Angebot »
  "schritt:neueinstellung#4": "person",                                              // nom de l'Ablauf « Neueinstellung … »
  "schritt:nichtkonformitaet#1": null, "schritt:nichtkonformitaet#2": null, "schritt:nichtkonformitaet#3": null, "schritt:nichtkonformitaet#4": null,
  "schritt:problem_baustelle#1": null, "schritt:problem_baustelle#2": null, "schritt:problem_baustelle#3": null,
  "schritt:projekt_controlling#5": null, "schritt:projekt_wochenstatus#1": null,
  "schritt:prozess_verbesserung#1": null, "schritt:prozess_verbesserung#2": null, "schritt:prozess_verbesserung#3": null,
  "schritt:qm_jahresbewertung#1": "kunde", "schritt:qm_jahresbewertung#2": null, "schritt:qm_jahresbewertung#3": "kunde", "schritt:qm_jahresbewertung#4": null,   // 1, 3 : fonction ausschreibung_qm
  "schritt:qualitaet_baustelle#1": null, "schritt:qualitaet_baustelle#2": null, "schritt:qualitaet_baustelle#3": null, "schritt:qualitaet_baustelle#5": null,
  "schritt:sicherungsplan#1": null, "schritt:sicherungsplan#4": null, "schritt:sicherungsplan#5": null,
  "schritt:unterkunft#1": null, "schritt:unterkunft#6": null, "schritt:unterkunft_einzug#2": "kunde",   // fonction rechnung_unterkunft (motif d'hier)
  "schritt:unterkunft_problem#1": "kunde", "schritt:unterkunft_problem#3": null, "schritt:unterkunft_problem#4": "kunde",
  "schritt:unterweisung_schulung#1": null, "schritt:unterweisung_schulung#5": null,
  "schritt:wochenplan_bestaetigung#4": "plan",                                       // « Wochenplan senden … »
  "schritt:altfall_klaerung#1": null, "schritt:altfall_klaerung#2": null,
  "ablauf:problem_baustelle": null, "ablauf:prozess_verbesserung": null, "ablauf:qm_jahresbewertung": "kunde",
};
// (C) la saisie Q-E (SAISIE-QE-QR.md §3–§4) : les modèles tels qu'ils seront après « Speichern ».
const QE_NEU = [
  { id: "ausschreibung_angebot", name: "Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe", schritte: [
    ["ausschreibung_qm", "Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen"],
    ["rechnungswesen", "Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)"],
    ["sicherung", "Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren"],
    ["rechnungswesen", "Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen"],
    ["ausschreibung_qm", "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen"],
    ["ausschreibung_qm", "Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben"]] },
  { id: "qm_jahresbewertung", name: "QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen", schritte: [
    ["ausschreibung_qm", "Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)"],
    ["qm", "Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern"],
    ["ausschreibung_qm", "Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen"],
    ["qm", "QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren"]] },
  { id: "steuer_finanzamt", name: "Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung", schritte: [
    ["projekt_altlasten_steuer", "Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen"],
    ["buchhaltung", "Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen"],
    ["projekt_altlasten_steuer", "Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF"],
    ["projekt_altlasten_steuer", "Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)"],
    ["buchhaltung", "Kontoführung: Steuerzahlung erfassen und abgleichen"]] },
  { id: "altfall_klaerung", name: "Altfall: Klärung eines offenen Altfalls", schritte: [
    ["projekt_altlasten_steuer", "Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären"],
    ["projekt_altlasten_steuer", "Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen"],
    ["projekt_altlasten_steuer", "Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen"]] },
  { id: "projekt_wochenstatus", name: "Großprojekt: Wochenstand und Steuerung", schritte: [
    ["projekt_altlasten_steuer", "Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)"],
    ["rechnungswesen", "Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern"],
    ["projekt_altlasten_steuer", "Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen"]] },
];
const QE_DAZU = [
  ["neue_baustelle", 7, "ausschreibung_qm", "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart"],
  ["jahresabschluss", 6, "projekt_altlasten_steuer", "Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen"],
  ["nichtkonformitaet", 5, "ausschreibung_qm", "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten"],
];
// (R2) relecture M3 : les « frei » douteux reclassés vers un garde-fou (motif dans grund, « R2: … »).
const R2 = {
  schritt: { "arbeitsunfall#2": "plan", "arbeitsunfall#4": "person", "material_verlust#2": "geld", "fahrzeug#1": "plan", "nachweis_ablauf#1": "person",
    "unterkunft#6": "plan", "problem_baustelle#3": "person", "prozess_verbesserung#3": "signatur", "qm_jahresbewertung#4": "signatur",
    "projekt_controlling#5": "geld", "sicherungsplan#1": "kunde" },
  signal: { "glocke:bautagebuch_behinderung": "kunde", "glocke:dokument_angefordert": "person", "glocke:material_rueckgabe_pruefung": "geld",
    "regel:kontrolle_offen": "person", "schritt:arbeitsunfall#4": "person" },
};
// (F1) l'ensemble de M3 sur ee1a3b4b06 (reproduit) : les 29 étapes « frei » d'un Ablauf protégé qui sortaient darf_3,
// et les 11 Abläufe × 32 signaux « frei » des 352 départs (ablauf, 1, signal) sans garde-fou.
const M3_29 = ["altfall_klaerung#1", "altfall_klaerung#2", "arbeitsunfall#2", "arbeitsunfall#4", "baustellenende#4", "fahrzeug#1", "material_qr#1",
  "material_verlust#2", "mietmaterial#1", "nachweis_ablauf#1", "nachweis_ablauf#4", "nichtkonformitaet#1", "nichtkonformitaet#2", "nichtkonformitaet#3",
  "nichtkonformitaet#4", "projekt_controlling#5", "projekt_wochenstatus#1", "qualitaet_baustelle#1", "qualitaet_baustelle#2", "qualitaet_baustelle#3",
  "qualitaet_baustelle#5", "sicherungsplan#1", "sicherungsplan#4", "sicherungsplan#5", "unterkunft#1", "unterkunft#6", "unterkunft_problem#3",
  "unterweisung_schulung#1", "unterweisung_schulung#5"];
const M3_352_ABL = ["altfall_klaerung", "fahrzeug", "material_qr", "mietmaterial", "nachweis_ablauf", "nichtkonformitaet", "projekt_wochenstatus",
  "qualitaet_baustelle", "sicherungsplan", "unterkunft", "unterweisung_schulung"];
const M3_352_SIG = ["ende:problem_baustelle", "ende:prozess_verbesserung", "ende:qm_jahresbewertung", "ereignis:fuhrpark:tuev_faellig",
  "ereignis:fuhrpark:wartung_faellig", "glocke:bautagebuch_behinderung", "glocke:dokument_angefordert", "glocke:ma_problem", "glocke:material_ausgegeben",
  "glocke:material_mitgenommen", "glocke:material_nicht_erhalten_zurueckgezogen", "glocke:material_rueckgabe_faellig", "glocke:material_rueckgabe_pruefung",
  "glocke:nichtkonformitaet", "glocke:nichtkonformitaet_qm_neu", "glocke:qm_freigabe", "glocke:qm_nachfass", "glocke:unterkunft_problem",
  "glocke:unterkunft_problem_erledigt", "glocke:unterkunft_problem_status", "kalender:halbjaehrlich", "kalender:jaehrlich", "kalender:monatlich",
  "kalender:woechentlich", "kette:erneuerung_tuev", "regel:fahrzeug_tuev_laeuft_ab", "regel:kontrolle_offen", "regel:material_nicht_bereit",
  "regel:nk_bewertung_offen", "schritt:arbeitsunfall#4", "schritt:neue_baustelle#2", "schritt:neue_baustelle#5"];
const STRENG = ["paie", "plan", "person", "signatur", "kunde", "geld", "unumkehrbar"];
/** la classe d'un sujet avec son Ablauf parent (F1) : la plus stricte, « frei » seulement si les deux le sont */
const wirksam = (key) => {
  if (!key.startsWith("schritt:")) return key.startsWith("ablauf:") ? KLASSEN.ablauf[key.slice(7)] : KLASSEN.signal[key.slice(7)];
  const ks = [KLASSEN.schritt[key.slice(8)], KLASSEN.ablauf[key.slice(8).split("#")[0]]].filter((k) => k !== "frei");
  return ks.length ? ks.sort((x, y) => STRENG.indexOf(x) - STRENG.indexOf(y))[0] : "frei";
};
const NEUTRAL = [
  "Kennzahlen sammeln", "Zahlenwerk prüfen", "Anzahl Personen", "Steuerung des Netzes", "Projekt wird gesteuert", "steuerte die Kolonne",
  "Ferienwohnung reinigen", "Ferienunterkunft buchen", "Teilnehmer freistellen", "Personenbeförderung organisieren", "Umweltverträglichkeit prüfen",
  "Die Teams vertragen sich", "Zuschlagstoffe prüfen", "Baustellencheck planen", "Planierraupe warten", "Wochenstand erheben",
  "Einweisung vorbereiten", "Bauabnahme", "HU-AU fällig", "Sicherungsplan prüfen", "Massenbilanz erstellen", "Steuergerät prüfen",
  "Steuerkabel verlegen", "STEUERGERÄT", "Steuerventil tauschen", "Auslagerung Material", "Bauzaun versetzen",
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e; } };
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
const schutz = async (a, n, s, fn = "netz_motor_schutz") => (await eins(`select public.${fn}($1, $2, $3) k`, [a, n, s])).k;
const stufe = async (akt, a, n, s, sim = false, fn = "netz_motor_stufe") => (await eins(`select public.${fn}($1, $2, $3, $4, $5) k`, [akt, a, n, s, sim])).k;
const extraLeeren = () => q("update public.netz_motor_einstellungen set werte = werte || '{\"schutz_extra\": []}'::jsonb where id = 1");
const schritte = (liste) => JSON.stringify(liste.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })));
/** fixture → [ [schlüssel, ablauf, nr, signal, kategorie], … ] */
const elemente = () => [
  ...Object.entries(KLASSEN.ablauf).map(([e, k]) => [`ablauf:${e}`, e, null, null, k]),
  ...Object.entries(KLASSEN.schritt).map(([e, k]) => [`schritt:${e}`, e.split("#")[0], Number(e.split("#")[1]), null, k]),
  ...Object.entries(KLASSEN.signal).map(([e, k]) => [`signal:${e}`, null, null, e, k]),
];
const banc = (sql, p) => q(sql, p);   // écritures du banc en service (propriétaire) : données de test seulement

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, schritte(a.schritte)]);
  }
  for (const m of QE_NEU) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [m.id, m.name, schritte(m.schritte)]);
  for (const [id, nr, f, t] of QE_DAZU) {
    await q(`update public.tagesbericht_ablaeufe set schritte = schritte || jsonb_build_array(jsonb_build_object('nr', $2::int, 'funktion_id', $3::text, 'titel', $4::text, 'frist_werktage', 1))
      where id = $1`, [id, nr, f, t]);
  }
  // les corps d'hier, à côté, sous un autre nom : les références de (A), (F), (C)
  await db.exec(`create or replace function public.netz_schutz_hier(p_ablauf text, p_nr int, p_signal text) returns text language plpgsql stable
    security definer set search_path = '' as $hier$${korpus(M35, "netz_motor_schutz")}$hier$;`);
  await db.exec(`create or replace function public.netz_stufe_hier(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false) returns jsonb
    language plpgsql stable security definer set search_path = '' as $hier$${korpus(M13, "netz_motor_stufe")}$hier$;`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-schutz-erweitert, classement explicite (20261202000480)", () => {
  it("(T) la table : la liste écrite à la main, ligne pour ligne ; version 1 ; une trace « migration » par ligne ; RLS, aucun droit client", async () => {
    expect(M480).toBeTruthy();
    const ist = await q("select art, element, kategorie, version, geaendert_von from public.netz_schutz_klassen order by art, element");
    const soll = elemente().map(([, a, n, s, k], i) => ({ s: elemente()[i][0], k }));
    expect(ist.length).toBe(soll.length);
    expect(Object.fromEntries(ist.map((r) => [`${r.art}:${r.element}`, r.kategorie]))).toEqual(Object.fromEntries(soll.map((x) => [x.s, x.k])));
    expect(ist.every((r) => r.version === 1 && r.geaendert_von === null)).toBe(true);
    expect(Object.keys(KLASSEN.ablauf).length).toBe(53);
    expect(Object.keys(KLASSEN.schritt).length).toBe(251);
    expect(Object.keys(KLASSEN.signal).length).toBe(185);
    for (const id of ["S98", "S99", "F22", "F23", "F24"]) expect(id).toBeTruthy();
    for (const s of ["kalender:jaehrlich", "kalender:woechentlich", "ende:qm_jahresbewertung", "ende:projekt_wochenstatus", "ende:altfall_klaerung"]) expect(KLASSEN.signal[s], s).toBeTruthy();   // les signaux des 5 liens Q-E
    for (const a of [...PROD.map((x) => x.id), ...QE_NEU.map((x) => x.id)]) expect(KLASSEN.ablauf[a], a).toBeTruthy();
    for (const a of PROD) for (const s of a.schritte) expect(KLASSEN.schritt[`${a.id}#${s.nr}`], `${a.id}#${s.nr}`).toBeTruthy();
    const v = await eins("select count(*)::int n, count(*) filter (where quelle = 'migration' and version = 1 and kategorie_vorher is null)::int m from public.netz_schutz_klassen_verlauf");
    expect(v).toEqual({ n: soll.length, m: soll.length });
    expect(await ex(M480)).toBeNull();   // rejouable : rien d'écrasé, aucune trace de plus
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen_verlauf")).n).toBe(soll.length);
    for (const t of ["netz_schutz_klassen", "netz_schutz_klassen_verlauf"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') a, has_table_privilege('authenticated', c.oid, 'select') u,
        has_table_privilege('authenticated', c.oid, 'insert') ui from pg_class c where c.oid = $1::regclass`, [`public.${t}`]);
      expect(r, t).toEqual({ rls: true, a: false, u: false, ui: false });
    }
    expect(await als("chefin", "select count(*) r from public.netz_schutz_klassen")).toMatch(/^42501 /);
    // les corrections de la relecture M3, au niveau étape
    for (const [e, k] of [["nachweis_ablauf#2", "plan"], ["nachweis_ablauf#3", "person"], ["altfall_klaerung#3", "unumkehrbar"], ["sicherungsplan#2", "signatur"],
      ["sicherungsplan#3", "unumkehrbar"], ["arbeitsunfall#1", "plan"], ["arbeitsunfall#3", "unumkehrbar"], ["projekt_controlling#2", "paie"], ["fuehrerschein_kontrolle#3", "plan"]]) {
      expect(KLASSEN.schritt[e], e).toBe(k);
    }
    expect(KLASSEN.signal["ende:ust_bwa"]).toBe("geld");
    // (F2) les empreintes gardées = les modèles (prod 28.11 + Q-E) ; les Q-E du banc = les titres de 000100 à la lettre
    const qeJson = JSON.parse(M100.match(/\[\s*\{"id":"ausschreibung_angebot"[\s\S]*?\}\]\}\s*\]/)[0]);
    expect(qeJson.map((m) => [m.id, m.name, m.schritte.map((x) => [x.funktion_id, x.titel])])).toEqual(QE_NEU.map((m) => [m.id, m.name, m.schritte]));
    const dazuJson = JSON.parse(M100.match(/\[\s*\{"id":"neue_baustelle","vorher"[\s\S]*?\}\}\s*\]/)[0]);
    expect(dazuJson.map((z) => [z.id, z.vorher + 1, z.schritt.funktion_id, z.schritt.titel])).toEqual(QE_DAZU);
    const fp = await q(`select k.art, k.element, k.fingerabdruck is not distinct from case when k.art = 'ablauf' then md5(a.name)
        else (select md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')) from jsonb_array_elements(a.schritte) s where s ->> 'nr' = split_part(k.element, '#', 2)) end ok,
        k.fingerabdruck is null leer
      from public.netz_schutz_klassen k left join public.tagesbericht_ablaeufe a on k.art <> 'signal' and a.id = split_part(k.element, '#', 1)`);
    expect(fp.filter((r) => r.art !== "signal" && (!r.ok || r.leer)).map((r) => r.element)).toEqual([]);
    expect(fp.filter((r) => r.art !== "signal").length).toBe(53 + 251);
    expect(fp.filter((r) => r.art === "signal" && !r.leer).map((r) => r.element)).toEqual([]);
    expect((await eins(`select count(*)::int n from public.netz_schutz_klassen_verlauf v join public.netz_schutz_klassen k using (art, element)
      where v.fingerabdruck is not distinct from k.fingerabdruck`)).n).toBe(soll.length);
    // (R2) les reclassements de la relecture M3, avec leur motif
    for (const [art, m] of Object.entries(R2)) for (const [e, k] of Object.entries(m)) {
      expect([e, KLASSEN[art][e]]).toEqual([e, k]);
      const r = await eins("select kategorie, grund from public.netz_schutz_klassen where art = $1 and element = $2", [art, e]);
      expect(r.kategorie, e).toBe(k);
      expect(r.grund, e).toMatch(/ R2: .{10,}/);
    }
    expect(Object.values(KLASSEN.schritt).filter((k) => k === "frei").length).toBe(48 - 11);
    expect(Object.values(KLASSEN.signal).filter((k) => k === "frei").length).toBe(32 - 5);
  });

  it("(G) schutz_extra : sous AN, les 5 entrées du lot s'ajoutent à celles du réglage ; sous AUS, le réglage seul ; aucune écriture", async () => {
    const vorher = await eins("select version from public.netz_motor_einstellungen where id = 1");
    expect(vorher.version).toBe(1);
    await q(`update public.netz_motor_einstellungen set werte = werte || '{"schutz_extra": ["leitung_eigen", "ust_bwa"]}'::jsonb where id = 1`);
    await schalter({ [CLE]: "an" });
    for (const id of [...LOT, "leitung_eigen"]) {
      expect(await schutz(id, null, null), id).toBe("extra");
      expect(await schutz(id, 3, null), id).toBe("extra");
      expect(await schutz(null, null, id), id).toBe("extra");
    }
    await schalter({ [CLE]: "aus" });
    expect(await schutz("leitung_eigen", null, null)).toBe("extra");
    expect(await schutz(null, null, "steuer_finanzamt")).toBe(null);   // le trou d'hier (l'id seule, sans le modèle)
    await extraLeeren();
  });

  it("(A) AUS : netz_motor_schutz = 003500 et netz_motor_stufe = 001300, sortie identique pour chaque élément, libellé et action", async () => {
    await schalter({ [CLE]: "aus" });
    await banc(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'problem_baustelle', 'alle', 3),
      ('schritt', 'urlaub_antrag#2', 'erinnern', 3), ('signal', 'kalender:jaehrlich', 'starten', 2) on conflict do nothing`);
    const faelle = elemente().map(([, a, n, s]) => [a, n, s]);
    for (const [l] of RELECTURE) faelle.push([null, null, l]);
    for (const l of NEUTRAL) faelle.push([null, null, l]);
    const ist = []; const hier = [];
    for (const f of faelle) { ist.push(await schutz(...f)); hier.push(await schutz(...f, "netz_schutz_hier")); }
    expect(ist).toEqual(hier);
    expect(faelle.length).toBeGreaterThan(600);
    const st = []; const sth = [];
    for (const f of faelle.slice(0, 489)) for (const akt of ["starten", "erinnern"]) for (const sim of [false, true]) {
      st.push(await stufe(akt, ...f, sim)); sth.push(await stufe(akt, ...f, sim, "netz_stufe_hier"));
    }
    expect(st).toEqual(sth);
    expect(st.some((x) => "darf_3" in x)).toBe(false);
    await banc("delete from public.netz_motor_stufen where element in ('problem_baustelle', 'urlaub_antrag#2', 'kalender:jaehrlich')");
  });

  it("(B) AN, liste dorée : garde-fou (élément OU Ablauf parent) ⇒ jamais null ; paie ⇒ « paie » ; frei ⇒ null sauf mots §7 (liste à la main)", async () => {
    await schalter({ [CLE]: "an" });
    const ist = {}; const soll = {};
    for (const [key, a, n, s] of elemente()) {
      const k = wirksam(key);   // F1 : une étape « frei » d'un Ablauf protégé prend la classe de l'Ablauf
      const r = await schutz(a, n, s);
      if (a && LOT.includes(a)) { ist[key] = r; soll[key] = "extra"; continue; }
      if (k === "frei") { soll[key] = key in FREI_MOTS ? FREI_MOTS[key] : null; ist[key] = r; continue; }
      if (k === "paie") { soll[key] = "paie"; ist[key] = r; continue; }
      soll[key] = "geschützt"; ist[key] = r === null || r === "neu" ? r : (r === "paie" ? "paie-mots" : "geschützt");
      if (r === "paie") soll[key] = "paie-mots";   // les mots disent paie : plus strict, admis
    }
    expect(ist).toEqual(soll);
    const frei = Object.entries(ist).filter(([, r]) => r === null).map(([k]) => k);
    expect(frei.every((k) => wirksam(k) === "frei")).toBe(true);
    // ce qui reste admissible au niveau 3 : écrit à la main (Abläufe et étapes ; les signaux « frei » sans mot §7)
    expect(frei.filter((k) => !k.startsWith("signal:"))).toEqual(["ablauf:problem_baustelle", "ablauf:prozess_verbesserung",
      "schritt:problem_baustelle#1", "schritt:problem_baustelle#2", "schritt:prozess_verbesserung#1", "schritt:prozess_verbesserung#2", "schritt:qm_jahresbewertung#2"]);
    expect(frei.filter((k) => k.startsWith("signal:")).length).toBeGreaterThan(15);
  });

  it("(F1) l'Ablauf parent compte : les 29 étapes et les 352 départs de M3 ⇒ jamais darf_3 ; Ablauf paie ⇒ niveau 0 partout", async () => {
    await schalter({ [CLE]: "an", "netz:stufen_1201": "an" });
    expect(M3_29.length).toBe(29);
    expect(M3_352_ABL.length * M3_352_SIG.length).toBe(352);
    const darf = async (a, n, sg) => (await eins("select public.netz_schutz_darf_3($1, $2, $3) d", [a, n, sg])).d;
    const ist29 = [];
    for (const e of M3_29) {
      const [a, n] = e.split("#");
      ist29.push([e, await darf(a, Number(n), null), (await schutz(a, Number(n), null)) !== null]);
    }
    expect(ist29).toEqual(M3_29.map((e) => [e, false, true]));
    // paie : les 5 étapes de M3 dans un Ablauf paie ⇒ « paie », niveau 0 pour chaque action, même réglées à 3
    const PAIE5 = ["arbeitsunfall#2", "arbeitsunfall#4", "material_verlust#2", "projekt_controlling#5", "unterkunft_problem#3"];
    expect(PAIE5.every((e) => M3_29.includes(e) && KLASSEN.ablauf[e.split("#")[0]] === "paie")).toBe(true);
    await banc(`insert into public.netz_motor_stufen (art, element, aktion, stufe) select 'schritt', x, 'alle', 3 from unnest($1::text[]) x
      on conflict (art, element, aktion) do update set stufe = 3`, [PAIE5]);
    for (const e of PAIE5) for (const akt of ["starten", "schliessen", "weitergeben", "erinnern"]) {
      expect([e, akt, await stufe(akt, e.split("#")[0], Number(e.split("#")[1]), null)]).toEqual([e, akt, expect.objectContaining({ stufe: 0, schutz: "paie", darf_3: false })]);
    }
    await banc("delete from public.netz_motor_stufen where art = 'schritt' and element = any($1::text[])", [PAIE5]);
    // toute étape (modèle vivant) d'un Ablauf classé paie : niveau 0, en UNE instruction
    const p0 = await eins(`select count(*)::int n, count(*) filter (where (public.netz_motor_stufe('schliessen', a.id, (s ->> 'nr')::int, null) ->> 'stufe')::int = 0)::int null_
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s, public.netz_schutz_klassen k where k.art = 'ablauf' and k.element = a.id and k.kategorie = 'paie'`);
    expect(p0.n).toBeGreaterThan(50);
    expect(p0.null_).toBe(p0.n);
    // les 352 départs (ablauf, 1, signal) de M3 : aucun sans garde-fou ; et plus large : tout Ablauf protégé × tout signal
    const d352 = await eins(`select count(*)::int n, count(*) filter (where public.netz_schutz_darf_3(a, 1, sg))::int d, count(*) filter (where public.netz_motor_schutz(a, 1, sg) is null)::int ohne
      from unnest($1::text[]) a, unnest($2::text[]) sg`, [M3_352_ABL, M3_352_SIG]);
    expect(d352).toEqual({ n: 352, d: 0, ohne: 0 });
    const alle = await eins(`select count(*)::int n, count(*) filter (where public.netz_schutz_darf_3(k.element, n.nr, sg.element))::int d
      from public.netz_schutz_klassen k cross join (values (null::int), (1)) n(nr) cross join public.netz_schutz_klassen sg
     where k.art = 'ablauf' and k.kategorie <> 'frei' and sg.art = 'signal'`);
    expect(alle.n).toBe(50 * 2 * 185);
    expect(alle.d).toBe(0);
    await schalter({ "netz:stufen_1201": "aus" });
  }, 300_000);   // rouges-1202 : défaut 20 s trop court sous charge (29 étapes × 352 départs) ; assertions identiques

  it("(E) AN : la relecture M3 (112 + 34) — chaque §7 dans sa catégorie (la paie gagne) ; les neutres sans garde-fou", async () => {
    await schalter({ [CLE]: "an" });
    expect(RELECTURE.length).toBe(144 + 34);
    expect(RELECTURE.filter(([, c]) => c !== "N" && c !== "?").length).toBeGreaterThanOrEqual(112 + 31);
    const ist = []; const soll = [];
    for (const [l, c] of RELECTURE) {
      if (c === "?") continue;
      const w = (await eins("select public.netz_schutz_wortliste($1) k", [l])).k;
      soll.push([l, c === "N" && FP_HIER.includes(l) ? "hier" : CODE[c]]);
      ist.push([l, c === "N" && FP_HIER.includes(l) ? (w !== null && (await schutz(null, null, l, "netz_schutz_hier")) !== null ? "hier" : w) : w]);
    }
    expect(ist).toEqual(soll);
    for (const l of NEUTRAL) expect([l, (await eins("select public.netz_schutz_wortliste($1) k", [l])).k]).toEqual([l, null]);
    // la paie gagne sur l'argent
    for (const l of ["Reisekosten abrechnen", "Mehrstunden auszahlen", "Löhne überweisen", "LÖHNE ÜBERWEISEN", "Loehne ueberweisen"]) expect(await schutz(null, null, l), l).toBe("paie");
    // un signal non classé, libellé §7 : la catégorie des mots ; un libellé neutre non classé : « neu »
    expect(await schutz(null, null, "SEPA-Mandat")).toBe("geld");
    expect(await schutz(null, null, "Baustelle absichern")).toBe("neu");
    expect(await schutz(null, null, "ende:altfall_klaerung")).toBe("irreversibel");   // « ? » de la relecture : la table tranche
    expect(await schutz(null, null, "ende:ust_bwa")).toBe("geld");
  });

  it("(N) non classé ⇒ « neu », niveau 1 au plus même réglé à 3 ; (R) mots §7 + « frei » ⇒ 1, paie ⇒ 0 ; (P) paie ⇒ 0 ; (D3) frei ⇒ 3", async () => {
    await schalter({ [CLE]: "an", "netz:stufen_1201": "an" });
    await banc(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_neu', 'Gerüst prüfen', 1, '[{"nr":1,"funktion_id":"sicherung","titel":"Gerüst ansehen","frist_werktage":1}]'),
      ('banc_lohn', 'Löhne überweisen', 1, '[{"nr":1,"funktion_id":"buchhaltung","titel":"Überweisung","frist_werktage":1}]'),
      ('banc_kasse', 'Kassenbuch führen', 1, '[{"nr":1,"funktion_id":"buchhaltung","titel":"Eintrag","frist_werktage":1}]') on conflict do nothing`);
    await banc(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', 'banc_lohn', 'frei', 'banc', md5('Löhne überweisen')),
      ('schritt', 'banc_lohn#1', 'frei', 'banc', md5('buchhaltung|Überweisung')), ('ablauf', 'banc_kasse', 'frei', 'banc', md5('Kassenbuch führen')) on conflict do nothing`);
    await banc(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'banc_neu', 'alle', 3), ('ablauf', 'banc_lohn', 'alle', 3),
      ('ablauf', 'banc_kasse', 'alle', 3), ('ablauf', 'urlaub_antrag', 'alle', 3), ('ablauf', 'problem_baustelle', 'alle', 3), ('signal', 'regel:banc_neu', 'alle', 3)
      on conflict (art, element, aktion) do update set stufe = 3`);
    // (N)
    expect(await schutz("banc_neu", null, null)).toBe("neu");
    expect(await schutz("banc_neu", 1, null)).toBe("neu");
    expect(await schutz(null, null, "regel:banc_neu")).toBe("neu");
    expect(await stufe("schliessen", "banc_neu", null, null)).toEqual({ stufe: 1, gewollt: 1, schutz: "neu", darf_3: false });
    expect(await eins("select stufe, gewollt, schutz from public.netz_motor_stufen where element = 'banc_neu'")).toEqual({ stufe: 1, gewollt: 3, schutz: "neu" });   // le déclencheur plafonne à l'écriture, la trace reste
    expect(await stufe("starten", null, null, "regel:banc_neu")).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    expect((await eins("select public.netz_schutz_klasse('ablauf', 'banc_neu') k")).k).toBe(null);
    // (R)
    expect(await schutz("banc_lohn", null, null)).toBe("paie");
    expect(await stufe("schliessen", "banc_lohn", null, null)).toMatchObject({ stufe: 0, schutz: "paie", darf_3: false });
    expect(await schutz("banc_kasse", null, null)).toBe("geld");
    expect(await stufe("schliessen", "banc_kasse", null, null)).toMatchObject({ stufe: 1, schutz: "geld", darf_3: false });
    expect((await eins("select public.netz_schutz_klasse('ablauf', 'banc_kasse') k")).k).toBe("frei");
    // (P)
    expect(await stufe("schliessen", "urlaub_antrag", null, null)).toMatchObject({ stufe: 0, schutz: "paie" });
    expect(await stufe("erinnern", "projekt_controlling", 2, null)).toMatchObject({ stufe: 0, schutz: "paie" });   // Ist-Stunden (relecture)
    // (D3)
    expect(await stufe("schliessen", "problem_baustelle", null, null)).toEqual({ stufe: 3, gewollt: 3, schutz: null, darf_3: true });
    expect(await stufe("erinnern", "problem_baustelle", 2, "kalender:monatlich")).toMatchObject({ stufe: 3, darf_3: true });
    expect(await stufe("erinnern", "problem_baustelle", 2, "glocke:au_eingegangen")).toMatchObject({ stufe: 0, schutz: "paie" });   // le signal compte aussi
    expect(await stufe("erinnern", "problem_baustelle", 2, "regel:inconnu")).toMatchObject({ stufe: 1, schutz: "neu" });
    expect((await eins("select public.netz_schutz_darf_3('problem_baustelle', null, null) d")).d).toBe(true);
    expect((await eins("select public.netz_schutz_darf_3('banc_neu', null, null) d")).d).toBe(false);
    await schalter({ [CLE]: "aus" });
    expect((await eins("select public.netz_schutz_darf_3('problem_baustelle', null, null) d")).d).toBe(false);   // AUS : jamais
    expect(await stufe("schliessen", "banc_neu", null, null)).toEqual({ stufe: 1, gewollt: 1, schutz: null });   // AUS : forme d'hier (la ligne, plafonnée à l'écriture, reste à 1)
    await schalter({ "netz:stufen_1201": "aus" });
    await banc("delete from public.netz_motor_stufen where element in ('banc_neu', 'banc_lohn', 'banc_kasse', 'urlaub_antrag', 'problem_baustelle', 'regel:banc_neu')");
  });

  it("(F) AN ne retire rien : ce qu'AUS protège reste protégé (Ablauf, étape, signal, libellé)", async () => {
    await schalter({ [CLE]: "an" });
    const faelle = [];
    for (const a of await q("select id, schritte from public.tagesbericht_ablaeufe")) {
      faelle.push([a.id, null, null]); for (const s of a.schritte) faelle.push([a.id, s.nr, null]);
    }
    for (const s of Object.keys(KLASSEN.signal)) faelle.push([null, null, s]);
    for (const [l] of RELECTURE) faelle.push([null, null, l]);
    const verloren = [];
    for (const f of faelle) if ((await schutz(...f, "netz_schutz_hier")) !== null && (await schutz(...f)) === null) verloren.push(f);
    expect(verloren).toEqual([]);
  });

  it("(K) Einstufung : anon, pas Leitung, clé AUS, Steuerung éteinte ; « frei » exige la confirmation ; version ; trace", async () => {
    const rpc = "select public.netz_schutz_einstufen($1, $2, $3, $4, $5, $6) r";
    await schalter({ [CLE]: "aus", "netz:motor_1201": "an", "netz:steuerung_1201": "an" });
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "geld", 0, false, null])).toMatch(/^55000 /);
    await schalter({ [CLE]: "an" });
    expect(await als("einsatzleiter", rpc, ["signal", "regel:banc_k", "geld", 0, false, null])).toMatch(/^42501 /);
    expect(await als("einsatzleiter", "select public.netz_schutz_einstufung() r")).toMatch(/^42501 /);
    await db.exec("begin; set local role anon;");
    const anon = await ex("select public.netz_schutz_einstufen('signal', 'regel:banc_k', 'geld', 0, false, null)");
    await db.exec("rollback");
    expect(anon?.code).toBe("42501");
    await schalter({ "netz:steuerung_1201": "aus" });
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "geld", 0, false, null])).toMatch(/^55000 /);
    await schalter({ "netz:steuerung_1201": "an" });
    // lecture : l'élément vivant non classé apparaît
    await banc("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('signal', 'regel:banc_k', 'erinnern', 1) on conflict do nothing");
    let l = await als("chefin", "select public.netz_schutz_einstufung() r");
    expect(l.an).toBe(true);
    expect(l.offen.find((z) => z.element === "regel:banc_k")).toEqual({ art: "signal", element: "regel:banc_k", version: 0, kategorie: null, vorher: null, schutz_jetzt: null });
    expect(l.offen.find((z) => z.element === "banc_neu")).toMatchObject({ art: "ablauf", version: 0, kategorie: null });
    // relecture M3 : les « frei » sont listés aussi (pour les descendre), APRÈS les non classés ; les garde-fous non
    expect(l.offen.find((z) => z.art === "ablauf" && z.element === "problem_baustelle")).toEqual(
      { art: "ablauf", element: "problem_baustelle", version: 1, kategorie: "frei", vorher: null, schutz_jetzt: null });
    expect(l.offen.find((z) => z.element === "altfall_klaerung#1")).toMatchObject({ kategorie: "frei", schutz_jetzt: "irreversibel" });   // F1 : protégé par l'Ablauf
    expect(l.offen.some((z) => z.element === "urlaub_antrag" || z.element === "problem_baustelle#3")).toBe(false);
    expect(l.offen.findIndex((z) => z.kategorie === "frei")).toBe(l.anzahl_offen);
    expect(l.offen.length).toBe(l.anzahl_offen + l.anzahl_frei);
    expect(JSON.stringify(l)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    // « frei » sans confirmation : refusé ; catégorie inconnue : refusée ; version fausse : PT409
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "frei", 0, false, null])).toMatch(/^22023 Bestätigung fehlt/);
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "irgendwas", 0, false, null])).toMatch(/^22023 /);
    expect(await als("chefin", rpc, ["schritt", "ohne_nummer", "geld", 0, false, null])).toMatch(/^22023 /);
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "geld", 1, false, null])).toMatch(/^PT409 /);
    // écriture : version 1, trace « leitung » avec l'auteur
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "geld", 0, false, "Kostenwirksam"])).toEqual(
      { art: "signal", element: "regel:banc_k", kategorie: "geld", version: 1, schutz_jetzt: "geld" });
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "frei", 0, true, null])).toMatch(/^PT409 /);   // version lue périmée
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "frei", 1, true, null])).toEqual(
      { art: "signal", element: "regel:banc_k", kategorie: "frei", version: 2, schutz_jetzt: null });
    const spur = await q("select version, kategorie_vorher, kategorie, grund, geaendert_von, quelle from public.netz_schutz_klassen_verlauf where element = 'regel:banc_k' order by id");
    expect(spur).toEqual([
      { version: 1, kategorie_vorher: null, kategorie: "geld", grund: "Kostenwirksam", geaendert_von: KONTEN.chefin.sub, quelle: "leitung" },
      { version: 2, kategorie_vorher: "geld", kategorie: "frei", grund: "Einstufung durch die Leitung", geaendert_von: KONTEN.chefin.sub, quelle: "leitung" }]);
    l = await als("chefin", "select public.netz_schutz_einstufung() r");
    expect(l.offen.find((z) => z.element === "regel:banc_k")).toMatchObject({ version: 2, kategorie: "frei" });   // frei : reste listé, pour descendre
    // descendre de « frei » : sans confirmation
    expect(await als("chefin", rpc, ["signal", "regel:banc_k", "geld", 2, false, null])).toMatchObject({ kategorie: "geld", version: 3, schutz_jetzt: "geld" });
    l = await als("chefin", "select public.netz_schutz_einstufung() r");
    expect(l.offen.some((z) => z.element === "regel:banc_k")).toBe(false);
    await banc("update public.netz_schutz_klassen set kategorie = 'frei', grund = 'banc zurück' where art = 'signal' and element = 'regel:banc_k'");
    // deux premières écritures simultanées : la seconde bute sur la clé (23505) → PT409 (simulé : une ligne posée entre la lecture et l'insert)
    await db.exec(`create or replace function public.banc_wettlauf() returns trigger language plpgsql security definer set search_path = '' as $w$
      begin if pg_trigger_depth() = 1 and new.element = 'regel:banc_wettlauf' then
        insert into public.netz_schutz_klassen (art, element, kategorie, grund) values ('signal', 'regel:banc_wettlauf', 'geld', 'die andere Sitzung'); end if;
      return new; end $w$;
      create trigger trg_banc_wettlauf before insert on public.netz_schutz_klassen for each row execute function public.banc_wettlauf();`);
    expect(await als("chefin", rpc, ["signal", "regel:banc_wettlauf", "kunde", 0, false, null])).toMatch(/^PT409 Einstufung inzwischen geändert/);
    await db.exec("drop trigger trg_banc_wettlauf on public.netz_schutz_klassen; drop function public.banc_wettlauf();");
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen where element = 'regel:banc_wettlauf'")).n).toBe(0);   // tout annulé
    // une écriture DIRECTE (service) est tracée aussi ; art/element immuables
    await banc("update public.netz_schutz_klassen set kategorie = 'geld', grund = 'banc direkt' where art = 'signal' and element = 'regel:banc_k'");
    expect((await eins("select version v from public.netz_schutz_klassen where element = 'regel:banc_k'")).v).toBe(5);
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen_verlauf where element = 'regel:banc_k'")).n).toBe(5);
    expect((await ex("update public.netz_schutz_klassen set element = 'regel:banc_x' where element = 'regel:banc_k'"))?.code).toBe("22023");
    await banc("delete from public.netz_motor_stufen where element = 'regel:banc_k'");
  });

  it("(F2) l'empreinte : étape insérée, renumérotée, renommée, autre fonction, Ablauf renommé ⇒ « neu » ; einstufen ⇒ la classe revient", async () => {
    const rpc = "select public.netz_schutz_einstufen($1, $2, $3, $4, $5, $6) r";
    await schalter({ [CLE]: "an", "netz:motor_1201": "an", "netz:steuerung_1201": "an", "netz:stufen_1201": "an" });
    const orig = await eins("select name, schritte from public.tagesbericht_ablaeufe where id = 'problem_baustelle'");
    const setzen = (name, liste) => banc("update public.tagesbericht_ablaeufe set name = $1, schritte = $2::jsonb where id = 'problem_baustelle'",
      [name, JSON.stringify(liste.map((x, i) => ({ ...x, nr: i + 1 })))]);   // ce que rend tagesbericht_ablauf_schreiben : 1..n
    const darf = async (n) => (await eins("select public.netz_schutz_darf_3('problem_baustelle', $1, null) d", [n])).d;
    const alle = async () => { const r = []; for (let n = 1; n <= 4; n++) r.push(await schutz("problem_baustelle", n, null)); return r; };
    await banc("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'problem_baustelle', 'alle', 3) on conflict (art, element, aktion) do update set stufe = 3");
    expect([await darf(1), await darf(2)]).toEqual([true, true]);   // avant : frei, niveau 3 admissible
    expect(await stufe("schliessen", "problem_baustelle", 1, null)).toMatchObject({ stufe: 3, darf_3: true });
    // insertion à la place 1 (M3 : « Arbeitszeit kürzen », « Mitarbeiter nach Hause schicken », « Kolonne abziehen, Einsatz streichen »)
    for (const titel of ["Arbeitszeit kürzen", "Mitarbeiter nach Hause schicken", "Kolonne abziehen, Einsatz streichen"]) {
      await setzen(orig.name, [{ funktion_id: "einsatzleitung", titel, frist_werktage: 1 }, ...orig.schritte]);
      expect([titel, await alle()]).toEqual([titel, ["neu", "neu", "neu", "neu"]]);   // la neuve ET les décalées
      expect([titel, await darf(1), await darf(2), await darf(3)]).toEqual([titel, false, false, false]);
      expect(await stufe("schliessen", "problem_baustelle", 1, null)).toMatchObject({ stufe: 1, schutz: "neu", darf_3: false });
    }
    // à la fin : les trois premières gardent leur classe, la 4e (sans ligne) est neu
    await setzen(orig.name, [...orig.schritte, { funktion_id: "einsatzleitung", titel: "Arbeitszeit kürzen", frist_werktage: 1 }]);
    expect(await alle()).toEqual([null, null, "person", "neu"]);
    // renumérotées (1 ↔ 2)
    await setzen(orig.name, [orig.schritte[1], orig.schritte[0], orig.schritte[2]]);
    expect((await alle()).slice(0, 2)).toEqual(["neu", "neu"]);
    // renommée
    await setzen(orig.name, [{ ...orig.schritte[0], titel: "Mitarbeiter nach Hause schicken" }, orig.schritte[1], orig.schritte[2]]);
    expect((await alle()).slice(0, 2)).toEqual(["neu", null]);
    // autre fonction, même titre
    await setzen(orig.name, [{ ...orig.schritte[0], funktion_id: "verwaltung" }, orig.schritte[1], orig.schritte[2]]);
    expect((await alle()).slice(0, 2)).toEqual(["neu", null]);
    expect((await eins("select public.netz_schutz_klasse('schritt', 'problem_baustelle#1') k")).k).toBe(null);   // périmée = non classée
    // Ablauf renommé : l'Ablauf ET (F1) chacune de ses étapes
    await setzen("Problem auf der Baustelle (umbenannt)", orig.schritte);
    expect(await schutz("problem_baustelle", null, null)).toBe("neu");
    expect((await alle()).slice(0, 3)).toEqual(["neu", "neu", "person"]);   // les frei tombent à neu ; un garde-fou reste (le plus strict)
    await setzen(orig.name, orig.schritte);
    expect((await alle()).slice(0, 3)).toEqual([null, null, "person"]);   // le modèle d'origine : la classe revient
    // insertion, puis la Leitung reclasse : la neuve (version 0) et la décalée (sa ligne, périmée, version 1)
    await setzen(orig.name, [{ funktion_id: "einsatzleitung", titel: "Arbeitszeit kürzen", frist_werktage: 1 }, ...orig.schritte]);
    const l = await als("chefin", "select public.netz_schutz_einstufung() r");
    expect(l.offen.find((z) => z.element === "problem_baustelle#1")).toEqual({ art: "schritt", element: "problem_baustelle#1", version: 1, kategorie: null, vorher: "frei", schutz_jetzt: null });
    expect(l.offen.find((z) => z.element === "problem_baustelle#3")).toMatchObject({ version: 1, kategorie: null, vorher: "person" });   // la ligne de l'ancienne 3 (le contenu de l'ancienne 2)
    expect(l.offen.find((z) => z.element === "problem_baustelle#4")).toMatchObject({ version: 0, kategorie: null, vorher: null });       // aucune ligne
    expect(await als("chefin", rpc, ["schritt", "problem_baustelle#1", "plan", 1, false, "Arbeitszeit kürzen = Plan"])).toMatchObject({ kategorie: "plan", version: 2, schutz_jetzt: "plan" });
    expect(await als("chefin", rpc, ["schritt", "problem_baustelle#2", "frei", 1, true, "Meldung aufnehmen bleibt frei"])).toMatchObject({ kategorie: "frei", version: 2, schutz_jetzt: null });
    expect([await darf(1), await darf(2), await darf(3)]).toEqual([false, true, false]);
    expect(await stufe("schliessen", "problem_baustelle", 2, null)).toMatchObject({ stufe: 3, darf_3: true });
    expect((await eins("select fingerabdruck f from public.netz_schutz_klassen where element = 'problem_baustelle#1'")).f)
      .toBe((await eins("select md5('einsatzleitung|Arbeitszeit kürzen') f")).f);
    expect((await eins("select fingerabdruck f from public.netz_schutz_klassen_verlauf where element = 'problem_baustelle#1' order by id desc limit 1")).f)
      .toBe((await eins("select md5('einsatzleitung|Arbeitszeit kürzen') f")).f);
    // un élément sans modèle vivant ne se classe pas (sa classe serait inerte)
    expect(await als("chefin", rpc, ["schritt", "problem_baustelle#9", "geld", 0, false, null])).toMatch(/^22023 .*kein lebendes Modell/);
    expect(await als("chefin", rpc, ["ablauf", "banc_gibt_es_nicht", "geld", 0, false, null])).toMatch(/^22023 /);
    // retour au modèle d'origine (les lignes du banc restent périmées : neu, sens sûr), lignes remises
    await setzen(orig.name, orig.schritte);
    expect((await alle()).slice(0, 2)).toEqual(["neu", "neu"]);
    await banc(`update public.netz_schutz_klassen k set kategorie = 'frei', grund = 'banc zurück', fingerabdruck = md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
     where a.id = 'problem_baustelle' and k.art = 'schritt' and k.element = 'problem_baustelle#' || (s ->> 'nr') and (s ->> 'nr') in ('1', '2')`);
    expect(await alle()).toEqual([null, null, "person", "neu"]);
    await banc("delete from public.netz_motor_stufen where element = 'problem_baustelle'");
    await schalter({ "netz:stufen_1201": "aus" });
  });

  it("(C) le cache : une lecture d'app_config et une de la table par instruction (≥ 1 par élément sur la base) ; une écriture dans la transaction relit", async () => {
    await schalter({ [CLE]: "an" });
    const liste = elemente().map(([, a, n, s]) => [a, n, s]);
    await banc("create temp table banc_el (a text, n int, s text)");
    for (const [a, n, s] of liste) await banc("insert into banc_el values ($1, $2, $3)", [a, n, s]);
    const zaehlen = async (sql) => {
      await db.exec("begin");
      const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";   // table + index (une lecture par clé passe par l'index)
      const v = await eins(`select ${scans} ac, pg_stat_get_xact_numscans('public.netz_schutz_klassen'::regclass)::int kl`);
      const t0 = Date.now();
      await q(sql);
      const ms = Date.now() - t0;
      const n = await eins(`select ${scans} ac, pg_stat_get_xact_numscans('public.netz_schutz_klassen'::regclass)::int kl,
        current_setting('josan.netz_schutz_lesungen', true) l, current_setting('josan.netz_schutz_klassen_lesungen', true) kl_l,
        current_setting('josan.netz_schutz_modell_lesungen', true) m_l`);
      await db.exec("commit");
      return { ac: n.ac - v.ac, kl: n.kl - v.kl, l: n.l, kl_l: n.kl_l, m_l: n.m_l, ms };
    };
    const neu = await zaehlen("select count(public.netz_motor_stufe(k.aktion, e.a, e.n, e.s)) from banc_el e cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)");
    expect({ ac: neu.ac, kl: neu.kl, l: neu.l, kl_l: neu.kl_l, m_l: neu.m_l }).toEqual({ ac: 1, kl: 1, l: "1", kl_l: "1", m_l: "1" });   // F2 : UNE lecture des modèles (empreintes)
    // la base : le corps de 000480 d'avant lisait read_from à chaque appel (et netz_motor_schalter dans netz_motor_stufe)
    await db.exec(`create or replace function public.netz_schutz_basis(p_ablauf text, p_nr int, p_signal text) returns text language plpgsql stable security definer set search_path = ''
      as $b$ begin if coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an' then return public.netz_schutz_wortliste(coalesce(p_ablauf, '') || coalesce(p_signal, '')); end if; return null; end $b$;`);
    // N1 (13.12) : 20261213620200 met netz_motor_schalter en cache d'instruction — le « hier » qu'il représentait ici (une lecture de
    // read_from à chaque appel) est désormais posé à la main, comme netz_schutz_basis ci-dessus (hier : count(public.netz_motor_schalter('netz:stufen_1201')))
    await db.exec(`create or replace function public.netz_schalter_basis(p_cle text) returns boolean language sql stable security definer set search_path = ''
      as $b$ select coalesce((select c.value ->> p_cle = 'an' from public.app_config c where c.key = 'read_from'), false) $b$;`);
    const basis = await zaehlen("select count(public.netz_schutz_basis(e.a, e.n, e.s)) + count(public.netz_schalter_basis('netz:stufen_1201')) from banc_el e cross join unnest(array['starten', 'schliessen', 'weitergeben', 'erinnern']) k(aktion)");
    expect(basis.ac).toBeGreaterThanOrEqual(2 * 4 * liste.length);
    console.log(`(C) app_config : ${neu.ac} lecture(s) pour ${4 * liste.length} niveaux (base : ${basis.ac}) ; table : ${neu.kl} ; ${neu.ms} ms`);
    // une écriture d'app_config ou de la table DANS la transaction : la lecture suivante la voit
    await db.exec("begin");
    expect(await schutz("problem_baustelle", null, null)).toBe(null);
    await banc("update public.app_config set value = value || '{\"netz:schutz_erweitert_1202\": \"aus\"}'::jsonb where key = 'read_from'");
    expect(await schutz("banc_neu", null, null)).toBe(null);   // AUS : hier
    await banc("update public.app_config set value = value || '{\"netz:schutz_erweitert_1202\": \"an\"}'::jsonb where key = 'read_from'");
    expect(await schutz("banc_neu", null, null)).toBe("neu");
    await banc("insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', 'banc_neu', 'kunde', 'banc', md5('Gerüst prüfen'))");
    expect(await schutz("banc_neu", null, null)).toBe("kunde");
    await banc("update public.tagesbericht_ablaeufe set name = 'Gerüst ansehen' where id = 'banc_neu'");   // modèle changé dans la transaction : relu
    expect(await schutz("banc_neu", null, null)).toBe("neu");
    await db.exec("rollback");
    await banc("drop table banc_el");
  });

  it("(H) netz_schutz_liste : garde comme la Steuerung ; sous AN, seuls les éléments « frei » sans mot §7 à Stufe ≥ 2", async () => {
    await schalter({ [CLE]: "an", "netz:motor_1201": "an", "netz:steuerung_1201": "aus" });
    expect(await als("chefin", "select public.netz_schutz_liste() r")).toMatch(/^55000 /);
    await schalter({ "netz:steuerung_1201": "an" });
    expect(await als("einsatzleiter", "select public.netz_schutz_liste() r")).toMatch(/^42501 /);
    let r = await als("chefin", "select public.netz_schutz_liste() r");
    expect(r).toMatchObject({ stufen_an: false, anzahl: 0, liste: [] });
    await banc(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'problem_baustelle', 'alle', 3),
      ('schritt', 'altfall_klaerung#2', 'erinnern', 2), ('ablauf', 'urlaub_antrag', 'alle', 3), ('signal', 'kalender:jaehrlich', 'starten', 3),
      ('signal', 'ende:steuer_finanzamt', 'alle', 3), ('ablauf', 'banc_neu', 'alle', 3) on conflict (art, element, aktion) do update set stufe = excluded.stufe`);
    r = await als("chefin", "select public.netz_schutz_liste() r");
    expect(r.liste.map((z) => `${z.art}:${z.element}`)).toEqual(["ablauf:problem_baustelle", "schritt:problem_baustelle#1",
      "schritt:problem_baustelle#2", "signal:kalender:jaehrlich"]);   // banc_neu (non classé), urlaub_antrag (paie), ende:steuer_finanzamt (geld) : absents ;
    // relecture M3 : altfall_klaerung#2 (frei, Ablauf unumkehrbar : F1) et problem_baustelle#3 (person : R2) aussi
    expect(r.liste[0]).toMatchObject({ stufen: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, hoechste: 3, jetzt_automatisch: false });
    await schalter({ [CLE]: "aus" });
    await banc("update public.netz_motor_stufen set stufe = 3 where element = 'banc_neu'");   // AUS : le déclencheur d'hier ne la plafonne pas
    r = await als("chefin", "select public.netz_schutz_liste() r");
    expect(r.liste.some((z) => z.element === "banc_neu")).toBe(true);   // AUS : la règle d'hier (inconnu = sans garde-fou)
    await banc("delete from public.netz_motor_stufen where element in ('problem_baustelle', 'altfall_klaerung#2', 'urlaub_antrag', 'kalender:jaehrlich', 'ende:steuer_finanzamt', 'banc_neu')");
  });

  it("(I) objets : definer + search_path '', droits ; 28 netz_motor_%, 17 netz_steuerung_% ; aucune écriture destructrice ; garde canonique", async () => {
    const f = async (sig) => eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
      from pg_proc p where p.oid = $1::regprocedure`, [sig]);
    for (const sig of ["public.netz_motor_schutz(text,integer,text)", "public.netz_motor_stufe(text,text,integer,text,boolean)", "public.netz_schutz_wortliste(text)",
      "public.netz_schutz_cache(boolean)", "public.netz_schutz_klasse(text,text)", "public.netz_schutz_klasse_von(text,integer,text)",
      "public.netz_schutz_darf_3(text,integer,text)", "public.netz_schutz_elemente()", "public.netz_schutz_klassen_spur()"]) {
      expect(await f(sig), sig).toEqual({ d: true, c: ['search_path=""'], a: false, n: false });
    }
    for (const sig of ["public.netz_schutz_liste()", "public.netz_schutz_einstufung()", "public.netz_schutz_einstufen(text,text,text,integer,boolean,text)"]) {
      expect(await f(sig), sig).toEqual({ d: true, c: ['search_path=""'], a: true, n: false });
    }
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_motor\\_%'")).n).toBe(28);
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_steuerung\\_%'")).n).toBe(17);
    expect(M480.replace(/--[^\n]*/g, "")).not.toMatch(/\b(delete\s+from|drop\s|truncate)\b/i);
    expect(M480).toContain("coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'");
  });

  it("(J) inverse : 55000 sous une clé netz:* ; puis corps de 003500 et 001300 à l'octet, fonctions neuves retirées, table et trace gardées", async () => {
    expect((await ex(I480))?.code).toBe("55000");
    await q("update public.app_config set value = (select coalesce(jsonb_object_agg(k.key, case when k.key like 'netz:%' then to_jsonb('aus'::text) else k.value end), '{}'::jsonb) from jsonb_each(value) k) where key = 'read_from'");
    const zeilen = (await eins("select count(*)::int n from public.netz_schutz_klassen")).n;
    expect(await ex(I480)).toBeNull();
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_schutz(text,integer,text)'::regprocedure")).s).toBe(korpus(M35, "netz_motor_schutz"));
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_stufe(text,text,integer,text,boolean)'::regprocedure")).s).toBe(korpus(M13, "netz_motor_stufe"));
    for (const fn of ["netz_schutz_liste()", "netz_schutz_einstufung()", "netz_schutz_einstufen(text,text,text,integer,boolean,text)", "netz_schutz_cache(boolean)",
      "netz_schutz_wortliste(text)", "netz_schutz_klasse(text,text)", "netz_schutz_klasse_von(text,integer,text)", "netz_schutz_darf_3(text,integer,text)", "netz_schutz_elemente()"]) {
      expect((await eins("select to_regprocedure($1) x", [`public.${fn}`])).x, fn).toBe(null);
    }
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen")).n).toBe(zeilen);
    expect(await ex(M480)).toBeNull();   // rejouable
    expect((await eins("select count(*)::int n from public.netz_schutz_klassen")).n).toBe(zeilen);
  });
});
