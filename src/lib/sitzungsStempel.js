// ============================================================
//  G31 · LE DERNIER GESTE SURVIT AU RECHARGEMENT.
//
//  DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business, relayée par A, kzwp) :
//  « dernière activité gardée sur l'appareil ; au-delà de 25 min, déconnexion
//  même après rechargement ».
//
//  LE DÉFAUT. `SitzungsWache` tenait le dernier geste dans une référence, en
//  mémoire seulement. Un rechargement (ou un onglet fermé puis rouvert) la
//  vidait, le montage comptait comme un geste, et une session restée seule
//  toute une nuit repartait pour 25 minutes pleines.
//
//  LA RÈGLE, en trois cas, lue AU MONTAGE avant tout geste :
//   · un tampon du MÊME compte, expiré      → « abmelden » : on ferme ;
//   · un tampon du même compte, encore vif  → « fortsetzen » : le compteur
//     reprend à CE tampon, pas à zéro (un rechargement automatique n'est pas
//     une présence : sinon une page qui se recharge seule ne fermerait jamais) ;
//   · aucun tampon, ou celui d'un autre compte, ou illisible → « neu » : le
//     compteur part du montage, comme avant.
//  Le tampon est retiré quand le garde se démonte DANS l'app (déconnexion à la
//  main, changement de coque) et quand il déconnecte : une nouvelle connexion
//  ne trouve donc jamais le tampon expiré d'une session finie. Un rechargement
//  ne démonte rien (la page part sans nettoyer) : le tampon reste, c'est voulu.
//
//  Module-FEUILLE, sans import de `storage.js` ni de Supabase : un banc le lit
//  sans DOM. Le magasin et le compte sont donnés par l'appelant. Chaque accès
//  au magasin est dans un try/catch : navigation privée ou quota ne cassent
//  rien, on retombe sur l'ancien comportement (mémoire seule).
// ============================================================
import { sitzungsLage } from "./sitzungsablauf.js";

/** La clé du tampon, une clé de la maison (`josan_*`). */
export const STEMPEL_KEY = "josan_sitzung_letzte";

/** On n'écrit pas le magasin à chaque roulette : une écriture au plus toutes
 *  les dix secondes. L'erreur possible (10 s) est cent fois sous le délai. */
export const STEMPEL_TAKT_MS = 10 * 1000;

const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Le tampon du compte `konto`, ou `null` (pas de compte, pas de tampon,
 *  tampon d'un autre compte, magasin refusé ou contenu illisible). */
export function stempelLesen(speicher, konto) {
  if (!speicher || !konto) return null;
  try {
    const roh = speicher.getItem(STEMPEL_KEY);
    if (!roh) return null;
    const o = JSON.parse(roh);
    if (!o || o.konto !== String(konto)) return null;
    return zahl(o.at);
  } catch { return null; }
}

/** Écrit le tampon ; rend `true` seulement si le magasin l'a accepté. */
export function stempelSchreiben(speicher, konto, at) {
  if (!speicher || !konto || zahl(at) === null) return false;
  try { speicher.setItem(STEMPEL_KEY, JSON.stringify({ konto: String(konto), at })); return true; }
  catch { return false; }
}

/** Retire le tampon (fin de session dans l'app). */
export function stempelLoeschen(speicher) {
  if (!speicher) return false;
  try { speicher.removeItem(STEMPEL_KEY); return true; }
  catch { return false; }
}

/** Ce que le montage doit faire, à `jetzt`, face au tampon `gespeichert`.
 *  @returns `{ tun: "abmelden"|"fortsetzen"|"neu", letzte, lage }` —
 *  `letzte` est la référence à poser dans le compteur (`null` pour « neu »). */
export function startNachStempel(gespeichert, jetzt, opt = {}) {
  const lage = sitzungsLage(gespeichert, jetzt, opt);
  if (zahl(gespeichert) === null || !lage.lesbar) return { tun: "neu", letzte: null, lage };
  if (lage.abgelaufen) return { tun: "abmelden", letzte: gespeichert, lage };
  return { tun: "fortsetzen", letzte: Math.min(gespeichert, zahl(jetzt) ?? gespeichert), lage };
}
