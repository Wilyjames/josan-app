# Interrupteur · La loi sur le temps de travail (ArbZG) bloque l'écriture du plan · `read_from["planung:arbzg_streng"]`

> M1.ba-01, 12.11.2026, d'après les branches `a/t37-1112` @146762e693 (T37) et `a/t37b-1112` @e330f3aa45 (T37b, extension).
> T37 et T37b partagent **la même clé** : une seule fiche.
> Migrations `20261112402110_t37_arbzg_streng.sql` et `20261112402180_t37b_arbzg_ausnahme_recht_server_frei.sql`.
> Code :
> - `src/lib/arbzgSchreiben.js` (neuf) ;
> - `src/data/repositories/planung.js:847` et `:1555` (remplacées sur place) ;
> - `src/lib/rechteKatalog.js` et `scripts/w4/rechte-saat.mjs` (T37b).
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
Le contrôle ArbZG n'était qu'un avertissement : un plan pouvait poser plus de 10 h par jour ou moins de 11 h de repos, et l'écriture passait. T37 a été validé par le propriétaire le 12.11 à 07:30Z.

## 2. Valeur
| `app_config.read_from ->> 'planung:arbzg_streng'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : l'app d'aujourd'hui. Côté client, aucun import et aucune attente. Côté serveur, la clause WHEN des déclencheurs ne met rien en file. `arbzg_ausnahme_setzen` refuse (55000). |
| `"an"` | **AN** : voir le détail ci-dessous. |

Sous AN :
- **Ce qui refuse** : toute écriture de la semaine qui **change** une personne et un jour, et dont le constat est `verweigert` (plus de 10 h par jour, moins de 11 h de repos).
- **Ce qui ne refuse pas** : la moyenne 8–10 h et la nuit (« nicht bewertet ») restent des avertissements. Une infraction déjà présente que le geste ne touche pas ne bloque pas l'écriture d'un autre Kasten.
- **L'exception** : elle passe par le droit **`sonder.arbzg_ausnahme`** (standard `["chefin"]`, jamais retiré au master). Elle est tracée au journal (`arbzg_ausnahme` : motif, base légale, règles) et dans la table `arbzg_ausnahmen`.

## 3. Où
- **Client** : `arbzgSchreibTor` dans `wocheAblage.ablegen` (`planung.js:847`), le point commun de toute écriture de la semaine (KV, dual, tables).
- **Serveur, déclencheurs** : des déclencheurs **différés** sur `zuweisungen` (insert, ou update de personne) et sur `schichten` (datum, von, bis, status), sur les seules lignes changées.
- **T37b, écritures exemptées** (`arbzg_tor_faellig()` dans le WHEN, évalué à l'écriture de la ligne) :
  - `josan.intern = 'on'`, c'est-à-dire les miroirs du plan ;
  - `pg_trigger_depth() > 0` ;
  - les claims service_role.
  - L'écriture du plan par l'app (miroir KV) est donc jugée par la porte client. Le serveur juge les écritures REST directes.
- **Lecture de la trace** : la policy `arbzg_ausnahmen_lesen` accepte `hat_recht('sonder.arbzg_ausnahme')` ou `hat_recht('sonder.vollzugriff')`. Un Dispo sans le droit ne lit plus rien.
- **Aucun DELETE.** Aucun droit n'est retiré : le droit est **ajouté** au catalogue, et `geschaeftsfuehrung` est semé au premier passage.

## 4. Allumer et revenir
1. Poser 402110 puis 402180, en staging puis en prod.
2. Déployer le client.
3. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"planung:arbzg_streng":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'planung:arbzg_streng' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : le plan s'écrit comme avant. Les traces d'exception restent en lecture seule : elles ne sont jamais retirées.

Restes nommés :
- aucun écran ne pose encore l'exception (`arbzgAusnahmeVormerken` ou la RPC) ;
- le refus ne s'affiche que par le message d'erreur d'écriture ;
- le serveur compte la durée brute, sans pause, comme `arbzgMessung`.

## 5. Bancs
- `npx vitest run src/lib/__tests__/t37-arbzg-schreiben.test.js src/lib/__tests__/t37-arbzg-streng-server-pglite.test.js src/lib/__tests__/t37b-arbzg-recht.test.js src/lib/__tests__/t37b-arbzg-server-frei-pglite.test.js`, sur la tête T37b : **35/35** (13 + 7 + 4 + 11, rejoués le 12.11 sous le piège, N=0).
- Sans les correctifs, d'après les rapports :
  - T37 : 3 rouges (12 h refusé, exception tracée, ligne) ;
  - T37b : le monde `ohne` est rouge sur 11 ; avec les fichiers d'origine, 3 rouges sur 4.
- Preuve par profil : oui. Un TL avec le droit passe ; un EL sans le droit ne lit pas la trace (banc T37b).
