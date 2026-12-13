# zwilling:notation_im_rang_1213

**Clé** : `read_from["zwilling:notation_im_rang_1213"] = "an"`. **ÉTEINTE par défaut, hors de la pose 2** : son allumage est
une décision de la propriétaire (RH). Absente, « aus », « AN » ou toute autre valeur : le rang d'hier, à l'octet (banc ①).
Ligne 163 du tableau final (A9 du contre-audit Q3 : « les faits de la Notation ne nourrissent pas le classement des
candidats »). Lot t3, 13.12.2026. Indépendante de `zwilling:q3_konzept_1213`.

**AN** : dans le classement par effet du Planungsassistent (onglet « Wirkung », r36), et dans le rang du brouillon de la
semaine, chaque candidat reçoit un axe « Bewertung ». Il lit la MÊME dimension que le score du Planungsassistent
(`zuverlaessigkeitFuer` : la note de fiabilité évènementielle du module Notation, dans la fonction si le contexte la sait,
sinon celle du groupe ; éteinte sous le seuil de couverture U2.3) :

- sous la médiane du groupe → contre, **poids 3** (un effet contraire propre à la personne pèse 10, le lieu 3) ;
- au-dessus → pour (sans poids) ; à la médiane ou sans évènement → neutre ; dimension éteinte → « nicht gewichtet ».

**Jamais de note individuelle à l'écran** : seulement la raison générale (« Bewertung unter / über dem Mittel der Gruppe »)
et le poids (« Gewicht 3 von 10 »). Aucune donnée de santé, aucune lecture neuve (le contexte du Planungsassistent porte
déjà la dimension), aucune écriture, aucun calcul de paie.

**Fichiers** : `src/modules/zwillingRegler/notationImRang.js` (neuf) ; `src/modules/zwillingRegler/r36/klassement.js`
(import, une ligne dans `kandidatAchsen`, le poids à part dans `eigeneMinus` / `wirkungsGewicht`, la fonction de la ligne
passée au brouillon). **Banc** : `src/modules/zwillingRegler/__tests__/notation-im-rang-1213.test.jsx`. **Scène** :
`zwillingRegler/__tests__/browser/raccord36.html?v=assistent&nr=1`. **Captures** : `docs/z1-rapports/captures-q3k-1213/notationrang-*`.

**Retour** : retirer la clé de `read_from`.
