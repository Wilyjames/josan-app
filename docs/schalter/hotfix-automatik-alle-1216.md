# hotfix:automatik_alle_1216 — « heute ausgeführt » compte tous les autopilotes, pas seulement le Netz (FIX-CHIFFRES, audit 1 G14, 16.12.2026)

**Clé** : `read_from["hotfix:automatik_alle_1216"] = "an"` — AUS par défaut (absente).
Serveur (migration ÉCRITE, non appliquée) : `supabase/migrations/20261216100100_automatik_alle_bereiche.sql`
(`hotfix_automatik_alle_1216_an()`, `zwilling_automatik_alle_heute()` : lecture seule, Leitung seule, comptes par Bereich) ;
inverse : `supabase/rollback/20261216100100_automatik_alle_bereiche_inverse.sql` (retire le droit d'exécution).
Client : `src/lib/hotfixAutomatikAlle1216.js` ; appelants `zwillingRegler/selbst/selbst.js` (porte `heute`) et
`src/lib/hotfixChiffresRegler1215.js` (`katalogSatzKlar`).

**Rückweg** : clé absente ou ≠ "an" → la porte lit seulement `netz_automatik_heute()` et la phrase est celle d'hier, à
l'octet ; la fonction serveur refuse (55000). Ordre de pose : migration d'abord, clé ensuite.

AVANT : « 765 Aktionen im Katalog, heute 3 durch das Netz der Abläufe ausgeführt (laut Protokoll) ».
APRÈS : « 765 Aktionen im Katalog, heute 47 automatisch ausgeführt (Netz 3 · Terrain 44 · Geld 0 · Kommunikation 0 · Planung 0) » ;
un journal non lisible : « heute mindestens N … · Geld: nicht gemessen ».

Sources : `autopilot_terrain_1214_journal` (stand erledigt), `geld_autopilot_verlauf` (automatisch, hors Einspruch : lexoffice_freigabe, woche_archiviert),
`komm_autopilot_1214_spur` (Σ anzahl hors « …_erloschen »), `autopilot_planung_spur` (Σ anzahl). Aucun nom, aucun montant,
aucune donnée de paie.
