# K8 · relevé des 101 trous de PROFIL-TAGE, avec une cause par trou

Étape dite par la coordination le 12.10.2026. Relevé, pas réparation : rien
n'est corrigé ici, aucun registre partagé n'est posé, et `PROFIL-TAGE.json`
n'a pas été réécrit (la table est recalculée en mémoire par
`profilTageRechnen`, qui est pure).

**Tête mesurée : `4a89e62de`** (train 4). Mesuré ce jour, pas hérité. À
rejouer :

    node scripts/v10/lauf4/profil-tage.mjs

Chiffres de contrôle sur cette tête : **7 278 gestes**, 16 profils, 28 jours
(les 21 de la fenêtre plus les 7 jours d'hiver ciblés), **101 trous**, et
**aucun jour sans geste**.

## Le fait qui commande tout le reste

**Les 101 trous tombent sur les 7 jours d'hiver. Il n'y en a AUCUN sur les 21
jours de la fenêtre.** Du 26.11 au 16.12, les seize profils sont acteurs
chaque jour, sans exception. C'est la première chose à savoir, et elle ne se
voyait pas dans la table : le `motif` qu'elle écrit est le même pour les 101
(« aucun geste acteur ce jour, alors que N gestes d'autres profils y sont
posés »), ce qui est vrai et n'apprend rien.

## La preuve de la cause, chez le producteur

Elle tient en une phrase, et elle n'est pas déduite de la table : elle est
écrite au-dessus de la définition de `WINTERTAGE`, dans
`scripts/v10/lauf4/geste-schema.mjs:30-40`.

> « Les jours d'hiver ciblés, après les 21 jours (décision de le propriétaire du
> 11.10.2026 au soir, après la clause 546 : « 21 jours avec les jours d'hiver
> ciblés »). **Ils ne jouent que ce qui n'arrive jamais avant le 16.12** :
> Noël et ses Feiertage (le 26.12 tombe un samedi), la fin de l'année, la
> reprise et le changement d'année (report d'Urlaub, conditions datées du
> 01.01), la clôture de décembre au troisième jour ouvré comme celle de
> novembre le 03.12, et une correction après cette seconde clôture. **Les
> jours entre deux ne sont pas joués.** »

Un jour d'hiver n'est donc pas une journée de travail amputée : c'est un jour
à THÈME, qui ne joue qu'une chose. Le profil que ce thème n'appelle pas n'a
rien à y faire, et son absence est un fait du scénario, pas un oubli.

## Les sept jours, leur thème, et leurs trous

Chaque ligne se vérifie en lisant les gestes du jour : les profils acteurs
sont exactement ceux que le thème appelle, et personne d'autre.

| jour | ce que le producteur dit que ce jour joue | profils acteurs | gestes | trous |
|---|---|---|---|---|
| 2026-12-24 | Noel, veille : les deux Feiertage marques au plan de la KW52 | einsatzleiter | 1 | **15** |
| 2026-12-25 | Noel : un Feiertag se lit dans les heures, aucune Schicht | mitarbeiter | 1 | **15** |
| 2026-12-26 | Lendemain de Noel, un samedi aussi ferie : les Feiertage payes au contrat | lohn | 1 | **15** |
| 2026-12-31 | Fin d'annee : la KW53 de 2026 passe a la KW1 de 2027 | einsatzleiter | 1 | **15** |
| 2027-01-04 | Reprise et changement d'annee : report d'Urlaub, AZK d'une annee a l'autre | lohn, verwaltung | 2 | **14** |
| 2027-01-06 | Cloture de decembre au troisieme jour ouvre, seconde cloture du test | lohn | 3 | **15** |
| 2027-01-07 | Correction apres la seconde cloture, et les cascades d'Austritt | lohn, master, gf, verwaltung | 12 | **12** |
| | | | **21** | **101** |

