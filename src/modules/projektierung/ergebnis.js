// ============================================================
//  PROJEKTIERUNG · CE QUE L'ÉCRAN DE RÉSULTAT SAIT, HORS DE SES COMPOSANTS
//
//  17.11.2026 · « on met un PDF, on télécharge le résultat, on voit tout ».
//  Ici, sans React : les octets de la feuille (ceux du dessin montré à
//  l'écran et du téléchargement), la remise d'un fichier au navigateur, la
//  liste des fonctions du module avec leur phrase, et ce à quoi le module
//  est relié dans l'app.
// ============================================================
import { blattPdf } from "./blatt.js";
import { lageplanAnlage } from "./blattLageplan.js";
import { bedarfListen } from "./dossierPdfTeile.js";
import { qualifikationVon } from "./planKontrolle.js";
import { dateiAusgeben } from "../../lib/dateiAusgabe.js";

/** Les octets de la feuille : les mêmes que « Blatt als PDF ». */
export async function blattBytes(pdfLib, { dossier, plan, datei, angaben }) {
  const planBytes = datei && typeof datei.arrayBuffer === "function" ? await datei.arrayBuffer() : null;
  const lageplan = { planBytes, anlage: lageplanAnlage(dossier.modell, (dossier.zeichnungen || {})[0]), zeichnungen: dossier.zeichnungen || null };
  return blattPdf(pdfLib, plan.blaetter, { ...angaben, handschalter: (dossier.optionen || {}).handschalter, werte: (plan.regelwerk || {}).werte, lageplan });
}

/** Remet un fichier au navigateur sous son nom : un vrai téléchargement, pas un onglet.
 *  MOBIL-B (30.11.2026) : par la porte de sortie commune (`lib/dateiAusgabe.js`) —
 *  au téléphone la fenêtre de partage (« In Dateien sichern »), au bureau le même
 *  lien `download` qu'hier, synchrone. Mêmes octets, même nom. */
export function dateiSpeichern(bytes, name, { type = "application/pdf" } = {}) {
  return dateiAusgeben({ bytes, type, name });
}

/** MOBIL-B (30.11.2026) — Le PDF « à voir » (les boutons « … als PDF »), fabriqué
 *  APRÈS un `await`. Hier : `window.open(url, "_blank", "noopener")`, que la PWA
 *  iOS refuse sans un mot après l'attente (et `noopener` rendait `null` même au
 *  succès : aucun repli). Maintenant la porte commune : partage au téléphone,
 *  sinon le lecteur intégré ; au bureau l'onglet d'hier, et le lecteur si le
 *  navigateur le bloque. */
export function pdfZeigen(bytes, name) {
  return dateiAusgeben({ bytes, type: "application/pdf", name: name || "Projektierung.pdf", ansehen: true });
}

