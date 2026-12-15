# VORARBEIT — ce que les agents d'avant ont laissé pour la maquette

Ce document résume, en mots simples, trois choses :

- **(a)** les consignes et les règles laissées par la propriétaire et par les agents précédents ;
- **(b)** ce que chaque dessin déjà fait montre, et chaque opération qu'il permet (fonction, fichier:ligne) ;
- **(c)** la liste des opérations et des réglages qu'une vue 2D doit offrir, avec l'origine des données.

Tous les chemins partent de `docs/planspiel-1215/`. Rien n'a été modifié dans ces fichiers : ce document est une lecture.
Le catalogue détaillé des réglages de cette zone est dans `stadt/einstellungen-3.json` (286 entrées).

Point de départ à connaître : **la 3D a été écartée par la propriétaire** (`stadt/PRUEFUNG.md` §0). Le dessin montré aujourd'hui est le dessin 2D `stadt/schicht-essenz.js`. Les couches 3D restent dans le dépôt, sans bouton. Leur contenu (données, gestes, scénarios) reste la matière à reprendre.

---

## (a) Consignes et règles laissées

### a.1 — Ce que la propriétaire veut (citations)

| # | Consigne | Fichier |
|---|---|---|
| 1 | « une ville en 3D… Tout est affiché, rien n'est caché, mais bien structuré. On comprend d'un regard. » | `stadt/AGENTEN.md` §1 |
| 2 | « TOUT reste affiché (consigne de la propriétaire) : la hiérarchie se lit par la TAILLE » | `stadt/kern.js:296` |
| 3 | « La Chefin a écarté la 3D ; elle n'est plus montrée » — la preuve se fait sur le dessin 2D | `stadt/PRUEFUNG.md` §0 |
| 4 | « décision de la propriétaire : pas de crème ni d'or » — un seul décor, graphite | `stadt/stadt.css:2`, `stadt/seite.js:313` |
| 5 | « UNE interaction à la fois, choisie par la personne, jouée avec la grammaire de la propriétaire » | `stadt/schicht-essenz.js` (en-tête) |
| 6 | « Auf Wunsch der Inhaberin herausgenommen » : certaines choses sont sorties du Planspiel et listées à part | `komponenten.js:335` (NichtImPlanspiel) |
| 7 | La note de la Personal-Entscheidung : l'axe « Notation » dans le classement reste éteint | `inventar/6-assistenten.md` (NO1) |
| 8 | Le chemin ne doit pas seulement se lire : il doit aussi servir à régler (souhait transmis par la coordination ; le premier pas existe : Blickwinkel « Einstellen ») | `stadt/schicht-essenz.js:508-604` |

### a.2 — La grammaire du dessin (à garder telle quelle)

Source : `BILDPLAN.md` (section « Règles ») et `stadt/AGENTEN.md` §4.

- lumière dorée = une heure ; train = un dossier ; lumière qui monte = un signal ;
- éclair bleu = une Störung ; carte qui vole = une décision envoyée à un profil ;
- main dorée = le jumeau agit seul ; gare qui pulse = l'Engpass ;
- transparent = estimé (« geschätzt ») ; pointillé = « noch nicht programmiert » ;
- gris = non mesuré, ou Lohn ; cadenas = garde-fou ; petit interrupteur = derrière une clé.

### a.3 — Règles fixes

