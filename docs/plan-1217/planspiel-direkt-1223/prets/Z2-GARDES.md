# Tête B, état du 24.12. (c4/next-tout-1223 @ f24afb2d1cf)

Contient la production b0fc4a154d08, les suites de COORD4 (abad7f0c93c, ee74bfef6aa), K7 (d87ecf7f6e2, 2a9bff2f406), K11 (252a83ac0e6) et S1 (c2126a22656, relu BON par C4-ABNAHME-2). Clés et migrations : `TETE-B-1224.md`.

**À ne pas poser, à ne pas allumer :** 20261223540100 et 520400 touchent l'argent, le Chef les lit d'abord ; 674000 et 150700 aussi restent dehors. Les quatre sont absentes de la tête.

- Code de l'app identique à 605e7f4762e ; après, seulement des tests, des listes de gardes et des registres.
- Construit sur 605e7f4762e, sans erreur. Ouvert : Lage chefin 360 et 1440, Einsatzleitung 768, plan du Mitarbeiter 360 : aucune erreur de l'app.
- En-tête, bande, menu et barre du bas contre la production (360 pour quatre profils, 768 pour QM) : style et position identiques ; seuls des compteurs diffèrent. chefin, Einsatzleitung et Verwaltung à 768 : mesurés sur c7af9f9dafa, pas sur ce sha.
- Bancs ciblés : 548 fichiers, 4 rouges, corrigés et verts rejoués seuls.
- Série entière en six parties, jouée sur dfdd284a4a0 et **pas** sur ce sha : partie 1 finie (1882 fichiers, 5 rouges corrigés), partie 2 en cours ; K11 3 et 4, P1 5 et 6.
- Bancs PGlite des migrations neuves (27 fichiers, en local, données inventées) : en cours. 530000 n'a pas de banc à son nom.
- Pas fait : LAUF-4 `liens`, à refaire par MA-2 quand le sha ne bouge plus.
- `liens-format` : le registre LAUF-4 fait 18,17 Mo pour une borne de 20 : à surveiller.
- Non joués : 431 bancs « à serveur » (interdits, ils pourraient toucher un vrai serveur).

# Z2 · Gardes de la tête Zwilling et Josan (compte 4, 23.12.)

Suite entière en 12 parts, UTC, sur `ac211e4a39d`. Z2 : parts 1 à 8. S2 : parts 9 à 12. Comparaison : production `630a1ddafe2`. Les 12 parts sont finies.

