// 25.12.2026 · LE MOIS DE PAIE DANS LA LISTE DE SMART (gemeldet von FONCTIONS-2 : « Bei dir selbst ist nichts offen », während die Tafel « 165 Schichten haben keinen Stundensatz » zeigt).
//  La même lecture que « Mein Zwilling » (zwillingNeu/ablaeufe/lohnSicht.js), pour les mêmes profils (lohnBeiDir : le droit de la paie et sa clé) ; les autres : null, rien n'est lu.
import { useMemo } from "react";
import { lohnBeiDir } from "../../zwillingNeu/ablaeufe/lohnSchalter.js";
import { useLohnMonat } from "../../zwillingNeu/ablaeufe/lohnSicht.js";

/** → null | { kette, laedt, fehlt } ; `fehlt` : le mois ne se lit pas maintenant. `bereit` : la liste est là, la paie passe après elle. */
export function useLohnSchritte(profil, bereit) {
  const an = lohnBeiDir(profil), { kette, laedt, fehler } = useLohnMonat(profil, { an, bereit });
  return useMemo(() => (an ? { kette: kette || null, laedt: !kette && laedt, fehlt: !kette && !!fehler } : null), [an, kette, laedt, fehler]);
}
