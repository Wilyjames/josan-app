---
name: couverture-par-ancre-pas-par-mot
description: "Le registre des 191 pages colorait par rapprochement de mots ; 12 titres inatteignables et des fonctions jouées lues comme absentes. Canal d'ancre ajouté le 14.09."
metadata: 
  node_type: memory
  type: project
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-16T20:21:06.479Z
---

`src/__tests__/seiten-abdeckung.test.js` colorait les 469 lignes de l'écran Diagnose en cherchant un mot rare du titre de la fonction dans le texte des gestes de la campagne. Deux ratés, tous deux lus comme « nicht gespielt », c'est à dire comme une absence.

**Le faux rouge prouvé.** `kraftstoff-ablehnen` (« Leitstand › Anfragen › ✕ Ablehnen ») porte quatre gestes PASS de la recette `rz-ks-ablehnen` et se lisait gris : « ablehnen », « anfragen », « leitstand » sont trop communs parmi les 469 titres.

**Les douze inatteignables.** Douze titres n'ont aucun mot de cinq lettres présent dans six titres au plus : `teamleiter-aufgabe-pruefung-aufheben`, `verwaltung-kosten-loeschen-retour`, `fuhrpark-adac-bearbeiten`, `fuhrpark-kfzkosten-erfassen`, `fuhrpark-anfrage-ma`, `kraftstoff-ablehnen`, `kraftstoff-pruefung-wieder-oeffnen`, `kraftstoff-zuordnung-aufheben`, `unterkunft-aendern`, `unterkunft-loeschen`, `fg-bestaetigen`, `fg-ablehnen`. Joués cent fois, ils seraient restés gris.

**Ce qui a été fait.** `gesteErgebnis(o, g, statut, lu, grund, be)` prend un sixième argument : les ancres du document que ce geste vient de jouer et de relire. `spielen.mjs` les porte au registre (`be`), et le banc rapproche par identité avant de rapprocher par mot. La ligne porte `kanal` (« anker », « wort » ou vide) et `summe` porte `durchAnker` / `durchWort`. Deux gardes : une ancre inconnue du document est refusée, et une ancre jouée sous un autre profil que celui de sa fiche est refusée.

**Ce qui reste du mot.** Le canal « wort » subsiste pour les 796 gestes de la campagne écrits avant. `durchWort` a vocation à tomber à zéro : il mesure ce qui reste d'indice dans un registre qui doit ne porter que des preuves.

Voir [[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]], [[bloc-be-jouer-les-469]].
