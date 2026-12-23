// ============================================================
//  03.11.2026 · MATERIAL UND MATERIAL-QR — DIE BEREICHE.
//  Inhaber : « restructure et optimise le module matériel et matériel QR
//  sans rien oublier … toutes les fonctions … premium, beau ».
//  Material trug acht Reiter in einer Reihe (dazu « Ausgabe · Rückgabe »
//  als Chip daneben), Material-QR sechs. Sie werden nach Arbeit gebündelt ;
//  KEIN Reiter fällt weg, keiner wird umbenannt (n°60) : jeder `seg`/`tab`
//  gehört genau einem Bereich (Banc : material-bereiche.test.js).
// ============================================================
import { standardJetzt } from "../standardwerte/jetzt.js"; import { lagerInventar } from "./logic.js";   // BA-05 · C4 : le badge compte comme le tableau

export const MAT_BEREICHE = Object.freeze([
  { id: "planung", icon: "plan", titel: "Planung & Ausgabe", unter: "Material je Baustelle und Tag planen, ausgeben und zurücknehmen.", segs: ["woche", "ar"] },
  { id: "lager", icon: "box", titel: "Lager & Bestand", unter: "Bestand, Radar und der Abgleich mit dem Lager.", segs: ["bestand", "abgleich"] },
  { id: "analyse", icon: "chart", titel: "Lage & Verbrauch", unter: "Wo das Material ist, was verbraucht wird, was es kostet.", segs: ["verbrauch", "lage"] },
  { id: "verfolgung", icon: "qr", titel: "QR-Verfolgung & Verlauf", unter: "Scans, Bewegungen und der Verlauf jeder Position.", segs: ["verfolgung", "verlauf"] },
  // 10.11.2026 · Proprietaire : « le matériel qu'on prend parfois ne nous appartient pas » — le matériel LOUÉ,
  // ses coûts et son retour au loueur (miete.js). Un Bereich NEUF ; aucun des huit Reiter ne bouge.
  { id: "miete", icon: "vertrag", titel: "Mietmaterial", unter: "Gemietetes Material: Kosten, Nutzungsdauer und Rückgabe an den Vermieter.", segs: ["miete"] },
]);

export const MAT_REITER_LABEL = Object.freeze({
  woche: "Woche (bearbeiten)", ar: "Ausgabe · Rückgabe", bestand: "Bestand & Radar", abgleich: "Lager-Abgleich",
  verbrauch: "Material-Lage mit Verbrauch", lage: "Lage & Analyse", verfolgung: "QR-Verfolgung", verlauf: "Verlauf",
  miete: "Mietmaterial",
});

export const MATQR_BEREICHE = Object.freeze([
  { id: "ueberblick", icon: "cockpit", titel: "Überblick", unter: "Material je Baustelle, Echtzeit, offene Rückgaben, der Bericht.", segs: ["uebersicht", "bericht"] },
  { id: "pruefen", icon: "waage", titel: "Prüfen & Entscheiden", unter: "Rückgaben prüfen, Vorschläge des Radars annehmen.", segs: ["pruefung", "vorschlaege"] },
  { id: "archiv", icon: "verlauf", titel: "Journal & Artikel", unter: "Jede Bewegung im Journal, die Artikel und ihre QR-Codes.", segs: ["journal", "artikel"] },
]);

export const MATQR_REITER_LABEL = Object.freeze({
  uebersicht: "Übersicht", bericht: "Bericht", pruefung: "Prüfung", vorschlaege: "Vorschläge", journal: "Journal", artikel: "Artikel",
});

/** Rückgaben, die auf Prüfung warten. */
export const rueckgabenInPruefung = (rueckgaben) => (Array.isArray(rueckgaben) ? rueckgaben : []).filter((r) => r && r.status === "pruefung").length;

/** Artikel unter ihrem Mindestbestand (nur wo ein Mindestbestand gesetzt ist).
 *  BA-05 · C4 : mit `bewegungen` zählt das Abzeichen das VERFÜGBARE, genau wie die
 *  Tabelle (`lagerInventar(…, { bewegungen }).unterMindest`). Bestand 12, Mindest 6 und
 *  8 draußen : die Tabelle sagt 1, das Abzeichen sagte 0. Ohne `bewegungen` bleibt der
 *  alte, rohe Bestand — kein Aufrufer verliert seinen Wert. */
export const artikelUnterMindest = (inventar, bewegungen = null) => {
  const liste = (Array.isArray(inventar) ? inventar : []).filter((a) => a && (Number(a.mindest) > 0 || (Array.isArray(bewegungen) && a.mindest == null && standardJetzt())));   // W8 : sans Mindestbestand propre, le Standardwert
  if (!Array.isArray(bewegungen)) return liste.filter((a) => Number(a.bestand) < Number(a.mindest)).length;
  return lagerInventar(liste, [], { bewegungen }).filter((z) => z.unterMindest).length;
};
