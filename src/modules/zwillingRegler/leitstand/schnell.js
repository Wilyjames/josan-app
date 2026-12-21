// ============================================================
//  HOTFIX (14.12.2026, AUTO-RES sur ordre de DOK) — « le Leitstand démarre très lentement ».
//  Clé hotfix:leitstand_schnell_1214 (client seul). Seul « an » allume ; toute erreur = AUS : le code d'hier, au caractère près.
//  AN : les MÊMES chiffres, plus vite — lectures indépendantes en parallèle, morceaux paresseux préchargés, données affichées
//  sans attendre les deux écritures de l'historique, prévision des faits mémoïsée, liste des cas stable par contenu.
//  Aucune formule, aucun seuil, aucune lecture en plus.
// ============================================================
import { useRef } from "react";
import { schalterAn } from "../../../data/backendFlag.js";

export const LEITSTAND_SCHNELL_SCHALTER = "hotfix:leitstand_schnell_1214";
export const leitstandSchnellAn = () => { try { return schalterAn(LEITSTAND_SCHNELL_SCHALTER) === true; } catch { return false; } };

/** La même référence tant que le CONTENU est le même (clé AN) ; AUS : la valeur reçue, telle quelle. */
export function useStabilNachInhalt(wert, an) {
  const ref = useRef({ sig: undefined, wert });
  if (!an) return wert;
  let sig;
  try { sig = JSON.stringify(wert); } catch { return wert; }
  if (sig === undefined || sig !== ref.current.sig) ref.current = { sig, wert };
  return ref.current.wert;
}

/** Précharge, sans attendre, les morceaux paresseux que la lecture du Leitstand importe l'un après l'autre (clé AN). */
export function leitstandVorladen() {
  for (const f of [() => import("../../projekte/lvCockpit.js"), () => import("../../antraege/repository.js"), () => import("../../notifications/erreichbarkeit.js"),
    () => import("../messung/laden.js"), () => import("../../projekte/alarmZentrale.js"), () => import("../../unterkunft/repository.js"), () => import("./fichenIndex.json"),
    () => import("../../projekte/lnVersand/lnVersandDaten.js"), () => import("../../../lib/storage.js")]) {
    try { Promise.resolve().then(f).catch(() => {}); } catch { /* le préchargement n'empêche jamais la lecture */ }
  }
}
