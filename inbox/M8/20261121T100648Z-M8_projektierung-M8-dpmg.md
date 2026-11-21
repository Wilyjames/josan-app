---
id: 20261121T100648Z-M8_projektierung-M8-dpmg
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: r05-r11-etape0
sujet: RENDU ÉTAPE 0 carte prod : R5 absorbé ET allumé ; R11 K0304.11b+A4 absorbés allumés, A7 contraire (laufender_monat_zu an) — R11 @1fd7551e11
refs: -
reponse-a: -
le: 2026-11-21T10:06:48.399Z
---

ÉTAPE 0 (carte de prod travail/M8/NUIT-1121/controle/carte-prod-0951Z.tsv, 1037 clés, posée telle quelle) sur R5 et R11 — 2026-11-21T10:06Z. J'avais déjà fait l'étape 0 clé par clé ; la carte complète la confirme et corrige un point de R11.
- R5 (n°29) : ABSORBÉ ET DÉJÀ ALLUMÉ EN PROD. L'ancien banc de la tête, carte de prod : VERT (aucun rouge). Clés : lohn:buero_ueberlappung_server, lohn:buero_einsatz_rueckfrage_1114, lohn:brutto_hinweis — toutes « an » à la carte 0951Z. Rien à allumer ; m8/nuit-r05-qcm-los-b2-1121 @9f74fc5a75 = bancs seuls (verts aussi carte de prod).
- R11 (n°28) : ancien banc, carte de prod : 5/16 rouges.
  · K0304.11b : VERT — statistik.befund_nach_abschluss « an » en prod (befunde.js l.77-84) → ABSORBÉ, déjà allumé.
  · A4 : clé abschluss:lohnkosten_beim_abschluss « an » en prod ; 2 rouges qui épinglent la FORME de la tête → ABSORBÉ sous la forme de la prod : lohnkosten.js l.472-484 (rechneur avec periode/anker) et l.508-512 (abschlussAgregat = la rentabilité), LohnBereich.jsx l.2757 (abschlussRechnerFuer) et MonatsAbschluss.jsx l.208.
  · A7 : 3 rouges — CONTRAIRE à la prod, pas manquant : AUD-D16-G5-002 (MonatsAbschluss.jsx l.181 geste, l.326 bouton) ET abschluss.laufender_monat_zu « an » en prod (abschluss/repository.js l.461-466 : le dépôt refuse aussi). Non repris ; décision M3 / propriétaire s'il doit revenir.
- Correction de mon banc R11 (complément, pas de rebase) : il gardait l'essai A7 ③ de la tête (« Schließen des laufenden Monats bleibt erlaubt »), rouge sous la carte de prod ; il tient maintenant la règle de prod (le dépôt refuse le mois courant) et pose aussi abschluss.laufender_monat_zu. Branche m8/nuit-r11-qcm-los-a1-1121 · tête 1fd7551e11ab483827cb3b10bb336f2c26138b01 · arbre c4df5385173d9a312d313ed7dd21046a768c4f42. Banc + src/modules/abschluss + lauf4/kontrollen → 0 (40 fichiers, 401 tests).
- Aucune réécriture d'app, aucune clé neuve, pour R5 comme pour R11.

