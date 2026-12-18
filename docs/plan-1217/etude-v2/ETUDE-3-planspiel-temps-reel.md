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

Ce que la lecture **en entier** des six lecteurs ajoute (utile pour le jumeau) :
- O2 calcule déjà, pour chaque événement, ce qui a **vraiment** démarré (`live`, `lesen/signale.js:280,299,313`, lu
  dans `n3_ereignis_starts_lesen`, seulement pour GF, Administrator, Einsatzleitung : `docs/planspiel-1215/rapports/O2.md`
  tableau des quellen) ; **rien dans la ville ne l'affiche** (aucun usage de `live` dans `plan/p1b-app.js` ni `host/`).
  C'est une donnée réelle prête, qui se perd aujourd'hui.
- O3 dit déjà, pour chaque lecture, « gelesen » ou « nicht gelesen » (`stand.quellen`, `lesen/regelkreis.js:436`) :
  c'est le début de l'état des sources que demande E4.
- O9 raconte des histoires **construites depuis les règles du code** (Abläufe, Drähte, signaux, Ausfall), pas depuis
  des faits arrivés (`lesen/geschichten.js:1-44`, `rapports/O9.md` « Ce que le lecteur raconte ») : c'est « ce qui
  arriverait », jamais « ce qui est arrivé ».
- O7 : « Getragen von » (qui porte une fonction) est prévu pour la Leitung seule (`lesen/fiche.js:31,240`), mais
  l'hôte ne lui passe **jamais** les noms (`host/quellenLeser.js:173`) : la ligne dit « nicht gelesen ». Voulu (aucun nom
  dans le Planspiel) ; le jumeau garde cette règle.