| Règle | Fichier |
|---|---|
| Le code fait foi. Ce qui n'est pas programmé est en pointillé avec « noch nicht programmiert ». | `stadt/AGENTEN.md` §6 (avenant V9) |
| Lohn : gris, sans lien, jamais simulé, jamais réglable. « Lohn bleibt außen ». | `inventar/5-checkliste.md` partie 3 ; `BILDPLAN.md` |
| Les personnes sont comptées, jamais nommées. Profils = rôles. | `BILDPLAN.md` ; `inventar/5-checkliste.md` X-liste |
| « Std. », jamais « h ». Le retard d'un Ablauf reste en jours et en étapes, jamais en Std. | `inventar/5-checkliste.md` partie 5 (W01–W26) |
| Tutoiement (« du »). Mots simples. | `stadt/AGENTEN.md` §6 |
| Mots interdits sur les tuiles : Glied, Totzeit, Lücke, Regelkreis, Engpass, Quelle, Soll, Median, Beobachter. | `stadt/AGENTEN.md` §6 |
| Monde d'exercice W11 : 280,5 / 280,5 / 211,5 ; « 69 Std. zu prüfen », jamais une perte définitive. | `stadt/AGENTEN.md` §6 ; Korrektur 13 |
| Un chiffre dont la correction n'est pas finie s'écrit « wird korrigiert (Korrektur n) » — jamais un chiffre faux. | `inventar/7-ebenen-phasen.md` C5 |
| Chaque chiffre porte sa fenêtre de temps, sa base et son unité. Les chiffres de deux moteurs ne s'additionnent pas. | `stadt/kapitel-D.md` ch. 12 |
| Une simulation n'écrit rien. Si le résultat convient, le bouton du geste existant apparaît, avec les droits d'aujourd'hui. | `inventar.json` E-0626, E-0628 |
| Pas de moteur de faisabilité, pas de question « Auftrag annehmen? ». | `inventar/5-checkliste.md` X-liste |
| Clic en deux temps : 1er clic = le dedans de l'élément ; « Öffnen » = la fenêtre de l'app (écran, route, rôles, moteur), rien n'est exécuté. | `stadt/AGENTEN.md` §6 |
| « Kein Zugriff » quand le profil du regard n'a pas le droit (`A.zugriff`). | `stadt/AGENTEN.md` §6 ; `adapter.js` |
| Trois gestes sur chaque élément : « Warum? », « Und wenn? », « Verlauf ». | `stadt/AGENTEN.md` §6 |
| Clé unique `concept:planspiel_1215`. Éteinte = l'app d'aujourd'hui, à l'octet. Pas de migration, pas de nouvelle fonction serveur. | `inventar.json` E-0744 ; `5-checkliste.md` §13.9 |
| Toute clé éteinte = l'app d'hier. Dans l'exercice, on ne bascule aucune clé. | `inventar.json` E-0739…0743 |
| three.js jamais par CDN en production ; repli 2D « Stadtplan » ; 60 images/s, arrêt sous 30 pendant 2 s. | `BILDPLAN.md` « Intégration » |
| Budget : +150 objets au plus par couche. | `stadt/AGENTEN.md` §6 |
| Téléphone : pas de débordement à 390 px ni à 1440 px ; clavier (Entrée, Échap) et doigt. | `stadt/PRUEFUNG.md` §0 ; `stadt/seite.js:458` |
| Ne jamais faire `git add / commit / push` depuis un agent de dessin. | `stadt/AGENTEN.md` §6 |
| Lexoffice jamais automatique, à aucun niveau. `autopilot:geld_1214` reste éteint. | `inventar.json` E-0583, E-0589, A-19 |

### a.4 — Écarts connus que les agents ont signalés

| Écart | Fichier |
|---|---|
| 72 ou 73 modules ; 1019 clés lues par le code, le concept dit 1017. | `ECARTS.md` |
| Korrektur 11 « in Arbeit » ; 7, 10, 13, 14, 15 ouvertes. | `ECARTS.md` ; `inventar.json` PH-022…036 |
| État des 7 Anschlüsse : trois lectures différentes (inventaire, agent B, ECARTS). | `inventar.json` A-05 ; `stadt/kapitel-B.md` ch. 7 |
| Étapes d'Umsetzung 1–8 : l'inventaire et la couche Netz ne disent pas la même chose. | `inventar.json` PH-012…019 ; `stadt/kapitel-C.md` ch. 17 |
| « Wirkt nicht » après 3 mesures ou après 2 : à vérifier dans le code. | `inventar.json` A-14 |
| Le scénario `kette.montag0540` est à retirer ; « eine Meldung ohne Aktion » n'est pas caché dans le code. | `stadt/kapitel-D.md` |
| `A.gewicht` vaut null ; les vrais droits par compte manquent ; `ZEITPUNKTE` n'est branché sur aucun bouton. | `stadt/kapitel-E.md` « Fehlt » |
| 24 contrôles verts, plusieurs à moitié (◐). | `COUVERTURE.md` |
| 21 scénarios dans l'inventaire, 16 listés dans le dessin 2D. | `inventar.json` szenarien ; `stadt/schicht-essenz.js` |

