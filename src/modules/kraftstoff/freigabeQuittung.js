// ============================================================
//  P063-F5 (parcours 063, 11.11) — LA QUITTANCE DE LA FREIGABE.
//  Hors ligne, l'écriture part dans la file locale et `geschrieben` répond
//  tout de suite : l'écran annonçait « ✓ Angenommen » alors que rien n'était
//  parti, et fermait la carte. Hors ligne, la quittance le DIT et la carte
//  reste ouverte jusqu'au vrai retour du serveur. Aucun montant changé.
// ============================================================
import { euro } from "../../lib/format.js"; import { WARTET_GERAET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";

/** Le poste est-il hors ligne ? (le doute = en ligne : on ne crie pas). */
export const istOffline = () => typeof navigator !== "undefined" && navigator.onLine === false;

/** `{ text, schliessen }` pour la réponse `r` de `annehmen`. */
export function freigabeQuittung(r, { offline = false, wartet = false, tt = (x) => x } = {}) {   // A4 24.12 : `wartet` = le serveur en panne, l'écriture est encore dans la file
  const kopf = offline || wartet
    ? `⏳ ${tt(offline ? "Offline gespeichert — wird gesendet, sobald Netz da ist" : WARTET_GERAET_TEXT)} — `
    : `✓ ${tt("Angenommen")} — `;
  const text = kopf + euro(r && r.betragFreigegeben)
    + (r && r.aufrechnung > 0 ? ` · ${tt("Aufrechnung")} ${euro(r.aufrechnung)} → ${tt("gesendet")} ${euro(r.auszahlung)}` : "");
  return { text, schliessen: !offline && !wartet };
}
