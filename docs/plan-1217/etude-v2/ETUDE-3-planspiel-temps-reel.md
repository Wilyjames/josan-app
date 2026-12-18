# ÉTUDE V2 · 3 — Le Planspiel, jumeau en temps réel de toute l'application

Fenêtre ÉTUDE-V2-3 (plan 1217), branche `reprise/etude-v2-3-1218`, écrite le 18.12.2026.
Ordre de la Chefin : « Tu prends le Planspiel qui est dans l'application en ce moment. Tu étudies comment il faudra modifier
ce Planspiel pour avoir un Planspiel adapté à la nouvelle version V2. Le but, c'est qu'on regarde tout ce qui se passe dans
l'application sur le Planspiel. On doit pouvoir voir ça en temps réel, de façon automatique. Que ça soit un jumeau de tout ce
qui se passe dans l'application : on doit pouvoir voir ça sur le Planspiel. »

Règles suivies : lecture seule ; aucun code, aucune migration, aucune requête aux bases ; aucun fichier de paie ouvert.
Chaque affirmation « le Planspiel fait / ne fait pas » porte une preuve `fichier:ligne` lue ici, ou une ligne de
`docs/plan-1217/etude-v2/PROD-STAND-1218.md` (abrégé **PS:n°**).

Références de code :
- **PROD** = `origin/reprise/pose-1217-j` @ `de7348af1b` (PS:7). Toutes les preuves `src/…` et `docs/planspiel-1215/…`
  sans autre mention sont lues sur cette branche.
- **K** = `origin/reprise/pose-1217-k` (pas en prod, PS:10). Pour le Planspiel : `git diff pose-1217-j pose-1217-k --
  src/modules/planspiel1215 docs/planspiel-1215 scripts/planspiel-1215` est **vide** → K ne change rien au Planspiel.
- **P1** = `origin/reprise/p1-pupitre-1217` @ `a8de550739` (pupitre P1–P4, pas en prod).
- **V2E** = `origin/reprise/v2-ecrans-1217` @ `18162ffef6` (couche « Stadt » V2, pas en prod).

---

## A. LE PLANSPIEL D'AUJOURD'HUI (tel qu'il est en production)

### A.0 En une phrase

Le Planspiel en production est **une maquette figée (la « ville » V23) dans laquelle on a branché, à l'ouverture de
l'onglet, une partie des lectures de l'app**. Il n'est **pas** un jumeau en temps réel : il lit une fois à l'ouverture,
puis relit **une seule chose** (les dossiers en cours) **toutes les 60 secondes** tant que l'onglet est visible.
Tout le reste ne bouge plus jusqu'à la prochaine ouverture de l'onglet ou au prochain « Ja » fait dans la ville.

### A.1 Où le Planspiel est monté (trois portes) et qui le voit

