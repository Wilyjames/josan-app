# `read_from["verlauf:lohn_verdeckt_kv_1122"]` — le journal KV ne rend plus le Fixgehalt à qui ne lit pas la paie

M8, nuit du 22.11.2026 (défaut n°794 du relevé E2 ; c'est de la PAIE : OUI de M3 avant tout push). Clé **SERVEUR**
(aucun client ne la lit). Migration : `supabase/migrations/20261122110000_g10_eventlog_kv_maske.sql` ; inverse :
`supabase/rollback/20261122110000_g10_eventlog_kv_maske_inverse.sql`. Banc :
`src/__tests__/g10-eventlog-kv-1122/g10-eventlog-kv-maske-pglite.test.js` (`G10KV_ROT=1` : le banc rouge avant).

## Le défaut

Sous `read_from["verlauf:lohn_verdeckt"] = "an"` (20261112431350, `verlauf_lohn_maske_anwenden`), avec ou sans n° 26
(`verlauf:lohnsatz_maske`), la ligne `buero_kondition` (Fixgehalt) et sa Richtigstellung sortent encore à
**teamleiter** et **qm** par la lecture KV du journal : les tranches `app_state` `state:eventlog_tag_*` (et
`state:eventlog`, `state:eventlog_archiv_tag_*`), jugées par `app_state_lesbar` — policy `app_state_lesen`,
`app_state_praefix_lesen` (le chemin du client pour les tranches), `kv_tabellen_lesen` et toute RPC qui l'appelle.
431350 ne ferme que la policy d'`event_log` et les 4 RPC du Verlauf.

Mesuré au PGlite (droits de prod) : seuls master, chefin, teamleiter et qm lisent ces tranches ; lohn n'en lit aucune
(il lit la ligne par le Verlauf, `verlauf_seite`).

## Ce que fait la clé

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | la lecture d'aujourd'hui, octet pour octet, chaque compte, chaque chemin (banc ②) |
| `"an"` | une tranche du journal KV qui porte une ligne de Fixgehalt ou sa Richtigstellung n'est plus lisible par une session connectée sans `lohn.betraege_lesen` (hors session MA) — en prod : teamleiter et qm |

La ligne de Fixgehalt, mot pour mot `src/modules/verlauf/lohnMaske.js` : `aktion` dans `GEHALT_AKTIONEN`
(`buero_kondition`, `buero_kondition_entfernt`), ou sa Richtigstellung (`korrigiertGehalt` : `eintrag_richtiggestellt`,
`details.vorher.aktion` ou `details.korrigierteAktion` dans `GEHALT_AKTIONEN`). Une valeur qui nomme `buero_kondition`
sans se lire comme un tableau JSON : cachée (prudence). `buero_kondition_wiederverwendet` (sans montant) : n'ouvre rien,
ne ferme rien.

**La tranche entière, pas les lignes** (décision du propriétaire du 12.11 : la prod cache la ligne de paie entière).
Filtrer les lignes dans la valeur serait dangereux : le client relit une tranche puis la réécrit entière
(`src/lib/verlauf.js`, rotation de `logEreignisKv`) ; une valeur filtrée réécrite effacerait la ligne de paie. Une
tranche refusée ne se réécrit pas : l'UPDATE REST ne la voit pas, l'upsert est refusé (42501) et le client passe à
la table (`kvJournalVerweigert`) — banc ④.

Inchangés : master, chefin, lohn (`lohn.betraege_lesen`), tous les autres comptes, les sessions MA, service_role et
les tâches sans session (`auth.uid()` nul), les tranches sans Fixgehalt (aussi pour TL et QM), toute clé hors
`state:eventlog*`, `event_log` et les 4 RPC (431350). Indépendante de `verlauf:lohn_verdeckt` : la clé seule suffit.

## Allumer (staging d'abord)

```sql
update public.app_config set value = value || '{"verlauf:lohn_verdeckt_kv_1122":"an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat)

"aus" par UPDATE — **jamais de retrait de clé** (n°1065e, M3 8qz9 / M8.ctrl 7zyl). Seule "an" allume.

```sql
update public.app_config set value = value || '{"verlauf:lohn_verdeckt_kv_1122": "aus"}'::jsonb where key = 'read_from';
```

Retour complet : jouer l'inverse (la greffe à l'envers, puis `verlauf_kv_fix_verdeckt_1122` retirée ; `app_state_lesbar`
revient à sa définition prod, à l'octet : md5 PGlite `af411fa0e2b80d4e9eb7d78acd64a297`).
La migration est une GREFFE sur la définition en place (une ancre sur une seule ligne, comptée ; marqueur
« 20261122110000 g10kv »), comme n°81 (20261122080000) : une copie du corps effacerait le geste d'un autre lot sur la
même fonction. Droits de `app_state_lesbar` inchangés ; la fonction neuve n'est exécutable que par service_role.
Règle du propriétaire : retrait d'accès = derrière un interrupteur AUS ; ne ferme jamais par défaut.
