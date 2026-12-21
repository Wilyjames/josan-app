# Interrupteur · porte `e42_42` (app_state_c15_schalter) — 9 tables miroir du KV : écriture par le déclencheur seulement

M2.s-droits, S-DROITS-02, 11.11.2026. Migration `20261111424200_m2_droits_spiegel_nur_trigger.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod.

## Pourquoi
`ma_dokumente`, `dokument_typen`, `urlaub_konto`, `medizinisch_zugriffe`, `ma_verfuegbarkeit`, `einsatz_kontrollen`, `psa_quittungen`, `wochenplan_versand` et `bestaetigung_erinnerungen` sont des MIROIRS d'app_state (colonne `kv_version`). Leurs déclencheurs SECURITY DEFINER (`kvs_*`, `uebernahme_*`) les remplissent. Le client n'y écrit jamais.
Leurs policies `ALL` laissent pourtant un profil qui porte le droit nommé (dokumente.write, urlaub.write, presence.write, durchfuehrung.write, plan.anlegen, plan.write) écrire et **supprimer** des lignes par REST. Mesuré : DELETE = toutes les lignes pour Admin, GF, Teamleiter, Einsatzleitung, Verwaltung selon la table (matrice `docs/PREUVES-1111/MATRICE-RLS-1111.md`). Effet : le miroir diverge du blob sans bruit, et une suppression ne laisse aucune trace.

## Porte EIN
Trois policies restrictives par table (insert, update, delete) refusent l'écriture directe d'`authenticated`. La lecture ne change pas. Les déclencheurs remplissent le miroir comme avant : le banc `src/__tests__/m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js` écrit les clés par app_state et voit les lignes miroir.

## Avant de basculer
Rien à compter : l'app n'emprunte pas ce chemin. Contrôle en staging : Verfügbarkeit d'un MA, une pièce de Personalakte, une Präsenz-Kontrolle. L'écran se met à jour et la table miroir aussi.

## Preuve EIN (T17, M2.t-serveur, 12.11.2026)
Banc `src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js` (monde de la matrice RLS, droits de PRODUCTION, 19 comptes). Il recalcule cette liste à chaque passage et échoue si elle diverge de la fiche. Ce sont les comptes dont l'écriture REST directe (insert, update ou delete) sur une table miroir se ferme à EIN :
- `chefin` : `bestaetigung_erinnerungen`, `einsatz_kontrollen`, `ma_verfuegbarkeit`, `medizinisch_zugriffe`, `psa_quittungen`, `wochenplan_versand`
- `einsatzleiter` : `bestaetigung_erinnerungen`, `einsatz_kontrollen`, `psa_quittungen`, `wochenplan_versand`
- `fuhrpark` : `bestaetigung_erinnerungen`
- `kraftstoff` : `bestaetigung_erinnerungen`
- `lnb` : `bestaetigung_erinnerungen`
- `master` : `bestaetigung_erinnerungen`, `dokument_typen`, `einsatz_kontrollen`, `ma_dokumente`, `ma_verfuegbarkeit`, `medizinisch_zugriffe`, `psa_quittungen`, `urlaub_konto`, `wochenplan_versand`
- `material` : `bestaetigung_erinnerungen`
- `teamleiter` : `bestaetigung_erinnerungen`, `einsatz_kontrollen`, `ma_verfuegbarkeit`, `psa_quittungen`, `wochenplan_versand`
- `verwaltung` : `dokument_typen`, `ma_dokumente`, `ma_verfuegbarkeit`, `medizinisch_zugriffe`, `psa_quittungen`, `urlaub_konto`

Rien d'autre ne change : la lecture reste identique pour les 19 comptes, et anon ainsi que les comptes sans droit n'écrivaient déjà pas. Côté client : le banc ne trouve aucun `from("<miroir>").insert/update/upsert/delete` dans `src/` (hors bancs). L'app n'emprunte donc aucun de ces chemins.

## Contrôle en lecture seule pour A (staging, puis prod)
Avant EIN, puis 24 h après : les miroirs suivent leur blob. La porte n'ouvre aucune perte, elle ferme seulement les écritures hors déclencheur.
```sql
select tuer, scharf from public.app_state_c15_schalter where tuer = 'e42_42';
select count(*) as fehler_24h from public.kv_spiegel_fehler where am > now() - interval '24 hours';
```

## Basculer / retour
```sql
update public.app_state_c15_schalter set scharf = true  where tuer = 'e42_42';   -- EIN
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_42';   -- retour, effet immédiat
```
