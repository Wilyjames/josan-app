// ============================================================
//  11.11.2026 · M1.c-kraft — LA PORTE DU TANKBELEG N'EST PAS LA RELANCE.
//
//  `belegFehlt` (logic.js) répond à « faut-il RÉCLAMER le Beleg ? » : puce
//  rouge, Mahnungen, compteurs. Depuis AUD-D11-307 il est faux avant la
//  Fahrt, et faux dès qu'une Rückzahlung est ouverte. L'écran du Mitarbeiter
//  s'en servait aussi pour MONTER le dépôt : payé aujourd'hui pour demain,
//  l'homme qui tanke ce soir n'avait aucune porte avant minuit ; celui qui
//  retrouve son ticket pendant une Rückzahlung n'en avait jamais.
//
//  La porte suit ce que le magasin accepte (`belegEinreichen` : de l'argent
//  est parti, le Beleg est « fehlt »), moins les cas que la maison a CLOS
//  (0 € versé, Belegverlust enregistré, fehlendes Geld, Rückzahlung soldée).
//  Elle n'ouvre rien que le magasin refuse, et ne réclame rien de plus.
// ============================================================
import { belegFehlt, belegNochNichtFaellig } from "./logic.js";

export function belegTuerOffen(anfrage, now = new Date()) {
  if (!anfrage || !anfrage.transaktion) return false;
  const b = anfrage.beleg;
  if (b && b.status !== "fehlt") return false;
  if (belegFehlt(anfrage, now)) return true;
  if (anfrage.belegVerlust || anfrage.fehlendesGeld || anfrage.rueckzahlungStatus === "erledigt") return false;
  const gezahlt = anfrage.transaktion.betrag != null ? +anfrage.transaktion.betrag
    : anfrage.betragFreigegeben != null ? +anfrage.betragFreigegeben : null;
  if (gezahlt === 0) return false;
  return belegNochNichtFaellig(anfrage, now) || anfrage.rueckzahlungStatus === "offen";
}

/** « Beleg senden » : fermé pendant l'envoi ET après l'accusé d'écriture (le formulaire est encore plein
 *  jusqu'à la relecture qui démonte le dépôt : un 2e tap repartait avec de nouveaux ids). */
export function sendeKnopfGesperrt({ busy, gesendet, fotos, betrag }) {
  return !!busy || !!gesendet || !(fotos && fotos.length) || !String(betrag == null ? "" : betrag).trim();
}
