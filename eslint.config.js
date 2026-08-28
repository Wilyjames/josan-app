import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // `scripts/v10/tmp` est l'atelier JETABLE des ticks du moteur : un
  // worker y ecrit des sondes d'un instant, les joue, les efface. Git
  // l'ignore deja (.gitignore l.36) ; eslint, lui, le lisait — et un
  // fichier supprime PENDANT le lint rendait la Porte ROUGE en ENOENT
  // sur un fichier qui n'existe plus (mesure du 28.08, 23h). Du code
  // qui ne part jamais en production ne garde pas la Porte.
  globalIgnores(['dist', 'scripts/v10/tmp']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Network and local-storage fallbacks are intentionally silent.
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
])
