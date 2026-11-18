# Interrupteur `lohn:sakra_zeitbefunde_server_1118` — les détails de décompte de `state:zeitbefunde` fermés au serveur (18.11.2026, HOTFIX)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:sakra_zeitbefunde_server_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_sakra_zeitbefunde_server_an()` via `public.app_state_spec_recht('zeitbefund.details_lesen_1118')` (migration `20261118150000_lohn_sakra_zeitbefunde_server.sql`). Interrupteur SERVEUR.
**Seul M6 allume.** Ordre : migration posée (AUS : rien ne change), staging, puis prod.

## Pourquoi
Mesure LOHN du 18.11 : `state:zeitbefunde` n'a pas de part « ma » ; `app_state_eigen_lesen` sert à tout compte Mitarbeiter (donc à la vue Sakra de MaPlan) TOUTES les entrées de TOUS les collègues moins les cents : catégorie, texte libre, motif, nom, heure, version, Beleg, Nachtrag, nom et commentaire des pastilles « gesehen ». `lohn:sakra_abrechnung_knapp_1118` ne les cache qu'à l'écran.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| La règle neuve de la spec est sautée pour tous : valeur servie identique, à l'octet (16 comptes). | Un compte SANS `zeitbefund.select` reçoit chaque `korrekturen[]` sans `kategorie`, `text`, `beleg`, `akteur`, `ts`, `version`, `mindestGrund`, `nachtrag.grund/von/ts`, `gesehen.von/kommentar`, `gesehenVon.*.von/kommentar`, `zurueckgenommen.von/grund`. Restent : minutes, Vorschlag, écart en minutes, `art`, `feld`, `id`, `rolle`, la pastille (rôle, heure), le mois du Nachtrag, l'existence du retrait. Comptes concernés (banc, droits de prod) : Mitarbeiter (Sakra), unterkunft, fahrgemeinschaft, projektmanager, kraftstoff, fuhrpark, material. Inchangés : master, chefin, teamleiter, einsatzleiter, lohn, lnb, qm, verwaltung, statistiker. À l'écriture (Meldung du Sakra, map entière renvoyée), `app_state_eigen_ohne` REMET les champs cachés depuis la valeur du serveur : aucun champ de collègue perdu. | lecture fermée (serveur) — aucun calcul ne change | `src/__tests__/lohn-1117/sakra-zeitbefunde-server-pglite.test.js` |

À savoir : le Mitarbeiter ne voit plus non plus ces détails sur SES propres entrées (la règle porte sur toutes les entrées ; les clés de `state:zeitbefunde` ne sont pas des identifiants de compte). L'option « part ma » du lot L 8 (ne lire que les siennes) reste hors de ce lot : elle couperait la vue d'équipe du Sakra.

## Avant de basculer (lecture seule)
```sql
select value ? 'lohn:sakra_zeitbefunde_server_1118' as schon_da from public.app_config where key = 'read_from';
select x from public.app_state_eigen_spec s, jsonb_array_elements(s.spec -> 'ohne') x where s.grundschluessel = 'state:zeitbefunde';
```
## Basculer
```sql
update public.app_config set value = value || '{"lohn:sakra_zeitbefunde_server_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : compte Mitarbeiter avec vue Sakra — la colonne de décompte montre les heures, la Meldung s'écrit ; compte Lohn — tout est là.
Retour en arrière : supprimer l'entrée (la règle redevient inerte). Retrait complet : voir le ROLLBACK de la migration.
