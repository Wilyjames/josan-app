# ABW-RECHNUNGSAUSGANG-V3-IMPORT-01 (A18) — le registre v3 entrait avec un fantôme et deux pertes

**Avenant A18.** « `parseRegister` doit lire le classeur sans fantôme ni perte :
`SUMME` exclue ; ligne sans Netto ni Baustelle exclue ; statut en cellule date
= « offen » ; numéros réservés vides ignorés ; `RK-2026-n` gardés ;
`parseZeitraum` lit « 04 -17.05.2026 » et « 18.05 -22.05.2026 ». Nr 2541 →
Erlös 2 499,36 €, la même somme au Statistiker et en Rentabilität. »

Repris du lot A au titre du §9. Ligne : `ln` / `lib`.

## Le rouge d'abord, sur une fixture SYNTHÉTIQUE

`src/__tests__/sim5-a18-rechnungsausgang-v3-import.test.js` — **aucun chiffre
réel de client n'entre au dépôt** : la fixture n'a de commun avec le classeur
que sa FORME (bloc KPI lignes 1-5, ligne vide, en-tête ligne 7, feuilles
mensuelles, une feuille de tableau de bord à ignorer). Le seul nombre repris du
constat est le rapport de proportionnalité du cas 2541, parce que c'est lui
qui est en cause.

Mesure du premier passage : **4 failed | 4 passed (8)**. Les quatre verts
disent ce qui tenait déjà (la ligne sans Netto ni Baustelle, le numéro réservé
vide, la feuille de tableau de bord, et le calcul proportionnel lui-même) ;
les quatre rouges nomment trois défauts.

## Les trois défauts, et leur cause

**① LE FANTÔME — la ligne « SUMME » entrait comme une facture.**
`parseRegister` n'écartait qu'une seule étiquette, `nr === "Nummer"`, et
**sensible à la casse**. Or le v3 ferme chaque feuille par une ligne de total
qui porte un Netto, un Brutto et un encaissé : pour qui ne lit que les
colonnes, elle a tout l'air d'une facture. Elle doublait donc la feuille
entière. Mesuré : `expected [ '2541', 'SUMME' ] to deeply equal [ '2541' ]`.
Corrigé par une liste nommée, en minuscules, qui couvre aussi l'en-tête
répété en capitales : `KEIN_RECHNUNGSNUMMER`.

**② LA PERTE — deux formes de Leistungszeitraum tombaient au repli.**
`parseZeitraum` lisait la forme complète et la date seule, puis se rabattait
sur `revDate`, qui ne lit ni « 04 -17.05.2026 » ni « 18.05 -22.05.2026 ». La
facture entrait donc **sans bornes** — muette pour le Statistiker et pour la
Rentabilität, qui lisent la période. Deux motifs posés avant le repli. Le mois
et l'année ne sont pas INVENTÉS : ils sont lus sur la fin de la même chaîne,
qui est toujours complète.

**③ LE STATUT ÉCRIT DANS UNE CELLULE DE DATE.** Excel ne rend pas un mot :
une cellule formatée en date arrive comme **numéro de série**. Mesuré :
`expected '46162' to be 'offen'`. Le statut valait donc ce numéro — ni
« bez. » ni « offen », donc une facture comptée nulle part comme encaissée et
nulle part comme ouverte. `statusAusZelle` tranche : une `Date` ou un nombre
n'est pas un statut, et une facture sans statut lisible est **offen**.

## Le cas Nr 2541, et pourquoi (b) ne demandait aucun code

`2 974,24 × 2 499,38 ÷ 2 974,26 = 2 499,363…` → **2 499,36 €**. La formule
proportionnelle était déjà juste (`eingNetto`, réparée au défaut 51) ; c'est
l'entrée de la ligne qui était en cause. Le banc le garde maintenant au
centime.

« La même somme au Statistiker et dans la Rentabilität » n'a demandé aucun
code, et c'est une mesure, pas une confiance : les deux lisent **le même
champ**, `eingNetto` de `parseRegister` — le Statistiker à
`statistik/components/StatistikBereich.jsx:854`, la Rentabilität par
`ln/rechnung.js` (`betrag: reg ? reg.eingNetto : manuBetrag`). Une seule
source : la divergence n'est pas possible, et réparer l'import les répare
tous les deux.

## Une faute de MON banc, corrigée dans le banc et non dans le code

Ma première rédaction comparait `toISOString().slice(0,10)` à un jour de
calendrier. Le conteneur est à Berlin : le 4 mai à minuit local est le **3
mai à 22 h UTC**, et le banc rougissait sur un correctif JUSTE. Je l'ai vu en
mesurant la fonction directement au lieu de « corriger » davantage le code.
L'attente se construit désormais comme le code la construit, et le banc dit
pourquoi : un banc qui dépend du fuseau ne mesure pas le code, il mesure la
machine.

