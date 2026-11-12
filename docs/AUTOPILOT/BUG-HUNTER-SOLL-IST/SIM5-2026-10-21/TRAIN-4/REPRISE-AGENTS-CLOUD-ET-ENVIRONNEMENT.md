# Reprise des agents cloud et de l'environnement — complément au prompt de reprise (23.10)

Écrit par le coordinateur cloud pour le nouveau compte. À lire avec `docs/AUTOPILOT/PROMPT-REPRISE-SIM5-2026-10-23-MATIN.md` (principale) et `TRAIN-4/PASSATION-TRAIN-4-ET-5.md`.

## 1. Les sessions cloud ne passent PAS d'un compte à l'autre

Les vingt sessions (dix-neuf agents + ce coordinateur) appartiennent au compte de le propriétaire. Un autre compte ne les voit pas et ne peut pas leur écrire. **Il faut lancer de nouvelles sessions** sur le nouveau compte, chacune avec son ancien rôle, et leur dire de reprendre depuis leur branche ci-dessous et leur fichier `etat/*.json`.

## 2. Le travail est dans le dépôt — sauf deux exceptions

Chaque agent pousse sur sa branche `sim5/*` après chaque livraison (56 branches `sim5/*` sur origin). Ce qui est POUSSÉ est récupérable par n'importe quel compte, en local (`git fetch origin 'refs/heads/sim5/*:refs/remotes/origin/sim5/*'`) ou dans le cloud.

**Exceptions :**
- **QM+Checkliste** (`sim5/kap-21-qm`) : 37 commits LOCAUX jamais poussés (son humain devait décider). S'ils ne sont pas poussés depuis l'ancienne session avant qu'elle s'éteigne, ils sont perdus.
- Tout travail **non commité** au moment du gel (seulement possible chez O6, O1, lot A, Kraftstoff, qui ont reçu « pousse ce qui est vert puis arrête-toi »).

| agent | branche | rôle | où il en est |
|---|---|---|---|
| O1 | `sim5/korrektur-o1` | seul propriétaire de `App.jsx` | fondu au train 4 (`940dfed1a`) ; train 5 : adresses chantiers |
| O4 | `sim5/korrektur-o4` | notifications, journal, i18n paie | train 4 `2f78c3610` ; train 5 : OPT-02 `c288afcba` (non relu) |
| O6 | `sim5/korrektur-o6` | Unterkunft, MONATSSPERRE | train 5 : A15 ①(`d9f682beb`)②③, portes ①-⑩, (a)(b)(c) |
| Istzeiten | `sim5/feature-istzeiten-zentral` | Istzeiten ; contrôles 1:1 | fondu au train 4 |
| lot A | `sim5/provenance-1a1` | Schulung, Verwaltung | fondu au train 4 ; train 5 : 3 trouvailles du lot C |
| lot B | `sim5/integration-batch-b` | gel profil×écran ; relectures | fondu au train 4 (à jour de T3) |
| lot C | `sim5/korrektur-checkliste-a14` | checklist ; relectures | fondu au train 4 |
| Essai cloud | `sim5/korrektur-perf` | perf, garde `schreibrechte`, migrations T4 | fondu au train 4 |
| Kraftstoff | `sim5/korrektur-kraftstoff-a8` | carburant ; relectures | fondu au train 4 ; train 5 : ② |
| S1-planung | `sim5/kap-06-planung` | staging : einsatzleiter, master | mesure T3 Doppelbelegung |
| S1-ma | `sim5/kap-ma` | staging : Alice Muster | mesure T3 rendue (INCONCLUANT) |
| Lohn | `sim5/kap-lohn` | staging : paie | mesure T3 rendue |
| LN+Statistik | `sim5/kap-ln` | staging : LN, statistique | veille |
| Material | `sim5/kap-14-material` | staging : matériel | veille |
| Fuhrpark | `sim5/kap-11-fuhrpark` | staging : flotte | veille |
| Fahrgemeinschaft | `sim5/kap-13-fahrgemeinschaft` | staging : covoiturage | S065 écriture réelle jamais faite (permission du harnais) |
| Unterkunft | `sim5/kap-12-unterkunft` | staging : logement | script A15 prêt |
| QM+Checkliste | `sim5/kap-21-qm` | staging : QM | BLOQUÉ, 37 commits locaux |
| S1-bureau | (pousse sur `sim5/kampagne`) | staging : verwaltung | mesure T3 Stammdaten |

Périmètres détaillés : `PERIMETRES-SIM5.md`. Règles : `CONSIGNES-SIM5.md` (§0 bis = décisions). Journal : `COORDINATION.md`. Un agent repris lit d'abord son `etat/<NOM>.json`.

## 3. L'environnement cloud — ce qui est dans le dépôt, ce qui ne l'est PAS

**Dans le dépôt (vient tout seul) :** `.claude/settings.json` (crochet de démarrage, quelques permissions), `.claude/hooks/session-start.sh` (`npm ci` si besoin, `TZ=Europe/Berlin`, `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`, build de `dist/`), les skills `.claude/skills/lauf4-*`, la serrure réseau des bancs (`c018d8e19`, `setupFiles` de `vite.config.js`).

**PAS dans le dépôt — à refaire dans l'environnement cloud du nouveau compte (menu de l'environnement → Edit) :**
- l'accès réseau vers le staging et Supabase (sans lui, aucune mesure d'écran ni pose) ;
- la variable `JOSAN_V10_KAMPAGNE_PASSWORT` (mot de passe des comptes de campagne `p-sim5-*` / `p-rolle-*`) — sa VALEUR n'est écrite nulle part dans le dépôt, le propriétaire la ressaisit ;
- les accès de pose (Supabase, worker Cloudflare du staging et de la production) dont se sert la coordination principale — voir ses scripts `TRAIN-3/pose/`.
- Chromium est déjà dans l'image (`/opt/pw-browsers`) ; ne jamais lancer `npx playwright install`.

## 4. Écrire au coordinateur

`send_message` échoue souvent entre sessions (`elevated_session_untrusted_device`). Voie de secours (COORDINATION.md `f5288f232`) : un commit, même vide, dont le sujet commence par « → COORDINATEUR : », poussé sur sa branche ; le coordinateur surveille les têtes `sim5/*` (`git ls-remote` toutes les 60 s).

## 5. Le problème de CPU (rappel, détails dans COORDINATION.md et le prompt de reprise)

Au staging et en production, `plan_woche_lesen` / `plan_woche_schreiben` frôlaient le budget serveur de 8 s (7,46 s mesurées), et des files d'écriture restaient bloquées. Ce qui a été fait :
- migration `20261022130000` (index et fonctions `cpu2210`), **posée en production** ;
- `storage.js` : toute écriture en file reçoit une borne (~30 s) et libère sa clef, sans perdre la saisie (doctrine B) ;
- `verlauf.js` : la ligne de Verlauf ne tient plus la file de la porte métier (`ohneWarten`) ;
- O4 OPT-01 : lecture bornée du journal (`spanneWeit`, `sGetBereich`) — au train 4 ; OPT-02 (archive au clic) — train 5 ;
- index `app_state.key` (`20261023030000`) — au train 4.
