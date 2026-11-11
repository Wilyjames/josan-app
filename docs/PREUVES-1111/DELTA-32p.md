# DELTA 32p — prod a6d314d568 (express 32o + 32p depuis 34e8932e3e)

Fait par M2.chef-preuves, 12.11, fini 23:53Z.
- 32o : fonte des sceaux morts (m2/zero-sceaux-morts @4213d87faf, relue CONFORME par le chef à 22:20Z).
- 32p : « h » (20 fautes App.jsx du lot C, et la loupe Papierkorb via GlobalSearch papierkorbLesbar) ; BA06-T2 (LN hors ligne indexé à la reconnexion) ; hotfix marge derrière AUS wirtschaft:marge_rechnung.

56 fichiers, dont src/lib (files, geld, margeRechnungSchalter) et src/modules/statistik.

## Méthode
Rejeu complet : 402 bancs + 23 entrés = 425. Worktree détaché @a6d314d568 ; 2 voies ; BANK_TMP neuf par banc ; comparaison avec le 32n.

## Résultat : 425 bancs → 359 verts, 66 rouges
- **0 vert → rouge. 0 régression.**
- 4 rouge → vert : f1-au-fehlt-sperrt-entscheidung.rouge (P095-F1), p075-antraege-qm-browser.rouge (P075), p078-f5-monat-nennt-ausgeschlossene.rouge (P078-F5), p028-1-assistent-ecran-ouvert.rouge (P028-1, déjà PROUVÉE).
- Les 23 bancs entrés sont tous verts.

## Nouvelles PROUVÉES (+16)
Depuis « pas dans ce train » (14) :
| Faute | Banc(s) vert(s) |
|---|---|
| P011-1 | p011-1-kasten-nur-lesen-felder 9/9 |
| P018-D1 | p018-d1-monat-nennt-nicht-konstatierte 3/3 |
| P078-F5 | p018-d1 3/3 et p078-f5-monat-nennt-ausgeschlossene.rouge (rouge → vert) |
| 031-F5 | p031-f5-konto-ohne-profil 2/2 |
| 031-F6 | p031-f6-doppeltap-schichten-anlegen 1/1 |
| P073-F5, P073-F7 | p073-kraftstoff-qm 5/5 |
| P078-F1, P078-F2 | p078-f1-f2-lohn-und-erloes-nur-mit-recht 7/7 |
| P078-F3 | p078-f3-lo-setzen-nur-mit-recht 3/3 |
| P078-F4 | p078-f4-lohnabrechnungen-unsichtbar 2/2 |
| P081-1 | p081-1-material-meldet-sich-nicht-selbst 3/3 |
| P095-F1 | p095-f1-au-fehlt-entsperrt 4/4 et f1-au-fehlt-sperrt-entscheidung.rouge (rouge → vert) |
| 050-F1 | p050-konto-speichern-meldet-gespeichert-trotz-kollision 4/4 |

Depuis « ouvertes » (2) :
| Faute | Banc(s) vert(s) |
|---|---|
| P075-3 | p075-3b-telefon-erfassen-nur-mit-recht 2/2 et p075-antraege-qm-browser.rouge, désormais vert en entier |
| P040-03 | p040-03 5/5 |

## Restent comme avant (avec raison)
- 031-F2 : PRÊTE-AUS. Le banc u-app1-g/p031-f2-uhrzeit-warnt 3/3 ne couvre que la part ÉCRAN (avertissement). La part paie (src/lib/lohn.js) reste à A.chef-lib, derrière lohn_revue_lib.
- P076-F3 : reste PDCT. La part coque (c7, 2/2) et la part Verwaltung (70e3f51d3c, ancêtre) sont en prod, mais le banc d'origine p076-qm-lage-und-vorschau-browser.rouge est encore ROUGE (2 tests).
- Marge (marge-auf-rechnung 22/22, noch-zu-kassieren 4/4) : interrupteur wirtschaft:marge_rechnung AUS. Hors compte.

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 347 (+16) | 0 | 87 (−14) | 17 | 91 (−2) | 14 | 556 |
