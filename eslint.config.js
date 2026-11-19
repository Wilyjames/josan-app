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
  // n400 (02.09) : la meme course existait HORS de tmp — un worker a efface
  // scripts/v10/oeil/_tmp-check-protokoll.mjs pendant que la Porte lintait
  // (ENOENT, P1 rouge, 19:59 le 29.08). Une sonde jetable se reconnait a son
  // nom (_tmp-*), ou qu'elle vive : elle ne garde pas la Porte.
  // 10.09.2026 : docs/AUTOPILOT/local (brouillons, ignoré par git) et les
  // copies de dépôt (_staging-prod-mirror-*, .codex_*) ne sont pas du code
  // à tenir — les linter faisait rougir P1 sur 5 000 lignes qui ne partent
  // jamais en production.
  // 10.10.2026 : les scripts d'orchestration archivés d'une reprise
  // (docs/AUTOPILOT/**/workflows) sont des corps de Workflow, à `return` au
  // premier niveau : ce ne sont pas des modules, ils ne partent jamais.
  // (une seule ligne : le banc v10.moteur ㊼ lit cette liste telle quelle.)
  globalIgnores(['dist', 'scripts/v10/tmp', '**/_tmp-*', '**/_tmp-*.mjs', 'docs/AUTOPILOT/local', 'docs/AUTOPILOT/**/workflows', '_staging-prod-mirror-*', '.codex_*', '.claude']),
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
  // F22b (11.11.2026) : vitest joue les bancs sous Node — `process`,
  // `__dirname`, `Buffer` y EXISTENT. Mesure sur la candidate du train 30 :
  // 84 `no-undef` dans 67 fichiers de banc, tous sur ces trois noms. Ce bloc
  // AJOUTE les globales de Node aux seuls fichiers de banc (elles se
  // cumulent avec celles du navigateur ci-dessus) ; il n'éteint aucune
  // règle : un nom inconnu dans un banc, et `process` dans du code d'app,
  // restent des erreurs (banc src/__tests__/audit-f22b-eslint-config-bancs).
  {
    files: ['**/__tests__/**/*.{js,jsx}', '**/*.test.{js,jsx}'],
    languageOptions: {
      globals: globals.node,
    },
  },
  // 19.11.2026 : `istMaId.js` est la copie IDENTIQUE, tenue par empreinte, de la règle R7 (bancs r7-ist-maid-pglite ⑤
  // et reparatur-r7-ist-maid-pglite ⑥) : il ne se retouche pas. Sa seule variable inutilisée est le frère écarté d'un
  // reste (`{ zugeordnet: _marke, ...ohneMarke }`), que cette option admet pour CE fichier seul.
  {
    files: ['src/modules/zeitbefund/istMaId.js'],
    rules: { 'no-unused-vars': ['error', { ignoreRestSiblings: true }] },
  },
])
