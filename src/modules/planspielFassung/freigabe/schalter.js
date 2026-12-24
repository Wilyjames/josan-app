// RECHTE-1223 · « Planspiel: Wer darf was? » (/planspiel_freigabe) — die Ansicht im Menü des Administrators, direkt unter « Stammdaten ».
// Schalter planspiel:rechte_1223 (AUS : dieselben Menüs wie gestern, dasselbe Feld zurück). Der Server prüft selbst (planspiel_freigabe_garde).
import { schalterAn } from "../../../lib/schalterKarte.js";
import { projektierungMenue, projektierungNav } from "../../projektierung/schalter.js";
import { RECHTE_1223 } from "../regeln/tiefe.js";
export const FREIGABE_ANSICHT = "planspiel_freigabe", FREIGABE_TITEL = "Digitaler Zwilling: Wer darf was?";
export function freigabeAn(drole) { try { return drole === "master" && schalterAn(RECHTE_1223) === true; } catch { return false; } }
/** Das Menü eines Profils, mit der Ansicht für den Administrator ; sonst das EMPFANGENE Feld. */
export const freigabeMenue = (menu, drole) => (Array.isArray(menu) && !menu.includes(FREIGABE_ANSICHT) && freigabeAn(drole) ? [...menu, FREIGABE_ANSICHT] : menu);
/** Das gemalte Menü : die Zeile steht nach « Stammdaten », sonst am Ende der letzten Gruppe. */
export function freigabeNav(nav, allow, icon) {
  if (!Array.isArray(nav) || !nav.length || !Array.isArray(allow) || !allow.includes(FREIGABE_ANSICHT)) return nav;
  const g = nav.findIndex((x) => x[1].some((i) => i[0] === "stamm")), k = g < 0 ? nav.length - 1 : g, p = nav[k][1].findIndex((i) => i[0] === "stamm"), zeile = [FREIGABE_ANSICHT, FREIGABE_TITEL, icon];
  const items = p < 0 ? [...nav[k][1], zeile] : [...nav[k][1].slice(0, p + 1), zeile, ...nav[k][1].slice(p + 1)];
  return nav.map((x, i) => (i === k ? [x[0], items] : x));
}
/** Für die zwei Zeilen der Hülle, die das Menü bauen und malen (von mehreren Banken Zeichen für Zeichen geprüft) : erst das Modul Projektierung, dann diese Ansicht. */
export const menueMitFreigabe = (menu, drole) => freigabeMenue(projektierungMenue(menu, drole), drole);
export const navMitFreigabe = (nav, allow, icon) => freigabeNav(projektierungNav(nav, allow, icon), allow, icon);
export const freigabeTitel = (view) => (view === FREIGABE_ANSICHT ? FREIGABE_TITEL : "");
