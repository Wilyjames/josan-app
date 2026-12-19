# `perf:planspiel_vorladen_1219` — le code de la ville prêt avant le clic sur « Planspiel »

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = le comportement d'aujourd'hui : rien n'est planifié (aucun minuteur, aucun `import()`) ; le code de
  la ville part au clic sur l'onglet, comme hier.
* VITESSE 4 (plan 1217, 19.12.2026, fenêtre V2-SELBST, décision COORD 01:58). Lue par `perfSchalterAn()`
  (`src/lib/imLeerlauf.js`), dans `src/modules/planspiel1215/host/codeVorladen1219.js`.
* Remplace l'essai `perf:planspiel_vorladen_1218` (abandonné : il passait par `PlanspielTor.jsx`, épinglé).

## Ce qui se passait (banc `scripts/vitesse-1218/messen.mjs --supa-gzip`, Chefin, Fast 3G, CPU ×4)
Au clic sur « Planspiel » (Mein Zwilling) : `planspiel.gen` (≈ 590 Ko gz, 3,2 Mo bruts) téléchargé ≈ 4,1 s puis exécuté
≈ 3,3 s, puis `spaet` ; la ville n'est dessinée qu'à ≈ 8,2 s (`docs/plan-1217/vitesse/MESURE-VITESSE4.md` §3).

## Ce que fait la clé AN
* Hôte : `src/modules/tagesbericht/index.js` (le morceau de Mein Zwilling, non épinglé) — une ligne existante complétée,
  aucune ajoutée. `PlanspielTor.jsx` n'est pas touché.
* Pour un profil du bureau (`BUERO_PROFILE` de `zwillingRegler/stand.js` = `public.zwilling_buero_profile()`, le droit de
  l'onglet ; jamais un nom de rôle écrit ici), avec `concept:planspiel_1215` AN, une fois par page : document chargé, puis
  1 s, puis un vrai repos du navigateur (`requestIdleCallback`, au plus 5 s) → `import()` des deux mêmes modules que
  l'onglet (`planspiel.gen.js`, `spaet.js`). À l'ouverture, l'`import()` de l'onglet les trouve prêts.
* Aucune lecture, aucune écriture, aucun texte ni rendu ne change. Un échec est avalé : l'onglet recharge lui-même.
* Les lectures de la ville partent déjà en parallèle (`quellenLesen`, `Promise.all`) : rien à changer.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : au prochain chargement de Mein Zwilling, rien n'est planifié.
Aucune donnée, aucune migration.

## Bancs
* `src/__tests__/vitesse4-1219/planspiel-code-vorladen.test.js` (AUS : rien ; AN : profils du bureau seulement, une fois,
  après load + 1 s + repos ; hôte = une ligne complétée).
* Mesure : `docs/plan-1217/vitesse/MESURE-VITESSE4.md` §3 bis.
