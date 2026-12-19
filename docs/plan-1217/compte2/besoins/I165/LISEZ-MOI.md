# Besoins I165 (C2-PROD-R0-CONTROLE) — pour le compte 1

Tous les défauts trouvés sont sur des lignes du compte 1 (REPRISE) ou en zone interdite : rien n'est appliqué sur la branche.

| # | Défaut (prod 1ec2cda549) | État sur la tête d'essai (7b570cd9c8) | Reste à faire |
|---|---|---|---|
| 01 | Ausführung plante sur lecture en échec (namenSicht.js l.48) | **corrigé par C1** : « HOTFIX I165 » `a103c886b1` (sans clé) | poser en prod |
| 02 | Überwachung : dates « Fr 18.12., 10:00 » | **corrigé par C1** : RACCORD I163d `87669877e8`, clé `fix:v2_ueberwachung_datum_1219` AUS | poser en prod + clé AN |
| 02b | Ausführung : dates « 18.12. 09:05 » | **corrigé par C1** : RACCORD I158c `ea2ea6ad5d`, clé `fix:ausfuehrung_anzeige_1219` AUS | poser en prod + clé AN |
| 03 | — (essai seulement) | MA, rien lu (`grund: "nicht_buero"`, A63 `df327dbc57`) → « Keine Entscheidungen gespeichert » | **`03-ma-nicht-buero/`** |

Les patchs 01, 02 et 04 (inventaire c2) de la première version de cette branche (`38bcce63f0`) sont retirés : C1 a posé ses
propres correctifs entre-temps, avec d'autres clés ; les miens feraient doublon.

## 03-ma-nicht-buero
`V2Ausfuehrung.jsx` +2 lignes, 0 retirée, sous la clé existante `fix:ausfuehrung_anzeige_1219` (AUS = l'écran d'hier à l'octet).
Contrôles sur la tête 7b570cd9c8 + 03, UTC et Europe/Berlin : banc `src/__tests__/c2-prod-r0-1219` défaut et
`PROD_R0_STRENG=1` 7/7 ; bancs `v2/ansicht/ausfuehrung/__tests__`, `v2/dossier/__tests__` (hors pglite), i18n, c2-cles-2bis : verts.
Aucun fichier de paie ouvert, lu ni modifié.
