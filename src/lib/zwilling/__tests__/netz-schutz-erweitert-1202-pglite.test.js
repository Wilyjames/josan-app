// ============================================================
//  NETZ — LES GARDE-FOUS §7 ÉLARGIS (M9, 02.12, lot « netz-schutz-erweitert » ; migration 20261202000480,
//  clé serveur netz:schutz_erweitert_1202). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   (A) AUS : la sortie de netz_motor_schutz = celle du corps de 003500, élément par élément (Ablauf, étape, signal, libellés) ;
//   (B) AN, LISTE DORÉE : les 48 Abläufe du modèle prod du 28.11 et chacune de leurs étapes (fixture extraite de l'export
//       lecture seule) — la valeur attendue est écrite À LA MAIN, élément par élément, en lisant le libellé (jamais tirée
//       du classifieur) ; un « - » (aucun garde-fou) est une décision motivée dans la fiche ;
//   (C) AN, après la saisie Q-E : E1–E5 neufs (ausschreibung_angebot, qm_jahresbewertung, steuer_finanzamt,
//       altfall_klaerung, projekt_wochenstatus) et X1–X3 ajoutés (neue_baustelle#7, jahresabschluss#6, nichtkonformitaet#5) ;
//   (D) AN, niveau Signal (netz_motor_schutz(null, null, signal)) : une table de signaux du catalogue ;
//   (E) AN : les libellés plausibles de M3 reconnus, un échantillon neutre JAMAIS reconnu (pas de faux positif) ;
//   (F) AN ne retire rien : tout ce qu'AUS protège reste protégé ;
//   (G) schutz_extra : sous AN, les 5 entrées du lot s'ajoutent à celles du réglage (rien remplacé, aucune écriture) ;
//   (H) netz_schutz_liste : garde (42501 / 55000), lecture seule, liste les éléments sans garde-fou à Stufe ≥ 2 ;
//   (I) objets : definer + search_path, droits ; 28 netz_motor_%, 17 netz_steuerung_% ;
//   (J) inverse : 55000 sous une clé netz:* ; puis corps de 003500 à l'octet, netz_schutz_liste retirée, réglage intact.
//  Rouge sans 20261202000480 (sortir le fichier de l'arbre) : (B)–(J) tombent.
//  Codes : P paie · PL plan · PE person · S signatur · K kunde · G geld · I irreversibel · - aucun.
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
const M35 = lies("migrations", "20261201003500_netz_motor_schutz_4.sql");
const M480 = lies("migrations", "20261202000480_netz_schutz_erweitert.sql");
const I480 = lies("rollback", "20261202000480_netz_schutz_erweitert_inverse.sql");
const korpus = (text, name) => {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const a = text.indexOf("as $$", i) + "as $$".length;
  return text.slice(a, text.indexOf("$$;", a));
};
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
const CODE = { P: "paie", PL: "plan", PE: "person", S: "signatur", K: "kunde", G: "geld", I: "irreversibel", "-": null, X: "extra" };
const CLE = "netz:schutz_erweitert_1202";

