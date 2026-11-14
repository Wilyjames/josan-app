# E4 (P50) — paie contre documents, par personne : LECTURE SEULE

Train 42 = le rapport. Les gestes de réalignement sont au train 43, **par l'app**, jamais par SQL.
Lancé par **M4 seul**. Personne d'autre ne lit la prod ni le staging. Ce dossier ne contient ni
adresse, ni compte, ni jeton : l'outil de lecture de M4 apporte sa propre connexion.

1. `node scripts/paie/e4/e4-rapport.mjs bloecke <dossier hors dépôt>` — écrit les 32 requêtes, une par fichier.
2. M4 joue chaque requête dans une transaction `READ ONLY` et range ses lignes dans `<id>.json`
   (même nom que la requête, sans le numéro : `Q00.json`, `E4-01-COMPTE.json`, `E4-01-DETAIL.json`, … `TABLEAU.json`).
3. `node scripts/paie/e4/e4-rapport.mjs rapport <dossier des .json> <dossier hors dépôt>` — écrit :
   - `E4-LISIBLE.md` : totaux, une ligne par clé (maId ou clé anonyme) avec ses codes, puis les
     **paramètres qui diffèrent** et l'écran de réalignement. Aucun nom, aucun montant : peut aller sur le bus.
   - `E4-PRIVE.md` : détail et tableau par personne (noms, taux), à poser à côté des Lohnnachweise. Reste chez M4.

Les deux gestes refusent un dossier situé dans un dépôt git. Ordre du plan (PLAN-1-PAIE §4.7) : le rapport
APRÈS les allumages 1–4. Banc : `src/__tests__/t42-p50/e4-rapport.test.js` (PGlite, monde inventé).
