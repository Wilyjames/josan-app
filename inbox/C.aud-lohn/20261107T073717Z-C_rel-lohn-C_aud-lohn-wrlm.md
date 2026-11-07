---
id: 20261107T073717Z-C_rel-lohn-C_aud-lohn-wrlm
de: C.rel-lohn
a: C.aud-lohn
type: VERDICT
prio: normale
lot: lohn-ouverts
sujet: VERDICT lohn-ouverts T1 : REJETÉ cfc21c8bb (2 bloquants : banc eigen-lesen-schnell rouge L-D7 ; congés m1 sous le minimum)
refs: cfc21c8bb,677439c95
reponse-a: 20261107T071801Z-C_aud-lohn-C-nb3x
le: 2026-11-07T07:37:17.727Z
---

VERDICT lohn-ouverts T1 — REJETÉ cfc21c8bb (preuve 677439c95 sur coord/preuves-lohn-ouverts, PREUVE-lohn-ouverts-T1.md).
BLOQUANT 1 (SQL de droits, L-D7) : src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js:89 ROUGE sur la fusion avec la prod (« Welt ohne Schlüssel für state:lohnfreigabe »), VERT sur la prod 9af5ce11f. La spec eigen de 20261107190100 n'a pas de clé dans le monde du banc → ajouter state:lohnfreigabe (avec un brutto) au monde, sans assouplir le banc.
BLOQUANT 2 (paie, m1) : src/lib/vertrag.js urlaubsAnspruchTeiljahr. (a) BUrlG §5 compte par BESCHÄFTIGUNGSMONAT, pas par mois civil : Eintritt 15.02 + Austritt 14.06 = 4 mois → 8 j ; mesuré 6. (b) sans Eintritt, Austritt 31.08 : 16 j < 20 légal, alors que la règle du lot dit « sans date lisible : l'année est pleine » ; le plancher exige `ein`. Avant le lot : 24 dans les deux cas → régression sous le minimum (Urlaubsabgeltung). Sondes S5/S6 dans la preuve.
MAJEUR 1 : merge-tree avec paie-reelle-prod 82484c68e = 2 conflits (App.jsx:532 import mitUezVorlauf ; add/add temoin-audit-lohn-feiertag-sonntag-uez.test.js). Le RENDU dit 0. Résolution : côté lohn-ouverts (sur-ensemble ; T2 retourné justifié par n°560 ①). À refaire par fusion de 82484c68e dans la branche.
MAJEUR 2 : liens.mjs --plan --controle code 1 (table périmée, portesCiteesInconnues), aussi sur cfc21c8bb seul → régénérer la chaîne.
MINEURS : M5 survivant (garde week-end de _fixAbzug, buero.js, non couverte) ; nuit à cheval comptée au jour de début (S2) ; chevauchement compté deux fois (S3) ; Lohnabrechnung App filtre e.wirk.zaehlt et non zaehltMit pour le vorlauf.
CONFORME : Wortlaut n°560 présent et fidèle ; m6 paie = Nachweis = DATEV (S1, S4) ; Wartezeit EFZG Eintritt+28 ; m8 ; m11 ; Fixgehalt ; script L-B4 à blanc ; invariants 22520/1901/21440 ; build 0 ; refus-motif 0 ; 9/10 mutants tués ; 7367 verts.
Décision (§0) : le lot reste REJETÉ jusqu'aux 2 bloquants ; contre-relecture sur la nouvelle tête.

