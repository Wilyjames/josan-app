# Schalter `heute:fg_abgefahren_weg` — AUDIT2-1113 (fiche M1.a2-ma, remarque groupée ; OUI M1 13.11 08:10Z)

## Worum es geht
Heute › « Fahrgemeinschaft: Ich komme? · bis heute Abend » restait affiché pour une voiture d'AUJOURD'HUI déjà partie
(heure de départ passée). Le MA voyait une tâche qu'il ne pouvait plus tenir.

## Schalter
- `app_config.read_from["heute:fg_abgefahren_weg"] = "an"` → EIN.
- fehlt / jeder andere Wert / Karte nicht lesbar → AUS (Standard, Prod) : **wie heute**.
- Client : `src/modules/maHeute/fgAbgefahren.js` (`ohneAbgefahrene`, via `schalterAn`, `src/data/backendFlag.js`).
- aufgabenQuellen.js l.10 (import) et l.146 (la liste fg) : lignes remplacées, 198 lignes.

## Was EIN ändert
- Une voiture du jour dont l'heure de départ (`abfahrtZeit`, sinon `abfahrtEmpfohlen`) est passée ne fait plus la ligne
  « Ich komme? » de Heute (ni son compte « mit Frist heute »).
- Inchangé : voiture du jour pas encore partie, voiture sans heure lisible, voitures des jours suivants (« bis <veille> »),
  la page Fahrgemeinschaft elle-même, les écritures.

## Was NICHT drin ist (ehrlich)
- L'heure est celle de l'appareil (même horloge que `isoDay`, déjà utilisée par cette liste).
- Aucune écriture, aucun droit : seule une ligne de Heute disparaît.

## Banc
`src/modules/maHeute/__tests__/rev-1111-fg-frist.test.jsx` ② (épingle inversée sous EIN, AUS inchangé).

## Basculer (A seul ; staging d'abord, puis prod)
`read_from["heute:fg_abgefahren_weg"] = "an"`. Retour : retirer la valeur.
