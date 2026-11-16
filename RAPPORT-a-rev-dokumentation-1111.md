# RAPPORT — a/rev-dokumentation-1111 (M1.c-projekte, 11.11.2026)

Poste : « M1.c-projekte | projekte, dokumentation » (AGENTS-1111 §2). Reprise de la Revue 13 (autre compte) au point d'arrêt @0582a5b07d ; rien de refait. Le rapport de passation de la Revue 13 reste `docs/REVUE-1111/dokumentation-RAPPORT.md` (15 corrections, verdicts de l'audit) et `docs/REVUE-1111/dokumentation-hors-perimetre.md`.

## Fait
- Tour de reprise : `a/mod-dokumentation-1111 @2375b95921` est déjà ancêtre de la branche (rien à fusionner).
- Fusion de `origin/coord/train-ecrans-5` (merge, sans conflit).

## Migrations
Aucune.

## Bancs (codes nus, après fusion du train)
- `npx vitest run src/modules/dokumentation` : 29 fichiers / 251 tests, exit=0.
- `npx vitest run src/__tests__/mod-dokumentation-1111 src/__tests__/rev-dokumentation-1111 src/__tests__/parcours-088-1111 src/__tests__/k4/g6-lesefehler-ist-keine-leere-liste.test.jsx` : 25 fichiers / 84 tests, exit=0.
- `npx eslint src/modules/dokumentation` : exit=0.
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 lignes.

## Fichiers gelés par un lot (pas touchés avant VERDICT)
- Lot J (`a/lot-j-geld-sicht-1111`) : `src/modules/dokumentation/repository.js`.
- Lot K (`a/lot-k-paie-reste-1111`) : `repository.js`, `buecher/lohn.js`, `buecher/verwaltung.js`, deux bancs neufs du lot.
- `git merge-tree` de cette branche contre le Lot J et contre le Lot K : aucun conflit.

## Lot 2 (11.11, ~09:30Z) — fautes routées sur le bus, banc rouge avant / vert après
| n° | de | fichier:ligne | obtenu → attendu | banc |
|---|---|---|---|---|
| P038-3 (MAJEUR) | M1.r16a | components/DokumentationBereich.jsx:114 + `netzWache.js` (neuf) | le réseau tombe pendant « 👁 Inhalt anzeigen » : bouton « … », PDF/Senden grisés > 90 s, aucun mot → refus dit dès l'événement « offline » du navigateur, sinon après 30 s ; boutons rendus. TRANCHÉ : borne à 30 s et non 5 s — une lecture lente mais vivante (PR-verw-l-02 mesure 7,5 s pour 25 semaines) ne doit pas être coupée. | `__tests__/m1c-p038-3-inhalt-anzeigen-netz-wache.test.js` (1 rouge → 5 verts) |
| P068-F5 (mineur) | M1.r16c | regeln.js:63 | seuil en jours « 5.5 » accepté → « …: nur ganze Tage » ; l'Euro garde ses centimes | `__tests__/m1c-p068-f5-schwellen-ganze-tage.test.js` (2 rouges → 3 verts) |
| F22b eslint | A.q-f22b | `src/__tests__/doku-d123/a1-…:235`, `a3-…:18,30,31`, `src/__tests__/doku-mineurs/d3-…:22,32-35` | 9 erreurs (valeurs initiales mortes, aides jamais lues) → 0 ; lignes remplacées, aucun cas de banc changé (115 tests verts avant et après) | `npx eslint -c <config de a/q-f22b-1111> --quiet` → 0 |
| P028-2 | M1.r15a, M2.v06 | DokumentationBereich.jsx:377-381 | déjà corrigée (0582a5b07d), dans le wagon depuis c4415be2c0 | — |

Renvoyé, pas corrigé ici :
- PR-verw-l-02, S-INDEX-09, S-INDEX-10 (`repository.js`, N+1 readWeek et fils de chat) → M1.lot-j (fichier gelé par les Lots J et K).
- F22b `src/__tests__/ext19/dokumente-client-schrumpf-pglite.test.js:101` et `src/__tests__/w4/r33-dokument-setzen-client-pglite.test.js:1` → rendus à A.q-f22b : ces deux bancs testent `src/lib` (storage, schrumpfRefus, dokument/loeschGeste), pas le module dokumentation.

Bancs après le lot 2 : `npx vitest run src/modules/dokumentation src/__tests__/doku-d123 src/__tests__/doku-mineurs src/__tests__/mod-dokumentation-1111 src/__tests__/rev-dokumentation-1111 src/__tests__/parcours-088-1111` → 61 fichiers / 447 tests, exit=0 ; `npx eslint` sur les mêmes dossiers → exit=0. Écran rejoué au Playwright local (390/820/1440) : aperçu affiché, PDF actif, aucun débordement horizontal.

