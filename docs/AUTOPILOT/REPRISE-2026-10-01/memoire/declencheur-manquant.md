---
name: declencheur-manquant
description: "Troisième forme de défaut du dépôt : la règle est juste et lue, mais rien ne l'appelle au moment où le fait se produit"
metadata: 
  node_type: memory
  type: project
  modified: 2026-08-09T23:29:19.199Z
  originSessionId: 04f05188-586d-4b6d-941a-041b071f59b2
---

Trouvée le 10.08.2026 en jouant la cascade d'une Schicht annulée (S-076→S-080,
défauts n°35 à n°38). Elle complète les deux formes déjà connues :

1. **Une porte de trop annule la règle** — règle écrite en aval, court-circuitée
   en amont (n°26, n°27, n°30). Cf. [[refus-motif-obligatoire]].
2. **Une valeur sans consommateur** — la donnée s'écrit, s'affiche, et personne
   ne la lit (n°31, le statut `Problem`).
3. **Un déclencheur manquant** — la règle existe, elle est juste, elle a un
   consommateur, **et rien ne l'appelle au moment où le fait se produit.**

Les trois cas mesurés :
- `fgAktualitaet` attendait qu'un humain ouvre l'onglet Fahrgemeinschaft **sur
  le bon jour** ; entre-temps le conducteur voyait son covoiturage confirmé sous
  le message qui annulait sa mission.
- `stornoKandidaten` attendait un écran **jamais construit** — fonction écrite,
  testée, appelée par personne.
- `rueckzahlungsFaelle` attendait le statut `"ausgezahlt"` que le client
  **n'écrit jamais** : `annehmen()` pose `"angenommen"`, et c'est là que l'argent
  part.

**Why:** un test unitaire ne peut pas voir cette forme — **il est** le
déclencheur. Il appelle la fonction, elle répond juste, tout est vert. Seule une
chaîne jouée en entier, depuis l'acte réel, révèle que personne ne l'appelle.

**How to apply:** après avoir écrit ou trouvé une règle métier, poser la
question dans cet ordre — ① qui l'écrit, ② qui la lit, ③ **qui l'appelle, et à
quel instant**. Chercher le déclencheur avec `grep` sur le nom de la fonction en
excluant son propre fichier et les tests : s'il ne reste qu'un `useEffect`
d'ouverture d'écran, ce n'est pas un déclencheur, c'est un espoir.

Corollaire du n°38 : ne jamais conclure « le module est couvert » parce que **le
mot** l'est. Deux entités vivaient derrière « Fahrgemeinschaft » — l'une avec un
statut, l'autre sans. La seconde n'est sortie qu'en **vérifiant** la correction
de la première, en production.

Voir [[test-final-chaines]] et [[verification-navigateur-piege]].

## Quatrième forme (29.08.2026) : la règle vit dans un texte, pas dans du code

Le contrat des workers du moteur V10 (`docs/AUTOPILOT/V10/PROMPT-MOTEUR.md`)
interdit depuis le premier jour de commiter les cinq fichiers de le propriétaire
(`.claude/launch.json`, `package.json`, `package-lock.json`,
`capacitor.config.json`, `Stellungnahme*`). Mesure du 29.08 : **c'était sa seule
existence**. Une phrase dans un texte lu par un modèle n'est pas un garde, c'est
un souhait — et le risque était réel, puisque le propriétaire travaille dans le même
arbre que le moteur (cf. [[arbre-partage-avec-proprietaire]]) et que ses fichiers y
sont modifiés en permanence : un commit de worker aurait envoyé son travail en
cours vers la production par la porte de déploiement.

**Comment l'appliquer.** Quand une règle vise le comportement d'un agent,
demander où elle est *exécutée*, pas où elle est *écrite*. Le bon endroit ici
était `scripts/githooks/pre-commit` (versionné, armé par `core.hooksPath`, et il
voit tous les auteurs y compris un éditeur de texte). Et distinguer qui doit être
bloqué : la série marque ses workers d'un `JOSAN_V10_TICK` que le propriétaire n'a pas —
le worker est arrêté net, l'humain seulement averti. Un garde qui bloque celui
qui a le droit d'agir apprend à se faire contourner.

**Variante voisine, même jour** : un état terminal qui ne se distingue pas d'un
état ordinaire. Le moteur journalisait la fin de sa campagne avec exactement la
phrase d'une file momentanément vide — l'aboutissement pouvait donc arriver sans
que personne l'apprenne. Un état que quelqu'un *attend* doit se nommer lui-même.
