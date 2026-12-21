# Interrupteur `read_from["lohn.monat_geschlossen_serveur"] = "ein"` (M2.chef-serveur-2, AUDIT-1111 Lohn L23 + lohn.md:73/:121)

11.11.2026. Migrations `20261111429810_m2_lohn_monat_nachweis_garde_schalter.sql` (state:nachweis, L23) et
`20261111429820_m2_lohn_monat_azk_buero_sonderfall_garde_schalter.sql` (azkkorrektur, azkeinstellungen, buero, lohnsonderfall).
Banc : `src/__tests__/zero-mois-clos-1111/mois-clos-serveur-pglite.test.js` (11 tests).
État : **AUS partout** (aucune entrée). Les migrations posées seules ne changent rien (banc « AUS = monde SANS », 16 profils × 26 cas).

## Clé
`app_config.read_from ->> 'lohn.monat_geschlossen_serveur'` ; seule la valeur `"ein"` allume (absente, autre valeur = AUS).
Lue par `public.lohn_monat_geschlossen_serveur_an()`.

## Ce que l'interrupteur change (EIN)
Deux déclencheurs BEFORE INSERT OR UPDATE (ligne) sur `app_state` refusent, pour une session de compte
(claims présents, rôle ≠ `service_role`), toute écriture qui touche un mois clos :

| Clé (et `demo:`) | Le mois touché | Mois clos = |
|---|---|---|
| `state:nachweis` (`trg_17_lohn_monat_nachweis`) | `<maId>\|JJJJ-MM` / `<maId>\|buero\|JJJJ-MM` : les 7 derniers caractères | `lohnmonat_geschlossen` (paie) |
| `state:azkkorrektur` | ligne (par `id`) : `monat` (ancien ou nouveau) | `lohnmonat_geschlossen` |
| `state:azkeinstellungen` | ligne « gültig ab » : un mois clos ≥ `ab` ; ligne `monatsentscheid` : `monat` | `lohnmonat_geschlossen` / `lohnmonat_geschlossen_ab` |
| `state:buero` | ligne (par `id`) : `datum[0..7]` (ancien ou nouveau) | verrou Büro : `state:bueroabschluss[monat]` présent, `status ≠ "offen"` (`buero_kv_monat_geschlossen`, = `buero.js#monatGeschlossen`) |
| `state:lohnsonderfall` | clé `<nom>\|JJJJ-MM-TT` | `lohnmonat_geschlossen` |

« Touche » = une entrée de ce mois naît, disparaît ou change (Rücknahme, Papierkorb, geprüft compris) ; l'écran
réécrit la valeur ENTIÈRE, seule la différence est jugée : les entrées inchangées d'un mois clos passent.
`lohnmonat_geschlossen` est la source existante (L-D6 20261107152900, logement 20261111421600) :
`state:monatsabschluss[monat].status = "geschlossen"` ou `monatsabschluesse` (kanal baustelle). Aucune seconde vérité.

**Refus** : SQLSTATE `42501` (comme `trg_17_lohndroits_lohnabzug_monat` et `trg_17_unterkunft_monat_garde`) :
- paie : `Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen`
- Büro : `Büro-Monat 2026-10 ist geschlossen — zuerst den Büro-Monat wieder öffnen`

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`, mesuré au banc)
- Écrivent réellement les 5 clés aujourd'hui : **master, chefin, lohn**. Avec EIN ils perdent l'écriture d'un mois
  clos hors des portes de l'app — et le geste « AZK Vormonat (h) » de NachweisTab sur un mois clos (L23), que l'app
  fait aujourd'hui sans garde : avec EIN il reçoit 42501 (l'écran ne le dit pas encore, faute client L24).
- teamleiter, einsatzleiter : reçoivent aujourd'hui « ok » sans que rien ne soit écrit (garde antérieure) ; inchangé.
- Les autres profils et le Mitarbeiter : déjà refusés, même code qu'AUS.
- Les mois ouverts : rien ne change.

## Qui écrit légitimement dans un mois clos — et passe
- **Le Lohn qui rouvre le mois** (Abschluss « Monat wieder öffnen » / Büro « Monat öffnen ») : le mois rouvert passe (banc).
- **Le renommage** (`mitarbeiter_umbenennen`, et son repli client `sonderfallNamen.js`) : recopie du Sonderfall sous le
  nom neuf, même jour, valeur identique → passe (banc : même résultat qu'AUS).
- **Le serveur** : migrations et tâches sans claims, `service_role` → passent (banc).
- Une « correction admin » (master) dans un mois clos : refusée comme pour tous — l'app la refuse déjà ; chemin : rouvrir.

## Allumer
```sql
update public.app_config set value = value || '{"lohn.monat_geschlossen_serveur": "ein"}'::jsonb where key = 'read_from';
select public.lohn_monat_geschlossen_serveur_an();   -- attendu : true
```
Ordre : migrations staging → migrations prod → interrupteur staging → observation → interrupteur prod.
Avant : livrer la garde client de L23/L24 (sinon le refus de l'AZK Vormonat se tait à l'écran).

## Observer (lecture seule)
- Erreurs 42501 sur ces clés dans les journaux PostgREST : attendues seulement pour des gestes sur mois clos.
- `select public.dokumente_probe_paritaet()` : `fehlt` et `zuviel` vides.

## Retour
```sql
update public.app_config set value = value - 'lohn.monat_geschlossen_serveur' where key = 'read_from';
select public.lohn_monat_geschlossen_serveur_an();   -- attendu : false
```
Immédiat, sans deploy (banc « retour AUS »). ROLLBACK complet : en-têtes des deux migrations.

## Limites connues
- Un Sonderfall recopié à l'identique sous un AUTRE nom le même jour passe (c'est la forme du renommage).
- Le compte Büro de l'AZK (`<maId>|buero|<monat>` dans state:nachweis) suit la clôture de la PAIE, comme
  `azk.js#monatZu` ; les lignes `state:buero` suivent le verrou Büro, comme `buero.js#wennOffen`.
- `state:buerokonfig` (Konditionen) n'est pas couvert (non daté : L04).
- Banc `hygiene-base/c-eventlog` ⑤ : `app_state` passe de 76 à 78 déclencheurs, nommés.
