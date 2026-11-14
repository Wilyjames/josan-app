# R5 — découpe de m2/a2-partiels-mineures-1113 @12a982274a (lecture seule, M3.lohnein, 14.11)

Base de la branche : 983d589c16. 22 commits = 19 corrections (12 à 36, dont « 25 et 28 » en un commit) + 1 lint + 1 épingle + 1 régénération.
Conflits : **24 fichiers** contre le 39 @536a7f2678, **les mêmes 24** contre le candidat gel @e80fdb44ef, 24 contre la PROD @86cba9abef. Hors registres générés (WORTLAUT-ABDECKUNG, ANKER-APP-A-POSER : régénérés au gel), **22 fichiers d'app en conflit** (le plan disait 21).
AD-4 : absent. Migration : aucune. Jeton : aucun (ni App.jsx, ni styles.js, ni roles.js, ni backup.js).
Méthode : ne PAS fusionner la branche ; chaque couloir réécrit SES corrections sur la tête du 39 gelé, bancs de la branche repris (dossier `src/__tests__/audit-a2-partiels-mineures-1113/`, un banc par correction, copié par le porteur).

## 1. Par correction → couloir porteur
| n° | ce que ça fait | fichiers d'app (C = en conflit) | banc | interrupteur | couloir porteur |
|---|---|---|---|---|---|
| 12 | « Ja »/Start sans droit se dit (nichtsGegebenText) | ketten/components/ErsatzKetteHost.jsx C, ketten/wortlaut.js C | ketten-ja-ohne-recht | — | C-KOMM |
| 13 | changer de remplaçant efface les oui (jaGeloescht) | lib/ketten/repository.js C | ketten-ja-je-person | — | C-KOMM |
| 14 | « Kette abbrechen » sans oui | ketten/steuerung.js (+ épingle fn-kette-abbrechen-wiederholen:119) | ketten-abbrechen-ohne-ja | — | C-KOMM |
| 15 | Postfach au mois de Berlin | gemeinsam/postfachLogik.js C | postfach-monat-berlin | — | C-PLAN (voir §3-b) |
| 16 | « Suche gestört » | gemeinsam/ModulSuche.jsx C, gemeinsam/modulSuche.js C | modulsuche-stoerung | — | C-PLAN |
| 17 | « noch nicht zurück » complet + « davon N aus früheren KW » | gemeinsam/AusgabeRueckgabe.jsx C, gemeinsam/ordnung.js C (+ épingle k1-ordnung-ausgabe-rueckgabe:118) | ordnung-nicht-zurueck-alle-kw | — | C-PLAN |
| 18 | pastille de chaîne en mots, rouge si interrompue | ketten/components/ErsatzVorbereiten.jsx C, ketten/wortlaut.js C | ketten-pastille-stand | — | C-KOMM |
| 19 | l'hôte de chaîne dit lecture ratée / refus | ketten/components/ErsatzKetteHost.jsx C | ketten-host-kein-schweigen | — | C-KOMM |
| 20 | clôture du mois en cours refusée | abschluss/monatEnde.js (neuf), abschluss/repository.js C | abschluss-nach-monatsende | `abschluss:nach_monatsende` AUS | **LE-a** (avec P34 / ST-04) |
| 21 | constat de Durchführung ouvert bloque la clôture normale | abschluss/konstatSperre.js (neuf), abschluss/logic.js C, lohn/components/LohnBereich.jsx C | abschluss-durchfuehrung-sperre | `abschluss:durchfuehrung_sperre` AUS | **LE-a** |
| 25 + 28 | clôture forcée sans motif refusée ; motif gardé au verlauf ; geschlossenVon = la personne | abschluss/grundPflicht.js (neuf), abschluss/repository.js C, abschluss/components/MonatsAbschluss.jsx C | abschluss-grund-und-person | `abschluss:grund_pflicht` AUS (28 sans interrupteur : affichage du nom) | **LE-a** |
| 26 | durchfuehrungAbschliessen juge le droit avec la matrice | lib/befehle.metier.js C | befehl-durchfuehrung-ueberschreibung | — | C-QM (fichier partagé : voir §3-c) |
| 29 | Frist d'aujourd'hui à heure passée corrigée | anforderungen/components/DispoAnforderungen.jsx C, anforderungen/dispoAnsicht.js C | anforderung-frist-uhrzeit | — | C-PLAN |
| 30 | Anforderung jamais à un sorti | anforderungen/dispoAnsicht.js C | anforderung-empfaenger-austritt | — | C-PLAN |
| 31 | « Lehre festhalten » dit pourquoi | erfahrung/components/ErfahrungAbschnitt.jsx C, erfahrung/festhalten.js (neuf) | erfahrung-festhalten-knopf | — | C-QM (voir §3-a) |
| 32 | Checkliste dit pourquoi elle ne naît pas | phasec/PhaseCSchirme.jsx C | phasec-checkliste-kein-schweigen | — | C-QM |
| 33 | « LN fehlt » vise la bonne Schicht | ln/logic.js C, ma/lnZiel.js C | ln-ziel-zwei-schichten | — | C-LN (ma/lnZiel.js est en zone C-MA : voir §3-d) |
| 35 | texte « Dringend » = la règle | mitteilungen/warteschlange.js C (+ épingle anfragen-premium:83 C) | mitteilungen-dringend-text | — | C-KOMM |
| 36 | toast d'archivage juste | mitteilungen/archivWort.js (neuf), mitteilungen/components/MitteilungenZentrale.jsx C | mitteilungen-archiv-toast | — | C-KOMM |

