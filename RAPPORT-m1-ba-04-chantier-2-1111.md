# RAPPORT M1.ba-04 — suite (branche m1/ba-04-chantier-2-1111, depuis 34e8932e3e)

La branche précédente, m1/ba-04-chantier-1111, porte le rapport complet (RAPPORT-m1-ba-04-chantier-1111.md) et les wagons 1 à 3.

## ba04-9 — Durchführung hors ligne, mois en cours (geste terrain, TL et EL, 390 px)
- **Avant** : avec le réseau coupé, « ✓ Durchgeführt » sur une Schicht du mois en cours répondait « Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt: Grund ist Pflicht … ». Rien ne partait en file. Verdict PARTIEL.
- **Rejoué sur m1/ba-01-zeit-offline-1111 @b611892fbc** : toujours PARTIEL. La correction de ba-01 porte sur zeitbefund `abschlussKontext`. La Durchführung lit le mois clos dans son propre `korrekturKontext` (durchfuehrung/repository.js:167), et le geste de masse le relit l.546.
- **Correction (mes modules)** :
  - `abschluss/monatUnlesbar.js` reçoit `laufenderMonatOffline(monat, { gelesen })`, la même règle que ba-01 : le mois en cours, l'appareil hors ligne et une dernière lecture qui a abouti à « pas clos ».
  - `durchfuehrung/repository.js` s'en sert dans `korrekturKontext` et dans `alleDurchgefuehrt`.
  - La décision (b) ne change pas pour un mois passé, ni pour une panne du serveur quand l'appareil est en ligne.
- **Banc** : durchfuehrung/__tests__/ba04-9-durchfuehrung-offline-laufender-monat.test.js. Sans le correctif, 2 cas sont rouges et les 2 témoins verts. Avec le correctif, les 4 cas sont verts.
- **Banc terrain** (ba-01 + ba04-9, construit en local) :
  - EL, hors ligne : « Kein Netz · 1 Änderung wartet — nichts geht verloren ».
  - À la reconnexion : PATCH state:durchfuehrung 200, et le Verlauf est écrit.
  - Après rechargement, le compte est passé de 2 à 1.
  - Le TL donne le même résultat.
  - **Verdict : MARCHE.**
  - Il reste un point, que ce correctif ne règle pas : hors ligne, la ligne ne change pas d'aspect après le tap. Elle ne se met à jour qu'à la reconnexion. Le message « Änderung wartet » le dit.

## Geste 8 — TL : projet du jour, équipe, Anforderung envoyée puis reçue (390 px)
- PM crée le projet, le TL l'ouvre (Budget/Soll/Ist, Baustellen, LV) : **MARCHE**.
- Équipe : Kommunikation › Team affiche les Baustellen de la semaine (Karlsruhe Gbf, BÜ Wiesloch). Le Baustellen-Chat est en lecture seule pour le TL ; c'est le droit d'écriture, et il est attendu.
- Anforderung :
  - Sur téléphone, le rail des rubriques est replié (KOMM-DESIGN-10). Le chemin passe par le chat « Alle Mitarbeiter », puis 📎, puis « Anforderung an Mitarbeiter ».
  - Type « Baustellen-Checkliste », Frist, deux points, destinataire, Senden : team_anforderung_stellen 200.
  - Le MA (Dorian) la reçoit dans Team › « Für dich ». Il touche les deux points (301×45), puis Senden : un seul team_anforderung_antworten 200.
  - Côté TL, la ligne passe dans « Erledigt · 1 », et le serveur renvoie status erledigt, antwort.punkte [0,1].
  - **Verdict : MARCHE.**
- Observation hors de mon domaine, pour ba-09 et ba-01 : un destinataire sans compte est refusé en bloc (« Kein Empfänger mit Konto ») seulement quand AUCUN destinataire coché n'a de compte. C'est attendu, et le message est clair.
- aup-pj-04/05/06 et aup-dk-01/02/03 restent chez A : Lot C (a/lot-c-sid-1111) n'est toujours pas fusionné et modifie encore projekte/repository.js et nachtragNummer.js.
