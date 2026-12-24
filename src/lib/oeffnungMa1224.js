// ============================================================
//  Z1 (24.12.2026) — DIE ÖFFNUNG AUF DEM TELEFON DES MITARBEITERS IN EINER ANFRAGE. Schlüssel ma:oeffnung_buendel_1224, aus.
//  Gemessen in der montierten App : 43 Anfragen in fünf Wellen hintereinander, dieselben Schlüssel bis zu dreimal (die Zeile, verweigert ; die Tabelle ; der eigene Teil).
//  Hier geht alles auf einmal hinaus (oeffnung_buendel_lesen, dieselben Lesungen mit den Rechten des Kontos), und das Lesefenster der Öffnung (oeffnungsFenster.js)
//  gibt jeder Lesung der App ihren Teil. Fehlt die Funktion oder ein Teil, dauert es zu lang, wird geschrieben oder meldet sich der Server : jeder liest wie bisher.
// ============================================================
import { BUENDEL } from "./oeffnungVorab.js";
import { oeffnungsFenster } from "../modules/zwillingNeu/kern/oeffnungsFenster.js";

const st = (t) => t.split(" ").map((x) => "state:" + x), TAG = 86400000;
/** Was die App eines Mitarbeiters beim Öffnen liest, je Tür (oeffnung-telefon-1224.test.js). */
export const MA_RUFE = Object.freeze([
  { f: "kv_zeilen_neu_lesen", k: ["app:ui", ...st("antraege conf2 lohn finanzen fuelwk lohnabschluss abschluss rechnreg ln brett brettack dispomsgs showroom lohnkonfig lohnkonditionen lohnsaetze monatsabschluss sakrakanal anschlaege anschlag_lesungen lnklaerung notifstatus fuelreq material notifv2")] },
  { f: "app_state", k: ["app:demoglobal", "plan:index", "app:stammdaten", ...st("conf anwesen durchfuehrung zeitbefunde conf2 lohn finanzen lohnabschluss brett brettack showroom lohnkonfig lohnkonditionen lohnsaetze lohneinstellungen fuhrpark verwaltung monatsabschluss sakrakanal anschlaege anschlag_lesungen lnklaerung fuelreq material")] },
  { f: "app_state_eigen_viele_lesen", k: ["app:stammdaten", ...st("conf anwesen durchfuehrung zeitbefunde conf2 fuhrpark verwaltung monatsabschluss sakrakanal anschlaege anschlag_lesungen lnklaerung fuelreq material")], ganz: true },
  { f: "kv_tabellen_lesen", k: st("hinweise wa msgs qualis ist verf psaq dispoprofiles antraege fuelwk rechnreg ln dispomsgs personalakte") },
  { f: "plan_wochen" },
  { f: "netz_signal_regler_waechter_tage" },
].map(Object.freeze));
/** Dieselbe Zeit wie im Büro (oeffnungVorab.js#buendelRufe). */
export const maRufe = (jetzt = Date.now()) => [...MA_RUFE, { f: "wochen_teil", von: new Date(jetzt - 241 * TAG).toISOString().slice(0, 10), bis: new Date(jetzt + 421 * TAG).toISOString().slice(0, 10) }];

/** Einmal je gelesenem Profil : das Fenster auf, die eine Anfrage hinaus. */
export function maOeffnen(sb, jetzt = Date.now()) {
  if (!sb || typeof sb.rpc !== "function") return false;
  const f = oeffnungsFenster(sb); if (f.gebuendelt) return false;
  f.gebuendelt = true; Promise.resolve(sb.rpc(BUENDEL, { p_rufe: maRufe(jetzt) })).catch(() => {}); return true;
}
