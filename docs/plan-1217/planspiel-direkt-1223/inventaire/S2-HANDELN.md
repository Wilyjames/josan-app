# S2-HANDELN · FAIT / MANQUE (V5 §7.1 à 7.3), prouvé dans le code du 23.12.2026

Clé du lot : `josan:zwilling_eins_1223` (AUS = hier). Base lue : `c8df5beecde`.

## Déjà là avant ce lot
| Quoi | Preuve |
|---|---|
| Livre des ordres et « Später » sur le compte | migration 20261112420100, `smart/auftragRepository.js` |
| Question à un autre profil visible dans sa Lage | migration 20261112420300, `smart/relaisRepository.js` |
| Ordres permanents préparés au serveur toutes les 15 min | migration 20261112420400 (pg_cron) |
| Brouillon, contrôles, oui, compte rendu, retour en arrière | `assistent/handeln.js`, `lib/assistent/auftragLauf.js` |

## Ce qui manquait
| Nr | Manque | État |
|---|---|---|
| 1 | « Jeden Freitag um 15 Uhr: … » partait une fois au lieu de créer un ordre permanent | FAIT |
| 2 | Pause et fin d'un ordre permanent restaient sur l'appareil ; pas de cloche, pas de résultat | FAIT |
| 3 | Relais : question reposée avalée, faits perdus, deux réponses possibles, réponse visible seulement dans la cloche | FAIT |
| 4 | Le même brouillon pouvait partir de deux appareils ; un brouillon de la liste n'avait aucun bouton | FAIT |
| 5 | Seconde nouvelle après un retour en arrière : annoncée, sans bouton | FAIT |
| 6 | « Mach das rückgängig » pas compris | FAIT |
| 7 | La nouvelle envoyée portait toute la phrase de l'ordre, et la carte ne montrait pas le texte | FAIT |
| 8 | « Erinnere alle, die … » : aucun destinataire réel, donc bloqué | FAIT pour les non-confirmés, les Nachweise, le team d'une Baustelle un jour dit, et plusieurs noms |
| 9 | « Tausche A et B » : compris, toujours refusé | FAIT, le même jour seulement, avec retour ; jugé avant le oui par le calcul du Planungsassistent (lot 12) ; accepté, écrit et repris dans le navigateur (lot 13) |
| 9b | Dupliquer un jour, un Kasten, une semaine | FAIT : la phrase passe au Planungsassistent de S6, qui montre et demande le oui |
| 10 | Une cinquantaine de phrases-ordres du catalogue ne font qu'ouvrir un écran | FAIT pour 27 gestes du bureau (`handelnBuero.js`, `handelnBueroMehr.js`, `handelnBueroDritte.js`) ; MANQUE pour les autres, voir plus bas |
| 11 | « Erinnere mich … » et « Sag mir, wenn … » : notés, sans moteur ni cloche | FAIT pour un moment, un LN, une Bestätigung, un Nachweis, un TÜV, le Mindestbestand (20261223304000) ; les autres conditions sont refusées avec leur motif |
| 12 | Poste partagé : liste d'une autre personne visible avant que le compte soit connu | FAIT |
| 13 | Comprendre ces ordres hors allemand | FAIT en six langues (`lib/assistent/handelnSprachen.js`) ; les réponses restent en allemand |
| 14 | Un ordre de Josan n'entrait pas dans ENTSCHIEDEN, son retour non plus | FAIT (`lib/assistent/auftragWahl.js`) |
| 15 | Un nom inconnu : la demande partait à toutes les personnes concernées | FAIT : l'ordre s'arrête et le dit |

## Encore seulement un écran (MANQUE)
- Demande un fichier ou un scan : Scan zuordnen, Beleg zuordnen, Nachweis-Paket, Sicherung einspielen.
- Argent et paie, la personne décide dans l'écran : Einbehaltung, Stundensätze, Monatsabschluss, offene Kosten. À laisser ainsi.

## Lot 14 (23.12.2026)
| Quoi | Preuve |
|---|---|
| Une seule Ersatzliste pour Josan et le Planungsassistent | `assistent/handelnErsatz.js`, `planspielFassung/josan/__tests__/ersatz.test.js`, `scripts/josan-handeln-1223/ersatz-gleich.mjs` |
| 11 h et 60 h : dits, derrière les autres, plus un refus | `lib/planung/wochenVorschlag.js` (`zeitKnapp`), `planenSmart/planung/richter.js` |
| Textes de l'app | `scripts/texte-1223/app-texte.mjs`, `src/__tests__/texte-1223/_komplemente.js` |