/** Ce à quoi la Projektierung est reliée dans l'app. `ziel` : une vue de la coque ; `seg` : un écran du module. */
export function verbindungen({ schichten = 0, geprueft = false } = {}) {
  return [
    { id: "wochenplan", titel: "Wochenplan", ziel: { view: "plan" }, knopf: "Wochenplan öffnen",
      stand: schichten === 0 ? "keine Schicht nennt diesen Plan" : schichten === 1 ? "1 Schicht nennt diesen Plan" : `${schichten} Schichten nennen diesen Plan`,
      satz: "Eine Schicht entsteht aus dem Sicherungsplan. Jede Schicht, die ihn nennt, wird gegen ihn geprüft; das Ergebnis steht auch in der Schicht selbst." },
    { id: "material", titel: "Material", seg: "bedarf", knopf: "Material in die Schichten schreiben",
      satz: "Der Materialbedarf der Projektierung wird in die Schichten des Wochenplans geschrieben. Die Kontrolle vergleicht danach, was eingetragen ist." },
    { id: "personal", titel: "Personal und Qualifikationen", seg: "personal", knopf: "Personal je Schicht ansehen",
      satz: "Die Nachweise des gesetzten Personals kommen aus dem Qualifikationsregister. Fehlt ein gültiger Nachweis, meldet die Kontrolle eine Abweichung." },
    { id: "dokumente", titel: "Dokumente des Hauses", ziel: { view: "datencenter" }, knopf: "Datencenter öffnen",
      stand: geprueft ? "" : "erst nach der Planprüfung",
      satz: "Das ausgegebene Dossier wird im Dokumentenregister abgelegt und hängt an den Schichten, die den Plan nennen." },
    { id: "erinnerungen", titel: "Benachrichtigungen", ziel: { view: "lage" }, knopf: "Lage öffnen",
      satz: "Die Disposition wird erinnert, wenn eine Schicht einen Plan ohne geprüfte Projektierung nennt, wenn ein Dossier auf die Planprüfung wartet oder ein Plan abläuft." },
    { id: "verlauf", titel: "Protokoll", seg: "dossier", knopf: "Verlauf des Dossiers",
      satz: "Jeder Schritt am Dossier und jede aus dem Plan angelegte Schicht steht mit Name und Zeit im Protokoll." },
  ];
}

/** Les fonctions, groupées par ce qu'on veut faire. `segs` : les écrans du module (ProjektierungBereich). */
export const FUNKTIONEN = Object.freeze([
  { titel: "Projektierung im Einzelnen", segs: ["blatt", "tabelle", "system", "handschalter", "lageplan", "weitere", "fa", "fa1"] },
  { titel: "Sicherungsplan", segs: ["angaben", "lesebericht", "betra"] },
  { titel: "Wochenplan, Personal, Material", segs: ["abgleich", "wochenplan", "bedarf", "einweisung"] },
  { titel: "Ausgabe und Weitergabe", segs: ["unterschrift", "pdf", "austausch", "versionen"] },
  { titel: "Nachvollziehen", segs: ["rechenweg", "parameter", "pruefliste", "regeln"] },
  { titel: "Technik", segs: ["aufbau", "akustik", "streckenband", "sonder", "lf"] },
  { titel: "Haus", segs: ["hausregeln", "kalkulation", "lffrei"] },
]);

/** Ce que fait chaque fonction, en une phrase. */
export const FUNKTION_SATZ = Object.freeze({
  blatt: "Die Werte des Projektierungsblatts ansehen und einzelne Angaben von Hand setzen.",
  tabelle: "Tabelle 3.1: wie die Annäherungsstrecke je Gleis ermittelt wurde.",
  system: "Hersteller und Warnsystem wählen, Stückliste des Systems.",
  handschalter: "Einschaltstellen und Ausschaltstellen der Sicherungsposten festlegen.",
  lageplan: "Warngeber, Zentrale und Posten in den Lageplan des Sicherungsplans einzeichnen.",
  weitere: "Die übrigen Sicherungsmaßnahmen des Plans projektieren.",
  fa: "Feste Absperrung: Länge und Material.",
  fa1: "Abschnitt 1 für den Auf- und Abbau der Festen Absperrung vorbereiten, ändern, kopieren und als PDF ausgeben.",
  angaben: "Jede Angabe des Sicherungsplans von Hand berichtigen oder ergänzen: was das PDF nicht hergibt oder falsch angibt.",
  lesebericht: "Was aus dem PDF gelesen wurde, Feld für Feld, und was unklar blieb.",
  betra: "Betra und La einlesen und mit dem Sicherungsplan abgleichen.",
  wochenplan: "Schichten aus dem Plan anlegen, jede Schicht prüfen, Felder in den Wochenplan übernehmen.",
  bedarf: "Reserve und Mengen setzen, Material auf die Schichten verteilen und in den Wochenplan schreiben.",
  abgleich: "Vor Schichtbeginn: Passt die eingeteilte Besetzung zum Sicherungsplan? Anzahl, Funktionen, gültige Qualifikationen.",
  einweisung: "Die Einweisung der Schichten als Unterlage.",
  unterschrift: "Firma, Name und Datum eintragen und direkt am Telefon oder am Rechner unterschreiben.",
  pdf: "Das Dossier als PDF, mit Auswahl der Teile.",
  austausch: "Ein Dossier als Datei weitergeben oder übernehmen.",
  versionen: "Was sich gegenüber der vorigen Version geändert hat.",
  rechenweg: "Schritt für Schritt, wie jede Zahl entstanden ist.",
  parameter: "Alle Werte der Berechnung, mit Herkunft und Quelle.",
  pruefliste: "Die Prüfliste vor der Freigabe.",
  regeln: "Die Rechenregeln dieses Dossiers und ihre Quellen.",
  aufbau: "Aufstellplan und Protokolle des Warnsystems.",
  akustik: "Der Warnsignalpegel entlang des Warnbereichs.",
  streckenband: "Das Streckenband der Arbeitsstelle, maßstäblich.",
  sonder: "Sonderfälle der Sicherung.",
  lf: "Lf-Signalisierung zu diesem Plan.",
  hausregeln: "Die Rechenregeln des Hauses und die KI-Hilfe einstellen.",
  kalkulation: "Die Kosten der Sicherung kalkulieren.",
  lffrei: "Eine Lf-Signalisierung ohne Sicherungsplan berechnen.",
});

