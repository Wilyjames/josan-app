# `zwilling:leitstand_1226` — le Zwilling, poste de pilotage

**État livré : AUS** (ordre du Chef du 26.12.2026, vers 11:35 ; concept et partage : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`). Une seule clé pour toutes les parties (A à G). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la page d'avant, au pixel près.
- **AN** : `host/buehne.js` envoie `ZUSATZ.leitstand1226` avec chaque lecture, la dernière gardée comprise. La page le lit une fois : `LEIT.an` (`seite/ruhe-grund.js`), et `<html>` porte la classe `leit` pour les styles.
  - **D · la carte** (JUMEAU-1, `seite/leitstand-karte.js`) : seuls les lieux touchés par une affaire ouverte portent leur nom ; les autres gardent leur signe et donnent leur nom à l'appui, au survol, au clavier ou de près. L'affaire choisie montre son chemin.
  - **C, G · les neuf instruments** (SMART-3, `src/modules/planspielFassung/leitstand/instrumente1226.js`, module pur donné à la page par `kern/eingang.js` ; `seite/leit-instrumente.js`) : une valeur avec son unité, son sens en cinq mots, gut / achten / handeln par un seuil écrit et justifié, « seit gestern » si l'appareil a déjà vu un autre jour (nombre et mesure seulement, ni montant ni nom), la liste exacte derrière la valeur, l'âge de la lecture, ce qui manque avec son geste. `eineLage` : une Schicht que le calcul trouve ouverte compte « in Gefahr », jamais « sicher ». Essais : `leitstand/__tests__/instrumente1226.test.js`, `abnahme/test-95-instrumente.mjs`.
  - **Vérité · Wily et Smart** (SMART-2) : Wily (bureau, Team, ville) compte « in Gefahr » avec la même `eineLage` (`josan/offen1226.js`, liste du calculateur : `offeneListe`) ; si le calculateur ne répond pas, le nombre dit « mindestens ». « Bester Plan » (Smart, Team, Wily, « Plan senden ») compte les heures ouvertes à partir de maintenant (`einsatzsteuerung/besterPlan/abJetzt1226.js`) : une Schicht finie ne reste pas « offen ». Les plans et leur ordre ne changent pas. Essais : `josan/__tests__/offen-1226.test.js`, `besterPlan/__tests__/ab-jetzt-1226.test.js`.
  - Les autres parties ajoutent leur ligne ici.

**Droits** : la page ne montre que ce que la lecture du profil contient déjà.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/leitstand-schalter-1226.test.js`, `host.test.js`.