## Ce qui est rejoué

- le banc du défaut : **8 passed (8)** ;
- les quatre voisins qui lisent ces deux fonctions (`S062-excel`,
  `l16-vivants`, `v10.be-recettes-310`, `agenten-widerlegt-r01-r03`) :
  **4 fichiers, 102 tests, 0 rouge** ;
- `ln` + `statistik` en entier : **117 fichiers, 1717 tests, 0 rouge** ;
- Gate Sweep : **55 passed (55)**, 673 portes, 4206 vertes, **rot 0**.

`src/diagnose/gate-sweep.json` n'est pas dans ce commit : son seul écart est
l'horodatage et un `n` de preuve d'une porte d'`antraege` qui passe de 2 à 1 —
`src/lib/excel.js` ne touche aucune porte, donc cet écart n'est pas le mien.

---

# Les trois restes, mesurés par la coordination sur le vrai classeur

Vérification en lecture seule (`d39b3b45a`) : 695 lignes, 0 `SUMME`,
2541 = 2 499,36 €, périodes perdues **408 → 28**. Trois restes à fermer.

## (a) l'espace collée au séparateur — CORRIGÉ

Le classeur écrit aussi « 04 - 17 .05.2026 » : une espace **avant le point du
mois**. Une espace collée à un point ou à un tiret n'est pas une information,
c'est de la frappe. Elle est retirée **avant** la lecture, une fois et pour
toutes les formes, au lieu de semer des `\s*` dans chaque motif.

## ET CE QUE LE RESTE (a) A FAIT TROUVER, QUI EST PIRE — CORRIGÉ

`parseZeitraum` se rabattait sur `revDate`, qui fait `new Date(<chaîne>)`.
**V8 est indulgent** : « Mai 2026 » n'y lit que l'année et rendait le
**1er JANVIER 2026**. Toute forme portant une année nue devenait donc le 1er
janvier, **en silence** : la facture de mai se rangeait en janvier chez le
Statistiker et dans la Rentabilität, et rien ne le disait. Ce n'était pas une
période *perdue* — c'était une période *fausse*, et une période vide se voit
et se corrige quand une période fausse se croit.

Le repli ne vaut plus que pour la forme ISO, celle que `revDate` lit sans
deviner. `revDate` lui-même n'est pas touché : seul le moment où
`parseZeitraum` s'en sert a changé, et `parseZeitraum` n'a qu'**un** appelant
en production.

**Les 27 autres périodes perdues ne sont pas devinables d'ici.** Il me faut
leurs chaînes brutes distinctes (ce sont des dates, pas des données de client :
les lister ne livre rien).

## (b) la facture 2688, « bez. » avec un encaissé de zéro — MESURÉ, PAS CORRIGÉ

Avec un statut « bez. », `eingNetto` **ne peut** valoir 0 que si le NETTO se
lit 0. Les trois chemins que le code permet sont posés en clauses, et deux
rendent le même 0 :

| chemin | ce qui est écrit | `netto` | `eingNetto` |
|---|---|---|---|
| ① vraie facture à 0 € payée | `0` | 0 | 0 |
| ② montant **illisible** | « 2.974,24 EUR » | **0** | **0** |
| ③ encaissé vide, brut connu | `500` / brut 595 | 500 | **500** |

`geldAusZelle` rend **0 pour l'illisible** (`zahlAusZelle` → NaN → 0), et
« 2.974,24 EUR » en est : le lecteur retire l'espace, l'euro et le pourcent,
pas le mot « EUR ». Le chemin ③ est la réparation du défaut 51, et elle tient
— donc il n'explique pas un `eingNetto` de 0 sur une facture payée.

**Conclusion, et c'est une mesure, pas une supposition : le registre seul ne
peut pas distinguer ① de ②.** Le discriminant est la CELLULE Netto de 2688, à
lire en lecture seule sur le classeur : un `0` numérique, ou autre chose.

**Ce que je n'ai pas fait, et pourquoi.** Faire propager l'illisible
(`geldAusZelle` qui cesse de rendre 0) toucherait **toutes** les colonnes
d'argent du registre, bien au-delà d'A18. La réparation proportionnée serait
additive : la ligne porterait un drapeau nommant la cellule non lue, pour
qu'un zéro silencieux devienne un zéro **dit**. Je ne l'ai pas posée sans le
demander : c'est une extension de périmètre, et A18 ne la nomme pas.

## (c) 71 lignes sans Objekt — MESURÉ, aucun correctif nécessaire

Une ligne sans Objekt entre, porte un `anr` **vide** (pas absent), et se
rapproche par le NOM du chantier : `matchtBaustelle` de `ln/rechnung.js`
l. 146 est « anr **OU** nom du chantier », et `rowAnrs` rend une liste vide
qui laisse le `some(...)` céder la main au nom au lieu de jeter. Les factures
sont par ailleurs indexées par `nr` (`regByNr`), donc le rapprochement par
Nummer ne dépend pas de l'A-Nummer. Clause posée.

