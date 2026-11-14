# Interrupteur · `read_from["kraftstoff:pruefung_glocke_immer"]` — la Prüfung du Tankbeleg sonne aussi sans correction (KS-11)

> M2.chef-serveur-2, 14.11.2026, branche `m5/t41-c5-1114` (couloir C5, train 41). Source : `l4c-d1`, commits 78b71b975a, 76fd0e0944, f3bf1b08cd (part `src/modules/kraftstoff/repository.js` et bancs seulement ; ni gate-sweep, ni le tableau D1).
> **Standard AUS. Ce document ne bascule rien.** Seul le propriétaire bascule, staging d'abord. Pas de migration.

## Clé
`app_config.read_from["kraftstoff:pruefung_glocke_immer"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS. Lue par `pruefGlockeImmerAn` (`src/modules/kraftstoff/repository.js`). Une lecture tombée = AUS.

## AUS (défaut) = l'app d'aujourd'hui
- `belegPruefen` sans correction (montant contrôlé = montant versé) ne fait partir aucun avis au Mitarbeiter.
- Avec correction : l'avis « Tankbeleg korrigiert » part, comme aujourd'hui (il porte maintenant la clé stable `tankbeleg-pruefung:<belegId>`, qui empêche un doublon si la Prüfung est rejouée).

## EIN
- Sans correction, le Mitarbeiter reçoit « Tankbeleg geprüft — Geprüfter Betrag: … — keine Korrektur, Anfrage abgeschlossen. » (type `tankbeleg_geprueft`), même clé : jamais deux avis pour la même Prüfung.

## Hors interrupteur (corrections de défauts, même source)
- Un Tankbeleg du Postfach sans fichier, déposé deux fois à l'identique (double-clic), n'est plus compté deux fois au chantier.
- Le même fichier redéposé comme « complément » ne fait plus repartir la cloche « bitte erneut prüfen ».

## Bancs
`src/__tests__/lauf4/d1-04-tankbeleg-geprueft-ohne-glocke.test.js` (EIN + 3 cas AUS), `d1-16-la-cloche-de-la-pruefung-sans-identite.test.js` (EIN), `d1-10-les-neuf-fail-du-releve-k12.test.js`.
