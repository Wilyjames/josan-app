---
name: faux-vert-picto-du-bouton
description: Chercher un pictogramme dans la LIGNE entière attrape le BOUTON qui propose l'action, pas la pastille qui atteste le fait ; un statut se lit dans sa pastille, jamais dans un bouton
metadata:
  type: feedback
---

11.09.2026, campagne VT2609. J'ai écrit une recette qui pose la retenue d'un Vorschuss sur le salaire, et qui la déclarait réussie quand la ligne contenait « ✂ ». Or « ✂ » est dans le BOUTON « ✂ am 15. abgezogen », celui qui est offert justement tant que la retenue n'est PAS posée. Cinq faux verts sur cinq lignes restées « genehmigt » au serveur. Je ne l'ai vu qu'en lisant l'état réel de la base, pas l'écran. La cause seconde : la boîte de confirmation n'avait jamais été cliquée, mon sélecteur ne la trouvait pas, et rien ne s'en plaignait.

**Why:** une sonde qui cherche un signe « quelque part dans la ligne » confond ce qui est PROPOSÉ et ce qui est FAIT. C'est la pire espèce de rouge : un vert.
**How to apply:** viser l'élément qui porte le statut (ici `.kf-chip`, exclure ce qui est dans un `button`), jamais le texte entier d'une ligne ; mesurer aussi le résultat de la confirmation (une boîte non trouvée doit faire échouer le geste, pas passer en silence) ; et quand un chiffre d'oracle ne bouge pas après un geste « réussi », lire l'état RÉEL avant de chercher ailleurs. La boîte du domaine est `.modal.frage-box` et son bouton de validation `button.btn-prim` : seule la classe n'est pas traduite. Voir [[banc-nest-pas-navigateur]], [[sonde-ecran-montants-casse]].
