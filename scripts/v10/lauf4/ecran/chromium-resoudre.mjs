// ============================================================
//  LAUF 4 · L'ÉCRAN : TROUVER LE CHROMIUM DÉJÀ INSTALLÉ (lot K9).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §4.2
//  et §8 bis (K9 : « aucun navigateur au cloud »).
//
//  Constat du contrôle du 11.10.2026 (environnement cloud
//  « Josan LAUF 4 Écran ») : @playwright/test 1.64.0 attend la révision
//  Chromium 1248, alors que seule la révision 1194 est préinstallée sous
//  PLAYWRIGHT_BROWSERS_PATH (/opt/pw-browsers). `chromium.launch()` sans
//  option échoue donc (« Executable doesn't exist »), et
//  `npx playwright install chromium` échoue aussi : le téléchargement est
//  redirigé vers storage.googleapis.com, un hôte refusé par le proxy réseau
//  de l'environnement (403). Le seul lancement qui marche fournit
//  `executablePath` vers le binaire déjà présent, quelle que soit sa
//  révision exacte.
//
//  Ce module ne lance AUCUN navigateur et n'ouvre AUCUNE connexion réseau :
//  il ne fait que chercher, sur le disque, le binaire Chromium déjà
//  installé sous PLAYWRIGHT_BROWSERS_PATH, et rend son chemin. C'est
//  l'exécuteur Playwright du lot K9 (lui seul) qui l'utilisera pour lancer
//  un navigateur — jamais pendant la construction en cloud (§8 bis).
//
//  Usage :
//    import { resoudreCheminChromium } from "./chromium-resoudre.mjs";
//    const executablePath = resoudreCheminChromium();
//    // undefined si rien n'est trouvé : à l'appelant de décider du repli
//    // (chromium.launch() tel quel, ou un message d'erreur nommé).
// ============================================================
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Sous-dossier et nom de binaire selon la mise en page du paquet Playwright (linux64). */
const CANDIDATS = Object.freeze([
  { dossier: "chrome-linux", binaire: "chrome" },
  { dossier: "chrome-linux64", binaire: "chrome" },
]);

/**
 * Cherche, sous `racine` (par défaut PLAYWRIGHT_BROWSERS_PATH), le premier
 * dossier `chromium-<révision>` qui porte un binaire exécutable, et rend
 * son chemin complet. Rend `undefined` si `racine` est absent ou si aucune
 * révision installée n'y porte de binaire — jamais une exception : à
 * l'appelant de décider du repli.
 */
export function resoudreCheminChromium(racine = process.env.PLAYWRIGHT_BROWSERS_PATH) {
  if (!racine || !existsSync(racine)) return undefined;
  const revisions = readdirSync(racine)
    .filter((nom) => nom.startsWith("chromium-"))
    .sort()
    .reverse(); // la révision la plus récente d'abord, si plusieurs sont installées
  for (const revision of revisions) {
    for (const { dossier, binaire } of CANDIDATS) {
      const chemin = join(racine, revision, dossier, binaire);
      if (existsSync(chemin)) return chemin;
    }
  }
  return undefined;
}
