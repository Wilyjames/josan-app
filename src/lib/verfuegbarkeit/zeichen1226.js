// WER IST DA? · DAS ZEICHEN IM BILDSCHIRM (SMART-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) : ändert sich eine Antwort, zeichnet er sich neu. Die Regel dahinter: nummer1226.js.
import { useSyncExternalStore } from "react";
import { werDaZeichen } from "./nummer1226.js";
import { werDaAbo } from "./wirksam1226.js";

export { werDaZeichen };
export const useWerDaZeichen = () => useSyncExternalStore(werDaAbo, werDaZeichen, werDaZeichen);
