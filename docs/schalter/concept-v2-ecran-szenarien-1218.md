# concept:v2_ecran_szenarien_1218 — V2 · « Szenarien · Was willst du wissen? », une seule entrée (concept 10.3 ; E1-380, E1-381 ; plan 1217, LOT D-2, fenêtre P)

**Clé** : `read_from["concept:v2_ecran_szenarien_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2SzenarienAn`) ; montée dans `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`
(onglet « Szenarien », avant la Krise, ligne existante complétée) et dans le mode « Szenarien » du Digitaler Zwilling.

**Profil** : celui de l'hôte (Zwilling-Steuerung ; Digitaler Zwilling du bureau).

**Rückweg** : clé absente ou ≠ "an" → `V2Szenarien` rend `null` avant tout calcul.

## Ce que fait la clé
La question métier d'abord (6 questions), bandeau « Simulation · keine Änderungen am Einsatzplan » partout :
- Mehrere Störungen zugleich → l'écran Krise (V2-TERRAIN, sa propre clé ; s'il est éteint, l'entrée le dit).
- Welcher Plan ist besser? → l'onglet « Vergleich » (ou l'écran Vergleich dans le Digitaler Zwilling, sa propre clé).
- Neue Baustelle → `szenario/neueBaustelle.js` : un Folgeauftrag sur C, chaque nuit du 15. au 18.12. calculée à part, les
  engagements déjà promis recalculés (monde d'exercice, « erfunden »).
- Büro, Ziel suchen, Strategie 30/90 : les moteurs existent (`profile.js bueroZwilling`, `ziel/varianten.js`, `ziel/strategie.js`),
  l'écran dit « Eingabe noch nicht angeschlossen » — rien n'est inventé.

Rien n'est écrit ni envoyé. Paie : rien lu. Aucune migration.
