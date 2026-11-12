# ORDRE PAIE n°4 — « le calcul du lohn doit etre precis »

**Ligne** O4 (paie et administration) · **branche** `sim5/korrektur-o4` · **22.10.2026**
**Regle de le propriétaire**, 22 h 15, verifiee a la source : `CONSIGNES-SIM5.md` §0 bis l.272,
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
rougir seize clauses**. La regle de le propriétaire est donc mesuree, pas supposee.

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

## 5. SECONDE PASSE — UN DEFAUT TROUVE, ET IL COUTE UN CENTIME AU SALARIE

La coordination a demande d'etendre le banc a M06–M12. Ceux-la n'existent nulle part
(§3) ; mais la demande portait quelque chose de juste, et je l'ai suivi : **les cinq
salaries de la fixture ont tous un taux rond et une journee de 480 minutes**, donc
`taux_ct x 480 / 60 = taux_ct x 8`, un nombre **entier** de centimes, toujours. La regle
« exact au centime » n'avait jamais ete eprouvee **la ou les centimes naissent**.

J'ai donc pose sept profils d'epreuve — **mes** entrees, pas les M06–M12 de la campagne —
chaque oracle calcule a la main depuis la regle ecrite. Six concordent. Le septieme non.

### Le chiffre

**M10 : 14,03 €/h x 330 min = 77,165 € exactement, en decimal.**

| | |
|---|---|
| la regle ecrite de la maison (`format.js`, mot pour mot) | « Deux decimales, a l'arrondi du demi **vers le haut** » → **77,17 €** |
| ce que la ligne paie | **77,16 €** |
| **ecart** | **−1 centime, au detriment du salarie** |

**Cause** : 77,165 ne se stocke pas en binaire. Le double le plus proche est
`77.16499999999999` ; `x 100` donne `7716.499999999999` ; `Math.round` descend a 7716.
**La regle n'est pas en cause — c'est le binaire, et la maison dit elle-meme appliquer
l'autre.**

### L'ampleur, en force brute sur l'expression REELLE de la maison

Sur les **1 440 720** couples taux x minutes (taux de 10,00 a 30,00 € au centime,
1 a 720 minutes), avec `grund = eff.net/60*rate` (`lohn.js:777`) arrondi par `geldLinie` :

- **10 887 ecarts (0,756 %)** ;
- **tous d'un centime** ;
- **tous au detriment du salarie** — la ligne ne paie jamais le centime du dessus ;
- **aucun a 480 minutes**, la journee de la fixture. C'est exactement pourquoi les vingt
  oracles du §1 passaient tous : ils ne pouvaient pas voir ce defaut.

*Note de methode, parce que je m'etais trompe* : mon premier balayage annonçait 11 741. Il
calculait `taux x minutes / 60` ; la maison calcule `(minutes / 60) x taux`, et l'ordre des
operations change le resultat binaire. **Le chiffre juste est 10 887** ; le premier ne doit
pas etre repris. Trois autres de mes suppositions ont ete corrigees de la meme façon par le
banc en cours d'ecriture (`16,67 + 1,33` vaut exactement 18 en IEEE754, contrairement a ce
que j'avais ecrit ; `89.03999999999999 x 100` vaut exactement 8904) — elles sont dans le
code du banc, en clair, avec la mention de l'erreur.

### Pourquoi je ne le corrige pas, et ce que coute le correctif

`geldLinie` delegue a `rund2`, qui vit dans **`src/lib/format.js` — hors de mon
perimetre**. Et le banc **`n°482` GELE ce bord** : sa clause ① exige que `geldLinie` rende
exactement ce que rendait l'ecriture copiee (`1.005` et `2.675` compris), sa clause ② que
`geldLinie(1.005) === rund2(1.005)`. Ce gel a ete pose pour prouver qu'un **remaniement** ne
changeait rien — **pas pour trancher la regle du demi**. Le trancher est une decision.

