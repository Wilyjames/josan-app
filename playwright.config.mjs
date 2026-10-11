import { defineConfig } from '@playwright/test'
import { resoudreCheminChromium } from './scripts/v10/lauf4/ecran/chromium-resoudre.mjs'

// ----------------------------------------------------------------
//  11.10.2026 · LAUF 4 · L'ÉCRAN — AUCUN NAVIGATEUR NE SE LANÇAIT AU CLOUD.
//  Mesuré : `chromium.launch()` sans option échoue par « Executable doesn't
//  exist at .../chromium_headless_shell-1248/... », et `npx playwright
//  install chromium` échoue lui aussi — son téléchargement est redirigé vers
//  storage.googleapis.com, hôte refusé par le proxy réseau de
//  l'environnement (403 « no rule or allowlist entry allows host »).
//  Cause : @playwright/test 1.64.0 attend la révision Chromium 1248, alors
//  que l'image ne porte que la 1194 sous PLAYWRIGHT_BROWSERS_PATH. La
//  révision présente lance pourtant très bien ; il manquait seulement de la
//  NOMMER.
//
//  Ce fichier n'existait pas : la suite partait donc sur les valeurs par
//  défaut, qui cherchent la révision attendue et rien d'autre. Le chemin est
//  CHERCHÉ SUR LE DISQUE à chaque course, jamais écrit en dur : le jour où
//  l'image portera une autre révision, ou le téléchargement redeviendra
//  possible, rien n'est à corriger ici.
// ----------------------------------------------------------------
const executablePath = resoudreCheminChromium()

export default defineConfig({
  // `undefined` laisse Playwright choisir lui-même : c'est le cas d'une machine
  // ordinaire, où `npx playwright install` a pu faire son travail.
  use: { launchOptions: { executablePath } },
})
