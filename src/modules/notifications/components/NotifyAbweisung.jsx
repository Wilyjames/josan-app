// ============================================================
//  08.10.2026, lot 522 : LE REFUS DE `notify` SE DIT À L'ÉCRAN.
//
//  Le miroir de la cloche vers la table `notifications` (chaîne push) part
//  en arrière-plan, après que le geste a déjà dit « gespeichert ». Son refus
//  (un 400 de la fonction, ou une forme qu'elle aurait refusée et que le
//  client n'envoie donc pas) n'avait aucune voix : seul l'onglet réseau le
//  montrait. Cette sentinelle écoute l'événement que `notifyForm.js` émet et
//  le pose en toast, avec le motif de la fonction. Le geste lui-même reste
//  fait : la cloche de la maison (KV) a reçu l'avis, c'est le téléphone qui
//  ne le recevra pas, et c'est exactement ce que la phrase dit.
//  Rend null.
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { NOTIFY_ABGEWIESEN } from "../notifyForm.js";

export default function NotifyAbweisung({ toast }) {
  useEffect(() => {
    if (typeof window === "undefined" || !toast) return undefined;
    const hoeren = (e) => {
      const d = (e && e.detail) || {};
      toast(tt("Push-Benachrichtigung nicht zugestellt, die Glocke in der App hat sie") + ` (${d.grund || "?"}${d.status ? ", HTTP " + d.status : ""})`, "warn");
    };
    window.addEventListener(NOTIFY_ABGEWIESEN, hoeren);
    return () => window.removeEventListener(NOTIFY_ABGEWIESEN, hoeren);
  }, [toast]);
  return null;
}
