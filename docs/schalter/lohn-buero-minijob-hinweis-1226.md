# `lohn:buero_minijob_hinweis_1226` — Minijob im Büro über der Grenze (A6, 26.12.2026)

**Constat.** Sur le chantier, le brut d'un Minijob est plafonné et le reste va au compte d'heures. Au bureau, la somme entière est payée, sans aucun signe. Exemple : 40 h à 16 € = 640 €, au-dessus de la limite.

- **AN** : dans Lohn › Büro › Ventilation, sous le montant, « Minijob: 7,00 € über der Grenze von 633,00 € ». Seulement pour qui voit déjà les montants.
- **Rien d'autre ne change** : ni le montant, ni l'Abschluss, ni le fichier DATEV.
- La limite est celle du chantier (`minijobGrenze`) : réglable, 603 € en 2026 ; 633 € dès janvier 2027 avec `lohn:minijob_grenze_2027_1226` (Z4). Le contrat est celui en vigueur à la fin du mois. Le VMA ne compte pas.
- **AUS** (défaut) : comme avant. **Retour** : la clé ≠ « an ». Aucune migration.

Fichiers : `src/modules/lohn/bueroMinijob1226.js`, `src/modules/lohn/components/BueroTab.jsx`.
Banc : `src/__tests__/a6-smart-1226/buero-neujahr.test.js`.
