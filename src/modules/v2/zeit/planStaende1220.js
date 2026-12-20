// ============================================================
//  V2 · ZEIT · planStaende1220.js (compte 3, 20.12.2026) — concept §13.1 l. 934 (13-07) : « 30 jours : distinguer plan publié,
//  projet de plan et hypothèses ». Voisin de genau.js (`planStaende`, `PLAN_STAENDE`) qu'il n'altère pas : n'est PAS exporté par
//  zeit/index.js. PUR : aucune horloge (`heute` passé), aucune lecture, rien n'est écrit.
//  CE QUI EST LU : quelles semaines du créneau de 30 jours le relais du Wochenplan a vraiment déposées (`weeks`).
//  CE QUI N'EST PAS LU : l'état « veröffentlicht » ou « Entwurf » d'une semaine ou d'une Schicht. Dans l'app, il vit dans l'état
//  d'envoi du plan (« Plan senden », par personne et par semaine), qui n'est pas déposé pour la V2 ; le module qui le juge tire
//  des modules interdits ici. Aucune source d'hypothèse n'est lue non plus. Donc chaque état : « nicht gelesen », jamais 0,
//  jamais additionné ; la somme des Std. par état : « nicht gemessen ». Quand une source réelle existera, `planStaende` (genau.js)
//  reçoit les entrées { stand, minuten } et rien d'autre ne change.
// ============================================================
import { istIsoTag, plusTage, berlinTeile } from "../kern/zeit.js";

/** Les trois états, dans l'ordre et l'écriture de `PLAN_STAENDE` (genau.js) ; égalité vérifiée par le banc du lot. */
export const STAENDE_30 = Object.freeze({ veroeffentlicht: "veröffentlichter Plan", entwurf: "Planentwurf", annahme: "Annahme" });
export const TAGE_30 = 30;
export const NICHT_GELESEN = "nicht gelesen";
export const GRUND_STAND = "Versandstand des Plans (Plan senden) in der V2 nicht gelesen";
export const GRUND_ANNAHME = "keine Quelle für Annahmen gelesen";

/** Le lundi (Berlin) d'un jour ISO. */
export function montagDes(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  const wt = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return plusTage(iso, wt === 0 ? -6 : 1 - wt);
}
const montagAus = (w) => {
  if (!w || !w.monday) return "";
  const t = new Date(w.monday).getTime();
  return Number.isNaN(t) ? "" : berlinTeile(Math.floor(t / 60000)).tag;
};

/**
 * @param o { weeks (déposées par le relais, ou null), heute « AAAA-MM-JJ » }
 * @returns null (sans jour) | { von, bis, wochen[{ von, bis, gelesen }], gelesen, staende[{ stand, name, wert, grund }] }
 */
export function planStaende30({ weeks = null, heute } = {}) {
  if (!istIsoTag(heute)) return null;
  const von = heute, bis = plusTage(heute, TAGE_30 - 1);
  const da = new Set((Array.isArray(weeks) ? weeks : []).map(montagAus).filter(Boolean));
  const wochen = [];
  for (let m = montagDes(von); m <= bis; m = plusTage(m, 7)) wochen.push({ von: m, bis: plusTage(m, 6), gelesen: da.has(m) });
  const staende = Object.keys(STAENDE_30).map((stand) => ({ stand, name: STAENDE_30[stand], wert: NICHT_GELESEN,
    grund: stand === "annahme" ? GRUND_ANNAHME : GRUND_STAND }));
  return { von, bis, wochen, gelesen: wochen.filter((w) => w.gelesen).length, staende };
}
