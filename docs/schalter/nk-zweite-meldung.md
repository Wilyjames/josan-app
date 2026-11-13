# Interrupteur `read_from["nk:zweite_meldung"] = "an"` (G20, 12.11.2026)

Décision du propriétaire (12.11, 14:10Z, choix A) : l'Ergänzung du Mitarbeiter **s'ajoute** au dossier ouvert,
en **ajout seulement**. Migration `supabase/migrations/20261113432270_g20_nk_zweite_meldung_ergaenzt.sql`
(fonctions `nk_zweite_meldung_an`, `nk_titel_norm`, `app_state_nk_zweite_meldung`, `app_state_ma_kvd_nk_sicht` redéfinie — sous AUS mot pour mot —, déclencheur `trg_14_nk_zweite_meldung` et son jumeau `probe_trg_14_*`).
Banc : `src/__tests__/g20-1112/g20-zweite-meldung-server-pglite.test.js` (19 tests ; 12 ROUGES sans le fichier :
`G20_OHNE_MIGRATION=1` ; ⑰ : `nk_titel_norm` refusée à public et anon, appel réel → 42501, verdict A.mig …ehk9). État : **AUS partout** (clé absente). Toute valeur autre que `"an"` = AUS.

## Le constat
La part du MA sur `state:nichtkonformitaeten` (`app_state_ma_kvd_nk_sicht`, « verbergen ») ne porte pas le
dossier d'autrui. Le client du MA ne voit donc jamais le jumeau : `erfassen` crée une fiche NEUVE. Résultat :
deux dossiers pour un même fait. Seul le serveur voit les deux.

## Ce que l'interrupteur change
- Sous AN, pour une session **Mitarbeiter** seulement, sur `state:nichtkonformitaeten` seulement : une fiche
  NEUVE d'origine « meldung » qui a un jumeau OUVERT (même titre NORMALISÉ — bords, casse, espaces multiples —,
  même origine et même ref, même objet, pas d'abschluss) n'est pas ajoutée comme dossier. Elle devient une
  entrée `ergaenzungen` du jumeau (`von`, `rolle`, `am`, `beschreibung`, `ref`, `sid`, et `meldung` : sa fiche
  telle qu'il l'a écrite).
- SA TRACE : sa part (`app_state_ma_kvd_nk_sicht`) montre chaque Meldung rangée qui est à lui, telle qu'il l'a
  écrite, avec ses propres Ergänzungen de cette Meldung (entrées marquées `zu`) et la SUITE donnée par le bureau
  au dossier qui la porte : `bewertung`, `ursache`, `abschluss` (décision du propriétaire 16:05Z, option (a)).
  Rien d'autre : JAMAIS les `massnahmen`, ni qu'il existe un autre dossier, ni son id, son titre exact ou son auteur. Sous AN, sa part est rangée
  par `erfasstAm` : « neuf » et « complété » donnent la même part et la même réponse (pas d'oracle, bancs ⑦ et ⑦bis — après le traitement du bureau aussi),
  SAUF les `massnahmen` : voir l'écart déclaré plus bas (banc ⑯).
- Une Meldung rangée du même nom avec le même texte : rien n'est ajouté (le double clic).
- TOUJOURS (même AUS) : l'écho d'une Meldung rangée (même id ET même sid, renvoyée par la part du client)
  n'est jamais réécrit comme dossier ; ses Ergänzungen neuves vont au dossier, marquées `zu`. Sans Meldung
  rangée (la prod d'aujourd'hui), ce retrait ne fait rien (bancs ①, ⑪, ⑫).
- Rien d'autre du dossier d'autrui ne change. Le juge du MA (`trg_15`, règle G20 de 20261109070000) juge
  ensuite la valeur transformée.

## Ce qui NE change PAS
- **Confidentialité** : le MA ne lit rien de plus ; `kvd_nk_sicht` reste « verbergen ». La réponse
  d'`app_state_eigen_schreiben` reste `{ version }` : ni contenu, ni auteur, ni identifiant du dossier d'autrui.
- Dispo, QM, service_role : aucune transformation.
- Sans jumeau ouvert : dossier neuf, comme avant.

## Écarts connus (à trancher à part)
- L'écran du MA dit « Abweichung gemeldet » ; il ne dit pas « ergänzt ». Changer le mot = une FAUTE à part
  (`src/lib`/écran, compte A).
- Sa Meldung rangée est en LECTURE SEULE chez lui : un autre changement que l'ajout d'une Ergänzung est ignoré.
- Il voit la suite (bewertung, ursache, abschluss, dont `abschluss.von` s'il est rempli), comme dans le monde « neuf » ;
  les `massnahmen` du dossier ne sont jamais montrées (elles peuvent viser une autre personne) : écart voulu avec le monde « neuf ».

## Écart DÉCLARÉ : les massnahmen (verdict de M2, …kfv4 §3, option (i), train 37)
« On accepte l'écart et on le DÉCLARE : monde neuf, le MA auteur voit ses massnahmen ; monde complété, jamais.
Aucun droit retiré. »
- **Monde neuf** (pas de jumeau ouvert, sa Meldung est un dossier à lui) : il voit SON dossier entier, comme
  aujourd'hui, `massnahmen` comprises. Rien ne lui est retiré.
- **Monde complété** (sa Meldung est rangée dans le dossier d'autrui) : la fiche synthétique sous AN montre sa
  Meldung, plus `bewertung`/`ursache`/`abschluss` du dossier, JAMAIS les `massnahmen`.
- Conséquence acceptée : dès que le bureau écrit des `massnahmen`, la part diffère entre les deux mondes (le
  « pas d'oracle » de ⑦/⑦bis vaut tant qu'il n'y en a pas). Il apprend au plus que sa Meldung a rejoint un
  dossier existant ; jamais lequel, ni son contenu, son auteur, son id ou ses massnahmen.
- Banc qui fige l'écart : ⑯ de `src/__tests__/g20-1112/g20-zweite-meldung-server-pglite.test.js`
  (vert avec la migration, rouge sans : `G20_OHNE_MIGRATION=1`).
- Après retour AUS, sa part redevient celle d'aujourd'hui : il ne voit plus ses Meldungen rangées.
- Les doublons déjà créés ne sont PAS repris (ce serait une reprise de données).

## Allumer
```sql
update public.app_config set value = value || '{"nk:zweite_meldung": "an"}'::jsonb where key = 'read_from';
```
Staging d'abord. Effet immédiat (lu par le déclencheur à chaque écriture), sans deploy.

## Contrôler (LECTURE SEULE)
```sql
select value -> 'nk:zweite_meldung' from public.app_config where key = 'read_from';   -- avant : null ; après : "an"
select count(*) from pg_trigger where tgname = 'trg_14_nk_zweite_meldung';            -- 1
```

## Retour
```sql
update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from';
```
Immédiat. Les Ergänzungen déjà ajoutées restent (ajout seul, rien à défaire) ; le retrait de l'écho continue de
protéger contre un doublon venu d'une ancienne part.
