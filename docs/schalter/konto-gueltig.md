# Interrupteur · porte `e42_40` (app_state_c15_schalter) — compte désactivé / sans profil : plus rien au serveur

M2.s-droits, S-DROITS-01, 11.11.2026. Migrations `20261111424000_m2_droits_konto_gueltig.sql` et `20261111424100_m2_droits_konto_vor_anfrage.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod (délégation du 11.11).

## Pourquoi
« Zugang deaktiviert » (admin-accounts, `setActive`) écrit seulement `profiles.aktiv = false`. La session Supabase reste valide et se renouvelle. L'écran refuse déjà (`src/lib/profil-laden.js` : `kein_zugang`), mais le serveur juge ce compte « comme un Mitarbeiter » (`app_state_ma_sitzung` : aucun rôle porteur de droit).
Mesuré (banc `src/__tests__/m2-s-droits/s-droits-01-konto-gueltig-pglite.test.js`, matrice `docs/PREUVES-1111/MATRICE-RLS-1111.md`, colonnes `inaktiv` et `ohne`) :
- un compte désactivé lit 39 clés KV (plan:week:*, state:ist, state:conf, state:ln, state:dokumente, state:material…), leurs tables miroir, ses propres lignes, les photos `foto:*`, et il appelle 29 RPC (plan_woche_lesen, dokument_lesen…) ;
- un compte connecté **sans** ligne `profiles` a les mêmes accès, et passe en plus la porte d'écriture de 37 clés et dépose des pièces `file:*`.

## Ce que fait la porte EIN
- `konto_gueltig()` devient faux pour un compte `authenticated` qui est désactivé ou qui n'a pas de ligne profiles. Le service_role, les sessions SQL et les comptes actifs restent vrais.
- La policy RESTRICTIVE `konto_gueltig_sperre` (posée au passage à EIN, voir « Basculer ») couvre les 262 tables de public atteignables (hors `profiles`) et sur `storage.objects`. Elle s'ajoute par ET : aucune policy n'est réécrite.
- `pgrst.db_pre_request = public.konto_vor_anfrage` refuse (42501, « Dieses Konto ist deaktiviert. ») toute requête REST de ces comptes, RPC compris. `GET /profiles` reste permis : l'écran peut afficher le motif.
- Rien ne change pour les 15 profils actifs, le Mitarbeiter et anon. Le banc le vérifie case par case.

## Avant de basculer (lecture seule, à faire par A sur la base)
```sql
select count(*) filter (where p.aktiv is false) as desactives,
       (select count(*) from auth.users u where not exists (select 1 from public.profiles p2 where p2.id = u.id)) as sans_profil
  from public.profiles p;
```
Les deux nombres vont dans le message à Proprietaire : ce sont les comptes qui perdent l'accès au serveur. Un compte sans profil peut être un compte technique ; à vérifier avant EIN.

## Basculer
Depuis `20261111424010` (train 32), la policy restrictive n'existe pas tant que la porte est AUS : on la pose d'abord, puis on ouvre la porte.
```sql
select public.konto_gueltig_sperre_setzen(true);   -- rend le nombre de tables couvertes
update public.app_state_c15_schalter set scharf = true where tuer = 'e42_40';
```
Avant la pose de 424000 en prod : vérifier qu'aucune ligne `e42_40` n'existe déjà avec `scharf = true` (l'insertion est `on conflict do nothing`).
Contrôle juste après, avec un compte actif de chaque sorte (Dispo, Mitarbeiter) : l'app s'ouvre, le plan se lit, une écriture passe.

## Retour
```sql
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_40';
```
Effet immédiat (la fonction relit l'interrupteur à chaque requête). Retrait complet, si besoin :
```sql
select public.konto_gueltig_sperre_setzen(false);
alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';
```

## À savoir
- Une table créée **après** 424000 n'a pas la policy : rejouer `select public.konto_gueltig_sperre_setzen(true);` (service_role). Le banc nomme les tables qui manquent.
- Porte AUS : le coût par requête est la lecture d'une ligne de `app_state_c15_schalter`.
- Baseline (25.11.2026, relecture M8.ersatz-m3 S2) : `supabase/baseline/manifest-abweichungen.json` accepte les 265 policies `konto_gueltig_sperre` de la Production parce que la porte e42_40 y est scharf. Si la porte revient à AUS (`konto_gueltig_sperre_setzen(false)`), ces 265 lignes `akzeptiert` deviennent fausses : relire le manifeste de production (`node scripts/db-manifest.mjs produktion --schreiben`) et les retirer dans le même passage.
