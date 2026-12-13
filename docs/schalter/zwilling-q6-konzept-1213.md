# zwilling:q6_konzept_1213

**Clé** : `read_from["zwilling:q6_konzept_1213"] = "an"` (AUS par défaut). Z1, Q6 (13.12.2026) — contre-audit du concept
(ch. 15 à 17, annexe). Clé **client** seulement (aucune migration, aucune porte serveur) : fiche seule.

**Dépend de** : `zwilling:leitstand_voll_1213` (le Leitstand).

**AN** : ch. 15 « chaque chiffre porte sa fraîcheur » — dans le Leitstand, chaque exception affiche l'âge de son plus
ancien cas daté (« seit heute », « seit gestern », « seit n Tagen » ; mise en avant dès 3 jours). Un cas sans date
n'affiche rien : aucun âge n'est inventé. Fichiers : `src/modules/zwillingRegler/q6/` (`schalter.js`, `alter.js`,
`Frische.jsx`) ; une ligne dans `leitstand/Leitstand.jsx` (+ l'import en bas).

**AUS** (absente, « aus », mal écrite) : le Leitstand d'hier, au caractère près.

**Banc** : `src/modules/zwillingRegler/__tests__/q6-konzept-1213.test.jsx`. Scène : `leitstand/__tests__/browser/leitstand.html?q6=1`.

**Retour** : retirer la clé de `read_from`. Rien côté serveur.

Les corrections Q6 du Regler (Soll général comme objectif, effets croisés calculés) sont sous `zwilling:regler_premium_1213`
(voir `zwilling-regler-premium-1213.md`).
