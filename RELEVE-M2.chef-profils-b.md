# RELÈVE — M2.chef-profils-b (n°47–49 enrichis) — 11.11 08:40Z

Raison : ordre de Wilfrid (~08:30Z, PROTOCOLE §8) — toutes les fenêtres passent à Opus 5.5 (`claude-opus-5-5`), rien perdu.
Chef : session session_01CJuqppcBBg9dJAfBZ2nF4p, modèle changé dans l'app (conversation gardée) → le chef n'est PAS remplacé ; il rouvre lui-même ses 9 fenêtres en Opus 5.5.
Cause du silence 04:26Z–08:30Z : 8 fenêtres sur 9 en échec vers 04:22–04:41Z (même cause que A : limite d'usage), chaîne du chef non relancée.
Base de toutes les branches : candidate du train 30, origin/claude/coord-trains-27-28-pamhni @2a8b95bc09. Prod : train 29 (ac82d59cc9). Aucun INFO « TRAIN n en prod » reçu → aucune fusion faite, aucun VERDICT reçu.

## Fenêtres (adresse → ancienne session → branche → tête poussée → point d'arrêt)
| adresse | ancienne session (Fable, en échec) | branche | tête | RAPPORT | point d'arrêt / reste |
|---|---|---|---|---|---|
| M2.p-off-f | session_01CJuqpore3zy3MKBKsirmKa | m2/p-off-f-1111 | 1c67282268 | ABSENT | 3 bancs rouges PR-off-f-01 (page légale remplace l'app ?), 02 (bandeau Kein Netz sans réserve d'encoche), 03 (« Neu laden » de boot-wache hors ligne) poussés, NON ROUTÉS ; écrire RAPPORT ; sondes à l'écran des bloquantes P010-1, P100-06, 046-1 à préparer |
| M2.p-off-l | session_01CJuqpnvjq74Nw34UenNtqJ (seule vivante à 08:31Z) | m2/p-off-l-1111 | 2ee6086ade (avant sa sauvegarde) | ABSENT | PR-off-l-01/03/04 routées (A.l-storage, A, A.l-perf) ; 02 ? ; série « avant » en 3 passages |
| M2.p-off-c | session_01CJuqpmnB7mfgdvkqSvFi1p | m2/p-off-c-1111 | 445b0fe928 | ABSENT | PR-off-c-01 (storage.js:1029, saisie garée au retour du compte) → A.l-storage, PR-off-c-02 (horloge du téléphone) → M2.chef-serveur ; écrire RAPPORT ; scénarios : file rejouée 2 fois, Neu laden avec file non vide, changement d'utilisateur, 2 onglets, mise à jour du SW |
| M2.p-gf-f | session_01CJuqpnQHWHMKWrA2kLiQ1D | m2/p-gf-f-1111 | db86f9b4d0 | ABSENT | PR-gf-f-01 (= PR-tl-f-01), 02 (boutons de période bruts Lohn-Monat → M1.c-stat), 03 (= PR-tl-f-02) routées ; écrire RAPPORT ; passage 1 hors Team à finir |
| M2.p-gf-l | session_01CJuqpmFnGCJkiL9AMcuDrZ | m2/p-gf-l-1111 | 72e464d3f8 | oui | 01–03 routées ; PR-gf-l-04 (Stammdaten 6 550 nœuds) banc rouge NON ROUTÉE ; série « avant » en 3 passages + volume GF, puis arrêt jusqu'au train |
| M2.p-gf-c | session_01CJuqpnLEgHzp58g2cgJPkv | m2/p-gf-c-1111 | cf9edb4784 | oui | passage 2 en cours : C1–C6 faits, dédoublonnage fait ; reste : jeu au navigateur Lohn, Anträge, Koordination, Datencenter, Papierkorb ; PAS de 3ᵉ passage |
| M2.p-verw-f | session_01CJuqpodtLT5XcbAceZ3cfT | m2/p-verw-f-1111 | ab4e242b87 | oui | PR-verw-f-01 (= PR-tl-f-01) ; jeu en profondeur des 3 rôles (hors Team) en cours |
| M2.p-verw-l | session_01CJuqpkr4FHiMPqXuzUjVXy | m2/p-verw-l-1111 | 0925280383 | ABSENT | 01 (= PR-gf-l-03) → serveur, 02 → M1.c-projekte, 03/04 → A.l-perf routées ; écrire RAPPORT ; série « avant » en 3 passages puis arrêt |
| M2.p-verw-c | session_01CJuqpkPPdefXkasFU4aTYf | m2/p-verw-c-1111 | 52930a6179 | oui | passage 1 fini (9 fautes routées) ; passage 2 lancé 04:22Z : 5 candidats + comparaison a/rev-*, a/corr-verwaltung-1111 ; PAS de 3ᵉ passage |

## Fautes (trouvées / routées / VERDICT) — tout sur le bus coord/bus-1111
- gf : F 3/3 (2 doublons tl-f) · L 4/3 · C 16/16
- verw : F 1/1 (doublon tl-f) · L 4/4 (01 doublon gf-l-03) · C 9/9
- off : F 3/0 · L ≥3/3 · C 2/2
- Total ≈ 42 trouvées, 38 routées, 0 VERDICT, 0 prouvée corrigée (aucun train parti).
- Non routées à router par la fenêtre neuve : PR-off-f-01, 02, 03 ; PR-gf-l-04.

## 3 pires lenteurs (jeu local gonflé, taille réelle inconnue)
1. Fuhrpark/Kraftstoff relisent state:dokumente (8 Mo) au démarrage — PR-verw-l-04
2. Audit-Mappe 45 requêtes pour 25 semaines — PR-gf-l-01 (même motif : Dokumentation, PR-verw-l-02)
3. Chunk geteilt-spaet 1,3 Mo au démarrage — PR-verw-l-03 ; puis +300 ms fixes sur ≈25 écrans paresseux — PR-gf-l-02

## Consignes en cours (à remettre dans chaque prompt neuf)
- Pas de ligne Co-Authored-By ni de nom de modèle dans un commit (règle de A, 03:52Z) ; rien de poussé n'est réécrit.
- Destinataires des fichiers partagés : annuaire/A.md du bus.
- Monde de banc avec TZ=UTC (P013-F6).
- Hors ligne connus rouges sur la candidate, ne pas rouvrir : P001-5, P002-5, P002-7, P100-06 = P070-01, 046-1, P091-2, P096-04, P044-1, P010-1.
- Team (Cockpit → Kommunikation → Team) : M2.hotfix-team-css ; une faute CSS Team → message à cette adresse.
- Anti-doublon : règle de styles.js, App.jsx ou src/lib = GLOBALE ; `suivi --moi M2 --n 200 | grep` avant tout RENDU ; doublon → « = n° existant ».
- Jauge : axes L en 3 passages, s'arrêtent après le « avant » ; axes C : pas de 3ᵉ passage ; priorité p-off-*, puis C, puis F, puis L.

## Ordre de reprise (vagues, pour ne pas épuiser l'usage)
1. Vague 1 : M2.p-off-f, M2.p-off-c, M2.p-off-l (hors ligne = priorité n°1) ; M2.p-gf-c, M2.p-verw-c (axe C).
2. Vague 2 : M2.p-gf-f, M2.p-verw-f.
3. Vague 3 : M2.p-gf-l, M2.p-verw-l.
