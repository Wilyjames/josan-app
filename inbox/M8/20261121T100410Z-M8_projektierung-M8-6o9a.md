---
id: 20261121T100410Z-M8_projektierung-M8-6o9a
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: r11-qcm-los-a1
sujet: RENDU R11 (n°28) : K0304.11b et A4 absorbés (P35, T41 P33), A7 tranché À L'INVERSE en prod (AUD-D16-G5-002) — banc seul @9b68a074fb
refs: -
reponse-a: -
le: 2026-11-21T10:04:10.460Z
---

R11 (n°28 feat/qcm-los-a1@3074351c06, Monatsabschluss) — AUCUNE LIGNE D'APP RÉÉCRITE, AUCUNE CLÉ NEUVE. Écrit le 2026-11-21T10:04Z. À LIRE PAR M3 : A7 contredit une décision d'audit de la prod.
- branche m8/nuit-r11-qcm-los-a1-1121 · tête 9b68a074fb92ac91703be273133313fc821c4f99 · arbre 39c56273894da5f8b8b81dc42aa22254beb50f37 · base 726322de769338555dcbd3f674c8d80b781be1bd (HN5). 1 fichier de banc neuf : src/__tests__/qcm-los-a1/qcm-los-a1.test.js (le banc AJOUTÉ par l'ancienne tête).
- ROUGE sur 726322 (banc de la tête tel quel) : 8/16 — A7 ①②, A4 « legt Monat und Jahr ab » et « reicht den Rechner », K0304.11b ×4.
- Clés de prod allumées (statistik.befund_nach_abschluss, abschluss:lohnkosten_beim_abschluss), même banc : 4/16 rouges restent — c'est la mesure qui sépare :
  · K0304.11b (Befund et Aufgabe en mois clos, chiffres inchangés, Rückweg, Messen gesperrt) : EN PROD, P35 (befunde.js#monatsTor) — VERT clé allumée → absorbé.
  · A4 (coût salarial déposé à la clôture, Monat + Jahr) : EN PROD, T41 P33 (lohnkosten.js#lohnkostenBeimAbschluss, MonatsAbschluss l.208) — mais la prod a ÉVOLUÉ depuis la tête (T41 ST-03, relecture paie) : le rechneur reçoit aussi periode/anker, et la clôture dépose ce que dépose la RENTABILITÉ (abschlussAgregat : res.zeilen + lohnSeaue) au lieu de l'agrégat lohnkostenJeBaustelle de la tête ; LohnBereich passe abschlussRechnerFuer(...). Les 2 assertions de forme de la tête sont PÉRIMÉES : remplacées par la même exigence lue sur la forme de la prod. NON réécrit : ce serait défaire ST-03 (paie).
  · A7 (fermer le mois courant : autorisé AVEC avertissement) : la PROD A TRANCHÉ À L'INVERSE — AUD-D16-G5-002 (logic.js monatLaeuftNoch / abschliessbarAb ; MonatsAbschluss l.181 au geste, l.326 au bouton) : « Monat schließen — erst nach dem Monatsende möglich ». NON repris : réécrire A7 déferait une décision d'audit de la prod. Le banc tient la règle de la prod à la place de A7 (laufenderMonatWarnung absente, geste refusé). DÉCISION À PRENDRE par M3 / le propriétaire si A7 doit revenir (ce serait un lot neuf qui rouvre AUD-D16-G5-002).
  · A2, L2, A4 (agrégat, périodes, Spanne, erreur dite) : verts tels quels.
- CE LOT = BANC SEUL, clés de prod allumées dans le banc, + TÉMOIN clés éteintes (Befund en mois clos refusé ; la clôture ne dépose rien = la prod).
- VERT : npx vitest run le banc + src/modules/abschluss + src/modules/statistik entiers + lauf4/kontrollen.test.js → 0 (171 fichiers, 1425 tests).
- DIFF DE COMPORTEMENT contre l'ancienne tête, clés de prod allumées : K0304.11b identique ; A4 même résultat voulu, autre source (la rentabilité, pas lohnkostenJeBaustelle) ; A7 contraire (bloqué au lieu de « autorisé avec avertissement »). Non repris non plus : les versions de la tête des bancs modifiés (lauf500.familie15, optimierung.forecast, n337, e1-kette) — la prod les a fait évoluer.
- Pas d'écran touché → pas de chaîne LAUF 4 ; aucune écriture de paie, aucune migration, aucun nom ni montant.

