---
name: un-pass-qui-commente-le-desastre
description: "15e faux vert, le plus dangereux (23.09) : la recette abime le monde, echoue a le remettre en etat, et rend PASS en RACONTANT l echec dans un champ (warnung, aufgeraeumt) ou dans un drapeau calcule et jamais oppose. Trouve dans 8 des 15 lots repares. Et la distinction qui evite d en faire une vague de faux rouges : remettre le MONDE en etat garde le verdict, nettoyer SON PROPRE objet d essai ne le garde pas."
metadata:
  node_type: memory
  type: project
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-23T13:27:50.622Z
---

Le 23.09, trois manches de contre-verification adverse (Opus) sur les quinze lots du bloc BE ont trouve la meme faute dans huit d entre eux, sous quatre deguisements :

. un drapeau calcule et jamais oppose : `const alleWieder = !wieder.offen.length` puis `return { statut: "PASS" }` inconditionnel ;
. un champ qui RACONTE l echec pendant que le statut reste vert : `warnung: "des decisions du monde n ont pas pu etre reposees"`, `aufgeraeumt: { ok: false }` ;
. une fonction de sortie qui enrichit `lu` et ne touche jamais `res.statut` : `schluss(res)` ajoute `lu.aufraeumen` et rend `{ ...res, lu }` ;
. un `return { statut: "PASS" }` dans la branche meme du nettoyage rate, parfois sans `grund`.

Le cas le plus grave : `statistiker-alle-zuruecksetzen` remet a zero les dix-sept affectations de la campagne puis les repose une par une. Tous les chemins d echec de la repose tombaient dans un PASS ecrit en dur. Dix-sept decisions pouvaient rester amputees pendant que la ligne du registre etait verte. Tant que l ancre restait BLOCKED, cela ne coutait rien ; le jour ou on la repare pour qu elle joue, la faute devient reelle. **Reparer une ancre pour la rendre verte peut armer une bombe qui dormait.**

**LA DISTINCTION QUI EVITE LA VAGUE DE FAUX ROUGES.** Deux nettoyages ne se valent pas :
. remettre en etat le MONDE (une donnee de la campagne qu on a defaite, deplacee, close) : le verdict en DEPEND. Echec de la repose → FAIL, et le motif nomme l objet reste casse et le geste qui le repare a la main.
. retirer SON PROPRE objet d essai (un Ziel, un Bericht, un vehicule que le lot a cree, marques BE-xx) : la fonction a ete prouvee, le verdict reste PASS ; l echec se DIT dans `lu`, et le tour suivant doit RECONNAITRE l objet laisse au lieu d en empiler un second.
Verifie le 23.09 : les 38 lots commites avant cette date ne portent PAS la faute (`fuhrpark-1` garde son PASS par `if (!zurueck.ok || !wiederOk) return FAIL`, `lohn-2` et `fahrgemeinschaft-2` de meme) ; les quatre sites qui ressemblaient a la faute nettoyaient l objet du lot, pas le monde.

**How to apply:** avant de commiter une recette, `grep -n 'statut: "PASS"'` sur le fichier et remonter CHAQUE chemin : la recette a-t-elle pose un fait sur le monde qu elle devait defaire ? si oui, le PASS depend-il du succes RELU de la repose ? Un drapeau dans `lu` qui n entre dans aucun predicat est la signature. Voir [[verifier-la-porte-de-retour-avant-de-poser]], [[un-bouton-qui-ouvre-une-question]], [[banc-nest-pas-navigateur]], [[bloc-be-point-de-reprise]].