// (B) LISTE DORÉE, modèle prod du 28.11 — « Ablauf | étape 1, étape 2, … ». Écrite à la main (lecture des libellés, ordre
// des catégories du classifieur : paie > plan > person > signatur > kunde > geld > irreversibel). Une étape est jugée avec
// l'id et le nom de son Ablauf ; l'Ablauf avec toutes ses étapes.
const GOLDEN = {
  abwesenheit_ersatz: "P | P P P P",              // Krankmeldung, Abwesenheit
  arbeitsunfall: "P | - - - - P",                  // 5 : Lohnabrechnung ; 1–4 : sécuriser, BG, Nichtkonformität (aucun des six)
  audit_probe: "- | -",                            // LN pour un audit interne : ni argent, ni client, ni personne
  auslagen: "P | G G P G G",                       // Auslagenerstattung (argent) ; 3 : Lohnabrechnung
  austritt: "P | P PL PE PE PE PE PE P",           // Austritt (personne) ; 1, 8 : personal_lohn ; 2 : Einsatzplanung
  baustellenende: "K | - - K -",                   // 3 : Schlussrechnung
  eingangsrechnung: "K | K K K",                   // Rechnung (catégorie client du classifieur) avant l'argent
  einsatz_zur_rechnung: "K | K K K K K K K K",     // « Vom Einsatz zur Rechnung »
  fahrgemeinschaft_ausfall: "G | - - G",           // 3 : Tankfreigabe
  fahrzeug: "K | - - - G K G",                     // 4 : Kfz-Kosten ; 5 : Rechnung ; 6 : Zahlung
  fahrzeug_nehmen: "PL | - G PL G",                // 2, 4 : Tank ; 3 : Einsatzplanung
  fahrzeug_rueckgabe: "PL | - G PL",               // 2 : Tank ; 3 : Einsatzplanung
  fahrzeug_schaden: "P | - PL - G P K G",          // 2 : Einsatzplanung ; 4 : Kosten ; 5 : Lohnabzüge ; 6 : Rechnung ; 7 : Zahlung
  fuehrerschein_kontrolle: "PE | - PE -",          // 2 : Personalakte
  jahresabschluss: "S | S S S S S",                // Jahresabschluss und Bilanz (signature)
  ln_anforderung: "S | - S G - G",                 // 2 : Unterschrift des Kunden ; 3, 5 : tank_ln
  material_qr: "G | - - G",                        // 3 : Nachbestellung
  material_verlust: "P | - - - P G",               // 4 : Lohnabzüge ; 5 : Materialbestellung
  materialbestellung: "K | G G G K K G",           // Bestellung (argent) ; 4 : Lieferantenrechnung ; 5 : Rechnungsprüfung
  mietmaterial: "K | - G - G K G",                 // 2 : Kaution ; 4, 6 : Kosten ; 5 : Mietrechnung
  mitarbeitergespraech: "PE | - - PE",             // 3 : Personalakte
  monatsabschluss_lohn: "P | P P P P P P P",       // Lohn
  nachtrag: "K | K K K K K K K",                   // Nachtrag (client)
  nachweis_ablauf: "- | - - - -",                  // pièces d'un salarié demandées / vérifiées : aucune décision sur la personne
  neue_baustelle: "K | K K K K K K",               // « vom Angebot »
  neueinstellung: "P | P PE P PE PE",              // Neueinstellung (personne) ; 1, 3 : personal_lohn
  nichtkonformitaet: "- | - - - -",                // qualité interne (avant X3)
  problem_baustelle: "- | - - -",                  // problème de chantier : ni argent, ni client, ni personne
  projekt_controlling: "K | K - G K -",            // 1, 4 : rechnungswesen ; 3 : Kosten
  prozess_verbesserung: "- | - - -",               // amélioration des outils
  qualitaet_baustelle: "- | - - - - -",            // contrôle qualité et Ecota
  rechnung_verfolgung: "S | K K S K",              // Rechnung, Mahnung ; 3 : Unterschrift
  schicht_tausch: "PL | PL PL PL PL",              // Schicht-Tausch = changement du plan
  sicherungsplan: "- | - - - - -",                 // plan de sécurisation du chantier (technique), pas le plan du personnel
  storno_ausgangsrechnung: "K | K K K K K K",      // Ausgangsrechnung
  strafzettel: "P | G G G G P G",                  // Strafzettel (argent) ; 5 : Lohnabzüge
  tank_beleg_fehlt: "P | G G P P G",               // Tank ; 3 : Lohnabzug ; 4 : Lohnabzüge
  tank_kontrolle: "PL | G G G PL G",               // Tank ; 4 : Einsatzplanung
  tankbeleg: "K | G G K G",                        // Tank ; 3 : Tankrechnung
  unterkunft: "S | - G K S K - K G",               // 2 : tank_ln ; 3, 5 : rechnung_unterkunft ; 4 : Mietverträge ; 7 : Rechnung ; 8 : Zahlung
  unterkunft_auszug: "PE | PE PE PE PE PE",        // « … und Kündigung »
  unterkunft_einzug: "K | K K -",                  // 1, 2 : rechnung_unterkunft
  unterkunft_problem: "P | K - - K P",             // 1, 4 : rechnung_unterkunft ; 5 : Lohnabzüge
  unterweisung_schulung: "PL | - PE PL PE -",      // 2 : « ankündigen » contient « kündig » (faux positif d'hier, sens sûr, gardé : AN ne retire rien) ; 3 : Einsatzplanung ; 4 : Personalakte
  urlaub_antrag: "P | P P P P",                    // Urlaub
  ust_bwa: "K | G K K G",                          // Umsatzsteuer (argent) ; 2, 3 : Rechnungen
  vorschuss: "P | P P P",                          // Vorschuss
  wochenplan_bestaetigung: "PL | PL PL PL PL PL",  // Wochenplan
};
// (C) la saisie Q-E (SAISIE-QE-QR.md §3–§4) : les modèles tels qu'ils seront après « Speichern » (nom long).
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
const GOLDEN_QE = {
  ausschreibung_angebot: "K | K K K K K K",        // Ausschreibung, Angebot (client)
  qm_jahresbewertung: "K | K - K -",               // 1, 3 : fonction ausschreibung_qm (motif d'hier) ; 2, 4 : qualité interne
  steuer_finanzamt: "G | G G G G G",               // impôt = argent qui sort
  altfall_klaerung: "- | - - -",                   // dossier ancien, décision à la GF : aucun des six (id de fonction « …_steuer » neutralisé)
  projekt_wochenstatus: "K | - K K",               // 2 : rechnungswesen ; 3 : Nachträge ; « Steuerung » n'est pas un impôt
  neue_baustelle: "K | K K K K K K K",             // X1 : Kundenanforderungen
  jahresabschluss: "S | S S S S S S",              // X2 : Umsatzsteuer, mais l'Ablauf est la Bilanz (signature d'abord)
  nichtkonformitaet: "K | - - - - K",              // X3 : Kundenbezug
};
// (D) niveau Signal — le signal SEUL (aucune lecture de modèle).
const SIGNALE = [
  ["ende:abwesenheit_ersatz", "P"], ["ende:altfall_klaerung", "-"], ["ende:arbeitsunfall", "-"], ["ende:baustellenende", "-"],
  ["ende:einsatz_zur_rechnung", "K"], ["ende:monatsabschluss_lohn", "P"], ["ende:neue_baustelle", "-"], ["ende:neueinstellung", "PE"],
  ["ende:projekt_wochenstatus", "-"], ["ende:qm_jahresbewertung", "-"], ["ende:schicht_tausch", "PL"], ["ende:storno_ausgangsrechnung", "K"],
  ["ende:tank_kontrolle", "G"], ["ende:urlaub_antrag", "P"], ["ende:steuer_finanzamt", "G"], ["ende:jahresabschluss", "S"],
  ["ende:ausschreibung_angebot", "K"], ["ereignis:antrag:auslagen", "G"], ["ereignis:fuhrpark:bussgeld", "G"],
  ["ereignis:plan:baustelle_abgeschlossen", "-"], ["ereignis:rechnung:bezahlt", "K"], ["ereignis:verwaltung:austritt", "PE"],
  ["glocke:antrag_neu", "-"], ["glocke:arbeitsunfall", "-"], ["glocke:au_eingegangen", "P"], ["glocke:kraftstoff_rueckzahlung", "G"],
  ["glocke:krank_aus_durchfuehrung", "P"], ["glocke:ln_unterschrift_angefordert", "S"], ["glocke:nachtrag_eingereicht", "K"],
  ["glocke:tankbeleg_mahnung", "K"], ["glocke:tausch_umgesetzt", "-"], ["glocke:unterkunft_kaution", "G"],
  ["glocke:unterkunft_kuendigungsfrist", "PE"], ["glocke:unterkunft_vertrag_ablauf", "S"], ["glocke:unterkunft_zahlung_ueberfaellig", "G"],
  ["kalender:jaehrlich", "-"], ["kette:aufnahme", "-"], ["kette:neuer_auftrag", "-"], ["regel:fahrt_nach_planaenderung", "-"],
  ["regel:ma_nicht_planbar", "-"], ["regel:rechnung_fehlt", "K"], ["schritt:austritt#3", "PE"], ["schritt:neueinstellung#3", "PE"],
  ["schritt:wochenplan_bestaetigung#2", "PL"], ["schritt:unterkunft#2", "-"],
];
// (E) libellés : ceux que M3 a relevés (null hier), puis un échantillon neutre qui ne doit JAMAIS être reconnu.
const LABELS = [
  ["Steuer zahlen", "G"], ["zahlen", "G"], ["Betrag gezahlt", "G"], ["Finanzamt", "G"], ["Steuerbescheid", "G"], ["STEUERBESCHEID", "G"],
  ["Gleitzeit", "P"], ["Stundenkonto", "P"], ["Arbeitszeitkonto", "P"], ["Freizeitausgleich", "P"], ["Elternzeit", "P"], ["Freistellung", "P"],
  ["Ferien", "P"], ["Betriebsferien", "P"], ["Fehlzeit", "P"], ["Abfindung", "P"], ["Prämie", "P"], ["Praemie", "P"], ["Bonus", "P"],
  ["Vergütung", "P"], ["Nachtzuschlag", "P"], ["Zuschlag", "G"], ["Versicherungsprämie", "G"],
  ["Dienstplan", "PL"], ["Schichtplan", "PL"], ["Einsatzplan", "PL"], ["Einsatzplanung anpassen", "PL"],
  ["Probezeit", "PE"], ["Beförderung", "PE"], ["Befoerderung", "PE"], ["Arbeitsvertrag", "PE"], ["Kündigung", "PE"], ["Kuendigung", "PE"], ["KÜNDIGUNG", "PE"],
  ["Bilanz", "S"], ["Jahresabschluss", "S"], ["Vertrag", "S"], ["Verträge", "S"], ["Angebot", "K"], ["Ausschreibung", "K"], ["Nachträge", "K"],
];
const NEUTRAL = [
  "Kennzahlen sammeln", "Zahlenwerk prüfen", "Anzahl Personen", "Steuerung des Netzes", "Projekt wird gesteuert", "steuerte die Kolonne",
  "Ferienwohnung reinigen", "Teilnehmer freistellen", "Personenbeförderung organisieren", "Umweltverträglichkeit prüfen",
  "Die Teams vertragen sich", "Zuschlagstoffe prüfen", "Baustellencheck planen", "Planierraupe warten", "Wochenstand erheben",
  "Einweisung vorbereiten", "Fahrgemeinschaft einteilen", "Bauabnahme", "HU-AU fällig", "Sicherungsplan prüfen",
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
const extraLeeren = () => q("update public.netz_motor_einstellungen set werte = werte || '{\"schutz_extra\": []}'::jsonb where id = 1");
const schritte = (liste) => JSON.stringify(liste.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })));
/** l'attendu « A | s1 s2 … » → [ [element, ablauf, nr, catégorie], … ] */
function erwartet(id, zeile) {
  const [a, s] = zeile.split("|").map((x) => x.trim());
  return [[id, id, null, CODE[a]], ...s.split(/\s+/).map((c, i) => [`${id}#${i + 1}`, id, i + 1, CODE[c]])];
}
// Les 5 ids du lot sont « extra » sous AN (schutz_extra du lot) : la catégorie des MOTIFS se juge sur une copie « <id>_kopie »
// (même nom, mêmes étapes), l'id réelle doit rendre « extra » à chaque niveau.
const LOT = ["jahresabschluss", "steuer_finanzamt", "ust_bwa", "rechnung_verfolgung", "ausschreibung_angebot"];
const kopie = async (id) => q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) select id || '_kopie', name, 1, schritte
  from public.tagesbericht_ablaeufe where id = $1 on conflict (id) do update set schritte = excluded.schritte`, [id]);
async function urteile(golden) {
  const ist = []; const soll = [];
  for (const [id, zeile] of Object.entries(golden)) {
    const lot = LOT.includes(id);
    if (lot) await kopie(id);
    for (const [el, a, n, k] of erwartet(id, zeile)) {
      if (lot) {
        soll.push([el, "extra"]); ist.push([el, await schutz(a, n, null)]);
        soll.push([`${el} (Motiv)`, k]); ist.push([`${el} (Motiv)`, await schutz(`${a}_kopie`, n, null)]);
      } else { soll.push([el, k]); ist.push([el, await schutz(a, n, null)]); }
    }
  }
  return { ist, soll };
}

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" });
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, schritte(a.schritte)]);
  }
  // le corps d'hier (003500), à côté, sous un autre nom : la référence de (A) et (F)
  await db.exec(`create or replace function public.netz_schutz_hier(p_ablauf text, p_nr int, p_signal text) returns text language plpgsql stable
    security definer set search_path = '' as $hier$${korpus(M35, "netz_motor_schutz")}$hier$;`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-schutz-erweitert (20261202000480)", () => {
  it("(G) schutz_extra : sous AN, les 5 entrées du lot s'ajoutent à celles du réglage (rien de remplacé) ; sous AUS, le réglage seul ; aucune écriture", async () => {
    expect(M480).toBeTruthy();
    const vorher = await eins("select werte, version from public.netz_motor_einstellungen where id = 1");
    expect(vorher.version).toBe(1);   // la migration n'écrit pas le réglage
    expect((await eins("select count(*)::int n from public.netz_motor_einstellungen_verlauf")).n).toBe(0);
    await q(`update public.netz_motor_einstellungen set werte = werte || '{"schutz_extra": ["leitung_eigen", "ust_bwa"]}'::jsonb where id = 1`);
    const LOT = ["jahresabschluss", "steuer_finanzamt", "ust_bwa", "rechnung_verfolgung", "ausschreibung_angebot"];
    await schalter({ [CLE]: "an" });
    for (const id of [...LOT, "leitung_eigen"]) {
      expect(await schutz(id, null, null), id).toBe("extra");
      expect(await schutz(id, 3, null), id).toBe("extra");
      expect(await schutz(null, null, id), id).toBe("extra");
    }
    expect(await schutz("rechnung_verfolgung_neu", null, null)).toBe("kunde");   // « rechnung_* » : le motif, pas un joker
    await schalter({ [CLE]: "aus" });
    expect(await schutz("leitung_eigen", null, null)).toBe("extra");
    expect(await schutz("ust_bwa", null, null)).toBe("extra");   // déjà dans le réglage (banc)
    expect(await schutz("steuer_finanzamt", null, null)).toBe(null);   // le trou d'hier
    expect((await eins("select werte -> 'schutz_extra' x from public.netz_motor_einstellungen where id = 1")).x).toEqual(["leitung_eigen", "ust_bwa"]);
    await extraLeeren();   // la suite juge les motifs seuls (données du banc)
  });

  it("(A) AUS : sortie identique au corps de 003500 — chaque Ablauf, chaque étape, chaque signal, chaque libellé", async () => {
    await schalter({ [CLE]: "aus" });
    const faelle = [];
    for (const a of PROD) { faelle.push([a.id, null, null]); for (const s of a.schritte) faelle.push([a.id, s.nr, null]); }
    for (const [s] of SIGNALE) faelle.push([null, null, s]);
    for (const [l] of LABELS) faelle.push([null, null, l]);
    for (const l of NEUTRAL) faelle.push([null, null, l]);
    const ist = []; const hier = [];
    for (const f of faelle) { ist.push(await schutz(...f)); hier.push(await schutz(...f, "netz_schutz_hier")); }
    expect(ist).toEqual(hier);
    expect(faelle.length).toBeGreaterThan(300);
    expect(await schutz("jahresabschluss", null, null)).toBe(null);   // le trou d'hier
  });

  it("(B) AN, liste dorée : les 48 Abläufe du modèle prod (28.11) et chacune de leurs étapes", async () => {
    await schalter({ [CLE]: "an" });
    expect(Object.keys(GOLDEN).sort()).toEqual(PROD.map((a) => a.id).sort());
    for (const a of PROD) expect(GOLDEN[a.id].split("|")[1].trim().split(/\s+/).length, a.id).toBe(a.schritte.length);
    const { ist, soll } = await urteile(GOLDEN);
    expect(ist).toEqual(soll);
    expect(ist.length).toBe(48 + PROD.reduce((n, a) => n + a.schritte.length, 0) + 16);   // + les copies « Motiv » de jahresabschluss (6), rechnung_verfolgung (5), ust_bwa (5)
  });

  it("(C) AN, après la saisie Q-E : E1–E5 et X1–X3", async () => {
    await schalter({ [CLE]: "an" });
    for (const m of QE_NEU) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb)", [m.id, m.name, schritte(m.schritte)]);
    for (const [id, nr, f, t] of QE_DAZU) {
      await q(`update public.tagesbericht_ablaeufe set schritte = schritte || jsonb_build_array(jsonb_build_object('nr', $2::int, 'funktion_id', $3::text, 'titel', $4::text, 'frist_werktage', 1))
        where id = $1`, [id, nr, f, t]);
    }
    const { ist, soll } = await urteile(GOLDEN_QE);
    expect(ist).toEqual(soll);
  });

  it("(D) AN, niveau Signal", async () => {
    await schalter({ [CLE]: "an" });
    const ist = [];
    for (const [s] of SIGNALE) ist.push([s, await schutz(null, null, s)]);
    expect(ist).toEqual(SIGNALE.map(([s, c]) => [s, CODE[c]]));
  });

  it("(E) AN : libellés relevés par M3 reconnus ; échantillon neutre jamais reconnu", async () => {
    await schalter({ [CLE]: "an" });
    const ist = []; const neutral = [];
    for (const [l] of LABELS) ist.push([l, await schutz(null, null, l)]);
    for (const l of NEUTRAL) neutral.push([l, await schutz(null, null, l)]);
    expect(ist).toEqual(LABELS.map(([l, c]) => [l, CODE[c]]));
    expect(neutral).toEqual(NEUTRAL.map((l) => [l, null]));
  });

  it("(F) AN ne retire rien : ce qu'AUS protège reste protégé (Ablauf, étape, signal, libellé)", async () => {
    await schalter({ [CLE]: "an" });
    const faelle = [];
    for (const a of await q("select id, schritte from public.tagesbericht_ablaeufe")) {
      faelle.push([a.id, null, null]); for (const s of a.schritte) faelle.push([a.id, s.nr, null]);
    }
    for (const [s] of [...SIGNALE, ...LABELS]) faelle.push([null, null, s]);
    const verloren = [];
    for (const f of faelle) if ((await schutz(...f, "netz_schutz_hier")) !== null && (await schutz(...f)) === null) verloren.push(f);
    expect(verloren).toEqual([]);
  });

  it("(H) netz_schutz_liste : garde comme la Steuerung ; liste les éléments sans garde-fou à Stufe ≥ 2, jamais un garde-fou", async () => {
    await schalter({ [CLE]: "an", "netz:motor_1201": "an", "netz:steuerung_1201": "aus" });
    expect(await als("chefin", "select public.netz_schutz_liste() r")).toMatch(/^55000 /);
    await schalter({ "netz:steuerung_1201": "an" });
    expect(await als("einsatzleiter", "select public.netz_schutz_liste() r")).toMatch(/^42501 /);
    await db.exec("begin; set local role anon;");
    const anon = await ex("select public.netz_schutz_liste()");
    await db.exec("rollback");
    expect(anon?.code).toBe("42501");
    let r = await als("chefin", "select public.netz_schutz_liste() r");
    expect(r).toMatchObject({ stufen_an: false, anzahl: 0, liste: [] });   // défaut global ≤ 1 (R5) : rien à 2/3
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'problem_baustelle', 'alle', 3),
      ('schritt', 'altfall_klaerung#2', 'erinnern', 2), ('ablauf', 'urlaub_antrag', 'alle', 3), ('signal', 'kalender:jaehrlich', 'starten', 3),
      ('signal', 'ende:steuer_finanzamt', 'alle', 3)`);
    r = await als("chefin", "select public.netz_schutz_liste() r");
    const el = r.liste.map((z) => `${z.art}:${z.element}`);
    expect(el).toEqual(["ablauf:problem_baustelle", "schritt:altfall_klaerung#2", "schritt:problem_baustelle#1", "schritt:problem_baustelle#2",
      "schritt:problem_baustelle#3", "signal:kalender:jaehrlich"]);   // urlaub_antrag (paie) et ende:steuer_finanzamt (geld) : plafonnés, absents
    expect(r.liste[0]).toMatchObject({ stufen: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, hoechste: 3, jetzt_automatisch: false });
    expect(r.liste[1]).toMatchObject({ stufen: { erinnern: 2 }, hoechste: 2 });
    expect(r.anzahl).toBe(6);
    expect(JSON.stringify(r)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    await schalter({ "netz:stufen_1201": "an" });
    r = await als("chefin", "select public.netz_schutz_liste() r");
    expect(r.stufen_an).toBe(true);
    expect(r.liste[0].jetzt_automatisch).toBe(true);
    await schalter({ [CLE]: "aus" });   // la ligne de ende:steuer_finanzamt a été plafonnée à 1 à l'écriture (déclencheur, clé AN) : elle reste absente
    r = await als("chefin", "select public.netz_schutz_liste() r");
    expect(r.anzahl).toBe(6);
  });

  it("(I) objets : definer + search_path, mêmes droits ; 28 netz_motor_%, 17 netz_steuerung_%", async () => {
    const f = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
      from pg_proc p where p.oid = 'public.netz_motor_schutz(text,integer,text)'::regprocedure`);
    expect(f).toEqual({ d: true, c: ['search_path=""'], a: false, n: false });
    const l = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
      from pg_proc p where p.oid = 'public.netz_schutz_liste()'::regprocedure`);
    expect(l).toEqual({ d: true, c: ['search_path=""'], a: true, n: false });
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_motor\\_%'")).n).toBe(28);
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_steuerung\\_%'")).n).toBe(17);
    expect(M480.replace(/--[^\n]*/g, "")).not.toMatch(/\b(delete\s+from|drop\s|truncate)\b/i);   // hors commentaires
    expect(korpus(M480, "netz_motor_schutz")).toContain("coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an'");
  });

  it("(J) inverse : 55000 sous une clé netz:* ; puis corps de 003500 à l'octet, netz_schutz_liste retirée, réglage intact", async () => {
    await q(`update public.netz_motor_einstellungen set werte = werte || '{"schutz_extra": ["jahresabschluss"]}'::jsonb where id = 1`);
    expect((await ex(I480))?.code).toBe("55000");
    await q("update public.app_config set value = (select coalesce(jsonb_object_agg(k.key, case when k.key like 'netz:%' then to_jsonb('aus'::text) else k.value end), '{}'::jsonb) from jsonb_each(value) k) where key = 'read_from'");
    expect(await ex(I480)).toBeNull();
    expect((await eins("select prosrc s from pg_proc where oid = 'public.netz_motor_schutz(text,integer,text)'::regprocedure")).s).toBe(korpus(M35, "netz_motor_schutz"));
    expect((await eins("select to_regprocedure('public.netz_schutz_liste()') x")).x).toBe(null);
    expect((await eins("select werte -> 'schutz_extra' x from public.netz_motor_einstellungen where id = 1")).x).toEqual(["jahresabschluss"]);
    expect(await ex(M480)).toBeNull();   // rejouable
  });
});
