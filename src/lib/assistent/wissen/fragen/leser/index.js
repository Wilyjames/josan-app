// JOSAN · un lecteur par question du catalogue (S1-FRAGEN). Une question sans lecteur ici reste chez le Faktenraum d'hier.
import { PLANUNG } from "./planung.js";
import { PERSONEN } from "./personen.js";
import { LN } from "./ln.js";
import { LOHN } from "./lohn.js";
import { LOHN_GELD, LOHN_REKLAMATION, MEIN_VORSCHUSS } from "./lohnGeld.js";
import { MATERIAL } from "./material.js";
import { FUHRPARK } from "./fuhrpark.js";
import { KRAFTSTOFF } from "./kraftstoff.js";
import { UNTERKUNFT } from "./unterkunft.js";
import { FAHRT } from "./fahrt.js";
import { WIRTSCHAFT } from "./wirtschaft.js";
import { PROJEKTE } from "./projekte.js";
import { QUALITAET } from "./qualitaet.js";
import { KOORDINATION } from "./koordination.js";
import { KOMMUNIKATION } from "./kommunikation.js";
import { DOKUMENTE } from "./dokumente.js";
import { SYSTEM } from "./system.js";
import { ALLTAG } from "./alltag.js";
import { MITARBEITER } from "./mitarbeiter.js";
import { REST } from "./rest.js";
import { EINSATZ } from "./einsatz.js";
import { MEHR } from "./mehr.js";
import { MEHR_LOHN } from "./mehrLohn.js";
import { KUNDENPREIS_FRAGE } from "./kundenPreis1226.js"; import { MEHR_FUHRPARK } from "./mehrFuhrpark.js"; import { MEHR_LN } from "./mehrLn.js"; import { MEHR_QUALITAET } from "./mehrQualitaet.js"; import { MEHR_STATISTIK } from "./mehrStatistik.js"; import { MEHR_PROJEKTE } from "./mehrProjekte.js"; import { MEHR_GELD } from "./mehrGeld.js";
import { MEHR_MATERIAL } from "./mehrMaterial.js";
import { MEHR_UNTERKUNFT } from "./mehrUnterkunft.js"; import { HAUS_FAHRT } from "./hausFahrt1224.js"; import { LOHN_GENAU } from "./lohnGenau1224.js";
import { KOSTEN_FEHLEN } from "./kostenFehlen1224.js"; import { GELD_ZEITRAUM } from "./geldZeitraum1224.js"; import { STATISTIK } from "./statistik1224.js"; import { ZAHL } from "./zahl1224.js"; import { MIETMATERIAL } from "./mietmaterial1224.js"; import { ZWILLING_STUFE } from "./zwillingStufe1224.js"; import { MEHR_KRAFTSTOFF } from "./mehrKraftstoff.js";
import { MEHR_PERSONEN } from "./mehrPersonen.js"; import { MEHR_SYSTEM } from "./mehrSystem.js";
import { FUEHRT } from "./fuehrtNicht.js"; import { MITARBEITER_NEU } from "./mitarbeiterNeu1226.js";
import { BETRIEB_ZAHLEN } from "./betrieb1225.js"; import { NEBEN } from "./neben1224.js"; import { LEUTE, kontoLeser } from "./leute1224.js"; import { DINGE } from "./dinge1224.js"; import { GELD } from "./geld1224.js"; import { BETRIEB, lageLeser } from "./betrieb1224.js"; import { FREI } from "./frei.js"; import { SMART } from "./smart.js"; import { ZWILLING } from "./zwilling.js"; import { UEBERBLICK } from "./ueberblick.js"; import { MITARBEITER_MEHR } from "./mitarbeiterMehr.js"; import { MITARBEITER_ANTRAEGE } from "./mitarbeiterAntraege.js";

import { mitGenau } from "./genau1225.js"; import { LEITWERK_FRAGEN } from "./leitwerk1225.js"; import { BAUTAGEBUCH } from "./bautagebuch1226.js"; import { mitDaneben } from "./daneben1225.js"; import { mitGenauer } from "./genauer1225.js"; import { mitLeitung } from "./leitung1226.js";
import { PLAN_FRAGE } from "./planFrage1225.js"; import { PRAESENZ } from "./praesenz1226.js"; import { ABWEICHUNG_1226 } from "./abweichung1226.js";
const ALLE = { ...KUNDENPREIS_FRAGE, ...PLAN_FRAGE, ...PRAESENZ, ...ABWEICHUNG_1226, ...LEITWERK_FRAGEN, ...BAUTAGEBUCH, ...HAUS_FAHRT, ...LOHN_GENAU, ...KOSTEN_FEHLEN, ...GELD_ZEITRAUM, ...STATISTIK, ...BETRIEB_ZAHLEN, ...ZAHL, ...MIETMATERIAL, ...ZWILLING_STUFE, ...PLANUNG, ...FREI, ...NEBEN, ...SMART, ...ZWILLING, ...UEBERBLICK, ...MITARBEITER_MEHR, ...MITARBEITER_ANTRAEGE, ...MITARBEITER_NEU, ...ALLTAG, ...PERSONEN, ...LN, ...LOHN, ...LOHN_GELD, ...LOHN_REKLAMATION, ...MEIN_VORSCHUSS, ...MATERIAL, ...FUHRPARK, ...KRAFTSTOFF, ...UNTERKUNFT, ...FAHRT, ...WIRTSCHAFT, ...PROJEKTE, ...QUALITAET, ...KOORDINATION, ...KOMMUNIKATION, ...DOKUMENTE, ...SYSTEM, ...MITARBEITER, ...REST, ...EINSATZ, ...MEHR, ...MEHR_LOHN, ...MEHR_FUHRPARK, ...MEHR_LN, ...MEHR_PROJEKTE, ...MEHR_GELD, ...MEHR_STATISTIK, ...MEHR_QUALITAET, ...MEHR_MATERIAL, ...MEHR_UNTERKUNFT, ...MEHR_KRAFTSTOFF, ...MEHR_PERSONEN, ...MEHR_SYSTEM, ...FUEHRT, ...LEUTE, ...DINGE, ...GELD, ...BETRIEB };
const GENAU = { ...ALLE, ...mitGenau(ALLE) }; const DANEBEN = { ...GENAU, ...mitDaneben(GENAU) }; const GENAUER = { ...DANEBEN, ...mitGenauer(DANEBEN) }; export const LESER = Object.freeze({ ...GENAUER, ...mitLeitung(GENAUER) });   // S5 25.12 : die genauere Rechnung, wenn die Frage sie nennt (genau1225.js)
lageLeser(LESER);
kontoLeser(LESER["pers-f5"]);
