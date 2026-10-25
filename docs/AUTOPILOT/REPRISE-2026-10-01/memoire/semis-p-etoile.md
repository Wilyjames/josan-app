---
name: semis-p-etoile
description: "Le semis de vérification P-* — comment fabriquer les données manquantes pour jouer une unité, et les effacer après"
metadata: 
  node_type: memory
  type: project
  originSessionId: 8e5165b1-026d-46e5-adb3-29513f8eef91
  modified: 2026-08-15T11:57:55.170Z
---

Quand une unité est muette faute de **faits** (pas de code), on sème des données
de vérification via `src/modules/einsatzsteuerung/saat.js` + le panneau
`?saat=1` dans le Wochenplan (bouton **Säen** / **Purgieren**).

Trois règles non négociables, écrites dans le fichier :
1. tout porte le préfixe `P-` — on efface ce qui est **nommé**, pas ce qu'on
   croit avoir créé ;
2. additif, jamais destructif ;
3. **les distances ne relient que des adresses `P-`** — une distance inventée
   entre deux adresses réelles ferait partir de vraies personnes sur le
   mauvais chantier.

Le panneau vit **dans l'app**, pas dans la console : un semis lancé depuis la
console passe par une seconde instance des modules — la base reçoit les
écritures mais l'état React ne bouge pas (voir [[verification-navigateur-piege]]
et [[sonde-react-un-geste]]).

**Why:** sans faits, aucune règle ne se prouve à l'écran, et un écran vide se
lit comme « tout va bien ».

**How to apply:** semer → mesurer à l'écran → purger → **revérifier après
rechargement complet et en production**. Le semis couvre : Mitarbeiter+taux,
Baustelle+Schichten+postes ouverts, Scheine asymétriques (dont un périmé),
distances, Ist biaisés, permis+véhicules+consommation, Unterkunft+Belegungen,
et `fahrzeugKostenTag`.
