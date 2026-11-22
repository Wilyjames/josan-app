# josan:plan_vorab_1121

- **Clé** : `app_config.read_from["josan:plan_vorab_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `planVorabAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/assistent/handelnTueren.js` (`mitArbzgTor` offre la porte `planVorab`) ; `src/modules/assistent/handeln.js` la joue dans le brouillon quand elle est offerte.
- **Dépend de** : `josan.handeln` = `"ein"` (le brouillon « Entwurf — wartet auf dein Ja » n'existe que sous cette clé). Sans elle, cette clé ne change rien.
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 3 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) : « Plane <Name> am Montag in <Ort> ein » montre son brouillon, on clique « Ja, ausführen », et seulement alors l'écran dit « Nicht vollständig ausgeführt … Auf welche Baustelle? Es fehlt der Name des Kastens. » (ou : pas de Schicht ce jour-là, pas de ligne libre, nom inconnu). L'ordre semble cassé : il échoue après le oui.

## AUS (défaut)
Le brouillon d'hier : contrôles ArbZG et Zwilling seulement ; le refus du plan vient après le oui.

## AN
Le brouillon joue avant le oui la lecture du plan que `planSchreiben` jouera (même fonction pure `planSchichtVorbereiten`, même contexte que l'aperçu ArbZG ; rien n'est écrit). Un refus devient un contrôle « verweigert » avec le texte de la porte ; le brouillon dit « Entwurf — so nicht möglich » et n'offre pas « Ja ». Une cellule trouvable n'ajoute aucune ligne. `planSchreiben` n'est pas touché : il reste le seul à écrire et rejoue sa lecture au oui. Aucun droit ne change.

## Preuve
`src/modules/assistent/__tests__/plan-vorab-1121.test.js` (témoin des cartes ; AUS = mêmes portes, même brouillon ; AN = cinq refus dits avant le oui, zéro écriture, cellule trouvable inchangée).

## Retour arrière
Retirer la valeur.
