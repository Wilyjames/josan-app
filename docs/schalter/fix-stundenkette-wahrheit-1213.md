# fix:stundenkette_wahrheit_1213

**Clé** : `read_from["fix:stundenkette_wahrheit_1213"] = "an"` (AUS par défaut). Z1, hotfix HF1 du 13.12.2026 (capture de la
propriétaire, écran « Kette der Stunde »). N'agit que si `zwilling:stundenkette_1213` est AN (l'écran n'existe pas sinon).

**AN — la vérité des chiffres**
- Maillon 4 « Durchgeführt » : mesuré depuis les magasins du constat LUS EXPLICITEMENT (`state:durchfuehrung`, `state:ist`,
  `state:anwesen`, et un LN prouvé). Une Schicht sans constat est « noch nicht erfasst » (offen) : jamais une perte, jamais
  un goulot. Seul « nicht durchgeführt » (ou « abwesend » sans Ist) est une perte. Source non lue : « nicht gemessen ».
- Maillon 5 « Nachgewiesen » : un LN prouvé ; un LN manquant ou à corriger reste offen. Plus de « 0 h · ohne Verlust ».
- Lücke = beauftragt − (dernier maillon MESURÉ + ce qui y est encore offen), arrondie une seule fois ; les pertes affichées
  se télescopent exactement (plus de « 1.052,1 h Lücke » pour « 1.052 h beauftragt »).
- Conditions : mesurées sur les Schichten des 4 semaines À VENIR (heures bloquées) ; « System » (aucune règle) et toute
  condition dont la file du Kompass n'a pas été lue disent « nicht gemessen » ; chaque condition dit sur combien de
  Schichten elle a été vérifiée.
- La période (KW, dates) et l'heure réelle de la mesure (« Stand 08:14 Uhr ») sont affichées.
- Lectures en plus (seulement AN, seulement Geschäftsführung/Administrator sur le Leitstand) : `state:durchfuehrung`,
  `state:ist`, `state:anwesen`, `state:ln` par `sGetStand` (lecture tombée = `null`), et le plan des 4 semaines à venir.
  Rien n'est écrit. Rien n'est lu de la paie ; aucun calcul de paie touché.

**AUS** : à l'octet comme avant (banc : rendu comparé à la référence figée du composant d'avant le hotfix).

**Code** : `src/modules/zwillingRegler/kettePremium/wahrheit.js` (pur), `stundenKetteLaden.js#wahrLesen`,
`components/StundenKette.jsx` (calcul par `ketteBerechnen`), `smart/components/Lage.jsx` (file non lue = `null`).

**Bancs** : `src/modules/zwillingRegler/__tests__/hotfix-kette-1213.test.jsx` (chiffres exacts de la capture).
Scène : `src/modules/zwillingRegler/__tests__/browser/hotfix-kette.html?v=prod|erfasst|leer&wahr=1`.

**Retour** : `read_from` sans la clé. Aucune migration.
