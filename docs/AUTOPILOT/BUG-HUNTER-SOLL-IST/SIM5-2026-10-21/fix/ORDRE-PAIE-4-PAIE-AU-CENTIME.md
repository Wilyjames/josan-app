# ORDRE PAIE n°4 — « le calcul du lohn doit etre precis »

**Ligne** O4 (paie et administration) · **branche** `sim5/korrektur-o4` · **22.10.2026**
**Regle de Wilfrid**, 22 h 15, verifiee a la source : `CONSIGNES-SIM5.md` §0 bis l.272,
branche `sim5/kampagne`, commit `59a1a0f5c`. Exigence (1) de l'entree, citee :
« **LA PAIE EST EXACTE AU CENTIME** […] toute difference, meme d'un centime, est un
ECART (jamais arrondie dans l'autre sens). »

---

## 1. LE VERDICT : AUCUN ECART

**Les vingt oracles de paie que la campagne porte sont IDENTIQUES a ce que l'app calcule,
au centime.** Aucune source n'a ete modifiee par ce lot : il n'y avait rien a corriger sur
ces montants. Ce lot livre donc une MESURE, pas un correctif — et la mesure est l'ouvrage,
parce qu'elle tient desormais toute seule, a chaque execution du banc.

Le tableau complet des vingt recalculs a la main est dans
`evidence/ORDRE-PAIE-4-CENTIME/mesure.txt` §2. Les cinq bruts, pour l'exemple :

| | taux compose | 8 h nettes | oracle |
|---|---|---|---|
| M01 | 20,00 + 2,00 (global 150 SA) = 22,00 | **176,00 €** | 17 600 ct ✔ |
| M02 | 18,00 + 1,00 (global 100 SI) = 19,00 | **152,00 €** | 15 200 ct ✔ |
| M03 | 19,00 + 2,00 (global 150 SA) = 21,00 | **168,00 €** | 16 800 ct ✔ |
| M04 | 17,00 + 1,00 (global 100 SI) = 18,00 | **144,00 €** | 14 400 ct ✔ |
| M05 | 20,00 + 3,00 (**surcharge individuelle**) = 23,00 | **184,00 €** | 18 400 ct ✔ |

Et la somme : 980,00 € de brut pour les cinq (`GROSS-ALL`), 2 880 minutes payees
(`PAID-MINUTES`), 1 026,00 € apres le Nachtrag C (`FINAL-GROSS-ALL`).

**Un verdict « pas d'ecart » ne vaut que si le banc pouvait rougir.** C'est pourquoi le §3
de la preuve existe : cinq mutations jetables du code de la maison, cinq rouges cibles,
dont le seul qui compte vraiment — **un centime de trop dans le brut d'une Schicht fait
rougir seize clauses**. La regle de Wilfrid est donc mesuree, pas supposee.

---

## 2. Ce que le banc fait, et ce qu'il ne fait pas

**Il n'ecrit aucune regle de paie.** L'ordre relaye est explicite : « le calcul central est
chez Istzeiten : tu lis sa fonction, tu n'en fais pas une seconde. » Le banc appelle les
fonctions de la maison — `lohnVoll` (`src/lib/lohn.js:762`, le montant d'UNE Schicht :
`grund = eff.net/60*rate`, `total = grund + zu.sum`), `rateFor`, `zusatzFuer`,
`grundlohnAm`, `netMinutes`, `geldLinie`, `bueroLohnMonat`, `abzuegeJeMitarbeiter`,
`azkMonat`/`azkKette` — et ce sont exactement les adaptateurs que la fixture elle-meme
nomme (`payment_parameters.source_adapters_to_verify`). Le « calcul a la main » vit dans
les oracles ; le banc ne fait que l'arithmetique de la comparaison.

**Il ne recopie pas les oracles.** Il LIT `SOLL-RECALCUL.json` et
`paket/03-FIXTURE-5-MA.json`. Si la campagne corrige un oracle, le banc suit sans qu'on
le retouche ; si un oracle disparait, la clause ⓿ le dit nommement au lieu de devenir
muette. Un banc qui porte sa propre copie des chiffres finit par mesurer sa copie.

**Il ne tolere pas un centime.** La comparaison se fait en centimes, sur l'euro EXACT
(`total × 100`, a 1e-9), pas sur l'euro arrondi : un dixieme de centime de derive
binaire serait deja vu. La clause ⑧ le prouve sur elle-meme — la meme comparaison,
nourrie de l'oracle ± 1 centime, **doit** lever.

**Il ne touche pas la remontee des couts.** Les oracles `WAGES-*`, `COST-*`, `REVENUE-*`,
`RESULT-*`, `PROJECT-*` et `COMPANY-*` sont l'exigence (2) de la meme entree — « tous les
couts remontent » — dont cette entree nomme elle-meme la ligne de correction : **O5
(statistik/ln)**. Ils ne sont pas a moi et ce banc ne les regarde pas.

---

## 3. CE QUI NE PEUT PAS ENCORE ETRE MESURE — et pourquoi je n'invente pas

L'ordre nomme six matieres de plus. Pour cinq d'entre elles, **la campagne ne porte aucun
oracle** ; fabriquer l'oracle moi-meme serait le pire des services : un oracle que j'ecris
confirme ce que le code fait deja, et une mesure qui ne peut pas contredire ne mesure rien.
Je les nomme donc au lieu de les simuler.

| ce que l'ordre nomme | etat verifie | ce qui manque pour mesurer |
|---|---|---|
| **M06–M12** | n'existent NULLE PART : ni dans `03-FIXTURE-5-MA.json` (5 salaries), ni dans les 56 lignes de `SOLL-RECALCUL.json`, ni ailleurs sur `sim5/kampagne`. L'entree du 14 h 45 les confie aux semis de **S1-planung** | la fixture etendue et ses oracles. Les clauses de TAUX et de BRUT les prendront sans reecriture (elles bouclent sur `FIXTURE.employees` et `FIXTURE.day_shifts`, pas sur cinq noms ecrits a la main) ; celles du MOIS et des totaux portent une table explicite de qui a un UP et un Buero, et demanderont une ligne par nouveau salarie |
| **absences (Urlaub/Krankheit : regles de maintien)** | les variantes `V-ABSENCE`, `V-B-LEAVE`, `V-B-SICK` existent, mais leurs attendus sont des COMPTEURS de jours et des disponibilites (« 10 → 9 → 10 jours », « M03 indisponible ») — **aucun montant** | un oracle de maintien de salaire en centimes |
| **plancher 8 h** | **deja tenu ailleurs** : la branche Istzeiten porte `sim5-mindestlohn-8h-plancher.test.js` (186 lignes). Le dupliquer ferait deux lois pour un plancher | rien de moi — c'est le lot d'Istzeiten, et il est fait |
| **Sonderfaelle** | idem : `sim5-sonderfall-reglage-manuel.test.js` sur la branche Istzeiten | rien de moi |
| **Tankgeld / Unterkunft (clause 269)** | `payment_parameters.baseline_advance_and_withholding_cents = 0` : la fixture ne SEME aucun Tankgeld dans la paie. `FUEL-PROPOSAL` (2 800) et `FUEL-BALANCE` (−300) sont des soldes **kraftstoff**, le module d'O6, pas des montants de paie | un oracle du pont « une difference carburant confirmee devient une retenue de paie ». La fonction existe chez moi (`abzuegeJeMitarbeiter` lit `kraftstoff`), seul l'oracle manque |
| **ÜZ reconnu (ordre PAIE n°2)** | **non commence, volontairement** : « Aucune correction avant la preuve » — l'ecran lohn ne m'appartient qu'apres la preuve a l'ecran de la ligne de mesure Lohn, qui n'est pas venue | la preuve a l'ecran |

Ce que j'ai PU mesurer de cette liste, je l'ai mesure : la **retenue** sur la paie
(`V-ADVANCE`) est un montant de paie, elle vit dans mon module, ses deux oracles existent
— 40,00 € d'avance, 15,00 € coupes, **25,00 € de solde** (`ADVANCE-REMAINDER`), et
**40,00 € apres annulation de la coupe** (`ADVANCE-AFTER-STORNO`). Les deux concordent.

---

## 4. UNE COLLISION A SIGNALER A LA COORDINATION

En lisant la fonction centrale d'Istzeiten comme l'ordre le demande, j'ai trouve que
`sim5/feature-istzeiten-zentral` **reecrit `zuschlaegeFuer`** — la fonction meme ou
l'ORDRE PAIE n°3 vient de poser la troncature des pourcentages.

Ce que la mesure dit exactement, et qui est moins grave qu'il n'y parait : leurs lignes
**651 et 669 sont mot pour mot celles de `kampagne`** ; leur reecriture porte sur les
lignes 653-667 (la boucle `gelebteMinuten`, pour la nuit du changement d'heure). Il n'y a
donc pas de conflit de texte sur mes deux lignes. Et si une resolution de fusion les
ecrasait tout de meme, **cinq clauses du banc PAIE n°3 rougiraient** (⑤⑥⑦⑧⑨) : la
troncature est gardee par un banc, pas par la vigilance de quelqu'un.

La resolution juste, si git demande : garder **leur** boucle sur les minutes vecues ET
**ma** troncature du taux (`prozentSatz(r.proz)` a la garde et avant l'euro). Les deux
changements sont orthogonaux — l'un compte les minutes, l'autre tronque le taux.

Je ne touche pas a leur branche : ce n'est pas mon lot.

---

## 5. La mesure

`evidence/ORDRE-PAIE-4-CENTIME/mesure.txt` : le banc **30/30** ; les vingt recalculs a la
main en regard des vingt oracles ; les cinq mutations et leurs cinq rouges cibles ;
voisinage `modules/lohn` **163 fichiers / 1790 clauses**, `modules/ln` (LNW) **62 / 989** ;
eslint muet ; Gate Sweep **673 portes / 4206 verts / 0 rouge / 3197 ohne / 69 ohneTor**,
identique aux releves precedents.

Aucune dependance ajoutee. Aucun droit touche. Aucune source de production modifiee.
