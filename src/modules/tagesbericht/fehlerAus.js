// ============================================================
//  START-APP-TEILE 24.12.2026 — `fehlerAus` ET SES TEXTES, SEULS (sortis tels quels de repository.js, qui les redonne).
//  Quatre petits modules de clés (zwillingFunktionRegler, zwillingSignalKanal, pauseFragt, rejeuReglageDienst) ne voulaient que cette
//  fonction : par elle, chaque démarrage chargeait tout le dépôt des Tagesberichte et ses données d'exemple.
// ============================================================
import { istNetzAusfall } from "../../lib/netzAusfall.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const KONFLIKT_CODE = "40001";
export const OHNE_NETZ_TEXT = "Keine Verbindung — bitte später erneut versuchen.";
const GELESEN_NICHT = "Tagesbericht konnte nicht geladen werden.";
const KONFLIKT_TEXT = "Ein anderes Gerät war schneller — bitte neu laden";
const KEIN_RECHT_TEXT = "Keine Berechtigung";
// M9 (02.12) netz-cockpit-1202 r2 : deux refus 55000 du réseau dits en mots simples, reconnus au message du serveur (hier : le
// texte générique de l'appel pour tout 55000). Tout autre 55000 garde le texte générique, à l'identique.
export const PROBELAUF_TEXT = "Dafür braucht es zuerst einen Probelauf (Simulation).";
export const STEUERUNG_AUS_TEXT = "Die Steuerung ist ausgeschaltet.";
const PROBELAUF = /nur mit Simulation|Ohne aktuelle Simulation/;   // netz_steuerung_zurueck (remonte), netz_steuerung_simulation_pruefen
const STEUERUNG_AUS = /^Die Steuerung des Netzes ist ausgeschaltet/;   // netz_steuerung_leitung, netz_echt_anwenden
// r3 (M3) : derrière la clé du Cockpit — clé AUS, tout 55000 garde le texte générique d'hier (l'écran AUS à l'identique)
const cockpitTexte = () => { try { return schalterAn("netz:cockpit_1202") === true; } catch { return false; } };
// Les messages que Postgres ou PostgREST écrivent eux-mêmes (anglais) : jamais montrés tels quels.
const TECHNIK = /^(permission denied|function .* does not exist|could not find|invalid input syntax|new row violates|null value in column|duplicate key|JWT|relation .* does not exist)/i;

/** Un refus du serveur (ou une chute du réseau) → `{ fehler, code }`. */
export function fehlerAus(error, generisch = GELESEN_NICHT) {
  if (istNetzAusfall(error)) return { fehler: OHNE_NETZ_TEXT, code: (error && error.code) || null, ohneNetz: true };
  const roh0 = error && error.code != null && String(error.code) !== "" ? String(error.code) : null;
  // FIX6 (20261125120000) : le serveur dit « version dépassée » par PT409 (HTTP 409, jamais rejoué), plus par 40001
  // (PostgREST 14 rejoue 40001 sans fin, cf. 20261021225500). Pour les écrans, c'est le même conflit (KONFLIKT_CODE).
  const code = roh0 === "PT409" ? KONFLIKT_CODE : roh0;
  const roh = error && typeof error.message === "string" ? error.message.trim() : "";
  const lesbar = roh && !TECHNIK.test(roh) ? roh : "";
  if (code === KONFLIKT_CODE) return { fehler: lesbar || KONFLIKT_TEXT, code };
  if (code === "42501") return { fehler: lesbar || KEIN_RECHT_TEXT, code };
  if (code === "22023") return { fehler: lesbar || generisch, code };
  // P0001 (raise sans code) : le message est celui d'une RPC de la maison ; le reste (PGRST…, 42883) reste générique.
  if (code === "P0001" && lesbar) return { fehler: lesbar, code };
  if (code === "55000" && cockpitTexte() && PROBELAUF.test(roh)) return { fehler: PROBELAUF_TEXT, code, probelauf: true, ...(/\bhebt\b/.test(roh) ? { hebt: true } : {}) };   // M9 (02.12) netz-cockpit-1202 r2/r3, clé netz:cockpit_1202 AN seulement (hier : generisch)
  if (code === "55000" && cockpitTexte() && STEUERUNG_AUS.test(roh)) return { fehler: STEUERUNG_AUS_TEXT, code, steuerungAus: true };   // M9 (02.12) netz-cockpit-1202 r2/r3, clé netz:cockpit_1202 AN seulement (hier : generisch)
  return { fehler: generisch, code };
}

export { GELESEN_NICHT, KONFLIKT_TEXT };
