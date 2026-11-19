# `kraftstoff:tag_absage_grund_1119` — le refus d'un jour porte son motif

**État livré : AUS.** Train 45, T45.2 (HF3.c). Demande du propriétaire du
16.11.2026 (16:20Z) ; option laissée « pour plus tard » par HF3.b
(`docs/schalter/kraftstoff-tage-vor-annehmen.md`).

## Le constat

Depuis le 09.11 (cs4n, `FreigabeFahrten`) le Kraftstoff-Manager peut n'accorder
qu'une partie d'une Tank-Anfrage multi-jours. `annehmen` écrit les jours
**accordés** (`fahrtenFreigegeben`) ; le jour **non** accordé tombait en
silence. Le Mitarbeiter lisait « Freigegeben für : Mo 09.11. » sans savoir
qu'un autre jour avait été refusé, ni pourquoi.

## Ce que la clé commande

| | Kraftstoff-Manager | Porte `annehmen` + serveur | Mitarbeiter |
|---|---|---|---|
| **AUS** | le formulaire d'aujourd'hui | comme aujourd'hui : aucun champ neuf écrit, même si l'appel en porte un ; le déclencheur rend la main tout de suite | cloche et écrans d'aujourd'hui |
| **AN** | sous `FreigabeFahrten`, un champ « Grund » par jour décoché (même état `wahl`) | chaque jour demandé et non accordé a son motif, sinon refus ; champ `fahrtenAbgesagt` = `[{ schichtId, grund }]` | la cloche ajoute « Abgesagt: Di 10.11. — Grund: … » ; « Meine Anfragen » et la Tank-Karte montrent chaque jour refusé avec son motif |

## La règle (une seule : `src/modules/kraftstoff/tagAbsage.js`, recopiée par le SQL)

1. un motif ne vise qu'un jour de l'Anfrage ;
2. jamais un jour accordé ;
3. un jour au plus une fois ;
4. un motif est un texte non vide (blancs retirés), de 300 signes au plus ;
5. chaque jour demandé et non accordé a son motif ;
6. (serveur) pas de jours refusés sans Freigabe — le refus total, c'est « Ablehnen ».

Le serveur ne juge que les **décisions qui changent** (entrée dans un statut
accordé, ou `fahrtenFreigegeben` / `fahrtenAbgesagt` modifiés). Une Freigabe
partielle muette d'avant l'allumage n'est jamais rejugée.

## Fichiers

- `src/modules/kraftstoff/tagAbsage.js` — la clé, la règle, la lecture.
- `src/modules/kraftstoff/repository.js` — `annehmen` (même nombre de lignes).
- `src/modules/kraftstoff/components/TagAbsageGruende.jsx` (neuf) et
  `LeitstandAnfragen.jsx` — le champ par jour, monté clé AN.
- `src/modules/kraftstoff/components/MeineAnfragen.jsx`, `src/modules/maB3/TankMa.jsx` — la lecture du Mitarbeiter.
- `supabase/migrations/20261119100900_kraftstoff_tag_absage_grund.sql` (numéro attribué par M6, dernière du train 45),
  déclencheur `trg_12_fuelreq_tag_absage` (23514).

## Bancs

- `src/modules/kraftstoff/__tests__/t45-tag-absage.test.js` — la porte client, AUS et AN, la cloche.
- `src/__tests__/t45-tank-tagesabsage/tag-absage-pglite.test.js` — la garde serveur, AN et AUS, donnée d'avant.
- `src/__tests__/t45-tank-tagesabsage/tag-absage-r9-browser.test.jsx` — les écrans à 390 et 1280 px.

## Allumage

1. Poser la migration (staging, puis prod) : rien ne change tant que la clé est AUS.
2. `read_from["kraftstoff:tag_absage_grund_1119"] = "an"` : client et serveur ensemble.

## Retour arrière

Retirer la clé de `app_config.read_from` (ou une autre valeur que `an`). Les
motifs déjà écrits restent dans `state:fuelreq` et ne sont plus montrés. La
migration se retire par son bloc ROLLBACK.
