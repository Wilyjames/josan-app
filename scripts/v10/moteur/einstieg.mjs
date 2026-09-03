// scripts/v10/moteur/einstieg.mjs
// 03.09.2026 (soir, Supervision, K-1799) — QUI EST LE POINT D'ENTREE ?
// Six modules de scripts/v10 sont a la fois bibliotheque et CLI et
// decidaient « suis-je lance en direct ? » par un SUFFIXE de nom de
// fichier : process.argv[1].endsWith("confronteur.mjs"). Toute sonde
// dont le NOM se termine par le nom du module faisait donc tourner le
// RUNNER du module a sa place — usage imprime, process.exit(2), et la
// mesure importee ne jouait pas une seule ligne. Le couloir qui lisait
// le code de sortie inscrivait « SANS MESURE (exit 2) » pour SA PROPRE
// sonde alors que le module mesure etait sain (K-1799, reproduit en
// machine par deux fichiers au code identique, seul le nom differait).
// La regle vit ici, en fonction PURE, et les six modules l'IMPORTENT
// sans en garder copie (lecon de K-1778 : une regle recopiee est une
// regle sans garde).

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Vrai seulement si le module dont on donne l'`import.meta.url` est
 * LUI-MEME le fichier que node a recu en argument — chemins resolus,
 * jamais un suffixe de nom.
 * @param {string} metaUrl  import.meta.url du module appelant
 * @param {string|undefined} argv1  process.argv[1]
 */
export function istEinstieg(metaUrl, argv1) {
  if (!metaUrl || !argv1) return false;
  let mich;
  try {
    mich = resolve(fileURLToPath(metaUrl));
  } catch {
    return false;
  }
  const gerufen = resolve(String(argv1));
  // Windows : les deux chemins viennent de la meme machine, mais la
  // casse du lecteur peut differer ("c:\..." vs "C:\...").
  return process.platform === "win32"
    ? mich.toLowerCase() === gerufen.toLowerCase()
    : mich === gerufen;
}
