# `qm:nk_massnahme_fehlt_1226` : les Abweichungen que personne ne réclamait

**Clé** : `read_from["qm:nk_massnahme_fehlt_1226"] = "an"`. Livrée AUS. Pas de migration, aucun droit changé, aucune lecture de plus.

- **Avant** : une Abweichung n'était réclamée que si elle n'était pas évaluée, si une mesure dépassait sa Frist, ou si une correction attendait son contrôle. Trois dossiers dormaient sans un mot :
  1. évaluée, mais sans mesure ;
  2. une mesure sans Frist ;
  3. une correction jugée sans effet, sans nouvelle mesure.
- **AN** : le Qualitätsmanagement, et chaque profil qui voit déjà le registre, lit une ligne par dossier, avec sa raison, dans le Radar de la Lage, le Kompass et Mein digitaler Zwilling. Elle part dès qu'une mesure avec Frist est posée.
- **Ne paraît pas** : un dossier fermé, une mesure dont la Frist court encore, une correction efficace, une correction qui attend son contrôle (elle a déjà sa ligne).
- **AUS** : les files d'hier.

**Retour** : clé sur « aus » ; rien n'est écrit, rien à rejouer. **Essais** : `src/modules/smart/__tests__/radar-1226.test.js` ; à l'écran : `MEHR=smart:radar_1226,qm:nk_massnahme_fehlt_1226 node scripts/radar-1226/radar.mjs`.
