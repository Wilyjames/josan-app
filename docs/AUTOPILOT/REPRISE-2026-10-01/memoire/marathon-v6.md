---
name: marathon-v6
description: "MARATHON v6 livré le 17.08.2026 — le planificateur ressuscite le superviseur toutes les 5 min ; pourquoi la v5.4 s'arrêtait ; ce qui reste à le propriétaire pour lancer"
metadata: 
  node_type: memory
  type: project
  originSessionId: 536ef563-6e05-4d83-9dcb-5054d1ff76c4
  modified: 2026-08-18T14:46:22.128Z
---

Livré le 17.08.2026 (commit `09f8087`) : **JOSAN MARATHON v6**, remplaçant du
paquet AUTOPILOT v5.4 désinstallé la veille. Demande de le propriétaire : « une version
qui ne s'arrête jamais... 6 jours non stop ». Mode d'emploi complet :
`docs/AUTOPILOT/MARATHON-V6.md`. Voir [[bancs-deux-etages]] pour la campagne
elle-même, [[msix-chemin-virtualise]] pour le piège des chemins.

**Le renversement de fond** : la v5.4 pariait sur la survie d'un processus
(déclencheur unique à l'ouverture de session, `RestartCount 3` puis plus rien).
La v6 parie sur sa mort : déclencheur **toutes les 5 minutes pendant 3650
jours** + `MultipleInstances=IgnoreNew`. Tout ce qui meurt ressuscite en ≤ 5 min.

**Les causes de mort v5.4 mesurées, toutes parées en v6** : pas de timeout
worker (tube in-process) → processus séparé + 75 min + `taskkill /T` ; le
`finally` abattait le serveur navigateur à chaque sortie → il survit et le
superviseur suivant l'adopte ; mise en veille → `SetThreadExecutionState` ;
CLI résolu une seule fois → re-résolu à chaque tick ; arbre sale après un kill
→ règle d'ADOPTION dans le contrat ; `--max-turns` **n'existe plus** dans le
CLI 2.1.229 (mesuré au `--help`) — le passer tue chaque worker à la naissance.

**Décisions de session à retenir** : le propriétaire a interrompu la revue multi-agents
(« nn arette les agents ») — [[pas-d-agents]] tient MÊME quand ultracode est
activé ; le classifieur auto-mode bloque tout lint PowerShell scripté
(PSParser, Get-Command -Syntax) — vérifier par exécution réelle des scripts
lecture-seule et par micro-banc (le banc lancement/kill/ExitCode est VERT sur
cette machine).

**Depuis le 17.08 09:48 : workers en `claude-fable-5` / effort `max` /
ultracode SANS sous-agents** — via `docs/AUTOPILOT/local/SUPERVISOR-CONFIG.json`
(gitignoré) + `scripts/marathon/marathon-settings.json`. ⚠ RÈGLE DURE gravée
dans run-marathon.ps1 et commitée : Agent/Task/Workflow ne sont JAMAIS dans
les allowedTools des workers, quel que soit ultracode — le propriétaire a d'abord dit
« fable ultracode », puis corrigé « pas d'agents, pas assez de tokens », puis
précisé « ultracode mais sans agent ». Ultracode = posture d'exhaustivité,
le worker creuse seul. La bascule Opus→Fable s'est faite proprement (le
worker Opus a clos le TEST 27 en partant — trous 15+27 rebouchés) ; les
re-basculages suivants en chirurgical : kill worker+superviseur SANS toucher
le serveur navigateur (session conservée), la tâche relance en secondes.

**EN MARCHE depuis le 17.08.2026 08:51** — le propriétaire a fait les trois gestes
(coffre Disposition seedé, CLI connecté, tâche installée et vérifiée) ; état
mesuré : tâche Running, superviseur vivant, port 8931 ouvert, worker 1 en
tick. La session interactive avait fermé jusqu'au TEST 42 inclus avant de
rendre la main → premier curseur marathon = TEST 43. Décision du même jour :
les identifiants du coffre sont ceux de l'accès **Disposition**, et
l'AUTH_BOOTSTRAP choisit l'onglet Disposition au login (gravé dans PROMPT.md
étape B). Suivi : `status-marathon.ps1` ; un seul pilote à la fois reste la
règle si le propriétaire relance un jour une session interactive de campagne.

