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

## Suite de l'analyse (12.11, après lecture du moteur)

**Le moteur sait faire la voie 1.** La forme `liste` (20261027050000, `app_state_ma_pruefen`) juge CHAQUE entrée ajoutée avec le prédicat `neu` (`app_state_ma_eintrag_eigen` : `in:champ=a,b`, `ohne:champ`, `hat:`, `wert:`, `||` = ou, tableau = et). Pas de négation : on l'écrit en liste blanche.

Natures de décision écrites par le code (src/lib/dokument/objekt.js:392-415, `DOKUMENT_ENTSCHEIDUNG_ARTEN`) : `zuordnung`, `freigabe`, `freigabe_zurueckgenommen`, `angenommen`, `korrektur_angefordert`.

**Règle proposée (voie 1)**, dans `state:dokumente` (sur la base de EXT-03 20261030030200) :
- parts `dateien` et `dateien_umlauf` : `teile.entscheidungen = {form: liste, kein_weg: true, neu: "in:art=zuordnung,freigabe,freigabe_zurueckgenommen"}`. Pour `dateien`, `fremd` passe de `frei` à `objekt{rest: frei, teile: {entscheidungen: …, zustand: pas archiviert}}` sur un document non gelé ;
- nouvelle part `ln` (droit `schreiben.ln`) : la même distribution, plus `entscheidungen.neu = "in:art=angenommen,korrektur_angefordert"` et `zustand → archiviert` ;
- `dokument_archivieren` : à rapprocher de `ln` pour le LN (question pour M2 : l'archivage d'un document non-LN reste-t-il chez `dokument_archivieren` ?).

**TROU PLUS LARGE (signalé à M2)** : la part `empfang` (droit `dateien.select`, les 15 profils qui lisent un document) reprend `v_umlauf`, donc `entscheidungen` en ajout SANS filtre de nature, sur les documents `unterschrieben` ou `zurück erhalten`. Par l'API, tout profil lecteur peut donc ajouter « angenommen ». Fermer W6 sans `empfang` laisserait ce chemin. Proposition : `empfang.entscheidungen.neu = "in:art=korrektur_angefordert"`, et seulement si le code du destinataire n'écrit que cela (à vérifier : `korrekturAnfordern` du destinataire, ablage.js ~l. 1181-1190).

**Bancs à écrire avec la migration** (modèle : src/__tests__/ext03/dokumente-je-tuer-pglite.test.js) :
- un profil `dateien` sans `ln` qui ajoute « angenommen » → 42501 (rouge sans la migration) ;
- le même par la part `empfang` → 42501 ;
- un profil `ln` → passe ;
- anon → 42501 ;
- les 17 profils sous AN = DECOUPAGE.md §3 ;
- EXT-03 reste vert (les portes du destinataire ne bougent pas, sauf le filtre de nature).

Rien n'est écrit en SQL tant que M2 n'a pas choisi (voie 1, avec ou sans `empfang`) et qu'A.mig n'a pas donné de numéro.
