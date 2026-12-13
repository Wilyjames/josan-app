// ============================================================
//  Z1 · Q3 (13.12.2026) — G5 : la dernière Sendung du plan, partagée (clé zwilling:q3_konzept_1213).
//  « Plan an alle senden » la dépose après un envoi RÉUSSI ; la carte « Mitgezogen » la lit. AUS : rien n'est déposé.
//  Ce qui est gardé : la semaine (tag), les chantiers de l'envoi, les modules relus (A8) et les besoins « Auto » de la
//  semaine (Mitarbeiter-ID, jour, chantier — 147/169) — aucun nom de personne, en mémoire seulement.
// ============================================================
import { useSyncExternalStore } from "react";
import { q3An } from "./schalter.js";
import { baustellenDerSendung } from "./mitziehen.js";
import { vorschlaegeNachziehen } from "./nachziehen.js";
import { autoBedarfDerWoche } from "./fuhrparkMit.js";
import { queryClient } from "../../../data/queryClient.js";

let stand = null;
const hoerer = new Set();
const melden = () => { for (const f of [...hoerer]) { try { f(); } catch { /* un lecteur ne casse pas les autres */ } } };

/** Après un envoi réussi : { weekTag, baustellen, am } ; clé AUS ou semaine illisible : rien. */
export function sendungMelden(week, einsaetze, jetzt = new Date(), client = queryClient) {
  if (!q3An() || !week || !week.tag) return false;
  const nachgezogen = vorschlaegeNachziehen(client);   // A8 : les propositions des modules se relisent contre le plan envoyé
  stand = Object.freeze({ weekTag: String(week.tag), baustellen: Object.freeze(baustellenDerSendung(einsaetze)), am: jetzt.toISOString(), nachgezogen: Object.freeze(nachgezogen), autoBedarf: Object.freeze(autoBedarfDerWoche(week)) });   // 147/169 : besoins « Auto » (ID, jour, chantier) — aucun nom, en mémoire seulement
  melden();
  return true;
}
export function sendungVergessen() { stand = null; melden(); }
export const sendungJetzt = () => stand;
function abonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
export function useSendung() { return useSyncExternalStore(abonnieren, sendungJetzt, sendungJetzt); }
