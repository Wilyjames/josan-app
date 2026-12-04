// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » (lot T16, M10 04.12) — la clé, la liste FERMÉE, le dépôt. Fichier NEUF.
//  Clé CLIENT `zwilling:verteilung_1204` (read_from), en plus de `tagesbericht:netz` ; la carte n'existe que pour le profil
//  Leitung (le même juge que la Steuerung ; au serveur : tagesbericht_ablauf_konto() = 'leitung'). Clé SERVEUR distincte :
//  `netz:verteilung_1204` (20261204200500) — AUS : les trois RPC répondent 55000 avant toute lecture.
//  AUS (client) : rien n'est monté, rien n'est lu, rien n'est calculé.
//  La liste VERTEILUNG_1204 est la copie à l'identique de la liste du serveur (netz_verteilung_liste(), banc d'égalité) :
//  18 étapes déplacées (§4 de l'analyse du 04.12, ln_anforderung#4 reste), 1 Einstufung (U-liste sans déplacement),
//  9 Aufgaben (2 déplacées, 7 « Entfällt ab »), 17 Vertretungen (par fonction), 2 Abteilungen (P2).
//  AUCUN nom de personne : des ids de fonction, d'Ablauf, des titres d'ÉTAPE et des DÉBUTS de titres d'Aufgabe.
//  Le jumeau N'ÉCRIT JAMAIS : seule l'action « Übernehmen » de la Leitung écrit (serveur), versionnée et annulable.
//  Fiche : docs/schalter/zwilling-verteilung-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil, istAdmin } from "../../lib/roles.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const VERTEILUNG_SCHALTER = "zwilling:verteilung_1204";
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:verteilung_1204` disent « an » ; toute erreur = AUS. */
export function zwillingVerteilungAn() {
  try { return tagesberichtNetzAn() && schalterAn(VERTEILUNG_SCHALTER) === true; } catch { return false; }
}
/** La garde PAR RÔLE (côté client ; le serveur rejuge : 42501) : profil Leitung seulement. */
export function verteilungDarf(drole) {
  try { return istProfil(drole) && istAdmin(drole) === true; } catch { return false; }
}

const EL = "einsatzleitung"; const FU = "fuhrpark_uebergabe"; const LF = "lager_fuhrpark"; const ML = "material_logistik";
const SI = "sicherung"; const RU = "rechnung_unterkunft"; const TL = "tank_ln"; const QM = "qm"; const VW = "verwaltung";

const s = (id, ablauf_id, nr, von, nach, titel_vorher, titel_nachher, klasse, klasse_nachher, grund) =>
  ({ id, art: "schritt", ablauf_id, nr, von, nach, titel_vorher, titel_nachher, klasse, klasse_nachher, grund });
const a = (id, aktion, funktion_id, position, titel_anfang, ziel, grund) => (aktion === "verschieben"
  ? { id, art: "aufgabe", aktion, funktion_id, position, titel_anfang, nach: ziel, grund }
  : { id, art: "aufgabe", aktion, funktion_id, position, titel_anfang, bleibt: ziel, grund });
const v = (id, funktion_id, vertreten_durch, grund, ausnahme = null) =>
  ({ id, art: "vertretung", funktion_id, vertreten_durch, ...(ausnahme ? { ausnahme } : {}), grund });

/** LA LISTE FERMÉE (validée par M10 le 04.12 sur l'analyse VERTEILUNG-ANALYSE-1204 ; délégation de la propriétaire).
 *  Égale à l'octet (JSON) à public.netz_verteilung_liste() — banc zwilling-verteilung-1204. */
export const VERTEILUNG_1204 = Object.freeze([
  s("S01", "fahrzeug", 3, EL, LF, "Fahrten des Fahrzeugs bis zum TÜV absichern",
    "Fuhrpark — Anmeldung, TÜV, Wartung: Fahrten des Fahrzeugs bis zum TÜV absichern", "plan", "plan",
    "TÜV-Termin und Fahrten zum TÜV gehören zusammen: Lager & Fuhrpark legt den TÜV schon in Schritt 1 fest."),
  s("S02", "fahrzeug_nehmen", 3, EL, FU, "Fahrzeug in der Einsatzplanung vermerken",
    "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)", "plan", "plan",
    "Die Spalte Auto der Einsatzplanung führt schon der Fuhrpark; Schritte 1 und 2 liegen dort."),
  s("S03", "fahrzeug_rueckgabe", 3, EL, FU, "Fahrzeug in der Einsatzplanung wieder freigeben",
    "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben", "plan", "plan",
    "Gleiche Logik: Schritt 1 liegt schon beim Fuhrpark."),
  s("S04", "fahrzeug_schaden", 2, EL, FU, "Fahrzeugausfall in der Einsatzplanung berücksichtigen",
    "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen", "plan", "plan",
    "Der Fuhrpark stellt in Schritt 1 das Ersatzfahrzeug; die Einsatzleitung bleibt über das Signal informiert."),
  s("S05", "fahrgemeinschaft_ausfall", 1, EL, FU, "Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren",
    "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: neuen Fahrer bestimmen und Mitfahrer informieren", "plan", "plan",
    "Fahrer und Fahrzeug sind Wissen des Fuhrparks; folgt der Aufgabe Fahrgemeinschaften. Nur die Fahrgemeinschaft, die Teams bleiben."),
  s("S06", "fuehrerschein_kontrolle", 3, EL, FU, "Fahrer für die betroffenen Schichten absichern",
    "Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen", "plan", "plan",
    "Der Fuhrpark prüft in Schritt 1 den Führerschein und kennt die Fahrer."),
  s("S07", "unterkunft_einzug", 3, EL, FU, "Fahrgemeinschaft ab der Unterkunft einteilen",
    "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: Fahrgemeinschaft ab der Unterkunft einteilen", "plan", "plan",
    "Fahrgemeinschaft heißt Fahrzeug und Fahrer; folgt der Aufgabe Fahrgemeinschaften zum Fuhrpark."),
  s("S08", "mietmaterial", 1, EL, SI, "Bedarf an Mietmaterial melden (Baustelle, Zeitraum)",
    "Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)", "frei", "frei",
    "Der Bedarf (Absperrung, Beschilderung) entsteht aus dem Sicherungsplan."),
  s("S09", "sicherungsplan", 4, EL, SI, "Einweisung der Mitarbeiter für die Baustelle vorbereiten",
    "Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten", "frei", "frei",
    "Wer den Sicherungsplan schreibt, bereitet die Einweisung vor; die Einsatzleitung behält die Vier-Augen-Prüfung (Schritt 2)."),
  s("S10", "material_verlust", 2, EL, ML, "Ersatzmaterial für die Baustelle sicherstellen",
    "Nicht erhalten, Verlust und Defekt bearbeiten: Ersatzmaterial für die Baustelle sicherstellen", "geld", "plan",
    "Die Materiallogistik macht schon die Schritte 1 und 3; eine Weitergabe weniger. Kein Geldfluss: die Bestellung ist Schritt 5."),
  s("S11", "unterkunft", 6, EL, RU, "Mitarbeitern die Unterkunft mitteilen",
    "Mitarbeiter einer Unterkunft zuweisen (Belegung): Mitarbeitern die Unterkunft mitteilen", "plan", "plan",
    "Rechnung & Unterkunft schickt schon die Adresse und verteilt die Betten."),
  s("S12", "materialbestellung", 1, ML, LF, "Lagerbestand prüfen und Bedarf melden",
    "Lagerbestand verfolgen: Bestand prüfen und Bedarf melden", "frei", "frei",
    "Der Lagerbestand ist Aufgabe von Lager & Fuhrpark; die Schritte 1 bis 3 in einer Hand."),
  s("S13", "materialbestellung", 2, QM, LF, "Materialbestellung auslösen",
    "Lagerbestand verfolgen: Material bestellen", "geld", "geld",
    "Material bestellen ist Lagerarbeit, nicht QM. Geld: Stufe 1 bleibt."),
  s("S14", "material_verlust", 5, QM, LF, "Materialbestellung für den Ersatz auslösen",
    "Lagerbestand verfolgen: Ersatzmaterial bestellen", "geld", "geld",
    "Wie die Materialbestellung. Geld: Stufe 1 bleibt."),
  s("S15", "fahrzeug", 2, VW, LF, "Autoversicherung prüfen und aktualisieren",
    "Autoversicherung prüfen und aktualisieren", "geld", "geld",
    "Die Autoversicherung stand doppelt; Lager & Fuhrpark meldet die Schäden schon an die Versicherung. Geld: Stufe 1 bleibt."),
  s("S16", "wochenplan_bestaetigung", 4, LF, ML, "Materialvorbereitung der Woche je Baustelle",
    "Materialvorbereitung der Woche je Baustelle", "frei", "frei",
    "Die Materialvorbereitung ist die Aufgabe der Materiallogistik; bei Lager & Fuhrpark stand sie doppelt."),
  s("S17", "mietmaterial", 3, LF, ML, "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben",
    "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben", "geld", "plan",
    "Die Materiallogistik macht die Schritte 2 und 4; Ausgabe & Rücknahme ist ihre Aufgabe. Kein Geldfluss: die Abrechnung folgt in Schritt 4."),
  s("S18", "tank_kontrolle", 2, FU, TL, "Kilometerstände der Übergabeprotokolle abgleichen",
    "Tankverlauf prüfen und freigeben: Kilometerstände der Übergabeprotokolle abgleichen", "geld", "plan",
    "Die Verbrauchskontrolle macht Tank & LN schon in den Schritten 1 und 3; entlastet den Fuhrpark. Kein Geldfluss: ein Abgleich."),
  { id: "E19", art: "einstufung", ablauf_id: "material_qr", nr: 3, funktion_id: LF, titel: "Lagerbestand verfolgen und Nachbestellung melden",
    klasse: "geld", klasse_nachher: "frei", grund: "Meldet nur den Bedarf zum Nachbestellen, kein Geldfluss (wie materialbestellung#1)." },
  a("A01", "verschieben", EL, 9, "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen", FU,
    "Folgt den Schritten zu Fahrgemeinschaft und Fahrzeug zum Fuhrpark (verschieben, nicht teilen)."),
  a("A02", "verschieben", QM, 4, "Materialbestellung", LF,
    "Bestellen ist Lagerarbeit; folgt materialbestellung#2 und material_verlust#5."),
  a("A03", "entfaellt", VW, 5, "Autoversicherung", { funktion_id: LF, position: 5 },
    "Doppelt: bleibt bei Lager & Fuhrpark (Aufgabe 5); folgt fahrzeug#2."),
  a("A04", "entfaellt", LF, 2, "Materialvorbereitung", { funktion_id: ML, position: 1 },
    "Doppelt: bleibt bei der Materiallogistik (Aufgabe 1); folgt wochenplan_bestaetigung#4."),
  a("A05", "entfaellt", LF, 3, "Ausgabe & Rücknahme Baustellen", { funktion_id: ML, position: 2 },
    "Doppelt: bleibt bei der Materiallogistik (Aufgabe 2); folgt mietmaterial#3."),
  a("A06", "entfaellt", ML, 3, "Lagerbestand verfolgen", { funktion_id: LF, position: 1 },
    "Doppelt: bleibt bei Lager & Fuhrpark (Aufgabe 1); folgt materialbestellung#1."),
  a("A07", "entfaellt", "steuer", 9, "Lexoffice – Zuordnung der Eingangsrechnungen", { funktion_id: "bilanz_eingang", position: 4 },
    "Doppelt: bleibt bei Bilanz & Eingangsrechnungen (Aufgabe 4), die alle passenden Schritte trägt."),
  a("A08", "entfaellt", "steuer", 10, "Verwaltung der Partner in der Eingangsrechnungs-T.", { funktion_id: "bilanz_eingang", position: 5 },
    "Doppelt: bleibt bei Bilanz & Eingangsrechnungen (Aufgabe 5), die eingangsrechnung#1 trägt."),
  a("A09", "entfaellt", RU, 4, "Steuerberater — Rechnungen", { funktion_id: "steuer", position: 1 },
    "Doppelt: einsatz_zur_rechnung#8 liegt bei Steuer & Rechnungsprüfung (Aufgabe 1); kein Schritt bei Rechnung & Unterkunft."),
  v("V01", EL, SI, "Gleiche Abteilung, kennt die Baustellen.", { schritt: "sicherungsplan#2", an: "geschaeftsfuehrung",
    grund: "Vier Augen: die Sicherung schreibt den Plan selbst — in Vertretung prüft die Geschäftsführung." }),
  v("V02", SI, EL, "Gleiche Abteilung, Wissen der Baustelle."),
  v("V03", FU, LF, "Wissen des Fuhrparks (TÜV, Wartung, Versicherung, Fahrzeuge)."),
  v("V04", LF, ML, "Gleiche Abteilung (Material), Wissen von Lager und Material."),
  v("V05", ML, LF, "Gleiche Abteilung (Material)."),
  v("V06", "personal_lohn", VW, "Personalverwaltung (SV, Personalakte, Anträge); nicht die Buchhaltung (Vier Augen beim Lohn). Lohn bleibt Stufe 1."),
  v("V07", VW, "personal_lohn", "Wissen des Personals."),
  v("V08", "buchhaltung", "bilanz_eingang", "Wissen Lexoffice.", { schritt: "eingangsrechnung#3", an: "geschaeftsfuehrung",
    grund: "Vier Augen: nicht dieselbe Person wie in Schritt 1 — in Vertretung prüft die Geschäftsführung." }),
  v("V09", "bilanz_eingang", "steuer", "Gleiche Abteilung, gleiche Aufgaben (Bilanz, UStVA, Eingangsrechnungen)."),
  v("V10", "steuer", "bilanz_eingang", "Gegenseitig, gleiche Abteilung."),
  v("V11", "ln_ausgang", TL, "Gleiche Abteilung, beide führen die LN."),
  v("V12", TL, "ln_ausgang", "Gegenseitig, gleiche Abteilung."),
  v("V13", RU, TL, "Gleiche Abteilung; Tank & LN entscheidet schon Tankgeld oder Unterkunft."),
  v("V14", "rechnungswesen", "projekt_altlasten_steuer", "Projekt, Soll/Ist, Nachträge."),
  v("V15", QM, "ausschreibung_qm", "Wissen QM (Qualitätsstandards, Kundenanforderungen)."),
  v("V16", "ausschreibung_qm", QM, "Gegenseitig für die QM; Abgabefristen: das Rechnungswesen informieren."),
  v("V17", "projekt_altlasten_steuer", "steuer", "Die Einspruchsfrist (ein Monat) darf nicht verloren gehen."),
  { id: "P01", art: "abteilung", funktion_id: "projekt_altlasten_steuer", rolle: "projektmanager", grund: "Abteilung der Funktion (P2): Projektmanagement." },
  { id: "P02", art: "abteilung", funktion_id: "ausschreibung_qm", rolle: "qm", grund: "Abteilung der Funktion (P2): Qualitätsmanagement." },
].map((x) => Object.freeze(x)));

export const VERTEILUNG_SCHRITTE = Object.freeze(VERTEILUNG_1204.filter((x) => x.art === "schritt"));

/** Les modèles APRÈS la liste (pur) : Träger et titre des étapes déplacées ; l'ancre d'Aufgabe d'une étape déplacée tombe
 *  (elle appartenait à l'ancienne fonction), Frist inchangée. Une étape qui n'est plus dans l'état « avant » : `abweichend`. */
export function verteilungAnwenden(modelle) {
  const nach = new Map(VERTEILUNG_SCHRITTE.map((x) => [`${x.ablauf_id}#${x.nr}`, x]));
  const abweichend = [];
  const liste = (Array.isArray(modelle) ? modelle : []).map((m) => {
    if (!m || !Array.isArray(m.schritte) || !m.schritte.some((st) => nach.has(`${m.id}#${st.nr}`))) return m;
    return { ...m, schritte: m.schritte.map((st) => {
      const x = nach.get(`${m.id}#${st.nr}`);
      if (!x) return st;
      if (st.funktion_id !== x.von || (st.titel !== undefined && st.titel !== x.titel_vorher)) { abweichend.push(x.id); return st; }
      const rest = { ...st }; delete rest.aufgabe_id;   // le lien vers l'Aufgabe de l'ancienne fonction tombe
      return { ...rest, funktion_id: x.nach, ...(st.titel !== undefined ? { titel: x.titel_nachher } : {}) };
    }) };
  });
  return { modelle: liste, abweichend };
}

