# concept:v2_ecran_steuerung_1218 — V2 · accueil « Zwilling-Steuerung » à 4 choix (concept 10.5 ; E1-392, E1-394 ; plan 1217, LOT D-2, fenêtre P)

**Clé** : `read_from["concept:v2_ecran_steuerung_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2SteuerungAn`) ; montée dans `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`
(en tête de l'onglet « Ziele », ligne existante complétée ; aucune ligne ajoutée).

**Profil** : Zwilling-Steuerung (`zwilling_regler`), comme la page qui l'héberge.

**Rückweg** : clé absente ou ≠ "an" → `V2Steuerung` rend `null` avant tout calcul : l'onglet est identique à l'octet.

## Ce que fait la clé
- Quatre choix : **Ziele** · **Verantwortliche und Vertretung** · **Handlungsregeln** · **Ergebniskontrolle**. Chaque choix
  OUVRE les onglets qui existent déjà (seulement ceux qui sont allumés ; un choix sans onglet le dit). Aucun réglage n'est
  doublé : les niveaux par Ablauf, Bereich et Kette et le Stopp par Bereich restent au pupitre du Planspiel (Geschäftsführung seule).
- « Gleiches Ziel, vier Blickwinkel » : angestrebt (48 Std.) · beste vergleichbare Woche (**nicht gemessen** : aucune source
  branchée) · künftig berechnet (16 Std., `szenario/gesamt.js`) · bei Störung « S1 fällt aus » (0 Std.) — sur le monde
  d'exercice existant (`kriseWelt.js`, « erfunden »), bandeau « Simulation · keine Änderungen am Einsatzplan ».

Rien n'est écrit ni envoyé. Paie : rien lu. Aucune migration.
