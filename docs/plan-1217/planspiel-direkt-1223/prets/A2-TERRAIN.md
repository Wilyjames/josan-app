PRÊT · lots 1 à 5 · `c4/app-a2-terrain-1223` @ 0280e936ee9 · base 3ad4ba9ac80 (h96d) · aucune migration · aucune clé

**Ce qui se voit :** la Durchführung ne dit plus « genau wie geplant » pour ce que personne n'a constaté ; un jour à venir dit « kommt noch » au lieu de compter comme oublié ; une lecture tombée ne montre plus des zéros à confirmer ; les Ziele des Tages disent quel chantier ; la feuille « Arbeitsunfall melden » se lit et se touche au téléphone. Détail : `inventaire/A2-TERRAIN.md`.

**À relire en priorité (RECETTE) :** `DurchfuehrungBoard.jsx` (ce qui est caché quand la lecture tombe) et `PraesenzKontrolle.jsx` (gestes retirés avant le jour de la Schicht). Aucun calcul de paie, aucun droit et aucune écriture au serveur ne changent.

**Tests :**
- UTC, lots 1 à 3 : 376 fichiers du domaine (durchfuehrung, audit, zeitbefund, zeitMeldung, zwillingRegler, arbeitsunfall et leurs voisins), 3 932 verts, 3 rouges. Les trois ont dépassé le délai de 20 s sous charge ; rejoués seuls, à Berlin : verts.
- Berlin, lot 2 : 307 fichiers, 3 864 verts, 4 rouges : 1 texte cité (corrigé), 2 délais, 1 mesure de vitesse (80 ms pour 50 sous charge) ; rejoués seuls, verts.
- Berlin, lot 3 : 60 fichiers, 624 verts. Lot 4 : 85 fichiers, 4 rouges : 2 gardes de `ZentraleBand.jsx` (retouche retirée), 2 délais ; rejoués, verts.
- Lot 5 : zeitbefund et tous les bancs qui citent ZeitFeld, Zeiterfassung ou MaPlan, à Berlin : 211 fichiers, 2 279 verts, 2 rouges (1 texte cité, code replacé ; 1 délai de 20 s) ; rejoués, verts. zeitbefund aussi en UTC : vert.
- Quatre bancs neufs, 19 cas ; sur la base, 16 échouent ; les 3 autres vérifient ce qui ne doit pas changer.
**Bancs adaptés :** `ba03-g2-kasten-zu-vor-dem-klick` (accepte la condition ajoutée), `modul-verhalten-f5b-qm-1213` (nombre de lignes de la QM-Übersicht plus fixé).
**Pas joué :** la suite entière, la vraie base, un vrai téléphone, la réunion avec h96e.

**Captures :** `compte4/captures/a2/`. **Retour :** revenir au commit d'avant.
