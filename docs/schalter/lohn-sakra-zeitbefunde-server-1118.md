# Interrupteur `lohn:sakra_zeitbefunde_server_1118` — state:zeitbefunde : le Mitarbeiter ne reçoit plus les détails de ses collègues (18.11.2026, HOTFIX)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:sakra_zeitbefunde_server_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_sakra_zb_an()` (migration `20261118150000_lohn_sakra_zeitbefunde_server.sql`). Interrupteur SERVEUR. **Seul M6 allume.** Staging d'abord.

## Pourquoi
Mesure du 18.11 : la spec de `state:zeitbefunde` (md5 `9bdd62bd1b5a3538c797622d9cce3088`) n'a pas de part « ma » ; `app_state_eigen_lesen` servait à toute session Mitarbeiter (donc à la vue Sakra) toutes les entrées de tous les collègues moins les cents : catégorie, texte, motif, nom, heure, version, Beleg, Nachtrag, pastilles « gesehen ». `lohn:sakra_abrechnung_knapp_1118` ne les cachait qu'à l'écran.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Spec intacte (md5 ci-dessus) ; valeur servie identique à l'octet pour les 16 comptes. | Session MITARBEITER seulement (part « ma » ajoutée à l'exécution, la ligne de spec ne change pas) : ① SES entrées, entières moins les cents — identité par le NOM replié (`app_state_ma_namensschluessel`, nom de l'entrée ou part « \|p: » de la clé), jamais par maId, égalité stricte ; ② les entrées de SON ÉQUIPE (ort = un Block-Tag où il est planifié, `app_state_ma_zelle_eigen` par le nom seul) réduites à sid, tag, person.name, ort, quellen.*.kanal et, par correction, id, art, feld, minuten, vorschlagMinuten, abweichungMinuten, zurueckgenommen (vrai/null) ; ③ rien d'autre. Bureau (15 profils Dispo) inchangé. Écriture (Meldung du Sakra) : `app_state_ma_einblenden` remet tout ce que le MA n'a pas vu ; la règle MA (karte / ort_team) juge comme avant. | lecture fermée (serveur) — aucun calcul ne change | `src/__tests__/lohn-1117/sakra-zeitbefunde-server-pglite.test.js` |

Chemin tables (`kvs:zeitbefunde = tables`) : la table `zeitbefunde` (RLS) et `kvl_zeilen` restent fermées au MA ; la porte est `app_state_eigen_lesen` (banc, critère 6).
Effet de bord connu : le projecteur « zeitbefunde » du lot L 8 (désarmé) suit cette vue tant que la clé est AN.

## Avant de basculer (lecture seule)
```sql
select md5(spec::text) from public.app_state_eigen_spec where grundschluessel = 'state:zeitbefunde';   -- 9bdd62bd1b5a3538c797622d9cce3088
select strpos(pg_get_functiondef('public.app_state_eigen_spec_von(text)'::regprocedure), '20261118150000 sakra_zb') > 0 as greffe;
```
## Basculer
```sql
update public.app_config set value = value || '{"lohn:sakra_zeitbefunde_server_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : compte Mitarbeiter avec vue Sakra — son équipe du jour, heures visibles, Meldung qui s'écrit ; compte Lohn et bureau — tout est là.
Retour en arrière : supprimer l'entrée. Retrait complet : ROLLBACK écrit dans la migration.

## Correctifs du train suivant — migration NEUVE `20261118150200_lohn_sakra_zb_korrektur.sql` (150000 et 150100 inchangées)
- `nullif(btrim(p_name), '')` : un nom vide ou blanc rend `{}` (avant : un nom `''` rendait « siennes », entières, les entrées sans nom ; aucun compte d'aujourd'hui n'y passe, `app_state_ma_akte` rend null).
- R-z2 : la part `|p:` de la clé ne décide que si l'entrée ne porte AUCUN nom (`person.name` absent ou blanc) ; sinon seul `person.name` décide (avant : la clé seule rendait entière l'entrée d'un autre nom). Chemin « clé seule » au banc : sans `person.name`, `|p:<mon nom>` → mienne entière, `|p:<autre>` → pas mienne.
- **Réserve R-z3 (décision M6, variante)** : une session MA dont l'akte n'a PAS de nom (`app_state_ma_akte().ma_name` null) reçoit `{}` sous AN — même pas ses propres entrées (sous AUS, le lot L les lui montre par `person.maId`). Jugé juste par M3.paie ; figé au banc. Le rendu par `ma_id` viendra avec le ticket ma_id, à part.
- Banc : `src/__tests__/lohn-1118/sakra-zb-korrektur-pglite.test.js`.
