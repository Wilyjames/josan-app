// JOSAN · toutes les sources des questions, par domaine (S1-FRAGEN). Un nom en double est une faute : le banc la tient.
import { QUELLEN as grund } from "./grund.js";
import { QUELLEN as ln } from "./ln.js";
import { QUELLEN as lohn } from "./lohn.js";
import { QUELLEN as material } from "./material.js";
import { QUELLEN as fuhrpark } from "./fuhrpark.js";
import { QUELLEN as kraftstoff } from "./kraftstoff.js";
import { QUELLEN as unterkunft } from "./unterkunft.js";
import { QUELLEN as fahrt } from "./fahrt.js";
import { QUELLEN as wirtschaft } from "./wirtschaft.js";
import { QUELLEN as projekte } from "./projekte.js";
import { QUELLEN as qualitaet } from "./qualitaet.js";
import { QUELLEN as koordination } from "./koordination.js";
import { QUELLEN as kommunikation } from "./kommunikation.js";
import { QUELLEN as dokumente } from "./dokumente.js";
import { QUELLEN as system } from "./system.js";
import { QUELLEN as mitarbeiter } from "./mitarbeiter.js";
import { QUELLEN as rest } from "./rest.js";
import { QUELLEN as smart } from "./smart.js";
import { QUELLEN as zwilling } from "./zwilling.js";

export const GRUPPEN = Object.freeze({ grund, ln, lohn, material, fuhrpark, kraftstoff, unterkunft, fahrt, wirtschaft, projekte, qualitaet, koordination, kommunikation, dokumente, system, mitarbeiter, rest, smart, zwilling });
export const FRAGEN_QUELLEN = Object.freeze(Object.assign({}, ...Object.values(GRUPPEN)));
