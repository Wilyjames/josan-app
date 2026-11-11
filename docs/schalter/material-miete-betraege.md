# Interrupteur · Mietmaterial : montants seulement aux profils d'argent · `app_state_lesematrix['state:material'].scharf`

> M2.s-flotte, 11.11.2026, branche `m2/s-flotte-1111`. Migration `20261111422000_s_flotte_miete_betraege_nur_geldprofile.sql`.
> Faute S-FLOTTE-01. **Ce document ne bascule rien.** Seul A bascule, staging d'abord, après preuve.

## 1. La faute
L'écran (`src/modules/material/miete.js:330`, `MIETE_GELD_ROLLEN`) ne montre les euros de la Miete qu'à cinq profils :
Administrator, Geschäftsführung, Lohnbuchhaltung, Materialwirtschaft, Einsatzleitung. Le serveur, lui, envoie la ligne
`state:material` entière aux 15 profils Dispo : `miete[].preis`, `miete[].endkosten`, `miete[].nebenkosten[].betrag`,
et les mêmes montants dans `audit[].vorher/nachher` des gestes de Miete. Décision n°34 : aucun montant de Miete à un profil de plus.

## 2. Valeur
| `scharf` | Effet |
|---|---|
| `false` (posé par la migration) | **AUS** : lecture identique à aujourd'hui pour les 16 rôles (banc ②) |
| `true` | **AN** : les 10 profils hors `lohn.select|material.katalog.write` ne lisent plus la ligne ; leur part (`app_state_eigen_lesen`) est la ligne moins les montants de Miete. Le Mitarbeiter : inchangé. |

`lohn.select|material.katalog.write` = exactement `MIETE_GELD_ROLLEN` sur `supabase/baseline/rollenrechte-produktion.json` (banc ⑤).

## 3. Ce qui reste vrai quand AN
- Qui écrit `state:material` aujourd'hui (master, chefin, teamleiter, einsatzleiter, fuhrpark, verwaltung, material) écrit encore,
  par `app_state_eigen_schreiben` ; les montants cachés sont remis depuis la valeur du serveur (banc ④).
- Personne ne perd de droit d'écriture ; personne n'en gagne.
- **Condition avant AN** : le client doit lire `state:material` par la part (`src/lib/kvEigen.js` `EIGEN_SCHLUESSEL` contient déjà `state:material`) ;
  la porte par ligne `kv_zeilen_setzen` refuse un compte qui ne lit que sa part (`app_state_zeile_nur_teil`) : à vérifier
  sur staging avec `schreib_zeile.material = "ein"` que le Teamleiter retombe sur le blob (`ZEILE_BLOB`) sans perte.

## 4. Basculer et revenir (A seul, SQL propriétaire)
```sql
update public.app_state_lesematrix set scharf = true  where grundschluessel = 'state:material';   -- AN
update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:material';   -- retour AUS
```
Preuve : `npx vitest run src/__tests__/m2-s-flotte/s-flotte-01-miete-betraege-pglite.test.js` (6 tests).

## 5. Avenant S-FLOTTE-08 (20261111422200) — l'état de la Kaution
Décision Mietmaterial (complément adopté) : Kaution, état ET montant, aux seuls profils `mieteGeldSicht`.
Même interrupteur. AN, les 10 profils sans euro ne reçoivent plus `miete[].kautionErstattet` ni les lignes de journal
`miete_kaution_erstattet` / `miete_kaution_offen` (retirées entières ; à l'écriture par part, le serveur les remet).
Restent visibles (dit à M1.c-material) : l'existence d'une ligne `nebenkosten` `art: "kaution"` (sans montant) et les pas
`kaution_*` de `miete[].verlauf` (mieteKaution, branche m1/c-material-1111) — la règle « ohne » ne sait pas filtrer
une liste imbriquée par valeur. Banc : `src/__tests__/m2-s-flotte/s-flotte-08-miete-kaution-stand-pglite.test.js` (4 tests).
