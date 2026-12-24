# lohn:ausfall_vor_ort_1224 — le VMA d'un Ausfall payé dépend de « War vor Ort »

**Clé** : `read_from["lohn:ausfall_vor_ort_1224"] = "an"` — **livrée AUS** (absente). Clé client seule, aucune migration. L'edge `lohnkosten-rechnen` lit la même règle : redéployer son paquet.

**Profil** : le plan répond (qui peut écrire la semaine) ; Lohnbuchhaltung et Geschäftsführung voient le montant. Aucun droit changé.

**La décision du Chef** (24.12.2026) : un Ausfall payé ne donne pas de VMA à qui n'est pas allé sur la Baustelle. Qui était déjà sur place quand l'Ausfall est annoncé reçoit le VMA selon ses heures d'absence réelles, comme un jour normal.

**Ce que fait la clé** :
- Au Wochenplan, sous le statut « Ausfallschicht bezahlt », la question « War vor Ort? » par personne : nein, ou ja avec von et bis. « Niemand war vor Ort » répond pour tous.
- Au Lohn-Monat, un tableau montre pour chaque jour concerné le VMA d'avant et le VMA d'après, avec le chemin vers le plan.
- Sans réponse, le VMA reste celui d'avant et l'écran dit que la réponse manque.

**Ce qui ne change pas** : un mois clos. On ne peut plus y répondre, il garde donc son montant. Le Lohn de l'Ausfall lui-même ne bouge pas.

**Rückweg** : « aus » ou absente → VMA selon les heures payées, comme avant. Les réponses restent gardées.

**Empfehlung : an.**

**Banc** : `src/modules/lohn/__tests__/ausfall-vor-ort-1224.test.js` (montants à la main).