## h99 · 23.12.2026, soir : c4/app-gesamt-1223 @ 1c4424d65ad (Z1 la réunit dans c4/h99-konto-1223)
- **Base** : h97b 3e990376b56 (production), c2/h97b-rouges-1223 @ 8264e5fe3b5, bancs de K7 cb460d2aabe.
- **À poser** : 20261223635000 seule. Sorties de h99 : 520400 (le Chef doit la lire d'abord), 652000 (inutile, 181000 est corrigée), 150700 (droit du Sakra, refusé).
- **Vu dans Chromium**, données inventées : Geschäftsführung 360 et 1440, Einsatzleitung 768, Mitarbeiter 360 ; aucune erreur de page. Lage, trois clés éteintes : comme la production ; seul le nombre de Schritte passe de 1395 à 1393 (étape comptée en double).
- **Joués** : 1056 fichiers sur f5824bffbae (528 chez K7) ; les rouges rejoués sur la tête neuve.
- **Rouge connu, pareil en production** : pont-projekte. Avec « Art des Auftrags » au 7e pas, la fin de « Projekt aufsetzen » n'est plus annoncée. Vrai défaut ; réparation de P1 dans la version d'après.
- **NON JOUÉS : 42 fichiers** de la liste « serveur sans bouchon » (scripts/serveur-ausschluss-1219.json). Ils pourraient toucher un vrai serveur ; COORD4 a dit de ne pas les lancer :
  - `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js`
  - `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx`
  - `src/__tests__/design.klassen-existieren.test.js`
  - `src/__tests__/einsatz-ruhig-1215/einsatz-ruhig-1215.test.jsx`
  - `src/__tests__/gewohnheit-ruhig-1215/gewohnheit-ruhig-1215.test.jsx`
  - `src/__tests__/hotfix-wochenplan-1215/hotfix-wochenplan-1215.test.jsx`
  - `src/__tests__/lauf4/anc-decision-a-racines.test.js`
  - `src/__tests__/lauf4/banc-jourjeu.test.js`
  - `src/__tests__/lauf4/basis-kandidaten.test.js`
  - `src/__tests__/lauf4/ecran-ankren-lecteur.test.js`
  - `src/__tests__/lauf4/ecran-befehle.test.js`
  - `src/__tests__/lauf4/ecran-bloc.test.js`
  - `src/__tests__/lauf4/ecran-jours-murs.test.js`
  - `src/__tests__/lauf4/ecran-konten.test.js`
  - `src/__tests__/lauf4/ecran-kopie.test.js`
  - `src/__tests__/lauf4/ecran-leseplan.test.js`
  - `src/__tests__/lauf4/ecran-liste.test.js`
  - `src/__tests__/lauf4/ecran-netz.test.js`
  - `src/__tests__/lauf4/ecran-p5.test.js`
  - `src/__tests__/lauf4/ecran-probe.test.js`
  - `src/__tests__/lauf4/ecran-pruefen.test.js`
  - `src/__tests__/lauf4/ecran-rezepte.test.js`
  - `src/__tests__/lauf4/ecran-schirmnamen.test.js`
  - `src/__tests__/lauf4/ecran-schritte.test.js`
  - `src/__tests__/lauf4/ecran-sitzung-neu.test.js`
  - `src/__tests__/lauf4/ecran-spieler.test.js`
  - `src/__tests__/lauf4/ext34-ln-ruecknahme-monat-zu-hat-rezept.test.js`
  - `src/__tests__/lauf4/joubar.test.js`
  - `src/__tests__/lauf4/k16-partage-jouables.test.js`
  - `src/__tests__/lauf4/portes-menage.test.js`
  - `src/__tests__/lauf4/profile.test.js`
  - `src/__tests__/perf-porte-1114/porte-rendu.test.js`
  - `src/__tests__/rev-mateam-1111/p007-team-ma-browser.test.js`
  - `src/__tests__/uhrzeit-lesen-1215/uhrzeit-lesen-1215.test.jsx`
  - `src/modules/planspiel1215/host/plan1222/bild/__tests__/stadt-1222-browser.test.js`
  - `src/modules/zwillingRegler/__tests__/kette-im-leitstand-1214-browser.test.js`
  - `src/modules/zwillingRegler/__tests__/kette-kopf-1215-browser.test.js`
  - `src/modules/zwillingRegler/leitstand/__tests__/hotfix-schnell-1214/schnell-1214-browser.test.js`
  - `src/modules/zwillingRegler/messung/__tests__/messung-alles-1213.test.jsx`
  - `src/modules/zwillingRegler/premium/__tests__/browser/band-premium-breite-1219-browser.test.js`
  - `src/modules/zwillingRegler/premium/__tests__/browser/band-premium-reste-1214-browser.test.js`
  - `src/modules/zwillingRegler/selbst/__tests__/selbst-wahl-browser.test.js`

## Paquets
| Branche | Contenu | État |
|---|---|---|
| `c4/tete-gardes-1223` @ ac211e4a39d | 19 rouges de la première liste, registres | réuni |
| `c4/tete-gardes-2-1223` @ ea6988b5524 | porte Mitarbeiter de Josan, « Senden », ligne de Josan au téléphone, liste NACH et son script | réuni |
| `c4/tete-gardes-3-1223` @ 2f9419718e6 | classe propre dans l'écran Lohn, deux bancs de la ville, `leihe.js` nommé comme dans h96h | réuni |
| `c4/tete-gardes-5-1223` @ d5581d6aa6c | chaîne lauf4, fiche de `mehrleistungWiederOeffnen` | réuni ; suite en cours sur la tête h96k |
| `c4/tete-gardes-6-1223` @ 731ce9d76f3 | entete-alle-1058-c (13 ajouts de la Projektierung nommés mot pour mot), kern-seite (trois clés) | réuni |
| `c4/sperre-worte-1223` @ 25b5d85382b | « ohne Sperre kein Blockieren », registres du Lohn, D1, D2, D5, catalogue des Abläufe | réuni |
| `c4/app-gesamt-1223` @ 2a344601f4a | la version réunie (app entière, Zwilling, Smart, h97c) : voir la dernière section | branche commune avec COORD4 |

Après chaque réunion qui apporte une migration : `node scripts/nach-vollstaendig-1223.mjs`.

## Encore rouge, aussi en production
- `dossier-warum-1219` ④ : 36 lignes de `src/styles.js` (lots CSS-SOCLE 1, 3, 4, 5). Rouge aussi sur h96h (c0a636e28fb). Le banc compare à la branche d'essai, restée à h93c. À trancher par CSS-BUERO ou COORD2 : nommer ces lignes, ou avancer la branche d'essai.
- `p057-lohn-kommunikation` ③ : cause trouvée. La construction du banc n'avait pas de clé Push : l'app répondait « kein_schluessel » et cachait le bandeau à raison. Pas un défaut de l'app. Déjà corrigé dans les deux bancs (35495254f41, clé factice) ; pas rejoué ici, le banc passe par PGlite.
- `garde-p015` « LE CAS RÉEL » : voir dessous.

## garde-p015 : ce qu'elle exige, et la correction proposée
Elle lit l'environnement du processus qui la joue. Elle veut les cinq proxys sur le piège local (`http://127.0.0.1:<port>`), `NODE_USE_ENV_PROXY=1` et aucune vraie variable Supabase. Seul `scripts/profils-1111/lanceur-sur.sh` pose cela. Donc rouge dans toute suite lancée normalement, sans défaut de l'app. Sous le lanceur : 23/23, 0 tentative sortante.
Proposition : `Z2-garde-p015.patch` (à côté). Le banc lance lui-même un enfant sous le vrai lanceur : il doit passer. Le même enfant sans le lanceur doit être refusé. La garde et les deux bancs navigateur ne changent pas. Essayé dans une suite normale : 23/23.

## Pas joué
- `vertretung-pglite` : d'abord laissé de côté (ordre n° 46). COORD4 a permis les bancs PGlite le 23.12. à 19:45 UTC, en local, avec des données inventées, jamais la vraie base.
- Bancs navigateur : la version de Chromium demandée (1248) manque sur ma machine, joués avec la 1243.

## 23.12, 13:35 UTC
- Paquet 5b en cours : titre du bouton « Senden » (audit-knopf), k713, registre des liens (lauf4). Le balayage des portes (gate-sweep.json) n'y est **pas** refait : la porte neuve de P3, `mehrleistungWiederOeffnen`, n'a pas de fiche dans `scripts/v10/lauf4/kontrollen.mjs`, et le refaire fait tomber une vingtaine de bancs. Dit à P1.
- ma-optionen (App.jsx touché puis rendu) : P1 sait quel fichier prendre (764f9de3b93).

## 23.12, 15:00 UTC : les rouges restants, un par un
| Banc | Production 630a1ddafe2 | Pourquoi, et à qui |
|---|---|---|
| `garde-p015` | rouge | veut son lanceur ; correction proposée ci-dessus, COORD2 |
| `dossier-warum-1219` ④ | rouge | lignes de style des lots CSS ; COORD2 |
| `p057-lohn-kommunikation` ③ | rouge | la construction du banc sans clé Push ; corrigé dans 35495254f41 |
| `verw-c-sondes`, `dossier-audit-1219-lot2` | rouge | liés à l'environnement, pas à nos lots |
| `worker-profil` (7 cas) | absent ; rouge sur h96k 58eb38969ba | le faux supabase du test n'a pas de `rest.url`, que `motor.js:32` lit ; COORD2 |
| `r355` | variables de staging absentes ici | pas un défaut de l'app |
| `d1-dissection`, `d2-banc` : preuve de lecture | D2 rouge, D1 vert | des fichiers changés sont à relire ; proposé : une seule fois, sur la tête finale |
| bancs PGlite | refusés | ordre n° 46 de COORD2, non contourné |
| Lents seulement quand la machine est chargée : `waechter-bank`, `register-spalten`, `zwilling-lernen-komplett`, `app-kopplung`, `c8-kaskade` ③ | verts ou lents aussi | un délai dépassé, pas un résultat faux |

`liens-format` : délai dépassé en série, pas encore rejoué seul.

## 23.12, 16:25 UTC : la version réunie, `c4/app-gesamt-1223` @ 2a344601f4a
- Construction verte. Dissection D1 et D2 : lecture prouvée sur tout le périmètre (27 fichiers neufs lus en entier), 53 sur 53. Chaîne lauf4, gate-sweep, catalogue, registres, liste PGlite refaits.
- App.jsx, `styles.js`, AkteAnsicht, ProjektierungBereich, DispoFaden et la Lage sont de nouveau comparés à leur base, chaque ajout nommé mot pour mot. 21 fichiers de bancs rejoués : 322 cas verts ; le dernier rouge (document de couverture de la loi) est refait depuis par la chaîne, son banc est dans la série en cours.
- Vraies corrections de code : trois montants des réponses passent par `euro()` au lieu d'être composés à la main ; `flex-zeilen` ne lit plus la copie provisoire d'un autre banc.
- `lohn-schirm` : empreinte refaite. Comparé balise par balise à la production h96k : « 5 Leistungsnachweise fehlen », le mois en toutes lettres et la ponctuation allemande des aides. Aucun montant, aucune heure.
- `ma-optionen` juge chaque commit de l'histoire. Une nouvelle fusion en conflit dans App.jsx se nomme dans `src/__tests__/c2-parcours-1222/_commitsApp1223.js`.
- En cours : la série complète des bancs à listes nommées, lauf4 et modules, sur 3e0e8c03de1.

## 23.12, 18:15 UTC : la réunion c638ec8f1d7, puis `c4/app-gesamt-1223` @ 367ea6fcb8e
- Construction verte. Dissection : 734 fichiers sur 734 lus. Chaîne lauf4 jouée en entier, balayage des portes, couverture de la loi, catalogues, pont et V8 refaits.
- `ereignisse` : le banc attendait deux points pour une chose et son préavis ; A1 a voulu un seul. Banc aligné, raison écrite.
- `dossier-warum-1219` ④ : App.jsx et `AssistentFrage.jsx` sont comparés en entier au point de départ, après retrait des ajouts nommés. Vert, les lignes de `styles.js` aussi.
- `ueberwachung-r8`, `prognose-basen-1220`, `entete-alle-1058-c`, `dossier-audit-1219-lot2` : ajouts de A1, A3 et A6 nommés mot pour mot.
- `entete-alle-1058-c`, Lage : le délai de 20 s tombait sur la préparation des fichiers, pas sur l'écran. La Lage dépend de 1383 fichiers (production : 996). La préparation se fait avant le chronomètre.
- En cours : la série complète, 1902 bancs en treize tranches.

## 23.12, 19:35 UTC : h98 réunie, `c4/app-gesamt-1223` @ 35c9666cbdb
- Six tranches de la série sur treize sont jouées (853 fichiers de bancs, tous les bancs à listes nommées compris). Chaque rouge est expliqué et corrigé ; rejoués seuls, ces bancs sont verts.
- Ajouts voulus, nommés mot pour mot : « Leitwerk » à la place de « Planspiel » (ordre du Chef), la condition de Mein Zwilling, les droits de ReglerSeite, la règle CSS du Faden, six lignes de la porte de connexion, trois fusions et deux commits d'App.jsx.
- Au démarrage : 0,35 Mo de moins (brut). La mesure du repos d'une Schicht demandée et la lecture d'une date n'emmènent plus la connaissance de Josan.
- Les bancs qui posent une copie provisoire dans `src` lui donnent un nom qui commence par un point. Avant, un balayage joué au même moment tombait dessus.
- Quatre balayages entiers de l'app ont un délai de 90 s, écrit avec la mesure (22 à 38 s quand quatre bancs tournent).
- Pas encore fait sur cette tête : la chaîne lauf4 et les tranches 7 à 13.
