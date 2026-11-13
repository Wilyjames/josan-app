# Interrupteur `read_from["lohn:abrechnung_nur_lohn"] = "an"` (M2.s-paie, FAUTE-lohn-05)

12.11.2026. Migration `20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql` (numéro A.mig).
Banc : `src/__tests__/m2-s-paie/lohn-05-abrechnung-nur-lohn-pglite.test.js` (monde m2-s-droits, droits de PROD).
Faute : banc rouge de M1.ba-17 (m1/audit-ba17-1112 @1393233f01).
État : **AUS partout** (clé absente). La migration posée seule ne change rien (banc : AUS = monde SANS la migration,
16 profils + compte désactivé + compte sans profil + anon × 12 gestes × 2 chemins, clé absente, `"aus"` et `"ein"`).

## La faute
Le décompte du Lohn-Manager est une entrée `{ art: "abrechnung", minuten, kategorie, text, … }` du tableau
`korrekturen` d'un Zeitbefund (`state:zeitbefunde`). Il fait foi pour la paie (Lohn-Monat, DATEV, Nachweis) et lève
le plancher de 8 h. L'app le réserve au droit `sonder.zeit_abrechnen`. Le serveur, lui, l'acceptait de tout écrivain
de la clé, en particulier par `app_state_eigen_schreiben` : une correction de paie passait HORS de l'app.

## Clé
`app_config.read_from ->> 'lohn:abrechnung_nur_lohn'` ; seule la valeur `"an"` allume (absente, autre valeur = AUS).
Lue par `public.lohn_abrechnung_nur_lohn_an()`.

## Ce que l'interrupteur change (AN)
Déclencheur `trg_19z_zb_abrechnung_nur_lohn` (BEFORE INSERT OR UPDATE, `state:zeitbefunde` et `demo:state:zeitbefunde`).
Pour une session de compte (claims présents, rôle ≠ `service_role`) SANS `hat_recht('sonder.zeit_abrechnen')` :
une entrée `art = "abrechnung"` NOUVELLE, MODIFIÉE (reprise `zurueckgenommen` comprise) ou RETIRÉE (Zeitbefund
entier retiré compris ; demande M2 21:40Z) est refusée,
SQLSTATE `42501`, « Nur Lohnbuchhaltung, Geschäftsführung und Administrator rechnen Stunden ab » (le texte du client).
Passe toujours : les notes (`art` ≠ `abrechnung`), les autres champs du Zeitbefund, les décomptes inchangés (l'écran
réécrit la carte entière), le serveur sans claims, `service_role`, et tout compte qui porte le droit.
Valeur illisible (remarque A.mig) : une nouvelle valeur non JSON est déjà refusée AVANT la garde par
`trg_19_app_state_listen_wache` (P0001 « nicht lesbar ») quand l'ancienne est lisible ; si l'ancienne est illisible, elle
ne porte aucun décompte lisible par la paie. La garde rend alors `new` (banc : même code sous AUS et AN).
Aucune donnée n'est touchée : pas d'UPDATE, pas de DELETE ; les décomptes anciens restent lisibles tels quels.

## Qui perd quoi (droits de prod, mesuré au banc)
- **einsatzleiter** et **lnb** : perdent l'écriture d'un décompte par la part (5 gestes jugés chacun : écrire, écrire dans un Zeitbefund neuf, modifier, reprendre, retirer). Le retrait d'un Zeitbefund ENTIER est déjà refusé aujourd'hui (P0001, `trg_19_app_state_listen_wache`) ; la garde passe APRÈS lui (`trg_19z`) et ne change pas ce code. L'app ne leur
  offre déjà pas ce geste (ABRECHNUNG_FALSCHE_ROLLE) : aucun écran ne change.
- lohn, chefin, master : rien ne change.
- teamleiter : rien ne change, il garde `sonder.zeit_abrechnen` (décision du propriétaire 13.11, voir ci-dessous).
- Les autres profils, le Mitarbeiter, anon : déjà refusés, même code qu'AUS.

## Teamleiter — TRANCHÉ par le propriétaire (13.11.2026, ≈02:40Z)
Le Teamleiter GARDE `sonder.zeit_abrechnen`. La garde laisse donc passer Lohn ET Teamleiter (et GF, Administrator) ;
seuls l'Einsatzleitung, le LN-Management et les profils sans le droit sont refusés (42501). La garde suit le DROIT,
pas un nom de rôle : la migration 431400 ne change pas (même fichier, même md5). Bancs :
- `src/__tests__/m2-s-paie/lohn-05-abrechnung-nur-lohn-pglite.test.js` ④ : TL avec le droit → accepté ; si un jour le
  droit lui était retiré (role_permissions, avec interrupteur et preuve par profil), la garde le refuserait (42501) ;
- `src/__tests__/audit-ba17-1112/lohn-05-zeitbefund-abrechnung-ohne-lohnrecht-pglite.test.js` (banc de M1.ba-17 repris
  au train 37) : Lohn accepté, Einsatzleitung refusée, Teamleiter ACCEPTÉ (cas ③ inversé).
Le concept Zeitbefund (docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md, Update 16) est mis à jour.
Note : le message de refus reste mot pour mot celui du client (ABRECHNUNG_FALSCHE_ROLLE) ; il ne nomme pas le
Teamleiter, il n'est montré qu'à un profil refusé.

## Allumer (staging, puis prod)
```sql
update public.app_config set value = value || '{"lohn:abrechnung_nur_lohn": "an"}'::jsonb where key = 'read_from'
  returning value ->> 'lohn:abrechnung_nur_lohn' as v;          -- attendu : an
```

## Requête de contrôle (lecture seule, agrégée)
```sql
select public.lohn_abrechnung_nur_lohn_an() as an,
       (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass
          and tgname = 'trg_19z_zb_abrechnung_nur_lohn' and not tgisinternal) as garde,
       has_function_privilege('anon', 'public.lohn_abrechnung_nur_lohn_an()', 'execute') as anon_exec;
-- attendu après allumage : an = true, garde = 1, anon_exec = false
```
Ensuite : `err24.mjs production 0.3` après 15 min ; des 42501 sur `state:zeitbefunde` ne sont attendus que pour un
décompte écrit hors app sans le droit.

Charge (remarque chef-serveur-2) : sous AN, pour un compte SANS le droit, chaque écriture de `state:zeitbefunde`
parcourt les deux documents (jsonb_each) puis 2 fois chaque fiche changée : coût proportionnel à la taille de la clé.
Avant l'allumage en prod : mesurer en staging sur une copie de taille réelle ; après : surveiller la fonction
`zeitbefund_abrechnung_nur_lohn_garde` dans pg_stat_user_functions. Sous AUS et pour les comptes avec le droit : aucun parcours.

## Retour (immédiat si écart)
```sql
update public.app_config set value = value - 'lohn:abrechnung_nur_lohn' where key = 'read_from';
```
On retire la clé : la garde rend `new` d'entrée, comme avant la migration.
