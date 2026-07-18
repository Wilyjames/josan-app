// ============================================================
//  Module todo (PLAN-V2 §7-P5, Wortlaut 18.07 §2.7).
//  Le « coin todo » de CHAQUE profil Dispo : vue calendrier + deadlines,
//  3 sources (auto/zugewiesen/selbst), auto-recensement des anomalies,
//  cycle Organisation (retour au demandeur) et fil de messages.
//  Partage le store des todos avec le module koordination (source unique).
// ============================================================
export { default as TodoEcke } from "./components/TodoEcke.jsx";
export { useMeineTodos } from "./hooks.js";
export { todoRepository } from "./repository.js";
export {
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todoZusammenfassung,
  meineTodos, deadlineTag, todosOhneTermin, monatsGitter, monatLabel,
  todosKalender, monatVerschieben,
  VORSCHLAG_ROLLE, autoTodos, neueVorschlaege, vorschlaegeFuer, selbstTodo,
} from "./logic.js";