/** Chiffres SANS simulation (comptage pur, léger) : étapes, Abläufe, Σ Frist, étapes de départ par fonction. */
export function verteilungStatisch(modelle) {
  const je = {};
  for (const m of Array.isArray(modelle) ? modelle : []) {
    if (!m || m.archiviert || m.archiviert_am || !Array.isArray(m.schritte)) continue;
    const fs = new Set();
    m.schritte.forEach((st, i) => {
      const f = st && st.funktion_id; if (!f) return;
      const z = (je[f] ||= { schritte: 0, ablaeufe: 0, fristSumme: 0, ersteSchritte: 0 });
      z.schritte += 1; z.fristSumme += Number(st.frist_werktage) || 0; if (i === 0) z.ersteSchritte += 1; fs.add(f);
    });
    for (const f of fs) je[f].ablaeufe += 1;
  }
  return je;
}

export const VERTEILUNG_TEXT = Object.freeze({
  titel: "Neue Verteilung der Aufgaben",
  einleitung: "18 Schritte wechseln die Funktion, damit die Einsatzleitung entlastet wird. Dazu: 2 Aufgaben ziehen um, 7 doppelte Aufgaben entfallen, 17 Vertretungen und 2 Abteilungen. Lohn bleibt, wo er ist; Geld bleibt auf Stufe 1.",
  simulieren: "Simulieren",
  uebernehmen: "Übernehmen",
  zuruecksetzen: "Zurücksetzen",
  rechnet: "Wird gerechnet …",
  vorher: "Vorher", nachher: "Nachher",
  spalte_schritte: "Schritte", spalte_last: "Last (Kaskade)", spalte_frist: "Fristen (Werktage)",
  abwesenheit_titel: "Wenn die Einsatzleitung fehlt",
  abwesenheit_ganz: "ganz weg: blockierte Schritte",
  abwesenheit_2wochen: "2 Wochen weg: wartende Schritte",
  schritte_titel: "Was wechselt",
  aufgaben_titel: "Aufgaben",
  vertretungen_titel: "Vertretungen",
  abteilungen_titel: "Abteilungen",
  grund_label: "Warum (Pflicht, 3–300 Zeichen)",
  grund_vorschlag: "Neue Verteilung laut Analyse vom 04.12 übernommen",
  frage_titel: "Neue Verteilung übernehmen?",
  frage_text: "Die Abläufe bekommen eine neue Version, die Einstufung der verschobenen Schritte wird mitgenommen, doppelte Aufgaben entfallen ab morgen, die Vertretungen gelten ab morgen. Laufende Abläufe behalten ihre Kopie. Alles lässt sich mit „Zurücksetzen“ rückgängig machen.",
  frage_ok: "Ja, übernehmen",
  zurueck_titel: "Verteilung zurücksetzen?",
  zurueck_text: "Der Stand von vorher kommt zurück: Abläufe, Einstufung, Aufgaben, Vertretungen und Abteilungen.",
  zurueck_ok: "Ja, zurücksetzen",
  uebernommen: "Übernommen.",
  zurueckgesetzt: "Zurückgesetzt.",
  erst_simulieren: "Bitte zuerst simulieren.",
  veraltet: "Inzwischen geändert — bitte neu laden und erneut simulieren.",
  nicht_passend: "Der Stand passt nicht mehr zur Liste — nichts geändert.",
  lohn: "Lohn: kein Schritt der Lohnabrechnung wechselt.",
  ausnahme: "Ausnahme",
  ohne_inhaber: "Ohne Hauptverantwortliche: keine Vertretung angelegt",
  version: "Version",
  gilt: "gilt",
  keine_daten: "Die Abläufe sind nicht geladen.",
});

const LESEN_NICHT = "Die Verteilung konnte nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const VERTEILUNG_DEMO_TEXT = "Die Verteilung ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancVerteilungClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: VERTEILUNG_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    return String(error.code) === "55000" && /Simulation/.test(String(error.message || "")) ? { ...f, simulation: true } : f;
  }
  return data;
}

export const verteilungRepository = Object.freeze({
  /** → { liste, stand, eintraege: [{ id, zustand }], versionen: [...], ohne_inhaber: [...], ab } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (sb) => sb.rpc("netz_verteilung_lesen", {})); },
  /** Übernehmen : la liste lue, le motif, le stand lu, le résumé chiffré de la simulation (avec ce stand). */
  uebernehmen({ vorschlag, grund, stand, simulation } = {}) {
    return aufruf(GESPEICHERT_NICHT, (sb) => sb.rpc("netz_verteilung_uebernehmen",
      { p_vorschlag: vorschlag || null, p_grund: grund || null, p_stand: stand || null, p_simulation: simulation || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; l'état d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (sb) => sb.rpc("netz_verteilung_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
