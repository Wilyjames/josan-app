# Interrupteur · `uebernahme:rueckgabe_gesperrt` — les retours arrière de reprise sont verrouillés (A2-sql-07)

M2.a2-sql, 13.11.2026. Audit : `docs/AUDIT-1113/sql.md` (branche m2/a2-sql-1113), FAUTE-A2-sql-07.
Migration : `supabase/migrations/20261113432870_a2m_uebernahme_rueckgabe.sql` (numéro et relecture : A.mig).
**Standard AUS.**

## Clé
`app_config.read_from["uebernahme:rueckgabe_gesperrt"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue côté serveur seulement, au début de `uebernahme_zuruecknehmen()` et de
`uebernahme_ln_und_rechnungen_zuruecknehmen()` (service_role seul, aucun appelant dans l'app ni au cron).

## AUS (défaut) = aujourd'hui, mot pour mot
Les deux fonctions effacent ce qu'elles effaçaient : `notification_quittungen` et `baustellen_fotos` sans filtre,
`leistungsnachweise where source_key like 'kv:%'`, etc. (le constat de l'audit).

## EIN
Les deux fonctions refusent (42501 « Rücknahme der Übernahme gesperrt ») AVANT toute écriture. Rien n'est effacé.

## Qui perd / gagne quoi
- **Perd (EIN)** : personne dans l'app (aucun appelant). Un opérateur service_role ne peut plus défaire une reprise
  par ces deux fonctions ; il doit d'abord rebasculer la clé (geste explicite, tracé au registre).
- **Gagne** : plus de DELETE sans filtre possible par erreur sur des tables vivantes (quittungen du miroir, photos).

## Bancs
`src/__tests__/a2-sql-mineurs-1113/uebernahme-rueckgabe-pglite.test.js` : AUS = aujourd'hui ; EIN → 42501 et rien
d'effacé ; grants inchangés (anon/authenticated sans EXECUTE) ; rejouable.

## Basculer (staging d'abord, après la pose de la migration)
```sql
update public.app_config set value = value || '{"uebernahme:rueckgabe_gesperrt":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'uebernahme:rueckgabe_gesperrt' where key = 'read_from';
```
