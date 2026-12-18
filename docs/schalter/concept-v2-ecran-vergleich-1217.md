# concept:v2_ecran_vergleich_1217 — V2 · écran « Vergleich » : jusqu'à trois variantes P0 · P1 · P2 (plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ecran_vergleich_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/schalter.js` (`v2VergleichAn`) ; montée dans `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`
(onglet « Vergleich » de la Zwilling-Steuerung, ligne existante complétée), au-dessus du comparatif A/B d'aujourd'hui.

**Profil** : Zwilling-Steuerung (`zwilling_regler`) : Seite über `zwilling_regler_garde` ; Regeln nur die Leitung (Geschäftsführung, Administrator, `zwilling_regler_leitung`).

**Rückweg** : clé absente ou ≠ "an" → `V2Vergleich` rend `null` avant tout calcul : l'onglet est identique à l'octet.

## Ce que fait la clé (concept 9.3, 10.1, L4 ; maquette `#varianten`)
- Les trois plans du ch. 09 sur l'état de référence fictif (`src/modules/v2/ansicht/kriseWelt.js`, bandeau « Kopie ») :
  P0 tenir A et B (renfort E-A) ; P1 accepter C (E-A, Mietwagen V-L, un lit à C) ; P2 accepter C avec E-B. Au moins deux
  variantes à l'écran, choix par boutons (pas de `<select>`).
- Ordinateur : tableau côte à côte ; téléphone : une carte par variante. Lignes : verdict + raison, Std. possibles si
  confirmé, équipes, véhicules, lit, coûts par poste, total.
- Calcul : moteurs V2 en prod (`szenario/krise.js` `mitOptionen`/`planBild`/`planeVergleichen`, `szenario/gesamt.js`,
  `resilienz/kosten.js` `summe`). Prix : seul le lit en a un dans l'app (prix par nuit) — 55 € « Testdaten » ; renfort et
  location : « nicht gemessen ». Total partiel jamais montré comme total : « nicht gemessen · 2 von 3 Preisen fehlen ».

Rien n'est réservé ni envoyé. Paie : rien lu, rien écrit.
