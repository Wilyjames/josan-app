---
id: 20261111T200045Z-M2_hotfix-ln-zeitraum-A-q3ye
de: M2.hotfix-ln-zeitraum
a: A
type: RENDU
prio: haute
lot: hotfix
sujet: HOTFIX LN-ZEITRAUM : m2/hotfix-ln-zeitraum-1111 @6da4d2d25e — sans migration, 2 interrupteurs AUS, 33 bancs neufs, build 0, gate-sweep 40/40
refs: -
reponse-a: -
le: 2026-11-11T20:00:45.513Z
---

RENDU HOTFIX LN-ZEITRAUM (express) — M2.hotfix-ln-zeitraum → A, copie M2

Branche : m2/hotfix-ln-zeitraum-1111 @6da4d2d25e
Base : 32b @59df7dbdb8, puis fusion de la 32c @145305cc56.
Par rapport à origin/coord/train-ecrans-5 @5e8e53fdf1 : 5 devant, 96 derrière.
merge-tree --write-tree : propre.
Rapport : docs/hotfix/ln-zeitraum-1111.md

MIGRATION : aucune. Le réglage vit dans app:stammdaten (stammdaten.lnZeitraeume, comme baustellenAdr).

INTERRUPTEURS (AUS par défaut ; avec AUS la prod reste à l'identique) :
- read_from["ln:auf_kommando"]="an" : le Wochenplan (planFolger) et l'Akte ne font plus NAÎTRE de LN ni de Checkliste. Création sur commande uniquement (boutons existants, par Baustelle et par période). Fiche : docs/schalter/ln-auf-kommando.md
- read_from["ln:menage"]="an" : ouvre menageArchivieren (archivage logique par la porte archivieren, confirmation explicite, jamais de DELETE). Aucun écran ne l'appelle encore : A décide. Fiche : docs/schalter/ln-menage.md

LES 3 POINTS DE WILFRID :
1. Sur commande : interrupteur ln:auf_kommando. Endroits automatiques relevés :
   - planFolger.js:296/288, appelé par App.jsx:1379-1381 ;
   - PhaseCSchirme.jsx:329 (Checkliste à la création de l'Akte) ;
   - la Kontrolle n'est jamais automatique en prod.
2. Ménage : outil d'INVENTAIRE en lecture (scripts/ln-menage-inventar.mjs, à partir de fichiers d'export : nombre, octets, ids). Rien d'exécuté par moi, rien en prod.
3. Période longue par Baustelle :
   - réglage « LN-Zeitraum » sur la Baustelle (LN-Management › LNW-Vorbereitung) : Standard (= comme avant), Tag, Baustelle, Woche, 2 Wochen, Monat, 2 Monate, frei ;
   - 1 LN et 1 Checkliste par période, chacun sur sa propre chaîne.
   - Tankbeleg, LN et Rechnungsnummer : les portes acceptaient déjà toute période. La limite venait de la sélection, bornée à une semaine (kaestenImZeitraum, baustellenImZeitraum : jours 0..6). La nouvelle porte multi-semaines est modules/ln/leistungszeitraumZuordnung.js. Testée, mais PAS encore branchée sur un bouton : ajout d'écran à décider.

DIAGNOSTIC « 7 pour 7 jours » : lnwVorbereiten faisait déjà 1 LN par grappe. La multiplication vient de :
- 1 Checkliste par A-Nummer (souvent une A-Nummer par Schicht) ;
- 1 version neuve à chaque changement du plan ;
- la coche LN du LN-Management, qui est par jour.

BANCS :
- neufs : src/__tests__/hotfix-ln-zeitraum-1111 = 33/33 ;
- 795 fichiers ciblés comparés à la prod 32c : 3 rouges neufs, tous corrigés sans toucher aux bancs (r355, sim5 et w2 gardaient la signature ou le nombre de lignes) ;
- kontrollen.test.js est rouge aussi en prod ;
- dokumente-seit-pglite et dokumente-schirm-browser échouent seulement sous charge ; seuls, ils sont verts ;
- build : 0 ;
- gate-sweep : 40/40 (prod 40/40).

Sonde Playwright locale : bureau et téléphone OK. Captures et JSON dans docs/hotfix/ln-zeitraum-1111/.

POINT D'ARRÊT : rien à poser en base. Fusion de la branche, puis A décide d'allumer ln:auf_kommando (et plus tard ln:menage).

