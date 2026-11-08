# H2-MINEURS-REPRISE (B.h2) — branche `coord/h2-mineurs-reprise`, partie de `de13abd00`

Les six bancs rouges du train 23 contre la doctrine H2-ter de `src/lib/storage.js` (§13.8 · 2, 4), tranchés un par un :

| Banc | Verdict | Raison |
|---|---|---|
| agenten-konf2-S10-kasten | harnais à corriger + défaut d'app voisin corrigé | le sas n°460 répondait `kontoId() → null` à la page morte (lu comme « personne de connu ») ; un rechargement ne déconnecte personne. Défaut voisin, storage.js:1114 : la même saisie signée, redéposée après la chute de la session, perdait sa signature (banc h2ter-file-comptes ② bis, rouge puis vert) |
| ext33-s03, sim5-t6s, w2-dokumente-p05-p09, r34-dokumente-koepfe-client | harnais à réécrire | un magasin d'équipe sans compte connecté ; depuis §13.8 · 2, la saisie y est garée `konto_unbekannt`. Compte constant donné, aucune assertion changée |
| n339 ⑲ | inventaire à déclarer | 9e appel `window.storage` = `teilFusion` (H2-ter · 4), sans attrapeur, appelé seulement dans le try du rejeu qui lit `istSitzungTot(e)` ; 8 → 9, plus trois épingles |

État (06.11.2026) : les 6 bancs sont verts, ainsi que 56 fichiers voisins (338 tests). Portes 0/0, build 0, App.jsx à 22520 lignes. À rebaser sur la prod du train 23 dès que B donne le sha.

État (06.11.2026, après le train 23) : la branche `coord/h2-mineurs-reprise-t24` part de la prod `dcccbfb32`. Elle porte le revert du revert `71271e12c` (soit h2-mineurs), puis les 3 commits de la reprise en cherry-pick -x. storage.js est identique à `bb938cdec`. Bancs : 61 fichiers et 362 tests verts, aucun rouge. Portes 0/0, build 0. Pour le train 24.
