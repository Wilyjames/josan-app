# K3 · les 28 soirs de l'oracle : ce qui manque n'est pas la justesse

Socle de départ `4f70dd84c`, branche `l4c-k3`, le 14.10.2026. Instrument livré :
`src/__tests__/vt2609/welt/_orakel-28-abende.mjs`, code de sortie 1 aujourd'hui.

## 1. Le chiffre du concept est juste, et il cache le fait qui compte

Le §2 porte « Oracle : 3 soirs fermés sur 28 ». Mesuré avec l'outil qui en décide,
`orakelAusVergleich` de `scripts/v10/lauf4/bilan.mjs`, importé et non recopié :

| État du soir | Nombre | Les jours |
|---|---|---|
| fermé | 3 | 04.12, 05.12, 07.12 |
| ouvert | 4 | 03.12, 06.12, 08.12, 09.12 |
| muet, « rien à juger » | 21 | 26.11 au 02.12, 10.12 au 16.12, les 7 jours d'hiver |

**Vingt-cinq soirs manquent, et vingt-un d'entre eux ne sont pas FAUX : ils sont MUETS.**
`bilan.mjs` ne rend ni fermé ni ouvert (`geschlossen: null`) quand aucun geste du jour ne
cite l'oracle. Le travail n'est donc pas d'abord de corriger des valeurs : c'est de donner
au soir quelque chose à juger. « 3 sur 28 » et « 3 fermés, 4 ouverts, 21 muets » ne
demandent pas le même travail, et c'est pourquoi l'instrument compte les trois états.

## 2. La cause du mutisme, mesurée : 65 citations sur 7 jours

Les 86 fichiers du Drehbuch portent 7 283 gestes. Parmi eux, **57 gestes seulement citent
l'oracle** (`erwartet.werte[].orakel`), par 65 citations sur 38 chemins distincts, et toutes
tombent dans les sept jours du 03.12 au 09.12. Les vingt et un autres jours en portent
ZÉRO. Les jours muets de la table du §1 sont exactement les jours sans citation : un seul
fait, vu des deux bouts.

**La matière du soir, elle, existe pour les 28 jours**, et c'est vérifié jour par jour par
l'instrument : chacun des 21 jours du lauf a son jalon dans `orakel.json#tagesJalon.tage`
(16 compteurs) et chacun des 7 jours d'hiver dans `#winterJalon.tage`. Aucun jour n'a de
jalon absent. Ces deux jalons sont déjà gardés contre une dérive : `vt2609-welt.test.js:555`
et `:580` re-dérivent `winterJalonMessen()` et `tagesJalonMessen()` et exigent l'égalité
avec l'oracle écrit. **L'oracle du soir est juste pour les 28 soirs ; il n'est lu que sur
sept.**

Et personne ne pose le jugement du soir par un autre chemin, mesuré plutôt que supposé :
`bilan.mjs` accepte aussi une ligne `art: "orakel"` dans la preuve du banc, ou un bloc
`orakel` dans le comparateur. Aucun outil du dépôt n'écrit cette ligne (zéro occurrence
dans `banc/` et `ecran/`), et aucun des 28 `VERGLEICH-<jour>.json` ne porte ce bloc. Les
trois chemins du bilan se réduisent donc tous au troisième, la dérivation depuis les gestes
qui citent — c'est-à-dire sept jours.

## 3. Les 11 gestes qui tiennent les 4 soirs ouverts, nommés, et leur cause

Fait d'abord, parce qu'il décide de la suite : **aucun des 11 n'est un désaccord de valeur.**
Les 11 chemins cités sont tous TROUVÉS dans l'oracle (`orakelGefunden: true`), et dans les
11 cas le banc n'a rendu AUCUNE valeur : la porte a refusé le geste avant de calculer quoi
que ce soit. Rien dans ces quatre soirs ouverts n'accuse un nombre de l'oracle.

**① Sept gestes, une seule cause : la porte cherche l'objet par son `id`, l'entrée du
Drehbuch le décrit par ses attributs.** Classe C, bruit d'instrument, propriétaire K2
(adaptateur dans `aufrufer.mjs`) : c'est le jumeau exact de `checkinBuchen` sans sa clef.

