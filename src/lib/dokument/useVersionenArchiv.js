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
//  CE CROCHET LA RECHARGE. Interrupteur ÉTEINT (Standard, et l'état de Prod) :
//  il ne fait RIEN — aucun appel, et il rend la MÊME référence que celle qu'on
//  lui passe, pour qu'aucun `useMemo` ni `useEffect` en aval ne se relance.
//  Allumé : il tire `dokumente_versionen_lesen` une fois par racine et rend la
//  chaîne réunie (`ketteVereinen` : la clé a le dernier mot).
//
//  La séparation crochet / règle est celle de `useEinDokument.js` :
//  `versionenArchiv.js` reste PUR et se mesure sans React.
//  Bancs : src/lib/dokument/__tests__/k3-dok-schlank-vorversionen.test.js
// ============================================================
import { useEffect, useState } from "react";
import { archivAktiv, archivKette, ketteErgaenzt } from "./versionenArchiv.js";

const geladen = new Map();   // wurzel → la chaîne d'archive déjà lue (l'ouverture suivante la montre tout de suite)

/** La chaîne de `wurzel`, complétée par l'archive quand l'interrupteur est
 *  allumé. Rend `kette` TELLE QUELLE quand il est éteint, en panne, ou tant
 *  que l'archive n'est pas lue : l'écran montre ce qu'il a, jamais rien. */
export function useVolleVersionsKette(kette, wurzel) {
  const w = String(wurzel == null ? "" : wurzel).trim();
  const [aus, setAus] = useState(() => geladen.get(w) || null);
  useEffect(() => {
    if (!w) return undefined;
    let weg = false;
    (async () => {
      if (!(await archivAktiv())) return;
      const a = geladen.has(w) ? geladen.get(w) : await archivKette(w);
      geladen.set(w, a);
      if (!weg) setAus(a && a.length ? a : null);
    })().catch(() => { /* une chaîne qui ne se complète pas reste celle de la clé */ });
    return () => { weg = true; };
  }, [w]);
  // La décision est PURE et vit dans versionenArchiv.js#ketteErgaenzt (rien à
  // ajouter ⇒ la MÊME référence). Elle y est mesurée ; ici il ne reste que la
  // lecture, que les bancs de la maison ne peuvent pas jouer (renderToStaticMarkup
  // n'exécute aucun useEffect).
  return ketteErgaenzt(kette, aus);
}

/** Banc : oublier les chaînes d'archive déjà lues. */
export function _versionenArchivVergessen() { geladen.clear(); }
