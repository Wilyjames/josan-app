// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — LE FORMULAIRE PAPIER JOSAN, À
//  L'IDENTIQUE, DANS L'APP ET DANS LE PDF.
//
//  Ordre du propriétaire (18.11) : « le Übergabeprotokoll doit être EXACTEMENT
//  comme ça ; les mentions en bas du document doivent être exactes ». Et :
//  l'employé RECONNAÎT avoir son Führerschein physique sur lui, sans
//  Fahrverbot, et répond de la propreté et des Schäden.
//
//  CLÉ NEUVE, ÉTEINTE, SÉPARÉE : `fuhrpark:protokoll_josan_formular`.
//   AUS : la saisie d'aujourd'hui, inchangée ; `protokollAnlegen` ne demande
//     rien de plus.
//   AN : la feuille suit le formulaire papier (6 rubriques) ; la signature est
//     REFUSÉE tant que les cases obligatoires ne sont pas cochées — au bouton
//     ET dans `protokollAnlegen` (repository.js) ; le protocole porte un champ
//     NEUF `formular` (version du texte, confirmations, heure) : on ajoute, on
//     ne réécrit rien. Les protocoles anciens, sans ce champ, restent valides.
//
//  Le texte fait foi dans docs/fuhrpark/uebergabeprotokoll-referenz-1118.txt ;
//  le banc compare ces constantes à ce fichier caractère par caractère.
//  Fiche : docs/schalter/fuhrpark-protokoll-josan-formular.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const JOSAN_FORMULAR_SCHALTER = "fuhrpark:protokoll_josan_formular";
export const FORMULAR_VERSION = "josan-uep-2026-11";

