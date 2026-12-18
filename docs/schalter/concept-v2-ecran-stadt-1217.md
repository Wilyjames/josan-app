# concept:v2_ecran_stadt_1217 — V2 · Planspiel : la couche « Verdikte auf den Baustellen » et « Was wäre, wenn? » (plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_stadt_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2StadtAn`) ; la couche vit dans `src/modules/v2/ansicht/stadt/` (V2StadtSchicht.jsx, stadtHost.jsx) ; posée par l'hôte `src/modules/planspiel1215/host/PlanspielTor.jsx`
(onglet « Planspiel » de Mein Zwilling, sur la base P1 reprise/p1-pupitre-1217 : deux lignes existantes complétées, l'import et le montage sous la ville et le Steuerpult). La ville générée
(`planspiel.gen.js`) n'est PAS touchée.

**Rückweg** : clé absente ou ≠ "an" → `V2StadtSchicht` rend `null` avant tout calcul : l'onglet Planspiel est identique.

**Profil** : wie sein Host: wer den Reiter „Planspiel“ von Mein Zwilling sieht (`src/modules/planspiel1215/host/PlanspielTor.jsx`) — nur auf der erfundenen Stadt, schreibt nichts.

## Ce que fait la clé (maquette `#stadt` ; décision 2 de la coordination : couche ALLUMÉE par défaut)
- « Verdikte auf den Baustellen: an » (bouton an/aus, an au départ) : les verdicts de la semaine sur les Baustellen
  inventées A · B · C — A et B de la tranche 17.2 (mêmes ids que Lage et Wochenplan), le lit de C de la Krise ; au toucher :
  raison, sources lues / non lues, id. Bandeau « Kopie ».
- « Was wäre, wenn? » : « Zwei Baustellen, ein Mitarbeiter » (si `concept:v2_ecran_dossier_1217` AN) et « Krise A · B · C »
  (si `concept:v2_ecran_krise_1217` AN) s'ouvrent sous la couche. Lohn et Machbarkeit restent ceux de la ville.
- Les couleurs viennent de la nuit du Planspiel (jetons redéfinis sous `.ps1215-tor`).

Rien n'est écrit ni envoyé. Paie : rien lu.
