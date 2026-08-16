# JOSAN AUTOPILOT v5.4 — ONE-DROP SMART TEST ENGINE

v5.4 conserve le moteur de preuve intelligent :
`1 worker Claude Code = 1 tick atomique`, puis état durable, commit/push et worker neuf.

La v5.4 sépare maintenant DEUX continuités :

- **Claude** : contexte jetable, worker neuf à chaque tick ;
- **Navigateur** : contexte continu, conservé par un serveur Playwright MCP long-lived.

Ainsi un nouveau worker Claude ne signifie plus une nouvelle session Josan.

## Ordre de travail

Priorité permanente :
0. RETEST-QUEUE si une correction a rendu une preuve STALE
1. TESTS 1..100
2. K0 — retrofit des bancs UNIT + KETTE
3. K1..K12 + ABDECKUNG
4. A1..A15 jusqu'à SEC
5. DONE-CHECK

Une nouvelle session ne recommence pas les tests déjà fermés si leur preuve reste valide.

## Navigateur continu entre les workers

Le bootstrap installe un MCP local dédié nommé :

`josan-playwright`

Architecture :

```text
Claude worker 1 ─┐
Claude worker 2 ─┼─> josan-playwright (serveur HTTP long-lived)
Claude worker 3 ─┘             │
                               ▼
                     même browser context
                               │
                     josan-cockpit.de
```

Le serveur Playwright reste vivant pendant les rotations de workers et est lancé avec `--shared-browser-context`. La campagne épingle `@playwright/mcp@0.0.78` afin qu'une mise à jour `latest` ne change pas le comportement au milieu d'une campagne.

Le profil persistant est :

`%LOCALAPPDATA%\JosanAutopilot\browser-profile`

Conséquences :

- les onglets et `sessionStorage` restent normalement disponibles tant que le serveur Playwright reste vivant ;
- cookies et `localStorage` disposent en plus d'un profil persistant sur disque ;
- si Claude change de contexte, il se rattache au navigateur existant ;
- il ne se reconnecte pas simplement parce que le worker est neuf ;
- si le serveur Playwright lui-même tombe, le superviseur le redémarre sur le même profil ;
- si l'authentification Josan a malgré tout expiré, le coffre DPAPI sert de secours.

Le serveur est volontairement unique : aucun worker parallèle ne doit utiliser ce même profil.


## Optimisations v5.4

- PASS-REGISTRY avec `FRESH / VALID / STALE / RESERVE`
- IMPACT-GRAPH pour invalider seulement les preuves touchées
- RETEST-QUEUE priorisée P0..P3
- STATE-DIFF avant/après les mutations transversales
- Correlation ID `P-K...` pour suivre le même fait entre modules
- invariants MONEY / MATERIAL / TIME / IDENTITY / STATUS / SINGLE_SOURCE
- DATA-LINEAGE pour détecter les doubles moteurs de calcul
- EVENT-EFFECT pour traquer les déclencheurs manquants
- NO-REENTRY pour l'idempotence des paiements, stocks, notifications, etc.
- CHAOS-LIGHT réversible côté client
- registre FLAKY
- budgets de performance avec source/baseline
- WORTLAUT-COVERAGE clause -> test -> chaîne -> axe -> fonction -> écran
- audit mécanique avant DONE

Le détail est dans :
`docs/TEST-ULTIME/OPTIMISATIONS-V5.4.md`

## Fichier métier qui doit déjà exister

- `docs/ANFORDERUNGEN-WORTLAUT.md`

Le paquet ne remplace jamais ce fichier.

## Installation / mise à jour

### Mode ONE-DROP recommandé

Donner le ZIP complet à Claude Code et lui dire de l'extraire puis de lire `CLAUDE_START_HERE.md`.
Claude exécute ensuite `BOOTSTRAP_ONE_DROP.ps1` lui-même.

Le bootstrap :
- sauvegarde localement l'ancienne infrastructure ;
- conserve les ledgers existants ;
- installe/migre la v5.4 ;
- lance/configure son propre serveur Playwright MCP persistant `josan-playwright` ;
- vérifie/crée le coffre DPAPI ;
- commit/push l'installation si le repo était propre ;
- vérifie la configuration ;
- installe la tâche Windows ;
- démarre le superviseur.

### Installation manuelle de secours

