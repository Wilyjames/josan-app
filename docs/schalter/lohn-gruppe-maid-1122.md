# Interrupteur `lohn:gruppe_maid_1122`. La ligne de paie suit la fiche MA, pas le nom (22.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:gruppe_maid_1122"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`) = AUS.
Lu par `lohnGruppeMaIdAn()` (`src/modules/lohn/lohnGruppeMaId.js`, constante `LOHN_GRUPPE_MAID_SCHALTER`, `schalterAn(...) === true`, repli false). Interrupteur CLIENT, aucune migration.

## Pourquoi
Défaut préexistant (trouvé le 22.11). `berechneLohnMonat` (`src/modules/lohn/logic.js`) range chaque Einsatz sous `namensSchluessel(e.name)`, et `lohnVoll` (`src/lib/lohn.js`) lit le taux et le contrat par `lohnStamm(sd, e.name)`, c'est-à-dire le PREMIER homonyme. Deux fiches MA distinctes portant le même nom donnaient UNE ligne de paie : heures et montants fusionnés, au taux du premier. La carte de LohnMonatView (`lohnMonatKarte`, clé = nom) et le DATEV (Personalnummer par le nom) suivaient.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Une ligne par NOM : deux homonymes fusionnés, au taux et à la Personalnummer du premier. | Une ligne par FICHE : la clé est le `maId` de la cellule (`abMaId` si substitué). Chaque homonyme a sa ligne, ses heures, son taux, son contrat, sa Personalnummer DATEV. Une cellule SANS maId suit le nom seulement si ce nom désigne une seule fiche. Une cellule sans maId au nom PARTAGÉ fait une ligne à part, sans fiche (« ohne Satz », pas de Personalnummer) : jamais attribuée à un homonyme deviné. | `src/__tests__/m8-nuit-1122/lohn-gruppe-maid.test.js` |

La garde « nom partagé » lit la MÊME source que l'identité : `sd.mitarbeiter` (vivants), puis `sd.austritte` (départs) seulement si aucun vivant ne porte ce nom. C'est l'ordre de `lohnStamm`.

Monde sans homonyme : AN = AUS à l'octet (même clé `namensSchluessel(e.name)`, mêmes `sd` et Einsatz passés au calcul, mêmes lignes, mêmes montants). Seule exception : une cellule dont le `maId` désigne une autre fiche que son nom est rangée, sous AN, chez la fiche du `maId`.

## Ce qui suit la clé (AN)
- `berechneLohnMonat` : Einsätze, Doppelzeilen, VMA, plancher de 8 h (contrat de la fiche).
- Portes qui n'ont qu'un NOM (catégories payées, AZK-Geld, Ausgleich) : nom d'une seule fiche, comme aujourd'hui ; nom partagé, la ligne à part.
- `lohnMonatKarte` (LohnMonatView) : clé du nom tant qu'elle retrouve CETTE fiche, sinon le `maId` (qui sert alors d'id de Freigabe), « ?nom » pour la ligne sans fiche (non libérable : « Kein Stammdatensatz »).
- LohnMonatView (App.jsx, lignes REMPLACÉES) : Freigabe (`toggleAb` et contrôle du Prüfungsschein), CSV (Steuerklasse), garde des Personalnummern DATEV.
- `datevZeilen` (DATEV du module et Lohn-Grundlage) : Personalnummer et Steuerklasse de la fiche du `maId` de la ligne.

## Réserve (non couvert, AUS comme AN)
- « Lohn (automatisch) » (`LohnBereich.jsx`) : Freigabe, Sperre et exports par Mitarbeiter sont encore indexés par le NOM (`lohnFreigabeId(sd, name)`). Deux homonymes y partagent la Freigabe du premier.
- Les cartes des catégories et de l'AZK sont bâties par nom en amont (`kategorienJeMaBauer`, `azkAuszahlungJeMa`). Pour deux homonymes, l'une écrase l'autre avant le calcul. Sous AN, elles tombent sur la ligne à part.
- `lnAbgleichVergleich` (et donc `scripts/daten/cmp-paie-nov.mjs`), la photo de clôture et `lohnAusgleich` indexent une ligne par `namensSchluessel(A.name)`. Deux homonymes y restent confondus.

## Basculer
```sql
update public.app_config set value = value || '{"lohn:gruppe_maid_1122": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'lohn:gruppe_maid_1122'`.
