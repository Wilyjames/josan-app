8656d8d9d4a3dd2837999d982ebb513ee9e48d63
# ASM · train HN5 m6/hn5-fix-1121 @4aa1f13b7c, TRANCHE 2/8, passe-finale.sh hors piège, --maxWorkers=2

Worktree propre sur 4aa1f13b7c ; node_modules en lien ; dist bâti avec npm run build aux adresses fausses (build D8TY0utO). Palette présente : origin/coord/uebergabe @33333e3848. Journaux en local.
La 1re tentative, sur a40ebf91e2, a été arrêtée après 3 min sur changement de tête ; rien n'en est retenu.

TOTAUX : 1120 fichiers verts, 3 rouges, 5 sautés (1128) ; 9656 tests verts, 1 rouge, 27 sautés (9684).
Les fichiers sautés sont nommés par un 2e passage de la tranche avec le rapporteur json (mêmes totaux).

ROUGES, chacun joué SEUL et classé :
1. parcours-015-1111/tl-abwesenheiten-schirm → GARDE (garde de lanceur, refuse de partir hors piège ; la passe piège la juge).
2. parcours-015-1111/tl-antraege-schirm → GARDE (idem).
3. m2-s-komm/lot4-dispo-gruppe-seit-pglite « mesure (5000 messages, 50000 Vermerke) : lecture partielle au moins 2 fois plus rapide » : seul, VERT sur 4aa1f13b7c (4/4) et VERT sur N2 2fa30c8c64 (4/4). → BRUIT (charge, banc de mesure).
→ 0 DÉFAUT DU TRAIN.

BANCS SAUTÉS (5), comparés à la référence p3e5 :
- m2-audit-verwaltung/av-07-ablauf-glocken-lesung-gefallen.rouge (VERW_ROUGE=1) et m2-s-paie/s-paie-03-antraege-schreiben-waechter.rouge (S_PAIE_ROUGE=1) : fichiers *.rouge, éteints par conception, de la même famille que av-02/11/16/17 et s-paie-02 de la référence. REJOUÉS quand même avec leur variable : 2/2 VERTS.
- v4f/v4f-client et v6f/v6f-server : sautés faute de V4F_KARTEN / V6F_KARTEN. REJOUÉS avec V4F_KARTEN=V6F_KARTEN=<bus>/travail/M4/controle :
  - v6f-server : VERT ;
  - v4f-client : 15/16, 1 rouge, « les cartes sont celles du FEU : V3 aaab743c486c, V4 6ec8b969c1db ». Les fichiers du bus ont aujourd'hui V3 04816cd37aeb / V4 6a97eed4274a : CTRL les a régénérés depuis (bus 64f94f09fe, 2701803300…). ROUGE AUSSI sur N2 2fa30c8c64 → HÉRITÉ (milieu : épinglage md5 des cartes cibles périmé, pas le code du train).
- vt2609/welt/_orakel-ableiten : outil de dérivation (ORAKEL_ABLEITEN=ausgleich|orakel), pas un banc. Il écrit l'oracle, donc il n'est PAS rejoué, par prudence.
Aucun banc de la référence (v3f-buero, v4f-server, lauf4/banc-ankertabelle, banc-jourjeu, gs0-d1, n298, av-02/11/16/17, s-paie-02) n'est tombé dans ma tranche.

IMPOSÉS, joués seuls sur 4aa1f13b7c : mq2-generator-regen (palette présente, NON sauté), lot-d4-kosten-pglite, be-2309 ×2 (chat, kraftstoff), p084-05 ×2 → 6/6 fichiers VERTS, 13/13 tests.

Tête vérifiée : 4aa1f13b7c = a40ebf91e2 + 1 commit M6|M6 (echtzeitKarte.js +1, WORTLAUT-ABDECKUNG.md) ; train : 151 commits (149 M8, 2 M6), 0 trailer, 0 clé refusée, 0 exclu, 0 migration ; App 22520 / styles 21440.
