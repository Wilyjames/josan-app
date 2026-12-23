// C2-QUELLEN-UNTEN (21.12.2026, hotfix du Chef) — la clé et les repères du bandeau des sources en fin de page (quellenUnten1221.jsx ;
// fiche docs/schalter/css-v2-quellen-unten-1221.md). PUR : aucune I/O ; import : le lecteur de clés seulement.
import { schalterAn } from "../../../lib/schalterKarte.js"; import { vertretungErlaubtAn, NICHT_ERLAUBT } from "../anschluss/vertretungErlaubt1221.js";   // fix:v2_vertretung_nicht_erlaubt_1221

export const V2_QUELLEN_UNTEN_SCHALTER = "css:v2_quellen_unten_1221";
/** « an » strict ; absente, illisible ou autre valeur : AUS. */
export const quellenUntenAn = () => { try { return schalterAn(V2_QUELLEN_UNTEN_SCHALTER) === true; } catch { return false; } };

export const ORT_ATTR = "data-v2-quellen-unten-ort";
/** Le conteneur de page : le parent de la section `.v2e` la plus haute qui contient le repère (null : pas de section V2). */
export function seiteVon(anker) {
  let top = null;
  for (let n = anker && anker.parentElement; n; n = n.parentElement) if (n.classList && n.classList.contains("v2e") && !n.hasAttribute(ORT_ATTR)) top = n;
  return top && top.parentElement ? top.parentElement : null;
}
/** La dernière section `.v2e` (enfant direct) du conteneur, l'emplacement exclu ; null : aucune. */
export function letzteSektion(seite) {
  let letzte = null;
  for (const n of seite.children) if (n.classList && n.classList.contains("v2e") && !n.hasAttribute(ORT_ATTR)) letzte = n;
  return letzte;
}
/** 23.12. : ces états sont ceux d'une source LUE qu'il faut regarder ; les compter « nicht gelesen » était faux. */
const GELESEN_ABER = { widerspruch: "Widerspruch", veraltet: "veraltet", teilweise: "nur teilweise gelesen" };
/** Le compte des puces de sources : { gelesen, nicht } ; + `pruefen` : [« Wochenplan (Widerspruch) »…] s'il y en a. */
export function zaehlen(wurzel) {
  const z = { gelesen: 0, nicht: 0 };
  if (!wurzel) return z;
  for (const c of wurzel.querySelectorAll(".v2e-chip[data-gelesen]")) { if (c.getAttribute("data-gelesen") === "ja") z.gelesen++; else z.nicht++; } if (vertretungErlaubtAn()) for (const c of wurzel.querySelectorAll(".v2e-chip[data-gelesen]")) if (c.getAttribute("data-gelesen") !== "ja" && c.getAttribute("data-zustand") === NICHT_ERLAUBT) { z.nicht--; z.erlaubtNicht = (z.erlaubtNicht || 0) + 1; }   // fix:v2_vertretung_nicht_erlaubt_1221 AN : une puce « nicht erlaubt » n'est pas « nicht gelesen » ; AUS : le compte d'avant
  for (const c of wurzel.querySelectorAll(".v2e-chip[data-gelesen]")) {
    const wort = c.getAttribute("data-gelesen") === "ja" ? null : GELESEN_ABER[c.getAttribute("data-zustand")];
    if (wort) { z.nicht--; z.gelesen++; (z.pruefen = z.pruefen || []).push([c.getAttribute("data-quelle") || "Quelle", wort]); }
  }
  return z;
}
