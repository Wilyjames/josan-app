// WER IST DA? · DAS ZEICHEN FÜR GERECHNETES (SMART-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) : was mit einem anderen Zeichen gerechnet wurde, gilt nicht mehr und wird neu gerechnet.
// Schlüssel aus, nicht gelesen oder noch keine Antwort: immer 0. Eine nie geöffnete Woche rechnet also nichts zweimal.
import { useSyncExternalStore } from "react";
import { werDaAbo, werDaNr, werDaStand } from "./wirksam1226.js";

export const werDaZeichen = () => { const s = werDaStand(); return s && s.zeilen.length ? werDaNr() : 0; };
/** Das Zeichen im Bildschirm: ändert sich eine Antwort, zeichnet er sich neu. */
export const useWerDaZeichen = () => useSyncExternalStore(werDaAbo, werDaZeichen, werDaZeichen);