Depuis le dossier extrait :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-v5-package.ps1
```

L'installateur :
- remplace l'infrastructure v5 par la v5.4 ;
- conserve les ledgers/états déjà présents par défaut ;
- ajoute les nouveaux registres ;
- applique une migration non destructive v5.1 -> v5.4.

Pour repartir volontairement avec des ledgers vierges :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-v5-package.ps1 -ForceFreshLedgers
```

Ne fais cela que si tu veux réellement recommencer la campagne.

## Enregistrer le login Josan UNE FOIS

```powershell
cd C:\Users\wilfr\josan-app
powershell -ExecutionPolicy Bypass -File .\scripts\setup-josan-credentials.ps1
```

Le secret est chiffré avec Windows DPAPI sous :

`%LOCALAPPDATA%\JosanAutopilot\josan-login.credential.xml`

Il n'est pas stocké dans Git, le prompt ou RESUME.

## Vérifier l'installation

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify-v5-install.ps1
```

Corriger tout `FAIL` avant le lancement.

## Lancer

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\run-josan-autopilot.ps1
```

Chaque invocation Claude est volontairement neuve : le repo garde l'état de campagne, tandis que le serveur Playwright long-lived garde le contexte navigateur.

## Comment un ancien test est sauté

Exemple :

- TEST 1..37 = PASS-JOUE dans les ledgers ;
- PASS-REGISTRY possède leurs preuves ;
- aucune dépendance de TEST 1..37 n'a changé ;
- IMPACT-GRAPH ne les marque pas STALE.

Alors le nouveau worker choisit directement TEST 38.

Si un correctif touche une dépendance de TEST 12 :
- TEST 12 devient STALE ;
- une entrée est ajoutée dans RETEST-QUEUE ;
- le re-test minimal passe avant le nouveau travail ;
- les autres PASS non impactés restent valides.

## Authentification Josan automatique

Si la session est valide : aucune action.

Sinon le worker :
1. vérifie le vrai domaine `josan-cockpit.de` ;
2. demande au helper Windows de placer le username au presse-papiers sans l'imprimer ;
3. le colle dans le vrai champ ;
4. vide le presse-papiers ;
5. fait la même chose pour le mot de passe ;
6. vérifie l'apparition d'un profil authentifié.

MFA / CAPTCHA / challenge / origine ambiguë :
`WAIT_AUTH`, aucun contournement.

## Contrôle

Pause :
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\control-josan-autopilot.ps1 -Action Pause
```

Reprendre :
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\control-josan-autopilot.ps1 -Action Resume
```

Stop :
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\control-josan-autopilot.ps1 -Action Stop
```

État :
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\control-josan-autopilot.ps1 -Action Status
```

## Audit administratif manuel

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\audit-v5-state.ps1
```

Un audit GREEN ne signifie pas à lui seul que l'application est validée.
Il vérifie seulement que les registres administratifs ne contiennent pas de blocage évident.

## Démarrage automatique Windows

Le navigateur et le presse-papiers demandent une session Windows interactive.

Installer la tâche :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-autopilot-task.ps1
```

Retirer :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\uninstall-autopilot-task.ps1
```

## Permissions Claude Code

Le superviseur n'utilise pas `--dangerously-skip-permissions`.

Il démarre en `acceptEdits` et préautorise seulement les commandes nécessaires via `--allowedTools`.
La syntaxe de permission Bash utilise la forme documentée de préfixe, par exemple `Bash(git diff:*)`.

Le serveur navigateur de campagne est dédié et configuré automatiquement :

- nom MCP : `josan-playwright`
- endpoint local : `http://127.0.0.1:<port>/mcp`
- permission Claude : `mcp__josan-playwright__*`
- profil : `%LOCALAPPDATA%\JosanAutopilot\browser-profile`

Le bootstrap choisit normalement le port 8931 et cherche un autre port local si celui-ci est déjà occupé.

## Avant de laisser tourner sans surveillance

Vérifier :
- branche `v2-socle` ;
- working tree propre ;
- `git push` sans prompt ;
- deploy sans prompt ;
- Claude Code authentifié ;
- browser MCP fonctionnel ;
- login Josan testé une fois ;
- PC non mis en veille ;
- session Windows ouverte ;
- backup/tag Git avant première campagne longue.

## Secret

Ne copie jamais `josan-login.credential.xml` dans :
- le repo ;
- GitHub ;
- un prompt ;
- un ticket ;
- un journal de campagne.

Si tu changes de PC ou de compte Windows, réenregistre le credential.
