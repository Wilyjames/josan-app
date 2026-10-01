---
name: innertext-sous-details-ferme-et-morceau-a-la-demande
description: "13e et 14e faux rouges (17.09) : innerText d une cellule sous un <details> FERME rend « » en Chrome (deux Zuordnungen closes lues {baustelle:\"\", bis:\"\"}) → textContent ; et une section portee par un morceau charge a la demande (faul, App.jsx:309/312) n existe pas encore juste apres la navigation (Schwarzes Brett, Projekte du Statistiker) → l attendre jusqu a 40 s, nommer le squelette."
metadata: 
  node_type: memory
  type: project
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-17T12:39:00.941Z
---

Deux formes vues le meme jour sur le second tour du bloc BE.

**innerText sous un details ferme.** `UnterkunftZuordnungen.jsx` range la table des Zuordnungen closes sous un `<details>` replie ; Chrome ne met pas ce contenu en page, et `innerText` y rend la chaine vide alors que `textContent` porte le texte. La recette lisait `{baustelle:"", bis:""}` sur deux lignes bien reelles et concluait « pas arrivee dans Beendete ». Meme famille que « un format qui ne colle pas se lit comme une absence » : la valeur existe, l instrument la lit vide. Sous un `details` ferme, un `display:none` ou un `hidden`, lire `textContent` ; garder `innerText` seulement pour ce que l oeil voit vraiment.

**La section arrive apres l ecran.** `ProjekteBereich` et le Schwarzes Brett sont des morceaux `faul(() => import(...))` (App.jsx:309, 312) avec un squelette `.skel-lade`. `zumSchirm` rend la main des que la barre de l ecran est la ; la section lue UNE fois juste apres n existe pas encore, et le rouge disait « l ecran ne rend pas sa section ». Attendre la section jusqu a 40 s, avant et apres un rechargement, et dire dans le BLOCKED si le squelette est encore la ou si un bandeau d erreur a pris sa place.

**How to apply:** un « ne rend pas sa section » ou des cellules vides sur une table repliee sont d abord des soupcons d instrument ; verifier `faul(` dans App.jsx et la presence d un `<details>` avant d accuser l app. Voir [[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]], [[defilement-anime-trompe-la-mesure]], [[chargement-95-morceaux-eager]].
