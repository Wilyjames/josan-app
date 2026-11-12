# Interrupteur · `fuhrpark:protokoll_datum` — le protocole véhicule daté après coup (T08)

M1.ba-13, 12.11.2026. Concept : `travail/concepts/T08.md` (bus coord/bus-1111), validé par le propriétaire.
Migration : `supabase/migrations/20261112990000_t08_fuhrpark_protokoll_datum.sql` (**NOM PROVISOIRE**, numéro demandé
à A ; relecture A.mig). **Standard AUS.**

## Clé
`app_config.read_from["fuhrpark:protokoll_datum"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue côté app par `src/modules/fuhrpark/protokollZeit.js` → `protokollDatumAn()`, côté serveur par
`public.fuhrpark_protokoll_datum_an()`.

## AUS (défaut) = aujourd'hui, mot pour mot
- La feuille `FahrzeugProtokollSheet` n'a pas de champ de plus ; `protokollAnlegen` ignore un `zeitpunkt` envoyé ;
  la pièce porte `ts` = maintenant, comme avant (banc ③).
- Le déclencheur `trg_17_fuhrpark_protokoll_datum` rend la ligne sans la regarder.

## EIN
- **Champ « Zeitpunkt der Übergabe »** (datetime-local, heure de Berlin). Vide = maintenant : rien n'est envoyé, le
  protocole est celui d'aujourd'hui (aucune règle nouvelle ne le juge).
- Rempli : **futur refusé** (marge 5 min), **passé de plus de 15 min : motif obligatoire** (≥ 5 signes),
  **aucun chevauchement** avec un autre détenteur (règle dans l'en-tête de `protokollZeit.js`, la même au serveur),
  kilométrage rangé entre le protocole d'avant et celui d'après.
- La pièce porte `ts` (heure de **saisie**) **et** `zeitpunkt` + `zeitpunktGrund` (heure **déclarée**) ; la ligne du
  Verlauf (`fahrzeug_uebernommen` / `fahrzeug_zurueckgegeben`) porte `zeitpunkt`, `erfasst` et `zeitpunktGrund`.
- Un protocole antidaté qui **n'est pas le dernier** du véhicule raconte le passé : la Zuordnung d'aujourd'hui ne
  bouge pas (banc ④). S'il est le dernier, la Zuordnung suit comme aujourd'hui (elle commence à la date du jour).
- Serveur : tout protocole nouveau (ou dont `zeitpunkt` change) qui porte `zeitpunkt` est rejugé ; refus = 42501 avec
  le motif. Un protocole sans `zeitpunkt` n'est jamais jugé par ce déclencheur.

## Qui perd / gagne quoi
- **Gagne (EIN)** : Fuhrpark et Mitarbeiter (QR) — dater la remise réelle.
- **Personne ne perd un droit.** EIN refuse des données impossibles (futur, chevauchement), comme l'écran.

## Bancs
- `src/modules/fuhrpark/__tests__/t08-protokoll-datum.test.js` (11) : ① date passée acceptée, deux heures gardées ;
  ② futur / sans motif / chevauchement refusés ; ③ AUS = aujourd'hui ; ④ la Zuordnung ne bouge pas.
- `src/__tests__/t08/fuhrpark-protokoll-datum-pglite.test.js` (5) : sans la migration tout passe ; AUS = avant ;
  EIN = la matrice (date passée ok, futur / sans motif / chevauchement / km → 42501).

## Basculer (A seul, staging d'abord, après la pose de la migration)
```sql
update public.app_config set value = value || '{"fuhrpark:protokoll_datum":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'fuhrpark:protokoll_datum' where key = 'read_from';
```
Les protocoles déjà datés gardent `zeitpunkt` (on n'efface rien) ; sous AUS, les lecteurs d'aujourd'hui lisent `ts`.
