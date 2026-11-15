// AV-20 (VW-02) — UNE SECONDE LIVRAISON SE SIGNALE, ELLE NE SE REBOOKE PAS.
//
// `psaBestellungLiefern` sort en silence sur une commande déjà « geliefert »
// (`return b`). L'écran ne voit pas la différence et annonce « Geliefert —
// Bestand & Kosten gebucht » : l'utilisateur croit avoir réservé un second
// stock et une seconde dépense. Pire, le chemin dual repassait un upsert
// `kosten_positionen` sur la même `kostenId`.
//
// Règle : la sortie porte un drapeau `schonGeliefert`. L'écran le lit et dit la
// vérité ; le chemin dual s'abstient. Rien n'est écrit deux fois, dans aucun
// des deux cas — le changement est ce qui est DIT.
//
// Interrupteur AUS par défaut : la sortie est l'objet reçu, au même octet, et
// l'écran garde son texte. Fiche : docs/schalter/verwaltung-psa-zweite-lieferung.md
import { schalterAn } from "../../data/backendFlag.js";

export const PSA_ZWEITE_LIEFERUNG_SCHALTER = "verwaltung:psa_zweite_lieferung";

export function psaZweiteLieferungAn() {
  try { return schalterAn(PSA_ZWEITE_LIEFERUNG_SCHALTER); } catch { return false; }
}

/** La sortie d'une commande DÉJÀ livrée. AUS : l'objet reçu, au même octet. */
export function schonGeliefertMarkieren(b) {
  if (!psaZweiteLieferungAn() || !b || typeof b !== "object") return b;
  return { ...b, schonGeliefert: true };
}

/** Le chemin dual doit-il écrire la position de coût ? */
export function darfKostenBuchen(neu) {
  if (!psaZweiteLieferungAn()) return true;
  return !(neu && neu.schonGeliefert);
}
