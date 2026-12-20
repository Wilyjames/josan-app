# concept:v2_abwaegung_rang_1219

**Profil** : Geschäftsführung (`chefin`), Administrator (`master`) und Disposition sehen dieselbe Reihenfolge der Varianten (Abwägung im Vergleich, Ziel suchen auf dem echten Plan); Beträge weiterhin nur für `chefin` und `master` (concept:v2_ziel_rahmen_1219). Kein Mitarbeiter-Profil.

**Clé** : `read_from["concept:v2_abwaegung_rang_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (après la pose, par la COORDINATION 1 ; utile avec `concept:v2_ecran_choix_1219` et/ou `concept:v2_inverse_reel_1219`).

**Rückweg** : clé absente, ≠ "an" ou carte illisible → `abwaegenMitSchalter` rend exactement `abwaegen` (inchangé), `abwaegungTafel` et `zielEcht` rendent les mêmes octets qu'avant, aucun numéro de place n'apparaît dans InverseEcht. Preuve : banc `src/modules/v2/ziel/__tests__/abwaegung-rang-1219.test.jsx` (① clé AUS, 240 mondes). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-ABWAEGUNG-RANG, rapport `docs/plan-1217/audit/ABWAEGUNG-RANG-C2.md`) — corrige l'ERREUR AUDIT-08 « abwaegung ↔ rang » :
- **8.2 · eine Reihenfolge überall** : `ziel/abwaegungRang.js` `rang82` — Pflichten › feste Zusagen › tragender Dienst › Reserve (zuerst „übersteht die vorgegebene Störung“, dann freie Reserve) › bekannte Mehrkosten, dann Vollständigkeit, dann fehlende Preise › Änderungen und offene Abhängigkeiten › bei Gleichstand feste Reihenfolge der Zuteilungen (wie `rang`).
- Die Abwägung (Choix, „Kosten oder Reserve zuerst?“) und die angezeigte Reihenfolge in „Ziel suchen · echter Plan“ (InverseEcht, mit Platz 1., 2., 3.) benutzen denselben Vergleich. „Kosten vor Reserve“ tauscht nur die Kriterien 4 und 5.
- `rang`, `zielSuche` und `abwaegen` bleiben unverändert (nur hinzugefügt).

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Vorrang | „Reserve vor Kosten“ | concept 8.2 (ordre proposé) ; `VORRANG_STANDARD` de abwaegung.js |
| Reserve-Kriterium | zuerst „übersteht die Störung“, dann freie Reserve | concept 8.2 ④ « préserver la réserve … et éviter la rupture à la prochaine perturbation » |
| Gleichstand | feste Reihenfolge der Zuteilungen | même départage que `rang` (varianten.js), résultat stable |

**Signale** : aucun signal créé (calcul à la demande, pas d'événement).
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun nom, aucune ville.
