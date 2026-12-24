# zwilling:buero_kapazitaet_1224 — « Wer fehlt im Büro? » : la Kapazität de la Vertretung, mesurée (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:buero_kapazitaet_1224"] = "an"`. Aucune migration.
Demande `zwilling:buero_frage_1224`, `zwilling:buero_vertretung_ja_1224`, `concept:v2_audit11_1219`, `tagesbericht:modul`.
Modules : `src/modules/v2/ansicht/zwilling/bueroKapazitaet1224.js` (neuf), des lignes changées en place dans `BueroEcht.jsx`, `bueroAnsicht1224.jsx`, `bueroVorschlag1224.jsx`.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → « Kapazität nicht gemessen », comme avant. Une Vertretung réglée par « Ja » reste réglée.

## Le défaut

L'écran disait « die Vertretung ist da, ihre Kapazität ist nicht gemessen ». Le moteur `kapazitaet` du chapitre 11 savait la mesurer sur des plages de travail ; personne ne les lui donnait. Elles existent : la Bürozeit de chaque personne (Leitwerk, « Einstellungen »), sinon la Standardzeit de la maison.

## Ce qui change, clé allumée

Les heures de Bürozeit d'ici à l'échéance (jours ouvrés, le reste d'aujourd'hui) se lisent dans la colonne « Vertretung da », dans « Erste Frist in Gefahr » et dans la proposition, avec le nombre de points que cette personne porte déjà. Si la Vertretung réglée n'a plus aucune Bürozeit jusqu'à l'échéance, une autre est proposée à sa place : le voisin de la maison, sinon la Geschäftsführung, si elle en a. « Ja » règle, « Rückgängig » remet la première.

Le congé de la Vertretung n'est pas déduit, l'écran le dit. La durée d'une tâche n'est écrite nulle part : aucune phrase ne dit « ça suffit ». La lecture est réservée à la Leitung par le serveur ; les autres profils voient « nicht gemessen ».

## Essais

`src/modules/v2/ansicht/zwilling/__tests__/buero-kapazitaet-1224.test.jsx`.
