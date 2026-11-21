# RENDU — dok-wiederhergestellt-glocke — 2026-11-21T01:49:45Z
EMPILÉ sur dok-pruefung-glocke @06feb43f83 (qui CONTIENT n°29 @26cd800231) — même fichier verwaltung/repository.js.
CLÉ NEUVE, AUS : verwaltung:wiederhergestellt_glocke_1121 ("an"). Peut passer dans le train (aucun droit neuf, aucune écriture Lohn/Zeitbefund).
Branche m8/nuit-dok-wiederhergestellt-glocke-1121 · tête a4b02be053 · tree 3d5bd3bec8 · base 3858760959 via 06feb43f83.
Fichiers de CE lot (06feb43f83 → tête) : src/modules/verwaltung/repository.js 2+/2− (4121 lignes) ; src/modules/verwaltung/wiederhergestelltGlocke.js +39 (neuf) ; docs/schalter/verwaltung-wiederhergestellt-glocke-1121.md +26 ; banc +82.
Geste VIVANT : VerwaltungBereich.jsx:1442 (Papierkorb, « wiederherstellen » avec motif) → dokumentWiederherstellen (repository.js:1047).
Défaut : la Verwaltung retire une pièce du dossier → cloche chez le Mitarbeiter « Dokument aus deiner Personalakte entfernt · <Typ> · durch <qui> · <motif> » (dokument-geloescht:<dokId>, wichtig). Elle la RESTAURE : seule dispo:verwaltung est prévenue, rien ne retire la cloche du Mitarbeiter — il croit sa pièce partie alors qu'elle est au dossier.
ROUGE avant (sur 06feb43f83) : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal/dok-wiederhergestellt-glocke.test.js --maxWorkers=2 → EXIT=1, 2 échecs / 3 : « expected "Mock" to be called 1 times, but got 0 times » + cas HORS LIGNE.
VERT après : EXIT=0, 3/3 (restaurer = retrait de CETTE cloche seule ; HORS LIGNE porte muette puis porte qui lève = la restauration rend la main, pièce revenue ; TÉMOIN clé absente / "aus" / "ein" = porte jamais appelée). Retrait en tâche de fond (void).
Banc à la PORTE (espions), même raison que dok-pruefung : la cloche d'une pièce ne vit que dans la table.
Rejoué sur la tête : nuit-1121-personal + lauf4/kontrollen.test.js + gate-sweep.test.js → 5 fichiers, 63 tests, EXIT=0 ; voisins (src/__tests__/verwaltung, modules/verwaltung/__tests__, corr-verwaltung-1111, gate-sweep.kommentar, gate-sweep.schreibhuelle, torwache-zitat, droits-fuites) → 179 fichiers, 1915 tests, EXIT=0 ; eslint 0.
git merge-tree --write-tree depuis la tête :
 - merge-tree a4b02be053 × 06feb43f83 EXIT=0
 - merge-tree a4b02be053 × 26cd800231 EXIT=0
 - merge-tree a4b02be053 × abcf6c72cf EXIT=1
 - merge-tree a4b02be053 × 9768f54608 EXIT=0
 - merge-tree a4b02be053 × 871521c8b1 EXIT=0
 (abcf6c72cf = vw17, conflit attendu sur la ligne d'import, non touché comme demandé.)
Ce que voit l'utilisateur : AUS — rien ne change. "an" — profil Mitarbeiter, cloche : la ligne « Dokument aus deiner Personalakte entfernt … » disparaît quand la Verwaltung restaure la pièce.
Non fait, dit : le Mitarbeiter ne reçoit pas de cloche « wiederhergestellt ». Hérités : aucun. Pas lancé : chaîne LAUF 4 entière et navigateur (aucun écran touché), suite complète.
