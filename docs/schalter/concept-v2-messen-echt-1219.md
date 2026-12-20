# concept:v2_messen_echt_1219 — V2 · Nutzen für Josan: echte Quellen für die Messung (concept §18.6 ; compte 3, K-MESSEN-ECHT)

**Clé** : `read_from["concept:v2_messen_echt_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (après la pose de
la migration ci-dessous). Lue par `src/modules/v2/messen/echt/schalter.js`. Effet seulement dans l'écran Nutzen
(`concept:v2_ecran_nutzen_1219`, monté dans l'écran Pilot) avec le moteur `concept:v2_messen_1219`.

**Profil** : nur Geschäftsführung und Administrator (chefin, master) — wie das Nutzen-Bild ; Mitarbeiter sehen nichts. Server: nur `zwilling_darf_regeln`.

**Ce que ça fait (AN)** — l'écran Nutzen reçoit les faits RÉELS (avant : aucun, tout « nicht gemessen ») :
- « Qualität des Autopiloten » ← `autopilot_planung_spur` (180 jours ; ni grund ni objekt) ;
- « Wirtschaftliche Qualität » ← `statistik_entscheidungen` + verlauf (jamais un nom, un chantier, un texte libre ;
  domaine « lohn » exclu par le serveur : ni lu, ni compté — la paie reste manuelle, sur demande du Chef) ;
- lus par UNE fonction serveur en lecture seule `public.v2_messen_lesen_1219()`, migration
  `supabase/migrations/20261219684000_v2_messen_lesen_1219.sql` (inverse : `supabase/rollback/20261219684000_v2_messen_lesen_1219_inverse.sql`),
  **écrite, non appliquée** (à poser par COORD2). Tant qu'elle n'est pas posée : « nicht gelesen ».
- sous la carte : « Live gelesen » (les deux sources, lues ou non) et « Was für die Messung noch fehlt » : les 8 autres
  indicateurs n'ont aucune source réelle aujourd'hui (faux « prêts », heures non assurées, délai de réaction, anticipation,
  stabilité du plan, rappels, prévisions, facilité de décision) — chacun dit ce qui n'est pas stocké. Jamais un 0.
Lecture seule : rien n'est écrit ni envoyé.

**Valeurs par défaut posées (Standardwerte)** : aucune (fenêtre de 180 jours pour la trace, comme le lecteur de la mémoire
`scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs`). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → l'écran Nutzen reçoit l'élément d'hier, identique à l'octet (fixtures écrites sur la
base essai 95f36ee9b1 avant le lot, UTC et Berlin). Migration : l'inverse retire la fonction.

**Bancs** : `src/modules/v2/messen/echt/__tests__/messen-echt-1219.test.jsx`, `…/messen-echt-aus-1219.test.jsx`,
`…/messen-echt-1219-chromium.test.js` (390 / 1280). PGlite de la fonction : NON PROUVÉ (le monde de test applique toutes les
migrations, paie comprise : interdit sous le surveillant).
