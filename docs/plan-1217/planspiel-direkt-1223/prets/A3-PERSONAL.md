PRÊT · lot 1 · `c4/app-a3-personal-1223` @ 0bd05a4f61e · base 630a1ddafe2 (h96e) · aucune migration · aucune clé

**Ce qui se voit :** un Nachweis ne compte plus double ; l'année d'un compte de congés se change sans fausser le report ni les jours pris ; le dossier et la liste disent le même report ; les pièces médicales échues se voient ; les listes d'absences sont lisibles. Tableau entier : `inventaire/A3-PERSONAL.md`.

**À relire en priorité (RECETTE) :** `verwaltung/repository.js` (`urlaubSpeichern`, `stornoFehlbestand`) et `src/lib/vorschauAblauf.js`.

**Tests, Berlin, sur 0bd05a4f61e :** 465 fichiers (verwaltung, abwesenheit, antraege, papierkorb, s2-vorschau, zwillingRegler), 4 664 verts, 3 rouges : le navigateur du banc est tombé faute de mémoire. Ces 2 fichiers rejoués seuls : 50 verts sur 50, comme sur la base. Test neuf `a3-verwaltung-1223` : 6 rouges sur la base, verts ici. eslint propre.
**Pas joué :** TZ=UTC, la suite entière, la vraie base, un vrai téléphone. Les tests Excel ne prouvent rien ici (autre version de la bibliothèque).

**Droits :** aucun élargi. Les mots secrets posés dans les motifs du banc n'apparaissent pas chez Unterkunft, avant comme après.
**Gardes :** nombres de lignes inchangés. Trois tests d'avant adaptés aux phrases neuves.
**Images :** `inventaire/a3/lot1-*.jpg`. **Retour :** revenir au commit d'avant, aucune donnée à défaire.

---

EN CONTRÔLE · lots 2 à 4 · `c4/app-a3-personal-1223` @ d2dd7ff698c · contient le lot 1 · **2 migrations** · **1 clé neuve, AUS**

**Le motif des absences part seul et avant :** voir `A3-URLAUBSGRUND.md` (`c4/fix-urlaubsgrund-1223`). Cette branche le contient déjà, réuni sans conflit restant.
**Clé :** `abwesenheit:aenderung_glocke_1223`, AUS. Fiche dans `docs/schalter/`.

**Tests :** migration sur PGlite, 5 verts sur 5 : la fuite avant, plus rien après, aucun champ caché perdu à l'écriture, retour à l'octet. Sur le banc avec la migration : le motif n'est dans aucune réponse réseau d'Einsatzleiter. Tests neufs `a3-abwesenheit`, `a3-konten`, `a3-checkin-uhrzeit` : rouges sur la base, verts ici.
**Berlin, sur ff4e0dbf2f0 (lots 2 et 3) :** deux parties sur trois lues ; la troisième est tombée faute de mémoire. La série entière rejoue sur d2dd7ff698c. Cette fiche passera à PRÊT quand elle sera lue.
**Pas joué :** TZ=UTC, la vraie base, un vrai téléphone, la vitesse.
**Images :** `inventaire/a3/lot2-*.jpg`.