---

## (b) Ce que chaque dessin montre, et ce qu'il laisse faire

### b.1 — Version 1 et 2 (pages plates, à la racine du dossier)

**`komponenten.js`** — toute la page en tuiles et en schémas. État global `S` (ligne 14).

| Ce qu'on voit | Opération offerte | Fonction, ligne |
|---|---|---|
| Tuiles de tête | lire | `KopfKacheln` 41 |
| Détail d'un maillon | ouvrir un maillon | `GliedDetail` 81 |
| Les 8 conditions | lire | `Bedingungen` 99 |
| Plan A (la Stunde) | zoom sur une Schicht | `PlanA` 111, `SchichtZoom` 142 |
| Plan B (l'organisation), Plan C (les choses) | changer de plan | `PlanB` 151, `PlanC` 187 |
| Vue Abläufe : 4 boîtes (Läuft gerade / Wartet auf dich / Probleme / Der Zwilling macht gerade) | **confirmer un rattachement** : bouton « Passt » → « Bestätigt ✓ », gardé dans localStorage `zps-bestaetigt` | `AblaeufeSicht` 197, clic 553 |
| 7 simulateurs (Frist, Plan, Abwesenheit, Baustelle, Ketten, Regler, Übung) | choisir un simulateur ; tableau « heute / simuliert » ; bouton du geste (« Frist einstellen », « Plan speichern », « Ersatz bestätigen », « Variante merken », « Kette starten », « Einstellung übernehmen ») **désactivé** : « in der Maquette ohne Wirkung » | `sims` 231, `UndWenn` 247 |
| Lundi matin en 6 pas | avancer pas à pas ; les pas non programmés le disent | `MontagMorgen` 275 |
| Capacités et organes | lire | `FaehigkeitenOrgane` 294 |
| Modules et répartition | lire | `ModuleVerteilung` 308 |
| Ce qui est sorti du Planspiel | lire | `NichtImPlanspiel` 335 |
| Ligne des regards : Ausnahmen / Mein Teil / Regler | changer de regard ; **choisir un profil** (`data-meinteil`) | `Sichtzeile` 346 |
| Schéma : niveaux Organisation / Abläufe und Netz / Dinge | modes « Jetzt », « Montagmorgen », « Und wenn …? » | `SchemaSektion` 380 |
| Carte | Netz / Abhängigkeiten (`data-karte`), frise ▶ (`data-schritt`), choix d'un chantier (`data-projekt`) | `KarteSektion` 467 |
| Schéma complet | regard + zoom Unternehmen / Projekt / Profil / Schicht | `PlanspielSchema` 510 ; clics 528–556 |

**`karte.js`** — la carte en SVG. `bezug` 126 (ce qui est lié à un élément), `svg` 171, `animieren` 257 (joue la frise), `zuhause` 269 (retour à la vue de départ).

**`schema.js`** — le schéma en couches. `PlanspielSchemaBau` 6, `PlanspielSchemaSVG` 89 (lumières et pastilles). Pas d'opération propre : il est piloté par `komponenten.js`.

**`stadt.js`** — premier plan de ville à plat. `svg` 73 ; bascule Netz / Abhängigkeiten (ligne 80).

**`zwilling.js`** — le jumeau comme modèle. `modell` 45, `bezug` 65, `svg` 114, `ZEITEN` 234 : deux moments, « Montag 16:00 → 17:00 » et « Montag 05:40 ».

**`seite.js` (racine)** — la page qui porte ces dessins. `inhalt` 27 : panneau avec « Öffnet in der App », « Rechnet », « Alles, was dazugehört ». `Zeitleiste` 76 : type de temps (`data-zeitart`), curseur, « Abspielen ». `spielen` 104 : 2,6 s par pas. `klick` 110. Échap ferme.

### b.2 — Le socle 3D (écarté, code conservé)

**`stadt/kern.js`** — les briques : `kennung` 56, `haus` 66, `gleis` 99, `lichter` 133, `zug` 142, `label` 152, `blitz` 161, `karte` 168, `hand` 175. Les gestes : `klick` 327, `hover` 333, `fokus` 349, `innenRahmen` 366, `zoom` 374, `fliegen` 382, `blick` 390, `effekte` 399, `ansicht` 415 (Netz / Abhängigkeiten), `ebenen` 422, `essenz` 436, `thema` 457, `innen` 469, `geist` 482 (la ville fantôme du « Und wenn? »).

**`stadt/seite.js`** — la page 3D et son plan 2D de repli.

| Ce qu'on voit | Opération offerte | Fonction, ligne |
|---|---|---|
| 10 couches (Kette & Bedingungen, Abläufe, Signale & Störungen, Verteilung, Autonomie, Fristen, Organe & Anschlüsse, Module, Lernen, Umsetzung) | allumer / éteindre une couche ; « Alle » ; « Die ersten 4 » | `EBENEN` 14, `ecke` 314, `ebenenAnwenden` 415 |
| 4 vitesses (Unternehmen/Monat, Projekt/Woche, Profil/Tag, Schicht/Stunde) | zoomer ; « ↓ Soll » montre que chaque vitesse fixe le Soll de la suivante | `ZOOM` 33, `zoomKnoepfe` 309 |
| 3 plans (« Die Stunde », « Die Organisation », « Die Dinge ») | changer de plan | `PLAN` 37, `steuer` 303 |
| Regards (Leitstand, Mein Zwilling, Regler, Einstellung) ; « Du siehst als: » | changer de regard, donc de profil | `BLICKE_STD` 34, `blickSetzen` 417 |
| 3D-Stadt / Stadtplan ; Netz / Abhängigkeiten | changer de rendu et de vue | `steuer` 303–306 |
| Un élément | 1er clic = le dedans ; retour d'un cran par Échap, clic dans le vide ou ← | `klick` 430, `zurueck` 214 |
| Le dedans | « Öffnen » : écran, route, rôles, moteur ; ou « Kein Zugriff » | `oeffnenTeil` 108, `oeffne` 200 |
| Menu de l'élément | « Warum? », « Und wenn? », « Verlauf » | `gesteTeil` 119, `geste` 230, `menuAuf` 256 |
| Frise du temps | curseur (−1 = maintenant, pas de 1) ; « Abspielen » / « Anhalten » ; 2,8 s par pas | `zeitAnwenden` 273, `Zeitleiste` 278, `spielen` 287 |
| Visite guidée | Weiter / Zurück / Von vorn | `rundgangZeigen` 170, `rundgangSchritt` 180 |
| Tableau (matrice) | lire une ligne, l'élément s'allume | `matrix` 376 |
| Survol d'un levier | tout ce qu'il touche s'allume, sans rien changer | `vorschau` 382, `tipZeigen` 360 |
| Plan 2D de repli | même contenu, à plat | `planSvg` 327 |
| Clavier | Entrée, Échap, flèches | `tasten` 458 |

### b.3 — Les couches 3D (chacune : `ZS.schicht({…})`)

| Couche | Ce qu'elle montre | Opérations (fonction : ligne) | Scénarios |
|---|---|---|---|
| `stadt/schicht-kern.js` (schicht 1221) | la chaîne de 7 maillons, les 8 conditions, la tour, la boucle de réglage | `info` 250, `bezug` 384, `warum` 1045, `verlauf` 1065, `undWenn` 1075, `innen` 1082 | — |
| `stadt/schicht-kette.js` (938) | les gares, les profils, les conditions, les trains (dossiers) | `warum` 722, `verlauf` 739, `undWenn` 749, `innenGare` 762, `innenProfil` 787, `innenBed` 825, `innen` 832, `bezug` 903 | `kette.montag1600` 913, `kette.vertretung` 925, `kette.wochenplan` 931 |
| `stadt/schicht-netz.js` (295) | les 53 Abläufe, les signaux, les Störungen, l'escalade, les étapes d'Umsetzung | `warum` 871, `verlauf` 887, `undWenn` 906, `innen` 918, `bezug` 1013, `info` 1084 | `netz.ereignisse` 969, `netz.unfall` 983, `netz.waswaere` 994, `netz.eskalation` 999 |
| `stadt/schicht-zeit.js` (924) | les 4 vitesses, les fenêtres de temps, les 7 simulateurs (`SIM` 75), les regards (`BLICKE` 741), les points de la frise (`ZEITPUNKTE` 752) | `Z.TEMPO` 760, `Z.matrixZeile` 762, `Z.reglerZiel` 763, `warum` 885, `verlauf` 895, `undWenn` 901, `innen` 909 | `zeit.rueckblick4` 519, `montag` 776, `blicke` 777, `s011` 784, `s015` 787, `s017` 792, `s019` 795, `s021` 799 |
| `stadt/schicht-wechsel.js` (269) | 166 interactions entre éléments (registre `motor-wechsel.json`) | `bezug` ; scénario `warum` 353 | `warum` |
| `stadt/schicht-verbindung.js` (9) | 81 interactions de l'inventaire, reliées dans les deux sens ; visibles dans « Abhängigkeiten ». Fichier généré par `scripts/planspiel-1215/verbindung.mjs` | `bezug` | — |

Réglages que ces couches portaient déjà, comme données : les 9 fenêtres de chiffres (`schicht-zeit.js:53`), les constantes `C` (retour 12 semaines, avance 4, historique 26, fraîcheur 24 Std., horizon 365 jours, apprentissage 4 semaines, facteur 0,5–1,5), les 7 simulateurs avec leur écran, leur rôle et leur état.

### b.4 — Le dessin 2D actuel : `stadt/schicht-essenz.js`

C'est le dessin montré. Preuve de couverture dans `stadt/PRUEFUNG.md` §0 : 914/914 éléments, 706/706 interactions, 21 scénarios, 0 erreur console.

| Ce qu'on voit | Opération offerte | Fonction, ligne |
|---|---|---|
| 10 angles de vue : Stunden, Störungen, Abläufe, Zwilling handelt, Mein Zwilling, Signale, Szenarien, **Einstellen**, Alles, Regelkreis | choisir un angle (`data-bw`) | `BW` 444, `blickwinkel` 456 |
| La surface | un seul gestionnaire de clic : événement (`data-ev`), Ablauf (`data-abl`), chaîne (`data-kette`), Stunden (`data-stunden`), boucle (`data-rk`), profil (`data-prof`), scénario (`data-szen2`), signal (`data-sig`), geste warum / verlauf / undwenn (`data-geste`), lecteur ja / nein / weiter / zurueck / auto / zu (`data-sp`), liens (`data-links`), dedans (`data-innen`) | `oberflaeche` 457 |
| Un scénario | démarrer, arrêter, pas à pas, automatique | `starten` 439, `beenden` 440 |
| **Angle « Einstellen »** : chaque réglage du moteur à sa place dans l'image | ouvrir un réglage, changer la valeur, voir ce qui suit, enregistrer, revenir | `stellKatalog` 508, `stPruefen` 548, `stFolgen` 556, `stBild` 557, `stSpeichern` 565, `stZurueck` 570, `stPanel` 571, `stKlick` 590, `stOeffnen` 604 |
| « Alles » : la liste de tous les éléments | chercher, filtrer par domaine et famille, ouvrir le schéma d'un élément | `allesListe` 628, `innen` 717 |
| La ville entière | vue d'ensemble | `ganzeStadt` 750 |

Le catalogue `stellKatalog` existe donc déjà. Forme d'une ligne : `{k, g, n, e, s, min, max, st, art, ort, wirkt, code, inv, regel}`. Les valeurs changées vont dans `Z.MOTOR`, gardé dans localStorage `planspiel-motor-1215`. Il couvre : le Soll par gare (g1–g7, g1 et g6 fermés), les Fristen, la Selbstständigkeit (Lohn fermé), l'Autopilot par domaine (Geld fermé), le moteur du Netz (Einspruch 24 Std., Stufe max 3, plafonds, seuil 0–168 Std., Testmodus, Pause), la Vertretung, les 11 règles de répartition (fermées), les Schalter (fermés).

**Il ne couvre pas encore** : les assistants, les 7 Anschlüsse, les modules et leurs Verhalten, le temps (zoom, fenêtres, lecture), les plans et les regards, les simulateurs uw.1…uw.7 avec leurs entrées, les Korrekturen, l'Umsetzung. C'est le contenu de `stadt/einstellungen-3.json`.

---

## (c) Opérations et réglages qu'une vue 2D doit offrir

Une ligne par besoin. « Existe » = déjà dans un dessin précédent. La source dit d'où viennent les données.

### c.1 — Se déplacer et regarder

| Opération | Existe dans | Source des données |
|---|---|---|
| Choisir l'angle de vue (10 angles) | 2D `schicht-essenz.js:456` | `stadt/schicht-essenz.js` BW |
| Choisir le plan A / B / C | V1 `komponenten.js:111-187`, 3D `seite.js:37` | `inventar.json` E-0747 |
| Choisir le regard : Leitstand, Mein Zwilling, Regler, Einstellung | 3D `seite.js:417` | `stadt/schicht-zeit.js:741` ; `kapitel-D.md` ch. 15 |
| Choisir le profil de « Mein Zwilling » (rôles, jamais des personnes) | V1 `komponenten.js:348` | `listen.json`, `adapter.js` |
| Zoomer sur 4 vitesses, avec « ↓ Soll » | 3D `seite.js:309` | `motor-zeit.json` zeit.v.*, `inventar.json` EB-01 |
| Choisir un chantier d'exercice (A, B, C, inventés) | V1 `komponenten.js:488` | `motor-zeit.json` zeit.zoom.projekt |
| Basculer Netz / Abhängigkeiten | V1, 3D `kern.js:415` | `stadt/schicht-verbindung.js` (81 liens), `motor-wechsel.json` (166) |
| Allumer / éteindre les 10 couches ; « Alle » ; « Die ersten 4 » | 3D `seite.js:314` | `stadt/seite.js:14` |
| Chercher un élément parmi les 914 | 2D `schicht-essenz.js:628` | `inventar.json` elemente |

### c.2 — Agir sur un élément

| Opération | Existe dans | Source des données |
|---|---|---|
| Ouvrir le dedans d'un élément ; revenir d'un cran | 3D `seite.js:430`, 2D `innen` 717 | couches `innen()` |
| « Öffnen » : écran, route, rôles, moteur ; « Kein Zugriff » sinon | 3D `seite.js:108,200` | `motor-*.json`, `adapter.js` (zugriff) |
| « Warum? » : la chaîne des causes | toutes les couches | `warum()` des couches ; app `etape5/gesten.js` |
| « Und wenn? » : ouvre le simulateur qui existe pour cette question | toutes les couches, `kern.js:482` | `motor-zeit.json` uw.* |
| « Verlauf » : le fil de l'objet | toutes les couches | `verlauf()` des couches |
| Voir l'effet d'un levier avant de le toucher | 3D `seite.js:382` | `inventar.json` E-0667 |
| Confirmer le rattachement d'un Ablauf (« Passt » → « Bestätigt ✓ ») | V1 `komponenten.js:221` | `listen.json#rattachement`, `inventar.json` I-0222 |

### c.3 — Le temps

| Opération | Existe dans | Source des données |
|---|---|---|
| Zeitregler : Vorwoche / Diese Woche / Nächste Woche | donnée dans `schicht-zeit.js`, pas de bouton | `src/modules/zwillingRegler/leitstand/ausnahmen.js:146` |
| Choisir une semaine libre, de −12 à +4 | donnée seulement | `src/modules/zwillingRegler/q6/zeitraum.js:10-11` |
| Horizon de la Vorschau : 30 jours, de 1 à 365 | donnée seulement | `src/lib/vorschauAblauf.js:160-175` |
| Vorlauf des conditions : 28 jours, de 1 à 90 | 2D `stellKatalog` | `leitstand/fristenWirken.js:171-177` |
| Fraîcheur d'une mesure : 24 Std. | 2D `stellKatalog` | `stundenKette.js` |
| Montrer la fenêtre de chaque chiffre (9 fenêtres, non réglables) | 3D `schicht-zeit.js:53` | `zahlen-register.json` |
| Curseur de pas, Abspielen / Anhalten | V1 `seite.js:76`, 3D `stadt/seite.js:278`, 2D `data-sp` | scénarios des couches |
| Choisir un scénario (21 dans l'inventaire) | 2D angle « Szenarien » | `inventar.json` szenarien S-001…S-021 |
| ▶ Lundi 05:40 → 05:52, en 6 pas | V1 `komponenten.js:275`, 3D `schicht-zeit.js:776` | `kapitel-D.md` ch. 16 |
| Points de la frise (Vorwoche, Rückblick, Woche, nächste, Montag) | donnée `schicht-zeit.js:752`, **non branchée** | `kapitel-E.md` « Fehlt » |
| La 5e boucle : accepter ou refuser le nouveau Soll du mois (facteur 0,5–1,5) | donnée seulement | `leitstand/lernen.js`, `q5t7/tempo.js` |

### c.4 — Les simulateurs « Und wenn? »

| Opération | Entrées à offrir | Source des données |
|---|---|---|
| uw.1 Wochenplan | la semaine ; une personne « sans » ; un point à remplacer ; une pondération propre | `src/lib/planung/wochenLots.js:89-220` |
| uw.2 Vergleich | 6 sortes (Personal fällt aus, Baustelle fällt aus, Büro fehlt, Funktion im Ablauf fehlt, Fahrgemeinschaft, Machbarkeit der Woche) + Frist (jusqu'à 20) + Neue Baustelle ; A à côté de B | `leitstand/simulator.js:28-35` |
| uw.3 Ersatz-Simulation | un Ausfall ; 3 candidats au plus | `src/modules/ketten/components/ErsatzSimulation.jsx` |
| uw.4 Fahrgemeinschaft A–D | un trajet ; 4 niveaux de détour (streng, standard, locker, groß) | `src/modules/fahrgemeinschaft/szenarien.js:39-46` |
| uw.5 Einstellung testen | sorte (Frist, Träger, Stufe, Eskalation) ; Frist 0–30 jours ouvrés ; motif de 3 à 300 signes | `src/modules/tagesbericht/rejeuReglage.js:34-41` |
| uw.6 Was wäre, wenn? Netz | « Jemand fällt aus » (fonction, dès le jour 0–60, durée 1–60, départ 10) ; « Ein Ereignis passiert » (événement, jour 0–60) ; « Mehr Arbeit » (Ablauf, nombre 1–50) | `src/modules/tagesbericht/wasWaere.js:25-60` |
| uw.7 Übungswelt | exercice / réel ; tout se joue, rien ne se reprend | `leitstand/uebungswelt.js` |
| « Was wäre wenn? » dans la bande d'un module | 4 sortes ; absent des 4 écrans Lohn | `etape5/wasWaereJeAnsicht.js:20-29` |
| Übernehmen (bouton du geste existant) | n'apparaît que si le résultat convient ; sans effet dans la maquette | `inventar.json` E-0626, E-0628 ; `komponenten.js:231` |
| Montrer les refus exacts | « Nur simuliert — nichts wird geändert. », « Seit dem Durchspielen hat sich die Grundlage geändert — bitte neu durchspielen. », « Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen. » | `etape7/stand.js:13-23`, `simulator.js:229` |

### c.5 — Réglages du moteur

| Opération | Existe dans | Source des données |
|---|---|---|
| Soll par gare, Fristen, Selbstständigkeit, Autopilot, moteur du Netz, Vertretung | 2D `stellKatalog` 508–546 | `stadt/schicht-essenz.js` |
| Stufen 0–3 du Netz ; « Alles auf Stufe 3 außer Lohn » ; Pause / Fortsetzen | partiel dans `stellKatalog` | `src/modules/tagesbericht/pauseFragt.js:24-36` |
| Réglage d'un signal : canal (Glocke, Sammelmeldung, still), repos, seuil, escalade 1–4 niveaux | absent | `src/modules/tagesbericht/signalKanal.js` ; `inventar.json` E-0391…0400 |
| Stratégie de planification (7 choix) | absent | `src/modules/einsatzsteuerung/logic.js:4144` |
| Assistants derrière une clé (allumé / éteint, sans montrer l'état réel) | absent | `inventar.json` assistenten (184) ; `inventar/6-assistenten.md` |
| Gestes des assistants : Josan (18 ordres), Dauerauftrag, Veille, « Hebel starten », « Vertretung setzen », « Plan senden », etc. | absent | `inventar/6-assistenten.md` tableau A |
| Les 7 Anschlüsse (plein / moitié / pointillé) | 3D couche organes | `stadt/kapitel-B.md` ch. 7 ; `inventar.json` E-0639…0645 |
| Bande du jumeau sous chaque module ; les 6 gestes | 3D couche modules | `inventar.json` E-0665, E-0666 |
| Verhalten : registre de 67, dont 3 derrière une clé propre | absent | `src/modules/zwillingRegler/verhalten/register.js` ; `inventar.json` E-0669…0738 |
| Korrekturen 1–15 : état, jamais un chiffre faux | 3D couche Netz (partiel) | `inventar.json` PH-022…036 |
| Umsetzung : étapes 1–8, étapes du Netz 0–8, « später » en pointillé | 3D couche Netz | `inventar.json` PH-012…070 ; `kapitel-C.md` ch. 17 |
| Schalter : par catégorie seulement, toujours fermés | 2D `stellKatalog` (fermé) | `inventar.json` schalter (183 noms), E-0739…0744 |
| Lohn : partout gris, cadenas, sans lien | tous les dessins | `inventar/5-checkliste.md` |

### c.6 — Ce qui manque encore pour que le chemin soit un vrai instrument de réglage

1. Relier `stellKatalog` (2D) aux entrées de `einstellungen-3.json` : même clé, même contrôle des bornes, même texte de refus.
2. Donner un lieu dans l'image à chaque groupe absent : assistants, Anschlüsse, Verhalten, temps, simulateurs.
3. Brancher `ZEITPUNKTE` et le Zeitregler sur de vrais boutons.
4. Montrer, pour chaque réglage, qui a le droit (rôle) et le refus exact quand ce n'est pas permis.
5. Dire clairement ce qui est fermé (Lohn, Geld/Lexoffice, Schalter, règles de répartition) et pourquoi.
6. Ne jamais afficher l'état réel d'une clé en production : il n'est pas lisible dans le dépôt.