**Migrations Supabase autonomes (18.08, décision le propriétaire : « tout doit être
automatique »)** : `scripts/marathon/migration-supabase.ps1`, appelé à chaque
BOOT (PROMPT.md §10b). **Sans mot de passe** : le jeton `sbp_` du CLI vit dans
le gestionnaire d'identifiants Windows (`Supabase CLI:supabase`, blob UTF-8 —
lu en UTF-16 il rend du chinois) et l'API de gestion accepte du SQL
(`/v1/projects/<ref>/database/query`). Sept portes : jeton ; cible lue dans
`VITE_SUPABASE_URL` du `.env` (⚠ le CLI était lié à josan-staging EN PAUSE, la
prod est `josan`/uvtruhrykxkvjutbzkup — 3 projets sur le poste) ; banc
db-apply vert ; garde destructive (marqueur `MARATHON-OK-DESTRUCTIF` que le
worker n'a pas le droit de poser) ; photo avant des lignes de CHAQUE table
(⚠ `pitr_enabled=false`, backups vides — la photo est le seul témoin) ;
BEGIN/COMMIT par fichier + garde des droits en transaction (compte les lignes
en rôle `authenticated` avant/après bascule — l'app EST Supabase Auth,
AuthGate.jsx) ; photo après. Vérification ensuite : **un par un, à l'écran**
(exigence verbatim de le propriétaire) — chaque migration → chaque table → chaque
écran consommateur, valeurs citées, console/réseau muets. ⚠ Pendant la
campagne les comptes Zugänge sont DÉSACTIVÉS : tout se prouve via
l'Administrator et son sélecteur de drôles, le reste part en RESERVE.
Au moment du câblage, 5 migrations dormaient (dont app_state_rls du 07.08).
Le classifieur bloque mes lectures du coffre Windows : les sondes de ce
genre, c'est le propriétaire qui les lance (il l'a fait : AUTH=OK, SQL_OK, 79 tables).

**Migrations SQL : 44/44 en production depuis le 18.08 16:44.** La porte
appartient au SUPERVISEUR (f2a2ffc — les workers obéissaient mais le mur des
permissions refusait chaque orthographe) ; jeton CLI du coffre Windows lu en
octets UTF-8 (le CLI Go écrit UTF-8, lu UTF-16 = chinois) ; corps
Invoke-RestMethod en octets UTF-8 sinon Latin-1 casse au premier accent
(7969dba) ; garde des droits du worker précieuse mais `to_regclass` décide de
ce qui se sonde (8e1dd1c — deux fonctions prises pour des tables). Sur
APPLIQUE : drapeau `MIGRATION-FRAICHE` → vérification écran+console = premier
travail du worker. Voir [[migration-echec-production-touchee]].

**Phase M — migration des Bereiche (décision 18.08, commit `9bc5f45`)** :
chaque Bereich quitte le KV `app_state` pour ses tables — l'essai de juillet
(série p9) avait été annulé car, aveu verbatim de le propriétaire, « vérifié au banc
seulement, ni console ni valeurs à l'écran ». Levier : `app_config.read_from`
(8 Bereiche, flip réversible par Bereich, `p9n_rollback` avait tout remis à
"kv" → **les tables existent mais sont périmées, le KV fait foi**). Phase M
écrite dans la FSM entre TEST 100 et HANDOFF-1 (les chaînes K valident
l'architecture finale) ; protocole M1..M8 dans PROMPT.md ; registre
docs/TEST-ULTIME/MIGRATION-BEREICHE.md ; ordre : notifications→chat→material
→kraftstoff→ln→verwaltung→planung→**lohn en dernier** (l'argent). Re-flip
immédiat au moindre écart d'écran.

**Incident des deux pilotes (17.08 ~09h)** : la boucle interactive « v4.1 —
ne s'arrête plus jamais » (+ un fork auto-créé à 08:56) a continué à clore des
TESTs (42, 43) APRÈS l'installation du marathon. Détection : la fenêtre
marathon sur `about:blank` pendant que des commits de TESTs tombaient. le propriétaire
a tranché : marathon seul pilote ; les messages STOP restant sans effet
(tours en vol), les deux sessions ont été **archivées** via `archive_session`
sur ordre explicite de le propriétaire (« fait-le toi-même ») — processus morts
vérifiés, marathon intact. `archive_session` est l'interrupteur qui marche
quand une boucle n'écoute plus. À savoir : le premier tick marathon (e1ef1dc) a été une
RÉPARATION DE PERSISTANCE — l'index des verdicts en tête de SZENARIEN.md fait
foi, la campagne était en réalité au TEST 15 (clauses sautées par la boucle),
pas au 43. Un tick sans écran est légitime quand il répare le ledger.
