# Interrupteur `read_from["nk:zweite_meldung"] = "an"` (G20, 12.11.2026)

Décision du propriétaire (12.11, 14:10Z, choix A) : l'Ergänzung du Mitarbeiter **s'ajoute** au dossier ouvert,
en **ajout seulement**. Migration `supabase/migrations/20261112418630_g20_nk_zweite_meldung_ergaenzt.sql`
(fonctions `nk_zweite_meldung_an`, `app_state_nk_zweite_meldung`, déclencheur `trg_14_nk_zweite_meldung`).
Banc : `src/__tests__/g20-1112/g20-zweite-meldung-server-pglite.test.js` (7 tests ; ROUGE sans le fichier :
`G20_OHNE_MIGRATION=1`). État : **AUS partout** (clé absente). Toute valeur autre que `"an"` = AUS.

## Le constat
La part du MA sur `state:nichtkonformitaeten` (`app_state_ma_kvd_nk_sicht`, « verbergen ») ne porte pas le
dossier d'autrui. Le client du MA ne voit donc jamais le jumeau : `erfassen` crée une fiche NEUVE. Résultat :
deux dossiers pour un même fait. Seul le serveur voit les deux.

## Ce que l'interrupteur change
- Sous AN, pour une session **Mitarbeiter** seulement, sur `state:nichtkonformitaeten` seulement : une fiche
  NEUVE d'origine « meldung » qui a un jumeau OUVERT (même titre, même origine et même ref, même objet, pas
  d'abschluss) n'est pas ajoutée comme dossier. Elle devient une entrée `ergaenzungen` du jumeau
  (`von`, `rolle`, `am`, `beschreibung`, `ref`, et `sid` si présent).
- Même nom avec même texte, déjà présent : rien n'est ajouté (le double clic).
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
- Sous AN, le MA ne retrouve plus sa Meldung dans sa propre liste : elle vit dans le dossier d'autrui, caché.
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
Immédiat. Les Ergänzungen déjà ajoutées restent (ajout seul, rien à défaire).