/** Les deux listes, prêtes pour l'écran : le personnel avec sa qualification, le matériel par famille. */
export function personalMaterial(bedarf) {
  const { personal, material } = bedarfListen(bedarf && bedarf.personal, bedarf && bedarf.material);
  const rollen = ((bedarf && bedarf.personal && bedarf.personal.rollen) || []);
  const personen = personal.map((r) => ({ ...r, mindestens: Boolean((rollen.find((x) => x.rolle === r.rolle) || {}).mindestens), qualifikation: qualifikationVon(r.rolle) }));
  const familien = [];
  for (const x of material) {
    let f = familien.find((y) => y.familie === x.familie);
    if (!f) { f = { familie: x.familie, titel: x.titel, positionen: [] }; familien.push(f); }
    f.positionen.push(x);
  }
  const summe = personen.reduce((a, r) => a + (r.anzahl || 0), 0);
  return {
    personen, familien,
    koepfe: { zahl: summe, mindestens: personen.some((r) => r.mindestens || r.offen || r.anzahl == null) },
    positionen: material.length, offen: material.filter((x) => x.offen).length,
  };
}

/** Le mot de l'état de CE QUI SORT (ausgabeStatus.js), pour l'écran. */
export const STAND_WORT = Object.freeze({ entwurf: "Entwurf", zur_pruefung: "zur Planprüfung", vollstaendig: "Planung abgeschlossen", geprueft: "geprüft", exportiert: "geprüft und ausgegeben" });
export const standWort = (status) => STAND_WORT[status] || STAND_WORT.entwurf;

/**
 * Le dernier dossier ouvert, retenu le temps de la session du navigateur : après un détour par
 * le Wochenplan (« Wochenplan öffnen »), le module se rouvre sur lui et non sur la liste.
 * Seul l'identifiant est gardé ; « Alle Projektierungen » l'efface.
 */
const OFFEN_SCHLUESSEL = "projektierung:offen";
export const letzteProjektierung = Object.freeze({
  merken(id) { try { if (id) globalThis.sessionStorage.setItem(OFFEN_SCHLUESSEL, String(id)); else globalThis.sessionStorage.removeItem(OFFEN_SCHLUESSEL); } catch { /* sans stockage : la liste s'ouvre, comme avant */ } },
  lesen() { try { return globalThis.sessionStorage.getItem(OFFEN_SCHLUESSEL) || null; } catch { return null; } },
});
