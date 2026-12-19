# A21 — la Vernetzung plafonne à 4 : voulu (fenêtre B, 19.12.2026)

Constat de l'audit (DOSSIER, CORRECTIONS-AUDIT.md A21) : `src/lib/vernetzung/ausfuehren.js` calcule
`stufe = Math.min(r.wirksam, deckel, 4)` — un niveau 5 réglé (Selbstständigkeit 1–5, ou `zwilling_ablauf_stufe` = 5)
agit comme un niveau 4.

**Décision : voulu, pas corrigé.** Raisons, lues dans le code :

1. Le serveur n'a aucun ordre de niveau 5. `zwilling_auftrag_anlegen` (migration
   `20261217120400_vernetzung_auftraege.sql`, ligne 74) refuse `p_stufe > 4` (`Ungültige Stufe`, 22023), et les états
   d'un ordre s'arrêtent à `einspruch_frist` (niveau 4 : exécuté seul après le délai d'Einspruch, avec Rückgängig).
   Un client qui enverrait 5 ne créerait rien : le plafond à 4 est la seule façon d'agir.
2. Le niveau 5 (« allein, ohne Ankündigung ») est réservé à **V12**, non construit (`ausfuehren.js` l. 6,
   `gesten.js` l. 8 et 38 : « Stufe 5 : V12 seulement »). Le construire = une migration neuve (nouvel état d'ordre, nouveaux
   droits) et une décision de la propriétaire : hors de ce lot.
3. Le plafond ne fait que baisser : un niveau 5 réglé reste un niveau 4, avec délai d'Einspruch et Rückgängig — jamais
   plus d'autonomie que ce que le serveur accepte.

Ce qui est affiché aujourd'hui : la page Selbstständigkeit dit déjà « Stufe 5 nicht verfügbar, auf 4 begrenzt »
(`v2/autonomie/zulaessigkeit.js` effektiveStufe) quand `zwilling:stufe5_1213` n'est pas « an ».

Banc : `src/modules/v2/autonomie/__tests__/a14-a21-projekte-stufe-1219.test.js` (bloc A21). Il fige les deux côtés :
le `Math.min(…, 4)` et la table d'effets du client, et la ligne 74 du serveur. Si l'un des deux change sans l'autre, le banc
devient rouge. Aucune clé : rien ne change dans l'app.