Pour qu'elle soit chiffree et non devinee, j'ai **mesure** ce que le correctif couterait.
Candidat, une ligne, la meme technique que `prozentSatz` de l'ORDRE PAIE n°3 — nettoyer le
bruit binaire avant d'arrondir :

```js
export const rund2=(x)=>Math.round(Number(((+x||0)*100).toPrecision(15)))/100;
```

Pose en mutation **jetable**, puis retire. Ce qui rougit, exactement :

| | |
|---|---|
| mon banc au centime | **1 rouge / 43** — ma clause ⑫, faite pour basculer |
| banc `n°482` (le gel) | **1 rouge / 4** — sa clause ① |
| voisinage `lohn` | **1 rouge / 1803** — le meme, aucun autre |
| `statistik` | 0 rouge / 728 |
| `kraftstoff` | 0 rouge / 746 |
| `dokumentation` | 0 rouge / 168 |
| `ln` (LNW) | 0 rouge / 989 |

**Rayon total : DEUX clauses, et les deux epinglent volontairement l'ancien
comportement.** Aucun autre calcul de la maison ne depend de ce bord. Ce n'est donc pas un
changement risque — c'est un changement qui demande un mot.

**Ma clause ⑫ est VERTE et dit la verite** : elle mesure l'**ecart** (`toBe(1)` centime) au
lieu de faire du defaut une loi. Le jour ou la decision tombe, elle rougit et pointe droit
sur ce paragraphe ; on la passe alors a zero. Je n'ai cree aucun rouge sans un mot de
le propriétaire, comme sa regle du 23.10 00 h 05 le demande.

---

## 6. La mesure

`evidence/ORDRE-PAIE-4-CENTIME/mesure.txt` : le banc **43/43** ; les vingt recalculs a la
main en regard des vingt oracles ; les cinq mutations et leurs cinq rouges cibles ;
voisinage `modules/lohn` **163 fichiers / 1803 clauses**, `modules/ln` (LNW) **62 / 989** ;
le banc `n°482` **4/4, intact** ;
eslint muet ; Gate Sweep **673 portes / 4206 verts / 0 rouge / 3197 ohne / 69 ohneTor**,
identique aux releves precedents.

Aucune dependance ajoutee. Aucun droit touche. Aucune source de production modifiee.

---

## 7. L'ECART EST FERME — decision de le propriétaire, et les chiffres

**BLANC-O4-PAIE-04 est tranche.** Regle de le propriétaire du 21 h 12, citee dans la decision :
« *la paie est exacte au centime ; toute difference, meme d'un centime, est un ECART,
jamais arrondie dans l'autre sens* » — portee au §0 bis le 22.10 a 21 h 57 (`dc12e6590`),
qui ouvre `src/lib/format.js` a O4 au titre du §9. Verifiee a la source avant d'y toucher.

### Le correctif

