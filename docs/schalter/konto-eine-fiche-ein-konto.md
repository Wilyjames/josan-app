# Interrupteur `read_from["konto.eine_fiche_ein_konto"] = "ein"` (G38, zero-g38)

11.11.2026. Migration `20261111429880_g38_eine_fiche_ein_konto.sql`. Constat : GESAMT-K4 G38
(`docs/AUDIT-BUSINESS-2026-10-30/GESAMT-K4.md:102`, question n°15), `docs/AUDIT-1111/lohn.md:358`.
Bancs : `src/__tests__/zero-g38-1111/` (base 21 tests, edge admin-accounts joué contre la base 10 tests).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (bancs « AUS »).

## Ce qui était ouvert (mesuré)
- L'edge `admin-accounts` refuse déjà un 2e compte sur une fiche OUVERTE (`invite` : A5 ① ; `kontoUmhaengen` : D9),
  même si le compte ouvert est désactivé. Elle ne voit pas deux invitations simultanées, ni la réactivation
  (`setActive`) d'un doublon, ni les écritures hors edge. C12 (`app_state_c12_schalter`) est à l'arrêt et ne
  juge que le texte `mitarbeiter_id`.
- En base, le 2e compte ne reçoit jamais `mitarbeiter_uuid` : `lohn_abrechnungen` (policy « eigene ») et
  `meine_lohnabrechnungen()` lui restent fermés. MAIS `app_state_eigene_ids()` le résout par le texte
  `mitarbeiter_id` dès que le compte d'origine est **désactivé** (A5 ② ne regarde que les comptes actifs) :
  il lit alors le PDF de paie (`file:*` de `state:lohn`, bucket `kv-dateien` par `app_state_lesbar`) et ses
  autres parts « à lui ».

## Ce que l'interrupteur change (EIN)
1. `trg_08_g38_eine_fiche_ein_konto` (BEFORE INSERT / UPDATE OF `mitarbeiter_id`, `mitarbeiter_uuid`, `aktiv`
   sur `profiles`) refuse (23505, message « G38 : … », hint `akte_hat_konto`) qu'un compte **actif** se lie
   — par uuid, `ma_von_source` ou même texte — à une fiche déjà tenue par un autre compte **actif et ouvert**
   (Auth : e-mail confirmé ou déjà connecté). Juge aussi la réactivation.
2. Greffe dans `app_state_profil_akte_belegt` : un compte sans uuid ne résout plus une fiche tenue par un
   autre compte, **actif ou non**. La paie suit le compte qui porte le lien.

Restent permis : compte inactif sur la fiche ; titulaire jamais ouvert remplacé (r33, `ersetzt`) ; fiche
libre ; `kontoUmhaengen` vers une fiche libre ; désactiver ; le titulaire se réactive quand il est seul actif ;
le successeur d'un compte SUPPRIMÉ.

## Qui perd quoi (droits de prod : `rollenrechte-produktion.json`)
- Le 2e compte d'une fiche (doublon existant) : perd l'identité de la fiche quand le titulaire est désactivé
  (PDF de paie, parts « à lui »). Ne peut plus être réactivé tant qu'un autre compte ouvert est actif.
- Administration / Geschäftsführung (`sonder.vollzugriff`), Verwaltung / Teamleiter
  (`sonder.mitarbeiter_einladen`) : `setActive`/`invite`/`kontoUmhaengen` qui feraient un 2e compte actif
  ouvert reçoivent une erreur (edge : 500 « datenbank » pour setActive/kontoUmhaengen, 400
  « profil_abgelehnt » pour invite, compte Auth défait). Aucun droit nommé ne change.
- Personne d'autre. Le titulaire unique ne perd rien.

## Avant d'allumer : compter (LECTURE SEULE)
```sql
with k as (
  select p.id, coalesce(p.aktiv, true) as aktiv,
         coalesce(p.mitarbeiter_uuid::text, public.ma_von_source(btrim(p.mitarbeiter_id))::text,
                  'txt:' || btrim(p.mitarbeiter_id)) as fiche,
         (u.email_confirmed_at is not null or u.last_sign_in_at is not null) as geoeffnet
    from public.profiles p left join auth.users u on u.id = p.id
   where p.mitarbeiter_uuid is not null or nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
), f as (
  select fiche, count(*) konten, count(*) filter (where aktiv) aktive,
         count(*) filter (where aktiv and geoeffnet) aktive_offen
    from k group by fiche having count(*) > 1
)
select count(*) as fiches_mit_mehreren_konten,
       count(*) filter (where aktive >= 2)       as fiches_2_aktive,
       count(*) filter (where aktive_offen >= 2) as fiches_2_aktive_offene,   -- EIN bloquerait leur réactivation
       count(*) filter (where aktive = 1)        as fiches_1_aktiv_rest_inaktiv,
       count(*) filter (where aktive = 0)        as fiches_nur_inaktive,
       coalesce(sum(konten), 0)                  as konten_betroffen
  from f;
```
(`public.c12_doppelte_konten()` donne la liste par texte `mitarbeiter_id`, sans noms.)
Si `fiches_2_aktive_offene > 0` : décision du propriétaire par fiche (lequel garder) AVANT d'allumer.

## Allumer
```sql
update public.app_config set value = value || '{"konto.eine_fiche_ein_konto": "ein"}'::jsonb where key = 'read_from';
select public.g38_eine_fiche_ein_konto_ein();   -- attendu : true (service_role)
```
Ordre : migration staging → comptage → interrupteur staging → bancs/observation → migration prod → comptage → interrupteur prod.

## Retour
```sql
update public.app_config set value = value - 'konto.eine_fiche_ein_konto' where key = 'read_from';
```
Immédiat, sans deploy ; garde et greffe redeviennent muettes. Retrait complet : voir ROLLBACK de la migration.

## Limites connues
- Le refus arrive à l'écran comme « Datenbankfehler » (setActive, kontoUmhaengen) : l'edge pourrait le
  traduire en 409 `akte_hat_konto` (hint de l'erreur) — non fait ici (zone de m2/zero-aus-02-edge-1111).
- Successeur après suppression du titulaire, ou nouveau compte du flux r33 : `mitarbeiter_uuid` reste NULL
  (aucun recâblage à la suppression) ; il lit son PDF (par texte) mais pas `meine_lohnabrechnungen()` ni la
  table. Défaut existant, hors de cet interrupteur.
- Indépendant de C12 (`app_state_c12_schalter`) : les deux peuvent être allumés ensemble.

## Comptage par paire de rôles (demande d'A, 12.11 02:30Z, lecture seule)
Fichier : `docs/schalter/konto-eine-fiche-ein-konto-paare.sql` (`begin transaction read only … rollback`).
Sortie : `paar_grob` (mitarbeiter | dispo), `paar_fein` (mitarbeiter | dispo:<drole>), `fiches`, `fiches_2_aktive_offene`, `konten_aktiv` — comptages seuls, aucun nom, aucun identifiant, aucune donnée de paie.
Sert aux questions Q1 (une fiche = un seul compte actif ouvert ?) et Q2 (Dispo + Mitarbeiter sur une même fiche ?). Banc : `src/__tests__/zero-g38-1111/g38-paare-abfrage-pglite.test.js`.
