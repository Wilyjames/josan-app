# W6 — la porte serveur « décision = droit ln » (analyse, 12.11 · M3.ln-ordre)

Décision de M2 (VERDICT …s4jb, 20:23Z) : `ln:ordre_entscheid_ln` reste AUS tant que la porte SERVEUR ne juge pas le droit `ln`. À faire : une migration de porte (numéro par A.mig), `REVOKE EXECUTE … FROM public, anon`, un banc anon → 42501, un banc des 17 profils sous AN = la liste de DECOUPAGE.md §3. L'allumage retire un geste à 6 profils (teamleiter, einsatzleiter, kraftstoff, fuhrpark, verwaltung, lohn) → fiche, preuve des profils, staging, question au propriétaire.

## Ce que le code dit aujourd'hui
- Annehmen / Korrektur / Archivieren du LN-Postfach passent par `dokumentAblage` (src/lib/dokument/ablage.js : `akzeptieren` l. 1601, `torWache("dateien")` l. 164 ; `archivieren` → `dokument_archivieren`, l. 170). L'écriture est un `sSet("state:dokumente", …)` : **aucune RPC dédiée à la décision**.
- Au serveur, `state:dokumente` est gardé par les Teilrechte EXT-03 (supabase/migrations/20261030030200_ext03_dokumente_teilrecht_je_tuer.sql) :
  - `dateien` : poser ; changer ou retirer un document NON gelé (`fremd: frei`) ;
  - `dateien_umlauf` (schreiben.dateien) : sur TOUT document, `entscheidungen` en AJOUT (`anhaengen`), + distribution ;
  - `dokument_archivieren` : l'état `archiviert` ;
  - `empfang` (dateien.select) : les portes du destinataire, dont **`korrekturAnfordern` du destinataire** (≠ la « Korrektur anfordern » du manager).
- Le miroir en tables (`kvs:dokumente`, `dokument_setzen` r33/r34, trg_95) suit la même porte (r34 : « spiegel nach wache »).

## Le problème
Un profil `dateien` sans `ln` peut aujourd'hui, par la part `dateien` (document non gelé) ou `dateien_umlauf` (ajout dans `entscheidungen`), écrire une décision « angenommen ». Pour que le serveur réserve la décision au droit `ln`, il faut **distinguer, dans ce qui est ajouté à `entscheidungen`, la NATURE de la décision** (`art` : angenommen, korrektur…), et l'état `archiviert`.

## Deux voies (à trancher par M2, avant de demander le numéro)
1. **Règle Teilrecht** : retirer des parts `dateien` / `dateien_umlauf` le droit d'ajouter une entrée `entscheidungen` dont `art` ∈ {angenommen, korrektur, annahme_zurueck} et le passage à `archiviert` ; ajouter une part `ln` (droit `schreiben.ln`) qui les permet. **Condition** : la langue des règles (`app_state_ma_pruefen`) doit savoir filtrer un ajout par la valeur d'un champ. À VÉRIFIER dans le moteur avant d'écrire ; sinon, extension du moteur (plus lourde, touche toutes les clés gardées).
2. **RPC de décision** : `ln_dokument_entscheiden(id, art, version, beweise, grund)` SECURITY DEFINER, qui juge `schreiben.ln`, écrit la décision, et `REVOKE EXECUTE … FROM public, anon` ; les parts `dateien*` perdent l'ajout de ces `art`. **Condition** : `ablage.js#akzeptieren` (src/lib — interdit à ce lot) appellerait la RPC → il faut un lot `src/lib` ou une fenêtre M2.

Dans les deux cas : banc pglite rouge sans la migration (un profil `dateien` sans `ln` écrit « angenommen » → doit rendre 42501), banc anon → 42501, banc des 17 profils, et le banc EXT-03 existant (`src/__tests__/ext03/dokumente-je-tuer-pglite.test.js`) gardé vert (les portes du destinataire ne bougent pas).

## Prochaine étape proposée
Lire le moteur `app_state_ma_pruefen` (filtrer un ajout par champ ?) → choisir la voie 1 si oui → demander le numéro à A.mig → migration + bancs → RENDU. Si non → voie 2, qui demande un porteur `src/lib` (M2 décide).
