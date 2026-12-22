# fix:planspiel_werte_echt_1222 — Planspiel : trois valeurs fausses de la ville (recette 60 : D10, D14, D15)

**Clé** : `read_from["fix:planspiel_werte_echt_1222"] = "an"` — **livrée AUS** (absente). Lue par le client : `src/modules/planspiel1215/lesen/werteEcht1222.js` (`werteEchtAn`).

**Base** : h93 9be12620e6b, empilée sur `c2/ville-machbarkeit-1222`.

**Retour / Rückweg** : « aus » ou absente → les trois lectures d'hier. Aucune donnée à reprendre.

**Pourquoi** : recette des 60 cas du 22.12, défauts D10, D14 et D15.

## Ce que fait la clé AN
- « Einzelpunkte » calcule aussi quand la semaine d'avant est chargée (cas normal). Hier : « kann die Prüfung nicht rechnen ».
- Einsatzzusagen : un poste ouvert compte ses heures comme un poste pourvu, par la règle du Wochenplan (Pause, nuit du changement d'heure).
- Intérieur « Anträge » : un échange accepté mais pas encore au plan dit « genehmigt, noch im Plan einzutragen ».

Reste ouvert (D5, app) : sur un appareil qui n'est pas réglé sur Berlin, la nuit du changement d'heure compte 7,5 Std. pour les deux postes.

Rien n'est écrit, rien n'est envoyé.

**Bancs** : `src/modules/planspiel1215/host/__tests__/recette60-werte-1222.test.js` (UTC et Europe/Berlin).

**Empfehlung: an**
