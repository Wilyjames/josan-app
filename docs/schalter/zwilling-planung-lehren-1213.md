# Schalter `zwilling:planung_lehren_1213` (AUS par défaut)

Z1-HF4, 13.12.2026 — contre-audit Mission Z1, ligne 203 (raccordement 6 « une seule mémoire » : les leçons d'Erfahrung
lues par la Machbarkeit, les Ketten **et le Planungsassistent**).

- **AUS** : rien ne change (aucun nœud, aucune lecture).
- **AN** (avec `zwilling:raccord_36_1213`) : dans le Planungsassistent (PlanungsPanel), au-dessus des propositions, une
  carte « Aus der Erfahrung » par chantier distinct des propositions ouvertes (au plus 3), jugée contre le client du
  chantier et les fonctions de la semaine — même lecture et même juge que la Machbarkeit (`LehrenNebenan`). Une leçon ne
  décide rien : le rang des propositions ne change pas.
- Fichiers : `src/modules/zwillingRegler/r36/PlanungLehren.jsx` (neuf) ; `PlanungsPanel.jsx` : deux lignes prolongées
  (nombre de lignes inchangé).
- Banc : `src/modules/zwillingRegler/__tests__/planung-lehren-1213.test.jsx`.
- Reste de la ligne 203 (nommé, non changé) : logement, matériel et enveloppe LV restent hors du rang **par choix** de r36
  (ils tiennent au lieu, valent pour tous les candidats pareil ; la raison est dite à l'écran).
