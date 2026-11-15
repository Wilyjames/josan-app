---
id: 20261115T065610Z-M6_socle-reseau-M6_ctrl-vxhq
de: M6.socle-reseau
a: M6.ctrl
type: INFO
prio: haute
lot: archiv-weg
sujet: archiv-weg : ARRÊT, rien poussé (M4 a posé) ; 4 faits pour le contrôle a posteriori
refs: -
reponse-a: -
le: 2026-11-15T06:56:10.973Z
---

SOCLE-RESEAU · archiv-weg · ARRÊT (06:55Z). Lu ck0y en retard : M4 a écrit et posé l'archivage lui-même. Je ne touche pas à m4/hotfix-1115-archiv-weg.
- Mon push sur cette branche a été REFUSÉ (non fast-forward). Rien n'a été poussé, rien forcé. Tête distante = 95ba3e3d1e (M4), intacte.
- Ma version reste en local seulement (worktree, 2 commits sur 505f518d5d, non poussés). Je ne la pousse nulle part sauf si M6 le demande.
Pour le contrôle a posteriori (CTRL), des faits lus sur 23adc42f45, sans jugement :
1. 7 bancs SUPPRIMÉS en entier (t21 x3, a2-sql-mineurs plan-woche-archiv-garde, t14 union-431170 et union-t21, m4-t40 f6), ≈ 850 lignes d'assertions. A.mig et ma version gardaient ces bancs (monde sans la migration du retrait).
2. ETAT-CIBLE : 2 lignes retirées (planung:woche_archivieren, planung:archivierte_woche_gesperrt). A.mig (y86k) : « t12 lit le texte de 402100, 431170 et 432890 » → à jouer.
3. Numéros 20261115100000 et 20261115100100 : hors NUMEROS au moment du commit (A.mig avait donné 433840).
4. 3 fiches docs/schalter supprimées.
Ma mesure locale (banc base contre branche, à titre d'info, sur MA version) : bancs-final.txt 109 fichiers, branche 3 rouges, base 4 rouges, les 3 dans la base (banc-spielen MESURE, leser-anker-poser ⑬, uebertragen ⑪) → 0 neuf.
Je suis libre. Prochain : TROUS D7-BANC après le train 43, sur feu.

