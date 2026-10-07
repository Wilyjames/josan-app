// ============================================================
//  07.10.2026 · SMART v2, LOT J PARTIE 2 (clause 385) — LA CHAÎNE DE
//  L'ENTRÉE D'UNE PERSONNE.
//
//  « Nimm Adel auf » : les Stammdaten, les Pflichtdokumente, les quatorze
//  Unterweisungen, le compte d'app à inviter, et « planbar » à la fin. Le
//  squelette est la procédure « mitarbeiter_aufnehmen » de l'Assistent
//  (lib/assistent/prozeduren.js) ; la chaîne y ajoute ce que la procédure
//  n'avait pas : une tâche chez chaque responsable, et le compte à inviter.
//
//  MÊME MÉCANIQUE que la fin de chantier : des tâches posées, chacune avec la
//  porte que son responsable franchira (`zielTor`) et son droit. L'invitation
//  passe par la porte du serveur (`admin-accounts`) et le droit
//  `darfMitarbeiterEinladen` : la chaîne ne la fait pas, elle la confie.
//
//  CE QUI SE LIT AVANT LE OUI (`aufnahmeLage`, pur) : les manques de planbar
//  tels que la Verwaltung les juge (`maPlanbar` de modules/verwaltung). La
//  chaîne ne recalcule aucun droit de planifier.
// ============================================================
import { ketteDefinition } from "./kette.js";

export const KETTE_AUFNAHME = "aufnahme";

export const BEDINGUNG_AUFNAHME = Object.freeze({
  stammdaten_angelegt: "stammdaten_angelegt",
  pflichtdokumente_vollstaendig: "pflichtdokumente_vollstaendig",
  unterweisungen_zugewiesen: "unterweisungen_zugewiesen",
  konto_eingeladen: "konto_eingeladen",
  planbar: "planbar",
});

const aufgabe = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
  nr, code,
  label: "kette.schritt." + code,
  wirkung: "kette.wirkung." + code,
  tor: "todoRepository.todoSpeichern",
  zielTor,
  bereich: "koordination",
  umkehrbar: true,
  zugewiesen: true,
  traeger,
  vorbedingungen: [],
  bedingungCode: bedingung,
  ...extra,
});

export const AUFNAHME_KETTE = ketteDefinition({
  code: KETTE_AUFNAHME,
  label: "kette.aufnahme.titel",
  schritte: [
    aufgabe(1, "stammdaten_anlegen", "verwaltung", "Stammdaten · Mitarbeiter",
      BEDINGUNG_AUFNAHME.stammdaten_angelegt, { kern: true }),
    aufgabe(2, "pflichtdokumente_einholen", "verwaltung", "verwaltungRepository · Dokumente & Scheine",
      BEDINGUNG_AUFNAHME.pflichtdokumente_vollstaendig),
    aufgabe(3, "unterweisungen_zuweisen", "verwaltung", "verwaltungRepository.schulungSpeichern",
      BEDINGUNG_AUFNAHME.unterweisungen_zugewiesen),
    // L'INVITATION NE SE REPREND PAS : un courrier parti est parti. La tâche,
    // elle, se retire ; c'est le geste de l'assigné qui est irréversible, et
    // la prévisualisation le dit AVANT le oui (`zielUnumkehrbar`).
    aufgabe(4, "konto_einladen", "master", "admin-accounts (darfMitarbeiterEinladen)",
      BEDINGUNG_AUFNAHME.konto_eingeladen,
      { zielUnumkehrbar: "Eine verschickte Einladung lässt sich nicht zurückholen; sie läuft ab oder wird ersetzt." }),
    aufgabe(5, "planbar_pruefen", "einsatzleiter", "modules/verwaltung/logic.js#maPlanbar",
      BEDINGUNG_AUFNAHME.planbar),
  ],
});

export const AUFNAHME_AUFGABE = Object.freeze({
  stammdaten_anlegen: "Stammdaten der neuen Person anlegen",
  pflichtdokumente_einholen: "Pflichtdokumente der neuen Person einholen",
  unterweisungen_zuweisen: "Unterweisungen der neuen Person zuweisen",
  konto_einladen: "App-Zugang der neuen Person einladen",
  planbar_pruefen: "Planbarkeit der neuen Person prüfen",
});

/**
 *  CE QUE LA CHAÎNE SAIT AVANT LE OUI — pur.
 *  @param planbar la sortie de `maPlanbar` pour cette personne, ou `null`
 *                 (non lue) ; on n'en lit que son verdict et ses manques.
 */
export function aufnahmeLage({ planbar = null } = {}) {
  // LA FORME DU PRODUCTEUR, lue chez lui (`maPlanbar` rend
  // `{ planbar, gruende, gesperrteFunktionen, alleFunktionen }`) : aucun nom
  // de champ supposé.
  if (!planbar || typeof planbar !== "object" || typeof planbar.planbar !== "boolean")
    return { gelesen: false, planbar: null, gruende: [], gesperrteFunktionen: [] };
  return {
    gelesen: true,
    planbar: planbar.planbar,
    gruende: Array.isArray(planbar.gruende) ? planbar.gruende : [],
    gesperrteFunktionen: Array.isArray(planbar.gesperrteFunktionen) ? planbar.gesperrteFunktionen : [],
  };
}
