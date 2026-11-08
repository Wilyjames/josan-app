// ============================================================
//  08.11.2026 · LAUF 4 · B1-r5 — le bandeau « Benachrichtigungen aus » sur la VRAIE permission (B, point 3 : fonction manquante).
//  getPushStatus() (notifications/push.js) tranche : 'aktiv' → pas de bandeau ; 'inaktiv' (pas d'abonnement) et 'verweigert'
//  (Notification.permission = denied) → bandeau ; 'unsupported' | 'kein_schluessel' | 'kein_sw' | 'nicht_bereit' → rien : le geste
//  ne pourrait pas aboutir, on ne propose pas ce qu'on ne peut pas faire. « Einschalten » = subscribeToPush() (demande la permission) ;
//  « Später » masque pour la session. Nur-Ansicht (viewAs) : jamais de bandeau (l'abonnement est celui du compte connecté).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { getPushStatus, subscribeToPush } from "../notifications/push.js";

/** Pur : le bandeau s'affiche-t-il pour cet état ? */
export const zeigePushBanner = (status, { nurLesen = false, spaeter = false } = {}) =>
  !nurLesen && !spaeter && (status === "inaktiv" || status === "verweigert");

export function useTeamPush({ nurLesen = false, status = getPushStatus, anmelden = subscribeToPush } = {}) {
  const [st, setSt] = useState(null);
  const [spaeter, setSpaeter] = useState(false);
  useEffect(() => {
    let tot = false;
    if (nurLesen) return () => {};   // Nur-Ansicht : pas de lecture ; zeigePushBanner rend false
    Promise.resolve().then(status).then((s) => { if (!tot) setSt(s); }).catch(() => { if (!tot) setSt(null); });
    return () => { tot = true; };
  }, [nurLesen, status]);
  const einschalten = useCallback(async () => {
    try { const r = await anmelden(); setSt(r && r.ok ? "aktiv" : (r && r.grund === "verweigert" ? "verweigert" : st)); } catch { /* le bandeau reste */ }
  }, [anmelden, st]);
  const spaeterJetzt = useCallback(() => setSpaeter(true), []);
  return { pushAus: zeigePushBanner(st, { nurLesen, spaeter }), onEinschalten: einschalten, onSpaeter: spaeterJetzt, status: st };
}
