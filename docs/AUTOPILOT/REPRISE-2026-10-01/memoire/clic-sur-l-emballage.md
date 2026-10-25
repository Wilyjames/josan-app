---
name: clic-sur-l-emballage
description: "Un clic « par le texte » qui choisit le plus petit élément tombe sur le DIV parent quand celui-ci ne contient que le bouton ; l'événement ne descend jamais, React ne voit rien, et la recette cherche le défaut dans le magasin"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-11T07:56:18.644Z
---

11.09.2026, campagne VT2609. Sept essais de rattachement d'une Rechnung (rz-lnb-rechnung, trois factures, deux jours) rendaient FAIL « ne se relit pas dans ZUGEORDNET » sans toast, sans erreur, sans écriture. J'ai cherché dans les droits RLS, dans la file d'écriture, dans l'état React des sélecteurs (tous justes). La mesure `window.__diagKlick` a tranché : le clic tombait sur `dom:DIV`, jamais `react:onClick`. Le helper `klick()` (scripts/v10/schirm/proben/_vt2609-kampagne.mjs) triait les candidats par longueur de texte ; un `div.rowbtns` qui ne contient QUE le bouton a le même texte que lui, l'ordre du document mettait le DIV devant, et `div.click()` ne clique pas l'enfant.

**Why:** un clic qui n'atteint pas le gestionnaire est indiscernable d'un gestionnaire qui ne fait rien ; tant qu'on n'a pas mesuré OÙ le clic tombe, tout diagnostic aval (magasin, droits, file) est du temps perdu. Deux heures ici.

**How to apply:**
- Parmi les candidats textuels, ne garder que les FEUILLES (aucun autre candidat contenu) ; c'est ce que `klick()` fait depuis le 11.09. Un bouton `disabled` ne compte pas comme cliqué.
- Dès qu'un geste « ne fait rien » sans toast ni erreur, instrumenter le clic AVANT d'accuser la porte : listener `click` en capture sur `document` + enveloppe de `__reactProps.onClick` du bouton, lire `window.__diagKlick` après.
- Les mêmes symptômes (rien, silence) valaient pour la Freigabe Kraftstoff : le formulaire restait ouvert parce que l'écran attend la journalisation (eventlog + archive 1,2 Mo) avant de rendre la main — durée à MESURER, pas à supposer (recette : 45 s et `dauer_s`).
Lié : [[faux-vert-picto-du-bouton]], [[banc-nest-pas-navigateur]], [[sonde-react-un-geste]].
