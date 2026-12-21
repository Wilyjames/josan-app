# NEU-UNTEN-1221 — ce que les clés ajoutent passe en bas (C2-NEU-UNTEN, 21.12.2026)

Chef, mot pour mot : « Sur le téléphone, pourquoi la Lage ne commence pas par Kette der Stunde ? Et j'ai dit que tout ce
que les clés, toutes les informations qui sont données par toutes les clés qui sont allumées doivent être en bas de page,
pour que ça n'encombre pas ce qui était déjà là. »

Branche `c2/neu-unten-1221`, partie de `reprise/c2-hotfix-h75-1221` (prod h75, 6edd50ba60).

## Comment c'est relevé

- La **vraie app** : build local (clés Supabase bidon), coque réelle, monde de banc PGlite (`scripts/r33/boot-bank/welt.mjs`,
  données **inventées**), double PostgREST, aucun réseau.
- Outil : `scripts/c2-neu-unten/bank.mjs`. Pour chaque page (adresse `/<écran>`), profil, largeur et fuseau : la racine
  de la page, ses blocs dans l'ordre **visuel** (ancre, classe, titre, `order`), les chevauchements entre blocs, les
  défilements imbriqués, la largeur de page.
- « Toutes les clés de prod AN » : `docs/plan-1217/controle/CLES-PROD-1330.tsv` (« an ») ∪ `CLES-AN-PROD.txt` ∪ toutes
  les fiches `docs/schalter` « Empfehlung: an » (1 524 clés).
- « Écran d'origine » : le même banc avec `--leer` (read_from vide : toutes les clés absentes). Un bloc présent AN et
  absent `--leer` vient d'une clé.

## Point 1 — Téléphone : la Lage commence par la Kette der Stunde — `css:v2_lage_ordre_mobil_1221`

Fiche : `docs/schalter/css-v2-lage-ordre-mobil-1221.md` (AUS, Empfehlung: an). Code : `desktop1221.jsx`
(`ORDRE_MOBIL_CSS`) : les 7 règles `order` de `css:v2_lage_desktop_ordre_1221`, **sans** condition de largeur ; sous 64rem
la page (`lage.schirm`) et le bloc premium du Leitstand sont posés en colonne flex (mesuré : ils le sont déjà, `flex` /
`column`, donc `order` agit). Aucun `overflow` posé.

Mesuré (prod h75, 390, GF) : Gruß, puis le Leitstand qui commence par sa **tête** (« 60,5 Std. zu prüfen »), « Woche
nachspielen », et seulement ensuite la Kette der Stunde ; Josan, Lage V2, Zähler und Nenner, Stammdaten au milieu.

Après (clé AN), 390 et 1280, UTC et Europe/Berlin, GF et Einsatzleitung (8 cas) :

| Profil | Ordre de la page |
|---|---|
| GF | Gruß › **Leitstand : Kette der Stunde › tuiles › Bilanz › Regelschleife › Fakt/Prognose › … › tête « … Std. zu prüfen » › Woche nachspielen** › reste de la page › Josan › Lage V2 › Zähler und Nenner › Stammdaten › Mehr |
| Einsatzleitung | Gruß › Mein Regelkreis › Mein Zwilling … › Ketten › Fristen › Josan › Mehr |

- mêmes blocs AN et AUS dans les 4 cas comparés (aucun bloc perdu) ; 0 chevauchement ; 0 erreur de page ; page pas plus
  large que la fenêtre ; défilements : 2 conteneurs, comme la prod (aucun de plus).
- Banc unitaire : `src/modules/v2/ansicht/lage/__tests__/lage-ordre-mobil-1221.test.jsx` (AUS à l'octet, AN, feuille,
  contre-épreuves).
