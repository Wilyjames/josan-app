# concept:plan_unterkunft_1214

**Clé** : `read_from["concept:plan_unterkunft_1214"] = "an"` (AUS par défaut). Lue côté client seulement
(`src/modules/einsatzsteuerung/planUnterkunft1214.js`, `planUnterkunftAn()`). Concept, MANQUE en sous-partie #312
(audit AUTO-LN, 14.12.2026) : « aucun contrôle Unterkunft au geste « Plan senden » ».

**AUS** : `PlanUnterkunftHinweis` rend `null` avant tout hook — aucune lecture, aucun observer, la ligne « Plan senden »
de la prod à l'octet.

**AN** : dans la ligne « Plan senden » du Planungsassistent, une puce ambre en casse normale « ⚠ n Personen weit weg ohne
Unterkunft », et dessous le sous-texte « Senden ist trotzdem möglich. » (survol : « Name (Baustelle) », une par ligne). Un AVERTISSEMENT,
jamais un blocage : le bouton, le compteur et l'envoi sont ceux d'hier.
- Aucune seconde règle : le besoin est celui de l'écran « 🧭 Bedarf » (UnterkunftBedarf.jsx), par le même moteur pur
  `ukBedarf` (maHausStatus). Seul le statut « offen » (au moins un jour loin, sans lit) déclenche ; « prüfen »
  (adresse manquante) reste à l'écran Bedarf.
- Lectures : Unterkünfte et réglages du module, sous ses clés de cache (`["unterkunft"]`, `["unterkunft","regeln"]`) —
  aucune requête de plus quand le module est ouvert. Pas encore lues : rien. Lecture tombée : « ? Unterkunft nicht
  geprüft » (gris), l'envoi reste possible.

**Retour** : clé absente ou ≠ « an » → l'écran d'hier ; rien n'est écrit, rien à défaire.

**Banc** : `src/__tests__/manque-1214/manque-312-282.test.jsx` (① à ⑤).
