// WER IST DA? · DAS ZEICHEN FÜR GERECHNETES, PUR (SMART-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) : was mit einem anderen Zeichen gerechnet wurde, gilt nicht mehr und wird neu gerechnet.
// Schlüssel aus, nicht gelesen oder noch keine Antwort: immer 0. Eine nie geöffnete Woche rechnet also nichts zweimal. Im Bildschirm: zeichen1226.js.
import { werDaNr, werDaStand } from "./wirksam1226.js";

export const werDaZeichen = () => { const s = werDaStand(); return s && s.zeilen.length ? werDaNr() : 0; };
