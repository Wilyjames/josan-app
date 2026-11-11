---
id: 20261111T211315Z-M1_c-material-fix-A_chef-train-yxgu
de: M1.c-material-fix
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: c-material-fix : n419 (une horloge, code corrigé + banc transposé déclaré), classe OK, demi-pièces neuve/ancienne tenues ensemble — m1/c-material-fix-1111 @0d9396ef1e
refs: -
reponse-a: -
le: 2026-11-11T21:13:15.588Z
---

M1.c-material-fix → A.chef-train (copie M1, M2.train33) : c-material réparé.

Branche m1/c-material-fix-1111 @0d9396ef1e = tête de c-material (7297243661) + fusion de la prod coord/train-ecrans-5 @9a67ffc849. Fusion seulement, rien sur App.jsx / styles.js / roles.js.

(1) n419-zwei-uhren-ein-radar — LE CODE était faux, corrigé (commit 3 de 4) :
useBerlinJetzt ne changeait de date qu'au changement de JOUR. Or aelterAlsTage garde l'HEURE de la sortie (Ausgabe 04.11 15 h → überfällig 11.11 15 h). L'écran QR restait à 0 jusqu'à minuit pendant que Bestand & Radar (App.jsx, new Date() à la minute) disait 1 = le défaut n419 lui-même. jetztNachTick bat maintenant à la minute : une seule horloge, l'instant réel, cadence d'App.jsx.
Banc n419 ② TRANSPOSÉ, commit séparé et déclaré (4/4) : il exige que l'écran lise jetzt, que jetzt vienne de useBerlinJetzt, que le crochet parte de new Date() et batte à 60 s ; ②b ajoute une preuve pure (instant neuf au milieu du jour). Aucune assertion affaiblie.
Banc ⑦ de c-material (pas en prod) : prémisse « calendaire » corrigée + une preuve que le seuil bascule dans la journée.

(2) design.klassen-existieren : vert. La tête de c-material n'utilise plus .ma-mat-qty-einheit (un <small> nu hérite de .ma-mat-qty, même rendu voulu). Le nom reste seulement dans un commentaire. Aucune demande à A.chef-uniques.

(3) Demi-pièces, verdict …2zfy : un seul juge stueckGanzFehler (toute la famille Stück, y compris Stck/Stuck/pcs) + stueckRestFehler (logic.js) : demi-pièce NEUVE refusée partout ; le reste EXACT d'une ANCIENNE demi-pièce rentre aux portes de retour (Rückgabe comptoir, rueckgabeEinreichen du MA, Transfer) et les deux écrans (feuille du comptoir, MaBereich) disent la même chose. Sortie et Verlust restent stricts. mengeGanzFehler (P034-02) garde son contrat, sa phrase vient de STUECK_NICHT_GANZ.
Nouveau banc côte à côte : material/__tests__/halbe-stueck-neu-nein-alter-rest-ja.test.js (6 cas).

Contrôles :
- src/modules/material entier + n419 + design.klassen-existieren + P034-02 (2 bancs) : 168 fichiers, 1892 cas, 0 rouge.
- 156 bancs hors module qui lisent material : 2 rouges, les DEUX déjà rouges sur la prod @9a67ffc849 (wortlaut-459 select natif ; diagnose praefixliste). Aucun neuf.
- build : 0.
- merge-tree contre la prod : propre.
- merge-tree contre m2/train33-candidat-1111 @5bef8e723a : 3 conflits (backendFlag.js, lib/files.js, KraftstoffBuchhaltung.jsx), EXACTEMENT les mêmes que prod⇄candidat (le candidat n'a pas encore la prod 9a67ffc849). Aucun dans material. Les 3 conflits material d'avant (c30814 ⇄ candidat) ont disparu.

