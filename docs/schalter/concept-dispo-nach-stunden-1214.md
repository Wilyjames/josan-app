# concept:dispo_nach_stunden_1214

**Clé** : `read_from["concept:dispo_nach_stunden_1214"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → Dispoteam › Anfragen d'aujourd'hui, au caractère près (banc ①).

**Pourquoi** (audit AUTO-GELD #98, concept ch. 6 « offene Anfragen nach Wirkung gereiht ») : Dispoteam ne rangeait aucune liste
par heures en jeu (aucun appel nachStunden dans dispoteam ; seul Mitteilungen le faisait, `MsgsView.jsx`).

**Ce que fait la clé** : dans chaque bande de la file (Dringend / Diese Woche / Neu — la dringlichkeit d'hier reste la première clé),
les Anfragen sont rangées par **heures en jeu** = les heures nettes planifiées de la personne (maId, sinon le nom) dans les
14 prochains jours (Schichten qui comptent, `geplanteSchicht` ; une Schicht stornierte ne compte pas). Tri `nachEffektSortieren`
(conceptReste/effekt.js, le même que les listes F5b de `verhalten/listenNachStunden.js`, dont `einsatzStunden` fait la somme) :
heures décroissantes, l'ordre d'hier à heures égales, une ligne sans heures connues après, marquée « ohne Stundenwert ».
L'en-tête de la bande porte « · nach Wirkung », la ligne « · 18 Std. im Plan ». Plan non lu : l'ordre d'hier.

Fichiers : `src/modules/zwillingRegler/verhalten/dispoNachStunden.js` (clé et règle, pur) ; `src/modules/dispoteam/komm/AnfragenTeam.jsx`
(5 lignes complétées, l'import en fin de la dernière ligne : 86 lignes, aucun numéro ne bouge).
Banc : `src/modules/zwillingRegler/__tests__/concept-dispo-nach-stunden-1214.test.jsx` (UTC et Europe/Berlin), données inventées.
Heures seulement, aucun montant lu. Aucune donnée de paie.
