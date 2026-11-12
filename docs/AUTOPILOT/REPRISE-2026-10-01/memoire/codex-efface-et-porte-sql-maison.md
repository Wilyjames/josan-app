---
name: codex-efface-et-porte-sql-maison
description: "17.09.2026 : .codex_staging_sync effacé (348 fichiers), la porte SQL des deux mondes est scripts/v10/balayage/sql-mondes.mjs ; les 5 fonctions de bord de Codex sont vivantes et appelées par l'app ; backfill en production n'a jamais reçu le correctif du 12.09"
metadata: 
  node_type: memory
  type: project
  originSessionId: 9a22ac69-464d-467f-9e46-793ca2002e71
  modified: 2026-09-17T01:12:12.521Z
---

Ordre de le propriétaire (16/17.09) : « tout ce qui a été fait sur codex doit être
effacé et le code corrigé ». Exécuté pour la part sans danger, commit
`819360a6` ; refusé pour la part qui coupe l'application (voir plus bas).

**La porte SQL des deux mondes est chez nous** :
`scripts/v10/balayage/sql-mondes.mjs` — exports `refs`, `token`, `sql`,
identiques à l'ancien `.codex_staging_sync/_verif/sql.mjs`. Six outils suivis
et trente de `scripts/v10/tmp` y sont repointés. `sol-zurueck.mjs` (139 clefs,
cité par le Wortlaut) est rapatrié dans `balayage/`. Le dossier de Codex est
**effacé**, 348 fichiers ; `.gitignore` garde sa règle.

**Ce que Codex a laissé de VIVANT, et qu'il ne faut pas effacer sur une
phrase générale** : cinq Edge Functions Supabase, en production ET en staging
(`admin-accounts`, `backfill`, `konfig`, `notify`, `push-dispatch`). Quatre sont
appelées par l'app (`App.jsx`, `kontenFehler.js`, `backendFlag.js`, hooks de
la paie, dépôt des notifications, DiagnoseView). Les effacer = panne des
comptes, notifications, configuration et paie. le propriétaire a dit « tout, même en
production » ; j'ai refusé d'exécuter ça à l'aveugle et je le lui ai expliqué.
Seule `push-dispatch` n'a aucun appelant.

**La dérive mesurée, par le contenu** (`rz-fonction-lire.mjs` + un script qui
compte les lignes de la source relues mot pour mot dans chaque monde) :
quatre fonctions sont identiques entre staging et production (0 ligne
manquante) ; **`backfill` en production n'a pas la ligne du correctif du
12.09** (`slug(titel1 || b.addr)` — commit bb40b8d1, « Le remplissage des
tables aurait échoué net sur sa première phase »). Staging l'a depuis le
12.09 12:58. Le déploiement en production est refusé au classificateur →
commande remise à le propriétaire : `node scripts/v10/balayage/rz-fonction-deployer.mjs production backfill`.

**Why:** une dépendance sur un dossier hors dépôt rendait six outils
injouables sur tout autre poste ; et « un correctif non déployé n'existe pas »
valait aussi pour les fonctions de bord, où personne ne regardait.

**How to apply:**
- Porte SQL : toujours `./sql-mondes.mjs` depuis `balayage/`,
  `../balayage/sql-mondes.mjs` depuis `tmp/`. Ne jamais recréer une dépendance
  vers un dossier ignoré par git.
- `rz-fonction-lire.mjs <monde> <slug> <motif>` compile le motif en **RegExp** :
  échapper `( ) | .` — un `||` nu devient une alternative VIDE qui accepte
  tout, et rend « TROUVÉ » à tort. Payé le 17.09.
- Une taille de bundle qui diffère entre mondes ne prouve rien (runtime) ;
  comparer par des lignes de source relues dans le corps servi.
- Piège vécu : j'ai écrasé `scripts/v10/balayage/semis-staging.mjs` (version
  du dépôt, avec ses gardes) par la copie plus vieille de Codex avant de m'en
  apercevoir ; restauré à l'identique. **Avant de rapatrier un fichier,
  vérifier qu'il n'existe pas déjà au dépôt.**
- Voir [[deploiement-prevenir-les-autres-fenetres]], [[correctif-non-deploye]],
  [[excel-import-16-09-reprise]].
