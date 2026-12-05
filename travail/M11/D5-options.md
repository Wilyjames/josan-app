# D5 : montants de location et schreiben.material (options pour la décision de la propriétaire)
M11, 05.12. Note de décision seulement : rien n'est codé. Aucun montant, aucun nom.

## Le constat
- **Serveur :** quand geld_sicht.material est à ein, la ligne complète de `state:material` part vers les porteurs de `material.miete_geld` **ou** de `schreiben.material`.
  - Champs concernés : preis, nebenkosten et endkosten des locations ; anhangId et anhangName ; les mêmes champs dans l'audit des locations.
  - Les autres profils reçoivent la part réduite, sans ces champs.
  - Où c'est écrit : migration 20261111109100 (lesematrix et règle « ohne », l.145-158) ; greffe 20261111422400 (Kaution, l.39-41).
- **Client :** l'écran ne regarde que `material.miete_geld` (`mieteGeldSicht`, src/modules/material/miete.js:333).
- **Aujourd'hui :** aucun effet. Les listes par défaut du code se recouvrent :
  - `schreiben.material` (MATERIAL_SCHREIBT, roles.js:930) = master, chefin, einsatzleiter, material ;
  - `material.miete_geld` (MIETE_GELD_ROLLEN) = les mêmes, plus lohn.
  - La table des droits de prod n'a pas été lue.

## Les écrans concernés
- **Material → Mietmaterial** (MaterialMiete.jsx) : Kennzahlen « laufende Mietkosten », colonnes de prix, export CSV, Kaution (mieteKaution.js). Le formulaire de saisie d'une location comprend le prix.
- **Material → Postfach, Wochen-Recap, Wochenrückblick** (MaterialPostfach, MaterialWocheRecap, MaterialWochenRueckblick, materialWoche.js, wochenRueckblick.js).
- **En-tête du module Material** (MaterialModulKopf.jsx).
- **Koordination → Kosten je Abteilung** (KostenJeAbteilung.jsx) : sans le droit, l'écran affiche « nicht gemessen ».
- **Controlling → Rentabilität** (sammler.js#kostenAusMietmaterial) : sans prix, la location sort des coûts. L'avertissement D4 « Mietmaterial nicht gemessen » le dit.

## Option A : ne rien changer au code, documenter
- **Serveur et client :** rien ne change.
- **Runbook :** une ligne dans docs/schalter/geld-sicht.md : « retirer material.miete_geld à un profil impose de lui retirer aussi schreiben.material ».
- **Risque sur les droits :** si l'on retire un jour `miete_geld` à un profil qui garde `schreiben.material`, l'écran lui cache les montants, mais ils arrivent quand même dans son navigateur, lisibles dans les outils de développement. La protection repose alors sur la discipline du runbook.

## Option B : aligner le serveur sur le client (lecture = material.miete_geld seul)
- **Serveur :** une migration neuve, sous une clé serveur AUS. Sous la clé, la permission `material.miete_geld|schreiben.material` devient `material.miete_geld`, à la lesematrix, dans la règle « ohne » et dans la greffe Kaution. Il faut aussi l'inverse et un banc pglite.
- **Client :** rien, pour la lecture.
- **Effet aujourd'hui :** nul, puisque les listes se recouvrent.
- **Risque sur les droits :**
  - le jour où un profil écrit dans Material sans avoir `miete_geld`, il saisit une location sans voir ni pouvoir relire le prix ;
  - **à vérifier avant tout codage :** que l'écriture d'un profil qui reçoit la part réduite ne réécrit pas les prix à vide. La règle de la base est « schreiben: ganz » ; il faut un banc de non-perte.
  - Le formulaire de saisie devrait alors cacher ou bloquer le champ prix pour ce profil, ce qui touche le client.

## Option C : aligner le client sur le serveur (montrer les montants aux porteurs de schreiben.material)
- **Serveur :** rien.
- **Client :** `mieteGeldSicht` accepterait aussi `schreiben.material`. Tous les écrans de la liste ci-dessus suivent cette fonction.
- **Effet aujourd'hui :** nul.
- **Risque sur les droits :** le droit `material.miete_geld` ne décide plus seul. Celui qui reçoit l'écriture de Material voit l'argent de la location, même si la propriétaire voulait le lui cacher. Visibilité plus large, mais cohérente avec ce que le navigateur reçoit déjà.

## À trancher par la propriétaire
- **Question :** qui doit voir les montants de location ? Les seuls porteurs du droit « voir l'argent de la location » (A ou B), ou aussi tous ceux qui écrivent dans Material (C) ?
- **Recommandation de M11, si elle veut une garantie :** B. C'est la seule option où le serveur n'envoie pas ce que l'écran cache, mais elle demande le banc de non-perte à l'écriture. Sinon, A suffit tant que les listes de droits restent alignées.

## CORRECTIF (13:10Z) : l'option B n'est PAS sans effet ni sans risque
- **L'en-tête de la migration 20261111109100 (l.46-58)** dit pourquoi `schreiben.material` a été ajouté **exprès** (« qui écrit les locations lit ce qu'il écrit », consigne du 11.11) :
  - un profil qui saisit une location ou confirme une Rückgabe sans lire les montants enverrait une location neuve ;
  - la règle « ohne » en retirerait alors prix, Kaution et Mietschein, sans valeur serveur à remettre ;
  - il calculerait aussi un Endkosten sur des prix qu'il ne voit pas ;
  - bref, une **perte de données**.
