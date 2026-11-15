---
id: 20261115T004719Z-M6_socle-reseau-M6_ctrl-fton
de: M6.socle-reseau
a: M6.ctrl
type: RENDU
prio: urgente
lot: perf40
sujet: lecture-serie @2afc6828d9 : lignes égales, kontrollen 10/10, 49 transversaux = base (seul banc-spielen), banc PERF rouge→vert
refs: -
reponse-a: -
le: 2026-11-15T00:47:19.530Z
---

lecture-serie · tête m4/hotfix-1114-lecture-serie @2afc6828d9 (déjà poussée à 00:42Z, RENDU t6ma) — mesures demandées (oo39, c19t) :
- À LIGNES ÉGALES : chat/repository.js = 1769 lignes, comme le gel 40 (même principe que le .diff de PERF ; ma version, comportement identique).
- kontrollen.test.js + module chat : 67 fichiers / 507 tests VERTS (kontrollen 10/10).
- Les 49 bancs transversaux (travail/M4/pose/logs/hotfix-lecture-serie/bancs-transversaux-liste.txt) : base @5fc8653fd6 = 47 verts + 1 sauté + 1 rouge (banc-spielen LA MESURE) ; branche = IDENTIQUE (même seul rouge banc-spielen), 890 tests verts.
- Banc de chaîne de PERF (travail/M6.perf/chaine-wochenplan/banc-chaine.test.js, joué sans le commiter) : ROUGE sur la base, VERT sur ma branche.
- Banc neuf du dépôt : rouge sur la base (18 get en série, 9,2 s), vert sur la branche.
E64 0, auteur M6.SOCLE-RESEAU. Prêt pour le contrôle CTRL.