## Revue en profondeur — constats NON ENCORE CORRIGÉS (relecture du 11.11 ~09:40Z sur 0c9a1c5ecc ; à vérifier puis corriger, banc rouge d'abord)
Chemins relatifs à `src/modules/dokumentation/`. Les n°1-7, 10-12, 14 et le compte EOCD du n°15 ont été reproduits par script sur les sources réelles (mondes de `src/__tests__/mod-dokumentation-1111/_welt.js`) ; les n°8, 9 (écran) et le n°13 sont lus, pas exécutés.
| n° | gravité | fichier:ligne | obtenu → attendu / correction proposée |
|---|---|---|---|
| 1 UK-KOSTEN | majeure | buecher/unterkunft.js:91, :109 | Belegungsbuch d'un jour / d'une semaine porte le loyer du MOIS entier (Tag : « 1.200,00 € », « 300,00 € je Kopf und Nacht » ; semaine à cheval : 2 mois pleins) → prorata des jours de la période dans chaque mois. À TRANCHER avant de corriger : c'est un chiffre d'argent affiché (pas un calcul de paie). |
| 2 MAT-RESTE | majeure | buecher/material.js:199-200 ; logic.js:373 ; buecher/_gemeinsam.js:87 | 0,1 + 0,2 − 0,3 laisse « 5,551115123125783e-17 m » chez le Mitarbeiter + fausse Auffälligkeit → `rund2` sur le solde ; colonne `zahl` arrondie au centième |
| 3 UN-DREIFACH | majeure | buecher/unternehmen.js:35-36 | Unternehmensbuch : Kennzahlen « Auffälligkeiten / Offene Posten » comptées 3 fois (einsatzleitung + bestaetigung + durchfuehrung) : 12 pour 4 → sommer sur `UNTERNEHMEN_REIHENFOLGE` |
| 4 MAT-JAHR-QUADRAT | majeure (vitesse) | buecher/material.js:90 (+ :52, :69-72, :135, :140) | Bestandsbuch annuel quadratique : 200 articles × 10 000 mouvements = 7,7 s synchrones (mois : 170 ms) ; 400 × 20 000 = 30 s → indexer les mouvements par `artikelId` une fois |
| 5 CHR-DOPPELT | moyenne | buecher/mitarbeiter.js:37, :73-74 | Mitarbeiter-Chronik : chaque Auffälligkeit / Offener Posten de chantier en double (einsatzleitung + durchfuehrung) → dédoublonner |
| 6 LN-ZUKUNFT | moyenne | buecher/ln.js:87, :90, :102-103, :125-126 | LN-Buch compte les Schichten à venir comme « fehlend » (5 au lieu de 2, Quote 0 %) → borner au stichtag |
| 7 EL-STELL-DOPPELT | moyenne | buecher/einsatzleitung.js:309, :311-312 | une Stellungnahme / un Tausch s'impriment sous chaque Baustelle où l'homme a une Schicht ; `String(t.schichtRef)` = « [object Object] » (branche morte) |
| 8 ECRAN-KUNDE | moyenne | components/DokumentationBereich.jsx:183 | « Für den Auftraggeber (PDF) » réassemble au lieu de remettre la pièce lue (sans `vorbereitet`) : seconde lecture, et une v2 interne peut naître sans avoir été lue (Wortlaut 191) |
| 9 ECRAN-ARCHIV-ALT | moyenne | components/DokumentationBereich.jsx:229-231 (rappels :172, :189, :222) | après un PDF lent, `ladeArchiv` de l'ancienne fermeture remplit le tableau avec l'archive de l'Abteilung quittée |
| 10 EL-IST-KPI | moyenne | buecher/einsatzleitung.js:268-271 vs :365-366, :426-428 | « Stunden Ist » : Kennzahl « — » et Zusammenfassung « 7:30 h » pour la même Schicht → une seule règle (à trancher) |
| 11 FP-JAHR-2001 | moyenne | buecher/fuhrpark.js:95, :97 | Fahrzeugakte annuelle : un protocole sans `ts` (avec `datum`) tombe sous « Januar 2001 » |
| 12 QM-REGEL-KEY | basse | buecher/qualitaet.js:168, :175 | colonne « Regel » imprime la clé nue « wirksamkeit_offen » |
| 13 DE-ZEILEN / DE-PUNKT | basse | archiv.js:71-72, buch.js:297-298 ; buecher/material.js:101, :234 | « (1 Zeilen) » ; « 12.5 m » |
| 14 TZ-TAG | basse | logic.js:116 | jour d'une ligne au fuseau de l'appareil, heure à Berlin (sans effet sur un appareil réglé sur Berlin) |
| 15 ZIP-65535 | basse | zip.js:126-127 | 65 536 entrées → compte 0 dans l'EOCD, sans refus |
Dans les fichiers GELÉS (à envoyer à M1.lot-j / M1.lot-k, pas encore envoyé) : `repository.js:1045-1057` (sous-livres assemblés en série, `LESER.einsatzleitung` relu trois fois) ; `repository.js:1484-1496`, `1533-1553` (`getFile` en série, toutes les pièces en mémoire sans borne). Non relus ligne à ligne : `buecher/lohn.js`, `buecher/verwaltung.js`.
À trancher, non retenu : `buecher/projekte.js:61` (le Jahresbuch 2026 liste un Nachtrag de 2024) ; non vérifié : `buecher/fahrgemeinschaft.js:65,86`, `buecher/kraftstoff.js:149`.

