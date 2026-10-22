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
