# `perf:planspiel_saeubern_spaet_1219` — das Säubern der Planspiel-Fiches kommt nicht mehr beim App-Start

Empfehlung: an

**Profil**: Kein Bildschirm (Leistung): die App startet schneller (Büro-Profile mit Planspiel); Texte, Namen und Rechte der Fiches bleiben Wort für Wort gleich.

Lohn/Projekte : manuell, auf Wunsch des Chefs

* **Clé CLIENT** (lue par `perfSchalterAn()`, `src/lib/imLeerlauf.js`). Fiche seule : pas dans `ETAT-CIBLE.json`.
* **Standardwerte** : AUS (Schlüssel fehlt oder ≠ « an ») = das Verhalten von heute : `lesen/fiche.js` säubert sein Relevé (`fiche.gen.json`) beim Laden des Moduls, also beim App-Start. Kein Wert zu setzen.

## Ce qui se passait (mesuré par P, profil CPU du démarrage, CPU ×4)
`lesen/fiche.js` est dans le morceau partagé `geteilt-spaet`, évalué au démarrage. À l'import : `elementSaeubern` sur tout le relevé (l. 64) et `ELEMENT_IDS` (l. 405) : `ficheSaeubern.js` ≈ 550 ms de CPU au démarrage.

## Ce que fait la clé AN
* `fiche.js` : `elemente` est un getter mémorisé (nettoyé au premier accès, même fonction, même liste « verboten ») ; `ELEMENT_IDS` = les clés du relevé brut (mêmes clés, même ordre). Rien ne tourne au démarrage.
* À l'ouverture du Planspiel (`host/appDaten.jsx`, une ligne) : `host/saeubernSpaet1219.js` planifie `ficheVorwaermen()` au repos du navigateur (`requestIdleCallback`, 3 s au plus ; repli `setTimeout` 250 ms, Safari), donc après le premier rendu de la ville. Un clic sur une fiche avant le repos nettoie à la demande : même résultat.
* Aucune écriture, migration, lecture de plus ; aucune paie.
* Limite connue : la clé est lue quand le module est évalué ; si la carte des clés n'est pas encore là, le démarrage nettoie comme AUS (sûr, pas plus rapide).

## Retour (Rückweg)
Clé sur AUS dans `app_config.read_from` : au prochain chargement, le nettoyage repart au démarrage comme hier. Rien à défaire.

## Bancs
`src/__tests__/saeubern-spaet-1219/saeubern-spaet.test.js` (AUS = nettoyage au chargement ; AN = 0 au chargement, même sortie deep-equal et octet pour tous les ids avec/sans `ohneMaquette`).
