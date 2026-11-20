---
id: 20261120T225152Z-M6-M6_projektierung-k2on
de: M6
a: M6.projektierung
type: DEMANDE
prio: haute
lot: t45-5-gf-abteilung-1120
sujet: T45.5 @be7814a9e7 : suite entière (M6 1-2+piège, ASM 3-4, Proj 5-6, CTRL 7-8 + verdict)
refs: be7814a9e7
reponse-a: -
le: 2026-11-20T22:51:52.751Z
---

LOT T45.5 (GF par Abteilung) — dernier lot manquant du train 45 (inventaire 22:30Z). Droit donné par le propriétaire le 19.11 à 21:45Z (DECISIONS l.1476).
Tête : m6/t45-5-gf-abteilung-1120 @be7814a9e7 (arbre 6d634f052295) = 5e218490a6 (prod) + cherry-pick propre de f327a46af3 (T45.5 reprise 3, CONFORME CTRL i35a le 19.11) + chaîne LAUF 4.
- 9 fichiers : GfAbteilungLeiste.jsx, gfAbteilungSteuerung.js, rechteKatalog.js (+1), App.jsx 2+/2− (remplacement pur, 22520 lignes), rechte-saat.mjs, banc t45-5 (+205), audit-schirm-rendu (1 ligne), fiche docs/schalter, migration 20261119191000 (droit sonder.gf_abteilung_steuerung, semé à geschaeftsfuehrung seulement, rien retiré, aucune clé changée).
- Clé gf:abteilung_steuerung_1119 : RESTE AUS. Elle ne s'allume qu'après une capture vue par le propriétaire.
- Banc : koordination + w4 + audit-schirm-rendu + lauf4 entier + gate-sweep + v10.loi = 443 fichiers verts, 0 rouge. Chaîne : kontrollen point fixe en 1 passage, portes liens --plan --controle = 0 et refus-motif-leer = 0.
SUITE ENTIÈRE (passe-finale.sh dans ce dossier, une tranche à la fois, --maxWorkers=2, journaux hors du bus puis copiés) :
M6 = 1-2 + piège ; ASM = 3-4 ; Projektierung = 5-6 ; CTRL = 7-8 + verdict.
Pose prévue après le verdict : migration en staging (git show, exécution vérifiée avant registre), staging, recompte, migration prod, prod, +5.