| Porte | Écran | Condition | Preuve |
|---|---|---|---|
| Onglet « Planspiel » à côté de « Mein Zwilling » | Tagesbericht › Mein Zwilling | clé `concept:planspiel_1215` AN **et** profil du bureau | `src/modules/tagesbericht/index.js:19` (`mitPlanspiel(...)`) ; `host/PlanspielTor.jsx:168-175`, `:149-155` |
| « Planspiel · Ausnahmen » (repliable) | Lage › Leitstand | `vuesAn()` | `src/modules/zwillingRegler/leitstand/Leitstand.jsx:343` ; `host/vues/VuesInnen.jsx:42-66` |
| Onglet « planspiel » de la Zwilling-Steuerung | Regler | `vuesAn()` | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:202` ; `host/vues/VuesInnen.jsx:69-91` |

- La clé est **AN** en production : `concept:planspiel_1215 = an` (PS:35). Donc les trois portes sont visibles en prod.
- **Qui voit** : les 15 profils du bureau (`host/schalter.js:10`, `PLANSPIEL_PROFILE`). **Le Mitarbeiter ne voit pas le
  Planspiel** (« Le Mitarbeiter : pas à l'étape 1 », `host/schalter.js:9`) ; un compte sans profil du bureau voit
  l'écran d'hier (`host/PlanspielTor.jsx:155`).
- **Qui règle** : Geschäftsführung (`chefin`) et Administrator (`master`) seulement (`host/schalter.js:12`), et seulement
  avec le droit serveur du geste (tableau complet : `docs/planspiel-1215/RECHTE-MATRIX.md:12-21`). La Selbstständigkeit et
  l'autonomie d'une ligne : Geschäftsführung seule (`RECHTE-MATRIX.md:15,21`).
- Le profil vient de la connexion (`verlaufAkteur().drole`), jamais d'un choix (`host/PlanspielTor.jsx:152` ;
  `docs/planspiel-1215/plan/p6-seite.js:10-11,36`).

### A.2 Le chemin des données, étage par étage

```
Ouverture de l'onglet
  └─ PlanspielTor.jsx:37-60  PlanspielBuehne
       ├─ import() planspiel.gen.js (la ville, ≈ 4 Mo, une fois par session)          PlanspielTor.jsx:16-17,47
       ├─ gen.planspielStarten(HALTER, app)  → window.PL_APP = app                    planspiel.gen.js (app-bauen.mjs:125-127)
       └─ appDatenLaden(app, profil)  (à CHAQUE ouverture de l'onglet)                 PlanspielTor.jsx:54-55
            ├─ quellenLesen : 14 lectures en parallèle (une seule fois)                quellen.js:46-54
            ├─ alleLesen : 6 lecteurs purs → app.lesen                                 leser.js:28-49
            ├─ werteAus → app.werte (Soll, Fristen, Selbstständigkeit)                 werte.js:18-37
            ├─ projekteDerWoche → app.projekte (3 vrais projets du Leitstand)          quellenLeser.js:95-103
            ├─ ficheLeser → app.fiche (O7)                                             leser.js:52-61
            ├─ relecture des DOSSIERS toutes les 60 s (seul « temps réel »)            appDaten.jsx:53-64
            └─ einstellenBauen / einstellenMontieren (gestes existants, O5)            appDaten.jsx:65-98
  └─ neuMalen() : la ville repeint ce que les lecteurs ont lu                          host/neuMalen.js:1-12
       ├─ PL.motor.liveSetzen(app.werte)                                               plan/p2-motor.js:170
       ├─ PL.karte.neuZeichnen() (gares, voie, étiquettes)                             plan/p3-karte.js:432
       ├─ PL.appLeben() → petits trains = dossiers en route                            plan/p1b-app.js:221-229
       └─ PL.appFakten() → jusqu'à 8 « faits » animés (diff entre deux lectures)       plan/p1b-app.js:235-245 ; neuMalen.js:9
```

### A.3 Les 14 lectures (source réelle, fréquence, droits)

Toutes passent par des fonctions **existantes** de l'app ; chacune peut échouer seule et vaut alors « nicht gelesen »
(`quellen.js:30`, `:46-54`).

| Lecture (`quellen.js` / `quellenLeser.js`) | Fonction / RPC | Fréquence | Qui (droit) | Preuve |
|---|---|---|---|---|
| `soll` | `sollLesen` → `zwilling_soll_lesen` | 1× à l'ouverture ; après un « Ja » | bureau | `quellen.js:5,33` |
| `regler` | `reglerPorten().lesen` → `zwilling_regler_lesen` (Fristen, Vertretung) | idem | bureau | `quellen.js:6,34` |
| `selbst` | `selbstPorten().lesen` → `zwilling_selbststaendigkeit_lesen` | idem | bureau | `quellen.js:7,35` |
| `autonomie` | `zwilling_autonomie_lesen` | idem | **Leitung seulement** | `quellen.js:8-9,36` |
| `meinZwilling` | `zwilling_mein_zwilling_profil_lesen` (repli `tagesbericht_mein_zwilling_lesen`) | idem | chacun pour soi | `quellen.js:10,37` |
| `dossiers` | `ablaufGesten.liste()` (app_state `state:ketten` + `state:koordination`) | 1× + **toutes les 60 s** | bureau | `quellen.js:11,38` ; `appDaten.jsx:53-64` |
| `modelle` | `ablaufRepository.lesen()` → `tagesbericht_ablaeufe_lesen` | 1× | **Leitung seulement** | `quellen.js:12,39` |
| `leitstand` | `leitstandLesen(heute)` (semaines, Soll, historie, fristen, messung) | 1× | bureau | `quellenLeser.js:6,67` |
| `eskalation` | `ketteRepository.lesen()` → `netz_eskalation_lesen` | 1× | bureau | `quellenLeser.js:10,68` |
| `draehte` | `verbindungenRepository.lesen()` → `tagesbericht_draehte_lesen` | 1× | bureau | `quellenLeser.js:11,69` |
| `netzVerlauf` | `steuerungRepository.verlauf(28)` → `netz_zwilling_verlauf` | 1× | bureau | `quellenLeser.js:12,70` |
| `verteilung` | `verteilungLesen()` + `verteilungStand()` → `zwilling_katalog_stand` | 1× | bureau | `quellenLeser.js:13,71` |
| `ereignisStarts` | `ereignisStartsLesen` → `n3_ereignis_starts_lesen` | 1× | GF / Admin / Einsatzleitung | `quellenLeser.js:14,72` |
| `katalog` / `verteilungLesung` | `zwilling_katalog_lesen` / `netz_profil_verteilung_lesen` | 1× | bureau / Leitung | `quellenLeser.js:73-74` |
| + `autopilotStufen` | `autopilot_stufen_lesen` | 1× | Leitung, clé `planspiel:autopilot_netz_1217` AN (PS:165) | `appDaten.jsx:38` |
| + `karte` | `readFromKarte()` (clés read_from) | 1× (lecture locale) | — | `quellen.js:52` |

Conséquence : **un événement de l'app n'arrive dans la ville que si l'utilisatrice ferme puis rouvre l'onglet**, sauf
le passage d'un dossier à l'étape suivante (60 s au mieux). Aucun abonnement « temps réel » (Supabase Realtime, canal,
WebSocket) n'existe dans le Planspiel : la garde H4 ④ interdit même `channel`, `WebSocket`, `EventSource` dans les
lecteurs (`__tests__/planspiel-1215-garde/_regeln.js`, règle `regelLeserDirekt`), et la garde H4 ③ limite tout `.rpc(`
du dossier `planspiel1215/**` aux fonctions serveur qui existaient au relevé `6346443653` (`_regeln.js`, `regelServer`).

### A.4 Les six lecteurs purs (ce que la ville sait dire)

| Lecteur | Ce qu'il dit | Entrées réelles | Preuve |
|---|---|---|---|
| O1 `lesen/ablaeufe.js` | les 53 Abläufe, leurs pas par profil, « Du bist dran » | V2 JSON (statique), dossiers, modèles, Mein Zwilling | en-tête `lesen/ablaeufe.js:1-33` |
| O2 `lesen/signale.js` | les 46 signaux, qui les reçoit, les événements du journal et ce qu'ils démarrent | carte, `zwilling_katalog_stand`, `n3_ereignis_starts_lesen`, tables du code | en-tête `lesen/signale.js:1-38` |
| O3 `lesen/regelkreis.js` | Soll, Ist par gare, goulot, Selbstständigkeit, Fristen, Eskalation, Drähte, règles | Leitstand, Soll, Selbst, Fristen, Eskalation, Drähte | en-tête `lesen/regelkreis.js:1-37` |
| O4 `lesen/wasWaere.js` | l'effet d'un réglage (Probe des gestes), Vertretung proposée, leviers | Regler, Leitstand, Selbst, Netz-Verlauf | en-tête `lesen/wasWaere.js:1-41` |
| O8 `lesen/laeuft.js` | « Was läuft? » : dossiers en route, état `läuft / wartet / überfällig`, « Mein Platz » | `ablaufRepository.liste()` | `lesen/laeuft.js:1-43`, `:132-141` |
| O9 `lesen/geschichten.js` | les histoires « Zusehen » (déclencheur → pas) | V2 JSON, Drähte, carte, Selbst, Regler | en-tête `lesen/geschichten.js:1-44` |
| O7 `lesen/fiche.js` | la fiche de chaque élément | **relevé figé** `fiche.gen.json` + catalogue lu + tables du code | en-tête `lesen/fiche.js:1-45` ; `docs/planspiel-1215/rapports/O7.md:14` |

Tous sont purs (ni React, ni Supabase, ni horloge) et rendent « nicht gemessen » au lieu de 0
(`lesen/regelkreis.js:6-8`, `lesen/laeuft.js:3`).

### A.5 La ville elle-même : d'où vient chaque élément

`host/planspiel.gen.js` (17 066 lignes) est **généré** par `scripts/planspiel-1215/app-bauen.mjs` depuis
`docs/planspiel-1215/**` (`planspiel.gen.js:1-4`). Il embarque, **figés au moment de la génération**
(`scripts/planspiel-1215/app-bauen.mjs:109-114,125-127`) :

| Fichier embarqué | Contenu | Nature | Preuve |
|---|---|---|---|
| `daten.json` | « **Übungswelt (erfunden)** », KW 51/2026, 14.12.–20.12., « 3 Baustellen (erfunden) », la chaîne des 7 gares avec des heures inventées, 53 Abläufe, 17 Funktionen, 46 signaux, 72 modules, 10 Ketten | **inventé** (monde d'exercice) + listes extraites du code au 14.12. | `daten.json` clé `welt` ; `adapter.js:3` (« monde factice fixe ») |
| `stadt.json` | rôles, objectifs, « last » de chaque profil | généré (`stadt-daten.mjs`), figé | `stadt.json` `_quelle` |
| `element-motor.json` + `stadt/motor-*.json` | 117 + 1 371 éléments → fichier/fonction de l'app | figé | `element-motor.json` (`_stand`) |
| `zahlen-register.json` | 84 chiffres « d'or » du registre 1215 | figé (13.12.) | `zahlen-register.json` `zeilen[0].periode` |
| `katalog-1213.json` | 1 535 lignes du catalogue | **copie du 13.12.** (la prod lit `zwilling_katalog_lesen`) | `adapter.js:18-19` ; `plan/p1-daten.js:309` |
| `stadt/schluessel.gen.json` | état des clés lu en prod le 15.12. 16:37 UTC | figé (remplacé dans l'app par la carte lue) | `schluessel.gen.json` `stand` ; `plan/p1-daten.js:303` |
| `stadt/namen.gen.json`, `signale-app.json`, `mitarbeiter-app.json` | noms des signaux, destinataires, qui reçoit quoi du Mitarbeiter | relevé du code au 15.12. (68cdb3a561) | `_quelle` de chaque fichier |
| `stadt/schicht-*.js` | ≈ 1 320 éléments du « relevé » (phrases, liens, « Warum? ») | **texte figé** (couches de l'ancienne ville 3D) | `stadt/schicht-kern.js:1-9`, `schicht-netz.js:1-11` |
| `stadt/schicht-stell.js` | 1 270 réglages (`ZS_STELL`) | généré (`stell-bauen.mjs`), figé | `stadt/schicht-stell.js:1` |
| `stadt/motor-echt.gen.js` | **une copie** des fonctions pures de l'app (chaîne, Soll, Netz, Selbst) | figé au **2026-12-15T14:34:17Z** | `stadt/motor-echt.gen.js:1` |

**Les scripts qui ont produit ces fichiers ne sont pas dans la production** : `zahlen.mjs`, `stadt-daten.mjs`,
`stell-bauen.mjs`, `verbindung.mjs`, `motor-bauen.mjs`, `motor-eingang.mjs` n'existent que sur
`origin/reprise/planspiel-maquette-1215` (commit `60ca81ade5`) ; en prod, `scripts/planspiel-1215/` ne contient que
`app-bauen.mjs`, `app-pruefen.mjs`, `fiche-auszug.cjs`, `korrektur-messen.mjs`, `tel-premium-stil.mjs`. On ne peut donc pas
« rafraîchir » ces données depuis la prod : elles vieillissent à chaque changement de l'app.

Pour cacher ce qui est inventé, l'app pose **des filtres** sur la maquette :
- « dans l'app, la ville ne montre QUE ce que les lecteurs de l'app ont lu » ; sinon « nicht gelesen » (`plan/p1b-app.js:2-6`) ;
- toute quantité d'un texte de la maquette → « nicht gelesen » (`plan/p1b-app.js:73-75,89`) ;
- les phrases qui portent une valeur interdite (75 motifs `audit/verboten-1215.json`) sont retirées (`p1b-app.js:85-88`) ;
- une valeur de réglage non lue = « nicht gelesen », jamais la valeur de la maquette (`plan/p2-motor.js:52`).

### A.6 Élément par élément : vrai, filtré, ou encore maquette (état PROD)

Base : l'inventaire `docs/planspiel-1215/korrektur-1216/INHALT.md` (16.12.), **revérifié ligne par ligne sur PROD** : les
corrections du 16.12. (HOTFIX / FIDÉLITÉ) ont réglé une partie des « encore maquette » de cet inventaire.

| Élément de la ville | Source aujourd'hui | Réel ? | Seul à jour ? | Preuve PROD |
|---|---|---|---|---|
| Nom des 7 gares | copie de `GLIEDER` (`daten.json`) | juste (copie) | non (figé) | `INHALT.md:30` ; `plan/p1-daten.js:314` |
| Étiquette « Ist X Std. » + « + N offen » d'une gare | O3 `rk.ist.glied.N` (chaîne du Leitstand) | **oui** | à l'ouverture | `plan/p1b-app.js:99-107` |
| « Ziel N % » d'une gare | `app.werte` (Soll réglé par la Leitung) | oui (seulement le Soll **réglé**, pas le dérivé) | à l'ouverture | `p1b-app.js:104` ; `INHALT.md:35` |
| Couleur des gares, anneau « hier hakt es » | `PL.appKette()` ← O3 (`rk.engpass`, `rk.ist.glied.N`) | **oui** (corrigé le 16.12.) | à l'ouverture | `p1b-app.js:208-214` ; `plan/p3-karte.js:312-313` |
| Lumière qui tourne sur l'anneau du Zwilling | masquée dans l'app | — | — | `plan/p3-karte.js:576` |
| 8 ponts (Bedingungen) | **gris « nicht gemessen »** dans l'app | non lu | — | `plan/p3-karte.js:24-26,102,333,376` |
| Petits trains (dossiers en route) | `PL.appLeben()` ← O8 (`ablaufGesten.liste()`), 24 au plus, jamais Lohn | **oui** | **60 s** | `p1b-app.js:221-229` ; `plan/p6-seite.js:39` ; `appDaten.jsx:53-64` |
| Animation d'un « fait » (dossier qui avance / démarre / finit) + heure | diff entre deux lectures des dossiers, 8 au plus, 9 s affichés | **oui** | 60 s | `p1b-app.js:233-245` ; `plan/p3-karte.js:588-596` ; `host/neuMalen.js:9` |
| 3 chantiers → « Projekt der Woche 1–3 » | `app.projekte` (3 vrais projets du Leitstand) | **oui** | à l'ouverture | `quellenLeser.js:90-103` ; `plan/p1-daten.js:316` ; `p1b-app.js:146-153` |
| « Was läuft? », « Zusehen », « Mein Platz », « Deine offenen Schritte » | O8, O1, Mein Zwilling | **oui** | ouverture ; dossiers 60 s | `p1b-app.js:161-185` |
| « Überblick » : signaux à moi, Kreislauf, Fristen, Eskalation, Drähte | O2, O3 | **oui** | à l'ouverture | `p1b-app.js:186-197` |
| « Was wäre, wenn? » | O4 (Vertretung, leviers, Lohn/Machbarkeit gris) | oui, **mais sans les essais** (`versuche` jamais passé) et identique pour tous les bâtiments | à l'ouverture | `p1b-app.js:139-144` ; `leser.js:38-40` ; `INHALT.md:108` |
| Fiche d'un élément | **relevé figé** `fiche.gen.json` + catalogue lu + tables du code ; chiffres → NG | en partie | non | `p1b-app.js:114-158` ; `lesen/hilfe/ficheSaeubern.js:1-10` |
| Fiche d'une ligne du catalogue (maison du catalogue, « Alles finden ») | **copie `katalog-1213.json`** (pas le catalogue lu) | **non** (copie du 13.12.) | non | `plan/p4-blatt.js:255-258` |
| Libellés des arcs au clic d'un bâtiment (« liefert · 2 offen », « gibt weiter · N », « N Meldungen ») | **maquette** : `daten.json` (offen), `mitarbeiter-app.json`, Abläufe figés ; texte **non filtré** par `ohneZahl` | **non** | non | `plan/p6-seite.js:57-70` ; `plan/p3-karte.js:524-534` (aucun `ohneZahl`) |
| Histoires « Rundgang » / « Der Regelkreis » (carte de départ) | maquette (`M.ketteJetzt()` sur la Übungswelt, horloge fixée au 14.12.), quantités filtrées | **non** | non | `plan/p5-spiel.js:312,318` ; `plan/p2-motor.js:103-107,161-166` ; `INHALT.md:87-89` |
| Onglet « Einstellen » d'un bâtiment | composant O5 → gestes existants (Probe, Ja, Verlauf) | **oui** | après « Ja » : tout est relu | `appDaten.jsx:65,88-98` ; `host/einstellen/steuerung.js:200-215` |
| 5e question « Einstellen » : liste + « Von dir eingestellt » | relevé `ZS_STELL` + **historique local** `localStorage app:planspiel-1215:motor` | **non** (mémoire de l'appareil) | non | `plan/p2-motor.js:12-14,91-96` ; `app-bauen.mjs:133` ; `INHALT.md:78,176` |
| Nom du profil « QM » | table de la maquette (≠ `DROLE_LABEL`) | non | non | `adapter.js:30` ; `INHALT.md:79` |
| Organes (Sinne, Vorausschau, Hände…), Kommunikation, Mitarbeiter | textes fixes de la maquette | descriptions | non | `plan/p1-daten.js:121-148` |
| Maisons (1 maison = 1 élément ou 1 ligne du catalogue), hauteur des profils | relevé + copie du catalogue | non (copie) | non | `plan/p3-karte.js:1-9` ; `INHALT.md:129` |

### A.7 Ce qui est fait mais pas encore en production

1. **K** (`pose-1217-k`) : rien pour le Planspiel (diff vide, voir en tête).
2. **P1 — Steuerpult** (`reprise/p1-pupitre-1217`, état `docs/plan-1217/etat/P.md`, « LOT 4 en test ») : un panneau
   « Steuerpult des Zwillings » **sous** la ville, 4 clés neuves AUS (`host/schalter.js` P1 : `planspiel:pupitre_1217`,
   `_regeln_1217`, `_motor_1217`, `_stopp_1217`).
   - VOIR : par Ablauf des 10 domaines de la Vernetzung, le niveau réglé, sa source, le plafond, les ordres du Zwilling
     (`lesen/pupitre.js:1-14` P1). Lectures : `zwilling_ablauf_stufen_lesen`, `autopilot_stufen_lesen`,
     `zwilling_auftraege_lesen`, `netz_zwilling_verlauf` (`host/pupitre/pupitreDaten.js:5-9,29-35` P1).
   - **Fréquence : une seule lecture au montage du panneau** (`host/pupitre/Pupitre.jsx:121-124` P1) ; pas de relecture.
   - RÉGLER (Geschäftsführung seule) : autonomie par Ablauf / Bereich / « Alles auf Maximum », moteur du Netz, Ketten,
     « Stopp je Bereich », par les portes existantes (`zwillingRegler/vernetzung/pultPorten.js:1-11` P1).
   - Purge des Abläufe v1 dans la ville, clé pupitre AN (`host/PlanspielTor.jsx` P1 : `altLaden`, `app.ohneAlt`).
3. **V2E — couche « Stadt » V2** (`reprise/v2-ecrans-1217`) : une carte « Verdikte auf den Baustellen » posée au-dessus de
   la ville (clé `concept:v2_ecran_stadt_1217`, AUS) (`src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx:1-7` V2E).
   **Données inventées** : « Planspiel · Baustellen A · B · C (erfunden) » (`V2StadtSchicht.jsx:39` V2E) ; source
   `referenzVerdikte()` → `dossier172()`, « tout est INVENTÉ » (`src/modules/v2/ansicht/tranche172.js:6-9,111-114` V2E).
   Pas de lecture réelle, pas de temps réel.

### A.8 Bilan de A (ce que la Chefin doit retenir)

1. Le Planspiel montre des **données réelles** pour : la chaîne des heures (Ist, goulot, couleur des gares), les Soll
   réglés, les signaux et leurs destinataires, le Regelkreis, les dossiers en route, « Du bist dran », 3 projets de la
   semaine, les réglages (Probe / Ja).
2. Il est **figé** pour : la forme de la ville, les 1 320 éléments et leurs phrases, le catalogue des fiches de ligne, les
   arcs au clic, les histoires de départ, la liste des réglages, une copie du moteur de l'app (15.12.).
3. **Temps réel aujourd'hui** : uniquement les dossiers en route, toutes les 60 s, onglet visible. Le reste : à l'ouverture.
4. **Ce qui manque complètement** : tous les domaines de l'app hors Zwilling (Wochenplan, Einsatz, Tagesbericht, LN,
   Fuhrpark, Kraftstoff, Unterkunft, Material, Dokumente, Abwesenheiten, Chat/Glocke, comptes…) ; voir partie B.
5. Le Mitarbeiter ne voit pas le Planspiel.

---

## B. INVENTAIRE DE « TOUT CE QUI SE PASSE DANS L'APPLICATION »

### B.0 Les tuyaux qui existent déjà (ce qu'un jumeau peut écouter)

Avant les modules, les **six canaux** par lesquels un événement de l'app devient visible ailleurs. Tout est lu en PROD.

| Canal | Ce qu'il porte | Temps réel ? | Droits | Preuve |
|---|---|---|---|---|
| **① `app_state_signal`** (canal Realtime `app_state_rt`) | pour chaque clé `app_state` écrite : `key`, `version`, `updated_at` — **sans la valeur** ; posé par un déclencheur | **oui**, ouvert dans chaque session, « +0,3 s » mesuré | RLS `app_state_lesbar(key)` : qui ne peut pas lire la clé n'apprend pas qu'elle a bougé | `supabase/migrations/20261021234500_cpu_2110_app_state_signal.sql:74-95` ; `src/supabase.js:511-540` (commentaire n°342 l. 486-495 : « +7,7 s au lieu de +0,3 s ») |
| **② `role_permissions`** (canal `rechte_rt`) | changement des droits | oui | — | `src/lib/rechte.js:205-220` |
| **③ Le Verlauf** (`event_log`, portes `verlauf_anhaengen` / `verlauf_seite`) | **la trace universelle** : `{ ts, domaene, aktion, akteur, rolle, vorher, nachher, grund, ref }` pour chaque opération ; 40 domaines écrivent | **non** (table hors publication) ; lecture paginée par curseur (`verlauf_seite`) | par domaine selon le menu (`verlauf_domaene_recht`) ; montants de paie masqués (`verlauf_ohne_betraege`) | `src/lib/verlauf.js:1-25,427` ; `src/lib/verlaufTabelle.js:1-25` ; `supabase/migrations/20261029180400_r35_verlauf_je_domaene.sql:16-24` ; `…/20261101563800_r3638_verlauf_maske_tief.sql:1-25` |
| **④ `zwilling_fakten`** (« Ein Zustand », le journal du Zwilling) | les faits du Zwilling : `quelle` (kompass, netz, assistent, ereignis), `objekt_art`, `titel`, `frist`, `schwere` (rot/orange/info), `inhaber`, `geschuetzt` | non (hors publication) | par `inhaber` (profils) | `supabase/migrations/20261213050000_zwilling_ein_zustand.sql:20-34` ; écrit par `src/modules/zwillingZustand/zustand.js:156` (`zwilling_fakten_melden`) |
| **⑤ Glocke / notifications** | les cloches de chaque profil / personne | non pour le Planspiel (la table a quitté la publication) | par destinataire | registre `src/data/quellenRegister.js` (domaine `notifications`, topic `user:<id>`) ; `supabase/migrations/20261105030400_audit_e4_g6_022_realtime_publikation.sql:1-31` |
| **⑥ Broadcast privé « zwilling »** (ajouté pendant la partie C, en vérifiant la référence S04 du concept) | un message **vide** `{}` « geaendert » après chaque instruction qui écrit `zwilling_fakten`, `zwilling_katalog`, `zwilling_regler_soll`, `zwilling_soll`, `zwilling_frist`, `zwilling_profil_traeger`, `zwilling_vertretung` (déclencheur `trg_99_zwilling_echtzeit`, par instruction) | **oui** ; côté client, relecture regroupée (au plus toutes les 2 s sous `zwilling:echo_still_1216`) | lecture du topic : tout compte connecté ; le signal ne porte aucune donnée, la relecture passe par les RPC filtrées par profil | `supabase/migrations/20261213730500_zwilling_echtzeit.sql:8-17,34-64` ; `src/modules/zwillingZustand/echtzeit.js:1-28` ; écouté par `zwillingZustand/laden.js:86` et `zwillingRegler/laden.js:75` ; clés `zwilling:ein_zustand_1213` = an, `zwilling:echo_still_1216` = an (PS:215-216) |

Deux faits mesurés qui pèsent sur l'architecture (partie D) :
- « 43 % der DB-Zeit = realtime list_changes » quand 61 tables étaient publiées
  (`supabase/migrations/20261103120300_perf_realtime_publikation.sql:5-8`) ; depuis, la publication ne garde que
  `app_state_signal`, `role_permissions` et 11 tables (`…:51-57`), puis ces 11 tables sont retirées le 05.11. sur décision
  du propriétaire (`20261105030400_audit_e4_g6_022_realtime_publikation.sql:1-31`). **Ajouter une table à la publication
  a donc un coût mesuré et demande une décision.**
- Le registre des sources (`src/data/quellenRegister.js`, état du 26.10.) dit, pour chaque domaine, où vit la donnée et
  quel canal prévient : presque tous les domaines vivent dans des clés `app_state` (`state:material`, `state:unterkunft`,
  `state:fahrgemeinschaft`, `state:fuelreq`, `state:ln`, `state:sonstige_antraege`, `state:anschlaege`, `state:notation`,
  `state:personalakte`, `state:buero`, `state:kaskade_journal`, `plan:week:<tag>`…) et préviennent par **`app_state_rt`** ;
  `notifications`, `chat`, `ln` (en mode tables) ont leurs tables. → **le canal ① existe déjà et couvre la plupart des
  domaines** : c'est le « réveil » gratuit d'un jumeau temps réel.

Le Planspiel n'écoute **aucun** de ces six canaux : ses lectures sont la liste fermée `LESER` + `LESER_PLUS`
(`host/quellen.js:32-41`, `host/quellenLeser.js:66-75`) et la seule relecture est celle des dossiers (`appDaten.jsx:53-64`).
Il ne s'abonne pas à `storage.subscribe` (aucune occurrence de `subscribe` dans `src/modules/planspiel1215/host/*.js*`).

### B.1 Comment un domaine arrive (ou non) dans le Planspiel aujourd'hui

Trois voies seulement :
1. **La chaîne des heures (7 gares)**, lue par `leitstandLesen` : semaines du plan, `state:ln`, `state:ist`, LV, Soll,
   historique, Fristen (`src/modules/zwillingRegler/leitstand/laden.js:166-184`) → Ist par gare (O3). Elle **résume** les
   domaines Projekte (gare 1), Plan/Einsatz (2), Bestätigung (3), Durchführung (4), LN (5), Freigabe (6, jamais chiffrée),
   Bilanz (7) (`src/modules/zwillingRegler/stundenKette.js:32-40`). Une seule lecture, à l'ouverture.
2. **Les dossiers en route** (`state:ketten` + `state:koordination`, `ablaufGesten.liste()`), relus toutes les 60 s.
3. **Le Zwilling lui-même** (Soll, Fristen, Selbstständigkeit, autonomie, catalogue, signaux, Netz-Verlauf, Eskalation,
   Drähte, niveaux de l'Autopilot), à l'ouverture.

Les 8 conditions (ponts) — Person in Regel (Verwaltung), Einweisung (QM), Fahrzeug (Fuhrpark), Fahrt (Fahrgemeinschaft),
Unterkunft, Material, Kraftstoff, System (`stundenKette.js:43-51`) — sont **grises « nicht gemessen »** dans l'app
(`docs/planspiel-1215/plan/p3-karte.js:24-26,102,333,376`).

### B.2 Le tableau, domaine par domaine

Légende Planspiel : **oui** = l'événement se voit dans la ville ; **en partie** = seulement un résumé (heures d'une gare,
compte) ou seulement à l'ouverture ; **non** = rien. « Écrit » = une ligne relevée où le module enregistre (journal
`logEreignis` ou porte serveur), lue dans PROD. Paie : jamais ouverte ; « paie : à vérifier par la fenêtre B ».

| Domaine (modules) | Ce qui se passe (événements) | Écrit (preuve PROD) | Canal existant | Planspiel aujourd'hui (preuve) |
|---|---|---|---|---|
| **Plan / Wochenplan** (`einsatzsteuerung`, `projektierung`, `wochenplan`, `maDesign2/plan`) | semaine planée, Kasten angelegt, Schicht zugewiesen, Distanz, Nachweis-Sperre | `einsatzsteuerung/repository.js:116` (Verlauf, 9 appels) ; `projektierung/components/PlanungAusSipla.jsx:71` (`plan`, `kasten_angelegt`) | ① `plan:week:<tag>` (registre `planung`) | **en partie** : heures de la gare 2 « Geplant » (`laden.js:172` semaines ; `stundenKette.js:34`), à l'ouverture |
| **Einsatz / Bestätigung** (`bestaetigung`) | le Mitarbeiter confirme sa Schicht, Planungsfall | `bestaetigung/namenUmhaengen.js:15` (Verlauf `bestaetigung`) ; table `planungs_faelle` (relevé `.from().insert`) | ① | **en partie** : gare 3 « Bestätigt » (heures), à l'ouverture ; aucun événement individuel |
| **Durchführung** (`durchfuehrung`, `ma`) | présence contrôlée sur le chantier | `durchfuehrung/components/PraesenzKontrolle.jsx:292` (`kontrolleRepository.setzen`), `:362` (Verlauf) | ① | **en partie** : gare 4 (heures) |
| **Tagesbericht** (`tagesbericht`, `bautagebuch`) | rapport du jour, Bautagebuch, rappels matin / après-midi (cron) | `bautagebuch/components/BautagebuchEintrag.jsx:92` ; 147 portes serveur dans `tagesbericht/` (relevé) ; cron `tagesbericht-auto-erinnerung-morgen/-nachmittag` | ① et tables | **non** pour le rapport lui-même ; **oui** pour la partie « Netz / Abläufe » de ce module (voie 2 et 3) |
| **LN** (`ln`, `maDesign2`) | LN angefordert, eingereicht, unterschrieben, abgelehnt, Korrektur, mail | `ln/korrekturGrund.js:66` (Verlauf, 49 appels) ; `ln/maDigital.js:29` ; Edge `ln-mail` ; cron `ln-mail`, `n3-ln-kw-fehlt-alle` | ① `state:ln` / table `leistungsnachweise` | **en partie** : gare 5 « Nachgewiesen » (heures, `laden.js:173`) ; « LN abgelehnt » seulement comme type d'événement dans O2 |
| **Freigabe / Zeitbefund / Abschluss** (`zeitbefund`, `abschluss`) | Zeitbefund, mois clos | `zeitbefund/namenUmhaengen.js:45,58` | ① | **non par décision** : gare 6 « Lohn · nur sichtbar » (`p1b-app.js:106`) ; paie : à vérifier par la fenêtre B |
| **Projekte** (`projekte`, `projektierung`) | projet angelegt, Nachtrag, Mehrleistung, LV-Verbrauch, LN-Mail réglée | `projekte/components/ProjekteBereich.jsx:261` (`anlegen`) ; `projekte/nachtragTerrainRepository.js:59` (Verlauf `mehrleistung_gemeldet`) ; cron `n3-lv-verbrauch` | ① + tables `ln_mail_*` | **en partie** : 3 projets de la semaine + gares 1 et 7 (`quellenLeser.js:95-103`) |
| **Statistik / Bilanz** (`statistik`, `kennzahlenSchirm`) | Entscheidung vorgeschlagen, Befunde | `statistik/entscheidungen.js:105-106` | ① | **en partie** : gare 7 (heures) |
| **Fuhrpark** (`fuhrpark`) | Fahrzeug, Zuordnung, Schaden, TÜV, Führerschein, ADAC | `fuhrpark/schadenMelden.js:83` (porte serveur) ; `fuhrpark/abzugTuer.js:36` (Verlauf) ; cron `fuhrpark-fristen`, `-tuev-60`, `-fs-60`, `-glocken`, `-adac` | ① `state:fuhrpark` / table `fahrzeuge` | **non** : pont « Fahrzeug » gris (`p3-karte.js:24-26`) |
| **Kraftstoff** (`kraftstoff`) | Anfrage, Tankbeleg, Zuordnung, Lexoffice | `kraftstoff/maNachtraeglich.js:131` (Verlauf, 50 appels) ; Edge `lexoffice-tankbeleg` ; cron `kraftstoff-lexoffice` | ① `state:fuelreq` | **non** : pont gris |
| **Unterkunft** (`unterkunft`) | Zuordnung, Aufenthalt, Zahlung, Fristen | `unterkunft/components/UnterkunftZuordnungen.jsx:68` (`anlegen`) ; `unterkunft/aufenthaltEntfernen.js:39` (Verlauf, 47 appels) ; cron `unterkunft-fristen-glocken` | ① `state:unterkunft`, `state:unterkunft_zuordnungen` | **non** : pont gris |
| **Material / Lager** (`material`) | Ausgabe, Rückgabe, Miete, Bestand, QR de chantier | `material/baustellenQr.js:54-55` ; cron `material-bestand`, `material-miete-ende`, `psa-ausgabe-erinnern` | ① `state:material` | **non** : pont gris |
| **Fahrgemeinschaft** (`fahrgemeinschaft`) | Fahrt angelegt, Regeln | `fahrgemeinschaft/repository.js:146` (Verlauf, 32 appels) ; `components/FgStatistik.jsx:70` | ① `state:fahrgemeinschaft(en)` | **non** : pont gris |
| **Büro / Verwaltung / Stammdaten** (`verwaltung`, `stammdaten`, `dokumentation`, `dateien`, `datencenter`) | dossier MA, Austritt, documents, archivage, Stammdaten | `verwaltung/austrittDokumente.js:55,59` ; `stammdaten/PlanungNachVertrag.jsx:118` ; `dokumentation/repository.js:69` ; `dateien/repository.js:163` | ① `state:verwaltung`, `app:stammdaten` | **non** : pont « Person in Regel » gris |
| **Dokumente / Qualifikationen** (`verwaltung`, `pflichten`, QM) | Nachweis läuft ab, Einweisung fehlt, Pflicht vor Einsatz | cron `dokumente-ablauf`, `ma-fristen-glocken`, `n3-bg-frist` (relevé `cron.schedule`) | ① | **non** : ponts « Person in Regel » / « Einweisung » gris ; les règles existent comme **types** de signaux (O2) |
| **Abwesenheiten (sans paie)** (`abwesenheit`, `antraege`) | Krankmeldung, Urlaub, AU nachgereicht, sonstiger Antrag | `abwesenheit/components/MaAuNachreichen.jsx:37` (Verlauf) ; `abwesenheit/repository.js:84` ; `antraege/repository.js:111,230` ; cron `au-fehlt-server` | ① `state:sonstige_antraege` | **non** pour les événements ; « Krankmeldung → Ausfall » seulement comme **type** d'événement (O2, `lesen/signale.js:1-17`) ; la Vertretung proposée d'un profil (O4) |
| **Koordination / Todo / Entscheidungen** (`koordination`, `todo`) | Entscheidung, GF-Leitlinien, Erinnerung | `koordination/components/Entscheidungsfeld.jsx:606` ; `koordination/components/GfKontrolle.jsx:27` ; `todo/repository.js:59,166` | ① `state:koordination` | **en partie** : `state:koordination` entre dans la liste des dossiers (`quellen.js:11`) ; les décisions elles-mêmes : non |
| **Ketten / Abläufe / Netz** (`ketten`, `tagesbericht` netz, `signale1216`) | dossier démarré, pas suivant, fin, Eskalation, Drähte, Netz-Steuerung | `state:ketten` (relevé `quellen.js:11`) ; portes `netz_steuerung_*` (`gesten/index.js`, tableau) ; cron `netz-perf-weiter`, `zwilling-kette-woche-mahnen` | ① `state:ketten` | **oui** : petits trains + faits animés, **60 s** (`p1b-app.js:221-245`) ; Eskalation, Drähte, Netz-Verlauf à l'ouverture |
| **Vernetzung V1** (`src/lib/vernetzung`, `zwillingRegler/vernetzung`) | niveaux d'autonomie par Ablauf, ordres du Zwilling (`zwilling_auftraege`), tick | migration `20261217120400_vernetzung_auftraege.sql` (cron `vernetzung-tick`) ; lecteur unique `src/lib/vernetzung/stufe.js:1-9` | non | **non en PROD** ; P1 (pupitre) les lit une fois au montage (A.7) |
| **Autopilot** (`autopilotPlanung`, `autopilotRessourcen`, `maHeute`, cron `komm-autopilot-1214`, `smart-dauerauftraege`, `waechter-uhr`) | ce que le Zwilling fait seul aujourd'hui | `autopilotPlanung/AutopilotPlanKarte.jsx:17` (`autopilot_planung_heute`) ; `maHeute/autopilotTerrain.js:49` ; `autopilotRessourcen/RessourcenAutopilot.jsx:19` (Verlauf) | non | **en partie** : les **niveaux** seulement (A3, `appDaten.jsx:38`, Leitung) ; les **actions** du jour : non |
| **Josan-Assistent / Smart** (`assistent`, `smart`) | question à Josan, Dauerauftrag, dossier Smart, Bilanz | `assistent/lernenRepository.js:28` ; `smart/speicher.js:41` ; `smart/bilanzRepository.js:58` (Verlauf) ; Edge `assistent-ki` | non | **non** (l'organe « Stimme » est un texte fixe, `plan/p1-daten.js:128`) |
| **Zwilling (Regler, Leitstand, Zustand)** (`zwillingRegler`, `zwillingZustand`, `zwillingMa`, `zwillingRechner`) | Soll, Frist, Vertretung, Selbstständigkeit, autonomie, faits du Zwilling | `zwillingRegler/etape7/stand.js:29,44` ; `zwillingZustand/zustand.js:156` (`zwilling_fakten_melden`) | ④ (non publié) | **oui** pour les réglages (à l'ouverture, relus après « Ja ») ; **non** pour `zwilling_fakten` (seuls les comptes de démarrage `n3_ereignis_starts_lesen` sont lus, `lesen/signale.js:280-288`, et **jamais affichés** : aucun usage de `.live` dans `plan/*.js` ni `fiche.js`) |
| **Chat** (`chat`, `dispoteam`, `maTeamB1`, `mitteilungen`, `anschlaege`) | message envoyé, conversation, Anschlag, présence de l'équipe | `chat/repository.js:431` (Verlauf `nachricht_gesendet`) ; `dispoteam/nachrichtenRepository.js:44` ; `anschlaege/repository.js:133,154` | tables `nachrichten` (Broadcast `chat:<konvId>`), presence `dispoteam/hooks.js:111` | **non** (organe « Kommunikation » = texte fixe, `plan/p1-daten.js:137`) |
| **Glocke / Push** (`notifications`, Edge `notify`, `push-dispatch`) | cloche à un profil / une personne, push | `notifications/repository.js:405` ; cron `notify-auto-taeglich`, `push-uhr`, `signale-v2-digest` | table `notifications` (topic `user:<id>`) | **non** |
| **Comptes / accès** (`rechte`, `konto`, `stammdaten`, Edge `admin-accounts`) | invitation, compte, droit changé | `rechte/RechteJeKonto.jsx:60` ; Edge `admin-accounts` ; canal ② | ② | **non** |
| **Notation / Erfahrung** (`notation`, `erfahrung`) | règle de notation, Erfahrung | `notation/repository.js:165,236` | ① `state:notation` | **non** |
| **Arbeitsunfall** (`arbeitsunfall`) | accident déclaré | `arbeitsunfall/repository.js:55` (Verlauf) | — | **non** (exemple « Arbeitsunfall » seulement dans les dossiers inventés de la maquette, retirés dans l'app) |
| **Papierkorb / Rückgängig / Audit** (`papierkorb`, `rueckgaengig`, `audit`) | restaurer, annuler, Nachfassen | `papierkorb/repository.js:24,43` ; `audit/nachfassenRepository.js:58,119` ; cron `papierkorb-frist` | ① | **non** |
| **V2 (moteur)** (`v2`) | verdicts Personal / Bett / Geld / Plan / Verw (calcul pur) | aucune écriture (relevé : 0 porte, 0 `sSet`) | — | **non** en PROD ; couche V2E inventée (A.7) |
| **Mitarbeiter-App** (`ma*`, `maHeute`, `maTabbar*`, `maTeamB*`, `ma-*`, `zeitMeldung`, `bestaetigung` côté MA) | ce que le Mitarbeiter fait (confirmer, signaler, demander) | `ma-einreichen/MaC2Antrag.jsx` (Antrag), `maHeute/autopilotTerrain.js:49` | ① | **non** ; et le Mitarbeiter **ne voit pas** le Planspiel (`host/schalter.js:9`) |
| **Technique / écran** (`diagnose`, `demo`, `tutorial*`, `pwa`, `navigation`, `schale`, `suche`, `telPremium`, `geraet`, `gemeinsam`, `cockpitMetier`, `phasec`, `postfachDomaenen`, `ma-design`, `ma-suche`, `maB3`, `maDesign2`, `kennzahlenSchirm`, `verlauf`) | erreurs client, démo, aide, navigation | `diagnose/errorLog.js:221` (Verlauf `system`) | — | hors périmètre métier (pas un événement du Betrieb) ; `verlauf` = l'écran du journal |
| **Paie** (`lohn`) | — | **non lu** | — | jamais (`gestenBruecke.js:55` LOHN_RE ; `p1b-app.js:106`) ; paie : à vérifier par la fenêtre B |

### B.3 Contrôle de couverture : les 83 dossiers de `src/modules/**` (PROD)

Chaque dossier est rangé dans une ligne de B.2 (relevé par `ls src/modules` sur PROD, 83 dossiers) :

| Dossier | Ligne B.2 | Dossier | Ligne B.2 | Dossier | Ligne B.2 |
|---|---|---|---|---|---|
| abschluss | Freigabe | gemeinsam | Technique | maTeamB2 | Mitarbeiter-App |
| abwesenheit | Abwesenheiten | geraet | Technique | material | Material |
| anforderungen | Ketten / Abläufe (Team-Anforderung, cron `team-anforderung-auto-erinnern`) | kennzahlenSchirm | Statistik | mitteilungen | Chat |
| anschlaege | Chat | ketten | Ketten | navigation | Technique |
| antraege | Abwesenheiten | konto | Comptes | notation | Notation |
| arbeitsunfall | Arbeitsunfall | koordination | Koordination | notifications | Glocke |
| assistent | Josan | kraftstoff | Kraftstoff | papierkorb | Papierkorb |
| audit | Papierkorb / Audit | ln | LN | pflichten | Dokumente |
| autopilotPlanung | Autopilot | lohn | Paie (non lu) | phasec | Technique |
| autopilotRessourcen | Autopilot | ma | Durchführung / MA | planspiel1215 | (le Planspiel lui-même, partie A) |
| bautagebuch | Tagesbericht | ma-design | Technique | postfachDomaenen | Technique |
| bestaetigung | Bestätigung | ma-einreichen | Mitarbeiter-App | projekte | Projekte |
| chat | Chat | ma-profil | Mitarbeiter-App | projektierung | Plan |
| cockpitMetier | Technique | ma-suche | Technique | pwa | Technique |
| dateien | Büro | maB3 | Technique | rechte | Comptes |
| datencenter | Büro | maDesign2 | Plan / LN (MA) | rueckgaengig | Papierkorb |
| demo | Technique | maHeute | Autopilot / MA | schale | Technique |
| diagnose | Technique | maTabbar | Mitarbeiter-App | signale1216 | Ketten / Netz (signaux) |
| dispoteam | Chat | maTabbarB2 | Mitarbeiter-App | smart | Josan |
| dokumentation | Büro | maTeamB1 | Chat / MA | stammdaten | Büro / Comptes |
| durchfuehrung | Durchführung | einsatzsteuerung | Plan | statistik | Statistik |
| erfahrung | Notation | fahrgemeinschaft | Fahrgemeinschaft | suche | Technique |
| fuhrpark | Fuhrpark | telPremium | Technique | tagesbericht | Tagesbericht + Ketten/Netz |
| todo | Koordination | tutorial | Technique | tutorial-integriert | Technique |
| unterkunft | Unterkunft | v2 | V2 | verlauf | Technique (écran du journal) |
| verwaltung | Büro | wochenplan | Plan | zeitMeldung | Mitarbeiter-App |
| zeitbefund | Freigabe | zwillingMa | Zwilling | zwillingRechner | Zwilling |
| zwillingRegler | Zwilling | zwillingZustand | Zwilling | | |

83 / 83 rangés. Le relevé brut (fichiers hors bancs, sans les fichiers de paie : portes serveur, clés écrites, domaines du
Verlauf, écritures directes) a été fait par un script de lecture dans le brouillon de la fenêtre ; il n'est pas publié.

### B.4 Bilan de B

- Sur les **~25 domaines métier**, le Planspiel en montre **4 en entier** (réglages du Zwilling, signaux et leurs
  destinataires, Regelkreis, dossiers en route), **8 en résumé** (heures d'une gare, 3 projets, niveaux d'autopilot,
  koordination dans les dossiers), et **aucun** des autres : Fuhrpark, Kraftstoff, Unterkunft, Material, Fahrgemeinschaft,
  Verwaltung, Dokumente, Abwesenheiten, Chat, Glocke, Josan, comptes, faits du Zwilling, actions de l'autopilot, Vernetzung.
- **Le temps réel n'existe que pour les dossiers (60 s)**. Les autres domaines ne bougent qu'à la réouverture de l'onglet.
- **L'app a déjà les tuyaux** : ① `app_state_rt` (réveil par clé, < 1 s, RLS), ③ le Verlauf (tout événement daté, avec
  qui et quoi, droits par domaine et paie masquée), ④ `zwilling_fakten` (l'état du Zwilling par objet et par gravité), ⑥ le Broadcast « zwilling » (réveil
  instantané à chaque écriture du Zwilling, déjà allumé). Aucun n'est branché sur le Planspiel.

---

## C. CE QUE DIT LE CONCEPT V2 (lu en entier, 1 800 lignes)

Fichier : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (révision 2.1 du 15.12.2026, l. 1692), lu de la ligne 1 à
la ligne 1801 sur PROD. Abrégé ci-dessous **CV:n°** (numéro de ligne).

### C.0 Constat d'abord : le concept ne parle jamais du « Planspiel »

- Les mots « Planspiel », « ville », « Stadt », « temps réel » n'apparaissent **pas** comme sujets dans le concept
  (3 occurrences de « stadt », toutes dans le nom de fichier de test `_musterstadt-welt.js` : CV:233, 1580, 1717).
- Le concept décrit donc **ce que le jumeau doit savoir et montrer**, pas la ville. Le Planspiel V2 doit être **une vue**
  (un écran) de ce jumeau : il hérite de toutes les règles ci-dessous. Il n'a le droit de rien inventer qu'elles interdisent.
- Le concept prévoit deux mots proches de la demande de la Chefin : la **« Carte et dépendances »** du *Digitaler
  Zwilling* (CV:781) et le **« signal de rafraîchissement entre postes »** (CV:189). C'est là que le Planspiel V2 se range.

### C.1 Voir tout, en vue d'ensemble (ce que la ville doit montrer)

| CV | Citation (exacte) | Ce que cela impose au Planspiel V2 |
|---|---|---|
| 189 | « Voir \| File des faits, écrans d'état et signal de rafraîchissement entre postes [S03] [S04] \| Conserver l'origine, la date d'effet et les sources inconnues à l'échelle de chaque engagement. » | Le jumeau V1 a déjà une file de faits (`zwilling_fakten`, B.0 ④) et un signal entre postes (S04 = `zwillingZustand/echtzeit.js`). La V2 demande en plus : **origine + date d'effet + « source inconnue » sur chaque élément**. Aucune maison de la ville sans sa date et sa source. |
| 294 | « Les modules restent responsables de leurs propres données. Le jumeau compose une représentation datée de leurs relations. Une base de données spécialisée en graphes n'est pas nécessaire pour commencer. » | La ville **lit** les modules, n'écrit rien chez eux, et peut se construire sans nouvelle base. |
| 298-313 | Tableau 5.1 : Entreprise, Projet/lot/LV, Chantier, Engagement, Vacation et poste, Personne, Fonction de bureau, Véhicule et trajet, Hébergement, Matériel, Document ou obligation, Exécution et LN, Pièce économique, Événement/scénario/décision. | **La liste des quartiers** de la ville V2 : 14 sortes d'objets. Aujourd'hui la ville a 7 gares + 8 ponts + des usines maquette (A.5) : il manque les objets eux-mêmes (chantiers, vacations, véhicules, lits…). |
| 305 | « Personne \| … \| Contraint l'affectation. Le motif d'absence reste dans le module autorisé. » | Une personne peut apparaître « non disponible », **jamais avec le motif**. |
| 334 | « Un clic sur le véhicule affiche tous les trajets qui en dépendent. Un clic sur la vacation donne la liste des conditions vérifiées, ouvertes et inconnues. L'utilisateur peut remonter jusqu'à la source de chaque conclusion. Le point de départ du parcours demeure sélectionné au retour. » | Le **geste de base** de la ville : clic → dépendances + conditions (vérifiée / ouverte / inconnue) → source. Retour au même endroit. |
| 338 | « Chaque relation porte un début, une fin éventuelle, la source qui fait foi, sa version, le moment de sa lecture, son état de vérification et le niveau de visibilité. » | Chaque **rue** (relation) porte : début, fin, source, version, heure de lecture, état, visibilité. |
| 346 | « Une cause peut toucher cent objets. Un objet peut subir cinq causes. La propagation marque les objets déjà visités pour empêcher les boucles et conserve chaque chemin utile à l'explication. » | La propagation dans la ville doit être sans boucle et garder le chemin (c'est ce que fait déjà `v2/propagation/dossier.js` en PROD, l. 8-9 de son en-tête). |
| 358-364 | « Réel constaté \| … Hypothèse sur copie \| … Décision à appliquer » ; « Toute vue affiche en permanence son état de travail. » | La ville affiche **en permanence** si elle montre le réel, une copie (Probe) ou une décision. |
| 779 | « Entreprise. … Montrer les services à tenir dans les prochaines heures, les points uniques de rupture, les options expirant bientôt et les événements qui ont changé depuis la dernière lecture. » | **« Ce qui a changé depuis ma dernière lecture »** est une exigence écrite : c'est exactement le fil temps réel demandé. |
| 781 | « Carte et dépendances. La carte utilise les lieux de travail, les points de départ et les trajets planifiés disponibles. Elle ne suppose aucun suivi GPS. Pour un lieu manquant, proposer la liste et indiquer les trajets non calculables. Le graphe s'ouvre sur un objet, ses dépendances proches et la prochaine conséquence. … peut basculer en liste accessible. » | Pas de GPS. Lieu manquant = dit. **Toujours une version liste** (accessibilité). |
| 783 | « Le mode « exercice » garde un bandeau permanent *Simulation · keine Änderungen am Einsatzplan*. » | Bandeau obligatoire dès que la ville joue une copie. |
| 756 | « Sur grand écran, la sélection dans la liste met à jour le volet de décision sans faire perdre la liste initiale. » | Même règle pour la ville : sélection ↔ volet, sans perdre la vue. |
| 1275 | « Les vues reçoivent uniquement le détail que leur lecteur est autorisé à voir. Un filtre d'affichage ne libère aucune ressource consommée hors écran. » | Ce que la ville **cache** reste compté dans les calculs. |

### C.2 Le temps : « maintenant », date, fraîcheur, hors ligne

| CV | Citation | Conséquence |
|---|---|---|
| 396 | « Une donnée peut être fraîche, vieillissante, périmée, contradictoire ou inaccessible avec les droits du lecteur. Une mesure ancienne reste un fait historique. Elle ne justifie pas automatiquement une décision actuelle. » | **5 états de fraîcheur** à dessiner sur chaque élément de la ville. |
| 818 | « Chargement. Conserver la dernière valeur datée si le contexte est identique. Lors d'un changement de période, ne jamais réétiqueter la valeur précédente comme valeur de la nouvelle période. » | Pendant la relecture, la ville garde l'ancienne valeur **avec sa date**. |
| 931 | « Maintenant \| Dernier état des engagements, réponses encore attendues et conflits de version \| Lecture datée par source, aucun indicateur global de fraîcheur si une dépendance critique est périmée » | **Pas de pastille « tout est à jour »** si une source critique est vieille. Date **par source**. |
| 937 | « Le curseur temporel agit sur la liste, la carte, les résultats et les hypothèses visibles. Une vue historique ou prospective indique sa date de référence en permanence. Les actes réels retrouvent obligatoirement l'état présent avant toute exécution. » | Curseur de temps commun ville + liste ; date de référence toujours visible. |
| 941 | « … conserver … la date d'effet, la date de déclaration, la date de réception par Josan et la date de dernière vérification. » | 4 dates par fait (le Verlauf a `ts` = réception ; la date d'effet vient du module). |
| 943 | « Pour les vacations de nuit, conserver les instants absolus et le fuseau métier. … La nuit d'un changement d'heure demande un test particulier. » | Tests UTC et Europe/Berlin, dont nuit de changement d'heure (partie E). |
| 947 | « Le dépôt prévoit une file partagée, des publications issues des mesures du navigateur et une actualisation entre postes. … La disparition d'un fait de l'écran ne constitue donc pas à elle seule une preuve de résolution. » | Une maison qui « redevient verte » parce que le fait a disparu = **interdit**. Il faut une preuve de résolution. |
| 949-956 | Tableau 13.3 : « Lue, complète et vide » / « Lue en partie » / « Non lue ou hors ligne \| … Garder la dernière valeur datée et signaler le besoin de relecture » / « Périmée » / « Contradictoire » / « Non autorisée \| … Retourner uniquement le statut permis, sans dévoiler l'existence de détails protégés » | **Les 6 états de source** que la ville doit afficher. Hors ligne = dernière valeur datée + « à relire ». |
| 958 | « Si une alerte dépend uniquement d'un navigateur ouvert, prévoir un calcul serveur ciblé ou annoncer honnêtement la période non surveillée. Éviter un deuxième producteur de fait qui créerait une alerte concurrente. » | **Règle-clé pour le temps réel** : la ville ne doit pas devenir un nouveau producteur d'alertes. Elle **affiche** ; elle ne crée pas de faits. |
| 984-986 | « Le comparateur garde la dernière lecture complète avec son heure et son périmètre … Une réponse tardive de la semaine précédente ne remplace jamais la semaine désormais sélectionnée. L'écran des sources indique le service responsable et la dernière tentative » | Réponse réseau tardive ignorée ; écran « sources » avec dernière tentative. |
| 1246 | « Si une demande plus récente remplace l'ancienne, ignorer le résultat tardif de l'ancienne. Chaque résultat porte un identifiant de calcul et la version de sa base. » | Déjà codé sur K : `rechnungsId` / `ergebnisGilt` (`v2/anschluss/neuberechnen.js:46-49`, K). |
| 1244 | « Ne recalculer que les objets potentiellement modifiés et réutiliser les calculs stables pour une même version des données. » | Recalcul **par morceau**, pas toute la ville (K : `neuRechnenNoetig`, `invalidierung`, `neuberechnen.js:37-43,141-196`). |
| 1248 | « … viser une interaction locale en moins de 300 ms et un premier résultat exploitable en moins de cinq secondes … Ces objectifs n'ont pas été mesurés. » | Cibles de latence pour D (à mesurer, pas promises). |

### C.3 La propagation (chap. 12) : ce qui doit traverser la ville

| CV | Citation | Conséquence |
|---|---|---|
| 882 | « Le concept V1 décrit déjà les principaux raccordements. … La V2 donne à chaque enchaînement un critère de fin et un résultat attendu. » | Chaque « train » de la ville a une **fin** (résultat attendu). |
| 884-902 | Tableau 12.1 : 19 événements sources (demande commerciale, changement de commande, indisponibilité confirmée, vacation déplacée, conducteur indisponible, panne véhicule, matériel absent, hébergement annulé, échéance d'un titre, nouvelle personne, fin de vacation, LN rejeté, quantité LV épuisée, facture absente, fin de chantier, alerte grave du terrain, absence d'un responsable). | **La liste des événements que la ville doit faire circuler.** Elle est reprise en D.6 (un par un, avec sa source réelle). Sur PROD, `v2/propagation/ereignisse.js` donne déjà, pour chaque ligne, son état réel (« server+emitter », « server_ohne_emitter », « befund », « v2 ») — en-tête l. 11-15. |
| 906 | « Le collaborateur voit sa mission, le parc voit le véhicule, la coordination voit le groupe et le projet voit les heures exposées. Le système les relie à une origine commune sans effacer leurs états propres. » | Un incident = **une origine commune**, plusieurs vues selon le profil. |
| 908 | « Le dossier conserve un identifiant d'événement source, un identifiant d'incident, la version de chaque objet atteint … Les heures concernées sont calculées sur leur union. » | Les heures « menacées » affichées dans la ville = union, jamais somme. |
| 910 | « Un rapprochement fondé uniquement sur un texte similaire reste à confirmer. Le réseau des processus et les chaînes métier doivent s'accorder sur un seul propriétaire de l'exécution pour chaque geste. » | Un seul **exécuteur** par geste : la ville ne doit pas devenir un deuxième exécuteur (les gestes H2 passent déjà par les portes existantes, A). |
| 914-918 | Règles 12.3 : « … ce qui a changé, qui doit agir et avant quand » ; « Plusieurs mises à jour informatives peuvent être regroupées » ; « L'accusé de lecture, la prise en charge, l'action exécutée et le résultat vérifié sont quatre états distincts » ; « Les voies d'alerte prioritaires … restent distinctes du classement économique. » | 4 états d'un train (lu / pris / exécuté / vérifié) ; regroupement des petits changements ; voie prioritaire à part. |

### C.4 Automatisme et Autopilot (chap. 14)

| CV | Citation | Conséquence |
|---|---|---|
| 1051 | « Le niveau et l'aperçu décrivent la politique envisagée pour ces entrées. Pour connaître l'activité du jour, il faut interroger les traces des opérations et les dossiers. » | Ce que l'Autopilot **a fait** se lit dans les **traces** (Verlauf, dossiers), pas dans le réglage. La ville doit montrer les deux séparément. |
| 1078 | « Afficher l'origine du niveau effectif pour éviter d'interpréter un même chiffre selon la mauvaise échelle. » | À côté d'un niveau, dire d'où il vient (domaine, Netz, Vernetzung). |
| 1084 | « Vérifier `zwilling:autopilot_1214`. Le réseau dépend de cette clé principale. Les domaines utilisent en plus leur clé `autopilot:<code>_1214` … » | La ville lit les niveaux **par le lecteur commun** (en PROD : `src/lib/vernetzung/stufe.js`, lecteur unique sous `concept:vernetzung_1217` = `an`, PS:49). |
| 1091 | « Paie. Le jumeau n'intervient ni sur les calculs, ni sur les montants, ni sur les décisions individuelles. » | Paie : à vérifier par la fenêtre B ; la ville ne montre au plus qu'un **titre** sans détail. |
| 1097-1101 | Tableau 14.7 : relance ≠ dossier résolu ; échange « accepté · à inscrire » ; covoiturage « analyse non lancée / proposition / équipage confirmé / trajet effectué » ; Lexoffice : jamais d'envoi depuis une simulation. | La ville distingue **action** et **résultat** par des états différents. |
| 1105 | « Surveillance. Par domaine, donner les dernières exécutions, les gestes retenus, les délais, les erreurs, les reprises et les corrections humaines. Contrôler quels traitements continuent lorsque les navigateurs sont fermés. » | Un quartier « Autopilot » : dernières exécutions par domaine, erreurs, reprises. Source : Verlauf + `zwilling_auftraege` (cron `vernetzung-tick`, B). |

### C.5 Architecture, droits et réversibilité (chap. 16)

| CV | Citation | Conséquence |
|---|---|---|
| 1191-1210 | Schéma 16.1 : « Modules métier et événements autorisés → Lecture datée et provenance → Objets et relations temporelles ←── File commune et historique → État constaté / Variantes isolées → … → Relecture et mesure du résultat » | Le Planspiel V2 se branche **après « Lecture datée et provenance »** et sur la **« File commune et historique »** (Verlauf + `zwilling_fakten`). |
| 1216 | « Origine, versions, faits et mise à jour \| `zwillingZustand`, `zwilling_fakten`, assistants et publications \| État daté et explicite des lecteurs nécessaires, incluant la réponse absente » | La brique « mise à jour » à reprendre est `zwillingZustand` (son `echtzeit.js`, S04 : Broadcast « zwilling », canal ⑥ de B.0, **déjà en prod et allumé**), **pas** une nouvelle. Le Planspiel ne l'écoute pas aujourd'hui (aucune occurrence de `zwillingZustand`, `broadcast` ou `subscribe` dans `src/modules/planspiel1215/**` hors fichiers `.gen.`). |
| 1223 | « Résultat opérationnel et économique \| *Verlauf*, *Entscheidungscenter*, *Statistik*, LN » | Le Verlauf est nommé comme la source du « ce qui s'est passé ». |
| 1242 | « Le navigateur peut préparer les hypothèses, afficher les comparaisons et effectuer des calculs locaux limités sur les éléments déjà autorisés. Le contrôle final des disponibilités concurrentes et des droits appartient à la voie métier faisant autorité. » | La ville calcule dans le navigateur **seulement** sur ce que l'utilisateur a le droit de lire ; le serveur reste juge. |
| 1252 | « … restituer « indisponible sur ce créneau » sans révéler le site ou la personne. » | Masquage par profil (PROD : `v2/propagation/sichtbarkeit.js` l. 5-15 de l'en-tête). |
| 1254 | « Les projections d'un scénario, les comparaisons, les fichiers exportés, l'assistant, l'historique et les éventuelles notifications respectent le même périmètre d'accès. … La fin d'une suppléance s'applique également aux liens enregistrés. » | La ville = même périmètre que l'historique. Suppléance expirée → la ville se referme aussi. |
| 1256 | « Éviter qu'un écart entre deux variantes portant sur une seule personne révèle une donnée de paie ou un motif d'absence. » | Pas d'agrégat de moins de 3 éléments en montants (règle déjà codée dans `sichtbarkeit.js`, PROD, en-tête l. 12-13). |
| 1260 | « Ajouter des adaptateurs de lecture et des calculs purs testables sur données fictives. Comparer les résultats actuels et V2 en parallèle, sans nouvelle écriture métier » | Le Planspiel V2 = **adaptateurs de lecture + lecteurs purs** (c'est déjà l'architecture `lesen/*.js` du Planspiel, A.4). |
| 1262 | « Les nouveaux parcours commencent derrière des interrupteurs identifiés, avec désactivation vérifiée et comportement existant conservé hors périmètre. Une désactivation … ne doit ni annuler automatiquement une prestation réelle ni faire disparaître les décisions déjà lancées. » | **Clé AUS = app identique** est une exigence du concept, pas seulement de la maison. |
| 1266-1273 | Tableau 16.7 (raccordements) : Besoins et personnes, Chantier hypothétique, Ressources, Impact, Historique, Action et résultat (« *Netz*, lecteur Autopilot, passage vers le métier et registre de décisions … Consommateurs : Vue personnelle, *Abläufe*, suivi de l'autonomie et statistique ») | Codé sur K comme **lecteur unique `anschlussLesen`** (`v2/anschluss/lesen.js:1-16,55`, K). |
| 1287 | « L'essai de concurrence doit partir de deux copies de même version. » | Test de deux navigateurs ouverts sur la même ville (E). |

### C.6 Recette et lots (chap. 17-18) utiles au Planspiel

| CV | Citation | Conséquence |
|---|---|---|
| 1297 | « Les lots L0 à L7 donnent un ordre de réalisation proposé. … Le tableau ne fixe ni budget ni durée de développement. » | Les lots E de cette étude se rangent sous L0 (mesures fiables), L1 (dépendances), L3 (parcours), L6 (mémoire), L7 (autonomie). |
| 1301 | « L0 · Mesures fiables … Aucune perte déduite d'une absence de mesure. » | La ville ne peint pas en rouge ce qui n'est pas mesuré (gris « nicht gemessen », comme aujourd'hui pour les ponts, B.1). |
| 1336 | « Suspendre l'extension si … un dossier confidentiel apparaît hors droits ou si une simulation modifie le réel. » | Critères d'arrêt de la ville V2. |
| 1384 | « R20 \| Fermer le navigateur et reprendre le dossier sur un autre poste autorisé. \| Même décision partagée, statut réel relu, aucun crédit donné à un simple clic. » | Test : deux postes voient la même ville. |
| 1386 | « R22 \| Un même incident produit un fait, une chaîne et un rappel. \| Un dossier commun, un seul geste par résultat attendu, notifications dédupliquées. » | Test : un incident = un seul train dans la ville. |
| 1387 | « R23 \| Une source expire ou cesse de publier. \| « À vérifier » ou « hors période de validité ». Une résolution exige une preuve métier. » | Test : source qui se tait → ville « à vérifier ». |
| 1397 | « R28 \| Quitter une période pendant son calcul puis ouvrir une autre semaine. \| Aucun résultat tardif de l'ancienne période affiché sous la nouvelle date. » | Test du réveil temps réel pendant un changement de semaine. |
| 1399-1401 | R30 (délégation expirée), R31 (motif d'absence jamais via assistant/export), R32 (pas de paie reconstituable). | Tests de droits de la ville. |
| 1402 | « R33 \| Désactiver le module V2 pendant un exercice … \| Parcours historique préservé. » | Test clé AUS. |
| 1403 | « R34 \| … 390, 768, 1 440 et 1 920 pixels, thèmes clair et sombre, clavier et langues actives. \| … aucun statut porté seulement par la couleur. » | Captures obligatoires aux 4 largeurs, 2 thèmes ; statut jamais seulement par couleur. |
| 1404 | « R35 \| Fermer tous les navigateurs pendant une échéance … \| Les contrôles annoncés comme permanents continuent, ou leur indisponibilité est signalée. Aucun doublon à la reconnexion. » | La ville, à la reconnexion, rattrape **sans doublon** (curseur du Verlauf). |

### C.7 Ce qui existe déjà de la V2 dans le code (et où)

| Morceau | Où | En PROD ? | Utile au Planspiel V2 |
|---|---|---|---|
| Moteurs V2 purs (`kern`, `personal`, `ressourcen`, `propagation`, `szenario`, `ziel`, `resilienz`, `zeit`, `dossier`, `ausfuehrung`, `autonomie`, `gedaechtnis`, `l0`, `recette`) | `src/modules/v2/*` | **oui** (dossiers présents sur PROD) ; leurs clés `concept:v2_*_1216` sont `an` (PS:37-47). **Aucun fichier hors de `src/modules/v2/` ne les importe** (recherche `modules/v2` et `/v2/` dans `src/**` hors `v2/` et tests : 0 résultat) → ils ne s'affichent nulle part. | Ils calculent les verdicts, événements, dossiers et masquages que la ville doit peindre. |
| **Lecteur unique `anschlussLesen`** (16.7) + registre des 15 sources réelles + version par empreinte + recalcul minimal (16.8) | `src/modules/v2/anschluss/{lesen,quellen,fingerabdruck,neuberechnen}.js` | **non** (K seulement ; absent de PROD et de V2E) | **C'est le lecteur que la ville V2 doit utiliser** pour tout ce qui est plan/personnes/véhicules/lits/matériel/bureau/catalogue. Il n'importe ni paie ni supabase (`lesen.js:13-14`). Clé `concept:v2_echte_daten_1217` (`schalter.js:10`), absente de PS → **AUS**. |
| Dépôt de l'état déjà chargé par l'app (`appStand`) + abonnés réveillés en microtâche | `v2/anschluss/appStand.js:14-39` (K), alimenté par `v2/ansicht/planHost.jsx:10` (K) | non | Le **bus local** qui pourrait aussi réveiller la ville sans nouvelle lecture réseau. Limite : il ne reçoit que `weeks, sd, verf, antraege, qualis, week` (l. 14), et seulement quand le Wochenplan est ouvert (planHost). |
| Signaux V2 vers « Meine Signale » (12.3), canal « still » | `v2/anschluss/signale.js`, `signaleTor.js` (K) ; clé `concept:v2_signale_1218` | non | Montre qu'un verdict V2 → événement → dossier → signal par profil est câblé ; la ville pourra peindre les mêmes dossiers. |
| Couche « Stadt » V2 (maquette) | `src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx` (V2E) ; données `tranche172.js` toutes inventées (A.7) | non | À **remplacer** par la ville V2 réelle (D, E). |

### C.8 Bilan de C

1. Le concept ne commande pas une « ville » : il commande **un jumeau daté, sourcé, par profil**, avec une **carte et
   dépendances** (CV:781), un **signal entre postes** (CV:189) et **« ce qui a changé depuis ma dernière lecture »**
   (CV:779). Le Planspiel V2 est la forme visuelle de cela.
2. Règles qui deviennent des contraintes dures pour le temps réel : date et source par élément (CV:189, 338, 931) ;
   6 états de source dont « hors ligne → dernière valeur datée » (CV:953) ; **pas de second producteur de faits**
   (CV:958) ; un fait qui disparaît n'est pas résolu (CV:947) ; résultat tardif ignoré (CV:1246) ; recalcul par morceau
   (CV:1244) ; mêmes droits que l'historique (CV:1254) ; clé de désactivation vérifiée (CV:1262).
3. Le concept désigne les briques à reprendre : `zwillingZustand`/`zwilling_fakten` pour la mise à jour (CV:1216), le
   Verlauf pour le résultat (CV:1223), le lecteur Autopilot commun (CV:1084, 1273). Le lecteur unique V2
   (`anschlussLesen`) est écrit sur K mais pas encore en production.
