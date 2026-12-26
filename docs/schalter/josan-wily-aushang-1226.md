# josan:wily_aushang_1226 — un Aushang par Wily (ZWILLING-SMART-4, 26.12.2026)

**Clé** : `read_from["josan:wily_aushang_1226"] = "an"` — **livrée AUS** (absente). Demande aussi `josan:zwilling_eins_1223`. Aucune migration.
Modules : `src/modules/assistent/voll1224/aushang1226.js` (branché dans `projekt.js`), retour dans `src/lib/assistent/widerruf1224/projekt.js`.

**Retour / Rückweg** : « aus » ou absente → Wily répond comme hier : « Das Schwarze Brett steht bei deinen Chats » et propose une tâche.

## Ce qui change, clé allumée

- « Häng ans Schwarze Brett: Inventur ist am 04.01.2027 um 9 Uhr » donne une carte : le texte, pour qui, combien de personnes. Rien n'est écrit avant le « Ja ».
- « für alle Mitarbeiter », « für die Sakras », « für das Büro » choisit le groupe, sinon tout le monde, comme sur l'écran. « gültig bis 12.01.2027 » met une fin.
- Même porte que le bouton « Veröffentlichen » : mêmes droits, même Verlauf, mêmes cloches, mêmes destinataires.
- « Rückgängig » retire l'Aushang et ses cloches ; le Verlauf garde les deux gestes.
- Un nom ou une Baustelle n'est pas un groupe du tableau : Wily le dit et propose un message.

## À savoir avant d'allumer

- Un « Ja » prévient tout le monde. Une cloche déjà lue sur un téléphone ne se « dé-lit » pas.
- Pas de fichier joint ni d'image par cette voie.

## Essais

`src/__tests__/josan-handeln-1223/aushang-1226.test.js`, `scripts/wily-chat-1225/dreissig.mjs --saetze dreissig-buero2` (phrase a5, avec Ja et retour).

**Empfehlung: an**, nach einem Blick auf TEST
