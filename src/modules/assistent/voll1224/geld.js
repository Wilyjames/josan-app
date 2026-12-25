// JOSAN HANDELN 12 (24.12.2026, ordre du Chef : chaque ordre se fait après le « Ja ») — Lohn, Kraftstoff, Kosten, Personen, Rechte, Sicherung. Clé `josan:zwilling_eins_1223` ; appelé par handelnBuero.js seulement.
// Même forme que handelnBueroDritte.js : `lesen` prépare la carte et n'écrit rien ; la porte est celle de l'écran du module, qui juge le droit ; le retour est dans lib/assistent/widerruf1224/geld.js.
import { PERSONEN_GESTEN, personenTueren } from "./geldPersonen.js";
import { LOHN_GESTEN, lohnTueren } from "./geldLohn.js";
import { LOHN5_GESTEN, lohn5Tueren } from "./geldLohnA5.js";
import { LOHNZ4_GESTEN, lohnZ4Tueren } from "./geldLohnZ4.js"; import { ZEIT_GESTEN, zeitTueren } from "./geldZeiten.js";
import { PLAN_GESTEN, planTueren } from "./geldPlan.js";
import { KRAFT_GESTEN, kraftTueren } from "./geldKraft.js";
import { KOSTEN_GESTEN, kostenTueren } from "./geldKosten.js";
import { MONAT_GESTEN, monatTueren } from "./geldMonat.js";
import { RECHTE_GESTEN, rechteTueren } from "./geldRechte.js";
import { NAMEN_GESTEN, namenTueren } from "./geldNamen.js";
import { SYSTEM_GESTEN, systemTueren } from "./geldSystem.js";
import { NACHWEIS_GESTEN, nachweisTueren } from "./geldNachweis.js";
import { ZEITFREI_GESTEN, zeitFreiTueren } from "./geldZeitFrei.js";
import { BUERO_STD_GESTEN, BUERO_STD_LESEN, bueroStdTueren } from "./bueroStunden.js";

import { NEU_GESTEN, neuTueren } from "./geldNeu1225.js"; import { AZK_GESTEN, azkTueren } from "./geldAzkA5.js"; import { STUNDEN_GESTEN, stundenTueren } from "./geldStundenA5.js";
export const GELD_GESTEN = Object.freeze([...NEU_GESTEN, ...BUERO_STD_GESTEN, ...ZEITFREI_GESTEN, ...PERSONEN_GESTEN, ...LOHNZ4_GESTEN, ...ZEIT_GESTEN, ...STUNDEN_GESTEN, ...LOHN_GESTEN, ...AZK_GESTEN, ...LOHN5_GESTEN, ...PLAN_GESTEN, ...KRAFT_GESTEN, ...KOSTEN_GESTEN, ...MONAT_GESTEN, ...RECHTE_GESTEN, ...NAMEN_GESTEN, ...SYSTEM_GESTEN, ...NACHWEIS_GESTEN]);
/** Les lectures vraies sont dans chaque geste ; un banc peut en poser d'autres par `lesen`. */
export const GELD_LESEN = Object.freeze({ ...BUERO_STD_LESEN });
/** tueren : celles de l'hôte (gehZu, sende …). */
export const geldTueren = () => ({ ...bueroStdTueren(), ...zeitFreiTueren(), ...personenTueren(), ...lohnTueren(), ...lohn5Tueren(), ...azkTueren(), ...stundenTueren(), ...planTueren(), ...kraftTueren(), ...kostenTueren(), ...monatTueren(), ...rechteTueren(), ...namenTueren(), ...systemTueren(), ...nachweisTueren(), ...lohnZ4Tueren(), ...zeitTueren(), ...neuTueren() });
