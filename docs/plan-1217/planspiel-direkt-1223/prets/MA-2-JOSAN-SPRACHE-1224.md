# Josan · phrases libres de sept profils (MA-2, 24.12.2026)
Branche `c4/josan-sprache-1224` @ 4c30f2c570cd610f071e5fb34660c8e679167701 (zug25-stand-1620 réuni). Aucune migration, aucune clé neuve.

Phrases courtes, avec fautes, questions et ordres, lues comme dans l'app, monde inventé.
| Jeu | Avant (zug24) | Après (zug25) |
|---|---|---|
| A : 50 par profil, écrites par MA-2 | 154 / 350 | 350 / 350 |
| B : 20 par profil, écrites par MA-2 | 40 / 140 | 140 / 140 |
| C : 48 par profil, écrites par un autre agent | 169 / 336 | 332 / 336 |
| D : 22 par profil, écrites par un autre agent | 70 / 154 | 151 / 154 |

**Le chiffre honnête** : A, B, C et D ont servi à corriger. Avant qu'on regarde ses ratés, C donnait 259 / 336 (77 %) et D 130 / 154 (84 %). Une phrase vraiment neuve est donc comprise environ 8 fois sur 10.

## Reste, 7 phrases (liste OFFEN dans sprache-1224.test.js)
- Trois fois « qui me doit encore un Beleg » : répond par la liste des Belege qui manquent (juste, mais une autre question du catalogue).
- « is am caddy noch was kaputt gemeldet », « GSM-R 7 verloren gegangen, bitte vermerken », « schreib den mitfahrern dass es morgen um fünf losgeht », « die Probe GmbH will was im märz, kriegen wir den auftrag überhaupt gestemmt ».

## Essais
- Série large : 4 495 verts sur 4 496. Le rouge (material.test.js, mat-f3 « es fehlen 7 Rollen ») est aussi rouge sur zug25-stand-1620 sans ce lot.
- Écran monté (Chromium) : 15 phrases, 7 profils, verts ; la bulle garde les mots de la personne, rien n'est envoyé.
- Pas fait : téléphone à 390, mode sombre, l'app réelle ouverte avec un compte. L'aspect de l'écran ne change pas.

## Fichiers
Neufs : `lib/assistent/gesprochenSieben1224.js` (mots courts, fautes, règles par profil), `modules/assistent/siebenOrdre1224.js` (ordre court → phrase entière), `__tests__/ma2-sprache-1224/`. Changés : gesprochen.js, unterwegs.js, AssistentFrage.jsx (une ligne), katalogOrdre1224.js, erkennen.js, handelnRessourcen.js, voll1224/haus-fahrten.js.