`2026-12-24` (15) : fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb, lohn, master, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft, verwaltung  
`2026-12-25` (15) : einsatzleiter, fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb, lohn, master, material, projektmanager, qm, statistiker, teamleiter, unterkunft, verwaltung  
`2026-12-26` (15) : einsatzleiter, fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb, master, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft, verwaltung  
`2026-12-31` (15) : fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb, lohn, master, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft, verwaltung  
`2027-01-04` (14) : einsatzleiter, fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb, master, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft  
`2027-01-06` (15) : einsatzleiter, fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb, master, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft, verwaltung  
`2027-01-07` (12) : einsatzleiter, fahrgemeinschaft, fuhrpark, kraftstoff, lnb, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft  

## Verdict : 101 légitimes, 0 dette

Le compte que la coordination attendait sous la forme « 70 légitimes, 31
dettes » est ici **101 et 0**, et ce n'est pas une façon de se débarrasser de
la question. Trois contrôles ont été faits avant de l'écrire.

**Un.** Le thème de chaque jour appelle un ou plusieurs profils nommés, et
pour les sept jours, les profils acteurs sont EXACTEMENT ceux-là. Aucun jour
ne nomme un profil qui n'aurait pas joué. Un trou serait une dette si le
thème appelait un profil absent : cela n'arrive pas une seule fois.

**Deux.** Le seul jour pour lequel le producteur nomme un PRÉCÉDENT est le
06.01 (« comme celle de novembre le 03.12 »), et c'est donc le seul endroit
où une dette pouvait se prouver par comparaison. Sur le 03.12, la clôture de
novembre implique, outre la Lohn, le `master` (qui, seul à pouvoir rouvrir,
ne rouvre pas) et le `statistiker` (refusé faute de droit). Ni l'un ni
l'autre ne rejoue le 06.01. Ce n'est pas une dette, et c'est la même phrase
du producteur qui le dit : les jours d'hiver ne jouent QUE ce qui n'arrive
jamais avant le 16.12. Le refus du statisticien et la retenue du master sont
déjà joués le 03.12 ; les rejouer serait hors du mandat de ces jours.

**Trois.** Les trous ne sont pas des cellules muettes. Sur les jours où ils
tombent, les profils concernés sont souvent LECTEURS du fait du jour : le
24.12 le `mitarbeiter` lit que les Feiertage sont au plan, le 26.12 il lit
que ses Feiertage sont payés, le 07.01 le `master` et plusieurs métiers lisent
les cascades d'Austritt. Être lecteur et non acteur est le rôle que le
scénario leur donne ce jour-là, et la table compte déjà cette colonne.

## Ce que le relevé a trouvé en chemin, et qui n'est PAS un trou

**La clôture de décembre n'a pas son second verrou.** Mesuré sur tout le
Drehbuch : `abschlussRepository.schliessen` et
`bueroRepository.monatSchliessen` vont toujours par paire. Le 03.12 la Lohn
ferme le Lohn-Monat PUIS le Büro-Monat, et le texte du geste le nomme
lui-même « deuxième verrou, indépendant » ; le 06.12 le Master referme les
deux. Le 06.01, `abschlussRepository.schliessen` est seul :
`bueroRepository.monatSchliessen` n'est joué nulle part pour décembre.

Or le producteur dit que la clôture de décembre est « comme celle de novembre
le 03.12 ». Soit le second verrou manque au scénario de décembre, soit il est
volontairement hors mandat et il faut le dire.

**Ce n'est pas un des 101 trous**, et je ne le compte pas comme tel : le
profil `lohn` EST acteur le 06.01, la cellule est pleine. C'est un geste
absent dans une cellule pleine, donc invisible à `PROFIL-TAGE` par
construction. **C'est une décision de contenu : elle remonte à la
coordination, je ne la tranche pas et je ne pose rien.**

## Ce que PROFIL-TAGE ne peut pas voir

Deux limites, dites pour qu'on ne demande pas à cette table ce qu'elle ne
rend pas.

La table compte des CELLULES, pas des gestes : une cellule pleine d'un seul
geste et une cellule pleine de quarante se lisent pareil. Le manque ci-dessus
en est la démonstration.

Et le producteur le dit déjà pour sa part : un profil jamais lecteur d'un
module qu'il a le droit de lire demande `PROFILE-LAUF-4.json` (lot K10), que
la table déclare « inconnu » tant que cette source n'existe pas.
