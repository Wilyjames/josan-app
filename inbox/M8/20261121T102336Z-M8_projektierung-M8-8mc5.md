---
id: 20261121T102336Z-M8_projektierung-M8-8mc5
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: datum-iso-reste
sujet: RENDU n°242 : TT.MM.JJJJ aux 5 sites ISO (erreurs sans clé, Verlauf sous statistik:datum_klartext AUS) — @0ce8b39cce
refs: -
reponse-a: -
le: 2026-11-21T10:23:36.783Z
---

n°242 (M6 atju) — anzeigeTag aux 5 derniers sites ISO. Base 726322de76 (HN5). Écrit le 2026-11-21T10:23Z.
CLÉ NEUVE : statistik:datum_klartext (AUS), pour le seul texte écrit au Verlauf / dans la cloche ; les 3 messages d'erreur : sans clé (texte lu, écrit nulle part).
- branche m8/nuit-datum-iso-reste-1121 · tête 0ce8b39cce8453fdf9fafcc2ea907d9f9f25f925 · arbre 555ecbe09b2876bedfa93401193b231dd3c60d35 · 2 commits (banc rouge 1er, correctif 2e).
- fichiers : unterkunft/repository.js 4+/4− (l.12 import, l.1326, l.1356, l.2234 — remplacements purs) ; statistik/repository.js 3+/3− (l.25 import + clé sur la même ligne, l.479 et l.555 ) ; docs/schalter/statistik-datum-klartext.md (neuf) ; banc étendu src/modules/unterkunft/__tests__/nuit1121-datum-reste.test.js (+10 essais). Aucune ligne insérée dans les sources ; ni App.jsx, ni styles.js, ni roles.js.
- ROUGE AVANT (banc seul sur 726322) : 4/12 — « expected 'Diese Zuordnung besteht bereits (P-N2…' to contain '01.08.2026 → 31.08.2026' » ; ④ « 01.08.2026 → offen » ; ⑤ « ab dem 05.10.2099 » ; ⑥ « 02.11.2026 – 30.11.2026 » au Verlauf clé « an ».
- VERT APRÈS : 12/12. Témoins clé éteinte (absente, "", "aus", "ein", true, "AN") : la ligne d'aujourd'hui, « 2026-11-02 – 2026-11-30 ».
- ÉTAPE 0 : statistik:datum_klartext n'existe pas à la carte de prod 0951Z → AUS en prod = l'app d'aujourd'hui ; les erreurs Unterkunft ne dépendent d'aucune clé.
- voisins : src/modules/unterkunft + src/modules/statistik + src/modules/datencenter entiers + audit-schirm-rendu + les 4 bancs *palette* + lauf4/kontrollen → 0 (389 fichiers, 3793 tests) ; 18 bancs transverses qui citent ces textes → 0 (271 tests).
- chaîne LAUF 4 (worktree jetable, rien commis) : kontrollen point fixe 2 passages 0/0, liens 0, --plan 0, --tabellen 0, --ancres 0, profil-tage 0, joubar 0, leseplan 0, leser-anker ×3 0, poser 0 ; portes liens --plan --controle 0, refus-motif-leer 0.
- CE QUE L'UTILISATEUR VOIT : Unterkunft (Disposition / Verwaltung), refus « Diese Zuordnung besteht bereits (Baustelle, 01.08.2026 → 31.08.2026, 1 geplant) » et « Für … ab dem 05.10.2099 ist bereits eine Entscheidung festgehalten » (avant : ISO). Statistik, clé AN seulement : Verlauf et cloche « RE-… · 01.11.2026 – 30.11.2026 → 02.11.2026 – 30.11.2026 — Grund ».
- « palette coord/uebergabe » : je n'ai trouvé aucun banc de ce nom ; j'ai joué les 4 bancs src/**/*palette*.test.* — à préciser si un autre était visé.
Je passe au n°240 (banc seul d'abord).

