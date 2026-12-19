# `perf:planspiel_vorladen_1218` — le Planspiel se prépare pendant que « Mein Zwilling » est ouvert

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = le comportement d'aujourd'hui : le code de la ville (`planspiel.gen`, `spaet`) et ses lectures
  (`zwilling_katalog_lesen`, `zwilling_autonomie_lesen`, …) ne partent qu'au clic sur l'onglet « Planspiel ».
* VITESSE 4 (plan 1217, 19.12.2026). Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`), via `vorladenAn()` dans
  `src/modules/planspiel1215/host/vorladen1218.js`.

## Ce qui se passait (banc `scripts/vitesse-1218/messen.mjs`, Chefin, Fast 3G, CPU ×4)
* Clic sur « Planspiel » : `planspiel.gen` (≈ 590 Ko compressés, 3,2 Mo bruts) puis `spaet`, puis les lectures du
  catalogue et de l'autonomie, les unes après les autres : la ville n'apparaît qu'au bout de plusieurs secondes
  (chiffres : `docs/plan-1217/vitesse/MESURE-VITESSE4.md`).

## Ce que fait la clé AN
* Quand « Mein Zwilling » est monté pour un profil de bureau (Chefin, Disposition…), `vorladenPlanen` attend 0,5 s puis
  un vrai repos du navigateur (`requestIdleCallback`, au plus 5 s), et charge alors une fois par page le code de la ville
  et les mêmes lectures que l'onglet (`quellenLesen`, même profil, même jour que l'app).
* Au clic sur « Planspiel », `appDatenLaden` reprend ces lectures **une seule fois**, si elles ont moins de 60 s et
  concernent le même profil et le même jour ; sinon il relit comme aujourd'hui. Le rendu, les textes et les écritures
  ne changent pas.
* Tout échec du préchargement est silencieux : l'onglet relit lui-même.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : au prochain rendu, plus rien n'est préchargé et l'onglet relit tout
au clic, comme hier. Aucune donnée, aucune migration.

## Bancs
* `src/__tests__/vitesse4-1218/planspiel-vorladen.test.js` (AUS : rien ; AN : une fois, même profil/jour, < 60 s).
* Mesure : `docs/plan-1217/vitesse/MESURE-VITESSE4.md`.
