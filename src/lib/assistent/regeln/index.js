// ============================================================
//  WILY, DIE REGELN DER MODULE (S1, 25.12.2026) — jedes Fenster schreibt in SEINE Datei, niemand fasst dafür unterwegs.js, klartext1225.js oder freieSaetze1225.js an.
//  REGELN (Aufträge) : [ Muster, (x) => neuer Satz | null, vorn?, Profile? ] — liest voll1224/klartext1225.js ; x : { s, P Personen, O Orte, w Fahrzeug, tag, d, menge(), drole, … }.
//    Der neue Satz ist einer, den der Auftrag schon liest. `vorn` : true = vor allen anderen, auch wenn ein Auftrag den Satz schon liest : nur, wenn das Muster eng ist. Profile : Liste, ohne sie gilt die Regel für alle Büroprofile.
//  ZEILEN (Fragen)   : [ Frage, [Gruppen], nie, { nur, statt, satz, vor, frage, zuerst } ] — liest freieSaetze1225.js, genau wie die Zeilen dort ; `zuerst` : vor den gemeinsamen Zeilen.
//  DIE EIGENEN REGELN KOMMEN NACH DEN GENAUEN : ein Modul nimmt keinem anderen einen Satz weg (Bank : src/__tests__/wily-saetze-1225). PUR.
// ============================================================
import * as plan from "./plan.js";
import * as fuhrpark from "./fuhrpark.js";
import * as finanzen from "./finanzen.js";
import * as haus from "./haus.js";
import * as personal from "./personal.js";
import * as lohn from "./lohn.js";
import * as zwilling from "./zwilling.js";
import * as rest from "./rest.js";
import * as sprache from "./sprache.js";

const MODULE = Object.freeze({ plan, fuhrpark, finanzen, haus, personal, lohn, zwilling, rest, sprache });
const alle = (was) => Object.values(MODULE).flatMap((m) => m[was] || []);
/** Die Profile stehen als viertes Feld : hier werden sie zur Bedingung. */
export const MODUL_REGELN = Object.freeze(alle("REGELN").map(([re, tun, vorn, nur]) => [re, nur ? (x) => (nur.includes(x.drole) ? tun(x) : null) : tun, vorn === true]));
export const MODUL_ZEILEN = Object.freeze(alle("ZEILEN"));