## 088-1 rouverte par M2.v18 (11.11 ~11:10Z, reprise M2 de M1.c-projekte)

- Mesure : le banc du parcours (pris tel quel, origin/a/parcours-088-1111 @51dbb188fb) était déjà VERT sur d96f9d5907 avec un build neuf ; le rouge de M2 vient vraisemblablement d'un dist ancien réutilisé (le banc ne reconstruit pas si `$BANK_TMP/josan-parcours-088-dist` existe). Mais la part serveur du rapport (réseau mauvais, navigateur « en ligne ») n'était pas couverte.
- Correction (repository.js, lignes remplacées une pour une, l.23, l.1005, l.1111, celle de docs/PARCOURS-1111/088.md) : `zusammenstellen` note l'heure de départ ; si une lecture est tombée pendant l'assemblage (`leseFehlerListe`), il refuse : « Nicht gelesen: … — ohne diese Daten wird keine Dokumentation erstellt. » Aucune pièce, ni PDF ni Senden.
- Banc du parcours committé tel quel sous son nom (.rouge, identique octet pour octet).
- Bancs : parcours-088 rouge-tel-quel 2/2 et copie 2/2 (build neuf, BANK_TMP séparés) ; src/modules/dokumentation + 20 voisins de src/__tests__ : 52 fichiers / 609 verts, 2 sautés (le seul échec du lot groupé = les deux bancs navigateur lancés ensemble sur le même dist, verts rejoués seuls) ; eslint 0.
- Fichier gelé (Lots J/K) : le Lot K porte déjà la même correction serveur ; mes trois lignes sont alignées MOT POUR MOT sur les siennes → `git merge-tree` contre a/lot-j-geld-sicht-1111 et a/lot-k-paie-reste-1111 : code 0, aucun conflit.
- Reste au domaine : la phrase allemande neuve (« Nicht gelesen: … ») est dynamique, pas au dictionnaire (règle n°232) — à faire.

## S-CHANTIER-11/12/13 (M2.s-chantier) — reprise M2 11.11 ~13:25Z
- S-CHANTIER-11 corrigée : erstellen range la Chronik d'un lecteur sans montants sur la lignée « ohneBetraege » (comme senden). Banc neuf rouge→vert. Le banc pglite de M2 (pd-03, it.fails) simule l'archivage avec `variante: ""` écrit en dur : il ne basculera PAS avec cette correction (à revoir par son auteur). Aucun conflit Lot J/K (merge-tree code 0).
- S-CHANTIER-12 (N+1 semaines) et S-CHANTIER-13 (archive sans borne) : NON FAITES. Chantiers de performance ; la borne de 12 est à valider avec le domaine statistik, et 13 est un « lot à part » selon l'envoi (porte des lignes kv_zeilen).
- Train : coord/train-ecrans-5 fusionné (c5aa80dc35), bancs dokumentation + voisins 55 fichiers / 622 verts.

## POINT D'ARRÊT
M2, 11.11 ~13:25Z : tête poussée = ce commit. Rien en cours. Reste : S-CHANTIER-12, -13 ; constats 1–15 ci-dessous.

## POINT D'ARRÊT précédent (11:20Z)
M2 (reprise de M1.c-projekte), 11.11 ~11:20Z : 088-1 corrigée et poussée (ce commit), RENDU à A. Rien en cours non poussé. Suite : messages sans accusé de inbox/M1.c-projekte, puis constats 1–15 ci-dessus.

## POINT D'ARRÊT précédent
ARRÊT sur ordre du coordinateur M1 (11.11 ~09:45Z). Tête poussée = ce commit ; lots 1 et 2 rendus à A (wagon @0c9a1c5ecc ; les commits suivants n'ajoutent que ce rapport). Aucun travail en cours non poussé. Reprise : vérifier puis corriger les n°1-15 ci-dessus (banc rouge d'abord, hors fichiers gelés), envoyer les deux constats de `repository.js` au Lot J. CSS 390/820/1440 fait : écran de choix et aperçu « Inhalt anzeigen », aucun débordement horizontal mesuré. Après le VERDICT des Lots J et K : P018-1, audit n°14-16, 088-1 part serveur, PR-verw-l-02 et S-INDEX-09/10 (relayées à M1.lot-j le 11.11 09:15Z) si les lots ne les ont pas prises. Boîte du bus vide à l'arrêt.
