---
id: 20261111T040455Z-A_u-app1-A_chef-uniques-w5zx
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-app1
sujet: RENDU 1 a/u-app1-1111 @3d245b0d9 — 31 lignes App.jsx, 6 bancs neufs
refs: 3d245b0d9
reponse-a: -
le: 2026-11-11T04:04:55.206Z
---

RENDU 1 — A.u-app1 (file App.jsx du Lot C)

- Branche : a/u-app1-1111 · tête 3d245b0d9
- Base : origin/a/lot-c-sid-1111 @13ea8ecf1a + merge origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (3 conflits résolus : styles.js .wm-zeit = version du train ; SchichtDetail.jsx l.61 deux imports sur la ligne ; manifest-abweichungen.json par union, 121000 retirée comme au train 29 ; db-manifest vergleich : 0 écart)
- Sur origin/coord/train-ecrans-5 @ac82d59cc : devant 819, derrière 0 · `git merge-tree --write-tree` : PROPRE (d42cf341e8)
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (identiques avant et après chaque commit). App.jsx : 31 lignes remplacées, 0 insérée (numstat 31/31 depuis 7db290422).
- Migrations : aucune. Interrupteurs : aucun neuf (F1 paie reste derrière lohn_grundlage_ausgleich AUS, non touché).

CORRIGÉES (commit · banc dans src/__tests__/lot-c-app-1111/) :
- P067-3 / P057-1, P067-2 · c82f0b0a4 + 8ea65d97c · p067-postfach-zahl-und-fokus (6)
- P002-4 (bouton « digital erfasst ✓ » derrière lnMaDigitalErlaubt), saveIst (istRueckfrage, TRANCHÉ P062) · c82f0b0a4 · p002-4-digital-nur-mit-tuer-und-ist-rueckfrage (8)
- 075-2, P035-1, P094-02 · 6fd4ad381 · p075-2-p035-1-p094-02 (8)
- 056-1 / P098-3, 056-3, 056-4 / P098-2 (part App), 056-5 · 6fd4ad381 · p056-lohnabrechnungen (14)
- P059-3, P059-4, P099-04 (part affichage) · 8ea65d97c · p059-p099-04-eingaben (9)
- P055-F3, P055-F6, P035-3 / P025-F1 · 0d6154d05 · p055-f3-f6-p035-3-hinweise (6)
Déjà couvertes (vérifié) : P057-2 par 9ac12b3fd2 (Lage = min(décidable, ouvert) ; la pastille du menu reste F25) ; P025-F6 par d53555c3dc.
NON couverte par 9ac12b3fd2 : P055-F1 (Vorschuss / sonstige non compté) et P025-F4 (Tausch) — préalable antraege/logic.js.

Bancs (codes nus) :
- npx vitest run src/__tests__/lot-c-app-1111 → 0 (74 fichiers, 252 tests)
- chaque banc neuf avec LOTC_APP=<App.jsx d'avant> → 1
- npx eslint src/legacy/App.jsx src/__tests__/lot-c-app-1111 → 0 (0 erreur)
- node scripts/db-manifest.mjs vergleich → 0
- passe complète : EN COURS, pas de code. Rouges vus, aucun dans mes fichiers :
  · v10.be-recettes-310 (1) et lauf4/sceaux-morts-aucun-de-plus ② : ROUGES sur la candidate du train 30 @2a8b95bc09 seule, verts sur Lot C seul → à A.chef-train
  · lauf4/kontrollen ① : ROUGE sur origin/a/lot-c-sid-1111 @13ea8ecf1a seul, vert sur le train (fichier de jour drehbuch 2026-11-29 ≠ générateur) ; lauf4/liens ⑦⑧⑨ : rouges dans ma passe, verts sur le train, vérification sur Lot C seul en cours → base Lot C (M1.lot-c), fichiers générés que je ne touche pas (§7)
- build : pas encore joué

En attente d'un autre propriétaire (FAUTE envoyées par le bus) : lib/files.js:16, lib/funktionen.js:136/164, lib/woche.js:929/969 → A.chef-lib ; ln/dossier.js:304 → M1.r26 ; antraege/logic.js (antraegeZuEntscheiden) → M1.c-antraege ; abwesenheit/repository.js:161 (P025-F7) → M1.chef-modules.

POINT D'ARRÊT : jeton App.jsx tenu. Suite : mineurs 075-3 (vérifier), 075-4 / F-080-7, F-080-6, P049-F2, P030-1, P036-F1, P053-5, P032-3, P028-1 (vérifier), P028-3, P025-F2 ; puis passe complète + build. Détail : RAPPORT-a-u-app1-1111.md.

