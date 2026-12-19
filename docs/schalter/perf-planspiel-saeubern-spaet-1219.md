# `perf:planspiel_saeubern_spaet_1219` — das Säubern der Planspiel-Fiches startet nach dem ersten Rendern

Empfehlung: an

**Profil**: Kein Bildschirm (Leistung): Büro-Profile mit Planspiel (Mein Zwilling) sehen die Stadt früher; Texte, Namen und Rechte der Fiches bleiben Wort für Wort gleich.

Lohn/Projekte : manuell, auf Wunsch des Chefs

* **Clé CLIENT** (lue par `perfSchalterAn()`, `src/lib/imLeerlauf.js`). Fiche seule : pas dans `ETAT-CIBLE.json`.
* **Standardwerte** : AUS (Schlüssel fehlt oder ≠ « an ») = das Verhalten von heute : `lesen/fiche.js` wird geladen und das Relevé (`fiche.gen.json`) sofort gesäubert (`ficheSaeubern`), bevor die Stadt gezeichnet wird. Keine Schwelle, kein Wert zu setzen.

## Ce qui se passait
`lesen/fiche.js` nettoyait tout son relevé (≈ 1,3 Mo, 75 motifs « maquette ≠ prod ») à l'import, avant le premier rendu de la ville.

## Ce que fait la clé AN
* `fiche.js` ne nettoie plus à l'import : le nettoyage se fait à la première lecture du relevé (`ficheVorwaermen()`, idempotent), donc **le résultat est le même, seulement plus tard** ; un clic sur une fiche avant le repos nettoie à la demande.
* L'hôte (`host/appDaten.jsx`, non épinglé, une ligne d'import + un appel) passe par `host/saeubernSpaet1219.js` :
  AUS → `ficheVorwaermen()` tout de suite (l'ordre d'hier) ; AN → `requestIdleCallback` (au plus 3 s), repli `setTimeout` 250 ms (Safari sans `requestIdleCallback`).
* **Pourquoi ce choix** : le plus simple et sans état partagé — pas d'effet React (la ville est du JS pur hors React), un seul point d'appel, aucun motif dupliqué, et le nettoyage à la demande rend un clic précoce sûr.
* Aucune écriture, aucune migration, aucune lecture de plus ; aucune paie.

## Retour (Rückweg)
Clé sur AUS dans `app_config.read_from` : au prochain chargement de la ville, le nettoyage repart tout de suite après l'import. Rien à défaire.

## Bancs
`src/__tests__/saeubern-spaet-1219/saeubern-spaet.test.js` (AUS/AN, résultat identique, contre-épreuve, liste fermée) ; bancs existants `planspiel1215/lesen/__tests__/fiche*.test.js`, `hf-ios/lookbehind-*`.
