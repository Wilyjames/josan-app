PRÊT · Bauer `rest` (D2), Teil `verlauf`, Bauer `ged` (Z_ged) · c2/direkt-rest-1223 @ aca92ec8e4e · égalité rest 41 990/41 990 (octet pour octet, deux jeux), verlauf 164/164 · rest 70 ms, verlauf 35 ms, ged 113 ms

## Dernières corrections avant h96 (23.12., COORD2)
La branche contient h96 @ c9c81d073f7 ; elle ne change que `rest`, `ged` et leur test.
1. **Montants** : `form/ohneRecht.js` les enlève de D2 et de Z_ged avant la livraison, sauf pour la Geschäftsführung (règle de K12, plus les réglages en €). Profil inconnu = aucun droit. Mesuré sur la chaîne, Einsatzleitung et Administrator : 0 montant en € dans D2 et Z_ged.
2. **wer** : vient de DRAN (`dranFuerFall`) ; sans DRAN, le profil responsable reste et D2.ng le dit. Le profil responsable garde aussi le Fall dans sa liste.
3. **Chaîne rejouée avec les Teile de cette nuit** (réunion à blanc, h96 @ f0f9ce72ec4 et 17 branches) : Geschäftsführung 75/75 (cette semaine et 01.01.2027), Administrator 75/75, Einsatzleitung 72/75 (`einst_pult`, `einst`, `netzv` : refus de droit). `rest`, `verlauf`, `ged` finis partout, 58 à 195 ms.
   Page du bus, vrai plan de ville : 127 lieux, 690 pièces, 17 profils, 0 erreur, quatre mondes à 1440, deux à 390. Corrigé en passant dans `gelernt.js` : l'Einsatzleitung lisait « null Vorschläge ».
Tests UTC et Berlin : rest, ged, verlauf, rechte 36/36 sur la tête. Dossier entier avant la dernière fusion : 563/564, seul rouge `bau`/paie, corrigé depuis dans h96.
**Pas dans l'essai à blanc** (conflit avec le reste) : innen-w1, tempo, kosten-kern. L'égalité des 41 990 valeurs n'a pas été rejouée après ces corrections.
**Reste chez d'autres** : hors direction, D1 (« Kosten bisher … € », `haeuser`), Z_betr et Z_einst portent encore des montants à la source ; `fuerProfil` de l'hôte doit donc rester. `einstellen.test.js` dure 16 s seul pour une limite de 20 s : il tombe quand la machine est chargée.

**À poser par COORD2** : migration `20261223011000_planspiel_gedaechtnis_zahlen_1223` (dans la branche, avec son inverse). Une fonction, lecture seule, Geschäftsführung et Administrator, qui rend des nombres, des dates et des états. Sans elle : réponses et Unterkunft s'affichent, la partie Zwilling dit « nicht gelesen ».

## Pour la réunion (C2-ROUGES-SUITE)
La branche contient c2/direkt-lauf-1223 @ 543ad47001c. Dans `lauf.js` j'ai ajouté `gern: [...]` (5 lignes, testé), aussi demandé par C2-PLAN-STUNDE : ce qu'un Teil prend s'il est là, sans être arrêté par son absence. En cas de conflit : garder la version de C2-PLAN-QUELLEN plus ces lignes.

## Noms lus par `rest`
Obligatoires : D1 et KENN (la « kennung » de bauen.mjs) du Bauer `haeuser`, IQ. Facultatifs : BAU, VERLAUF, FAELLE (résultat de f/f8.js), MOTOREN, STUNDEOUT, PROFILE, SIGNALE, ABLAEUFE, EINSTELLEN.
De K1 : KOMMTBAU et SZENBAU, sous les noms qu'il livre. S'ils manquent, D2.ng le dit.
Ce qui manque est nommé dans D2.ng et Z_ged.ng = [[partie, raison] …], la partie vaut null. Depuis `seite/ungelesen.js`, la page tient et écrit « nicht gelesen » (voir R1).

## Écarts voulus
- `verlauf` : lu par la porte de l'app (droits, montants masqués ; les lignes d'audit sans action ne sont plus comptées) ; un Verlauf vide ne plante plus ; un Verlauf éteint est une erreur dite, pas 0 ; les domaines de paie bruts (geld, lohn…) sont fermés aussi ; vrai numéro de semaine à cheval sur l'an.
- `ged` : le script d'origine (zusatz-ged.py) n'est pas sur le bus. **Pas d'égalité contre lui** : la forme de muster/d3 est tenue champ par champ, et l'habitude de réponse est égale à la règle de l'app (`antwortGewohnheit`). Cinq champs que la page ne lit pas ne sont plus livrés : g.buerochat, ent.netz, auto.ersatzOrte, bereich28.zentral, et deux nombres de auto.profile. Nuit = passe minuit ou commence à 20 h ou après : ma règle, à confirmer.

