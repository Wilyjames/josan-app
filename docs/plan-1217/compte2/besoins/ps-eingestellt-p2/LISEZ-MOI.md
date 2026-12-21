# Besoin SQL — C2-PS-EING paquet 2 (21.12.2026)

Branche client : `c2/ps-eingestellt-p2-1221` (clé `planspiel:eingestellt_real_1221`, AUS).

## À poser par COORD2
1. `20261221900000_planspiel_eingestellt_real.sql` (inverse : `…_inverse.sql`) :
   - `zwilling_eingestellt_real_an()` lit `read_from["planspiel:eingestellt_real_1221"]` ;
   - `zwilling_selbst_wert('global')` : rien de réglé + clé AN → **4**. Toutes les chaînes `coalesce(…, zwilling_selbst_wert('global'), 2)`
     (`zwilling_selbst_stufe_mit`, `zwilling_autonomie_stufen`, `autopilot_stufe`, vorschau) prennent 4 avant le 2 littéral ; les plafonds
     (`zwilling_autonomie_grenze`, Stopp, paie) restent appliqués (`least`). Clé AUS : résultat d'hier.
   - `zwilling_schritt_frist_standard()` = 2 (AN) / 0 (AUS). **À greffer** dans `netz_motor_vorgang_oeffnen` (marque `f2b:1`,
     `20261213700000:261`) : `else 0 end` → `else public.zwilling_schritt_frist_standard() end`. Non greffé dans le fichier (le corps passe
     par `zwilling_f2b_greffen_liste`).
2. **NON PROUVÉ en pglite** (pas de banc pglite écrit dans cette fenêtre) : à essayer avant la pose.

## Avant d'allumer la clé (gestes à effet hors app qui partiront seuls au niveau 4)
Vrai plan (Plan), Glocken / messages / push aux salariés (Komm, Terrain), demandes Verwaltung. Lohn / Lexoffice / Tausch / Projekte :
selon C2-GARDES-RETRAIT. Le seed de prod a déjà global = 4 : la clé change surtout les lignes jamais réglées côté client (1 → 4, 2 → 4).
