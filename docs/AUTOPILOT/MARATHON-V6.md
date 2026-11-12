# JOSAN MARATHON v6 — le pilote qui ne s'arrête plus

Objectif : la campagne TEST-ULTIME tourne **six jours et plus sans un geste**,
et quand quelque chose meurt — n'importe quoi, n'importe comment — elle se
relève **seule en cinq minutes au maximum**.

La v5.4 pariait sur la survie d'un processus. La v6 parie sur sa mort : tout
peut mourir, le planificateur Windows ressuscite tout.

---

## 1. Pourquoi la v5.4 s'arrêtait — et la parade v6

Chaque ligne est une panne **mesurée**, pas une hypothèse.

| Cause de mort v5.4 | Parade v6 |
|---|---|
| Un seul déclencheur : l'ouverture de session. `RestartCount 3` épuisé → morte **jusqu'à ta prochaine connexion** | Deuxième déclencheur : **toutes les 5 minutes pendant 3650 jours**, `IgnoreNew` (si le superviseur vit, le tir est ignoré ; s'il est mort, il ressuscite) |
| Worker lancé dans un tube in-process, **sans timeout** : un CLI gelé = campagne figée à jamais, invisible | Worker en **processus séparé** ; au-delà de 75 min : `taskkill /T` et le worker suivant **adopte** le tick interrompu (règle d'ADOPTION ajoutée au contrat) |
| Mise en veille de Windows la nuit → tout gèle | `SetThreadExecutionState` ré-affirmé toutes les 60 s : le système ne dort pas tant que le marathon vit (l'écran, lui, peut s'éteindre) |
| Le `finally` du superviseur **abattait le serveur navigateur** à chaque sortie → session Josan perdue à chaque mort | Le serveur navigateur **survit** au superviseur ; le suivant l'adopte par fichier PID + sonde de port. Seuls `stop-marathon -Hart` et la désinstallation l'arrêtent |
| Limite d'usage du plan = erreur anonyme, retentée à l'aveugle | La limite est **lue**, l'heure de reprise aussi : attente exacte jusqu'à la fenêtre suivante, puis reprise seule |
| Jeton CLI perdu = workers qui meurent en 3 s, en silence | Détection nommée + **drapeau sur le Bureau** (`JOSAN-MARATHON-BESOIN-DE-TOI.txt`) + retentative toutes les 5 min ; reprise seule dès `claude auth login` refait |
| Worker tué en plein tick → arbre git sale → `BLOCKED_DIRTY_WORKTREE` en boucle **éternelle** (900 s × ∞) | Règle d'**ADOPTION** : la saleté attribuable à la campagne (ledgers, bancs n·NNN, capsule) est finie-et-commitée ou proprement annulée-et-requeuée par le worker suivant |
| CLI résolu **une fois** au boot : une mise à jour de l'app change le dossier versionné → tous les workers suivants cassés | Le CLI est re-résolu **à chaque tick** (chemin physique MSIX d'abord, `%APPDATA%` ensuite) |
| Échec rapide en boucle = machine qui brûle sans avancer | **Disjoncteur** : 4 morts rapides sans progrès → refroidissement 30 min + drapeau Bureau, puis reprise |
| Installateur qui affichait « Tache installee » même refusé par Windows | L'installateur **vérifie** (existence, 2 déclencheurs, répétition, IgnoreNew) et sort en erreur honnête sinon |
| Journaux qui grossissent sans fin sur 6 jours | Rotation : SUPERVISOR.log 5 Mo, BOOT.log 1 Mo, journal Playwright 20 Mo |

Ce qui était déjà bon en v5.4 est **conservé à l'octet près** (restauré depuis
git, pas retranscrit) : serveur Playwright MCP partagé qui survit à la rotation
des workers, coffre DPAPI + presse-papiers (le modèle ne voit jamais le mot de
passe), résolution MSIX du CLI, immunité Ctrl+C, mutex à détection d'abandon,
journaux miroités hors zone virtualisée, contrat de campagne complet.

---

## 2. Architecture en cinq lignes

