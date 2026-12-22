# concept:v2_nachtabfahrt_echt_1222 — Ergebniskontrolle: die Lektion „Nachtabfahrten“ liest die echten Fahrten (Konzept §15.2)

**Clé** : `read_from["concept:v2_nachtabfahrt_echt_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration.
Il faut AUSSI `concept:v2_ergebnis_1218`, `concept:v2_ergebnis_echt_1219` et `concept:v2_echte_daten_1217` (toutes AN en prod).

**Profil** : Geschäftsführung und Leitung, im Bildschirm „Ergebniskontrolle“ der Zwilling-Steuerung und am Ort „Gedächtnis“ im Planspiel. Ein Mitarbeiter-Konto sieht nichts.

**Rückweg** : clé absente ou ≠ « an » → aucune lecture, écran identique à l'octet (banc). Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule.

## Pourquoi
Concept §15.2 : une confirmation de transport plus tôt réduit-elle les réorganisations de dernière minute des départs de nuit ? Le moteur
existait (`gedaechtnis/lektionPruefung.js`) mais ne recevait aucune donnée : l'écran disait toujours « Transportdaten nicht gelesen ».

## Ce que fait la clé AN
- Lit les Fahrgemeinschaften traitées (`state:fahrgemeinschaften`) et leur Verlauf sur 12 semaines (`src/lib/v2Nachtfahrten1222.js`), avec les droits
  de la session. Ni nom, ni adresse, ni Baustelle, ni kilomètre ne quitte ce lecteur.
- Compare « früh bestätigt » (24 Std. avant ou plus) et « spät bestätigt », par plage (18–22, 22–2, 2–6 Uhr), lieu de départ et type de véhicule.
- « Umgeplant » = un changement après la confirmation, dans les 24 dernières heures. Un trajet dont le Verlauf ne couvre pas la confirmation est
  « ohne Daten », jamais un succès. Un trajet sans heure de départ n'est pas compté, et c'est dit.
- Contrôle de charge : les trajets de la même semaine ; semaines plus calmes → « der Gewinn kann daher kommen ».
- Le texte dit un lien, jamais un effet. Rien n'est adopté.

## Limite déclarée
L'app ne range pas les Baustellen par type : la comparaison se fait par lieu de départ (Unterkunft / Wohnort), et l'écran le dit.

## Standardwerte
Früh = 24 Std. (`bestaetigung/rueck.js` BESTAETIGUNG_FRIST_H), dernière minute = 24 Std. (même source), 12 semaines et tolérance de charge 5 %
(`gedaechtnis/voreinstellung.js`).

## Bancs (UTC et Europe/Berlin)
`gedaechtnis/__tests__/nacht-abfahrt-echt-1222.test.js`, `ansicht/ergebnis/__tests__/nachtabfahrt-echt-1222.test.jsx`, `src/lib/__tests__/v2-nachtfahrten-1222.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (rien n'y est lu ni écrit).
