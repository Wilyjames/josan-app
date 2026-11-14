# COUVERTURE passe 7 — TRAIN 40 SEUL, tête m4/train40-cand-v2-1114 @5e49d6b5d4 (M6.CTRL, 2026-11-14T20:03:16Z)
Méthode : couv6 (registre TRAIN-40, 56 lignes : ID dans les messages, cerises par patch-id, sha cités, migrations) PUIS lecture par contenu de chaque ligne non prouvée (messages de pose t40, git grep sur 5e49d6b5d4, ls-tree).

## Chiffres
- DANS le candidat 40 (ou le gel 39) : **53 / 56** (34 + 3 gel par la méthode ; 16 « absents/en cours » prouvés par contenu ci-dessous).
- LIVRÉS NON POSÉS : **3 lignes = 2 items** — P1 P15 = P3 P20 (T05, même texte) et P3 P19 (E7 « Meine Dokumente »).
- EN COURS : 0. ABSENTS : 0. SANS PORTEUR : 0.

## Faux absents de la méthode, prouvés par contenu
| ligne | preuve |
|---|---|
| P2 B8 | couvert par P3 P25 : cb82508a13 « t40 P23+P25 » (PORTEURS l.114) |
| P2 C1 | f9ac0745bf « t40 C1 · nav37 » |
| P2 C7 | passwortFehlerText présent dans src (5e49d6b5d4) |
| P2 E1 (D8 ⑥) | 433070/433080 au gel 39 (1665db853b) ; trg_000 dans 3 fichiers ; ETAT d8:ohne_zuweisungen (c0643af943) |
| P2 F2 | 20261113433130 dans le 40 (ls-tree) ; DELETE/DROP du corps = ceux de 180320 en prod, seul ajout = bloc de sceau INSERT audit_kette |
| P2 F10, P2 H2, P3 P27 | f820bc97a4 « t40 F6+F10+H2 » (P27 = même texte que H2) |
| P2 G2, G3 | 2f8a6e37d8 « t40 G1-G3 · HORS-LIGNE » |
| P2 G4 | 31989079a5 « t40 H3+G4 · SOCLE » |
| P2 E52 | lanceur-sur.sh + proxy-piege.mjs dans l'arbre (ls-tree) |
| P3 P34 | push-dispatch/index.ts:91 et :186 encodeURIComponent (= bc54f5b02c) |
| P3 P35 | squash J3 16f79f256e ancêtre du 40 |
| P1 P16 | PRÉSENT au gel (lecture A11Y 17:15Z, SUIVI l.916) |
| P3 P32 | = P1 P14, d8cc63590a (DANS) |

## Ce qui reste pour le GEL 40
| item | branche | état contrôle |
|---|---|---|
| P1 P15 / P3 P20 (T05) | m3/t40-p15-cma-1114 @b471c3b4b4 (1 commit, base e0744362ca) | Stunden.jsx +27/−6 ; 2 assertions mises à jour (signature + onMeldung), remplacées ; E64 0 ; sans conflit sur 5e49d6b5d4. Part App.jsx = jeton au 41 (registre). CONFORME |
| P3 P19 (E7) | m3/t40-p19-cma-1114 @52e0589ba4 (1 commit) | meineDokumente.js +40, banc +119, 0 assertion retirée, E64 0, sans conflit. CONFORME |
