# PREUVE (SECOND, côté UI) — coord/team-chat-t2-droits e71e1a4da (RENDU B.t2droits dgi1)

Le relecteur principal est C.aud-droits, pour le SQL. Ce document ne juge que l'intégration avec l'écran : T2-a (`src/modules/chat/einreichen.js`, c1222845b et d173c5cff).

## Avis de second : **à corriger avant le branchement** (1 majeur d'intégration)
**MJ-D1 — Deux tables du routage v16 qui ne parlent pas la même langue.**

| | T2-a (écran, `einreichen.js`) | T2 droits (`teamRechte.js` et SQL 202000:63-64) |
|---|---|---|
| clé du Schicht-Tausch | `tausch` | `schicht_tausch` |
| cible de problem et du tausch | `einsatzleitung` (id de CHAT_ABTEILUNGEN, logic.js:556) | `disposition` (n'est pas un id de CHAT_ABTEILUNGEN) |

- **Scénario** : l'écran T2-a appelle `teamServer.eingangMelden(id, "tausch", …)`. `team_eingang_melden` (202100:71-72) appelle `team_einreichen_abteilung('tausch')`, qui rend null, d'où l'erreur `22023 Unbekannte Art`. Aucun accusé de réception n'est créé pour un Schicht-Tausch.
- Même pour `problem`, l'Eingang porte `abteilung = 'disposition'`, alors que le message est parti dans le fil `einsatzleitung`. Les Eingänge et les fils ne se recoupent pas.
- **Correctif** : UNE seule source, dans l'un des deux lots, que l'autre importe. Mêmes clés d'art (`tausch` ou `schicht_tausch`, au choix, mais une seule) et même cible (`einsatzleitung`, ou une correspondance explicite). Ajouter un banc qui croise `EINREICHEN` (T2-a) et `EINREICHEN_ZIEL` (T2 droits) clé par clé.
- Ce n'est pas une faille de droits : c'est une rupture fonctionnelle au moment du branchement. Le jugement du SQL reste à C.aud-droits.
