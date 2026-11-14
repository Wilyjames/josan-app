// ============================================================
//  K3-FIX-WAECHTER-SERVER · 30.10.2026 — deux faits que l'écran disait faux.
//
//  10-M1 · UN MONTANT ABSENT N'EST PAS 0 €. Sans `kraftstoff.bearbeiten` ni
//  `lohn.betraege_lesen`, le serveur retire le montant des mouvements des
//  autres et leur compte (spec 20261027040770). `saldenListe` comptait alors
//  0,00 € par personne ; le solde et l'Aufrechnung deviennent `null`, et
//  l'écran dit « nicht sichtbar ».
//
//  10-K4 · LA FREIGABE ENTIÈREMENT COMPENSÉE. Quand l'Aufrechnung mange toute
//  la Freigabe, le MA lit « Gesendet: 0,00 € » et on lui réclame pourtant le
//  Tankbeleg. C'est juste (il a tanké, la dette est soldée par ce plein) ; la
//  cloche et la relance le disent au lieu de se contredire.
//
//  Fichier à part : logic.js et repository.js sont cités par ligne (LAUF 4).
// ============================================================
const rund2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Le montant d'un mouvement est-il lu (et non retiré par le serveur) ? */
export function betragSichtbar(b) {
  const v = b && b.betrag;
  return v !== undefined && v !== null && v !== "" && Number.isFinite(+v);
}

export const VOLL_VERRECHNET_HINWEIS = "Vollständig mit offener Differenz verrechnet — der Tankbeleg ist trotzdem nötig.";

export function vollVerrechnet({ auszahlung, aufrechnung } = {}) {
  return rund2(auszahlung) === 0 && rund2(aufrechnung) > 0;
}

/** Le même fait, lu sur le Tankbeleg (`betragGesendet` = versé, `betragAusgezahlt` = libéré). */
export function belegVollVerrechnet(beleg) {
  if (!beleg || beleg.betragAusgezahlt == null || beleg.betragGesendet == null) return false;
  return vollVerrechnet({ auszahlung: beleg.betragGesendet, aufrechnung: rund2(beleg.betragAusgezahlt) - rund2(beleg.betragGesendet) });
}

/** La relance du MA, complétée quand la Freigabe a été entièrement compensée. */
export function mitVollHinweis(beleg, meldung) {
  return belegVollVerrechnet(beleg) ? { ...meldung, text: `${meldung.text} ${VOLL_VERRECHNET_HINWEIS}` } : meldung;
}
