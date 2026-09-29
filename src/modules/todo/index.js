// ============================================================
//  Module todo (PLAN-V2 §7-P5, Wortlaut 18.07 §2.7).
//  Le « coin todo » de CHAQUE profil Dispo : vue calendrier + deadlines,
//  3 sources (auto/zugewiesen/selbst), auto-recensement des anomalies,
//  cycle Organisation (retour au demandeur) et fil de messages.
//  Partage le store des todos avec le module koordination (source unique).
// ============================================================
export { default as TodoEcke } from "./components/TodoEcke.jsx";
// 29.09.2026 — MISSION D2 (F6) : l'écran de la tâche en plein panneau
// (section 5, écran 10). Il remplacera le dépliant de MEINE AUFGABEN au
// câblage de D5 ; il prend ses tâches en PROP (`todos`, `null` = lecture
// refusée) et rend ses gestes par `onStatus` / `onSpeichern` / `onGoto`.
export { default as AufgabePanel } from "./components/AufgabePanel.jsx";
export { useMeineTodos } from "./hooks.js";
export { todoRepository, ERINNERUNG_KEY } from "./repository.js";
// La colonne vertébrale de la tâche : le catalogue de ses sources, ses trois
// champs neufs, le juge unique de ses changements d'état, les rappels et les
// six filtres de l'écran.
export {
  REF_TABELLEN, refTabelleInfo, aufgabeQuelle, aufgabeAnlagen, anlagenVerbot,
  AUFGABE_FELDER_NEU, nachweisPflichtig, abhaengigkeit,
  AUFGABE_URTEIL, urteilRolle, melderDerErledigung, poseurIstTraeger,
  aufgabeStatusFehler,
  erinnerungsId, erinnerungsFaellige, aufgabenErinnerungen,
  AUFGABE_FILTER, FILTER_SCHALTER, FILTER_TEXT, BEFEHLE, befehlsNutzlast, FILTER_KEY,
  filterLesen, filterSchreiben, aufgabenFiltern,
} from "./aufgabe.js";
export {
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todoZusammenfassung,
  meineTodos, deadlineTag, todosOhneTermin, monatsGitter, monatLabel,
  todosKalender, monatVerschieben,
  VORSCHLAG_ROLLE, autoTodos, neueVorschlaege, vorschlaegeFuer, selbstTodo,
} from "./logic.js";
