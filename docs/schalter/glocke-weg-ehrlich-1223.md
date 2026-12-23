# glocke:weg_ehrlich_1223 — la cloche ouvre la chose dont elle parle, ou dit qui peut (compte 2, C2-EINSTELLEN K2, 23.12.2026)

**Clé** : `read_from["glocke:weg_ehrlich_1223"] = "an"`, **livrée AUS** (absente). Lue par le client : `src/modules/notifications/glockeWeg.js`.
**Migration** : aucune pour la clé. À poser à part : `20261223150100_glocke_ziele_1223.sql` (les deux cibles qui n'existent pas).
**Droits** : aucun changement. L'écran s'ouvre seulement s'il est au menu ; `go` (App.jsx) reste le juge.

## Sans clé (corrigé pour tous)
Le clic suit le vrai menu de la session (lot 3 d'A5, `2c55740f8b4`) : Tagesbericht, Digitaler Zwilling et Kraftstoff s'ouvrent.
« Check-in fehlt » ouvre la Durchführung. Une cible hors du menu tombe encore sur Finanzen, Monat ou Plan, comme avant.

## Clé AN
| La cloche parle de … | Le clic |
|---|---|
| un écran du menu | l'ouvre |
| « Check-in fehlt » | Durchführung, la semaine et la carte de la Schicht, aussi pour les lignes déjà en base |
| la Sammelmeldung | ferme le panneau et dit que les messages sont dans la cloche |
| un écran d'un autre profil du même compte | demande « Profil wechseln? » ; un oui change le profil et ouvre l'écran |
| un écran que la personne n'a pas | n'ouvre rien ; dit lequel, et trois profils au plus qui l'ont |

## Empfehlung
**Empfehlung: an.** Rien n'est écrit, et plus aucun clic n'ouvre un écran sans rapport.
