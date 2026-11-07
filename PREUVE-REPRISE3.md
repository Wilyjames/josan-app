# PREUVE-REPRISE3 — contre-relecture de coord/dispoteam-modern (reprise 3) — ÉTAPE 1 : pré-relecture sans RENDU

État : **EN COURS**, pas de verdict. Têtes vues : e17379d5e puis 4c1fbcc62 (avance rapide de d4ed6f18b). Le RENDU de B (tête rebasée sur train 23, patch-id) n'est pas encore arrivé. Tout en arbres jetables (rouge = d4ed6f18b, vert = e17379d5e/4c1fbcc62, mg = 4c1fbcc62 + a1f95e4a4 local, jamais poussé). Données inventées, PGlite seul.

## Rouge → vert
| sonde | d4ed6f18b | tête |
|---|---|---|
| umzug/d9-pglite (MJ-C) | 2/18 rouges | 18/18 |
| josan-v2-001 ⑥ (MJ-D) | 1/12 rouge | 12/12 |
| chaîne complète + kontrollen (MJ-E) | kontrollen rouge (aufgabeVermerken doppel/idempotenz, senden#RÜCKWEG) | kontrollen 9/9, motif 5/5, liens 11/11, point fixe 2 passages, portes 0/0 (sur e17379d5e ; delta jusqu'à 4c1fbcc62 hors fiche) |
| merge-tree h2-bis (MJ-F) | conflits | **toujours 6 fichiers de code** (kontrollen.mjs, DispoTeamPanel.jsx, nachrichtenRepository.js, verlauf/aktionen.js, 2 bancs) — attend le rebase train 23 |

## Autres mesures (4c1fbcc62)
- PGlite lot + droits (11 fichiers) 150/150 ; jugement R1 rejoué 5/5 ; ordre réel de pose sur arbre fusionné a1f95e4a4 : 10/10 = 0, 140200/150000 rejouées = 0, enveloppe 1×.
- ESLint 9 fichiers touchés 0, build 0, invariants 22520/1901/21440 (e17379d5e) ; merge-tree vs a1f95e4a4 et main 96c9acc95 : propre.
- Mutants (mut3.py) : 12/13 tués ; N4 survit.

- m-g (N4 survit) : branche `'master' = any(droles)` de _dispo_dispomsgs_master_weg sans banc.
- m-h : voie master bornée au RÔLE, pas au geste : le master actif réel écrit/supprime la ligne entière par tout chemin (REST, DELETE) — en-tête l.16 « Kein DELETE der Zeile » contredit. Décision : mineur (le master a déjà la restauration totale ; esprit Wortlaut : le master garde sa voie, fiche DISPOMSGS-GARDE:25).
- m-i : fiche senden : `rueckweg` ajouté mais ohne.RÜCKWEG dit encore « aucune porte ne retire » (texte contradictoire).

---

# ÉTAPE 2 — contre-relecture de la tête ec72fab80 (07.11, après la pause)

## VERDICT : **ACCEPTÉ — tête ec72fab80.** Bloquant 0, majeur 0, mineurs 4 (m-g, m-h, m-i, m-j).

Plage relue : 4c1fbcc62..ec72fab80, en avance rapide. Elle contient :
- 65441cb43 et b600c5564 : merge du train 23 et doublon `abgleichZahlen` retiré ;
- e277feedb : merge de dcccbfb32 ;
- 09a684e34, 1007f2269, f4b8b4c21 (AUFRUFER) et c02761b98 (recalages) ;
- ec72fab80 : merge de la prod f05ae3cac.

dcccbfb32 et f05ae3cac sont des ancêtres de la tête.

Patch-id du lot contre la prod (`git diff f05ae3cac ec72fab80 | git patch-id --stable`) : `fb5562ed7108`. 133 fichiers, +9146/−358.

## MJ-F : **fermé**
- merge-tree de ec72fab80 contre f05ae3cac, main 96c9acc95 et v2-socle 71d168f34 : **propre**.
- `kontrollen.mjs` : la chaîne complète a été refaite sur la tête et le point fixe est atteint en 2 passages. Résultats : kontrollen 9/9, kontrollen-motif 5/5, liens 11/11, gate, liens ×4, profil, joubar, leseplan, ancres ×3 et poser à 0, portes liens et refus à 0/0. Les 8 FAKTEN sont donc là ; il n'y a pas eu de `--ours`.
- Le semis MJ-D commute avec 20261107100100 (coord/notation-brett-t24r) : même insert, les deux en `on conflict do nothing`.

## Mesures sur la tête
- PGlite du lot, d9, josan-v2-001, cascade : 9 fichiers, **112/112**. dispoteam et notifications : 84 fichiers, **832/832** (1 sauté).
- Ordre réel de pose (140200 et 150000 déjà là) : 140000 → 150400, chacune ×2, **10/10 à 0**. 140200 et 150000 rejouées après le lot : 0. L'enveloppe est présente 1 fois.
- Build 0. Invariants 22520 / 1901 / 21440.
- ESLint sur les 77 fichiers ajoutés ou modifiés : 2 erreurs `react-refresh`, toutes deux dans `PushEinladung.jsx` (l.25 et l.33). Elles sont **héritées** : la version de la prod f05ae3cac a les mêmes. Le lot n'apporte aucune erreur neuve.
- Mutants rejoués (mut4.log) : 6 tués sur 7 (N1, N2, N5, N9, N10, N13). **N4 survit** (m-g).

## Mineurs
- **m-g** : `_dispo_dispomsgs_master_weg` (150400). Rien ne teste la branche `'master' = any(droles)` (N4).
- **m-h** : la voie master est bornée au RÔLE, pas au geste. Le master actif et réel peut écrire ou supprimer la ligne entière par tout chemin, ce qui contredit l'en-tête de 150400 (« Kein DELETE der Zeile »).
  - Décision du relecteur, selon l'esprit du Wortlaut : **mineur**. Le master a déjà la restauration totale, et `DISPOMSGS-GARDE.md:25` promet que « la restauration master garde sa voie ».
- **m-i** : la fiche `dispoNachrichtenRepository.senden` (kontrollen.mjs) a un `rueckweg` vers `zuruecknehmen`, mais `ohne.RÜCKWEG` dit encore « aucune porte ne retire un message envoyé ». Le texte se contredit, sans effet sur les bancs.
- **m-j** (pour le train 24) : merge-tree contre `coord/notation-brett-t24r` et `coord/ps01-t24-fixture` donne un conflit sur `src/modules/notifications/components/PushEinladung.jsx`. Ces branches devront résoudre ce fichier après la pose de dispoteam-modern.

Aucune connexion à la prod ni au staging. Arbres jetables seulement. Aucune branche de lot modifiée.
