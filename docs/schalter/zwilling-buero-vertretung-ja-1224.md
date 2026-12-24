# zwilling:buero_vertretung_ja_1224 — « Wer fehlt im Büro? » propose la Vertretung qui manque (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:buero_vertretung_ja_1224"] = "an"`. Aucune migration.
Demande `zwilling:buero_frage_1224` (l'écran où la proposition se montre).
Modules : `src/modules/v2/ansicht/zwilling/bueroVorschlag1224.jsx` (neuf), des lignes changées en place dans `BueroEcht.jsx`, `bueroAnsicht1224.jsx`, `bueroFrage1224.jsx`, `Kontinuitaet.jsx` ; `bueroBuendel1224.js` (neuf).

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → aucune proposition, les phrases d'hier. Une Vertretung réglée par « Ja » reste réglée ; elle se change dans « Verteilung ».

## Le défaut

L'écran disait quels points restent sans destinataire quand quelqu'un manque, et s'arrêtait là.

## Ce qui change, clé allumée

Sous le résumé, avant les quatre colonnes, pour chaque profil touché qui n'a pas de Vertretung : qui remplacerait, pourquoi (combien de points, la première échéance), ce que ça change (chez qui les tâches arrivent). « Ja, so einstellen » règle la Vertretung ; « Rückgängig » remet l'état d'avant, sauf si quelqu'un l'a changée entre-temps.

La paire proposée est celle de `zwillingRegler/vertretungVorschlag.js`, seulement si quelqu'un y est présent. L'écriture passe par la porte de l'écran « Verteilung » (`zwilling_vertretung_setzen`) : le serveur ne laisse que la Geschäftsführung et l'Administrator ; les autres lisent la proposition sans bouton. Une Vertretung déjà réglée n'est jamais remplacée. Lohn n'est pas dans cette lecture.

Les points pareils font une seule ligne, comptée (« 13 × Rechnung fehlt », « ab » la première échéance), sans code interne ; six lignes par colonne, le reste à l’appui. Un compte sans nom se lit par son profil.

## Essais

`src/modules/v2/ansicht/zwilling/__tests__/buero-vertretung-ja-1224.test.jsx`.
