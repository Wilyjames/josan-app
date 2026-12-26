// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — CE QUE SMART DIT SOUS LA CARTE DU PLAN (« Start »), en une ligne. PUR, aucun calcul :
//   · un meilleur plan est calculé (smartStand.js, le même nombre que la carte de nuit et que la ligne de « Plan senden ») ;
//   · sinon les plans de rechange de la nuit : calculés tout à l'heure, ou le souvenir de CET appareil (zwillingNacht/merken.js) ;
//   · sinon rien : la carte dit « Ansehen ».
//  Chaque pièce garde SA clé et SES droits : clé éteinte ou profil sans le Wochenplan → rien ne se montre. Le geste ouvre l'onglet « Smart ».
// ============================================================
import { tt } from "../../../i18n.js";
import { nachtProbeAn } from "../../zwillingNacht/schalter.js";
import { merkLesen, morgenVon } from "../../zwillingNacht/merken.js";
import { merkWer } from "../../einsatzsteuerung/besterPlan/schalter.js";
import { siehtPlan, werVonAkteur } from "./smartStand.js";

const SMART = Object.freeze({ art: "reiter", id: "smart" });

/** Le souvenir de la répétition de demain sur cet appareil : combien de plans sont prêts ; rien de gardé, clé éteinte, pas le droit : null. */
export function nachtMerk(jetzt = Date.now(), { an = nachtProbeAn, darf = siehtPlan, wer = werVonAkteur, lager = undefined } = {}) {
  try {
    if (!an() || !darf()) return null;
    const m = merkLesen(merkWer(wer()), morgenVon(jetzt), lager);
    return m && m.satz ? { um: Number.isFinite(m.um) ? m.um : null, bereit: (Array.isArray(m.plaene) ? m.plaene : []).filter((p) => p && p.zustand === "bereit").length } : null;
  } catch { return null; }
}

/** La ligne de Smart sous « Im Einsatz » : { text, tat } ou null. */
export function planVorschlag(teile = {}, jetzt = Date.now(), portes = {}) {
  const plan = teile.plan && teile.plan.wert ? teile.plan.wert.karte : null;
  if (plan && plan.art === "besser") return { text: `${tt("Besserer Plan möglich")}: ${plan.sicht.zahl}`, tat: SMART };
  const p = teile.nacht && teile.nacht.wert ? teile.nacht.wert.probe : null, n = p && p.gelesen ? { bereit: p.zahl.bereit } : nachtMerk(jetzt, portes);
  return n && n.bereit ? { text: `${n.bereit} ${tt(n.bereit === 1 ? "Ersatzplan für morgen bereit" : "Ersatzpläne für morgen bereit")}`, tat: SMART } : null;
}
