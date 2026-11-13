# Interrupteur `read_from["bestaetigung.stellvertretend_nur_app"] = "ein"` (AD-5)

11.11.2026, M2.chef-serveur-2. Décision du propriétaire AD-5.
Migration `20261111429700_ad5_bestaetigung_stellvertretend.sql`.
Banc : `src/__tests__/zero-ad5-1111/ad5-stellvertretend-pglite.test.js` (13 tests).
État : **AUS partout** (clé absente). La migration posée seule ne change rien (banc « AUS »).

## Ce que l'interrupteur change
Quatre policies **RESTRICTIVE** neuves (insert, update) sur `schicht_bestaetigungen` et
`wochen_bestaetigungen`, ET-ées avec les policies existantes (20260912140000, inchangées) :

| Interrupteur | Qui écrit une confirmation à la place d'un autre (REST direct) |
|---|---|
| AUS | tout porteur de `plan.write` que la garde g6 laisse passer (les planificateurs `plan.anlegen` : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter) — aujourd'hui |
| EIN | seulement `schreiben.bestaetigung` (le droit du domaine `bestaetigung` de l'app, `src/lib/roles.js:1101`, standard master, chefin, einsatzleiter) |

- `schicht_bestaetigungen` : EIN → insert/update exige `schreiben.bestaetigung`, sauf l'homme pour lui-même
  et non stellvertretend. Une ligne d'autrui n'est plus visible à l'update (0 ligne).
- `wochen_bestaetigungen` (pas de colonne stellvertretend) : EIN → écrire au nom d'un autre exige
  `schreiben.bestaetigung`.
- Inchangé : lecture, delete, l'homme pour lui-même, le refus de `stellvertretend = true` par l'homme,
  les RPC SECURITY DEFINER (`schicht_bestaetigen`, `woche_bestaetigen`…) et le miroir `state:conf2 → tables`.

## Droit retiré (et à qui)
Le serveur juge par `authorize('schreiben.bestaetigung')` : la même table que l'app (Rechte-Editor).
- Seed de la chaîne : `schreiben.bestaetigung` = administrator, geschaeftsfuehrung, einsatzleiter →
  EIN retire le geste au **Teamleiter** (et à tout autre porteur de `plan.write` ; fuhrpark, kraftstoff,
  ln_manager, materialwirtschaft sont déjà arrêtés par la garde g6, `trg_00_spalten_check`).
- **Production** (`supabase/baseline/rollenrechte-produktion.json`, 03.11) : `schreiben.bestaetigung` =
  administrator, einsatzleiter, geschaeftsfuehrung **et teamleiter** (coché au Rechte-Editor). En prod,
  EIN ne retire donc rien au Teamleiter tant que la case « Bestätigungen (stellvertretend) » lui reste :
  pour appliquer AD-5 en prod, A retire aussi cette case au Teamleiter (Rechte-Editor) — ce qui aligne
  l'app du même coup (`schreibRollen` lit la même ligne).

## Écrivains légitimes touchés
Aucun dans `src/` : le client n'écrit jamais ces deux tables en direct (seules des lectures, et les RPC
SECURITY DEFINER `schicht_bestaetigen` / `woche_bestaetigen` pour l'homme lui-même,
`src/modules/bestaetigung/repository.js:315-338`). La saisie stellvertretend de l'app passe par
`state:conf2` (`repository.js:200-212`, gardée côté écran par `antwortRechtFehler`, `repository.js:71-89`),
que le miroir SECURITY DEFINER recopie dans les tables : non touchée par cet interrupteur.

## Chemin NON fermé (signalé)
`app_state` « state:conf2 » : la matrice app_state (20261103180000:151) l'ouvre à `plan.write` ; la garde
ps01 (20261107180000) refuse la procuration à une session MA seulement. Un planificateur sans
`schreiben.bestaetigung` peut encore poser `stellvertretend` dans conf2 en REST. Une garde naïve
casserait la renumérotation des positions faite par l'édition du plan (`repository.js:535-590`).

## Allumer (A seul)
```sql
update public.app_config set value = value || '{"bestaetigung.stellvertretend_nur_app": "ein"}'::jsonb
 where key = 'read_from';
select public.bestaetigung_stellvertretend_nur_app_an();   -- attendu : true
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.

## Retour
```sql
update public.app_config set value = value - 'bestaetigung.stellvertretend_nur_app' where key = 'read_from';
select public.bestaetigung_stellvertretend_nur_app_an();   -- attendu : false
```
Immédiat, sans deploy. ROLLBACK complet : voir l'en-tête de la migration.

## Ergänzung 12.11.2026 — derselbe Schalter schließt auch `state:conf2` (M1.ba-02, Migration `20261112418430`)

AD-5 nannte den offenen Weg selbst: In `app_state` `state:conf2` (offen für `plan.write`) konnte ein Konto ohne `schreiben.bestaetigung` weiter „stellvertretend“ eintragen; der Spiegel (SECURITY DEFINER) schrieb es in die Tabellen.
Mit `"ein"` prüft die neue Wache `conf2_stellvertretend_ad5_garde()` (`trg_15z_conf2_ad5_stellvertretend`) für ein Client-Konto ohne `schreiben.bestaetigung`:

| Geste in `state:conf2` | EIN |
|---|---|
| neue stellvertretende Bestätigung (`stellvertretend` wahr oder `erfasst_von` gesetzt) | abgelehnt (42501) |
| bestehende stellvertretende Bestätigung, gleicher Inhalt, `ts` geht zurück | abgelehnt |
| bestehende stellvertretende Bestätigung, Inhalt geändert (st, erfasst_von, stellvertretend entfernt) | abgelehnt |
| Kopie einer bestehenden stellvertretenden Bestätigung auf eine weitere Schicht (die Quelle behält sie) — R2 | abgelehnt |
| Umnummerierung (gleicher Inhalt VERSCHOBEN unter eine andere Schicht, die Quelle verliert ihn), Zeile gelöscht, `ts` vor, normale Einträge | erlaubt |

Mit `schreiben.bestaetigung` ist alles erlaubt. AUS: Die Wache liest nichts, alles wie heute. Bank: `src/__tests__/conf2-1112/conf2-stellvertretend-ad5-pglite.test.js` (ohne Migration rot, mit grün). Rückweg: `drop trigger if exists trg_15z_conf2_ad5_stellvertretend on public.app_state; drop function if exists public.conf2_stellvertretend_ad5_garde(); select public.dokumente_probe_wachen_angleichen();`
