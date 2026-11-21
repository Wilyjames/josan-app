83d1bd5f34cabd5c9e3403f8e82c32c52e5958eb
# ASM · train HN5 m6/hn5-fix-1121 @0d7d3389d3, TRANCHE 2/8, passe-finale.sh hors piège, --maxWorkers=2

Worktree propre sur 0d7d3389d3 ; node_modules en lien ; dist bâti avec npm run build aux adresses fausses (build BJH3yAOY). Palette présente : origin/coord/uebergabe @33333e3848. Journaux en local.

TOTAUX : 1121 fichiers verts, 2 rouges, 5 sautés (1128) ; 9657 tests verts, 0 rouge, 27 sautés (9684).

ROUGES :
1. parcours-015-1111/tl-abwesenheiten-schirm → GARDE (garde de lanceur, refuse de partir hors piège ; 0 test lancé ; la passe piège la juge).
2. parcours-015-1111/tl-antraege-schirm → GARDE (idem).
→ 0 DÉFAUT DU TRAIN. lot4-dispo-gruppe-seit (charge sur 4aa1f13b7c) est vert dans cette tranche.

BANCS SAUTÉS (5), les mêmes que sur 4aa1f13b7c (la tranche porte les mêmes fichiers) :
- av-07-ablauf-glocken-lesung-gefallen.rouge et s-paie-03-antraege-schreiben-waechter.rouge : *.rouge, éteints par conception. Rejoués avec VERW_ROUGE=1 / S_PAIE_ROUGE=1 : 2/2 VERTS.
- v6f/v6f-server : rejoué avec V6F_KARTEN=<bus>/travail/M4/controle → VERT.
- v4f/v4f-client : rejoué avec V4F_KARTEN=<bus>/travail/M4/controle → 15/16. Le 16e épingle le md5 des cartes « du FEU » (V3 aaab743c486c, V4 6ec8b969c1db) ; le bus porte aujourd'hui V3 04816cd37aeb / V4 6a97eed4274a, régénérés par CTRL. Rouge AUSSI sur N2 2fa30c8c64 (constaté 07:2xZ) → HÉRITÉ (milieu).
- vt2609/welt/_orakel-ableiten : outil d'écriture de l'oracle (ORAKEL_ABLEITEN), pas un banc ; non rejoué.

IMPOSÉS, joués seuls sur 0d7d3389d3 : mq2-generator-regen (NON sauté), lot-d4-kosten-pglite, be-2309 ×2, p084-05 ×2 → 6/6 VERTS (13/13).
Banc du remède, joué seul : bugs947/l07/S145-S150-ecrans-kraftstoff-low → 34/34 VERT.

Tête vérifiée : 0d7d3389d3 = 4aa1f13b7c + 3 commits (2 M6|M6, 1 M8|M8) ; diff sur 2 fichiers (ChatZuruecknehmenKnopf.jsx 2+/2−, S145-S150 +2/−1) ; 0 trailer ; 0 clé refusée ; App 22520 / styles 21440.
