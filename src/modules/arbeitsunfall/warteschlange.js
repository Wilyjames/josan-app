// ============================================================
//  T01 · FILE HORS LIGNE DE LA DÉCLARATION (ordre M1 12.11 08:00Z, wagon séparé).
//  Sur le chantier le réseau manque, et une déclaration légale ne se perd pas. Mais ce sont des données
//  médicales sur un téléphone partagé. D'où trois règles :
//   · MINIMUM : on ne garde que les champs de la RPC (`FELDER`), rien d'autre (aucun nom, aucune
//     liste, aucune réponse du serveur). Le binaire de la photo n'entre JAMAIS ici (n°416) : il passe par la
//     file de fichiers existante (files.js:36, IndexedDB), la file ne garde que son id.
//   · EFFACÉ : chaque entrée disparaît dès que le serveur l'a prise ; la clé disparaît avec la dernière.
//   · LE SEUL DÉCLARANT : la clé porte l'uid de la session (`josan:arbeitsunfall:warten:<uid>`) ; un autre
//     compte sur le même téléphone ne la lit pas (ni l'écran, ni le rejeu, qui part avec SA session).
//  Le rejeu est idempotent : `arbeitsunfall_melden` ne fait qu'une déclaration par id (20261112418460).
// ============================================================
export const FELDER = ["id", "am", "baustelle", "hergang", "koerperteil", "zeuge", "ersteHilfe", "arbeitsunfaehig", "fotoDatei"];
const SCHLUESSEL = (uid) => "josan:arbeitsunfall:warten:" + uid;
/** MA-TELEFON 24.12 : la file a changé (components/UnfallAbgelehntHinweis.jsx la relit). */
export const UNFALL_LISTE_EREIGNIS = "josan:unfall-warteliste";
const sagen = () => { try { globalThis.window?.dispatchEvent?.(new Event(UNFALL_LISTE_EREIGNIS)); } catch { /* sans fenêtre */ } };
/** Une déclaration attend-elle sur cet appareil, quel que soit le compte ? (Dit seulement s'il faut aller lire.) */
export function unfallLiegtHier() { const l = lager(); try { return !!l && Array.from({ length: l.length }, (_, i) => String(l.key(i))).some((k) => k.startsWith(SCHLUESSEL(""))); } catch { return false; } }

let lagerBanc = null;
export function _lagerSetzen(l) { lagerBanc = l || null; }
function lager() {
  if (lagerBanc) return lagerBanc;
  try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; }
}

export function minimal(f) {
  const out = {};
  for (const k of FELDER) if (f && f[k] !== undefined) out[k] = f[k];
  return out;
}

export function wartende(uid) {
  const l = lager(); if (!uid || !l) return [];
  try { const v = JSON.parse(l.getItem(SCHLUESSEL(uid)) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
function schreiben(uid, liste) {
  const l = lager(); if (!uid || !l) return false;
  try { if (liste.length) l.setItem(SCHLUESSEL(uid), JSON.stringify(liste)); else l.removeItem(SCHLUESSEL(uid)); sagen(); return true; } catch { return false; }
}

/** Pose une déclaration en attente (même id = remplacée, jamais doublée). Rend false si l'appareil ne peut rien garder. */
export function einreihen(uid, f) {
  const e = minimal(f); if (!uid || !e.id) return false;
  return schreiben(uid, wartende(uid).filter((x) => x.id !== e.id).concat([e]));
}
export function entfernen(uid, id) { return schreiben(uid, wartende(uid).filter((x) => x.id !== id)); }

/** Rejoue la file de `uid` avec `melden`. Pris → effacé ; sans réseau → on s'arrête (tout reste) ;
 *  refus du serveur → l'entrée reste, marquée `fehler` (le MA la voit et peut la retirer). */
export async function nachholen(uid, melden, unterwegs = null) {   // `unterwegs` : les id dont l'envoi court déjà dans cette page
  const gesendet = [];
  for (const e of wartende(uid)) {
    if (unterwegs && unterwegs.has(e.id)) continue;
    try { const r = await melden(minimal(e)); entfernen(uid, e.id); gesendet.push(r); }
    catch (err) {
      if (err && err.ohneNetz) break;
      schreiben(uid, wartende(uid).map((x) => (x.id === e.id ? { ...x, fehler: String((err && err.message) || "Nicht gespeichert").slice(0, 200) } : x)));
    }
  }
  return gesendet;
}
