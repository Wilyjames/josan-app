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

## Geste 9 — « signer un Leistungsnachweis » de bout en bout (priorité n°1 de M1, 23:13Z)
Banc local, 390 px. Build local : train + m1/ba-06-postfach-ln-1111 + m1/ba-01-zeit-offline-1111 + ce correctif ba04-9, fusionnés pour l'essai. Monde PGlite (scripts/r33/boot-bank) avec une Baustelle neuve « BA04 Bruchsal », A-9904, et UNE Schicht le 11.11.2026 de 07:00 à 15:00. Arvid Brachfeld est 150 SA (le Sakra), Sverre Morgental 100 SI. Le compte MA du banc est relié au Sakra. Personnes et Baustelle inventées. Outils : docs/BA04-LN-1111/welt-ln.mjs et g9d.mjs.

| Geste | Verdict | Mesure |
|---|---|---|
| EL envoie le plan | MARCHE | Sur téléphone : Kommunikation › WhatsApp › « 📨 Plan an alle senden ». Sans cet envoi, le MA ne voit pas la Schicht ; c'est la règle planKopie. « Plan senden » n'apparaît pas dans Disposition › Wochenplan à 390 px (pour info ba-02). |
| TL prépare et libère | MARCHE | LNW-Vorbereitung › Baustelle › Akte anlegen › Öffnen › Zur Unterschrift freigeben › Jetzt freigeben, puis « 📨 In der App senden (1) » › Senden. Destinataire : le Sakra de la Schicht. |
| ① Le Sakra ouvre et signe | MARCHE | La cloche affiche « Leistungsnachweis zur Unterschrift ». Heute › Zur Unterschrift › « Öffnen und unterschreiben » › In der App unterschreiben, signature au doigt : « Unterschrift gespeichert », 1/2. |
| ② Le client signe sur le téléphone | MARCHE | « ✍ Bauüberwacher unterschreiben lassen » : nom, Firma, signature, Fertig. Résultat 2/2. |
| ③ Le PDF arrive au Büro et se lit | MARCHE | GF › Leistungsnachweise › Eingang & Prüfung › Zurückgemeldete : « BA04 Bruchsal · In der App unterschrieben », les deux signatures horodatées. 👁 PDF ansehen ouvre le formulaire rempli et signé. |
| ④ Hors ligne, puis retour réseau | MARCHE | Les deux signatures se font hors ligne : « Lokal erfasst, nicht bestätigt … wird übertragen, sobald Netz da ist ». Au retour, le Büro a UNE entrée avec les deux signatures, sans doublon. Même résultat en seconde passe avec le service worker autorisé (son enregistrement n'est pas contrôlé à part). |
| ⑤ Un non-Sakra ne peut pas signer | MARCHE | Milan (SI de la même Schicht) ne reçoit pas le LN à signer, et aucune écriture dokument ne vient de lui. Sur les autres documents : « Nur zur Information: keine Unterschrift von dir ». |
| Baustelle qui dure (Karlsruhe Gbf) | PARTIEL, à trancher par ln | L'Akte et le LN couvrent 13.07.2026 – 03.01.2027 et exigent les Pflichtangaben de chaque Ausfallschicht, y compris des Schichten FUTURES (10.12 et 31.12). « In der App senden » est désactivé, et le Sakra lit « Deine Unterschrift folgt, sobald … ». Envoyé à M1.ba-03b (bus …-o0sl). |

Banc : un 403 RLS apparaît à la première écriture d'une clé app_state (POST app_state). C'est la même famille que ba04-7, déjà chez A.chef-lib ; il ne bloque pas le geste.

### Rejeu de Karlsruhe Gbf (Baustelle longue) sur a/l-refus-ln-zukunft-1111 @2db60a678c (12.11, 02:10Z)
Tranché par ba-03b : le Leistungszeitraum unique de l'Akte est voulu (lib/lnw.js:248), et une Ausfallschicht PASSÉE encore ouverte bloque à bon droit. La faute était la Schicht FUTURE, et A.chef-lib l'a corrigée dans l'express. Outil : docs/BA04-LN-1111/g9k.mjs (`AUSFALL=entschieden` pour la phase B).
- **Phase A, monde tel quel** : il manquait 25 Pflichtangaben, il en manque 18, toutes des Ausfall PASSÉES. Plus aucune Schicht future n'est réclamée. « In der App senden » reste désactivé (Wortlaut 237). **Express : MARCHE.**
- **Phase B, la Dispo a tranché les 18 Ausfall passées** : Pflichtangaben 0. « In der App senden (3) » est actif : Sakra, plus 2 « Team ohne Sakra ». Le Sakra signe, puis le client. Le Büro reçoit UNE entrée, avec un PDF d'une feuille par semaine, signé. **MARCHE.**
- **PARTIEL, pour A.chef-lib (bus …-bsfq)** : « Jetzt freigeben » est refusé sur l'Akte longue avec « Text läuft über » (freigabe_pdf_laeuft_ueber, lib/dokument/vertrauen.js:183). Un champ d'en-tête de pdf.js:328 déborde. D'après lib/lnw.js:678, ce n'est pas le Leistungszeitraum, qui contient des espaces ; Baustelle est probable, à confirmer. L'écran ne nomme pas le champ. Le LN part alors « nicht freigegeben », ce qui est permis et noté au Verlauf.
