# Interrupteur `antraege:motiv_nur_entscheider` — le motif d'un Antrag reste à son auteur et à son décideur

17.11.2026, DIAG, décision de M6 (suite du hotfix `komm:alle_sehen`). SERVEUR, migration
`supabase/migrations/20261117100000_antraege_motiv_nur_entscheider.sql`. Aucun changement côté client.

## Ce que fait l'interrupteur
- AUS (défaut, clé absente) : chaque lecture et chaque écriture de `state:antraege` comme avant, à l'octet
  (banc ⓪ : comparé à la lecture faite AVANT de jouer la migration, pour les 15 profils, avec et sans « eigene »).
- EIN (`'an'` dans `app_config.read_from`) : une demande d'un AUTRE (pas la sienne : `maId` de sa fiche,
  sinon son nom) perd son motif — `detail`, `grund`, `kommentar`, `begruendung`, `text`, `thema`, `notiz`,
  `fileId`, `fname`, `dateien`, `rueckfrage`, `antwort` — quand le profil ne la décide pas :
  - `urlaub` sans `sonder.antrag_urlaub` ;
  - `gespraech` et `sonstige` sans `sonder.antrag_sonstige`.
  Qui, quand, typ, statut restent (Plan, Bilanz, absences inchangés). Krank, Vorschuss, Tausch : règles d'avant.

## Qui perd quoi (droits de production, `supabase/baseline/rollenrechte-produktion.json`)
| profil | Urlaub d'un autre | Gespräch / Sonstige d'un autre |
|---|---|---|
| administrator, geschaeftsfuehrung, teamleiter | motif | motif |
| lohn, verwaltung | motif | **sans motif** |
| einsatzleiter, qualitaetsmanagement, ln_manager | **sans motif** | **sans motif** |
| les 7 autres profils sous « eigene » (prod) | liste courte déjà (431180) | liste courte déjà |

## Écriture
Même modèle que la règle Krank (040770 + « durch » de 020700) : un champ caché ABSENT d'une écriture reprend
la valeur du serveur (rien ne se perd, banc ③) ; ENVOYÉ, il est gardé et jugé par `trg_17` sous projection
armée (prod : `feld_scharf`), donc la Zeiterfassung qui inscrit une absence avec un `grund` passe (banc ④).

## Mécanisme
Les trois règles « ohne » ont pour droit un JETON, `antraege.motiv_urlaub` ou `antraege.motiv_sonstige` (pas une
permission). `app_state_lese_recht` le confie à `antraege_motiv_recht(typ)`, dont la PREMIÈRE instruction est la
garde `read_from` : vrai tant que l'interrupteur n'est pas `'an'` (règle sautée partout, lecture et écriture) ;
sinon `authorize('sonder.antrag_urlaub' | 'sonder.antrag_sonstige')`. La spec ne nomme aucun `sonder.*` : la mesure
du Rechte-Editor (banc c15-e21, ①c) ne les compte « contrôlés par le serveur » qu'avec l'interrupteur `'an'`.
Toute autre chaîne : `app_state_lese_recht` répond comme `20261027040010`.

## Ordre
Staging d'abord : jouer la migration (AUS, sans effet), allumer, contrôler la lecture d'un profil
einsatzleiter et d'un profil verwaltung, puis la prod.

```sql
update public.app_config set value = value || '{"antraege:motiv_nur_entscheider": "an"}'::jsonb where key = 'read_from';
-- retour :
update public.app_config set value = value - 'antraege:motiv_nur_entscheider' where key = 'read_from';
```
Effet immédiat côté serveur (lecture suivante).

## Banc
`src/__tests__/antraege-motiv-1117/motiv-nur-entscheider-pglite.test.js` — rouge sans la migration (⓪ ①).
