// ============================================================
//  PROJEKTIERUNG · SONDERFÄLLE · LES DONNÉES (paramètres sourcés, listes)
//
//  Même forme que regelwerk.js : { wert, einheit, min, max, quelle }.
//  Là où aucune source publique n'a pu être citée mot pour mot, le
//  paramètre n'a PAS de valeur : il se saisit, et le calcul lève un Hinweis.
//  Aucun calcul ici.
// ============================================================
import { PARAMETER_WEITERE } from "./weitereProjektierungen.js";

export const Q_OFFEN_BUE = "keine öffentliche Quelle mit Zahlenwert: Wert der betrieblichen Anordnung (Betra) bzw. des Infrastrukturbetreibers";
export const Q_EBO_11 = "Eisenbahn-Bau- und Betriebsordnung (EBO) § 11 Abs. 19: „Ein Bahnübergang, dessen technische Sicherung ausgefallen ist, muß – außer bei Hilfszügen nach § 40 Abs. 6 – durch Posten nach Absatz 11 gesichert werden.“ Abs. 11: „Der Posten hat die Wegebenutzer so lange durch Zeichen anzuhalten, bis das erste Eisenbahnfahrzeug etwa die Straßenmitte erreicht hat.“ (https://www.gesetze-im-internet.de/ebo/__11.html, gelesen über https://lxgesetze.de/ebo/11 am 16.11.2026; kein Zahlenwert für Zeit oder Postenzahl)";
export const Q_457 = "DGUV Regel 101-024, 4.5.7: „Die Sicherheitsfrist ist die Summe aus Räumzeit und Sicherheitszuschlag.“";
export const Q_455 = "DGUV Regel 101-024, 4.5.5: die Räumzeit „wird vom Unternehmer festgelegt“";
export const Q_456 = "DGUV Regel 101-024, 4.5.6 und 5.3.1: Räumzeit im nicht gesperrten Arbeitsgleis höchstens 20 s (Sicherungsposten) bzw. 30 s (ATWS)";
export const Q_459 = "DGUV Regel 101-024, 4.5.9 und Anhang 4 (Annäherungsstrecke aus Geschwindigkeit und Sicherheitsfrist)";
export const Q_3327 = "DGUV Regel 101-024, 3.3.26 und 3.3.27: grundsätzlich freischalten, sonst Schutzabstand zu unter Spannung stehenden Teilen nach Nennspannung (bis 1,5 kV: 1,0 m)";
export const Q_OFFEN_STROM = "keine öffentliche Quelle: Nennspannung, Abschaltung und Stromschienenabdeckungen nach den Regeln des Betreibers der Stromschiene, werden eingegeben";
export const Q_OFFEN_RANGIER = "keine öffentliche Quelle: Geschwindigkeit der Rangierfahrten und Ankündigung nach den örtlichen Regeln des Betreibers, werden eingegeben";
export const Q_OFFEN_WEICHE = "keine öffentliche Quelle: Geschwindigkeit je Fahrweg nach VzG/Betra (Weichenbauform), wird eingegeben";

/** @typedef {{wert:any, einheit?:string, min?:number, max?:number, quelle:string}} Parameter */
export const PARAMETER_SONDER = Object.freeze({
  // ── Bahnübergangsposten ─────────────────────────────────────────────
  /** Temps entre l'annonce et le Bü fermé ET dégagé : fixé par l'Anordnung, pas par ce module. */
  buepSchliesszeitS: { wert: null, einheit: "s", min: 1, max: 600, quelle: Q_OFFEN_BUE },
  /** Nombre de postes : fixé par l'Anordnung (voies, sens, vue) ; aucune règle chiffrée publique. */
  buepPosten: { wert: null, min: 1, max: 20, quelle: Q_OFFEN_BUE },
  // ── Weichenbereich ──────────────────────────────────────────────────
  weicheZweigVKmh: { wert: null, einheit: "km/h", min: 1, max: 280, quelle: Q_OFFEN_WEICHE },
  // ── Ohne seitlichen Sicherheitsraum ─────────────────────────────────
  // ── Rangierbetrieb ──────────────────────────────────────────────────
  /** Vitesse des manœuvres : règle locale de l'exploitant, se saisit. */
  rangierVKmh: { wert: null, einheit: "km/h", min: 1, max: 100, quelle: Q_OFFEN_RANGIER },
  // ── Stromschiene ────────────────────────────────────────────────────
  /** Tension de la Stromschiene : dépend du réseau, se saisit. */
  stromschieneNennspannungV: { wert: null, einheit: "V", min: 50, max: 1500, quelle: Q_OFFEN_STROM },
  /** Longueur d'un élément de couverture : dépend du matériel de l'exploitant, se saisit. */
  stromschieneAbdeckungElementM: { wert: null, einheit: "m", min: 0.1, max: 20, quelle: Q_OFFEN_STROM },
  ohneRaumRaeumzeitS: { wert: null, einheit: "s", min: 1, max: 600, quelle: Q_455 },
});

/** Moyens d'un poste de Bü : liste à cocher, sans quantité imposée (une pièce par poste coché). */
export const BUEP_MITTEL = Object.freeze([
  { id: "signalfahne", artikel: "Signalfahne rot-weiß" },
  { id: "handleuchte", artikel: "Handleuchte rot" },
  { id: "absperrung", artikel: "Absperrband oder Kette für den Bahnübergang" },
  { id: "warnkleidung", artikel: "Warnkleidung" },
  { id: "fernsprecher", artikel: "Fernsprecher oder Funkgerät zum Fahrdienstleiter" },
]);

export const OHNE_RAUM_ORTE = Object.freeze({ bruecke: "Brücke", bahnsteig: "Bahnsteig", stuetzmauer: "Stützmauer", sonstig: "sonstiger Engpass" });

/** Les blocs, dans l'ordre de l'écran. */
export const SONDER_BLOECKE = Object.freeze([
  { id: "buep", titel: "Bahnübergangsposten (BÜP)", quellen: [Q_EBO_11, Q_OFFEN_BUE, Q_459] },
  { id: "weiche", titel: "Arbeiten im Weichenbereich (mehrere Fahrwege)", quellen: [Q_457, Q_459, Q_OFFEN_WEICHE] },
  { id: "ohneRaum", titel: "Arbeitsstelle ohne seitlichen Sicherheitsraum", quellen: [Q_455, Q_456, Q_457, Q_459] },
  { id: "zwischenGleisen", titel: "Arbeiten zwischen Gleisen (Gleisabstand)", quellen: [PARAMETER_WEITERE.sicherheitsraumZwischenGleisenM.quelle] },
  { id: "rangier", titel: "Rangierbetrieb und Nebengleise", quellen: [Q_457, Q_459, Q_OFFEN_RANGIER] },
  { id: "stromschiene", titel: "Arbeiten an der Stromschiene (S-Bahn Berlin, Hamburg)", quellen: [Q_3327, Q_OFFEN_STROM] },
  { id: "selbstsicherung", titel: "Kleinstarbeitsstelle (bis drei Versicherte, Selbstsicherung)", quellen: [PARAMETER_WEITERE.kleingruppeMax.quelle, Q_459] },
]);
