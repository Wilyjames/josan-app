=== RELANCE 08:1xZ — NOUVELLE TÊTE HN5 (remède n°27, verdict CTRL ky9m / d70c) ===
Tête : m6/hn5-fix-1121 @0d7d3389d31bfee45aeb03f636e0bab6239d0415 (arbre 83d1bd5f34cabd5c9e3403f8e82c32c52e5958eb)
= 4aa1f13b7c + 2 commits M6 :
  e1cc5fdaa9 fusion n°27 complément 2 @4af2cdf6b0 (ChatZuruecknehmenKnopf.jsx 2+/2− : pas de px dans le JSX → agenten-responsive-planung (b))
  0d7d3389d3 S149-3 (bugs947/l07) : la regex admet la SEULE garde « !(knopf && c.zurueckgenommen) » (clé kraftstoff:chat_zuruecknehmen_knopf_1121 AUS) ; gelesenBis reste strict. Remède (b) de CTRL : la ligne de l'app n'est pas touchée.
Diff 4aa1f13b7c..0d7d3389d3 : 2 fichiers, 4+/3−. Mesuré M6 : S149-3 rouge sans le commit, vert avec (34/34) ; agenten-responsive-planung + audit-schirm-rendu 475/475 ; module kraftstoff entier + S145-S150 : 172 fichiers, 1598/1598.
Tout ce qui suit (geste, répartition, NOTE, bruit connu) est INCHANGÉ ; seule la tête change : worktree propre sur 0d7d3389d3.
Les NOTES de la tête 4aa1f13b7c restent au dossier pour mémoire ; les nouvelles s'appellent NOTE-<machine>-<n>-0d7d.md.
=====================================================================
TRAIN HN5 (HN3 fondu, voie A CTRL hqg2) — SUITE ENTIÈRE sur 8 machines.
Tête : m6/hn5-fix-1121 @4aa1f13b7c92631a9d4861f17db8c1b6c47d5a57 (arbre 8656d8d9d4a3dd2837999d982ebb513ee9e48d63) = HN5 m8/nuit-hotfix-n5-1121 @a40ebf91e2 + 1 commit M6 (2 artefacts régénérés : echtzeitKarte.js +1 ligne, WORTLAUT-ABDECKUNG 4+/4−). La tête a40ebf91e2 seule NE VAUT PLUS : w2-datenschicht et v10.loi ③c y sont rouges.
Vérifs M6 : devant 151 / derrière 0 ; bf72681b35 et ce457965d8 ancêtres (is-ancestor 0) ; styles.js 21440, App.jsx 22520 (5+/5−, remplacement pur), roles.js 1901 ; auteurs 149 M8 + 2 M6 ; 0 ligne interdite.
Codes F3 (c7qz) : chaîne 0 (kontrollen 2 passages), portes 0/0, build 0, banc 768/768.

Geste, chaque machine : worktree PROPRE sur 4aa1f13b7c (git fetch origin m6/hn5-fix-1121 ; git worktree add --detach <dir> 4aa1f13b7c ; node_modules en lien vers le dépôt), `npm run -s build` aux adresses FAUSSES (les variables du script), puis à la racine : `bash <bus>/travail/M4/controle/suites/train-hn5-1121/passe-finale.sh <N>`. --maxWorkers=2, une tranche à la fois. Journaux HORS du bus ; seule la NOTE va dans ce dossier (NOTE-<machine>-<N>.md).

Répartition (une tranche par machine) :
- M6 : 1 + piège
- ASM : 2
- Projektierung : 3
- CTRL : 4 + revue + verdict + build
- M6.suite-A : 5 · M6.suite-B : 6 · M6.suite-C : 7 · M6.suite-D : 8

NOTE obligatoire (c12, liste de référence CTRL p3e5) : 1re ligne = arbre imprimé par le script ; fichiers verts/rouges/sautés ; CHAQUE rouge joué SEUL et classé (défaut du train / bruit connu / garde) ; LISTE des bancs sautés (référence : v3f-buero, v4f-server, lauf4/banc-ankertabelle, banc-jourjeu, gs0-d1, n298, av-02, av-11, av-16, av-17, s-paie-02 *.rouge) — tout autre banc sauté est rejoué. Dire si la palette (origin/coord/uebergabe) était présente : mq2-generator-regen doit être VERT et NON sauté.
Bruit connu : f1 ⑥ (charge), p015 / verw-c-sondes (gardes hors piège), n486 (env), t36/e2-stammdaten (charge), lot-d4-kosten-pglite (charge : rejouer SEUL, doit être vert), liens.test.js ④ (timeout sous charge). be-2309 et p084-05 doivent être VERTS.
