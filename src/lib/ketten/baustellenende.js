// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §6 (Wortlaut 368 ; 268, 290, 340) — LA CHAÎNE DE
//  FIN DE CHANTIER.
//
//  « La même logique s applique à une fin de chantier : retours LN, matériel
//  rendu, logement terminé, pièces manquantes et clôture à préparer. »
//
//  LA MÊME LOGIQUE, DONC LA MÊME MÉCANIQUE. Une définition comme celle de
//  l absence (`ketteDefinition`), passée à la même porte (`kettenRepository`),
//  avec le même oui tracé par étape et le même rang. Rien n est réécrit.
//
//  CINQ ÉTAPES, CINQ RESPONSABLES. Chaque étape pose UNE tâche, avec son
//  contexte, chez qui en répond ; la chaîne ne rend aucun LN, ne reprend aucun
//  matériel, ne ferme aucun logement. Chacun le fait par SA porte, avec SON
//  droit (`zielTor`). Le dossier ne se ferme que quand les cinq ont répondu :
//  « Le dossier se termine lorsque les conditions annoncées sont réellement
//  satisfaites. » Poser les tâches ne ferme rien.
// ============================================================
import { ketteDefinition } from "./kette.js";

export const KETTE_BAUSTELLENENDE = "baustellenende";

/** Les cinq conditions que le dossier attend : chacune est la réponse d un
 *  responsable à SA tâche (le porteur dit `erledigt`, le poseur `geprueft`). */
export const BEDINGUNG_ENDE = Object.freeze({
  ln_abgeschlossen: "ln_abgeschlossen",
  material_zurueck: "material_zurueck",
  unterkunft_beendet: "unterkunft_beendet",
  unterlagen_vollstaendig: "unterlagen_vollstaendig",
  abschluss_vorbereitet: "abschluss_vorbereitet",
});

const aufgabe = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
  nr, code,
  label: "kette.schritt." + code,
  wirkung: "kette.wirkung." + code,
  tor: "todoRepository.todoSpeichern",
  zielTor,
  bereich: "koordination",
  // Une tâche posée se retire (`todoLoeschen` avec son motif) : l étape est
  // réversible, et son effet n engage personne d autre.
  umkehrbar: true,
  zugewiesen: true,
  traeger,
  vorbedingungen: [],
  bedingungCode: bedingung,
  ...extra,
});

export const BAUSTELLENENDE_KETTE = ketteDefinition({
  code: KETTE_BAUSTELLENENDE,
  label: "kette.baustellenende.titel",
  schritte: [
    // Le LN d abord : c est ce qui empêche le plus souvent de clore, et c est
    // l étape que le bouton nomme (une chaîne a exactement un noyau).
    aufgabe(1, "ln_abschliessen", "lnb", "LN-Postfach", BEDINGUNG_ENDE.ln_abgeschlossen, { kern: true }),
    aufgabe(2, "material_zuruecknehmen", "material", "materialRepository.rueckgabe", BEDINGUNG_ENDE.material_zurueck),
    aufgabe(3, "unterkunft_beenden", "unterkunft", "unterkunftRepository", BEDINGUNG_ENDE.unterkunft_beendet),
    aufgabe(4, "unterlagen_nachfordern", "verwaltung", "verwaltungRepository", BEDINGUNG_ENDE.unterlagen_vollstaendig),
    aufgabe(5, "abschluss_vorbereiten", "teamleiter", "Akte", BEDINGUNG_ENDE.abschluss_vorbereitet),
  ],
});

/** Les titres des tâches, par étape : ce que le responsable lit dans sa liste. */
export const BAUSTELLENENDE_AUFGABE = Object.freeze({
  ln_abschliessen: "Leistungsnachweise der Baustelle abschließen",
  material_zuruecknehmen: "Material der Baustelle zurücknehmen",
  unterkunft_beenden: "Unterkunft der Baustelle beenden",
  unterlagen_nachfordern: "Fehlende Unterlagen der Baustelle nachfordern",
  abschluss_vorbereiten: "Abschluss der Baustelle vorbereiten",
});
