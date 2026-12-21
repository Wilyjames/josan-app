// ============================================================
//  V2 · ANSICHT · zeitluecken1220/planStaende.js (compte 3, 20.12.2026) — concept §13.1 l. 934 (13-07) « 30 jours : distinguer plan
//  publié, projet de plan et hypothèses ». Clé concept:v2_plan_staende_1220 (AUS) ET concept:v2_echte_daten_1217 : sinon l'écran Zeit
//  rend ce qu'il rendait hier, à l'octet. Les trois états restent SÉPARÉS et ne sont jamais additionnés ; aucun n'est lu aujourd'hui
//  (voir zeit/planStaende1220.js) : chacun dit « nicht gelesen » avec sa raison. Ce qui est lu : les semaines du créneau déposées.
//  PUR. Aucun id, aucun nom, aucune écriture.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { datumText } from "../../anschluss/quellenZeitVoll.js";
import { planStaende30, NICHT_GELESEN } from "../../zeit/planStaende1220.js";

export const V2_PLAN_STAENDE = "concept:v2_plan_staende_1220";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict (toute erreur → AUS). */
export const planStaendeAn = () => { try { return schalterAn(V2_PLAN_STAENDE) === true && v2EchteDatenAn(); } catch { return false; } };

/**
 * @param o { stand (appStand), L (lecteur), heute « AAAA-MM-JJ » }
 * @returns null (sans jour) | { art, text, wochen[string], staende[{ stand, text }] }
 */
export function planStaendeModell({ stand = null, L = null, heute } = {}) {
  const titel = "Plan in 30 Tagen";
  if (!L || L.gelesen === false) return { art: "nicht_gelesen", text: `${titel}: ${NICHT_GELESEN} · Rechte ${NICHT_GELESEN}`, wochen: [], staende: [] };
  if (!L.darf || L.darf.plan !== true) return { art: "kein_zugriff", text: `${titel}: keine Berechtigung für den Wochenplan, hier wird nichts angezeigt`, wochen: [], staende: [] };
  const p = planStaende30({ weeks: stand && stand.weeks, heute });
  if (!p) return null;
  const n = p.wochen.length;
  return {
    art: p.gelesen === 0 ? "nicht_gelesen" : p.gelesen === n ? "wochen_gelesen" : "teilweise",
    text: `${titel} (${datumText(p.von)} – ${datumText(p.bis)}): ${p.gelesen} von ${n} Wochen im Wochenplan gelesen · Stand je Woche ${NICHT_GELESEN}`,
    wochen: p.wochen.map((w) => `Woche ${datumText(w.von)} – ${datumText(w.bis)}: ${w.gelesen ? "gelesen · veröffentlicht oder Entwurf: nicht gelesen" : NICHT_GELESEN}`),
    staende: p.staende.map((s) => ({ stand: s.stand, text: `${s.name}: ${s.wert} (${s.grund}) · Std. nicht gemessen` })),
  };
}
