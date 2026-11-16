// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A (#43 6533064417) — « VERSIONEN
//  ANZEIGEN » RECHARGE CE QUI A QUITTÉ LA CLÉ.
//
//  POURQUOI CE FICHIER. Les écrans qui montrent la chaîne (le volet
//  « Versionen » de DokumentAnsicht) ne l'obtiennent PAS de
//  `dokumentAblage.kette()` : ils la calculent eux-mêmes sur le catalogue
//  qu'ils ont déjà en main (`versionsKette(alle, wurzel)`, MaDokument.jsx:125,
//  PhaseCSchirme.jsx:186). Une fois les versions dépassées sorties de la clé,
//  ce calcul ne les voit plus — l'écran montrerait « Versionen (1) » pour une
//  chaîne de 71. La promesse de DOK-SCHLANK (« la chaîne reste entièrement
//  consultable ») se tiendrait au serveur et se perdrait à l'écran.
//
//  CE CROCHET LA RECHARGE, ET L'INTERRUPTEUR NE LE COMMANDE PAS (R3, #36,
//  sur l'avis de K3-PRÜFER-XY) : il tire `dokumente_versionen_lesen` UNE fois
//  par racine, interrupteur allumé OU éteint, et rend la chaîne réunie
//  (`ketteVereinen` : la clé a le dernier mot). RAISON, mesurée (bévue D,
//  #43 6534642391) : la masse-auslagerung du script ne dépend d'AUCUN
//  interrupteur, et la porte automatique est derrière celui-ci — donc avec
//  l'interrupteur éteint l'archive peut être PLEINE, et un crochet qui le
//  regardait montrait 1 version pour une chaîne de 71. Lire ne coûte qu'un
//  RPC par racine ouverte (mémorisé), et quand il n'y a rien à ajouter
//  `ketteErgaenzt` rend la MÊME référence : aucun `useEffect` en aval ne se
//  relance. C'est la lecture qui ne doit jamais perdre une fassung ;
//  l'ÉCRITURE (la porte automatique) reste, elle, derrière l'interrupteur.
//
//  La séparation crochet / règle est celle de `useEinDokument.js` :
//  `versionenArchiv.js` reste PUR et se mesure sans React.
//  Bancs : src/lib/dokument/__tests__/k3-dok-schlank-vorversionen.test.js
//          src/lib/dokument/__tests__/k3-dok-kette-ansicht.test.js (R3)
//          src/__tests__/w4/k3-dokument-kette-archiv-pglite.test.js ⑨
// ============================================================
import { useEffect, useState } from "react";
import { archivKetteStand, ketteErgaenzt } from "./versionenArchiv.js";

const geladen = new Map();   // wurzel → la chaîne d'archive déjà lue (l'ouverture suivante la montre tout de suite)

/** La chaîne de `wurzel`, complétée par l'archive — TOUJOURS, sans regarder
 *  l'interrupteur. Rend `kette` TELLE QUELLE quand l'archive est vide, en
 *  panne, ou pas encore lue : l'écran montre ce qu'il a, jamais rien. */
/** CE QUE FAIT L'EFFET, hors de React — donc mesurable. L'archive d'une racine
 *  est lue UNE fois (puis mémorisée), et cette lecture ne consulte AUCUN
 *  interrupteur : c'est LA place où une telle garde serait remise, et le banc
 *  `k3dok/kv-volle-kette-ohne-schalter` rougit si elle y revient. */
export async function archivNachladen(wurzel, opts = {}) {
  const w = String(wurzel == null ? "" : wurzel).trim();
  if (!w) return [];
  if (geladen.has(w)) return geladen.get(w);
  // l-revue-b (11.11.2026) : une PANNE (hors ligne, 503) n'est pas « pas
  // d'archive » — elle n'est pas mémorisée, l'ouverture suivante relit.
  const { kette, gelesen } = await archivKetteStand(w, opts);
  if (gelesen) geladen.set(w, kette);
  return kette;
}

/** L'EFFET ENTIER, hors de React — donc mesurable À SON COMPORTEMENT, et pas
 *  seulement par la lecture de son texte.
 *
 *  POURQUOI CETTE FORME (K3-PRÜFER-XY, mutation N3, #36 6535826084). Une garde
 *  d'interrupteur REMISE ICI mais écrite SANS le mot `archivAktiv` — par un
 *  import direct de `backendFlag`, par exemple — survivait à tout : les
 *  assertions de source cherchaient le mot, et le seul banc qui jouait une
 *  vraie lecture tournait sur une archive VIDE. L'effet est donc appelable
 *  tel quel : le banc lui passe `setzen` et compte ce qui en sort. Une garde
 *  posée n'importe où sur ce chemin, de n'importe quelle écriture, empêche
 *  `setzen` d'être appelé — et le banc rougit.
 *
 *  Rend la fonction d'arrêt, comme l'effet. */
export function volleKetteEffekt(wurzel, setzen, opts = {}) {
  const w = String(wurzel == null ? "" : wurzel).trim();
  if (!w) return () => {};
  let weg = false;
  archivNachladen(w, opts)
    .then((a) => { if (!weg) setzen(a && a.length ? a : null); })
    .catch(() => { /* une chaîne qui ne se complète pas reste celle de la clé */ });
  return () => { weg = true; };
}

export function useVolleVersionsKette(kette, wurzel) {
  const w = String(wurzel == null ? "" : wurzel).trim();
  const [aus, setAus] = useState(() => geladen.get(w) || null);
  useEffect(() => volleKetteEffekt(w, setAus), [w]);
  // La décision est PURE et vit dans versionenArchiv.js#ketteErgaenzt (rien à
  // ajouter ⇒ la MÊME référence). Elle y est mesurée ; ici il ne reste que la
  // lecture, que les bancs de la maison ne peuvent pas jouer (renderToStaticMarkup
  // n'exécute aucun useEffect).
  return ketteErgaenzt(kette, aus);
}

/** Banc : oublier les chaînes d'archive déjà lues. */
export function _versionenArchivVergessen() { geladen.clear(); }

/** Banc : poser une chaîne d'archive comme DÉJÀ lue, pour mesurer ce que les
 *  écrans rendent une fois l'archive en main. Les bancs de la maison rendent
 *  par `renderToStaticMarkup`, qui n'exécute AUCUN `useEffect` : sans cela, le
 *  rechargement ne serait pas mesurable à l'écran. L'état initial du crochet
 *  lit cette carte (c'est aussi ce qui fait qu'une seconde ouverture montre la
 *  chaîne tout de suite), donc un rendu serveur suffit alors. */
export function _versionenArchivLegen(wurzel, kette) {
  geladen.set(String(wurzel == null ? "" : wurzel).trim(), kette || []);
}