`src/lib/format.js:42`, **une ligne pour une ligne** (hunk `@@ -42 +42 @@`, 382 lignes
inchangees ; les lignes citees par ailleurs — 16, 71, 103, 123, 145 — n'ont pas bouge) :

```js
export const rund2=(x)=>Math.round(Number((((+x||0)*100)).toPrecision(15)))/100;
```

`rund2` **applique desormais la regle ecrite juste au-dessus de lui** (« deux decimales, a
l'arrondi du demi vers le haut »), le bruit binaire nettoye avant d'arrondir — la technique
de `prozentSatz` de l'ORDRE PAIE n°3.

### AVANT / APRES, sur les sept profils d'epreuve

| profil | taux | min | matiere exacte | AVANT | APRES | oracle a la main |
|---|---|---|---|---|---|---|
| M06 | 17,67 | 480 | 141,36 | 141,36 | 141,36 | 141,36 |
| M07 | 10,01 | 90 | 15,015 | 15,02 | 15,02 | 15,02 |
| M08 | 18,33 | 450 | 137,475 | 137,48 | 137,48 | 137,48 |
| M09 | 19,50 | 480 | 156 | 156,00 | 156,00 | 156,00 |
| **M10** | **14,03** | **330** | **77.16499999999999** | **77,16** | **77,17** | **77,17** |
| M11 | 11,13 | 480 | 89.03999999999999 | 89,04 | 89,04 | 89,04 |
| M12 | 0 | 480 | 0 | 0,00 | 0,00 | 0,00 |

**Un seul montant bouge, de +1 centime, et il va a l'endroit que le calcul a la main
donnait.** Les cinq salaries de la fixture (taux ronds, 480 min) : **verifie, aucun ne
bouge** — leur brut est un nombre entier de centimes, donc rien a arrondir. A l'echelle du
domaine : les **10 887** couples taux x minutes mesures gagnent le centime qui leur
revenait, et **aucun** ne part dans l'autre sens.

### LE RAYON ETAIT FAUX — il est de TROIS clauses, pas deux

Mon releve precedent annonçait deux clauses. **Il en manquait une**, et c'est un banc de la
maison qui l'a trouvee en rougissant :

| | |
|---|---|
| `n°482` ① | la photo gelee passe a la **regle ecrite**, raison ecrite dans l'en-tete. J'ai ajoute une clause **①bis** qui nomme la liste EXACTE des bords qui changent et exige qu'elle ne contienne rien d'autre : **un seul bord sur vingt-huit** |
| `bugs947/l04` ⑤ | **la clause que j'avais manquee.** Un « REFUS MOTIVE » ecrit « *pour qu'une correction future voie du premier coup ce qu'elle casse, et ou* » — il a servi exactement a cela, sur moi. Refus leve, avec sa raison |
| ma ⑫ | passe de **1 centime a 0**, sans changer de forme : elle mesurait l'ecart, elle mesure maintenant sa fermeture. L'ancien chiffre (7716) y reste, pour que ce qui a ete ferme se lise encore |

⚠ **Deux corrections de fait a la decision elle-meme**, par la mesure :
1. Elle annonçait deux bords changeants dans `n°482` (1,005 **et** 2,675). Il n'y en a
   **qu'un** : `2.675` rendait **deja** 2,68 (son double tombe au-dessus du demi).
2. Elle citait mon rayon de deux clauses — le mien etait incomplet, voir ci-dessus.

### Et la reponse a l'objection du refus

Le refus S065-2 disait : « *aucune des deux corrections proposees ne la supprime, elles la
DEPLACENT* ». L'objection etait juste **en general** — c'est precisement pourquoi il fallait
mesurer au lieu de raisonner. Sur les 1 440 720 couples du domaine reel de la paie, le
nettoyage du bruit corrige 10 887 montants et n'en deplace **aucun** dans l'autre sens. Le
deplacement redoute demanderait une valeur portant plus de quinze chiffres significatifs
d'intention : un montant n'en a jamais. `kraftstoff/logic.test.js`, que le refus citait,
reste vert **sans retouche**, parce qu'il calcule ses attentes AVEC `rund2`.

### Le vert, module par module

| | |
|---|---|
| mon banc au centime | **44/44** (M10 rejoint la boucle des profils) |
| `n°482` | **5/5** (① reecrite, ①bis ajoutee) |
| `bugs947/l04` S064/S065 | **6/6** (⑤ levee) |
| `modules/lohn` | **1804** |
| `modules/ln` (LNW) | **989** |
| `modules/statistik` | **728** |
| `modules/kraftstoff` | **746** |
| `modules/dokumentation` | **168** |
| `vt-lns/nachweis` + `lib/format.test.js` | **103** |
| les trois bancs qui citent `format.js` par ligne | **58** |
| eslint | aucune remarque |
| Gate Sweep | **673 / 4206 / 0 rouge / 3197 / 69** — identique |

Le releve de rayon a ete refait **systematiquement** cette fois : tous les bancs qui
nomment `rund2` ou `geldLinie`, module par module, plutot qu'une liste supposee.

