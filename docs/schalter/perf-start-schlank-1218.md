# `perf:start_schlank_1218` — le démarrage ne tire plus ce qui n'est pas à l'écran

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Kein Bildschirm (Leistung): späteres Nachladen beim Start (v. a. Büro: Lage / Leitstand); Anzeige unverändert. Rechte unverändert.

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = le comportement d'aujourd'hui : mêmes morceaux, mêmes moments, même balisage.
* VITESSE 3 (plan 1217, 18.12.2026). Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`), via
  `startSchlankAn()` dans `src/lib/startSchlank.jsx`.

## Ce qui se passait (banc `scripts/vitesse-1218/messen.mjs`, Chefin, Fast 3G, CPU ×4, 275 clés de prod)
* La Lage monte la vue Planspiel « Ausnahmen » (`concept:planspiel_1215` AN) en bas de page. Son morceau
  `spaet` tire `geteilt-spaet` : ≈ 790 Ko bruts téléchargés et analysés à +5 s, avant toute action.
* Le préchargement du Kraftstoff-Leitstand part à +6,7 s et tire lui aussi `geteilt-spaet`.
* `faulVorladen` (fichiers de 15 écrans pour le hors-ligne) part à ≈ +10 s, en pleine vague de démarrage.

## Ce que fait la clé AN
* `BeiSicht` (Leitstand.jsx, l. 343) : la vue Planspiel n'est montée que lorsque sa place entre dans la fenêtre
  (l'observateur prend un peu d'avance, `rootMargin` ; aucun style posé). Avant, rien ne s'affichait
  non plus pendant le chargement (`faul(…, { still: true })`).
* `kraftstoffVorladen.js` : `nachDerWelle` — document chargé, puis 30 s, puis un vrai repos.
* `faulVorladen.js` : après les 8 s d'hier, encore 30 s ; la clé est lue au moment du départ (la carte des clés
  arrive après la connexion).

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : chaque fonction reprend le chemin d'hier au prochain rendu
ou au prochain démarrage. Aucune donnée, aucune migration.

## Bancs
* `src/__tests__/vitesse3-1218/start-schlank.test.jsx` (AUS identique ; AN différé).
* Mesure : `docs/plan-1217/vitesse/MESURE-VITESSE3.md`.