## 2. Par couloir (ce que chacun reçoit)
- **LE-a (M3.lohnein)** : 20, 21, 25+28 — abschluss/{repository.js, logic.js, components/MonatsAbschluss.jsx, grundPflicht.js, konstatSperre.js, monatEnde.js}, lohn/components/LohnBereich.jsx (1 import + 2 lignes) ; docs/schalter/abschluss-*.md (3) ; 3 bancs ; 3 clés AUS. LohnBereich.jsx passe dans l'ordre LE (P24 → P33 → R5-21 → LE-b) ; 20 se joue avec P34/ST-04 (ST-04 dit « prouver qu'A2-partiels-20 ne le fait pas déjà » : 20 REFUSE sous AUS, ST-04 AVERTIT — les deux restent, même fichier abschluss/logic.js, un seul écrivain = moi).
- **C-KOMM (M3.komm)** : 12, 13, 14, 18, 19, 35, 36 — ketten/** , lib/ketten/repository.js, mitteilungen/** ; 7 bancs ; épingles fn-kette-abbrechen-wiederholen:119 et anfragen-premium:83 (OUI de M1 déjà donnés, une ligne chacune).
- **C-PLAN (M3.plan-a ou plan-b, à désigner par M3)** : 15, 16, 17, 29, 30 — gemeinsam/{postfachLogik.js, ModulSuche.jsx, modulSuche.js, AusgabeRueckgabe.jsx, ordnung.js}, anforderungen/** ; 5 bancs ; épingle k1-ordnung-ausgabe-rueckgabe:118.
- **C-QM (M3.gf38)** : 26, 31, 32 — lib/befehle.metier.js, erfahrung/**, phasec/PhaseCSchirme.jsx ; 3 bancs.
- **C-LN (M3.lnp3)** : 33 — ln/logic.js + ma/lnZiel.js ; 1 banc. PhaseCSchirme.jsx est aussi touché par P74 (C-LN) : C-QM et C-LN passent l'un après l'autre sur ce fichier.

## 3. Points à trancher (M3/M4)
a) **ketten/**, lib/ketten/**, erfahrung/**, anforderungen/**, gemeinsam/** (sauf ModulBereiche.jsx) ne sont dans AUCUNE zone écrite de PLAN-1/3/4. Je suis la ligne R5 de PLAN-5 (ketten→C-KOMM, anforderungen+gemeinsam→C-PLAN) ; erfahrung → C-QM (même famille que Phase C / Lehre). À confirmer.
b) gemeinsam/postfachLogik.js (15, Postfach) : C-PLAN selon PLAN-5, mais le Postfach est de la communication → C-KOMM possible. Un seul porteur.
c) lib/befehle.metier.js (26) est un fichier partagé de PLAN-4 (« une ligne à la fois, en fin de couloir, par le porteur SQL » ; PN-07 y touche aussi). C-QM écrit la ligne 26 en fin de couloir, après PN-07 ou avant, ordre par M4.
d) ma/lnZiel.js (33) est en zone C-MA (src/modules/ma*) : C-LN le demande à C-MA par le bus (copie M3), ou C-MA porte la moitié de 33. Proposé : C-LN porte 33 entier, C-MA prête le fichier.
e) Les 3 clés `abschluss:*` : allumage au 43 avec le plan paie (PLAN-5 §108) ; echtzeitKarte.js non touché (régénéré au gel).

## 4. Décisions M3 (09:36Z)
- a) Accepté : ketten → C-KOMM ; anforderungen + gemeinsam → C-PLAN ; erfahrung → C-QM.
- b) gemeinsam/postfachLogik.js (15, Postfach) → C-KOMM (M3.komm), porteur unique.
- C-PLAN R5 → M3.plan-b : 16, 17, 29, 30 (plan-a est déjà chargé).
- c) lib/befehle.metier.js (26) : C-QM (gf38) écrit sa ligne en fin de couloir ; ordre avec PN-07 : M4 tranche.
- d) ma/lnZiel.js (33) : C-LN (lnp3) porte 33 entier, C-MA (ma-a) prête le fichier par le bus.
- e) 3 clés abschluss:* : AUS, allumage par M4 au 43 ; echtzeitKarte.js jamais touché.
- PhaseCSchirme.jsx : C-QM (31/32) d'abord, C-LN (P74) ensuite, sur le même fichier.

## 4. CORRECTION (M3.lohnein, 09:5xZ) — R5 EST DÉJÀ EN PROD : rien à réécrire
Vérifié en lecture seule pendant la fiche de lot : les 19 corrections ont été RÉÉCRITES sous le marqueur `FAUTE-A2-partiels-<n>` par m2/a2-durch-min4-1113 @4b95fd55cf (train 38, commit 9075320e3e) — c'est pour ça que la recherche de PLAN-5 par les noms de la branche (`grund_pflicht`, `offenFrueher`…) trouvait 0.
Par correction : 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 25, 26, 28, 29, 30, 31, 32, 33, 36 → marqueur + banc présents dans la PROD @86cba9abef et dans le candidat gel @e80fdb44ef (mêmes fichiers que la branche ; 14 dans lib/ketten/ketteKompass.js ; 26 aussi DurchfuehrungBoard.jsx). 35 → le texte « Dringend » de la prod dit déjà la règle (« überfällig, bis morgen fällig, krank gemeldet oder seit 2 Tagen offen », warteschlange.js:306).
Interrupteurs de la prod (à la place de ceux de la branche) : `abschluss.laufender_monat_zu` (20), `abschluss.erzwungen_mit_notiz` (25), `konstatPflicht` passé par LohnBereich (21), `durchfuehrung.befehl_ueberschreibungen` (26), `ketten.ja_an_ersatz` (13)…
→ PROPOSITION : R5 = « déjà en prod » (comme a/l-refus-9b) ; AUCUN couloir ne réécrit ; seul reste l'ALLUMAGE de leurs clés au 43. La branche m2/a2-partiels-mineures-1113 ne se fusionne pas. Les §1–§3 ci-dessus sont caducs.