```
Planificateur Windows ──(session + toutes les 5 min, IgnoreNew)──▶ run-marathon.ps1
    run-marathon.ps1 ──(assure)──▶ serveur Playwright MCP :8931 ──▶ Chrome (profil dédié, session Josan)
    run-marathon.ps1 ──(lance, minute, tue si besoin)──▶ worker claude.exe -p  (un tick atomique)
    worker ──(lit/écrit)──▶ ledgers docs/TEST-ULTIME + capsule RESUME.md ──(commit/push)──▶ git
    git + ledgers = LA mémoire.  Le worker est jetable.  Le navigateur est continu.
```

---

## 3. Mise en place — les trois gestes

Depuis `C:\Users\wilfr\josan-app`, dans un PowerShell **normal** :

**Geste 1 — le coffre** (l'ancien est parti avec la désinstallation du 16.08) :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\setup-josan-credentials.ps1
```

Une boîte Windows te demande l'e-mail/profil et le mot de passe Josan —
**ceux de l'accès Disposition** : au login, le pilote choisit l'onglet
Disposition avant de coller. Chiffré DPAPI sur place, jamais dans git,
jamais lu par le modèle.

**Geste 2 — le CLI** (vérifier qu'il est connecté) :

```bash
claude auth status
```

S'il répond déconnecté : `claude auth login` (compte proprietaire.nya@gmail.com).

**Geste 3 — la tâche** (une invite UAC à accepter) :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\install-marathon-task.ps1
```

L'installateur vérifie son travail, **démarre le marathon immédiatement**, et
affiche un verdict honnête. C'est tout : à partir de là, ça tourne.

> ⚠ **Avant le geste 3** : arrête toute session interactive qui travaille la
> campagne (le TEST 17 en cours, par exemple) et commite ou range son travail.
> Un seul pilote à la fois — c'est la loi du contrat, et deux pilotes se
> marcheraient sur les commits.

---

## 4. À régler une fois côté Windows (pour les 6 jours)

Le marathon empêche la **veille** tout seul. Le reste t'appartient :

- **Windows Update** : Einstellungen → Windows Update → **« Für 1 Woche
  anhalten »**. Un redémarrage forcé en pleine nuit est la seule chose que le
  filet ne rattrape qu'à ta reconnexion.
- **Session** : **verrouiller l'écran = oui** (Win+L, tout continue).
  **Se déconnecter = non** (ça tue les processus interactifs, navigateur
  compris). Après un reboot, le marathon repart **à ta connexion** — ou active
  l'ouverture de session automatique (`netplwiz`) si tu veux qu'il reparte
  sans toi.
- **Secteur** : garde le portable branché. La tâche est réglée pour survivre
  sur batterie, mais Chrome + builds + six jours, c'est du courant.

---

## 5. Suivre le marathon

État complet en lecture seule, à tout moment :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\status-marathon.ps1
```

Il montre : tâche (dernier/prochain tir), superviseur vivant ou non, port
navigateur, flags, coffre, battement de cœur (état + attentes en cours),
capsule, huit dernières lignes de journal, cinq derniers commits.

**Le drapeau Bureau** : quand un fichier `JOSAN-MARATHON-BESOIN-DE-TOI.txt`
apparaît sur ton Bureau, le marathon a rencontré une des rares situations où
lui seul ne peut rien : il y écrit quoi, quand, et quel geste il attend. Il
**continue de réessayer** pendant ce temps, et retire le drapeau lui-même dès
que c'est réglé.

Les journaux vivent en double (piège MSIX) ; celui que tout le monde voit est
dans le dépôt : `docs/AUTOPILOT/local/SUPERVISOR.log` (gitignoré).

---

## 6. Les pauses NORMALES d'un marathon de six jours

Deux situations mettent le marathon en **attente** — pas à l'arrêt :

1. **Fenêtres d'usage du plan Max.** Quand la fenêtre de 5 h est consommée, le
   CLI annonce l'heure de reprise ; le marathon la lit, attend exactement
   jusqu'là, et repart. C'est prévu, c'est journalisé, le compteur de ticks
   continue. Sur six jours, il y aura de ces pauses — le marathon les
   traverse seul.
2. **Toi.** MFA, captcha, page de login inattendue, jeton CLI expiré : drapeau
   Bureau + retentative continue. Ton geste fait repartir la machine sans
   commande supplémentaire.

Tout le reste — crash, gel, kill, veille évitée, mise à jour du CLI, limite,
arbre sale — se résout **sans toi**.

---

## 7. Arrêter, reprendre, désinstaller

Arrêt propre (le worker finit son tick, la tâche reste installée) :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\stop-marathon.ps1
```

Arrêt immédiat (tue worker + superviseur + navigateur — le tick en cours sera
adopté par le prochain worker à la reprise) :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\stop-marathon.ps1 -Hart
```

Reprise :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\stop-marathon.ps1 -Reprendre
```

Désinstallation complète (UAC ; ajouter `-PurgeDaten` pour effacer aussi
profil navigateur, coffre et journaux locaux) :

```bash
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\marathon\uninstall-marathon-task.ps1
```

---

## 8. Réglages (optionnels)

`docs/AUTOPILOT/local/SUPERVISOR-CONFIG.json` (gitignoré), lu à chaque
démarrage du superviseur :

```json
{
  "model": "claude-fable-5",
  "effort": "max",
  "ultracode": true,
  "worker_timeout_min": 75,
  "browser_port": 8931
}
```

- `model` : le modèle des workers (décision le propriétaire 17.08 : `claude-fable-5` ;
  `opus` reste la valeur par défaut du script).
- `effort` : `low`..`max` — vide = défaut du CLI.
- `ultracode` : `true` met le worker en posture d'exhaustivité maximale —
  **sans jamais lui donner de sous-agents** : les outils Agent/Task/Workflow
  ne sont accordés à aucun worker, quel que soit ce réglage (règle dure du
  17.08, budget de tokens). Le worker travaille plus profond, mais seul.
- `max_turns` n'existe plus : le drapeau `--max-turns` a disparu du CLI — la
  borne d'un tick est la minuterie murale `worker_timeout_min`.
- La config est lue au démarrage du superviseur : après un changement, faire
  `stop-marathon.ps1` puis `-Reprendre` (ou attendre une résurrection).

---

## 9. L'inventaire des pièces

| Fichier | Rôle | Origine |
|---|---|---|
| `scripts/marathon/run-marathon.ps1` | Superviseur : ressuscité par la tâche, lance/minute/classe les workers | **neuf v6** |
| `scripts/marathon/install-marathon-task.ps1` | Tâche aux 2 déclencheurs, auto-élévation UAC, vérification réelle | **neuf v6** |
| `scripts/marathon/uninstall-marathon-task.ps1` | STOP → tâche → processus → (option) données | **neuf v6** |
| `scripts/marathon/stop-marathon.ps1` | STOP propre / `-Hart` / `-Reprendre` | **neuf v6** |
| `scripts/marathon/status-marathon.ps1` | Tableau de bord lecture seule | **neuf v6** |
| `scripts/marathon/run-browser-server.ps1` | Serveur Playwright MCP longue durée (port 8931, profil dédié) | v5.4 éprouvé |
| `scripts/marathon/ensure-browser-server.ps1` | Sonde/adopte/relance le serveur + rotation de son journal | v5.4 éprouvé |
| `scripts/marathon/stop-browser-server.ps1` | Arrêt propre du serveur (PID vérifié) | v5.4 éprouvé |
| `scripts/marathon/setup-josan-credentials.ps1` | Seed du coffre DPAPI (toi, une fois) | v5.4 éprouvé |
| `scripts/marathon/josan-secret-clipboard.ps1` | Secret → presse-papiers, jamais dans le modèle, auto-effacement | v5.4 éprouvé |
| `scripts/marathon/clear-josan-clipboard.ps1` | Vidage immédiat du presse-papiers | v5.4 éprouvé |
| `scripts/marathon/audit-campagne.ps1` | Porte mécanique du DONE-CHECK | v5.4 éprouvé |
| `scripts/marathon/marathon-mcp.json` | Branchement worker → serveur navigateur (`--mcp-config`, sans toucher `.claude.json`) | **neuf v6** |
| `docs/AUTOPILOT/PROMPT.md` | Le contrat du worker (FSM, preuves, AUTH, + ADOPTION et timeout v6) | v5.4 + 2 règles v6 |
| `docs/AUTOPILOT/RESUME.md` | La capsule (curseur RECALC : les ledgers font foi) | **neuf v6** |
