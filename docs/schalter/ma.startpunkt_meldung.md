# Interrupteur `read_from["ma:startpunkt_meldung"]` — le point de départ changé se dit (M3.ma-a, 14.11.2026)

Item : P3 P60 (= P1 P45), train 41, couloir C-MA-a. Source `feat/qcm-m1 @42657836eb` (QCM B9), réécrit sur le gel 39.
Clé **client** : lue par `src/legacy/App.jsx` (`readFromKarte`) — **aucune migration**.
Code : `src/modules/notifications/startpunktMeldung.js`. Banc : `src/__tests__/qcm/b9-startpunkt-sagt-sich-weiter.test.js`.

## Ce que c'est
Un salarié qui change lui-même son point de départ dans son profil changeait les Stammdaten en silence.
Kraftstoff (qui calcule des trajets depuis ce point) et la Disposition (qui planifie depuis ce point) ne l'apprenaient pas.

## AUS (défaut : pas de champ dans `app_config.read_from`)
Le point de départ s'enregistre exactement comme aujourd'hui, et aucun avis ne part. Une lecture de la clé qui échoue vaut AUS.

## EIN (`"an"`)
Au changement, un avis part aux destinataires de `STARTPUNKT_EMPFAENGER` (Kraftstoff, Disposition).

L'avis ne part **que si l'écriture est tenue** (`rueckmeldung(...).then(r => r.ok)`) : hors ligne, ou si le serveur refuse,
rien n'est annoncé — on ne prévient pas d'un changement qui n'a pas eu lieu. C'est la différence avec la source du QCM,
qui envoyait l'avis sans attendre ; le gel 39 attend cette confirmation, et l'item a été réécrit dessus.
