---
name: objectif-100-pour-cent-de-pass
description: "Ordre de le propriétaire du 23.09, trois fois de suite : « on doit etre a 100 % », « il ne doit plus y avoir de fail, corrige », « je dois avoir 100 % de pass ». Le panneau des 469 fonctions doit rendre 469 PASS : un BLOCKED n est plus un etat acceptable, un FAIL non plus. Ce que cela implique par famille, et la seule question qui reste a lui."
metadata:
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-23T17:08:25.467Z
---

Le 23.09, le panneau disait 162 PASS / 469 (34,5 %). le propriétaire a colle ce chiffre et ecrit : « on doit etre a 100 % », puis « il ne doit plus y avoir de fail. corrige », puis « je dois avoir 100 % de pass ». C est l objectif, sans nuance : 469 PASS. Le « tout vert et reellement joue » du 14.09 devient « tout PASS », ce qui exclut aussi les BLOCKED.

**Why:** un BLOCKED honnete protege le monde de la campagne, mais il ne prouve pas la fonction. le propriétaire veut la preuve de chaque fonction, pas la liste des raisons de ne pas la jouer.

**How to apply, par famille (etat au 23.09 soir) :**
1. Les 155 « jamais jouees » (famine memoire) : rejouer suffit, aucune correction — le troisieme tour (paquet index-bhP0ixiH.js) les joue.
2. Les rouges de RECETTE : corriger la recette (fait pour 15 lots, adapte pour 38 aux boites a motif), remesurer.
3. Les rouges d APPLICATION (l ecran contredit la fiche) : corriger `src/`, suite, deployer staging puis production, remesurer. L ordre « corrige tout » couvre cela ; `git add` explicite, l autre fenetre travaille dans le meme arbre.
4. Les BLOCKED par PRECONDITION d un autre profil : cabler la chaine — le lot qui possede la precondition la pose, marquee et reversible (fait : semence BE-KS1, Kasten BE-EL2, Nachtrag BE-PM ; reste : Freigabe par un Urlaub genehmigt, Ist-Zeit hors tolerance, cas Lohn ouvert, Bewertung).
5. Les BLOCKED « un refaire qui ecrit du neuf » : inverser l ordre quand c est possible (POSER son propre objet puis le RETIRER rend l etat de depart, comme chefin-durchfuehrung) ; quand ce n est pas possible (remise a zero de TOUTES les affectations du monde), c est la famille 6.
6. Les BLOCKED de DROIT : accorder le domaine dans `src/lib/roles.js` avec justification, comme pour le teamleiter (`rentab`) — le propriétaire a dit « il prend les decisions » ; le dire a chaque fois.
7. Les INJOUABLES SANS DETRUIRE LE MONDE (`docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json`, 15 + ce que le 23.09 a ajoute) : sept gestes du Master vident le Verlauf, les sauvegardes, le stockage des LN et fiches de paie, ou font sortir des invitations de la maison ; `passwort` est interdit par REZEPTE §1.3 ; `neue-version` decrit un bandeau que l app n a plus ; `erstlogin` et `sans-fiche` exigent un compte dans un autre etat. Pour ceux-la, 100 % exige SOIT de jouer sur un monde qu on accepte de perdre (contraire a l ordre du 13.09 « ne pas effacer les donnees de test »), SOIT un changement d application ou de regle. **La question a le propriétaire est posee le 23.09 ; ne pas detruire le monde sur une lecture implicite de « 100 % » : attendre son oui explicite pour cette famille seulement, et avancer sur les six autres sans attendre.**

Voir [[bloc-be-point-de-reprise]], [[rouge-se-corrige-sans-demander]], [[donnees-de-test-ne-pas-effacer]], [[un-pass-qui-commente-le-desastre]].
