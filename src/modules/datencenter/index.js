// Façade publique du module Datencenter (Wortlaut 24.07, point 15).
export { default as DatencenterView } from "./components/DatencenterView.jsx";
export { useDatencenter } from "./hooks.js";
export {
  KATEGORIEN, SORT_FELDER, katMeta, kategorieReihenfolge,
  sammleDokumente, sortiereDokumente, filtereDokumente, zaehleNachKategorie,
} from "./logic.js";
export { datencenterRepository, DATENCENTER_KEY, DATENCENTER_QK } from "./repository.js";
