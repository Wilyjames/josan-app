# Interrupteur · `buero:alter_monat_sperre` — le verrou Büro juge aussi l'ancien mois (A2-sql-03 / -04)

M2.a2-sql (porteur), 13.11.2026. Audit : `docs/AUDIT-1113/sql.md` (branche m2/a2-sql-1113), FAUTE-A2-sql-03 et -04.
Migration : `supabase/migrations/20261113432280_a2_buero_alter_monat_sperre.sql` (numéro et relecture : A.mig).
**Standard AUS.**

## Clé
`app_config.read_from["buero:alter_monat_sperre"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue côté serveur seulement, par `public.buero_alter_monat_sperre_an()` (appelée par les déclencheurs
`trg_10_monat_offen` et `trg_11_freigabe_frei` de `buero_zeiten`). Le client juge déjà les deux mois
(`src/modules/lohn/buero.js:412-420`) : rien ne change à l'écran.

## AUS (défaut) = aujourd'hui, mot pour mot
- `buero_monat_offen` refuse une écriture DANS un mois Büro clos (NEW.datum), rien de plus.
- `buero_freigabe_frei` refuse une écriture sur (NEW.datum, NEW.mitarbeiter_ref) d'un salaire libéré, rien de plus.
- Un UPDATE peut donc encore sortir une ligne d'un mois clos ou d'un salaire libéré (le constat de l'audit).

## EIN
- UPDATE qui change le mois d'une ligne d'un mois Büro **clos** → 23514 « Büro-Monat … ist geschlossen. ».
- UPDATE qui change le mois **ou** le salarié d'une ligne d'un salaire **libéré** → 23514 « Der Lohn ist freigegeben … ».
- Inchangé : écrire dans un mois ouvert, déplacer entre deux mois ouverts, salarié non libéré ; le miroir KV
  (`josan.intern = on`) n'est jamais jugé ; INSERT jugé comme avant.

## Qui perd / gagne quoi
- **Perd (EIN)** : un compte `lohn.write` qui écrit `buero_zeiten` par le REST ne peut plus sortir une ligne d'un mois
  clos ou d'un salaire libéré sans rouvrir le mois / reprendre la Freigabe. C'est la règle que l'écran applique déjà.
- **Gagne** : la photo d'un mois clos et le chiffre annoncé au salarié restent vrais.

## Bancs
- `src/__tests__/a2-sql-fix-1113/buero-alter-monat-pglite.test.js` (5) : structure et anon → 42501 ; ① AUS = aujourd'hui ;
  ② EIN : sortie d'un mois clos, déplacement d'un salaire libéré (mois, salarié) → 23514 ; ce qui passait passe encore ;
  rejouable ×2.
- Banc rouge de l'audit : `src/__tests__/a2-sql-1113/buero-alter-monat.rouge.test.js` (m2/a2-sql-1113) : vert avec la clé à `an`.

## Basculer (A seul, staging d'abord, après la pose de la migration)
```sql
update public.app_config set value = value || '{"buero:alter_monat_sperre":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'buero:alter_monat_sperre' where key = 'read_from';
```
Rien n'est écrit ni effacé par la bascule : seuls les UPDATE suivants sont jugés.
