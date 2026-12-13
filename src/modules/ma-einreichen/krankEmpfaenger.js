// ============================================================
//  J2 · 13.12.2026 (Z1, point f) — QUI REÇOIT VRAIMENT LA KRANKMELDUNG DU MITARBEITER.
//  La tuile disait « an Verwaltung & Lohnbuchhaltung » (le FIL de routage, einreichenAbteilungLabel) ;
//  la cloche « Neu: Krankmeldung » sonne pourtant chez chaque profil de l'app que nomme le `submit`
//  (legacy/App.jsx) : antragGlockenEmpfaenger("krank") (Verwaltung fixe + qui décide + EINREICHEN_EMPFAENGER)
//  plus ANTRAG_ZIELE.krank (`dispo:einsatzleiter`). Ce module dit CETTE liste, par les noms des profils de l'app
//  (DROLE_LABEL). Le LN-Management (lnb) n'y est pas (zwilling fix1 : aucun droit santé). Pur, aucun réseau.
//  Banc : src/__tests__/q8-ma-app-1213/ma-krank-empfaenger.test.js (la liste = les cloches réelles, PGlite).
// ============================================================
import { antragGlockenEmpfaenger, antragZiel } from "../antraege/logic.js";
import { DROLE_ORDER, DROLE_LABEL } from "../../lib/roles.js";

/** = ANTRAG_ZIELE.krank de legacy/App.jsx (`["dispo:einsatzleiter"]`), épinglé par le banc. */
export const KRANK_ZIEL_FEST = Object.freeze(["einsatzleiter"]);
/** L'ordre de lecture : le fil d'abord (Verwaltung, Lohn), puis qui replanifie, puis l'ordre de la maison ; l'administrateur en dernier. */
const ZUERST = ["verwaltung", "lohn", "einsatzleiter"];
const rang = (d) => { const z = ZUERST.indexOf(d); if (z >= 0) return z; const o = DROLE_ORDER.indexOf(d); return o >= 0 ? 10 + o : 100; };

/** Les profils qui reçoivent la cloche d'une Krankmeldung, dans l'ordre de lecture. */
export function krankEmpfaengerProfile() {
  const alle = new Set([...antragGlockenEmpfaenger("krank"), ...KRANK_ZIEL_FEST]);
  return [...alle].sort((a, b) => rang(a) - rang(b) || a.localeCompare(b));
}
/** « Verwaltung, Lohnbuchhaltung, Einsatzleitung … & Administrator » — les noms des profils de l'app. */
export function krankEmpfaengerText() {
  const namen = krankEmpfaengerProfile().map((d) => DROLE_LABEL[d] || d);
  if (namen.length <= 1) return namen[0] || "";
  return namen.slice(0, -1).join(", ") + " & " + namen[namen.length - 1];
}

/** La modale Antrag de l'ancienne App (Z1, 13.12) : antragZiel(typ), mais pour la Krankmeldung « Kommt an » nomme
 *  exactement les profils que la cloche atteint (krankEmpfaengerText) — la même source que la tuile du MA. */
export function antragZielMitGlocke(typ) {
  const z = antragZiel(typ);
  return String(typ || "") === "krank" ? { ...z, kommtAn: krankEmpfaengerText() } : z;
}
