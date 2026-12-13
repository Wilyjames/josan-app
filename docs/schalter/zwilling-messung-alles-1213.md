# zwilling:messung_alles_1213 — tout objectif du concept est mesuré (MESURE pour Z1, 13.12.2026)

Décision de la propriétaire (13.12) : « pas de source dans l'app » n'est plus une réponse ; la source se construit. Tableau
ligne par ligne : `docs/z1-rapports/mesure-1213.md`.

- **AN** (« an » dans `read_from`) : « Mein Regelkreis » (Leitstand complet, clé `zwilling:leitstand_voll_1213`) mesure les
  objectifs restés sans source (Admin : Diagnose, Fiches ; Lohn : AU, Vorschuss ; GF : part Vorschuss ; PM : heures hors LV ;
  Fuhrpark : Schaden et Arbeitsunfall ; Verwaltung et QM : Arbeitsunfall ; Material : Mietmaterial ; Unterkunft : Anpassung,
  lit payé vide ; Fahrgemeinschaft : Fahrt bestätigt ; Statistiker : Wirtschaftlichkeit). Chaque objectif nomme sa source ;
  une source vide dit « Noch keine Messung seit <Datum> », jamais « erreicht ».
  - Serveur : `zwilling_messung_lesen()` (migrations `20261213630000` à `20261213630900`) — profil **principal** seulement,
    agrégats sans nom, sans montant, sans contenu médical ; une fonction par objectif (`zwilling_messung_q_*`), chacune
    revérifie le droit.
  - Deux gestes (la plus petite saisie) : « Belegung angepasst » (Unterkunft), « Wirtschaftlichkeit geprüft » (Statistiker),
    `zwilling_messung_geste_setzen`, table `zwilling_messung_geste` (jamais effacée).
  - Écran : `src/modules/zwillingRegler/messung/` ; manifeste des fiches généré par `scripts/messung-schalter-manifest.mjs`.
- **AUS** (absente, « aus », illisible) : rien n'est lu ni écrit, « Mein Regelkreis » d'hier au caractère près ; les deux
  portes serveur refusent (55000).
- **Rückweg** : `read_from["zwilling:messung_alles_1213"]` ≠ « an ». Inverses : `supabase/rollback/2026121363*_inverse.sql`
  (droits retirés / fonctions d'objectif rendues muettes ; aucune donnée effacée).
- **Bancs** : `src/modules/zwillingRegler/messung/__tests__/` (PGlite sur l'arbre entier ; écran en UTC et Europe/Berlin).
- **Interdits tenus** : aucune lecture de paie individuelle, rien sous `src/modules/lohn/**`, `src/lib/lohn*.js`,
  `AbwesenheitenView.jsx` non touché, aucune clé de santé lue.
