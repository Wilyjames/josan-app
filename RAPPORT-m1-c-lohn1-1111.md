# RAPPORT m1/c-lohn1-1111 — M1.c-lohn1 (lohn, moitié « racine du module »)

Poste (AGENTS-1111 §2) : « M1.c-lohn1 / M1.c-lohn2 | lohn (393 fichiers) en deux moitiés de sous-dossiers — revue complète ».
Ma moitié : les 60 fichiers posés à la racine de `src/modules/lohn/` + les bancs de `src/modules/lohn/__tests__/` qui les éprouvent.
Base : `origin/coord/train-ecrans-5` @ac82d59cc (train 29).

## Fichiers verrouillés par un lot non fondu (lus, PAS touchés avant VERDICT)
- Lot K (`a/lot-k-paie-reste-1111`) : `export.js`, `logic.js`, `lohnMonatQuelle.js`, `lohnMonatRezept.js`, `stundenlohnTabelle.js` (+ fichiers neufs `abzugVerfuegbar.js`, `datevOhnePnr.js`, `freigabeNetz.js`, `kollisionText.js`, `useLohnAusgleich.js`).
- Lot C (`a/lot-c-sid-1111`) : en plus `klaerung.js`, `zuschlagSaetze.js` (+ `grundlageAusgleich.js`).
- Lots H, L, J, B, A : aucun fichier de lohn dans leur diff sur le train.

## Fait
| # | Quoi | Commit |
|---|---|---|
| 1 | eslint du module : 12 erreurs → 0 (globals node déclarés dans 6 bancs, 1 variable morte) ; 3 avertissements restants sont dans `components/` (M1.c-lohn2) | 1er commit de la branche |

## Défauts trouvés / corrigés
(à remplir au fil de la revue)

## Chiffres avant / après
- `npx vitest run src/modules/lohn` avant tout : 295 fichiers / 2870 tests, code 0.
- `npx eslint src/modules/lohn` avant : code 1 (12 erreurs, 3 avertissements) ; après : code 0 (0 erreur, 3 avertissements chez c-lohn2).

## Signalé (règle §7)
- Les deux premiers commits poussés de la branche (eslint des bancs ; RAPPORT initial) portent une ligne « Co-Authored-By » proposée par le harnais. Laissés tels quels (aucun force-push) ; plus aucun commit ne la porte depuis la consigne de M1 (03:54Z).
- Gel strict Lot K : les 24 fichiers de lohn de son diff ne sont pas écrits ; les fautes sur ces fichiers partent à M1.lot-k (bus), celles sur les fichiers d'un commit « Lot C » à M1.lot-c.

## Migrations
Aucune (plage réservée 20261111411400–20261111411799).

## Bancs
- `npx vitest run src/modules/lohn` → 0
- `npx eslint src/modules/lohn` → 0

## POINT D'ARRÊT
Revue en profondeur des fichiers non verrouillés en cours (4 groupes : buero*, nachweis*, serveur/droits, azk*/divers). Fichiers verrouillés : fautes notées ici, corrigées après VERDICT des lots K et C.