## Lot 15 (2a6d205c14a)
| Quoi | Preuve |
|---|---|
| Décisions : même liste que l'écran, jamais un faux « nichts » | `wissen/fragen/leser/koordination.js`, `regelnVerdeckt` (`lib/entscheidungen.js`), `liste-gleich.mjs` |
| Sans compte : dit avant le oui | migration 20261223306000, `ohne-konto-pglite.test.js`, `vor-dem-ja.mjs` |
| Carte « wird geprüft », plus de « zulässig » | `AuftragKarte.jsx`, `planspielFassung/josan/antwort.js`, `worte-1223.test.jsx` |
| « wenn … ausfällt » : une durée, une liste (a133db0f257) | `wissen/szenario.js`, `josan/kopf.js`, `ausfall-alle-1223.test.js`, `ausfall-alle.mjs` |
| « 5 ou 104 décisions » : l'écran suit la file du serveur, Josan dit « Bisher » (88bf39e3946) | `Entscheidungsfeld.jsx`, `fileUnterwegs` (`lib/entscheidungen.js`), `datei-vom-server-1223.test.jsx`, `liste-gleich.mjs` |
| Josan en sombre, à 768 et à 600 | `app-bank.mjs`, `styles.js` (barre du bas) |
| Diagnose connaît la page du Leitwerk | `diagnose/sammler.js`, `praefix-seite-1223.test.js` |
| L'Einsatzleitung règle depuis le Leitwerk (a73f82831e2) | `regler/lesen.js`, `form/rest.js`, `einsatz-uebernehmen-live.mjs` |
| Les 36 réglages lus (e41cb997c77) | `heute-lesen.sql`, `heute-lesen-pglite.test.js` |
| « Nächste Woche » dans la simulation (patch de `seite/`) | `S2-HANDELN-naechste-woche-seite.diff`, `test-54`, `test-54b` |
| Année, semaine et date dans le calendrier de la page | `c4/s2-kalender-1223`, `test-55-kalender` |
| Cartes courtes : l’essentiel et un bouton en haut, le reste fermé | `c4/s2-karte-1223`, `test-56-karte-kurz` |
| « Der Zwilling » : chaque cas nomme son profil ; Tankbeleg bien rangé ; une seule question pour le Wochenkontingent ; Vertretung couverte muette | `c4/s2-zwilling-zustaendig-1223`, `c4/s2-tankbeleg-1223`, `20261223307000`, `motor-zustaendig-1223`, `kontingent-alle-1223`, `vertretung-gedeckt-pglite`, `test-57-tankbeleg` |
| Panneaux et fenêtres du Leitwerk courts au téléphone | `c4/s2-tafeln-1223`, `test-58-kurz` |
| La page unique essayée dans l'app : trois profils, trois largeurs, clair et sombre | `c4/s2-seite-app-1223` @ 587e22c7b08, `seite-ganz-live.mjs`, `test-58-kurz`, `test-48-vier-funde` |
| La page unique sur l'app avec la production, sous le nom « Digitaler Zwilling » | `c4/seite-eins-1224` @ 76f942813e7, `test-52-name` |
| Après un « Ja » sans réponse du serveur : jamais « durchgeführt », jamais deux fois | `c4/h98-josan-ja-1224` @ e4e2aac4610, `20261223308000`, `nach-dem-ja.test.js`, `ruf-pglite.test.js`, `hand/stumm-1224`, `vernetzung/stumm-1224`, `ja-panne.mjs` |
| « Neuer Auftrag » rangé par son jour d'arrivée | `c4/h98-neuer-auftrag-1224` @ c747f50c46d, `lage.test.js` |
| « Diesen Weg nehmen » et les ordres du Zwilling sous panne, dans l'app montée | `c4/h98-josan-tag-1224` @ 7065af8b6c0, `weg-panne.mjs`, `zwilling-panne.mjs` |
| Josan une journée à la voix : réponse courte et dite, une question, le lien | même branche, `unterwegs.js`, `unterwegs.test.js`, `tag-stimme.mjs` |
