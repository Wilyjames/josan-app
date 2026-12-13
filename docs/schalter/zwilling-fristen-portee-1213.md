# Schalter `zwilling:fristen_portee_1213` (AUS par défaut)

Z1-HF4, 13.12.2026 — audit A, ligne 210 (« Fristen : 3 portées, effet ») du TABLEAU-FINAL-CONCEPT-1213.

- **AUS** : les deux lecteurs (`tagesbericht/ablauf.js` — échéance d'une étape ; `lib/entscheidungen.js` — fenêtre
  « abfahrt » du rang) appellent `fristWirkt` comme hier : seule la portée **firma** joue.
- **AN** (avec `zwilling:fristen_wirken_1213`) : `fristOrt` leur passe le chantier de l'objet (`kontext.baustelle` de la
  chaîne, `baustelle` de l'entrée) et le profil qui porte l'étape (partie, rôle, sinon profil de l'étape) ou la règle
  (`besitzer`). La Frist la plus précise gagne : profil, puis projet, puis firma (`fristGefunden`, inchangé).
  La correspondance est exacte : le texte « Projekt » réglé doit être le nom du chantier.
- Fichiers : `leitstand/fristenWirken.js` (`fristOrt`, `fristenPorteeAn`) ; deux lignes prolongées (nombre de lignes
  inchangé) dans `ablauf.js` et `entscheidungen.js`. Aucune migration.
- Banc : `src/modules/zwillingRegler/__tests__/fristen-portee-1213.test.js`.
- Limite nommée : les sortes `relance` et `veraltet` restent sans lecteur dans l'app (le serveur les accepte, rien ne
  les lit encore) ; à brancher au moteur de relance des Abläufe et à la fraîcheur des faits.
