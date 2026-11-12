# Interrupteur · `read_from["mitarbeiter.delete_zu"]` — plus de DELETE REST d'une fiche mitarbeiter

M2.chef-serveur-2, faute AV-01 (audit-verwaltung, `docs/AUDIT-1111/verwaltung.md` §2), 11.11.2026. Migration `20261111429200_m2_mitarbeiter_delete_zu_schalter.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod.

## Clé
| | valeur | effet |
|---|---|---|
| **AUS** (défaut) | clé absente de `app_config.read_from` (ou toute valeur ≠ `ein`) | policy restrictive `mitarbeiter_delete_zu` = `true` : exactement aujourd'hui |
| **EIN** | `"mitarbeiter.delete_zu": "ein"` | policy restrictive = `false` : aucun DELETE REST sur `public.mitarbeiter` (0 ligne, sans erreur), pour tous les rôles |

## Pourquoi
La policy `mitarbeiter_schreiben` (`20260717000005_rls.sql:304`, jamais redéfinie) est `for all` sur `authorize('mitarbeiter.write')`. Le droit « pflegen » ouvre donc aussi le DELETE physique par REST. La suppression emporte en cascade ma_dokumente, ma_funktionen, ma_konten, ma_nachweise, urlaub_konto, urlaub_buchungen, fuehrerscheine, wochenplan_versand, agg_ma_stunden, etc.
Aucun chemin de l'app ne supprime une fiche : le départ est un Austritt (`aktiv`/`austritt`). Vérifié :
- `src/` : aucun `.from("mitarbeiter").delete()` (les deux seuls `.delete()` visent `ma_funktionen` et `dokument_typen`) ;
- SQL : aucune fonction ne fait `delete from public.mitarbeiter`. Les suppressions dynamiques (`werksreset_tabellen`, `wiederherstellung_tabellen`, `baustelle_tabellen_loeschen`, `kv4_spiegeln`, `kvs_*`, `s2_aufbewahrung_purgen`) sont SECURITY DEFINER, propriétaire `postgres` = propriétaire de la table, RLS non forcée : la policy ne les touche pas. `mitarbeiter` est de classe `referenz`, ni werksreset ni la restauration ne la vident ;
- `scripts/production-factory-reset.mjs:329` et l'edge `backfill` : session SQL / service_role, hors RLS.

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)
Porteurs de `mitarbeiter.write` : **Administrator, Geschäftsführung, Teamleiter, Verwaltung**. Sous EIN, ils perdent le seul DELETE REST d'une fiche (aucun écran ne s'en sert). Ils gardent lecture, création, modification. Les autres rôles ne pouvaient déjà pas supprimer : rien ne change pour eux. Personne ne gagne rien.

## Bancs
- `src/__tests__/m2-audit-verwaltung/av-01-mitarbeiter-delete-rest.test.js` : AUS = le rouge de l'audit (le Teamleiter supprime) ; EIN = 0 ligne, fiche intacte ; matrice des 16 comptes (select/insert/insert migration/update identiques AUS et EIN, delete fermé sous EIN) ; une fonction DEFINER supprime toujours ; aucune fonction INVOKER ne supprime de fiche ; rejouable ; ROLLBACK.

## Basculer (EIN)
```sql
insert into public.app_config (key, value) values ('read_from', '{"mitarbeiter.delete_zu": "ein"}')
on conflict (key) do update set value = public.app_config.value || excluded.value;
```
Contrôle : un compte Verwaltung ouvre Stammdaten, modifie un téléphone (passe), et un Austritt se pose (passe).

## Retour (AUS)
```sql
update public.app_config set value = value - 'mitarbeiter.delete_zu' where key = 'read_from';
```
Effet immédiat (la fonction relit `app_config` à chaque requête).
Retrait complet :
```sql
drop policy if exists mitarbeiter_delete_zu on public.mitarbeiter;
drop function if exists public.mitarbeiter_delete_zu();
```
