// ============================================================
//  AUD-D20-G5-003 (04.11.2026) — BOOT MA : LA PART PART AVEC LA LIGNE.
//
//  Mesuré (scripts/r355/boot-zeit.mjs, mitarbeiter/390, CPU ×4, RTT 150 ms,
//  Brotli, ma_schlank an) : après le code, trois vagues de données en série
//  avant le premier écran — index, puis lignes (`app_state … in(key)`), puis
//  pour CHAQUE lot de lignes que la RLS cache au Mitarbeiter la part
//  (`app_state_eigen_viele_lesen`). Les clés partagées (kvEigen.js,
//  EIGEN_SCHLUESSEL) sont TOUJOURS cachées au Mitarbeiter : sa ligne revient
//  absente, la part suit — un aller-retour entier (≈ 250–350 ms) sur le
//  chemin critique, deux fois au démarrage (états, semaines).
//
//  CE QUE CE MODULE FAIT : pour une session dont le profil chargé est
//  `mitarbeiter` (lib/letzteRolle.js, posé par AuthGate APRÈS chaque profil
//  lu, donc avant l'App), la lecture de la part démarre EN MÊME TEMPS que celle
//  des lignes. Elle n'est PRISE que pour les clés dont la ligne est revenue
//  absente — exactement celles que l'ancien chemin aurait demandées ; pour ces
//  clés, la réponse est traitée par la même fonction (`teilAusAntwort` via
//  kvEigen.eigenVieleRohAuswerten), avec les mêmes effets (« Quelle fehlt »).
//  Une clé dont la ligne est lisible n'est pas touchée (aucun effet de bord).
//  Échec de la lecture anticipée, ou clé non couverte : l'ancien chemin
//  (`eigenVieleLesen`, option `vorab`) lit, tel quel. Tout autre profil : rien ne change.
//  Aucun droit : la RPC est celle que le Mitarbeiter appelait déjà.
//  Banc : src/__tests__/aud-d20-g5-003-eigen-vorab.test.js
// ============================================================
import { eigenSchluessel, eigenVieleRoh, eigenVieleRohAuswerten, EIGEN_VIELE_MAX } from "./kvEigen.js";
import { letzteRolleLesen } from "./letzteRolle.js";

/** La lecture anticipée vaut-elle pour cette session ? (profil chargé = Mitarbeiter) */
export const eigenVorabAn = (rolle = letzteRolleLesen()) => rolle === "mitarbeiter";

/** Démarre (ou non) la part en même temps que les lignes. Rend `{ angestossen, nehmen(offen) }` :
 *  `nehmen` rend la part des clés `offen` (lignes absentes) tirée de la lecture anticipée,
 *  ou `null` (pas lancée, échec, clé non couverte) — l'appelant (kvEigen.eigenVieleLesen,
 *  option `vorab`) lit alors comme avant. */
export function eigenVorab(client, keys, { an = eigenVorabAn(), abbruch = (q) => q } = {}) {
  const liste = [...new Set((Array.isArray(keys) ? keys : []).filter((k) => typeof k === "string" && eigenSchluessel(k)))];
  const spek = an && liste.length && liste.length <= EIGEN_VIELE_MAX && client && typeof client.rpc === "function"
    ? Promise.resolve().then(() => eigenVieleRoh(client, liste, { abbruch })).catch(() => null)
    : null;
  return {
    angestossen: !!spek, deckt: (k) => !!spek && liste.includes(k),   // M3.perf-double : la clé est-elle dans la part anticipée ?
    async nehmen(offen) {
      if (!spek) return null;
      const o = Array.isArray(offen) ? offen : [];
      if (!o.length || !o.every((k) => liste.includes(k))) return null;
      const roh = await spek;
      return roh ? eigenVieleRohAuswerten(o, roh) : null;
    },
  };
}
