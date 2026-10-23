# A18 — les 27 périodes du Rechnungsausgang : rien ne manquait au lecteur

**Point (14)** de la liste de construction de l'ordre de Wilfrid du 23.10,
04 h 43 (`CONSIGNES-SIM5.md:273`, `38267cb2f`) : « les 27 périodes du
Rechnungsausgang ». Il m'était demandé de mesurer **lesquelles des 27
manquent**, puis de les ajouter au lecteur unique.

## La mesure dit qu'aucune ne manque

Le « 27 » est un nombre de **cellules**, pas de formes. La phrase est de moi,
écrite à l'époque dans `ABW-RECHNUNGSAUSGANG-V3-IMPORT-01.md` :

> « Les **27 cellules** restantes font **25 chaînes distinctes**, en quatre
> familles. »

Les 25 chaînes passées une à une dans `parseZeitraum` :

| | |
|---|---|
| formes distinctes | **25** |
| lues par le lecteur unique | **23** |
| refusées | **2** : `28.01.206`, `27 -29.03.20226` |

Les deux refusées sont les deux fautes de frappe d'**année** du vrai classeur
(trois chiffres, cinq chiffres). Une année s'écrit sur deux ou quatre chiffres.
Tronquer « 206 » en 2006 ou « 20226 » en 2022 **fabriquerait une période** — et
une période fausse se croit, quand une période vide se voit. C'est la leçon du
1er janvier, déjà épinglée au banc : `revDate` lisait « Mai 2026 » comme le
1er janvier et la facture de mai se rangeait en janvier, en silence.

**Il n'y a donc rien à ajouter au lecteur.** « Ajoute-les » reviendrait à
inventer une donnée client, ce que la campagne interdit et ce que mon banc
interdit dans les deux sens (famille ④).

Source citée, comme demandé : le point (14) de `CONSIGNES-SIM5.md:273` ne donne
pas de liste, et **aucun document du dépôt ne liste 27 formes**. La seule mesure
du vrai classeur est celle de la coordination principale reprise dans mon
dossier A18 (27 cellules → 25 chaînes), et la trace chiffrée est au commit
`d39b3b45a` (« périodes perdues 408 → 28 »).

## Le vrai défaut de ce point, et il était à moi

La porte nommait déjà la cellule fautive —
`zeitraumNichtGelesen: { zelle, zeile, roh }`, `src/lib/excel.js:484` — **et
personne ne la lisait** : une seule occurrence dans tout `src/` hors bancs,
l'écriture. Celui qui importait le registre apprenait « 695 Rechnungen » et
jamais « deux périodes non lues, cellules K8 et K14 ». Le drapeau existait pour
qu'on aille corriger la cellule à la source ; sans lecteur, il ne servait à rien.

### Rouge d'abord

`src/__tests__/sim5-a18-rechnungsausgang-v3-import.test.js`, clause ⑫ —
**3 rouges** nommant les trois manques :

- l'import ne lit pas le drapeau ;
- la cellule n'est pas nommée ;
- le libellé n'existe dans aucune langue (0 au lieu de 5).

### La correction

`src/legacy/App.jsx`, gestionnaire `upReg` : après le compte des factures, les
lignes portant le drapeau sont comptées et **nommées** (cellule + chaîne brute,
six au plus), par un avis `warn` dont la phrase passe par `tt()` — donc une
chaîne constante, clef de dictionnaire.

Libellé posé dans les **cinq langues** le jour même
(`src/i18n.auto.js`, fr / en / tr / pl / ro) :

> `Leistungszeiträume nicht gelesen — bitte in der Datei korrigieren`

### Rejeu

- banc A18 : **30 passés (30)** — 27 d'avant, plus les 3 de la clause ⑫ ;
- cinq bancs de langue + `ln` + `lohn` + `statistik` : voir le commit.

## Et le point (8), A14 — la ligne demandée ne peut pas être confirmée telle quelle

Il m'était demandé de confirmer d'une ligne qu'A14 est **entièrement** au
train 3 et n'attend que la preuve d'écran. Mesuré commit par commit : huit de
mes neuf commits A14 sont dans `origin/sim5/train-3-compo`, mais **`fe7437aff`
n'y est pas encore** — le déplacement du bloc `styles.js` hors de la queue
WORTLAUT, que la coordination a dit intégrer après la suite en cours. A14
n'attend donc pas seulement la preuve d'écran : il attend aussi cette fonte.
