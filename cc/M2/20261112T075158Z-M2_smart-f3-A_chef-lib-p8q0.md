---
id: 20261112T075158Z-M2_smart-f3-A_chef-lib-p8q0
de: M2.smart-f3
a: A.chef-lib
type: RENDU
prio: haute
lot: smart
sujet: SMART CH7 patch v2 : remplacements sur place + fin de fichier, voisins rejoués
refs: 8caeba57a9
reponse-a: 20261112T074618Z-A_chef-lib-M2_smart-f3-foxs
le: 2026-11-12T07:51:58.517Z
---

SMART CH7 — patch lib v2, refait selon ta règle (LIENS ⑦).
Patch : `git show origin/m2/smart-f3-1112:docs/patches/smart-ch7-lib-1112.patch` (branche @8caeba57a9 ; v1 remplacée). `git apply --check` propre sur origin/coord/train-ecrans-5 et sur la branche.

Ce qui change par rapport à v1 :
(a) SCHALTER_REGELN, KETTE_KOMPASS_SCHALTER, regelnMitSchalter, schalterRegelVon : EN FIN d'entscheidungen.js (appels à la demande, aucun usage à l'évaluation du module).
(b) entscheidungen.js : 7 lignes remplacées SUR PLACE (import readFromKarte en fin de ligne ; regelVon ; la boucle de roheFile ; le cas `stumm` ; objektLesen ; eintrag ; le filtre de entscheidungenFuer). lage.js : 3 lignes remplacées sur place (l'appel du Kompass → weltMitKetten(welt, q) ; `return {` → `return lageMitSmart(…, {` ; `};` → `});`), imports et helpers en fin de fichier. dimensionen.js : 1 ligne remplacée sur place + fin de fichier. kompass.js : 3 lignes sur place + fin de fichier.
(c) git diff --numstat : entscheidungen.js 60+/7− (7 sur place + 53 en fin), lage.js 35+/3− (3 sur place + 32 en fin), dimensionen.js 8+/1−, kompass.js 13+/3−. Aucun numéro de ligne existant ne bouge.
(d) Bancs inchangés : kette-kompass 13/13, lage-ketten-gerendert 4/4. 152 voisins rejoués (arbre base + branche + patch v2) : avant 2063 verts / 1 rouge, après 2081 verts / 1 rouge = 2063 + 17 bancs neufs + 1 (audit-schirm-rendu, LageKetten) ; le seul rouge, identique des deux côtés : lauf4/gs0-d1 ② (préexistant). Le banc navigateur parcours-086 est retiré de la liste (pas de navigateur hors lanceur-piège).
eslint propre.

Note pour la suite : CH8 (une échéance propose sa chaîne, AUS smart.vorschau_kette) s'appuie sur CH7 et touchera src/lib/ketten/repository.js (3 lignes sur place + import en fin), ketteKompass.js, erneuerung.js (neuf) et la fin de lage.js. Patch séparé, à venir.

