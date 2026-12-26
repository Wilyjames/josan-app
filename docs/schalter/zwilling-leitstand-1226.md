# `zwilling:leitstand_1226` — le Zwilling, poste de pilotage

**État livré : AUS** (ordre du Chef du 26.12.2026, vers 11:35 ; concept et partage : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`). Une seule clé pour toutes les parties (A à G). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la page d'avant, au pixel près.
- **AN** : `host/buehne.js` envoie `ZUSATZ.leitstand1226` avec chaque lecture, la dernière gardée comprise. La page le lit une fois : `LEIT.an` (`seite/ruhe-grund.js`), et `<html>` porte la classe `leit` pour les styles.
  - **A · la situation en une phrase** (JUMEAU-3, `seite/leit-lage.js`, calcul pur `src/modules/planspielFassung/leitstand/leitstand1226.js`) : en haut de la carte, l'état en une phrase. Les trois chiffres d'avant sont au-dessus de la liste entière.
  - **B · « Jetzt entscheiden »** (JUMEAU-3) : à droite, trois affaires au plus : Was · Wo · Bis wann · Wirkung (nette : trajet, repos, qualification et arrivée déduits) · Wer · un bouton. « Alle », « Betrieb », « Woche », « Neu » restent à un appui ; ce qui échoit aujourd'hui est compté et nommé.
  - **E · une seule forme à droite** (JUMEAU-3) : cas, Schicht, véhicule, bâtiment et dossier : Was ist los · Warum · Ohne Entscheidung · Wer ist dran · Möglichkeiten · Ja. Le bouton ouvre la vérification « Das passiert nach deinem Ja ». Essais : `leitstand/__tests__/leitstand-1226.test.js`, `abnahme/test-95-leitstand.mjs`.
  - **D · la carte** (JUMEAU-1, `seite/leitstand-karte.js`) : seuls les lieux touchés par une affaire ouverte portent leur nom ; les autres gardent leur signe et donnent leur nom à l'appui, au survol, au clavier ou de près. L'affaire choisie montre son chemin.
  - **C, G · les neuf instruments** (SMART-3, `src/modules/planspielFassung/leitstand/instrumente1226.js`, module pur donné à la page par `kern/eingang.js` ; `seite/leit-instrumente.js`) : une valeur avec son unité, son sens en cinq mots, gut / achten / handeln par un seuil écrit et justifié, « seit gestern » si l'appareil a déjà vu un autre jour (nombre et mesure seulement, ni montant ni nom), la liste exacte derrière la valeur, l'âge de la lecture, ce qui manque avec son geste. `eineLage` : une Schicht que le calcul trouve ouverte compte « in Gefahr », jamais « sicher ». Essais : `leitstand/__tests__/instrumente1226.test.js`, `abnahme/test-95-instrumente.mjs`.
  - F, la Zeitleiste (JUMEAU-2) : maintenant → 24 heures → 7 jours, au-dessus du film. Les Schichten in Gefahr (la même liste que Machbarkeit) à leur heure, les Fristen à leur jour ; un appui y va. « Letzte 5 Stunden » reste. Calcul : `leitstand/zeitleiste1226.js`.
  - Les autres parties ajoutent leur ligne ici.

**Droits** : la page ne montre que ce que la lecture du profil contient déjà.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/leitstand-schalter-1226.test.js`, `host.test.js`.
