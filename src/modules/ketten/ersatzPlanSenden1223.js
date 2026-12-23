// ============================================================
//  Z5 · 23.12.2026 — DER ERSATZ ERFÄHRT ES (clé ketten:ersatz_plan_senden_1223, AUS).
//  Le remplaçant inscrit ne savait rien : l'étape 2 (« vorlegen ») attend que son plan lui soit envoyé, l'écran disait
//  seulement « Eine Vorbedingung dieses Schrittes ist nicht erfüllt », et la personne ne pouvait pas confirmer.
//  AN : la chaîne le dit et propose « Plan an <Name> senden ». C'est l'envoi de la maison (`planAnAlleSenden` : sa boîte
//  de confirmation, ses contrôles, sa Mitteilung, sa cloche), limité aux Schichten de cette personne. Rien ne part seul.
//  AUS (absente, autre valeur, carte illisible) : l'écran d'hier. Fiche : docs/schalter/ketten-ersatz-plan-senden-1223.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { gleicherName } from "../../lib/format.js";
import { planAnAlleSenden, planSendenEinsaetze, zelleBestaetigbar } from "../einsatzsteuerung/planSenden.js";

export const ERSATZ_PLAN_SENDEN = "ketten:ersatz_plan_senden_1223";
export function ersatzPlanSendenAn() { try { return schalterAn(ERSATZ_PLAN_SENDEN) === true; } catch { return false; } }

const txt = (x) => String(x == null ? "" : x).trim();

/** Les Schichten de la semaine qui portent le nom du remplaçant ; `null` si le nom désigne deux personnes. */
export function ersatzEinsaetze(week, name) {
  const eins = planSendenEinsaetze(week).filter((e) => e && gleicherName(e.name, name));
  return new Set(eins.map((e) => txt(e.maId)).filter(Boolean)).size > 1 ? null : eins;
}

/** Faut-il d'abord lui envoyer le plan ? `null` : non (pas encore inscrit, étape faite, chaîne arrêtée, déjà envoyé). */
export function ersatzSendeLage({ kette = null, woche = null, waState = null, heute = undefined } = {}) {
  const k = (kette && kette.kontext) || {}, name = txt(k.ersatz);
  if (!kette || kette.abgebrochen || !name || !woche || !waState || !Array.isArray(woche.blocks) || txt(k.weekTag) !== txt(woche.tag)) return null;
  const stand = (code) => ((kette.schritte || []).find((s) => s && s.code === code) || {}).stand;
  if (stand("plan_ersetzen") !== "erledigt" || !stand("bestaetigung_anfordern") || stand("bestaetigung_anfordern") === "erledigt") return null;
  const block = woche.blocks[Number(k.block)], pi = k.pi == null ? null : Number(k.pi);
  if (!block) return null;
  if (zelleBestaetigbar({ week: woche, block, d: Number(k.tag), zellName: name, waState, bi: Number(k.block), pi, ...(heute ? { heute } : {}) })) return null;
  const eins = ersatzEinsaetze(woche, name);
  // Sa case n'est pas (encore) dans la semaine de l'écran : rien à envoyer d'ici.
  if (eins && !eins.length) return null;
  return { name, zweiGleiche: !eins };
}

/** L'état de confirmation de la case de la chaîne, tel que l'écran du plan le tient à jour ; "" = inconnu. */
export function ersatzAntwort(kette, statusMap) {
  const k = (kette && kette.kontext) || {};
  if (!statusMap || typeof statusMap.get !== "function" || k.pi == null) return "";
  return txt((statusMap.get(`${txt(k.weekTag)}_${Number(k.block)}_${Number(k.tag)}_${Number(k.pi)}`) || {}).st);
}

/** Le geste humain : l'envoi de la maison, pour cette seule personne. Rend `true` si le plan est parti. */
export async function ersatzPlanSenden({ name, week, senden = planAnAlleSenden, ...rest }) {
  const eins = ersatzEinsaetze(week, name);
  if (!eins || !eins.length) return false;
  return (await senden({ ...rest, week, eins, nurNeue: true })) === true;
}
