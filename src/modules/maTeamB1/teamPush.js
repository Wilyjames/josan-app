// ============================================================
//  08.11.2026 · LAUF 4 · B1-r5 — le bandeau « Benachrichtigungen aus » sur la VRAIE permission (B, point 3 : fonction manquante).
//  getPushStatus() (notifications/push.js) tranche : 'aktiv' → pas de bandeau ; 'inaktiv' (pas d'abonnement) et 'verweigert'
//  (Notification.permission = denied) → bandeau ; 'unsupported' | 'kein_schluessel' | 'kein_sw' | 'nicht_bereit' → rien : le geste
//  ne pourrait pas aboutir, on ne propose pas ce qu'on ne peut pas faire. « Einschalten » = subscribeToPush() (demande la permission) ;
//  « Später » masque pour la session. Nur-Ansicht (viewAs) : jamais de bandeau (l'abonnement est celui du compte connecté).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { getPushStatus, subscribeToPush, pushProbeSenden } from "../notifications/push.js";

/** Pur : le bandeau s'affiche-t-il pour cet état ? */
export const zeigePushBanner = (status, { nurLesen = false, spaeter = false } = {}) =>
  !nurLesen && !spaeter && (status === "inaktiv" || status === "verweigert");

/** 09.11 (le propriétaire : « ça redemande à chaque fois… les notifications ne marchent pas ») : un échec se DIT (avant : silence). */
export const pushFehlerText = (grund) => (grund === "verweigert"
  ? "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen dieser Seite erlauben."
  : "Benachrichtigungen konnten nicht eingeschaltet werden" + (grund ? " (" + grund + ")" : "") + ". Bitte später erneut versuchen.");

export function useTeamPush({ nurLesen = false, status = getPushStatus, anmelden = subscribeToPush, toast = null, probe = pushProbeSenden } = {}) {
  const [st, setSt] = useState(null);
  const [spaeter, setSpaeter] = useState(false);
  useEffect(() => {
    let tot = false;
    if (nurLesen) return () => {};   // Nur-Ansicht : pas de lecture ; zeigePushBanner rend false
    Promise.resolve().then(status).then((s) => { if (!tot) setSt(s); }).catch(() => { if (!tot) setSt(null); });
    return () => { tot = true; };
  }, [nurLesen, status]);
  const einschalten = useCallback(async () => {
    try {
      const r = await anmelden();
      setSt(r && r.ok ? "aktiv" : (r && r.grund === "verweigert" ? "verweigert" : st));
      if (r && r.ok) {
        if (toast) toast("Benachrichtigungen aktiviert ✓ — eine Testnachricht kommt gleich.");
        // la preuve sur l'appareil : une notification de test, tout de suite (même chemin que la carte du Profil)
        Promise.resolve().then(() => probe && probe({ titel: "Josan", text: "Benachrichtigungen sind aktiv ✓" })).catch(() => {});
      } else if (toast) toast(pushFehlerText(r && r.grund), "warn");
    } catch (e) { if (toast) toast(pushFehlerText(String((e && e.message) || e)), "err"); }
  }, [anmelden, st, toast, probe]);
  const spaeterJetzt = useCallback(() => setSpaeter(true), []);
  return { pushAus: zeigePushBanner(st, { nurLesen, spaeter }), onEinschalten: einschalten, onSpaeter: spaeterJetzt, status: st };
}
