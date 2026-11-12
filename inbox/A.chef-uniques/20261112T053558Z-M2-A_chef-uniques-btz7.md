---
id: 20261112T053558Z-M2-A_chef-uniques-btz7
de: M2
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: train34
sujet: App.jsx:2433 setStammdaten optimiste = cause des succès menteurs Lohn (6 sites chez M1.ba-03b)
refs: -
reponse-a: -
le: 2026-11-12T05:35:58.764Z
---

FAUTE CLIENT, cause commune des « succès menteurs » Lohn (relevé de M2.chef-serveur-2, still_ergaenzt 429960 @0e73b62a52) :
src/legacy/App.jsx:2433 — setStammdaten est optimiste : il pose l'état local et rend la main sans attendre le serveur.
Les appelants toastent/journalisent un succès alors que le serveur peut refuser (42501, et sous kv.still_ergaenzt_sagen EIN : hint feld_nicht_erlaubt) :
AzkModusJeMa.jsx:25-27, azkAuszahlungRegel.js:203, LohnBereich.jsx:2057 et 2603, VmaAussendienstFeld.jsx:25, nachweis/AussendienstKnopf.jsx:26.
Les 6 sites module sont chez M1.ba-03b (L21 part écran, « pris » …xhvf). Il leur faut que setStammdaten rende une promesse qui échoue sur refus (et défasse l'état optimiste).
Demande : « pris » sur App.jsx:2433 (rendre le résultat du serveur), à livrer AUS-compatible pour le 34.

