# Clé `glocke:push_noetig_1208` — le téléphone de la GF, du Teamleiter et de l'Administrator ne sonne que pour le nécessaire (08.12.2026)

**Où :** `public.app_config`, ligne `key = 'read_from'`, entrée `"glocke:push_noetig_1208"`. Seule la valeur `"an"` allume ; absente, autre valeur ou carte illisible : AUS.
Lue par `public.glocke_push_noetig_an()` (value `text` ou `jsonb`, relue en jsonb), dans `public.push_faellige_beanspruchen(int)`.
Clé SERVEUR : migration `supabase/migrations/20261208030000_glocke_push_noetig.sql`. Aucune fonction de bord touchée.

## Pourquoi
Ordre du propriétaire (08.12) : « GF, Teamleiter et admin ne doivent recevoir que ce qui est vraiment nécessaire ».
La clé de lecture `glocke:noetig_1208` (fiche `glocke-noetig-1208.md`) trie la cloche de ces trois profils. Sa limite dite : le serveur écrit toujours les mêmes lignes et le push du téléphone part pour toutes. Cette clé ferme ce trou côté push.

## Où part le push
`push-dispatch` (fonction de bord) ne pousse QUE ce que lui rend `push_faellige_beanspruchen` (SQL, appelé à chaque tour de l'horloge). La décision se prend donc dans la base : pas de déploiement de fonction de bord, pas d'accord d'Edge à demander.

## AUS / AN
| AUS | AN |
|---|---|
| `push_faellige_beanspruchen` = le corps de `20261107120200` plus un bloc qui ne s'exécute pas. Mêmes lignes prises, mêmes colonnes rendues, aucune écriture de plus (banc : la prise rend exactement le témoin). | Avant la prise, chaque ligne que la prise prendrait, adressée `dispo` ou `dispo:<profil>`, que la cloche cache à **tous** les profils du compte qui la voient, est close : `push_ergebnis = 'nicht_noetig'`, `push_gesendet_am = now()` (la même clôture que `veraltet` / `ohne_abo`). Pas de push. La ligne reste à la cloche, rien n'est effacé ni retiré. |

On n'arrête PAS d'écrire les lignes : la cloche (clé de lecture) fait le tri de la liste ; ici on ne coupe que le push des lignes que la cloche cache.

## La règle (une seule, en miroir)
- `glocke_noetig_kategorie(typ)` = `noetigKategorie` (motifs recopiés à la lettre ; le banc compare le texte).
- `glocke_ist_noetig(an, typ, prioritaet, deadline, drole)` = `istNoetig`, règles ②–⑤ de `glockeNoetig.js` :
  - `konto:<id>` : toujours ;
  - `dispo:<son profil>` : kritisch/wichtig, échéance, ou catégorie ≠ betrieb ;
  - `dispo` (tronc commun) : GF = entscheidung/eskalation/recht kritisch ; Teamleiter = aufgabe/eskalation/recht kritisch ; Administrator = technik ;
  - `dispo:<autre profil>` chez l'Administrator : non.
- `glocke_push_noetig(compte, …)` : la règle du COMPTE. Les profils du compte = `drole` (hors Mitarbeiter) + `droles`. Ceux qui VOIENT la ligne = comme `passtZuWho` (master voit tout `dispo:*`, les autres `dispo` et `dispo:<soi>`). La ligne part si un seul d'entre eux la garde ; un profil hors des trois la garde toujours. Personne ne la voit, compte sans profil Dispo, adresse `konto:`/`ma:`/autre : elle part (inchangé).

Pas repris (prudence : on pousse plus, jamais moins que la cloche ne montre) :
- ① de la cloche (« à partir du 08.12 ») : la prise ne prend que ce qui a moins de 6 heures, sans objet ;
- ⑥ (un sujet = une entrée) : la ligne la plus récente d'un sujet est celle que la cloche garde, c'est elle qui part ;
- le filtre d'affichage `wirdGeliefert` (zielErreichbar, tâches Dispo cachées à la Lohnbuchhaltung) : inchangé.
- `dispo:<profil inconnu>` chez un Administrator pur : la cloche ne le montre déjà pas (`istDispoZiel`) ; le push se ferme aussi.

## Paie
Aucune donnée de paie lue, aucun calcul touché (`lohn.js`, `lohn/logic.js` intacts). La règle ne lit que `notifications` (an, typ, prioritaet, deadline, empfaenger_id) et `profiles` (role, drole, droles).

## Comptage à blanc (avant d'allumer)
`docs/schalter/glocke-push-noetig-1208-zaehlen.sql` : `begin transaction read only … rollback`, comptes seulement, aucun nom. Rend, pour les 7 derniers jours, par profil : comptes, pushes partis aujourd'hui (`push_ergebnis = 'gesendet'`), pushes qui partiraient sous AN, différence. Tourne AVANT la pose (règle recopiée en ligne) ; le banc prouve qu'il dit la même chose que la fonction.

## Pose
1. Vérifier le corps en place : `select md5(prosrc) from pg_proc where oid = to_regprocedure('public.push_faellige_beanspruchen(integer)');` attendu `4573c724f592aa36fa0517a2c2a09ea0` (20261107120200). Autre valeur : la migration refuse (55000), ne rien forcer, demander à M3.
2. Poser `20261208030000_glocke_push_noetig.sql`. Corps d'après : md5 `97d9adb8b645f8f6553a4209fc3465b5`.

## SQL d'allumage
```sql
-- app_config.value est text (jsonb accepté aussi)
do $$ begin
  if (select data_type from information_schema.columns where table_schema='public' and table_name='app_config' and column_name='value') = 'jsonb' then
    execute $q$update public.app_config set value = value::jsonb || '{"glocke:push_noetig_1208":"an"}'::jsonb where key = 'read_from'$q$;
  else
    execute $q$update public.app_config set value = (value::jsonb || '{"glocke:push_noetig_1208":"an"}'::jsonb)::text where key = 'read_from'$q$;
  end if;
end $$;
```
Vérifier : `select public.glocke_push_noetig_an();` → `true`. Puis, après quelques tours : `select push_ergebnis, count(*) from public.notifications where created_at > now() - interval '1 hour' group by 1;` montre des `nicht_noetig`.

## SQL de retour
Immédiat : même bloc avec `(value::jsonb - 'glocke:push_noetig_1208')` à la place de `value::jsonb || '{…}'`. Le push repart au tour suivant pour toute ligne nouvelle (les lignes déjà closes `nicht_noetig` restent closes : elles sont à la cloche).
Complet (corps retiré) : `supabase/rollback/20261208030000_glocke_push_noetig_inverse.sql` (refuse 55000 tant que la clé est AN ; rend le corps de 120200 à l'octet, retire les quatre fonctions).

## Bancs
`src/__tests__/m3-glocke-push-1208/glocke-push-noetig-pglite.test.js` (PGlite, toutes les migrations, avis envoyés par la vraie porte `glocke_senden`) :
- témoin : md5 d'hier, la prise d'hier ;
- JS = SQL sur une table commune (tous les `typ` littéraux de `src/` et les motifs × adresses × priorités × échéance × profils) ; la règle du compte recalculée en JS ;
- AUS (absente, « aus », « AN » majuscule, carte illisible, value text) : la prise rend exactement le témoin ;
- AN : le témoin moins ce que la cloche cache, clos `nicht_noetig`, rien d'effacé ; GF, Teamleiter, Administrator et comptes à plusieurs profils perdent chacun quelque chose ; Fuhrpark et salarié : rien ;
- comptage à blanc = la fonction ; inverse (55000 sous AN, corps à l'octet, rejouable) ; garde (corps inconnu → 55000).