## Ce qui est rejoué

- banc du défaut : **16 passed (16)** ;
- les quatre voisins + `ln` + `statistik` : **121 fichiers, 1819 tests,
  0 rouge**.

---

# L'extension écrite du 22.10 à 22 h 38, et les données brutes de la principale

Source vérifiée : `CONSIGNES-SIM5.md` §0 bis, commit `0aedeeca2` du 22.10 à
22 h 38 (+0200), **« par délégation de le propriétaire », signée « coordinateur
cloud »**, avec « si le propriétaire dit autrement, sa parole remplace celle-ci ».
C'est la forme juste : la décision dit qui l'a prise.

## Le mot « EUR » — CORRIGÉ, et sans toucher au lecteur de la maison

La condition de l'extension est explicite : elle ne vaut que pour cet import.
`registerGeld` vit donc **à côté** de `zahlAusZelle` et `geldAusZelle`, qui
gardent leur valeur de retour pour tous leurs autres appelants — c'est gardé
par une clause (`zahlAusZelle("2.974,24 EUR")` rend toujours `NaN`).

## La cellule d'argent non lue — CORRIGÉE : un zéro dit, pas un zéro muet

La valeur reste 0 (on ne devine pas un montant), mais la ligne porte
`geldNichtGelesen: [{ spalte, zelle, zeile, roh }]` : la colonne, la cellule
du classeur, sa ligne, et le texte tel qu'il est écrit. **Vide ne lève aucun
drapeau** — vide se lit, c'est zéro ; le drapeau ne se lève que sur un texte
PRÉSENT qui ne se lit pas. Un drapeau qui se lèverait sur du normal ne serait
plus un signal.

## La facture 2688 — TRANCHÉE PAR LA MESURE : vraie facture à 0 €

Donnée brute de la principale (feuille August, L14) : Netto `t=n v=0
w="0.00"`, Brutto 0, Eingegangenes Brutto 0, Offen 0, Status « bez. ». C'est
donc le chemin ① du doute, pas le ② : `eingNetto` 0 est **juste**, la ligne
entre parce qu'elle a un numéro, et aucun drapeau ne se lève — un zéro **lu**
n'est pas un zéro illisible. Clause posée.

## Les 25 formes de période — UN SEUL LECTEUR, pas une pile de motifs

Les 27 cellules restantes font 25 chaînes distinctes, en quatre familles. Je
n'ai pas ajouté quatre motifs de plus : j'ai **remplacé** la pile par un
lecteur unique, parce que la règle qui les unit est une seule phrase —
**la fin est toujours complète, et le début ne porte que ce qui le
distingue ; ce qui manque au début se lit SUR LA FIN**, jamais ailleurs et
jamais inventé.

| famille | exemple | lu |
|---|---|---|
| jour(.mois) à point final | `11.10.-15.12.2025` | 11.10.2025 → 15.12.2025 |
| mois à un chiffre | `19.6.-22.08.2025` | 19.06.2025 → 22.08.2025 |
| jour seul à point final | `12.-15.12.2025` | 12.12.2025 → 15.12.2025 |
| année à deux chiffres | `28.02-01.03.26` | 28.02.2026 → 01.03.2026 |
| jour seul sans point | `04-05.03.26` | 04.03.2026 → 05.03.2026 |
| deux mois | `16.11-31.12.25` | les deux bornes gardées |
| espace parasite | `12 - 15 .06.2026` | 12.06.2026 → 15.06.2026 |

**Une année s'écrit sur DEUX ou QUATRE chiffres, jamais trois ni cinq.** Les
deux fautes de frappe mesurées — `28.01.206` et `27 -29.03.20226` — restent
donc **illisibles** : tronquer « 206 » en 2006 ou « 20226 » en 2022 serait
fabriquer une période. Et elles **se nomment** : la ligne porte
`zeitraumNichtGelesen: { zelle, zeile, roh }`, à la demande de la principale,
pour qu'on sache laquelle aller corriger au lieu de la perdre en silence.

## Ce qui est rejoué

- banc du défaut : **27 passed (27)** ;
- voisins + `lohn` + `ln` + `statistik` : **280 fichiers, 3548 tests, 0 rouge** ;
- Gate Sweep : **55 passed (55)**.

## Une clause de moi, réécrite parce que l'extension l'a périmée

Ma clause ⑥② disait que « 2.974,24 EUR » valait 0 « sans le dire ». C'était
vrai, et c'est précisément ce que l'extension répare : ce montant se lit
maintenant. La clause garde désormais ce qui reste vrai — un montant qu'on ne
sait VRAIMENT pas lire vaut toujours 0, mais il se nomme.
