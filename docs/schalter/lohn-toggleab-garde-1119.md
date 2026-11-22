# `read_from["lohn:toggleab_garde_1119"]` — Lohn-Monat : la case « abgerechnet » refuse en mois clos et entre homonymes

M8, 22.11.2026, n°451 (OUI CODER M3, paie). Lot NEUF sur la prod fd93c08627 : l'idée de `m6/hf-oublis-ob01-appjsx-2-1119`
(L26 + L28) est recalée, la branche n'est PAS fusionnée. Clé **CLIENT** (lue par `schalterAn`), aucune migration,
aucune écriture nouvelle. Le nom garde le suffixe `_1119` voulu par M3 (la clé est déjà nommée au bus).

## Ce que fait la clé

| valeur | effet |
|---|---|
| absente / toute valeur sauf `"an"` (**défaut : AUS**) | la case d'aujourd'hui, à l'octet : `toggleAb` exécute la ligne de fd93c08627 (`maByName(sd,name)?.id\|\|name`), la case n'est ni grisée ni titrée (`disabled={false}`, `title={undefined}` : même DOM) |
| `"an"` | (a) **mois clos** — Abschluss Lohn (`lohnAb[mk].zu`) ou Sperre centrale (`lohnMonatZentralZu`, même lecture que « LO setzen ✓ ») : cocher ET décocher sont refusés (« Monat abgeschlossen — keine Änderung möglich » ou le motif central « <Monat> — Monat abgeschlossen: keine Änderung mehr möglich. »), rien n'est écrit, la case est grisée avec ce motif ; (b) **identité** — la fiche se lit dans `sd.mitarbeiter` avec `gleicherName` (exactement la règle de `maByName`) : son id d'abord, le nom en repli ; nom unique = même id qu'aujourd'hui ; deux fiches ou plus sous ce nom → refus « Name nicht eindeutig — Lohn nicht freigebbar », rien n'est écrit, la marque de chaque homonyme reste sur SA fiche. Le compte des homonymes et l'id viennent de LA MÊME liste (`lohnTreffer`). |

La garde ne fait que REFUSER : aucun montant, aucune ligne de paie, aucun calcul ne change (aucun fichier `src/modules/lohn/*`
touché ; bancs de paie rejoués identiques sous AUS et sous AN). L'affichage de la case (`checked={!!abM[id]}`, l'id de la
ligne `maByName(sd,n)?.id||n`) est inchangé : pour un nom sans homonyme il est égal à l'id écrit sous AN.

Code : `src/legacy/App.jsx` 2 lignes REMPLACÉES (aucune insérée) : `LohnMonatView#toggleAb` (l.16451) et la case du tableau (l.16746).
Banc : `src/__tests__/m8-abgerechnet-garde-1122/toggleab-garde.test.js` (la vraie fonction découpée dans App.jsx ; AUS comparé à
la ligne de fd93c08627 sur 10 cas ; banc homonymes).

## Différences avec l'ancienne branche (non reprises)

- L28 lisait aussi la clé serveur `lohn.ma_uuid_eindeutig` et choisissait par étages (actifs, inactifs, supprimés) : ici une seule
  clé, une seule liste (celle de `maByName`) ; deux fiches = refus, jamais un choix.
- `ui:material_woche_verbrauch_1119` (D7, material-4, material-6) et C7 (démo) : **sortis de ce lot** — material-6 lisait
  `mat.bewegungen` de type « verbrauch », alors que sur la prod la consommation vit dans `mat.verbrauch` ; à recaler à part
  (hors paie).
- Le commit T05 (`zeit:ist_bestreiten_1119`) de la même branche n'est pas concerné. Aucune migration dans l'ancienne branche.

## ETAT-CIBLE.json — pas d'entrée

Clé client (comme `ueberwachung:kosten_abteilung_1122`) : `ETAT-CIBLE.json` ne recense que les gardes lues par une migration
(banc T12). État cible : prod null, staging null, valeur_ein "an".

## Allumer (staging d'abord, OUI M3 paie)

```sql
update public.app_config set value = value || '{"lohn:toggleab_garde_1119":"an"}'::jsonb where key = 'read_from';
```

## Éteindre

```sql
update public.app_config set value = value - 'lohn:toggleab_garde_1119' where key = 'read_from';
```