## Page (`seite/gelernt.js`, `seite/autopilot.js`, sur le bus)
Une partie non lue de Z_ged dit « Nicht gelesen » au lieu de casser la page ou d'écrire « undefined » ; la date « 19.12.2026 » et « Kopie » en dur ont disparu de ces écrans ; sans Stufe lue, l'autopilot de la Probe ne suppose plus 4. Page montée (données anonymes, montieren.py), Chromium 1440, trois mémoires (modèle, mon Bauer sur le banc, rien de lu) : 4 vues Gelernt et 4 vues Autopilot, 0 erreur de page, 0 « undefined ».

## Réserve R1 : tous les Teile livrés, réunis à blanc, sur trois mondes inventés
Copie jetable, jamais poussée : h96 @ f032e84fca6 + 17 branches c2 + 9 branches c4 = **64 Teile et Bauer, aucun besoin sans fournisseur, aucun cercle**. Trois mondes : semaine du 23.12.2026 · 01.01.2027 (KW 53) · 13.01.2027, semaine vide et 0 véhicule. **64/64 calculés dans chacun.** Deux requêtes refusées, à voir par C2-KONZEPT-RECHTE : `planspiel_lese_sicht_1223` 400, `v2_praeferenzen_lesen` 404.

Conflits de fusion (2) :
- `simkern/index.js`, optimum contre kern, ligne `umfang` : j'ai pris `ganz ? "alle" : Array.isArray(opt.umfang) ? opt.umfang : neuOffen`. À confirmer par C2-SIM-KERN et C2-KONZEPT-OPTIMUM.
- `zwillingRegler/leitstand/fichenIndex.json`, K2 : fichier généré, à refaire.

Trouvé en ouvrant la page sur ces sorties, corrigé sur le bus (`seite/`) :
| Avant | Maintenant |
|---|---|
| Verlauf vide : plantage au premier clic sur Verlauf ou Wiedergabe | « Im Verlauf steht noch kein Eintrag. » |
| Aucun chantier dans la semaine : la page ne s'ouvre pas | elle s'ouvre |
| Aucun Fall ouvert : la page ne s'ouvre pas ; un profil sans Fall lisait « Lohn bleibt außen » | « Kein offener Fall » |
| Un seul Teil en panne (Fälle, moteurs, heure, profils, signaux ou maisons) : page blanche | la page reste, ce morceau dit « nicht gelesen », les nombres « – » |
| « im Mittel nach null Tagen » | la phrase sans le chiffre |
Une lecture abîmée échoue toujours, comme voulu : la dernière bonne page reste.

Parcours automatique (75 lieux, 482 pièces, tous les Fälle, 17 profils, quatre vues) : 0 erreur et 0 « undefined / null / NaN » sur les trois mondes et huit pannes, à 1440 ; cinq de ces cas aussi à 390. Après la dernière retouche de `ungelesen.js`, parcours rejoué sur tous, dont neuf coupés par le temps (38 à 66 lieux) : toujours 0. Épreuve du direct de C2-PLAN-DESIGN sur l'exemplaire : 142/145 avant comme après ; les 3 rouges sont le même « MNaN » dans un tracé, avec mon plan de ville de remplacement.

**Pas couvert** : le monde inventé n'a AUCUN Eintrag de Verlauf, donc Verlauf rempli seulement sur l'exemplaire ; Z_einst et Z_vorab ne sont livrés par personne encore.

## Réserve R2 : les plus lents (banc, deuxième passage 30,1 s, premier 44,7 s, trois bancs en parallèle)
1. `bau` 5,8 s · 2. `szenarien` 5,2 s · 3. `szenen` 4,6 s. `szenarien` et `szenen` jouent chacun les mêmes événements (szenarioRechnen) : si K1 prend SZERG, environ 5 s de moins. Blocage de l'écran le plus long : `quellen` 1,7 s (3,2 s au premier passage), `einst_katalog` 1,8 s.

## Pas vérifié
La vraie base ; un vrai téléphone. Mon plan de ville est un remplacement : la place des maisons n'est pas jugée ici.