- O8 a relevé que la tuile de la Lage « laufende Abläufe » compte aussi les dossiers fermés (`rapports/O8.md`, « Décision :
  la source de Läuft gerade ») ; le Planspiel montre « Läuft gerade » (dossiers en route) et « Vorgänge insgesamt » à part.
  Le jumeau doit garder **le même nombre que l'écran d'origine**, avec le même mot.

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
| `stadt/schicht-*.js` | ≈ 1 320 éléments du « relevé » (phrases, liens, « Warum? ») | **texte figé** (couches de l'ancienne ville 3D ; dans l'app la 3D n'est **jamais construite** : `p0-drei.js` remplace three.js par un faux muet qui ne fait que ranger les ids et les réponses `info / bezug / warum / verlauf / undWenn`) | `stadt/schicht-kern.js:1-9`, `schicht-netz.js:1-11` ; `plan/p0-drei.js:1-4` ; `korrektur-1216/RAPPORT.md` § 1 (ligne « 4 §3.1 ») |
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
| Libellés des arcs au clic d'un bâtiment et dans « Mein Platz » (« liefert · 2 offen », « gibt weiter · N », « N Meldungen », « X Std. fehlen », « gemessen · X Std. », « Ziel X % ») | **maquette** : `A.bedingungen()` = `daten.json` (`adapter.js:75`), `A.ablaeufe()`, `PL.austausch` (copie du catalogue), `M.ketteJetzt()` (moteur copié sur la Übungswelt ; seul le Soll réglé vient de `PL_APP.werte`, `plan/p2-motor.js:51-52`) ; texte **non filtré** : `wortSauber` retire mots de dev et codes, **pas les nombres** | **non** (sauf « Stufe n ») | non | `plan/p6-seite.js:57-105` ; `plan/p3-karte.js:524-534` ; `plan/p1b-app.js:39-46` ; `INHALT.md:128` |
| Pastilles d'état sur la carte pour « Was läuft? » (« N Dossiers · N blockiert ») et « Mein Platz » (« N warten auf dich ») | **maquette** (`S.dossiers()`, `S.anstehend()`) | — : **masquées dans l'app** (toute pastille avec un chiffre) | — | `plan/p6-seite.js:112-115` ; `plan/p3-karte.js:397` |
| Arcs du « Netz » vers les lieux des dossiers | **dossiers inventés** de la maquette (`S.dossiers()`), arcs **sans texte** | **non** (trait seul) | non | `plan/p6-seite.js:99` ; `plan/p5-spiel.js:349-354` |
| Panneau de la 5e question « Einstellen » (titre, liste) | maquette `stellenF` passée par `textOhneZahl` (seule question sans contenu de l'app) | en partie | non | `plan/p6-seite.js:231-235` ; `plan/p1b-app.js:198-205` |
| Textes d'éléments corrigés à la main le 15.12. (« 765 Zeilen », « 38 assistants », Korrektur N « in der Produktion ») | table fixe `p1a-korrektur.js` | descriptions figées | non | `plan/p1a-korrektur.js:41-77` |
| Noms, phrases, états et relations (`info` / `bezug` / `warum` / `verlauf` / `undWenn`) des couches de la ville | **tables recopiées à la main le 15.12.** dans `stadt/schicht-*.js` : 7 ponts « im Code geprüft (15.12.) » (`schicht-kern.js:45-54`), état des 184 assistants (`schicht-kern.js:13`, ligne générée depuis `inventar/6-assistenten.md`), « 52 Regeln sind in der Produktion an » (`:259`), niveaux 1–5 (`:119-125`), 17 exceptions et leurs options (`:80-98`), 10 onglets du Regler (`:60-71`), Fristen par profil (`schicht-kette.js:405-417`), phases et 15 corrections du boulevard (`schicht-netz.js:74-103`), « 160 Drähte entschieden … », « 178 Aufgaben (Prod 28.11.) » (`schicht-netz.js:178,1088,1125`) ; **entités inventées** : 8 « Vorgänge » (`schicht-netz.js:55-65,1126-1127`), Baustellen A/B/C « (erfunden) » et leurs personnes du « Mo 14.12. » (`schicht-kette.js:581` ; `schicht-netz.js:130-131,693,854-855`), scénarios « Montag 16:00 » et « Mo 05:40 » (`schicht-kette.js:913-922` ; `schicht-netz.js:898`), calendrier figé « KW 51 = jetzt (14.–20.12.) » (`schicht-zeit.js:24-45`), tuiles du Leitstand « Welt: Übungswelt (erfunden) » (`schicht-kern.js:378`) | **non** (texte figé ou inventé) ; le banc de sécurité vérifie que ces mots ne s'affichent ni sur les 4 onglets ni dans la tournée (`host/__tests__/planspiel-1215-sicherheit.test.js:21-22`), mais les **relations** `bezug` qui relient ces entités inventées restent chargées et servent aux arcs (ligne « Libellés des arcs ») | non | `schicht-kern.js:1221` ; `schicht-kette.js:938` ; `schicht-netz.js:296-345` (seules ces fonctions tournent dans l'app : la 3D `bauen` n'est jamais construite, A.5) |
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

---

## D. ÉCART ET ARCHITECTURE CIBLE (justifiée par les lectures A, B, C)

### D.0 En une phrase

**La ville V2 n'invente plus rien et ne produit aucun fait : elle se réveille sur les sonnettes que l'app fait déjà
sonner (① `app_state_rt`, ⑥ Broadcast « zwilling », ② `rechte_rt`), relit seulement ce qui a bougé par des portes qui
existent déjà (`verlauf_seite`, l'état « Ein Zustand » déjà en mémoire, les clés `app_state` changées, le lecteur unique
V2), et repeint seulement les quartiers touchés, avec la date et la source de chaque chose.**

### D.1 L'écart, mesuré

| Ce que demande la Chefin | Aujourd'hui (A, B) | Écart |
|---|---|---|
| « Tout ce qui se passe dans l'application » | 3 voies seulement : chaîne des heures, dossiers, réglages du Zwilling (B.1) ; ≈ 20 domaines sur 30 lignes de B.2 = **non** | Il manque les **objets** (chantiers, vacations, véhicules, lits, matériel, documents, comptes) et le **fil des événements**. |
| « En temps réel » | relecture des dossiers toutes les **60 s** (`appDaten.jsx:53-64`) ; le reste **à l'ouverture** | Il faut un **réveil** (< 5 s visé) au lieu d'une minuterie. |
| « De façon automatique » | rien ne s'abonne : 0 occurrence de `subscribe` / `zwillingZustand` / `broadcast` dans `planspiel1215/**` | Il faut écouter les canaux qui sonnent déjà (B.0 ①②⑥). |
| « Un jumeau » | ville = **maquette figée** filtrée (1 320 éléments figés, catalogue du 13.12., moteur copié le 15.12., histoires sur la Übungswelt) (A.5, A.6) | La forme de la ville doit venir **des données réelles**, plus d'une maquette. |
| Règles du concept (C.8) | pas de date/source par élément ; pas d'état « hors ligne » ; pas de « depuis ta dernière lecture » | À ajouter partout. |

### D.2 Les sources : ce qu'on prend, ce qu'on refuse, pourquoi

**Couche 1 — LES SONNETTES (« quelque chose a bougé »)**. Aucune donnée, seulement un réveil. Toutes existent et
sonnent déjà dans chaque session ; s'y ajouter ne coûte rien au serveur.

| Sonnette | Ce qu'elle dit | Pourquoi elle | Preuve |
|---|---|---|---|
| ① `app_state_rt` par `window.storage.subscribe(onChange)` | « la clé `K` a changé » (`{ key, eventType }`), un seul canal par onglet, plusieurs écouteurs | Presque tous les domaines vivent dans des clés `app_state` (registre, B.0) ; RLS : qui ne lit pas la clé n'est pas réveillé | `src/supabase.js:511-541` ; mesure « +0,3 s » (`src/supabase.js:486-495`) |
| ⑥ Broadcast « zwilling » par `zwillingEchtzeit(beiSignal, { an: zustandAn })` | « une table du Zwilling a été écrite » (faits, catalogue, Soll, Fristen, titulaires, remplacements) | Couvre le Zwilling, que ① ne couvre pas ; déjà regroupé (2 s sous `zwilling:echo_still_1216` = an) ; même sujet = même canal (`data/broadcast.js:93` `themen.get(topic)`) | `zwillingZustand/echtzeit.js:18-28` ; migration `20261213730500…:58-64` |
| ② `rechte_rt` | « les droits ont changé » | La ville doit se refermer/rouvrir quand un droit ou une suppléance change (CV:1254, R30) | `src/lib/rechte.js:205-220` |
| L'état « Ein Zustand » en mémoire : `zustandAbonnieren(f)` | « la file des faits relue a changé » | **Déjà relue** par la coque (`tagesbericht/schalter.js:415` → `useZwillingZustand`, `zwillingZustand/laden.js:75-91`) : la ville s'abonne au magasin, **zéro lecture en plus** | `zwillingZustand/zustand.js:31-33` |

**Couche 2 — LE CONTENU (« qu'est-ce qui a bougé »)**. Lu seulement après une sonnette, seulement pour ce qui a bougé.

| Contenu | Porte (existante) | Garde ③ (`fixtures/fonctions-serveur-6346443653.json`) | Droits | Ce qu'il nourrit dans la ville |
|---|---|---|---|---|
| **Le fil** : chaque opération de l'app, datée, avec domaine, action, rôle, ref | `verlauf_seite(p_domaene, p_von, p_bis, p_ref, p_vor_am, p_vor_id, p_limit ≤ 500)` | `verlauf_seite` **présente** (vérifié) | serveur : tout pour `verlauf.alle_lesen`, sinon les domaines de mes menus (`verlauf_lesbare_domaenen`), mes refs, mes profils ; montants masqués sans `lohn.betraege_lesen` (`verlauf_ohne_betraege`) — `supabase/migrations/20261103177500_h2_verlauf_lese_index.sql:142-252` | le **journal de la ville** (« ce qui a changé depuis ta dernière lecture », CV:779) et l'animation de chaque événement sur son bâtiment |
| **Les faits du Zwilling** (rouge / orange / info, inhaber) | déjà en mémoire (`zustandStand()`) ; sinon `zwilling_fakten_lesen` | présente | `inhaber` + liste `GESCHUETZT` (paie, Krankmeldung, Abwesenheit offen) jamais montrée hors profil (`zustand.js:19`) | la **couleur d'alerte** des bâtiments |
| **L'état des objets** (semaine, personnes, véhicules, lits, matériel, Vertretungsplan, catalogue) | **lecteur unique V2 `anschlussLesen`** (`v2/anschluss/lesen.js:55`, K) nourri par ce que l'app a déjà chargé (`appStand`, K) ; une clé changée (①) → relire **cette** clé par `storage.get` (la porte de l'app) | aucun `.rpc` neuf (le lecteur est pur, `lesen.js:12-16`) ; `tagesbericht_vertretungsplan` et `zwilling_katalog_stand` présents | RLS `app_state_lesbar` ; « nur ob, nie warum » pour les absences (`v2/anschluss/quellen.js:16`, K) ; masquage `v2/propagation/sichtbarkeit.js` (PROD) | les **quartiers** (chantiers, vacations, parc, logement, matériel, bureau) et leurs **verdicts** (prêt / à confirmer / impossible / non lu) |
| La chaîne des heures, Soll, dossiers, réglages, Netz-Verlauf, Eskalation, Drähte | les `LESER` + `LESER_PLUS` d'aujourd'hui (`host/quellen.js:32-41`, `host/quellenLeser.js:66-75`) | déjà conformes | inchangés | gares, trains, réglages (comme aujourd'hui, mais relus au réveil) |
| Les niveaux d'autonomie et ce que l'Autopilot a fait | niveaux : lecteur unique `src/lib/vernetzung/stufe.js` (`concept:vernetzung_1217` = an, PS:49) ; actes : le **fil** (Verlauf) + les lectures du pupitre P1 (`zwilling_auftraege_lesen`, `netz_zwilling_verlauf`, A.7) | `netz_zwilling_verlauf` et `autopilot_stufen_lesen` présents ; **`zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` ABSENTS** du relevé (vérifié) → **décision coordination 18.12. : ajoutés au relevé de la garde ③ au lot E1**, avec justification écrite (lecture seule, droits serveur), jamais appelés avant | Leitung pour l'autonomie (`host/quellen.js:37`) | le quartier « Autopilot » : réglage **et** actes, séparés (CV:1051, 1105) |

**Ce qu'on refuse, et pourquoi** :
1. **Ajouter des tables à la publication Realtime** : refusé. Coût mesuré « 43 % der DB-Zeit »
   (`20261103120300_perf_realtime_publikation.sql:5-8`) et décision du propriétaire du 05.11. de les retirer
   (`20261105030400…:1-31`). Les sonnettes ①⑥ suffisent.
2. **Nouveau déclencheur, nouvelle fonction serveur, nouvelle table** : refusé pour la première étape (ordre de la
   Chefin : aucune migration ; garde ③ du Planspiel : aucune fonction absente du relevé). Une seule exception est
   discutée en E (lot facultatif) : si la mesure montre que ① ne réveille pas pour un domaine qui écrit **seulement** au
   Verlauf.
3. **Tout relire toutes les N secondes** : refusé (coût × 15 profils, et contraire à CV:1244 « ne recalculer que les
   objets potentiellement modifiés »). La minuterie de 60 s reste seulement comme **filet** si la sonnette est morte.
4. **Que la ville produise des faits ou des alertes** : refusé (CV:958 « éviter un deuxième producteur de fait » ;
   CV:910 un seul exécuteur par geste). La ville n'appelle jamais `zwilling_fakten_melden` ni `zwilling_ereignis_melden`.
5. **Lire la paie** : refusé. Paie : à vérifier par la fenêtre B. La ville filtre en plus côté client tout domaine
   `lohn*` (comme `gestenBruecke.js:55` LOHN_RE) et n'affiche la gare 6 qu'en « nur sichtbar » (`p1b-app.js:106`).
6. **Les clés interdites** (`verlauf:kv`, `notifications:kv`, … `_regeln.js:39`) : jamais lues. Le Verlauf se lit
   **seulement** par la porte `verlauf_seite`.

**Condition préalable — VÉRIFIÉE** (relevé de la coordination en prod, 18.12. 15:35 UTC, lecture seule) :
`read_from.verlauf` = `tables`, `verlauf:kv` = `aus`, `verlauf:ganz` = `an`. Le Verlauf arrive donc en table et la porte
`verlauf_seite` le rend : **le fil de la ville n'est pas vide**. (Rappel du mécanisme : en mode `kv` le Verlauf resterait
dans le KV, clé interdite à la ville — `src/lib/verlaufTabelle.js:60-63` ; `src/lib/verlauf.js:427-470` ;
`verlauf:ganz` = « aus » couperait tout — `src/lib/verlaufGanzAus.js:10-15`.)

### D.3 Le chemin jusqu'à l'écran (étage par étage)

```text
 Écriture dans l'app (un geste d'un module, un cron, l'Autopilot)
      │ (déjà aujourd'hui)
      ├─► app_state + app_state_signal ──► ① app_state_rt ─┐
      ├─► tables du Zwilling ─────────────► ⑥ « zwilling » ─┤   SONNETTES (aucune donnée)
      ├─► role_permissions ───────────────► ② rechte_rt ────┤
      └─► event_log (Verlauf, si dual/tables)               │
                                                            ▼
 [P] host/puls.js  (NEUF, dans planspiel1215/host — couvert par la garde H4)
      · écoute seulement si la clé AN et la ville à l'écran (`.ps1215` présent, onglet visible)
      · trie la sonnette : clé → domaine (table tirée du registre `src/data/quellenRegister.js`)
      · regroupe : une relecture au plus toutes les 2 s (même règle que `echoStill`), 5 s si charge (D.5)
                                                            ▼
 [L] relecture CIBLÉE (portes existantes)
      · fil : verlauf_seite(p_von = dernière heure vue − 2 min de marge, p_limit 200), dédoublonné par server_id
      · clé(s) app_state changée(s) : storage.get(clé)  → appStand / anschlussLesen
      · Zwilling : zustandStand() (déjà relu par la coque)
      · si un domaine du LESER est touché : seulement ce lecteur-là
                                                            ▼
 [R] lecteurs PURS (lesen/*.js, garde ④)
      · neuRechnenNoetig(basisAlt, basisNeu) : même version → rien (`neuberechnen.js:37-43`, K)
      · invalidierung(...) : seulement les engagements touchés (`neuberechnen.js:141-196`, K)
      · rechnungsId / ergebnisGilt : résultat tardif ignoré (`neuberechnen.js:46-49`, K ; CV:1246)
      · NOUVEAUX : lesen/fil.js (événements → bâtiments), lesen/quellenStand.js (6 états de source, CV:949-956)
                                                            ▼
 [M] neuMalen() / liveSetzen (existants, `host/neuMalen.js:3-10`) → la ville repeint les quartiers touchés,
      allume l'événement sur son bâtiment (comme l'animation des dossiers d'aujourd'hui, `p3-karte.js:588-596`),
      et ajoute une ligne au journal « Seit deinem letzten Blick » (date, domaine, action, rôle — jamais de nom hors Leitung).
```

### D.4 La latence (ce qu'on peut promettre, ce qui reste à mesurer)

| Étape | Valeur | Source |
|---|---|---|
| écriture → sonnette ① | **+0,3 s mesuré** (26.08.) | `src/supabase.js:486-495` |
| écriture → sonnette ⑥ | immédiat côté serveur (par instruction) ; client regroupé ≤ 2 s | migration `20261213730500…:12-14` ; `echtzeit.js:22` |
| regroupement de la ville | 2 s (5 s sous charge) | choix D.3 |
| relecture `verlauf_seite` | **non mesuré** (index `event_log_verlauf_lese_idx` posé, `…h2_verlauf_lese_index.sql`) | à mesurer en staging (E) |
| calcul + peinture | cible concept < 300 ms pour une interaction locale, **non mesuré** | CV:1248 |
| **Total visé** | **≈ 3 à 5 s** entre le geste et la ville, à **prouver** par mesure (deux navigateurs, staging) avant d'allumer | CV:1248 (« ces objectifs n'ont pas été mesurés ») |
| Filet si sonnette morte | relecture complète toutes les 60 s (comme aujourd'hui) + bandeau « Live unterbrochen seit hh:mm » | statut lu par `kanalStatusLeser` (`src/supabase.js:531`) |

### D.5 Le coût et la charge

- **Serveur, sonnettes** : **0** canal neuf, **0** déclencheur, **0** table publiée. ① et ⑥ sont déjà ouverts dans
  chaque session (`supabase.js:512-541` ; `tagesbericht/schalter.js:415`) ; un écouteur de plus est local à l'onglet.
- **Serveur, relectures** : au plus **une** relecture du fil par onglet par fenêtre de regroupement, **seulement** si la
  ville est à l'écran et l'onglet visible (même condition que la relecture de 60 s : `appDaten.jsx:58-60`). Pire cas
  théorique : 15 profils de bureau (`host/schalter.js:10`) × 1 onglet × 30 relectures/min = 450 lectures/min ; en
  régime « 5 s » : 180/min. **Ce chiffre est un plafond théorique, pas une mesure** : la ville n'est ouverte que par
  quelques personnes à la fois. Mesure obligatoire en staging (lot E3) avant d'allumer.
- **Navigateur** : les lecteurs ne recalculent que les engagements touchés (`invalidierung`) ; la ville garde au plus
  N événements du fil en mémoire (proposition : 200, comme `p_limit`), les plus anciens partent au « Verlauf » complet.
- **Bundle** : `planspiel.gen.js` fait 17 066 lignes ; le retirer de la maquette (D.8) **allège** l'onglet.

### D.6 Hors ligne, reconnexion, deux postes

- **Hors ligne** (`navigator.onLine === false` ou canal fermé) : la ville garde la **dernière valeur datée** et affiche
  « Offline · Stand hh:mm » (CV:953). Aucun élément ne change de couleur faute de nouvelles.
- **Reconnexion** : une seule relecture du fil depuis la dernière heure vue (marge 2 min), dédoublonnée par
  `server_id` ; les écritures faites hors ligne par d'autres postes arrivent quand **eux** se reconnectent
  (`verlaufNachholen`, `src/lib/verlauf.js:1771-1782`) : elles portent leur **heure d'origine** (`ts` frappé avant la
  file, `verlauf.js:420-427`) — la ville les range à leur heure et les marque « nachgereicht ». Aucun doublon (R35).
- **Deux postes** : chacun reçoit la même sonnette et relit par les mêmes portes ; ils voient la même ville au droit
  près (R20). Une copie (Probe) ne se mélange jamais au réel : bandeau permanent (CV:783).
- **Changement de semaine pendant une relecture** : résultat tardif ignoré (`ergebnisGilt`, R28).

### D.7 Droits et confidentialité

| Qui | Voit la ville ? | Ce qu'il voit | Preuve / règle |
|---|---|---|---|
| **Mitarbeiter** | **non** (inchangé) | — ; sa propre activité reste dans l'app MA. Une « ville du Mitarbeiter » n'est **pas** proposée ici (hors ordre). | `host/schalter.js:9-10` ; CV:808 (« ni les coûts internes ni le détail des absences des collègues ») |
| **15 profils de bureau** (`PLANSPIEL_PROFILE`) | oui (onglet bureau) | les quartiers de leurs domaines ; le **fil** filtré **par le serveur** (`verlauf_lesbare_domaenen`) ; les autres domaines apparaissent en gris « nicht freigegeben », sans détail ni compte (CV:956) | `PlanspielTor.jsx:155` ; `h2_verlauf_lese_index.sql:142-252` |
| **Leitung** (Geschäftsführung, Administrator : `PLANSPIEL_LEITUNG`) | oui | en plus : autonomie, modèles, noms/identifiants de personnes et profils (règle `sichtbarkeit.js` : « ne sortent que vers la Leitung ») | `host/schalter.js:12` ; `v2/propagation/sichtbarkeit.js` en-tête l. 11 |
| **Geschäftsführung** | oui | en plus : réglages du pupitre (P1) | A.7 |
| **Profils Geld** | oui | montants **agrégés** seulement, jamais par personne, jamais < 3 éléments | `sichtbarkeit.js` en-tête l. 12-13 ; CV:1256 |
| **Lohnbuchhaltung** | selon `PLANSPIEL_PROFILE` | rien de la paie dans la ville ; paie : à vérifier par la fenêtre B | `p1b-app.js:106` |

Règles absolues :
- **Motif d'absence : jamais** (ni texte, ni couleur, ni compte par motif). Une personne absente = « nicht verfügbar »
  (« nur ob, nie warum » `v2/anschluss/quellen.js:16`, K ; CV:305). Les types `krankmeldung`, `abwesenheit_offen` sont
  dans `GESCHUETZT` (`zustand.js:19`) : la ville ne les montre pas hors de leur inhaber.
- **Paie détaillée : jamais.** Montants du fil masqués par le serveur (`verlauf_ohne_betraege`) ; domaine `lohn*`
  filtré en plus côté client.
- **Suppléance expirée / droit retiré** : sonnette ② → la ville relit les droits et se referme sur ce qui n'est plus
  permis (R30) ; les fiches ouvertes se ferment.
- **Le serveur reste juge** : la ville ne cache que pour l'écran ; tout ce qu'elle reçoit est déjà filtré par RLS et
  portes (CV:1242).

### D.8 Ce qui disparaît (données inventées ou figées)

| À retirer | Pourquoi | Remplacé par |
|---|---|---|
| `daten.json` « Übungswelt (erfunden) » (chaîne, 3 Baustellen, Abläufe, signaux) | inventé (`adapter.js:3`) | lectures réelles (gares O3, projets, dossiers) + quartiers V2 |
| Les ≈ 1 320 éléments figés `stadt/schicht-*.js` et leurs phrases | texte de l'ancienne ville 3D | un bâtiment **par objet réel** (chantier, vacation du jour, véhicule, maison, article, fonction de bureau, Ablauf) |
| `katalog-1213.json` (copie du 13.12.) pour les fiches de ligne | copie périmée (`p4-blatt.js:255-258`) | `zwilling_katalog_stand` / catalogue lu |
| `stadt/motor-echt.gen.js` (moteur copié le 15.12.) | copie figée | les modules purs de l'app importés directement par les lecteurs |
| Libellés d'arcs non filtrés (`p6-seite.js:57-105`, `p3-karte.js:524-534`), dont les heures du moteur copié (« X Std. fehlen », « gemessen · X Std. ») | maquette, **chiffres visibles aujourd'hui** dans l'app | arcs calculés depuis les relations réelles (Zuteilungen ressource ↔ engagement, `v2/propagation/dossier.js`) ; les heures d'une gare = O3 (`rk.ist.glied.N`), comme les étiquettes des gares |
| Arcs du « Netz » vers les dossiers inventés (`p6-seite.js:99`) et pastilles « Was läuft? » / « Mein Platz » calculées sur `S.dossiers()` / `S.anstehend()` (`p6-seite.js:112-115`, masquées par `p3-karte.js:397`) | inventé (masqué ou sans texte, mais calculé) | `PL.appLeben()` (dossiers lus) et O1 « Du bist dran » |
| Corrections de texte à la main `plan/p1a-korrektur.js` (« 765 Zeilen », « 38 Assistenten », état des corrections au 15.12.) | figé au 15.12. | phrase lue (catalogue, carte des clés) ou « Beschreibung » sans quantité |
| Tables recopiées à la main dans les couches (`schicht-kern.js:45-125` ponts, assistants, niveaux, exceptions, onglets ; `schicht-kette.js:405-417` Fristen ; `schicht-netz.js:74-103,178` phases, corrections, pupitre) | figées au 15.12. : un état « an / teil » écrit à la main ne suit pas le code | l'état lu (`schalterAn` / carte des clés, `zwilling_katalog_stand`, lecteurs O2-O5) ; sinon « nicht gelesen » |
| Entités inventées des couches : 8 « Vorgänge » (`schicht-netz.js:55-65`), personnes des Baustellen A/B/C du « Mo 14.12. » (`schicht-netz.js:130-131`), scénarios « Montag 16:00 » / « Mo 05:40 » (`schicht-kette.js:913-922`, `schicht-zeit.js:768-776`, `schicht-netz.js:898`), calendrier « KW 51 = jetzt » (`schicht-zeit.js:24-45`) | inventé ; et le calendrier ne bouge jamais | dossiers lus (`PL.appLeben()`), objets V2 (E5), `heute` réel passé par l'hôte, histoires rejouées depuis le fil |
| Histoires « Rundgang » / « Regelkreis » sur la Übungswelt, horloge du 14.12. | inventé | histoires rejouées **depuis le fil réel** (« voici ce qui s'est passé ce matin ») |
| Historique local `localStorage app:planspiel-1215:motor` | mémoire de l'appareil (`p2-motor.js:12-14`) | le Verlauf (« Von dir eingestellt » = mes lignes du fil) |
| Nom de profil « QM » de la maquette | ≠ `DROLE_LABEL` (`adapter.js:30`) | `DROLE_LABEL` |
| `stadt/schluessel.gen.json` (clés du 15.12.) | figé | `schalterAn` / carte lue (déjà fait dans l'app) |
| Couche V2E « Baustellen A · B · C (erfunden) » | inventé (`V2StadtSchicht.jsx:39`, V2E) | verdicts réels par `anschlussLesen` (clé `concept:v2_echte_daten_1217`) |

**Ce qui reste figé, honnêtement** : la **forme** (palette crème et or, plan des quartiers, icônes) et les **textes
d'aide** des organes. Ils sont du dessin, pas des données ; chacun porte « Beschreibung » et aucune quantité.

### D.9 Chaque domaine dans la ville (élément, état, geste)

Règle commune : **état = icône + mot + couleur** (jamais la couleur seule, R34) ; chaque élément porte
« Stand hh:mm · Quelle » ; clic = fiche (conditions vérifiées / ouvertes / inconnues, CV:334) ; dans la fiche,
« Im Modul öffnen » ouvre le module **avec le contexte** (date, chantier, vacation, CV:732) ; retour = même endroit.
États communs de source (CV:949-956) : **gelesen** · **teilweise** · **offline (Stand hh:mm)** · **veraltet** ·
**widersprüchlich** · **nicht freigegeben** ; une donnée non mesurée = gris « nicht gemessen », jamais 0 (garde ⑤
`zero-invente`, `_regeln.js:164-168`).

| Domaine (B.2) | Élément dans la ville | États (icône + mot) | Événements qui l'animent (fil) | Geste |
|---|---|---|---|---|
| Plan / Wochenplan | **quartier « Woche »** : une rue par jour, une maison par chantier du jour, une fenêtre par poste | bereit ✓ · zu bestätigen ? · nicht möglich ✕ · nicht gelesen — | semaine publiée, Schicht zugewiesen/verschoben | fiche du poste → « Im Wochenplan öffnen » |
| Bestätigung | fenêtre du poste qui s'allume | bestätigt ✓ · offen ⏳ · Antwort auf alte Version ↺ (CV:378) | MA bestätigt | voir la vacation |
| Durchführung | porte de la maison | anwesend ✓ · Kontrolle offen ⏳ | Präsenz kontrolliert | ouvrir le contrôle |
| Tagesbericht | boîte aux lettres du chantier | eingereicht ✓ · fällig ⏳ · überfällig ! (selon échéance, CV:432) | rapport déposé, rappel cron | ouvrir le rapport |
| LN | tampon sur la maison | angefordert · eingereicht · unterschrieben ✓ · abgelehnt ✕ · Korrektur ↺ | les 5 actions LN | ouvrir le LN |
| Freigabe / Zeitbefund | gare 6 « nur sichtbar » | aucun état chiffré | — | aucun (paie : à vérifier par la fenêtre B) |
| Projekte / LV | **quartier « Projekte »** : un immeuble par projet, jauge LV | LV ok · LV knapp ! · Nachtrag offen ⏳ | projet angelegt, Mehrleistung, LV-Verbrauch | ouvrir le projet |
| Statistik / Bilanz | gare 7 + panneau « Entscheidungen » | vorgeschlagen · entschieden · gemessen | Entscheidung vorgeschlagen | ouvrir la décision |
| Fuhrpark | **garage** : une place par véhicule | frei ✓ · zugeordnet · gesperrt/TÜV ✕ · Schaden ! | Zuordnung, Schaden, Fristen (cron) | ouvrir le véhicule ; trajets qui en dépendent (CV:334) |
| Fahrgemeinschaft | **routes** entre garage et chantiers | Analyse nicht gestartet · Vorschlag · Besatzung bestätigt ✓ · gefahren (CV:1099) | Fahrt angelegt / geändert | ouvrir la Fahrgemeinschaft |
| Kraftstoff | **station-service** | Beleg offen ⏳ · zu prüfen ? · übertragen ✓ (jamais automatique, CV:1089) | Anfrage, Beleg, Lexoffice | ouvrir le Beleg |
| Unterkunft | **maisons d'hôte** : un lit par place, une rangée par nuit | belegt ✓ · Nacht fehlt ! · storniert ✕ | Zuordnung, Aufenthalt entfernt, Fristen | ouvrir la maison ; nuits qui en dépendent |
| Material | **entrepôt** : rayons par article | verfügbar ✓ · reserviert · knapp ! · defekt ✕ | Ausgabe, Rückgabe, Bestand (cron) | ouvrir l'article |
| Büro / Verwaltung / Stammdaten | **mairie** : un guichet par fonction de bureau | besetzt ✓ · in Vertretung ↔ · ohne Relais ! (CV:861-866) | dossier, Austritt, Vertretung | ouvrir la fonction / la suppléance |
| Dokumente / Qualifikationen | **école** (Einweisung) + registre | gültig ✓ · läuft ab ⏳ · abgelaufen ✕ · nicht gelesen — | Nachweis läuft ab (cron) | ouvrir l'obligation (sans motif privé) |
| Abwesenheiten (sans paie) | **aucun bâtiment propre** : seulement l'effet sur le poste (« nicht verfügbar ») | nicht verfügbar | (aucun motif, aucun type montré) | aucun (le motif reste dans le module, CV:305) |
| Koordination / Todo / Entscheidungen | **place du marché** : tableau des décisions | offen · entschieden · erledigt | Entscheidung, Erinnerung | ouvrir la décision |
| Ketten / Abläufe / Netz | **les trains** (comme aujourd'hui) + gares d'Ablauf | gestartet · Schritt n/m · Eskalation ! · fertig ✓ | démarré, pas suivant, fin, Eskalation | ouvrir le dossier ; « Einstellen » (O5) |
| Vernetzung / Autopilot | **centrale** : un cadran par domaine (niveau 1–5 + source du niveau, CV:1078) et un compteur d'actes du jour | Stufe n (Quelle) · heute: n Aktionen · Fehler ! · gestoppt ■ | actes de l'Autopilot (fil), ordres `zwilling_auftraege` | ouvrir le pupitre (P1, GF) |
| Josan-Assistent / Smart | **kiosque** | Frage gestellt · Dauerauftrag läuft · Fehler ! | Dauerauftrag, Bilanz | ouvrir Smart |
| Zwilling (faits) | **drapeaux** sur les bâtiments concernés | rot ! · orange ⚠ · info i (`schwere`) | fait publié / levé (avec preuve, CV:947) | ouvrir le fait |
| Chat / Mitteilungen / Anschläge | **poste** (bureau de poste) : un compteur, **jamais le texte** | neue Nachricht · Anschlag neu | message envoyé (fil, sans contenu) | ouvrir le chat |
| Glocke / Push | cloches sur la mairie (pour moi seulement) | n neu | cloche reçue | ouvrir la Glocke |
| Comptes / accès | **portail** de la ville (Leitung) | Einladung offen · Konto aktiv · Recht geändert | invitation, droit changé (②) | ouvrir les droits |
| Notation / Erfahrung | annexe de la mairie | Regel geändert | règle de notation | ouvrir |
| Arbeitsunfall | **voie prioritaire** séparée (CV:901, 918), sans détail | gemeldet ! · in Bearbeitung | accident déclaré (sans contenu) | ouvrir dans la voie prévue |
| Papierkorb / Audit | arrière-cour | wiederhergestellt · Nachfassen offen | restaurer, Nachfassen | ouvrir |
| V2 (verdicts) | couleurs des fenêtres du quartier « Woche » et des ressources | bereit · zu bestätigen · nicht möglich (avec « Daten fehlen: … », `datenFehlen.js:39-44`, K) | recalcul après une sonnette | ouvrir le dossier V2 |
| Mitarbeiter-App | (pas de quartier MA) : ses gestes apparaissent sur l'objet qu'ils touchent | — | confirmer, signaler, demander | — |
| Technique / écran | hors ville | — | — | — |
| Paie | **jamais** | — | — | paie : à vérifier par la fenêtre B |

**Ce qu'on reprend de la ville d'aujourd'hui (dessin, pas données)** :
- **La palette** déjà fixée : « or = une heure · vert menthe = tient · orange = attend · rouge = bloque · bleu = Störung ·
  violet = essai (Probe) · gris = non mesuré, paie » (`docs/planspiel-1215/plan/plan.css:3-4`), avec l'arrêt des
  animations (`.still`, `plan.css:156-159` ; `prefers-reduced-motion`, `plan.css:98,160`). Les états du tableau ci-dessus s'y rangent sans couleur nouvelle,
  et chacun garde son icône et son mot (R34).
- **La grammaire des effets** de l'ancienne couche « wechsel » (un événement « von → nach » allume un fil, une carte
  vole vers un profil, un éclair frappe un bâtiment : `stadt/schicht-wechsel.js:227` et les effets `blitz` / `karte` /
  `signal` / `stunden` des scénarios, `schicht-kette.js:913-935`) sert de **dictionnaire** « quel événement allume
  quoi ». Mais dans la ville d'aujourd'hui ces effets ne partent que d'un **scénario minuté** (horloge, `Z.szenario`) ;
  dans le jumeau ils partent **seulement d'un événement réel du fil** (E3), un effet par événement, 8 au plus par
  relecture (règle de `fidelitaet-a4-1217-pglite.test.js:1-12`).
- **Aucun battement inventé** : l'ancienne « Motor-Uhr » tournait sur une minuterie de 6 s sans rien lire
  (`schicht-kern.js:518`, et sa fiche le dit : « Letzter Lauf: nicht gelesen », `:1069`). Dans le jumeau, une horloge
  ne montre que l'heure **lue** du dernier passage d'un moteur ; sans lecture, « nicht gelesen ».

### D.10 « Clé AUS = app identique »

- **Une clé neuve, livrée AUS** : `planspiel:jumeau_live_1218` (nom validé par la coordination le 18.12.). AUS (absente, illisible, toute valeur
  ≠ « an ») : `host/puls.js` ne s'abonne à rien, ne relit rien, ne monte aucun journal ; la ville est **identique à
  l'octet** à aujourd'hui. Preuve : la garde ⑦ (`garde-aus-octet.test.jsx`, empreintes SHA-256 du rendu,
  `fixtures/aus-6346443653.json`) étendue à la ville avec la clé AUS.
- **Les objets réels** (quartiers V2) dépendent **en plus** de `concept:v2_echte_daten_1217` (K, AUS) : sans elle, pas
  de quartier V2 (la ville d'aujourd'hui).
- **Le retrait de la maquette** (D.8) se fait sous une **troisième** clé `planspiel:ohne_maquette_1218` (AUS) : tant
  qu'elle est AUS, la ville d'aujourd'hui (maquette filtrée) reste servie. On ne supprime les fichiers figés qu'après
  plusieurs jours AN sans retour arrière (comme `hotfix:alt_weg_1217`, PS).
- **Fichiers épinglés jamais touchés** : `App.jsx`, `AssistentFrage.jsx`, `ZwillingModulBand.jsx`, `MeinZwilling.jsx`,
  `LeitstandPremium.jsx`, `planZwilling.js`, `NetzCockpit.jsx`. Les trois portes de montage (`tagesbericht/index.js:19`,
  `Leitstand.jsx:343`, `ReglerSeite.jsx:202`) restent telles quelles : tout le neuf vit **derrière** `PlanspielTor.jsx`
  (voisin, déjà le point d'entrée).
- **Éteindre en cours de route** (CV:1262) : clé repassée AUS → la ville se désabonne au prochain rendu, garde sa
  dernière image datée, aucune écriture annulée (la ville n'écrit rien).

---

## E. LES LOTS, DANS L'ORDRE

Règles pour **tous** les lots (rappel de l'ordre et de la garde H4) :
- Aucun fichier épinglé touché (`App.jsx`, `AssistentFrage.jsx`, `ZwillingModulBand.jsx`, `MeinZwilling.jsx`,
  `LeitstandPremium.jsx`, `planZwilling.js`, `NetzCockpit.jsx`) : le neuf vit dans `src/modules/planspiel1215/**`
  (derrière `PlanspielTor.jsx`, déjà le voisin) ou dans `docs/planspiel-1215/plan/**` (régénéré par
  `scripts/planspiel-1215/app-bauen.mjs`).
- Garde H4 verte à chaque lot : ① paie, ② clés interdites, ③ aucun `.rpc` hors relevé 6346443653 et aucune écriture
  directe, ④ lecteurs `lesen/*.js` purs, ⑤ écran (rem, pas de noir, pas de `<select>`, « Std. », pas de `?? 0`),
  ⑥ épinglés, ⑦ AUS à l'octet (`src/modules/planspiel1215/__tests__/planspiel-1215-garde/*`). La garde ⑥ compte en
  plus `KommTeam.jsx`, `BandPremium.jsx`, `ZwillingBefund.jsx`, `AppZwilling.jsx` et fige `MeinZwilling.jsx` à **268**
  lignes (`garde-epingles.test.js:14-25`) : eux non plus ne sont jamais touchés.
- Chaque lot : clé livrée **AUS**, fiche `docs/schalter/<clé>.md`, tests en **UTC** et en **Europe/Berlin**
  (`TZ=UTC` et `TZ=Europe/Berlin`), dont la nuit du **passage à l'heure d'été du 28.03.2027** (02:00 → 03:00) et une
  vacation de nuit 22:00 → 06:00 (CV:943, R05).
- **Aucune migration** dans les lots E1 à E9 (D.2 ⑵). E6 et E3 portent chacun une **décision** à prendre avant de coder.
- Paie : à vérifier par la fenêtre B, à chaque lot qui touche un domaine voisin (Zeitbefund, Abwesenheiten, Geld).
- **Aucun morceau de plus** dans le build : `MAX_ASSETS = 140` (`public/sw.js:38`) ; mesuré **139** le 16.12.
  (`docs/planspiel-1215/korrektur-1216/RAPPORT.md` § 2 et § 4, avec la ville chargée à part par la finition 01,
  `host/PlanspielTor.jsx:17`). Le neuf entre dans les morceaux existants (`planspiel.gen`, `spaet`) ; aucun
  `import()` nouveau. À remesurer au lot E1 sur la prod du jour.

**Bancs qui figent l'état d'aujourd'hui** (lus en entier ; chaque lot qui change la chose figée **met le banc à jour
dans le même commit**, avec la raison écrite ; on ne saute jamais un banc) :

| Banc | Ce qu'il fige | Lots concernés |
|---|---|---|
| `host/__tests__/planspiel-1215.test.jsx:137` | `Object.keys(app.lesen)` = exactement les 6 lecteurs | E2, E3, E4, E5, E6 (`klingel`, `fil`, `quellenStand`, `quartiere`, `zentrale`) |
| `__tests__/planspiel-1215-garde/garde-lecteurs.test.js:44-60` | chaque `lesen/X.js` exporte `lesenX(quellen, { profil, heute })` et a son banc `lesen/__tests__/X.test.js` | E2-E6 (un banc par lecteur neuf) |
| `lesen/__tests__/ablaeufe-v2-1216.test.js:181,183` | les 8 clés de `LESER_PLUS` ; `host/quellenLeser.js` sans `setInterval`, `fetch(`, `.rpc(`, `traegerLesen`, `verantwortung` | E6 (une entrée `LESER_PLUS` = banc à jour) ; E2/E3 : le pouls reste **hors** de `quellenLeser.js` (dans `host/puls.js`) |
| `gesten/__tests__/gesten-tabelle-1215.test.js:26,83` | les 6 gestes et les 8 fichiers de `gesten/` (aucune base, aucun React) | aucun lot n'ajoute de geste (la ville n'écrit pas) |
| `__tests__/rechte-matrix/rechte-matrix-1215.test.js:85,128,241` + `serverRechte.json` | 6 gestes, 10 cases « darf », Netz hors ville ; chaque fonction serveur citée doit rester la **dernière** définition | E7 (étendre) ; toute migration qui redéfinit une de ces fonctions casse ce banc (aucune prévue) |
| `host/__tests__/planspiel-1215-sicherheit.test.js:21-22` | chaque lieu × 4 onglets + tournée : aucun des 75 motifs, ni « Übungswelt », « (erfunden) », « Baustelle A/B/C » | E3 (journal), E5 (quartiers), E8 |
| `__tests__/fidelitaet/fidelitaet-a4-1217-pglite.test.js:1-12` | N faits → N animations, 0 sans fait, 8 au plus par relecture (0,9 s d'écart), un dossier de paie n'anime jamais | E3 : le fil allume **un bâtiment par événement réel** et suit la même règle ; banc étendu au fil |
| `__tests__/korrektur-1216/gleich-leitstand-1216.test.js` | Ist, offen, goulot, KW, phrase Regler = ceux du Leitstand | E4, E5 : le jumeau garde ces chiffres identiques à l'écran d'origine |
| `host/vues/__tests__/vues-1215-aus-octet.test.jsx` + `__tests__/planspiel-1215-garde/garde-aus-octet.test.jsx` | Leitstand et Regler (10 onglets) identiques à l'octet, clé `concept:planspiel_1215` AUS | tous (aucun lot ne touche ces écrans) |
| `__tests__/pruefung/app-pruefung-1215.test.js:93-104` + `maquette-soll.json` | chaque lieu, ligne du catalogue et réglage de la maquette est **présent** dans `planspiel.gen.js` | **E8** : contraire au retrait ; voir E8 |

### E0 — Préalables (aucun code) · 1 Std. · coordination

| Quoi | Pourquoi | Qui |
|---|---|---|
| ~~Relever `read_from.verlauf` et `verlauf:ganz`~~ **FAIT** 18.12. 15:35 UTC : `tables`, `verlauf:kv` = aus, `verlauf:ganz` = an → fil non vide | (`verlaufTabelle.js:60-63,158` ; `verlaufGanzAus.js:10-15`) | coordination |
| Savoir quand **K** est posée en prod | E5 dépend de `src/modules/v2/anschluss/**` (K seulement aujourd'hui, C.7) | coordination |
| Savoir quand **P1** (pupitre) est posé | E6 réutilise ses lectures | coordination |
| ~~Trancher le relevé de la garde ③~~ **DÉCIDÉ** : `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` ajoutés au relevé **au lot E1**, justification écrite (lecture seule, droits serveur) | garde ③ | coordination |
| ~~Valider les noms de clés~~ **VALIDÉS** : `planspiel:jumeau_live_1218`, `planspiel:ohne_maquette_1218` | D.10 | coordination |

### E1 — La clé et le « pouls » vide · 4 Std.

- **Objectif** : poser la clé `planspiel:jumeau_live_1218` (AUS) et un `host/puls.js` qui, AUS, ne fait **rien**.
- **Fichiers** : `src/modules/planspiel1215/host/schalter.js` (une constante + `jumeauLiveAn()`, comme
  `ablaeufeV2An`), **neuf** `host/puls.js` (démarrer / arrêter, rien d'autre), `host/PlanspielTor.jsx` (une ligne :
  démarrer le pouls au montage de la scène, l'arrêter au démontage — `PlanspielBuehne`, l. 37-60).
  `docs/schalter/planspiel-jumeau-live-1218.md`.
  **Et** `__tests__/planspiel-1215-garde/fixtures/fonctions-serveur-6346443653.json` + `garde-serveur.test.js` : ajouter
  `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` au relevé, avec une ligne de justification (lecture seule,
  droits jugés au serveur) — décision de la coordination du 18.12. ; aucune autre fonction. Les deux noms s'ajoutent
  **à la main** à la liste `funktionen` (2 864 noms aujourd'hui) ; `basis` reste « 6346443653 », car le banc l'exige
  (`garde-serveur.test.js:29`) ; on ne relance **pas** `PSG_DUMP` (il réécrirait tout le relevé depuis les migrations
  du jour, `garde-serveur.test.js:19-22`). Les autres lectures prévues sont déjà au relevé (vérifié 18.12. :
  `tagesbericht_vertretungsplan`, `zwilling_katalog_stand`, `netz_zwilling_verlauf`).
- **Clé AUS** : `puls.js` rend une fonction d'arrêt vide ; aucun import dynamique ; aucun abonnement.
- **Migration** : aucune.
- **Tests** : `host/__tests__/puls-1218.test.js` (AUS : 0 abonnement, 0 minuterie) ; garde ⑦ étendue : la ville rendue
  AUS = empreinte d'aujourd'hui (`fixtures/aus-6346443653.json` + une empreinte de la ville).
- **Captures** : aucune (rien ne change à l'écran).
- **Dépend de** : E0 (noms de clés).

### E2 — Les sonnettes · 8 Std.

- **Objectif** : AN, le pouls écoute ① `window.storage.subscribe` (`src/supabase.js:511-541`), ⑥
  `zwillingEchtzeit(beiSignal, { an: zustandAn })` (`zwillingZustand/echtzeit.js:18`), le magasin
  `zustandAbonnieren` (`zustand.js:33`) et ② `rechteAbonnieren` (`src/lib/rechte.js:19`) ; il **regroupe** (2 s ; 5 s
  sous charge), seulement ville à l'écran + onglet visible (même condition que `appDaten.jsx:58-60`) ; il garde la
  **minuterie de 60 s comme filet** quand le canal est fermé ; il expose l'état du canal (« Live » / « Live
  unterbrochen seit hh:mm » / « Offline · Stand hh:mm »).
- **Fichiers** : `host/puls.js` ; **neuf** `lesen/klingel.js` (pur : clé `app_state` → domaine de B.2, table tirée de
  `src/data/quellenRegister.js` ; `zwilling` → « Zwilling » ; inconnu → « Sonstiges ») ; `host/appDaten.jsx` (la
  relecture de 60 s devient le filet du pouls quand la clé est AN ; AUS : la ligne d'aujourd'hui, inchangée).
- **Clé AUS** : identique à E1.
- **Migration** : aucune.
- **Tests** : sonnette simulée → une relecture au plus par fenêtre de 2 s (horloge simulée) ; onglet caché → 0 ;
  canal fermé → filet 60 s + bandeau ; garde ④ pour `klingel.js` ; UTC et Berlin pour l'heure du bandeau.
- **Captures** : bandeau « Live » / « Live unterbrochen » / « Offline » à 390 et 1 440, clair et sombre.
- **Dépend de** : E1.

### E3 — Le fil : « Seit deinem letzten Blick » · 14 Std.

- **Objectif** : à chaque réveil, lire le Verlauf **depuis la dernière heure vue** (marge 2 min) par la porte de l'app
  `tabelleLesen({ von, max: 200 })` (`src/lib/verlaufTabelle.js:158`, qui appelle `verlauf_seite` et pagine,
  l. 171-188) — **aucun `.rpc` dans `planspiel1215/**`** ; dédoublonner par `id` ; ranger chaque événement sur son
  bâtiment (D.9) ; afficher un journal (« Seit deinem letzten Blick : n Ereignisse ») et allumer le bâtiment touché
  (comme l'animation des dossiers, `p3-karte.js:588-596`).
- **Fichiers** : `host/puls.js` (appel de `tabelleLesen`) ; **neuf** `lesen/fil.js` (pur : entrées du Verlauf →
  `{ domaine, aktion, objet, zeitBerlin, rolle, nachgereicht, geschuetzt }`, domaine `lohn*` → retiré, aucun nom de
  personne hors Leitung, montants jamais lus côté client) ; `docs/planspiel-1215/plan/` **neuf** `p7-live.js` (panneau
  du journal) + `scripts/planspiel-1215/app-bauen.mjs` (l'embarquer) → `host/planspiel.gen.js` régénéré.
- **Clé AUS** : pas de lecture du Verlauf, pas de panneau (`p7-live.js` ne s'affiche que si `PL_APP.fil` existe).
- **Migration** : aucune. Mode Verlauf vérifié en prod = `tables` (E0) ; si un jour il repasse en `kv`, la ville dit
  « Verlauf nicht gelesen », jamais « rien ne s'est passé ».
- **Tests** : `fil.js` (UTC et Berlin : un événement à 23:30 UTC le 27.03.2027 tombe le 28.03. à Berlin ; nuit du
  changement d'heure ; `ts` d'origine gardé pour une entrée rattrapée hors ligne → « nachgereicht ») ; paie : une
  entrée `lohn` n'apparaît jamais ; R22 (un incident = une ligne par dossier) ; R35 (reconnexion sans doublon).
  **Mesure en staging** : latence p50/p95 « geste → ville » sur deux navigateurs ; nombre de `verlauf_seite` par
  minute avec 3 villes ouvertes (D.5).
- **Captures** : journal ouvert / fermé, 390 / 768 / 1 440 / 1 920, clair et sombre.
- **Dépend de** : E2, E0 (mode Verlauf).

### E4 — Les états de source partout (6 états, date et source) · 12 Std.

- **Objectif** : chaque élément de la ville porte « Stand hh:mm · Quelle » et un des 6 états (CV:949-956) ; une source
  non lue garde sa **dernière valeur datée** (CV:953) ; **aucune** pastille globale « à jour » si une source critique
  est vieille (CV:931).
- **Fichiers** : **neuf** `lesen/quellenStand.js` (pur : pour chaque lecture `LESER`/`LESER_PLUS`/fil/anschluss →
  état, heure, raison ; il part de ce qu'O3 sait déjà dire, « gelesen / nicht gelesen » par lecture,
  `lesen/regelkreis.js:436`) ; `host/leser.js` (passer l'heure de chaque lecture) ; `docs/planspiel-1215/plan/p3-karte.js`,
  `p4-blatt.js` (afficher l'état : icône + mot + couleur) → régénération.
- **Clé AUS** : la ville d'aujourd'hui (aucun « Stand »).
- **Migration** : aucune.
- **Tests** : chaque état rendu avec son mot (pas seulement la couleur, R34) ; « non autorisée » ne dévoile ni compte
  ni nom (CV:956) ; R23 (source qui se tait → « zu prüfen »).
- **Captures** : une fiche par état, 390 et 1 440, clair et sombre.
- **Dépend de** : E2 (heures de lecture), E3 (fil).

### E5 — Les quartiers V2 réels (objets et verdicts) · 24 Std.

- **Objectif** : remplacer la maquette « Baustellen A · B · C (erfunden) » (V2E) par les **objets réels** lus par le
  lecteur unique `anschlussLesen` (`v2/anschluss/lesen.js:55`, K) : quartier « Woche » (chantiers, postes), garage,
  maisons d'hôte, entrepôt, mairie (D.9) ; recalcul **seulement** des engagements touchés (`neuRechnenNoetig`,
  `invalidierung`, `rechnungsId`/`ergebnisGilt`, `neuberechnen.js:37-49,141-196`, K) ; masquage par profil
  (`v2/propagation/sichtbarkeit.js`).
- **Fichiers** : **neuf** `lesen/quartiere.js` (pur : sortie d'`anschlussLesen` + verdicts V2 → bâtiments) ;
  `host/puls.js` (une clé `app_state` du registre `QUELLEN` (`v2/anschluss/quellen.js:11-27`, K) a sonné → relire
  **cette** clé par `storage.get`, la déposer, relire `anschlussLesen`) ; `docs/planspiel-1215/plan/p3-karte.js`
  (dessin des quartiers) → régénération.
- **Clés** : `planspiel:jumeau_live_1218` **et** `concept:v2_echte_daten_1217` (K, AUS) — les deux AN pour voir les
  quartiers.
- **Limite à dire à l'écran** : sans les « juges » (`qualifikationFuer`, `abwesenheitAm`…), Qualifikationen et
  Abwesenheiten restent « nicht gelesen » et **aucun verdict n'est « bereit »** (`v2/anschluss/appStand.js:8-9`, K) :
  la ville l'écrit (« Daten fehlen: … », `datenFehlen.js:39-44`, K). Brancher les juges sans tirer la paie est un
  travail de la fenêtre V2-RACCORD, pas de ce lot.
- **Deuxième limite** : les écrans V2 de K ne passent aujourd'hui à `anschlussLesen` que les 5 entrées du personnel
  (`weeks`, `sd`, `verf`, `antraege`, `qualis` : `v2/anschluss/echt.js:51`, K), ne lisent rien tant que le Wochenplan
  n'a pas été ouvert (`QuellenBand.jsx:23`, K) et écrivent « Fahrzeug, Unterkunft, Material, Büro und Katalog: nicht
  gelesen, nicht geprüft » (`echt.js:56-57`, K). `anschlussLesen` accepte pourtant `fuhrpark`, `unterkuenfte`,
  `material`, `vertretungsplan`, `katalog` (`lesen.js:51-52`, registre `quellen.js:11-27`, K). Le Planspiel serait
  le **premier** à les lui passer (par `storage.get` des clés `state:fuhrpark`, `state:unterkunft`, `state:material`,
  et par les lectures déjà au relevé : `tagesbericht_vertretungsplan`, `zwilling_katalog_stand`) : à faire valider
  par la fenêtre V2-RACCORD avant E5 ; sinon garage, maisons d'hôte, entrepôt et mairie restent « nicht gelesen ».
- **Migration** : aucune.
- **Tests** : R01, R37, R38 (verdicts réels sur jeu fictif) ; R28 (résultat tardif ignoré au changement de semaine) ;
  R30-R32 (droits) ; UTC et Berlin pour les vacations de nuit et la nuit de logement (« une nuit couvre le jour local
  de Berlin où l'engagement commence », `neuberechnen.js:170`, K) ; un absent = « nicht verfügbar », **jamais** le motif.
- **Captures** : quartier « Woche » avec une vacation de chaque état, 390 / 1 440, clair et sombre ; Leitung vs profil
  non-Leitung (noms masqués).
- **Dépend de** : **K posée** (E0), E2, E4.

### E6 — Le quartier « Autopilot / Vernetzung » (réglage et actes séparés) · 10 Std.

- **Objectif** : par domaine, le niveau **et sa source** (lecteur unique `src/lib/vernetzung/stufe.js`, CV:1078),
  puis les **actes du jour** tirés du fil (E3), de `netz_zwilling_verlauf` (présent au relevé) et des démarrages réels
  qu'O2 calcule déjà sans les montrer (`live`, `lesen/signale.js:280,299,313`) ; erreurs, reprises,
  « gestoppt » (CV:1105) ; jamais « fait » sans preuve (CV:1097-1101).
- **Fichiers** : **neuf** `lesen/zentrale.js` (pur) ; `host/quellenLeser.js` (une entrée `LESER_PLUS` si la lecture
  manque) ; `docs/planspiel-1215/plan/p3-karte.js` (la centrale) → régénération.
- **Décision (E0, prise)** : `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` entrent au relevé de la garde ③
  au lot E1 ; E6 peut donc les lire (ordres du Zwilling, niveaux par Ablauf).
- **Clé** : `planspiel:jumeau_live_1218`.
- **Migration** : aucune.
- **Tests** : R56 (niveau 4, aucune opération du jour → « 0 heute », jamais 661) ; R59 (Lexoffice jamais « automatisch »,
  paie toujours « Stufe 1 ») ; Leitung seulement pour l'autonomie (`host/quellen.js:37`).
- **Captures** : centrale à 390 et 1 440, clair et sombre.
- **Dépend de** : E3 ; **P1 posé** pour réutiliser ses lectures.

### E7 — Droits et confidentialité : la preuve · 8 Std.

- **Objectif** : prouver, profil par profil, ce que la ville montre.
- **Fichiers** : `src/modules/planspiel1215/__tests__/rechte-matrix/rechte-matrix-1215.test.js` (étendre aux quartiers
  et au fil) ; `docs/planspiel-1215/RECHTE-MATRIX.md` (tableau mis à jour).
- **Cas** : Mitarbeiter → aucune ville (inchangé) ; profil sans un domaine → gris « nicht freigegeben » sans compte ;
  Leitung → noms ; Geld → montants agrégés ≥ 3 ; Lohnbuchhaltung → rien de la paie ; suppléance expirée → fiche
  refermée (R30) ; motif d'absence demandé par l'assistant / un export → refusé (R31) ; écart de variantes sur une
  seule personne → masqué (R32).
- **Clé** : —. **Migration** : aucune. **Captures** : une par profil type (MA, bureau, Leitung, Geld), 1 440 clair.
- **Dépend de** : E3, E5, E6.

### E8 — Retirer la maquette · 20 Std.

- **Objectif** : sous `planspiel:ohne_maquette_1218` (AUS), la ville ne **lit** plus rien de figé : `daten.json`
  (Übungswelt), `stadt/schicht-*.js`, `katalog-1213.json`, `stadt/motor-echt.gen.js`, histoires sur la Übungswelt,
  `localStorage app:planspiel-1215:motor`, nom « QM » de la maquette, arcs chiffrés et dossiers inventés
  (`p6-seite.js:57-115`), textes corrigés à la main (`p1a-korrektur.js`) (D.8). La forme et les textes d'aide restent.
- **Fichiers** : `scripts/planspiel-1215/app-bauen.mjs` (**un seul** paquet : la maquette y reste, mais la ville ne la
  lit plus quand la clé est AN — deux paquets ajouteraient un morceau, interdit par `MAX_ASSETS`, voir les règles en tête
  de E) ; le banc `__tests__/pruefung/app-pruefung-1215.test.js:93-104` reste vrai tant que la maquette est dans le
  paquet ; il change **seulement** au jour de la suppression des fichiers figés (avec la raison écrite) ;
  `docs/planspiel-1215/plan/p1-daten.js`, `p1b-app.js`, `p2-motor.js`, `p3-karte.js`, `p4-blatt.js`, `p5-spiel.js`,
  `p6-seite.js` (lire `PL_APP` seulement) → `host/planspiel.gen.js` régénéré ; `host/__tests__/planspiel-1215-sicherheit.test.js`
  (aucun mot de la maquette : « Übungswelt », « erfunden », « Sakra vor Ort »).
- **Clé AUS** : le paquet d'aujourd'hui, à l'octet. Les fichiers figés ne sont **supprimés** qu'après plusieurs jours AN
  sans retour arrière (comme `hotfix:alt_weg_1217`).
- **Migration** : aucune.
- **Tests** : banc sécurité ; poids du paquet avant / après ; R33 (clé repassée AUS pendant un exercice).
- **Captures** : avant / après à 390, 768, 1 440, 1 920, clair et sombre (R34).
- **Dépend de** : E5 (les quartiers réels remplacent les maisons figées), E6.

### E9 — Recette complète et mesure · 10 Std.

- **Objectif** : rejouer en staging, deux navigateurs, toutes les clés AN : R20, R22, R23, R28, R30-R35 ; couper le
  réseau (hors ligne) puis le rendre ; fermer tous les navigateurs pendant une échéance (R35) ; mesurer latence p50/p95
  et nombre de lectures par minute (D.4, D.5).
- **Fichiers** : `docs/planspiel-1215/rapports/O13-jumeau-live.md` (neuf) avec les mesures et les captures.
- **Clé** : toutes AN en staging seulement. **Migration** : aucune.
- **Captures** : le jeu complet (4 largeurs × 2 thèmes) + une vidéo courte « geste dans le Wochenplan → la ville bouge ».
- **Dépend de** : E1-E8.

### E10 — Allumage · 2 Std. · coordination

- Staging d'abord (E9 vert), puis prod pour **un** profil de Leitung, puis le bureau. Retour arrière = clé AUS.
- Critères d'arrêt (CV:1336) : un dossier confidentiel hors droits, un doublon, une simulation qui touche le réel, une
  charge mesurée au-dessus de ce qui a été accepté.

### E.11 Récapitulatif

| Lot | Std. | Clé(s) | Dépend de | Migration |
|---|---:|---|---|---|
| E0 Préalables | 1 | — | — | non |
| E1 Clé + pouls vide | 4 | `planspiel:jumeau_live_1218` | E0 | non |
| E2 Sonnettes | 8 | idem | E1 | non |
| E3 Le fil (Verlauf) | 14 | idem | E2 (mode Verlauf vérifié : `tables`) | non |
| E4 États de source | 12 | idem | E2, E3 | non |
| E5 Quartiers V2 réels | 24 | idem + `concept:v2_echte_daten_1217` | K posée, E2, E4 | non |
| E6 Centrale Autopilot | 10 | idem | E3, P1 posé, relevé mis à jour en E1 | non |
| E7 Droits (preuve) | 8 | — | E3, E5, E6 | non |
| E8 Retrait maquette | 20 | `planspiel:ohne_maquette_1218` | E5, E6 | non |
| E9 Recette + mesure | 10 | toutes (staging) | E1-E8 | non |
| E10 Allumage | 2 | — | E9 | non |
| **Total** | **113** | | | **aucune** |

Les estimations sont des ordres de grandeur pour une fenêtre qui connaît déjà le Planspiel ; elles ne comptent pas
l'attente des poses K et P1.

---

## F. CONTRÔLE DE COUVERTURE (honnête)

### F.1 `src/modules/planspiel1215/**` (PROD, 96 fichiers)

« oui » = lu ligne par ligne dans cette étude, lignes longues comprises (leur fin a été relue à part quand l'affichage
la coupait : `ablaeufe.js` l. 89, 236, 284 ; `laeuft.js` l. 225, 251, 316). « généré » = fichier produit par un script,
lu par sa structure (tête, clés, longueurs de lignes) ; ses **sources** sont lues en F.2. « données » = fixture JSON de
banc, lue par sa structure (clés, comptes) ou interrogée.

| Fichier(s) | Lignes | Lu en entier |
|---|---:|---|
| `host/PlanspielTor.jsx`, `appDaten.jsx`, `quellen.js`, `quellenLeser.js`, `leser.js`, `gestenBruecke.js`, `schalter.js`, `spaet.js`, `neuMalen.js`, `werte.js` | 175+100+77+188+61+296+30+7+12+44 | **oui** |
| `host/einstellen/Einstellen.jsx`, `README.md`, `steuerung.js` | 193+55+250 | **oui** |
| `host/vues/PlanspielVues.jsx`, `VuesInnen.jsx`, `filter.js`, `leser.js`, `stadt.js`, `schalter.js` | 14+91+84+76+13+13 | **oui** |
| `host/planspiel.gen.js` | 17 066 | **généré** (`scripts/planspiel-1215/app-bauen.mjs`) : structure ; c'est `docs/planspiel-1215/**` emballé, lu en F.2 |
| `lesen/ablaeufe.js`, `laeuft.js`, `signale.js`, `regelkreis.js`, `wasWaere.js`, `geschichten.js`, `fiche.js`, `hilfe/ficheSaeubern.js` | 311+354+432+439+300+608+411+87 | **oui** |
| `lesen/fiche.gen.json`, `lesen/ablaeufeV2_1216.gen.json` | 1 / 54 584 | **généré** : structure |
| `gesten/index.js`, `README.md`, `autonomie.js`, `fristen.js`, `netzSteuerung.js`, `rechte.js`, `selbst.js`, `soll.js`, `vertretung.js` | 93+36+80+77+77+24+59+170+61 | **oui** |
| `__tests__/planspiel-1215-garde/_garde.js`, `_regeln.js`, `_migrationsRegel.js` et les 8 bancs `garde-aus-octet`, `garde-cles`, `garde-ecran`, `garde-epingles`, `garde-lecteurs`, `garde-paie`, `garde-serveur`, `garde-serveur-temoin` | 135+187+42+99+29+80+43+61+40+65+28 | **oui** |
| `__tests__/fidelitaet/fidelitaet-a4-1217-pglite.test.js`, `__tests__/korrektur-1216/gleich-leitstand-1216.test.js`, `__tests__/pruefung/app-pruefung-1215.test.js` | 124+144+121 | **oui** |
| `__tests__/rechte-matrix/generieren.mjs`, `matrix.js`, `rechte-matrix-1215.test.js` | 10+124+290 | **oui** |
| `gesten/__tests__/` (10 bancs : autonomie ×2, autopilot-netz-a3, fristen, netz, selbst, soll ×2, tabelle, vertretung) | 86+122+122+71+85+71+93+153+99+58 | **oui** |
| `host/__tests__/planspiel-1215.test.jsx`, `planspiel-1215-sicherheit.test.js`, `planspiel-1215-browser.test.js`, `browser/planspiel.html`, `browser/planspiel.jsx` | 211+87+124+3+31 | **oui** |
| `host/einstellen/__tests__/` (3 bancs) et `host/vues/__tests__/` (2 bancs) | 328+112+162 / 192+55 | **oui** |
| `lesen/__tests__/` (8 bancs : ablaeufe, ablaeufe-v2-1216, fiche, geschichten, laeuft, regelkreis, signale, wasWaere) | 286+230+336+307+259+281+246+314 | **oui** |
| 12 fixtures JSON (`fonctions-serveur-6346443653.json`, `carte-prod-1215.json`, deux `aus-6346443653.json`, `serverRechte.json`, `maquette-soll.json`, deux `verboten-1215.json`, quatre `maquette-v23` / `laeuft.maquette-v23.json`) | — | **données** : structure ; `fonctions-serveur` interrogé (2 864 noms, 5 vérifiés le 18.12.), `serverRechte.json` résumé fonction par fonction |

### F.2 `docs/planspiel-1215/**` (PROD, 100 fichiers)

| Fichier(s) | Lu en entier |
|---|---|
| `adapter.js` (90), `plan.html` (41) | **oui** |
| `plan/p0-drei.js` (35), `p1-daten.js` (331), `p1a-korrektur.js` (77), `p1b-app.js` (248), `p2-motor.js` (176), `p3-karte.js` (638), `p4-blatt.js` (350), `p5-spiel.js` (428), `p6-seite.js` (334) | **oui** |
| `plan/plan.css` (530), `plan/plan-app.css` (119) | **oui** |
| `stadt/kern.js` (502), `stadt/schicht-zeit.js` (925), `stadt/schicht-wechsel.js` (361) | **oui** (la table `AUTO` de `schicht-wechsel.js` l. 109-218 est tirée de l'inventaire ; lue comme données) |
| `stadt/schicht-kern.js` (1 222), `schicht-kette.js` (939), `schicht-netz.js` (1 160) | **oui**, sauf les lignes **générées** de données : `schicht-kern.js` l. 13 (46 755 car., les 184 assistants) et l. 843 (4 282 car., lignes du catalogue) ; `schicht-netz.js` l. 19, 21, 23, 116 (titres, 183 Drähte, 67 Verhalten, Drähte → inventaire ; « generiert von scratchpad/netz/gen.py », l. 17) |
| `stadt/schicht-verbindung.js` (21) | **généré** (`verbindung.mjs`, l. 1) : l. 1-5 et 7-21 lues ; l. 6 = les 81 paires, données |
| `stadt/schicht-stell.js` (2), `stadt/motor-echt.gen.js` (9 132) | **généré** : structure |
| `korrektur-1216/INHALT.md` (188), `korrektur-1216/RAPPORT.md` (164), `design-1216/RAPPORT.md` (53), `finition/RAPPORT.md` (190) | **oui** |
| `finition/01…04-*.patch` (58+13+30+42) | **oui** |
| `rapports/O1…O10.md`, `O12.md` (11 fichiers, 1 009 lignes) | **oui** |
| `RECHTE-MATRIX.md` (176) | **généré** par `__tests__/rechte-matrix/generieren.mjs` + `matrix.js` (lus en entier, F.1) : l. 1-60 lues, le reste est la même table |
| `daten.json`, `stadt.json`, `element-motor.json`, `zahlen-register.json`, `katalog-1213.json`, `audit/*.json` (2), `stadt/*.json` (9 : `motor-*` ×5, `mitarbeiter-app`, `namen.gen`, `signale-app`, `schluessel.gen`), `korrektur-1216/registre.json`, `korrektur-1216/captures/**/*.json` (6) | **données** : structure (clés, `_quelle`, `_stand`, comptes) |
| images : `design-1216/*.jpg` (8), `finition/captures/*.png` (7), `korrektur-1216/captures/**/*.png` (20) | **images** : structure, dit ; une regardée (`finition/captures/prod-1440-hell.png`) |

### F.3 Les dossiers de `src/modules/**`

Les 83 dossiers de PROD sont rangés un par un dans une ligne de B.2 : voir **B.3** (83 / 83).

### F.4 Autres lectures de cette étude

Concept V2 en entier (C) ; `src/supabase.js:480-600` ; `src/lib/verlauf.js` (l. 1-25, 400-470, 1771-1782) ;
`src/lib/verlaufTabelle.js` (l. 1-80, 150-192, exports) ; `src/lib/verlaufGanzAus.js:10-15` ; `src/lib/rechte.js`
(exports, 205-220) ; `src/data/broadcast.js:78-106` ; `src/modules/zwillingZustand/echtzeit.js` (en entier),
`zustand.js` (exports), `laden.js:70-91` ; migrations `20261213730500_zwilling_echtzeit.sql` (en entier),
`20261103177500_h2_verlauf_lese_index.sql` (l. 117-252) ; K : `src/modules/v2/anschluss/{index,schalter,quellen,
signaleTor,signale,lesen,appStand,fingerabdruck,datenFehlen,neuberechnen,echt,assistent}.js`, `EchtAnsicht.jsx`,
`QuellenBand.jsx` (en entier) ; `v2/propagation/*.js` (en-têtes ; `dossier.js`, `ereignisse.js`, `sichtbarkeit.js`
identiques entre PROD et K, vérifié par `diff`). Ces fichiers hors Planspiel sont lus **pour ce que le jumeau en
utilise** (lignes citées) ; ils ne sont pas couverts par la consigne « lu en entier » du Planspiel.
Aucun fichier de paie ouvert.
