# `fix:selbst_geld_zeile_1219` — Geld, une ligne ordinaire de la Selbstständigkeit V2

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Geschäftsführung (`chefin`) in Zwilling-Steuerung › Selbstständigkeit: eigene Geld-Zeile mit Stopp; stoppen darf nur die Geschäftsführung (Server prüft). Lohn ausgeschlossen. Rechte unverändert.

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = l'écran d'hier : Geld « ausgeschlossen · nie automatisch », sans ligne comptée ni Stopp.
* AUDIT-SELBST D3 (plan 1217, 19.12.2026, fenêtre V2-SELBST, arbitrage COORD 05:36Z : « tout automatique sauf paie et
  Projekte »). Module : `src/modules/v2/ansicht/selbst/geldZeile1219.js` ; lu par `selbst/faelle.js#faelleZeilen`
  (écran complet `SelbstFaelle.jsx`, sous `concept:v2_ecran_selbst_1217` et `concept:v2_selbst_faelle_1217`).

## Ce qui n'allait pas
Au serveur, Geld suit le niveau comme les autres Bereiche (niveau 4 hérité, des actions Geld « allein »). Seul l'envoi à
Lexoffice n'est jamais automatique (`20261214160200`). L'écran rangeait pourtant toute la ligne Geld en « ausgeschlossen »,
sans Stopp : si `autopilot:geld_1214` était rallumée, rien ne permettait de l'arrêter depuis cet écran.

## Ce que fait la clé AN
* Geld a sa ligne, après Abläufe & Netz : son niveau, son bouton Stopp / Wieder starten et le Rückgängig, par la porte
  existante `zwilling_selbststaendigkeit_setzen` (Geschäftsführung seule, vérifié par le serveur).
* Sous-texte : « Lexoffice: Kraftstoff-Belege gehen nur nach deinem Ja an Lexoffice, auf jeder Stufe. »
* Ses Fälle : « nicht gemessen » (`v2_selbst_faelle` ne lit jamais Geld) ; elle n'entre dans aucune somme.
* Lohn reste exclu. **Aucune clé n'est allumée** : `autopilot:geld_1214` reste ce qu'elle est (AUS en prod).
* Limite : l'écran V2 réduit (sans `concept:v2_selbst_faelle_1217`) n'est pas touché.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : au prochain rendu, l'écran d'hier. Un niveau Geld réglé entre-temps
reste réglé (comme depuis la page Selbstständigkeit) ; le remettre « wie überall » depuis cette page si besoin.

## Bancs
* `src/modules/v2/ansicht/selbst/__tests__/selbst-geld-d3-1219.test.jsx` (AUS d'hier ; AN la ligne ; serveur PGlite :
  Stopp Geld GF seule, niveau 1 puis retour ; aucune clé citée).
* `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js` « AUDIT-SELBST D3 » (390 et 1280).