let forciert = null;
export function josanFormularAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(JOSAN_FORMULAR_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement. */
export function josanFormularSetzen(an) { forciert = an == null ? null : !!an; }

export const KOPF = Object.freeze({
  firma: "Josan GmbH",
  adresse: "Werner-von-Siemens-Str. 2 | 64319 Pfungstadt",
  kontakt: "dispo@josan-gmbh.de | josan-bahnbetrieb.de",
});

export const TITEL = Object.freeze({ uebernahme: "Fahrzeug-Übergabeprotokoll", rueckgabe: "Fahrzeug-Rückgabeprotokoll" });
export const UNTERTITEL = "Dokumentation der Übergabe eines Firmenfahrzeugs an Mitarbeitende";

/** « bei Übergabe » devient « bei Rückgabe » dans les intitulés 2 et 3 (ordre M6). */
const beiArt = (txt, art) => (art === "rueckgabe" ? txt.replace("bei Übergabe", "bei Rückgabe") : txt);

export const ABSCHNITT_1 = Object.freeze({
  titel: "Angaben zur Übergabe",
  datum: "Übergabedatum / Uhrzeit", ort: "Übergabeort", rueckgabe: "Geplantes Rückgabedatum / Uhrzeit",
  empfaenger: "Empfangende Person / Mitarbeiter", uebergeber: "Übergebende Person",
});
export const ABSCHNITT_2 = Object.freeze({
  titel: "Fahrzeugangaben",
  kennzeichen: "Kennzeichen", modell: "Hersteller / Modell", km: "Kilometerstand bei Übergabe",
  fin: "Fahrzeug-Ident.-Nr. (optional)", tank: "Tankstand / Ladestand", schluessel: "Schlüsselanzahl",
});
/** Les cinq crans, dans l'ordre du papier ; la valeur est celle du module (TANKSTAND). */
export const TANK_KRANZ = Object.freeze([["leer", "Leer"], ["1/4", "1/4"], ["1/2", "1/2"], ["3/4", "3/4"], ["voll", "Voll"]]);

export const ABSCHNITT_3 = Object.freeze({
  titel: "Fahrzeugzustand bei Übergabe",
  hinweis: "Bitte ankreuzen. Vorschäden und Mängel unten sowie in der Schadensskizze genau markieren.",
});
export const ZUSTAND_STUFEN = Object.freeze([["ok", "in Ordnung"], ["mangel", "Mangel"], ["nicht_geprueft", "nicht geprüft"]]);
export const ZUSTAND_ZEILEN = Object.freeze([
  ["karosserie", "Karosserie / Lack"], ["scheiben", "Scheiben / Spiegel"], ["reifen", "Reifen / Felgen"],
  ["beleuchtung", "Beleuchtung / Blinker"], ["innenraum", "Innenraum / Sauberkeit"], ["warnleuchten", "Sichtbare Warnleuchten"],
]);

export const ABSCHNITT_4 = Object.freeze({ titel: "Übergebene Schlüssel, Unterlagen und Ausstattung" });
export const AUSSTATTUNG = Object.freeze([
  ["schluessel", "Fahrzeugschlüssel / Ersatzschlüssel"], ["tankkarte", "Tankkarte / Ladekarte"],
  ["zulassung", "Zulassungsbescheinigung Teil I"], ["warnweste", "Warnwesten / Warndreieck / Verbandkasten"],
]);
export const ZULASSUNG_ART = Object.freeze([["original", "Original"], ["kopie", "Kopie"]]);

export const ABSCHNITT_5 = Object.freeze({
  titel: "Vorschäden, Fehlteile oder sonstige Bemerkungen",
  keine: "Keine sichtbaren Vorschäden festgestellt", dokumentiert: "Schäden dokumentiert / Fotos beigefügt",
});

export const ABSCHNITT_6 = Object.freeze({
  titel: "Haftung bei Schäden und Bestätigung",
  haftung: "Unfälle und Schäden sind unverzüglich der Josan GmbH zu melden; Reparaturen bedürfen der vorherigen Freigabe. Für schuldhaft verursachte Unfall- und Reparaturkosten gilt die gesetzliche Arbeitnehmerhaftung: keine Haftung bei leichtester Fahrlässigkeit, anteilige Haftung bei mittlerer Fahrlässigkeit und grundsätzlich volle Haftung bei grober Fahrlässigkeit oder Vorsatz.",
  sauberkeitFett: "Sauberkeit bei Übergabe und Rückgabe:",
  sauberkeit: " Das Fahrzeug wird sauber übergeben und ist bei Rückgabe innen und außen sauber sowie frei von Abfällen und persönlichen Gegenständen zurückzugeben.",
  fuehrerscheinFett: "Führerschein:",
  fuehrerschein: " Die empfangende Person bestätigt, eine gültige Fahrerlaubnis der erforderlichen Klasse zu besitzen und den Führerschein im Original bei sich zu führen. Es besteht weder ein Fahrverbot noch ein Entzug der Fahrerlaubnis. Ein Fahrverbot, ein Entzug oder der Verlust des Führerscheins ist der Josan GmbH unverzüglich zu melden; das Fahrzeug darf dann nicht geführt werden.",
  schluss: "Das oben bezeichnete Fahrzeug wurde im dokumentierten Zustand mit den angekreuzten Gegenständen übergeben. Die unterzeichnenden Personen bestätigen die Angaben zum Zeitpunkt der Übergabe.",
});
export const UNTERSCHRIFTEN = Object.freeze({ uebergeber: "Unterschrift übergebende Person", empfaenger: "Unterschrift empfangende Person" });
export const FUSS = "Josan GmbH · Fahrzeugverwaltung · Übergabeprotokoll";

/** Les cases OBLIGATOIRES avant la signature, dans l'ordre du propriétaire. */
export const BESTAETIGUNGEN = Object.freeze([
  ["fuehrerschein", "Führerschein im Original dabei, kein Fahrverbot"],
  ["sauberkeit", "Sauberkeit gelesen"],
  ["haftung", "Haftung bei Schäden gelesen"],
]);

/** Les cases exigées pour un geste : les trois à l'Übernahme ; à la Rückgabe,
 *  la personne qui rend ne reçoit pas de véhicule, le Führerschein ne se
 *  confirme donc pas — Sauberkeit et Haftung, oui. */
export function pflichtBestaetigungen(art) {
  return art === "rueckgabe" ? ["sauberkeit", "haftung"] : ["fuehrerschein", "sauberkeit", "haftung"];
}

/** Les intitulés d'une rubrique selon le geste (« bei Übergabe » → « bei Rückgabe »). */
export function titelFuer(art) {
  return {
    titel: TITEL[art === "rueckgabe" ? "rueckgabe" : "uebernahme"],
    km: beiArt(ABSCHNITT_2.km, art),
    zustand: beiArt(ABSCHNITT_3.titel, art),
  };
}

const s = (x) => String(x == null ? "" : x).trim();

/** Le refus (une phrase allemande) ou null. Jugé sous AN, au bouton ET à la
 *  porte du dépôt. `f` = l'objet `formular` envoyé avec le protocole. */
export function formularFehler(art, f) {
  if (!f || typeof f !== "object") return "Bitte das Übergabeprotokoll vollständig ausfüllen und die Bestätigungen ankreuzen";
  if (s(f.version) !== FORMULAR_VERSION) return "Veraltete Fassung des Übergabeprotokolls — bitte neu öffnen";
  const b = f.bestaetigt || {};
  const fehlt = pflichtBestaetigungen(art).filter((k) => b[k] !== true);
  if (fehlt.length) return "Bitte alle Bestätigungen ankreuzen: " + fehlt.map((k) => BESTAETIGUNGEN.find((x) => x[0] === k)[1]).join(" · ");
  for (const [k] of ZUSTAND_ZEILEN) {
    const v = f.zustand && f.zustand[k];
    if (!ZUSTAND_STUFEN.some((x) => x[0] === v)) return "Fahrzeugzustand: jede Zeile ankreuzen (in Ordnung, Mangel oder nicht geprüft)";
  }
  if (f.zustand && Object.values(f.zustand).includes("mangel") && !s(f.bemerkungen) && !f.schaedenDokumentiert)
    return "Mangel angekreuzt — bitte unter „Vorschäden, Fehlteile oder sonstige Bemerkungen“ beschreiben";
  return null;
}

/** L'objet `formular` à poser sur le protocole : seulement les champs connus,
 *  nettoyés, plus la version et l'heure des confirmations. */
export function formularSauber(f, jetztIso = new Date().toISOString()) {
  const x = f || {};
  const b = x.bestaetigt || {};
  const zustand = {};
  for (const [k] of ZUSTAND_ZEILEN) if (ZUSTAND_STUFEN.some((z) => z[0] === (x.zustand || {})[k])) zustand[k] = x.zustand[k];
  const ausstattung = {};
  for (const [k] of AUSSTATTUNG) ausstattung[k] = !!(x.ausstattung || {})[k];
  return {
    version: FORMULAR_VERSION,
    bestaetigt: Object.fromEntries(BESTAETIGUNGEN.map(([k]) => [k, b[k] === true])),
    bestaetigtUm: jetztIso,
    uebergabeort: s(x.uebergabeort) || "Betrieb",
    rueckgabeGeplant: s(x.rueckgabeGeplant) || null,
    uebergeber: s(x.uebergeber) || null,
    empfaenger: s(x.empfaenger) || null,
    modell: s(x.modell) || null,
    fin: s(x.fin) || null,
    schluesselAnzahl: Number.isFinite(+x.schluesselAnzahl) && s(x.schluesselAnzahl) !== "" ? Math.max(0, Math.round(+x.schluesselAnzahl)) : null,
    zustand,
    ausstattung,
    zulassungArt: ZULASSUNG_ART.some((z) => z[0] === x.zulassungArt) ? x.zulassungArt : null,
    bemerkungen: s(x.bemerkungen) || null,
    keineVorschaeden: !!x.keineVorschaeden,
    schaedenDokumentiert: !!x.schaedenDokumentiert,
    unterschriftUebergeberId: s(x.unterschriftUebergeberId) || null,
    skizzeId: s(x.skizzeId) || null,
  };
}

/** Le texte « Zustand » de l'ancien champ, écrit à partir des cases : le
 *  contrôle d'aujourd'hui (`protokollFehler`) reste juge, et la liste des
 *  protocoles le lit comme avant. */
export function zustandText(f) {
  const z = (f && f.zustand) || {};
  return ZUSTAND_ZEILEN.map(([k, l]) => `${l}: ${(ZUSTAND_STUFEN.find((x) => x[0] === z[k]) || [null, "—"])[1]}`).join("; ");
}
