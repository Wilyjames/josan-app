// ============================================================
//  nichtGesendet — « gespeichert » ou « nur auf diesem Gerät » ?
//
//  04.11.2026 · Business-Audit AUD-D10-303 / AUD-D11-407. Deux écrans
//  disaient « ✓ gespeichert » (l'Übernahme signée, la Toleranz du Kraftstoff)
//  alors que l'écriture n'était pas partie : `sSet` se résout quand la saisie
//  est MISE EN FILE sur l'appareil (lib/storage.js, `ausstandMerken`), et
//  aucun des deux ne regardait la file.
//
//  La règle : on prend l'instantané de la file pour SA clé avant le geste
//  (`stempel`), on la relit après (`nichtGesendet`). Une entrée nouvelle, ou
//  dont l'horodatage a bougé, est CE geste qui attend — quel qu'en soit le
//  motif (réseau, session, refus). Ce qui attendait déjà, inchangé, n'est pas
//  de nous. Les deux premières fonctions sont pures (bancs sans navigateur) ;
//  les deux dernières lisent la file réelle et ne jettent jamais.
// ============================================================
import { ausstehendeSchreibungen } from "./storage.js";

export const NICHT_GESENDET_GERAET = "Nicht gesendet — liegt nur auf diesem Gerät und wird automatisch nachgesendet, sobald die Verbindung steht.";

export function stempelAus(eintraege, key) {
  const e = (eintraege || []).find((x) => x && x.key === key);
  return e ? e.ts || "?" : null;
}
export function nichtGesendetAus(eintraege, key, vorher = null) {
  const e = (eintraege || []).find((x) => x && x.key === key);
  if (!e) return false;
  return vorher == null || (e.ts || "?") !== vorher;
}
const lesen = () => { try { return ausstehendeSchreibungen(); } catch { return []; } };
export const stempel = (key) => stempelAus(lesen(), key);
export const nichtGesendet = (key, vorher = null) => nichtGesendetAus(lesen(), key, vorher);