| Geste | Porte et sa signature | Entrée du Drehbuch | Refus |
|---|---|---|---|
| 09.12, 5 gestes `vorschuss-abziehen` M01, M04, M07, M12, M14 | `vorschussAbziehen({ id, … })`, `antraege/repository.js:767` | `{ maId, betrag, monat, numero }` | Antrag nicht gefunden |
| 03.12 `lohnabzug-bestaetigen` M02 | `lohnabzugBestaetigen({ id, bearbeiter, monat })`, `kraftstoff/repository.js:1657` | `{ maId, betrag, monat }` | Lohnabzug nicht gefunden |
| 08.12 `psa-liefern-erneut` | `psaBestellungLiefern(id)`, un id NU, `verwaltung/repository.js:2891` | `{ artikel, baustelle, betrag, monat }` | Bestellung nicht gefunden |

L'objet n'est pas absent du monde : il est désigné autrement. L'adaptateur doit le résoudre
par ses attributs, et la correction est une seule, pas sept.

**② Un geste, une cardinalité, pas un objet manquant.** `03.12 nachweise-erzeugen 2026-11`
entre `{ monat: "2026-11", maenner: 15 }` dans `nachweisErzeugt({ monat, mitarbeiterId, … })`
(`lohn/repository.js:915`), une porte qui travaille PAR HOMME et exige `mitarbeiterId`
(« Mitarbeiter ist Pflicht », `:920`). Un geste décrit quinze actes que la porte ne connaît
qu'à l'unité. À trancher : l'appelant déplie en quinze appels, ou le geste se réécrit. Ce
n'est pas un défaut d'app.

**③ Deux gestes, l'ordre de la chaîne entre deux lots.** `03.12 lohn-freigeben M01` et
`06.12 t8-8-freigeben M01` sont refusés par « Lohn-Freigabe wartet auf Klärung:
K-2026-11-001 · Oliver Grant, K-2026-11-002 · Lukas Brandt, … ». La garde est VOULUE. Le
Drehbuch porte 19 gestes `lohnKlaerungRepository.anlegen` (lot `kontrolle`), qui ouvrent ces
dossiers, et le numéro vient de `lohn/klaerung.js:122`. Le sol, lui, ne prévoit aucun
dossier : `tagesJalon.tage.*.lohnKlaerung` vaut `{faelle: 0, offen: 0}` et
`*.lohnFreigabe` `{freigegeben: 0, zurueckgenommen: 0}` les 21 jours, ce que la décision de
coordination du 13.10 appelle « un dessein du sol, pas un oubli ». Donc un lot ouvre un
dossier que le sol ignore, et la paie d'un autre lot s'y heurte. La question est l'ordre et
la clôture de ces dossiers avant le 03.12, pas un nombre de l'oracle. Famille « ordre de la
chaîne », déjà nommée dans `K3.md`.

## 4. Ce que l'instrument garde

`_orakel-28-abende.mjs` lit les jours au dossier du Drehbuch (jamais une liste en dur),
importe la règle du soir à `bilan.mjs` au lieu de la redire, et sort **1 tant que les 28
soirs ne sont pas fermés**. Il nomme les jours muets, les gestes A avec leur chemin cité et
le motif du banc, et il dirait « JALON ABSENT » si un soir perdait sa matière. C'est la
garde de la mission : le rouge est posé avant la correction, et il tombera de lui-même.

## 5. La question ouverte, une seule

Les 21 soirs muets se ferment par une citation, et les citations vivent dans les gestes du
Drehbuch, qui ne sont pas les fichiers de K3. Trois voies existent, toutes hors de mon lot,
et la coordination tranche laquelle :

1. **les gestes du soir citent le jalon** : chaque jour reçoit, dans son Drehbuch, un ou
   plusieurs `erwartet.werte[].orakel` vers `orakel.json#tagesJalon.tage.<jour>` — la voie
   la plus fidèle à l'outil existant, mais elle touche 21 fichiers de lots tiers ;
2. **le joueur du banc écrit la ligne du soir** : `banc/spieler.mjs` pose une ligne
   `art: "orakel"` par jour, de la forme que `orakelNorm` lit déjà (`{geprueft, gleich}`) —
   une seule correction, dans un outil de K2 ;
3. **le comparateur porte le bloc** : `vergleich.mjs` écrit `orakel: { banc, ecran }` dans
   chaque `VERGLEICH-<jour>.json` — une seule correction aussi, même propriétaire.

Ce que K3 peut livrer sans attendre, et qui sert les trois voies : la dérivation du
jugement du soir, soir par soir, depuis les 16 compteurs du jalon — à faire ensuite dans
`src/__tests__/vt2609/welt/`.
