# `zwilling:einheitlich_ensemble_1217` — l'autonomie unifiée lit la Stufe de tout le catalogue en une requête (clé serveur)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Autonomie (gleiche Ausgabe, Leistung). Rechte unverändert.

C6, 17.12.2026 (FIX-SERVEUR ②). Clé serveur `read_from["zwilling:einheitlich_ensemble_1217"]`, lue par
`public.zwilling_einheitlich_ensemble_an()`. Seul « an » allume ; toute autre valeur = AUS.
Migration `supabase/migrations/20261217100000_zwilling_einheitlich_ensemble.sql`, **écrite seulement**.

## Le défaut (performance seulement)
`zwilling_autonomie_einheitlich()` appelait `zwilling_autonomie_stufe(id)` et `zwilling_autonomie_grenze(id)` sur chacune
des 1 535 lignes du catalogue (≈ 2,6 s au banc avec la carte de prod ; 4,5 s en moyenne en prod le 16.12).

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| les deux branches de 20261216100200, à l'octet | même sortie, ligne pour ligne ; Stufe et plafond lus dans `zwilling_autonomie_stufen()` (ensembliste, 20261214120800), Stufe posée par jointure |

Mesure (PGlite, arbre entier, carte de prod, médiane de 5) : AUS 2 600 ms ; `regler_schnell_1216` seule 895 ms ;
**AN 554 ms**. En prod : nicht gemessen.

Allumer : `read_from["zwilling:einheitlich_ensemble_1217"] = "an"` (après application de la migration).
Retour : la remettre à « aus » (ou l'ôter) ; effet immédiat, rien à nettoyer. Inverse SQL :
`supabase/rollback/20261217100000_zwilling_einheitlich_ensemble_inverse.sql` (corps de 20261216100200, fonction de clé retirée).

Banc : `src/__tests__/c6-fix-serveur-1217/einheitlich-ensemble-1217-pglite.test.js`. UTC et Europe/Berlin.
