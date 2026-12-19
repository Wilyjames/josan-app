# `perf:planspiel_vorladen_1219` — le code de la ville prêt avant le clic sur « Planspiel »

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Kein Bildschirm (Leistung): nur Büro-Profile mit Planspiel (Mein Zwilling) laden dessen Code vor; Anzeige unverändert. Rechte unverändert.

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
* Aucune écriture, aucun texte ni rendu ne change ; les lectures sont les mêmes (partie 2 : elles partent plus tôt).
  Un échec est avalé : l'onglet recharge et relit lui-même. L'écouteur relit la clé à chaque clic (AUS en cours de page : rien).
* Les lectures de la ville partent déjà en parallèle (`quellenLesen`, `Promise.all`).
* **Partie 2** (décision COORD 02:38, branche `reprise/planspiel-vorladen-2-1219`) : au clic sur l'onglet, la ville
  calcule ≈ 4 s (démarrage) AVANT de lire. Sous la clé AN, un écouteur (capture, passif) voit le premier geste (survol,
  appui, focus, clic ; une fois par 10 s) sur
  `[data-geste="planspiel-reiter-planspiel"]` (onglet pas encore ouvert) et appelle `quellenVorziehen` (`quellen.js`) :
  les lectures partent tout de suite. La première lecture par défaut qui suit (même profil, même jour, moins de 30 s)
  reprend cette lecture déjà partie, une seule fois ; toute autre lecture relit comme hier. Même fonction, mêmes
  arguments : les mêmes données dessinées (banc).
* **Pourquoi pas dans `PlanspielTor.jsx`** : compléter ses lignes casse la garde `puls-1218` (JUMEAU LIVE : exactement 2
  lignes différentes de 18162ffef6, complétées en fin de ligne, déjà prises). Le fichier n'est donc pas touché.
* Fichiers : `codeVorladen1219.js` (nouveau), `quellen.js` (non épinglé), `spaet.js` (1 ligne d'export complétée),
  `tagesbericht/index.js` (1 ligne complétée).

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : au prochain chargement de Mein Zwilling, rien n'est planifié,
aucun écouteur n'est posé, `quellenVorziehen` n'est jamais appelée (quellenLesen = hier).
Aucune donnée, aucune migration.

## Bancs
* `src/__tests__/vitesse4-1219/planspiel-code-vorladen.test.js` (AUS : rien ; AN : profils du bureau seulement, une fois,
  après load + 1 s + repos ; hôte = une ligne complétée).
* Mesure : `docs/plan-1217/vitesse/MESURE-VITESSE4.md` §3 bis (code préchargé : −0,5 à −1,8 s) et §3 ter (avec les
  lectures au premier geste : −3,0 à −4,3 s, ville ≈ 3,7 s au lieu de ≈ 7,8 s).
