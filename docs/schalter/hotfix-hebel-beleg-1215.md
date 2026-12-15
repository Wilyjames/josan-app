# hotfix:hebel_beleg_1215 — « Hebel starten » n'est jamais compté fait sans trace (REPRISE, correction 10, 15.12.2026)

**Clé** : `read_from["hotfix:hebel_beleg_1215"] = "an"` — AUS par défaut. Clé client, sans migration.
Module pur : `src/lib/hotfixHebelBeleg1215.js` (`HEBEL_BELEG_SCHALTER`, `hebelBelegAn`, `hebelStand`, `hebelTexte`).
Lecture du Verlauf : `src/modules/zwillingRegler/q1Konzept/hebelBelegLesen1215.js` (`useHebelBeleg`).
Écran : la boucle du Leitstand, `src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx` (lignes complétées, 72 lignes).

**Pourquoi.** Repère R21 du concept V2 (ch. 18) : « Hebel starten » sans aucun changement, puis des confirmations
spontanées → l'écart baisse, et la boucle disait « Läuft » au clic puis « Wirkt » à la baisse. Un clic était compté comme
une action faite, et la baisse lui était attribuée sans preuve.

## AN
Trois états du levier, affichés dans la boucle (le bouton « Hebel starten » ne change pas, il ouvre toujours la vue) :
- **Vorgeschlagen** — proposé ; ouvert ou non, aucune trace d'exécution. Rien n'est attribué au levier : « Ausführung
  nicht belegt: im Verlauf steht seit dem Öffnen keine Aktion dazu. » et, si l'écart baisse quand même, « Dass jetzt weniger
  Stunden fehlen, wird dem Hebel nicht als Gewinn angerechnet. » Verlauf illisible ou incomplet : « Ausführung nicht
  belegt: der Verlauf ist nicht gelesen. » (jamais un faux « ausgeführt »).
  Hors de l'écran (lecture pure `schleifeTexte`, p. ex. le registre Z, Z-REG-05) : clé AN, mêmes mots, « nicht gelesen ».
- **Ausgeführt** — une entrée du Verlauf de l'app, dans un module du levier, À l'ouverture ou APRÈS : jour, heure,
  action et module sont montrés. « Geprüft wird mit der nächsten Messung. »
- **Geprüft** — ausgeführt, puis une mesure de l'écart prise APRÈS la trace : « vor der Ausführung X Std., danach Y Std. ».
Le calcul de la boucle (`regelschleife.js` : écart, mesures, levier suivant, stockage du poste) ne change pas.
Lecture : `verlaufListe(domaine, {von, bis})` seulement pour les domaines du levier (`HEBEL_DOMAENEN`) ; la paie
(Lohnmonat) et les absences ne sont jamais lues (le levier y reste « vorgeschlagen ») ; entrées de santé/paie écartées.
Rien n'est écrit (ni Verlauf, ni serveur, ni stockage).

## AUS
Clé absente, « aus », autre valeur ou carte illisible : rien n'est lu, la boucle d'aujourd'hui à l'octet (prouvé par
empreintes de sept états dans le banc).

## Rückweg
Éteindre la clé (`read_from["hotfix:hebel_beleg_1215"]` absente ou « aus ») : retour immédiat à l'écran d'hier, aucune
donnée à défaire (la clé n'écrit rien).

## Accès
Inchangé : le Verlauf est lu avec les droits de la personne connectée, comme l'écran Verlauf. Paie non touchée.

## Bancs
`src/modules/zwillingRegler/__tests__/hotfix-hebel-beleg-1215.test.jsx` (AUS à l'octet, R21, règle pure, fichiers) ;
`src/modules/zwillingRegler/__tests__/hotfix-hebel-beleg-1215-verlauf.test.jsx` (lecture du Verlauf, trois états, paie).
