---
name: lauf4-lot
description: Les règles de travail d'un lot du LAUF 4 (josan-app) dans le cloud — continuer sans recommencer, livrer des sources sur sa branche, RENDU/BLOQUÉ/RECYCLE, économie de tokens. À charger au début de chaque session de lot (K1, K2, K3, K4, K7, M4, D*, ANC*, CET*, K9, E1, F-*, K12, K13).
---

# Travailler dans un lot du LAUF 4

## Continuer, jamais recommencer
1. Lis ta ligne du tableau (`docs/AUTOPILOT/VT2609/LAUF-4/LANCEMENT-CLOUD-LAUF-4.md` §3),
   puis la règle des rouges (§2).
2. Lis ta page `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/<LOT>.md` et ton dernier rapport
   `RAPPORTS/<LOT>*.md`, sur le socle ou sur ton ancienne branche. Reprends à leur
   DERNIÈRE ligne d'état.
3. Pars de `origin/v2-socle` (le hash que ton brief nomme). Tu n'écris que sur TA branche.

## Livrer
- Des SOURCES : les artefacts fabriqués (tables `LAUF-4/*.json`, `gate-sweep.json`)
  naissent à la pose, chez la coordinatrice.
- Deux lots n'écrivent jamais le même fichier. `src/legacy/App.jsx` se prend par jeton,
  donné par la coordinatrice.
- Un défaut d'app se corrige ainsi : un banc ROUGE d'abord, puis la correction, puis le
  banc vert. On ne remonte jamais un chiffre : on corrige la cause.
- Ta ligne d'état dans `TABLEAU/<LOT>.md` à chaque push.
- Un message de 12 lignes au plus à la coordinatrice (`send_message`, l'id de session de
  ton brief) :
  - « RENDU <tête> » : ce qui est livré, et le code nu de tes bancs ;
  - « BLOQUÉ » : la question exacte, une seule ;
  - « RECYCLE <tête> » : au-delà de 300 000 tokens de contexte (`get_session`, sans id).
  Pas d'accusé de réception.

## Économiser les tokens
- Pas de sous-agents (Agent, Workflow). Pas de `sleep` ni de boucle d'attente : un
  message entrant te réveille.
- `commande > log 2>&1; echo EXIT=$?`, puis `tail -n 15 log`. Le verdict se lit au code
  de sortie nu, jamais à travers un tube.
- Ne jamais afficher un fichier fabriqué ou un JSON entier. Lis par plages, cherche avant
  de lire.
- Joue TES bancs seulement. La suite complète n'est pas pour toi.
- Fini, et plus rien dans la file de la coordinatrice ? Écris RENDU et arrête-toi.
  N'invente pas de travail.

## Interdits
- La production, et la branche `v2-socle`.
- Le mot de passe de campagne en clair, dans un fichier, un message ou un journal.
- Le fichier d'un autre lot.
- Modèle : Opus 5.5 (`claude-opus-5-5`), Opus 5 ou Sonnet 5 sont permis (clause 559, qui lève 548). Une fenêtre en Opus 5.5 ne s'arrête pas pour cette raison.
