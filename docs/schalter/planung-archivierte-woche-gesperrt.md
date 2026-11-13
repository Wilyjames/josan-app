# Interrupteur · `planung:archivierte_woche_gesperrt` — une semaine archivée reste fermée, T21 AUS ou non (A2-sql-29)

M2.a2-sql, 13.11.2026. Audit : `docs/AUDIT-1113/sql.md` §5 (branche m2/a2-sql-1113), FAUTE-A2-sql-29.
Migration : `supabase/migrations/20261113432890_a2m_plan_woche_archiv_garde.sql` (numéro et relecture : A.mig).
**Standard AUS.** Voisine de `planung:woche_archivieren` (T21, fiche `planung-woche-archiviert-schreibschutz.md`).

## Clé
`app_config.read_from["planung:archivierte_woche_gesperrt"]` — `"an"` = EIN ; absente ou autre valeur = AUS.
Lue côté serveur seulement, dans la garde T21 de `plan_woche_schreiben` (greffe 20261112431170).

## AUS (défaut) = aujourd'hui, mot pour mot
La garde « semaine archivée » ne joue que si la clé T21 `planung:woche_archivieren` vaut `an`.

## EIN
La garde joue aussi quand la clé T21 est retirée : une semaine dont la ligne `plan_wochen` est archivée (et sans ligne
vivante du même tag) répond `{ok:false, code:'woche_archiviert'}` à un compte `plan.write`, rien n'est écrit.

## Pourquoi
Retour arrière de T21 (clé T21 retirée) après des archivages : sans cette clé, l'écriture repartait dans la semaine
archivée, invisible pour `plan_woche_lesen`. Mettre cette clé à `an` AVANT de retirer la clé T21 garde ces semaines fermées.

## Qui perd / gagne quoi
- **Perd (EIN)** : personne ne peut plus écrire une semaine archivée (invisible). La restaurer (`papierkorb_wiederherstellen`)
  rend l'écriture, comme avec T21.
- **Gagne** : aucune écriture invisible.

## Bancs
`src/__tests__/a2-sql-mineurs-1113/plan-woche-archiv-garde-pglite.test.js` : AUS = aujourd'hui ; T21 AUS + clé neuve EIN →
refus ; semaine non archivée : écriture normale ; rejouable.

## Basculer (staging d'abord ; à faire AVANT tout retrait de la clé T21)
```sql
update public.app_config set value = value || '{"planung:archivierte_woche_gesperrt":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'planung:archivierte_woche_gesperrt' where key = 'read_from';
```
