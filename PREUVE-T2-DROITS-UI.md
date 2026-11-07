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

---

## Delta 2 — 1d0430e24 (RENDU B.t2droits pe6t)
- patch-id a9295e063..1d0430e24 : `90526feb8eb4`, conforme. Delta : 1 banc et 1 ligne de TABLEAU ; le SQL et le client sont inchangés.
- Décision de B : `EINREICHEN_ZIEL` (teamRechte.js, miroir de team_einreichen_ziel) est la **seule source**. Je la prends : B tranche.
- Banc croisé `t2b-einreichen-kreuz`, mesuré :
  - sur 1d0430e24 seule : team-chat-t2 à 82 verts (2 sautés, ceux du croisement) ;
  - sur 1d0430e24 fusionnée avec coord/team-chat-t2a : **EXIT=1, 2 rouges** (`schicht_tausch`, et problem/tausch vers `disposition`). Il attrape donc bien MJ-D1.
- **MJ-D1 est fermé côté T2 droits.** Il passe à T2-a : `einreichen.js` doit importer `EINREICHEN_ZIEL`, ou s'y aligner, avec la clé `schicht_tausch` et la cible `disposition`. Pour ouvrir le fil, `disposition` doit pointer vers le fil existant `einsatzleitung`. Le banc croisé doit être vert sur la fusion.

## Delta 3 — 90146f583 (RENDU B.t2droits xfq9)
- patch-id `6f9b2b5ac894`, conforme. `einreichenZiel.js` : blob `7c20b6a40498`, identique dans 90146f583 et dans ae770590c (T2-a). teamRechte.js ne fait plus que ré-exporter ; aucune valeur ne change ; le SQL est inchangé.
- Fusion jetable 90146f583 + ae770590c : team-chat-t2 donne 82 verts et **2 rouges kreuz**. `einreichen.js` (T2-a, l.36-37) garde encore `tausch` et `einsatzleitung` et n'importe pas la table.
- **Côté T2 droits : rien à reprendre.** La condition de train reste : kreuz VERT avec la tête T2-a qui importe `einreichenAbteilung` et passe à la clé `schicht_tausch`.
