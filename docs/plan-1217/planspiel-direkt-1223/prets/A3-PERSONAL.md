PRÊT · lot 1 · `c4/app-a3-personal-1223` @ 0bd05a4f61e · base 630a1ddafe2 (h96e) · aucune migration · aucune clé

**Ce qui se voit :** un Nachweis ne compte plus double ; l'année d'un compte de congés se change sans fausser le report ni les jours pris ; le dossier et la liste disent le même report ; les pièces médicales échues se voient ; les listes d'absences sont lisibles. Tableau entier : `inventaire/A3-PERSONAL.md`.

**À relire en priorité (RECETTE) :** `verwaltung/repository.js` (`urlaubSpeichern`, `stornoFehlbestand`) et `src/lib/vorschauAblauf.js`.

**Tests, Berlin, sur 0bd05a4f61e :** 465 fichiers (verwaltung, abwesenheit, antraege, papierkorb, s2-vorschau, zwillingRegler), 4 664 verts, 3 rouges : le navigateur du banc est tombé faute de mémoire. Ces 2 fichiers rejoués seuls : 50 verts sur 50, comme sur la base. Test neuf `a3-verwaltung-1223` : 6 rouges sur la base, verts ici. eslint propre.
**Pas joué :** TZ=UTC, la suite entière, la vraie base, un vrai téléphone. Les tests Excel ne prouvent rien ici (autre version de la bibliothèque).

**Droits :** aucun élargi. Les mots secrets posés dans les motifs du banc n'apparaissent pas chez Unterkunft, avant comme après.
**Gardes :** nombres de lignes inchangés. Trois tests d'avant adaptés aux phrases neuves.
**Images :** `inventaire/a3/lot1-*.jpg`. **Retour :** revenir au commit d'avant, aucune donnée à défaire.

---

EN CONTRÔLE · lots 2 à 4 · `c4/app-a3-personal-1223` @ 0e2e1334ea1 · contient le lot 1 · **1 migration** · **1 clé neuve, AUS**

**À poser vite : `20261223520000_antraege_motiv_restfelder_1223.sql`** (retour : `supabase/rollback/…_inverse.sql`). En production, le motif d'une Änderung, celui d'un refus et le texte d'une Krankmeldung refusée partent vers des profils qui n'ont pas le droit de les lire. Elle ne fait que cacher : aucune donnée changée, aucun droit élargi. Pas jouée avec l'app d'aujourd'hui, seulement avec la nouvelle.
**Clé :** `abwesenheit:aenderung_glocke_1223`, AUS. Fiche dans `docs/schalter/`.

**Tests :** migration sur PGlite, 5 verts sur 5 : la fuite avant, plus rien après, aucun champ caché perdu à l'écriture, retour à l'octet. Sur le banc avec la migration : le motif n'est dans aucune réponse réseau d'Einsatzleiter et QM. Tests neufs `a3-abwesenheit`, `a3-konten`, `a3-checkin-uhrzeit` : rouges sur la base, verts ici.
**En cours :** les 2 770 fichiers de tests qui touchent ce domaine, Berlin, sur ff4e0dbf2f0 (lots 2 et 3). Une partie est tombée faute de mémoire, elle rejoue. Cette fiche passera à PRÊT quand ce sera lu.
**Pas joué :** TZ=UTC, la vraie base, un vrai téléphone, la vitesse.
**Images :** `inventaire/a3/lot2-*.jpg`.
