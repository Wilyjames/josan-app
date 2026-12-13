# zwilling:q3_konzept_1213

**Clé** : `read_from["zwilling:q3_konzept_1213"] = "an"` (AUS par défaut). Z1, Q3 (13.12.2026) — le reste du concept,
chapitres 7 et 8 (organes, raccordements, grands groupes), trouvé par le contre-audit Q3
(`docs/z1-rapports/q3-contre-audit-1213.md`). Clé **client** tant qu'aucune ligne ci-dessous ne dit le contraire.

**AUS** (absente, « aus », mal écrite) : les écrans d'hier, au caractère près.

**AN** — une ligne par correction :
- **Onglet actif du Planungs-Assistent lisible en sombre** (défaut vu en Q3) : `.seg button.on` pose le fond bleu nuit et un
  texte blanc, mais `[data-theme="dark"] .chip-pick.on` (pensé pour les pastilles dorées) reprenait le texte #1A1206 :
  contraste 1,03:1, mesuré dans la scène à 2560 / 1920 / 1440 / 390. AN : texte blanc dans ce seul panneau, 12,64:1.
  Fichiers : `src/modules/zwillingRegler/q3/` (`schalter.js`, `stil.js`) ; une ligne existante de
  `einsatzsteuerung/components/AssistentPanel.jsx` (+ l'import sur la ligne d'imports r36).

**Bancs** : `src/modules/zwillingRegler/__tests__/q3-konzept-1213.test.jsx`. Scène : `zwillingRegler/__tests__/browser/raccord36.html?v=assistent&q3=1` (`&dark=1`).
Captures : `docs/z1-rapports/captures-q3k-1213/`.

**Retour** : retirer la clé de `read_from`.
