# hotfix:frist_eine_1216 — une Frist d'étape, une seule source (FIX-CHIFFRES, audit 4 point 1.4 — 16.12.2026)

**Clé** : `read_from["hotfix:frist_eine_1216"] = "an"` — AUS par défaut (absente).
Serveur seulement (migration ÉCRITE, non appliquée) : `supabase/migrations/20261216100200_frist_eine_quelle.sql`
(`hotfix_frist_eine_1216_an()`, triggers `frist_eine_1216_aus_reglage` sur `netz_reglage_versionen` et
`frist_eine_1216_ins_modell` sur `zwilling_frist`) ; inverse : `supabase/rollback/20261216100200_frist_eine_quelle_inverse.sql`
(désactive les deux triggers, n'efface rien). Banc : `src/__tests__/fix-chiffres-1216/frist-eine-1216-pglite.test.js`.

**Rückweg** : clé absente ou ≠ "an" → les deux triggers sortent sans rien faire : chaque écran écrit sa table, comme hier.

## Le choix

La Frist qui AGIT est `zwilling_frist` (priorité dans `zwilling_frist_wert`, et le moteur la lit sous
`zwilling:fristen_wirken_1213`). Elle devient la source unique ; le modèle d'Ablauf (que lit le Cockpit) en est la copie :
- Cockpit › Expertenansicht › « Einstellung testen » (`netz_reglage_anwenden`) → la même valeur dans `zwilling_frist` (firma) ;
  0 Werktage → la ligne firma est désactivée (le modèle « sofort » vaut) ;
- Regler › Ziele (`zwilling_frist_setzen`, firma, Werktage entiers 1–30) → la même valeur dans l'étape du modèle (version + 1,
  ligne `netz_reglage_versionen`, profil/teile/aufgabe_id gardés).
AVANT : « Schritt 1 → 6 Werktage » réglé au Cockpit après un réglage de 4 au Regler : le Regler (et le moteur) gardent 4.
APRÈS : les deux écrans et le moteur disent 6. Les réglages par Projekt ou Profil (portée plus précise) ne sont pas recopiés :
ils restent propres au Regler, qui les affiche avec leur portée.

Ordre de pose : migration, puis clé. Paie : rien lu, rien écrit (une étape protégée « paie / geld » ne change pas de Träger ;
la Frist n'était déjà pas protégée par netz_reglage).
