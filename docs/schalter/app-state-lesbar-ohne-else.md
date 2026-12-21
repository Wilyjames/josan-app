# Interrupteur `read_from["app_state.lesbar_ohne_else"]` — AUS-06 (M2.chef-serveur-2, 11.11.2026)

Migration : `supabase/migrations/20261111429500_aus06_lesbar_ohne_else.sql`
Banc : `src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js` (PGlite, droits de production, interrupteurs de prod), bloc « AUS-06 ».
Constat : audit M2.audit-serveur AUS-06 (ancien BUG-HUNTER SIM5 DROITS-ATTENDUS 1.1).

## Ce que c'est
`app_state_lesbar` (dernière définition 20261103180000 ⑥) finit par `coalesce(ma_lese_urteil, ma_lesen_urteil, lese_urteil, true)`.
Le `true` final rend lisible, par **tout profil Dispo**, toute clé qu'aucune matrice ne nomme, y compris toute clé créée plus tard.
Le Mitarbeiter, lui, a sa liste blanche depuis S1 (`lesen_scharf`).

Mesure du banc (droits de production, 15 profils, 179 clés : littéraux de `src/`, `schreibmatrix`, Ergänzung, `lesematrix`) :
- le `true` final décide pour **97 clés**, les mêmes pour les 15 profils ;
- **`state:statistik` et `state:dossiers` n'y passent pas** : elles ont leur ligne de `lesematrix` (S1, armée). Fahrgemeinschaft, Unterkunft, Kraftstoff et Material les lisent **par droit** : `dokumentation.select` et `schreiben.meldungen` pour statistik, `schreiben.dossier`, `ansicht.bilanz` et `dokumentation.select` pour dossiers. Leurs écrans s'en servent : la Dokumentation (`src/modules/dokumentation/repository.js:466`), la Lage/Bilanz (`src/modules/smart/hooks.js` `useDossiers`). Ces vues sont dans `STATS_BASE` (`src/lib/roles.js:197`) ;
- **`state:koordination` y passe**. Ces quatre profils ont pourtant des lecteurs légitimes de cette clé : Aufgaben (`ansicht.todos`, `schreiben.koordination`, `src/modules/koordination/repository.js`), Datencenter (`src/modules/datencenter/repository.js:202`, les Berichte), la cascade (`plan.write` : Kraftstoff, Material).

L'attente du banc rouge de l'audit (« ces quatre profils ne lisent pas ces trois clés ») aurait cassé ces écrans. Elle n'est donc **pas** appliquée : le banc en fait un témoin, et ces lectures restent possibles AUS comme EIN.

## AUS (défaut : pas de champ dans `read_from`)
Le résultat est identique case pour case : le nouveau juge `app_state_lese_rest_urteil` reste muet (null) et le `true` décide comme avant.

## EIN
Le juge ne s'applique **qu'aux sessions Dispo** (le MA, `service_role` et anon ne changent pas) :
- une clé présente dans `app_state_lese_rest` avec `permission = '*'` reste lisible par tout profil Dispo. 73 motifs (familles en `*`) couvrent les clés mesurées. Les noms « à point » cités en commentaire dans `src/` (`state:verwaltung.maFunktionen`, `state:bueroKonfig`, `app:ui.standard`…) sont des sous-chemins, pas des clés : ils n'ont pas de ligne ;
- `state:koordination` est jugée par ses droits de domaine : `ansicht.todos|ansicht.todosall|ansicht.koord|ansicht.ziele|ansicht.ueberwachung|ansicht.berichte|schreiben.koordination|ansicht.datencenter|ansicht.lage|ansicht.bilanz|schreiben.dossier|plan.write|config.write|sonder.werksreset` ;
- une clé qui n'est **ni** dans les matrices **ni** dans `app_state_lese_rest` est **fermée** à la Dispo. Cela vaut pour `app_state_lesbar`, la policy `app_state_lesen` et les miroirs `*_kv_*` (policy `app_state_lesbar(quelle)`).

## Qui perd quoi (droits de production `rollenrechte-produktion.json`)
- **Clés connues** (univers mesuré, 15 profils + MA) : **personne ne perd rien** (le banc vérifie AUS = EIN pour chaque profil et chaque clé).
- `state:koordination` : les 15 rôles de prod portent au moins un des droits (tous ont `ansicht.todos` et `ansicht.datencenter`). Personne ne la perd. Seul un futur profil privé de tous ces droits la perdrait (le banc le vérifie).
- **Clés inconnues** (absentes de `src/` et des matrices, par exemple des restes d'anciennes versions en prod) : tous les profils Dispo les perdent. **La requête ci-dessous les liste avant de basculer.**

## Avant de basculer (A, lecture seule)
Clés de prod qui seraient fermées à la Dispo :
```sql
select a.key, length(a.value::text) as taille
  from public.app_state a
 where public.app_state_lese_rest_recht(a.key) is null
   and not exists (select 1 from public.app_state_lesematrix lm
                    where lm.grundschluessel = public.app_state_grundschluessel(a.key)
                       or (right(lm.grundschluessel, 1) = '*'
                           and left(public.app_state_grundschluessel(a.key), length(lm.grundschluessel) - 1)
                               = left(lm.grundschluessel, length(lm.grundschluessel) - 1)))
   and public.app_state_grundschluessel(a.key) not in ('state:finanzen', 'state:lohnsaetze', 'state:lohnkosten')
   and not public.app_state_ist_lohn(a.key) and not public.app_state_ist_personal(a.key)
   and public.app_state_grundschluessel(a.key) not like 'file:%'
 order by 1;
```
Une clé encore lue par un écran reçoit sa ligne avant la bascule : `insert into public.app_state_lese_rest (muster, permission, notiz) values ('<clé>', '<droits ou *>', '<pourquoi>');`.

## Basculer (staging d'abord, puis prod ; A seul)
```sql
update public.app_config set value = value || '{"app_state.lesbar_ohne_else":"ein"}'::jsonb where key = 'read_from';
```
Contrôle : ouvrir en staging Aufgaben, Datencenter, Dokumentation et Lage avec un profil Fahrgemeinschaft. Aucun refus ne doit apparaître.

## Revenir (immédiat, sans redéploiement)
```sql
update public.app_config set value = value - 'app_state.lesbar_ohne_else' where key = 'read_from';
```

## Rollback complet
Voir l'en-tête de la migration : retirer l'argument greffé, puis supprimer les deux fonctions, la table et sa ligne `tabellen_klassen`.

## Ce qui reste hors de ce lot
- `state:statistik` est lisible par toute personne qui porte `schreiben.meldungen` ou `dokumentation.select`, et `state:dossiers` par toute personne qui porte `schreiben.dossier` ou `ansicht.bilanz` (lesematrix S1). Si A juge ces audiences trop larges, il faut redécouper ces lignes de `lesematrix`. Il faut alors aussi revoir la Dokumentation et la Lage, qui en ont besoin.
