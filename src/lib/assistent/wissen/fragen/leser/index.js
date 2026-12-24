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
import { MEHR_FUHRPARK } from "./mehrFuhrpark.js";
import { MEHR_MATERIAL } from "./mehrMaterial.js";
import { FUEHRT } from "./fuehrtNicht.js";

export const LESER = Object.freeze({ ...PLANUNG, ...ALLTAG, ...PERSONEN, ...LN, ...LOHN, ...LOHN_GELD, ...LOHN_REKLAMATION, ...MEIN_VORSCHUSS, ...MATERIAL, ...FUHRPARK, ...KRAFTSTOFF, ...UNTERKUNFT, ...FAHRT, ...WIRTSCHAFT, ...PROJEKTE, ...QUALITAET, ...KOORDINATION, ...KOMMUNIKATION, ...DOKUMENTE, ...SYSTEM, ...MITARBEITER, ...REST, ...EINSATZ, ...MEHR, ...MEHR_LOHN, ...MEHR_FUHRPARK, ...MEHR_MATERIAL, ...FUEHRT });
