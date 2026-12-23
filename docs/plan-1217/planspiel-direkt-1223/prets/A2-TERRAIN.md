PRÊT · lots 1 à 17 · `c4/app-a2-terrain-1223` @ 5143e71116b · base `c4/app-entiere-tete-1223` @ 667948fcc1e (fusionnée) · aucune migration · 4 clés neuves, ÉTEINTES : `arbeitsunfall:baustelle_heute_1223`, `lage:baustelle_oeffnet_karte_1223`, `durchfuehrung:masse_ohne_abwesende_1223`, `durchfuehrung:abschluss_eine_frage_1223`

**Ce qui se voit :** la Durchführung ne dit plus « genau wie geplant » pour ce que personne n'a constaté ; un jour à venir dit « kommt noch » au lieu de compter comme oublié ; une lecture tombée ne montre plus des zéros à confirmer ; les Ziele des Tages disent quel chantier ; la feuille « Arbeitsunfall melden » se lit et se touche au téléphone. Lots 6 à 12 : le Sakra retrouve et enregistre le Bautagebuch ; « Dossier schließen » dit ce qui manque ; l'Audit dit la période comptée et écrit les jours en allemand ; « Abrechnen » se libère pendant la frappe ; la Checkliste montre un Zeitraum au lieu de 26 ; la Zeiterfassung du Teamleiter parle comme le chantier ; un onglet du LN-Management s'ouvre seul. Détail : `inventaire/A2-TERRAIN.md`.

**À relire en priorité (RECETTE) :** `DurchfuehrungBoard.jsx` (ce qui est caché quand la lecture tombe) et `PraesenzKontrolle.jsx` (gestes retirés avant le jour de la Schicht). Aucun calcul de paie, aucun droit et aucune écriture au serveur ne changent.

**Tests :**
- UTC, lots 1 à 3 : 376 fichiers du domaine (durchfuehrung, audit, zeitbefund, zeitMeldung, zwillingRegler, arbeitsunfall et leurs voisins), 3 932 verts, 3 rouges. Les trois ont dépassé le délai de 20 s sous charge ; rejoués seuls, à Berlin : verts.
- Berlin, lot 2 : 307 fichiers, 3 864 verts, 4 rouges : 1 texte cité (corrigé), 2 délais, 1 mesure de vitesse (80 ms pour 50 sous charge) ; rejoués seuls, verts.
- Berlin, lot 3 : 60 fichiers, 624 verts. Lot 4 : 85 fichiers, 4 rouges : 2 gardes de `ZentraleBand.jsx` (retouche retirée), 2 délais ; rejoués, verts.
- Lot 5 : zeitbefund et tous les bancs qui citent ZeitFeld, Zeiterfassung ou MaPlan, à Berlin : 211 fichiers, 2 279 verts, 2 rouges (1 texte cité, code replacé ; 1 délai de 20 s) ; rejoués, verts. zeitbefund aussi en UTC : vert.
- Quatre bancs neufs, 19 cas ; sur la base, 16 échouent ; les 3 autres vérifient ce qui ne doit pas changer.
- Lots 6 et 7, à Berlin : 67 et 89 fichiers, 1 184 et 1 011 verts, 2 rouges (1 banc complété, 1 déjà rouge dans la tête).
- Lots 8 à 10, à Berlin : 6 913 verts puis 6 786 verts ; 7 rouges au total. 1 à moi, corrigé (`team-antraege-blatt`) ; 5 délais ou mesures de vitesse sous charge, rejoués verts sauf `wochen-vorrat` ; 1 déjà rouge dans la tête.
- Lots 11 et 12, à Berlin : 2 569 puis 1 229 verts.
- Lots 13 à 15, à Berlin : 735, 876 et 3 783 verts. Les miens : 1 appel figé (`lage-real`), 1 numéro de ligne (`hint-rot-latent`), 1 portail du lot 6 non justifié (`n301`) ; corrigés. Pas de moi, verts sur 3ad4ba9ac80 (la base d'avant) et rouges ici : `n301` (reste `StoppEmpfang.jsx`), `praefixliste` (`StoppEmpfang.jsx`, `leihe.js`). Trois rouges de vitesse ou de délai sous charge (`zwilling-lernen-komplett`, `zwilling-funktion-regler`, `wochen-vorrat` ⑤), et `app-kopplung`, `erfassungs-stand` rouges dans la grande série, verts seuls.
- Lots 16 et 17, à Berlin : 775 et 264 verts ; 1 rouge connu (`g2-app-quelle`). Dans la fiche `qmLage.js`, seul le nombre de cas est ajouté, aucun droit.
- **Rouges qui restent, identiques sur la tête 667948fcc1e sans mes lots :** `ma-optionen-1219`, `audit-g2/g2-app-quelle`, `n2-ecrans-1213/keine-nativen-felder`, `kein-falsches-gruen-1219`, `wochen-vorrat` ⑤ (délai de 20 s, même seul). `flex-zeilen.sweep` tombe quand il tourne en même temps que `tb-ersatz-bericht-tag` (fichier temporaire de l'autre).
- En UTC, pour les lots 6 à 12 : mes bancs neufs, ceux de l'Übergabe et `p2.phasec-rendu`, verts ; le reste seulement à Berlin. `p5-lage-1223-browser` et `zwilling-lernen-komplett-1204` rejoués : verts.

**Bancs adaptés :** `ba03-g2-kasten-zu-vor-dem-klick` (accepte la condition ajoutée), `modul-verhalten-f5b-qm-1213` (nombre de lignes de la QM-Übersicht plus fixé).
App.jsx, une ligne : nommée dans `A2_APP` (`c2-parcours-1222/_komplemente.js`), lue aussi par `dossier-warum-1219`. Deux bancs de l'Übergabe suivent la nouvelle phrase.
**Pas joué :** la suite entière, la vraie base, un vrai téléphone, l'envoi d'une vraie pièce jointe.

**Captures :** `compte4/captures/a2/`. **Retour :** revenir au commit d'avant.