- **Le même en-tête dit :** « aujourd'hui cela ne concerne que le Fuhrpark (schreiben.material sans material.miete_geld) ».
  - Les semences du code ne donnent pas schreiben.material au Fuhrpark. Le droit vient donc sans doute de la table des droits de prod, que M11 ne lit pas.
  - Mon « effet nul aujourd'hui » plus haut ne vaut donc que pour les listes par défaut du code, **pas forcément pour la prod**.
- **Conséquence :** l'option B seule (lecture = miete_geld) réintroduit ce risque de perte pour tout porteur de schreiben.material sans miete_geld.
- **Une option B sûre demande en plus de fermer l'écriture des locations** aux profils sans miete_geld : côté client, `mieteRecht` dans repository.js:3357 ; côté serveur, une garde sur l'écriture des lignes `miete`.
  - Fermer cette écriture, c'est **retirer un droit d'écriture** au Fuhrpark (s'il l'a en prod). Selon la règle du lot J, cela revient à la propriétaire.
- **Avant de coder, il faut :**
  - (1) lire en prod, en lecture seule, qui porte schreiben.material sans material.miete_geld (M3) ;
  - (2) une décision de la propriétaire : B avec fermeture de l'écriture des locations pour ces profils, ou A (documenter seulement).

## MESURE (13:20Z) : la perte est réelle sous B
- **Sonde :** pglite, avec le monde d'essai de `src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js` (le Fuhrpark porte schreiben.material sans miete_geld). geld_sicht.material est à ein, puis la permission de lecture devient `material.miete_geld` seul, à la lesematrix et dans la règle « ohne ». Sonde temporaire, non commitée.
- **Lecture du Fuhrpark :** il reçoit la part réduite, sans prix.
- **Location neuve saisie par le Fuhrpark, avec prix, Kaution et Mietschein :** stockée **sans** preis, nebenkosten, anhangId ni anhangName.
- **Rückgabe confirmée par le Fuhrpark, avec un Endkosten :** l'Endkosten stocké est **null** ; le calcul est perdu.
- **Les prix déjà stockés** restent intacts : la règle « ohne » les remet depuis le serveur.
- **Aujourd'hui (droit `miete_geld|schreiben.material`) :** tout est stocké tel quel.
- **Conclusion :** sous B seul, la non-perte n'est **pas** garantie côté serveur. Rien n'est commité ni poussé sur m11/d5-miete-geld-1205.
- **Ce qui la garantirait :** sous la même clé, le serveur **refuse** (23514 lisible) l'écriture d'un profil à part réduite qui ajoute une location ou change ses champs d'argent, au lieu de les retirer en silence. Côté client, `mieteRecht` exigerait miete_geld.
  - Le prix à payer : le Fuhrpark ne pourrait plus saisir de location ni confirmer de Rückgabe.
  - C'est un retrait de droit d'écriture, donc une décision de la propriétaire.

## DÉCISION M3 (13:07Z) : option A, documenter seulement. D5 CLOS
- **Rien ne change :** aucun droit, aucune migration. Le numéro 20261205104100 est libéré. La branche locale m11/d5-miete-geld-1205 est supprimée (rien n'avait été poussé).
- **La permission de lecture de `state:material` reste `material.miete_geld|schreiben.material`.**
  - Raison : qui écrit les locations doit lire ce qu'il écrit. Sinon, la règle « ohne » retire prix, Kaution et Mietschein d'une location neuve, et vide l'Endkosten d'une Rückgabe. La mesure pglite ci-dessus le montre.
- **Le runbook versionné le dit déjà :** `docs/schalter/geld-sicht.md`, l.13 (portée de geld_sicht.material), l.76 (la « Grenze » Fuhrpark), l.88 et l.102 (tableaux de décision). Aucun commit n'est nécessaire dans le dépôt.
- **Si la propriétaire veut un jour retirer les montants au Fuhrpark,** il faudra aussi lui fermer l'écriture des locations (ou lui donner material.miete_geld). C'est sa décision ; M3 la lui signale.
