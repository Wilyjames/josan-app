// ============================================================
//  V2 · ANSCHLUSS · messwertLuecken1220.js (compte 3, 20.12.2026, concept 19.2 l. 1498) — « Soll / Ist : chacun avec unité, période et
//  source » au bandeau des sources. Clé fix:v2_messwert_luecken_1220, livrée AUS (absente : le bandeau d'avant, à l'octet).
//  Ce lot lit RIEN de nouveau : il montre, pour la semaine déjà calculée (anschluss/echt.js lauf, passée par QuellenBand.jsx), deux
//  mesures en Std. : Soll = les heures demandées par les engagements de la semaine, Ist = les heures « bereit » (verdict des
//  sources lues). Chacune porte son unité, sa période (celle du bandeau) et sa source (les sources LUES) ; ce qui manque s'écrit
//  (messung.js messwertBezug) : période « nicht gemessen », source « nicht gelesen ». PUR : aucune horloge, aucune lecture.
// ============================================================
import { messwert } from "../l0/messung.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_MESSWERT_LUECKEN = "fix:v2_messwert_luecken_1220";
export const messwertLueckenAn = () => { try { return schalterAn(V2_MESSWERT_LUECKEN) === true; } catch { return false; } };

const liste = (v) => (Array.isArray(v) ? v : []);
const nummer = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);

/**
 * l = le résultat de `lauf` (ou null : pas calculé) ; von / bis = la semaine du bandeau (jours ISO) ; gelesen = les noms des
 * sources lues (jamais de source « nicht gelesen »), wochenplan = le Wochenplan est-il lu.
 * → { soll, ist } : deux `messwert` en « Std. » ; valeur absente (rien calculé, aucun engagement lu) → nicht gemessen, jamais 0.
 */
export function sollIstAusLauf(l, { von = null, bis = null, gelesen = [], wochenplanGelesen = false } = {}) {
  const fenster = von && bis ? { von, bis } : null;
  const je = l && l.g && Array.isArray(l.g.jeEngagement) && l.woche && typeof l.woche.has === "function"
    ? l.g.jeEngagement.filter((x) => x && l.woche.has(x.engagementId)) : null;
  let soll = null, ist = null;
  if (je && je.length) {
    const sum = (k) => je.reduce((n, x) => (n === null ? null : nummer(x.minuten && x.minuten[k]) === null ? null : n + x.minuten[k]), 0);
    const g = sum("gefordert"), b = sum("bereit");
    soll = g === null ? null : g / 60;
    ist = b === null ? null : b / 60;
  }
  const quellen = liste(gelesen).filter(Boolean);
  return {
    soll: messwert({ wert: soll, einheit: "Std.", quelle: wochenplanGelesen ? "Wochenplan" : null, fenster }),
    ist: messwert({ wert: ist, einheit: "Std.", quelle: quellen.length ? quellen.join(", ") : null, fenster }),
  };
}
