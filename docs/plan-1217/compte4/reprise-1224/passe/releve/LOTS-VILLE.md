# LOTS-VILLE · tout son passé · 24.12.2026

Première trace 23.12. 14:55, dernière 24.12. 10:04. 109 travaux de code : 36 en ligne dans h176, 5 en ligne sous un autre numéro, 68 pas en ligne. 44 réunions de versions, 8 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### LOTS-VILLE — reprise (24.12.2026, arrêt demandé par COORD2 au nom du Chef)

**Mission** : réunir la ville (« Digitaler Zwilling ») et tous ses lots pour la production. Page = source ; app = page construite + écrans. COORD2 seule met en ligne. Aucun lot ne doit se perdre.

#### Où tout est (poussé)
| Quoi | Branche | sha |
|---|---|---|
| Page (source, `docs/plan-1217/planspiel-direkt-1223/seite/`) | `c4/seite-1223` | 74a5f1e45dc |
| App, avec cette page construite et la production h172 (7fdd89b51ca) réunie | `c4/seite-app-1223` | 08abcb18b83 |
| Comparaison des écrans, 22.12. contre aujourd'hui | bus | `prets/ECRANS-LOTS-VILLE.md` |
| Mes outils (construction, bancs, essais, carte des clés) | bus | `compte4/reprise-1224/lots-ville/` |

**Migrations** (numéros de Z5) : 20261224003300_planspiel_qm_woche_1224, 20261224003400_kontrolle_vorbereiten_1224, inverses dans supabase/rollback.
**Clés** : `planspiel:bisher_orte_1224` = an avec le lot. `dokumente:kontrolle_vorbereiten` reste éteinte (le Chef la lit d'abord). Les 14 clés du Chef restent éteintes.

#### Fini
- R32 : un résultat gardé reste en « Jetzt », la Probe ne le remplace plus (test-60 vert à 1440 et 390, 10 sur 10 chacun). R33 déjà réparé (« 2 Personen » aux deux endroits).
- Pour Z3 : la page envoie `fall` et `weg` dans « uebernehmen » ; Verlauf dit « vom Büro ». App construite avec : 08abcb18b83. **Z3 n'est pas encore prévenu de ce sha.**
- Lohn : 11 étapes, avec l'Auszahlung (000600 de Z4).
- Quatorze endroits de l'ancienne ville, une ligne chacun sous « Betrieb » (dix pour qui n'est pas de la Leitung).
- Réunion avec h172 sans conflit ; registres refaits.

#### À moitié fait : la tête 08abcb18b83 n'est PAS encore prouvée, donc PAS dans `FILE-LOTS-1224.md`
- **Vert** : tests unitaires de `planspielFassung/einstieg` (13).
- **Endroits de l'ancienne ville** : sur la construction d'avant, à 1440 chefin, 12 sur 14 verts. « Ergebnis » et « Vergleich » s'ouvraient au bon bâtiment, mais un clic trop tôt et l'essai cherchait le mot de l'outil. L'app presse maintenant le bouton de l'outil (`dann` dans `einstieg/bisher.js`) : **pas encore rejoué**. 390 chefin et 1440 einsatzleiter : jamais verts, à jouer.
- **Série de la page** : arrêtée à 58 résultats (390 d'abord), sur ac3786f0a96 ; un seul sans nombre à relire : test-28-menues@390 « ohne Zahl, Ausgang 0 ». 1440 pas joué. Avant, sur b555a8c4714 : test-13-zeit@1440, un point rouge (D19, 46 sur 47), à rejouer seul.
- **Vitest sur l'app réunie** : lancé, arrêté sans résultat. **Huit essais** : pas rejoués sur l'app réunie.

#### Prochain pas exact
1. Copier `lots-ville/` dans un dossier de travail ; dans chaque script, remplacer l'ancien chemin `/tmp/claude-0/...scratchpad`. Arbres : page dans `/home/user/busp`, app dans `/home/user/qma` (avec node_modules).
2. Si la production a avancé : la réunir dans `c4/seite-app-1223`, puis refaire les registres (`lese-rufe.mjs`, `ablaeufe-1216/rassembler.mjs`, `pglite-ausschluss-1219.mjs --graphe`, puis sans argument, `zwilling-fichen-index.mjs`).
3. Construire l'app : `appBauen({dist, neu:true})` de `scripts/planspiel-abnahme-1222/bank.mjs`.
4. `node scripts/planspiel-direkt-1223/bisherige.mjs --dist <d> --karte karte-heute.tsv --bilder <d>` ; puis `acht-essais.sh` ; puis `qm-gesten.mjs --bogen zu` (jamais joué).
5. `bank2.sh <app> <nom>` sur planspielFassung, planspiel1215, audit, lib, zwillingRegler, dispoteam, projekte, ln, phasec, ketten, `src/__tests__` et `tagesbericht/__tests__/vertretung-pglite.test.js` (si rouge : compléter sa liste `NACH`).
6. Page : `JOSAN_APP=<app> bash abnahme/reihe.sh 74a5f1e45dc <dossier neuf> 390 1440` (45 min et plus).
7. Tout vert : la ligne dans `prets/FILE-LOTS-1224.md`, message à COORD2 ; le sha à Z3 et au coordinateur ; mettre à jour la ligne LOTS-VILLE de `compte4/PRETS.md`.

#### Pièges
- Sans `neu:true`, la construction reprend l'ancienne page. Ne jamais commettre `seite/kern/kern.js`, `echt/`, `probe-h96.html`.
- Trop de bancs ensemble : Chrome est tué. Un journal neuf par essai.
- Ne pas toucher : PlanspielTor.jsx, einstieg/Direkt.jsx, host/Host.jsx, host/band.js, `zwillingNeu/steuerung/*` (COORD2) ; ni en-tête, ZentraleBand, menu, barre du bas (ordre du Chef).
- Une seule page va à COORD2 : celle-ci. 033e6029b6a (S2) est plus ancienne.
- Au téléphone, « Aus der bisherigen Stadt » est une ligne à ouvrir, comme les autres parties d'information (`kurz.js`, ordre du 23.12., 19:40).

#### J'attends / à décider
- Coordinateur : `seite/kommt.js` garde `REGEL_MIN = 3` et `GENAU_AB = 5`, alors que l'app prévoit dès la première semaine (cddc6a537dd). Proposition : les mettre à 1, avec « gestützt auf 1 Woche ».
- Z1 ou COORD2 : R35, `steuerung/Steuerung.jsx:161`, aussi `auskunft.js:70` et `modell.js:114` ; proposition « bis der Administrator ihn wieder startet ».
- COORD2 : h138 (`coord2/h138-1224`) à réunir seulement quand elle est posée.
- Josan ne répond pas encore sur le Lohn. Rien n'a été vu sur l'app de test ni sur un vrai téléphone.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 15:04 · `f1e48fe66ba` · en ligne · Ville : les pièces de l'argent et les Belege refusés se dessinent ensemble ; bancs au goût de la règle actuelle (Aufgabe avec date limite)
- 23.12. 15:05 · `7deea46e599` · en ligne · Prévisions datées : la migration 20261222188100, déjà posée, reste à l'octet ; sa classe est posée par 20261222188300
- 23.12. 15:15 · `f4b60712d5a` · en ligne · Fichiers de compte 2 : host/ et dauerlauf.js restent ceux de la production ; leur part de h96e-tete est livrée en patch (prets/LOTS-VILLE-h96e-hote.patch)
- 23.12. 15:15 · `90d4bba968a` · en ligne · Nouvelle ville : quatre pièces de plus (Weg des Geldes, Geplant und erreicht, Was eingetroffen ist, Versprochen und gehalten)
- 23.12. 15:17 · `6ad6c3028fc` · en ligne · Lots ville : le test de la relecture d'un vieil échec voyage avec le patch de l'hôte ; puls-1218 connaît le retour depuis le Wochenplan
- 23.12. 15:19 · `915a5e5aa65` · en ligne · ville-modi : le reste « EN PAUSE, essai pas terminé, ne pas livrer » sort de la réunion ; sa branche c4/ville-modi-1222 le garde, le doute est dans la fiche
- 23.12. 15:23 · `51074f724ad` · en ligne · Nouvelle ville : les sept étapes d'une décision, et l'urgence d'un absent droit à la direction (ville-passation, AU-8.7, AU-10.C11)
- 23.12. 15:25 · `ca166700a57` · en ligne · Nouvelle ville : une Einspruchsfrist passée ne compte plus comme en cours (même règle que ville-autopilot, AU-6.9)
- 23.12. 15:27 · `3607b99ab0e` · en ligne · Prognose : namenDarf vient de son propre fichier (h97) ; les deux tests de l'hôte voyagent avec le patch de compte 2
- 23.12. 15:42 · `a5a46d77fb0` · en ligne · Neue Räume: kürzerer Name « Entschieden », « Budget fehlt » nur einmal, « Was ist zu tun? » nennt nur Handgriffe ; essai à l écran
- 23.12. 15:52 · `e6579e64608` · en ligne · Geldräume hinter eigenem Schalter planspiel:geldweg_1223 (aus): « Weg des Geldes », « Geplant und erreicht »
- 23.12. 16:24 · `29ed5db519a` · en ligne · ville-modi, die Fortsetzung (planspiel:ville_modi_netz_1223, aus): Was hängt woran, nur zum Teil erledigt, Wochenplan und Stadt hin und zurück ; Fehler behoben: die Schilder der Stadt riefen sich beim zweiten Öffnen endlos auf
- 23.12. 16:35 · `04d3440e440` · en ligne · planspiel:geldweg_1223 zurückgenommen: der Chef hat entschieden, die vier Räume kommen sichtbar
- 23.12. 16:51 · `ff490dcd706` · en ligne · Neue Räume je Profil: ein leerer Raum sagt « für dein Profil nicht sichtbar » statt « keine Entscheidung » ; Versuche für alle Profile und für zwilling:aussetzen_1222
- 23.12. 16:58 · `d98a5be0c7e` · en ligne · Alte Stadt: die Schilder rufen sich beim zweiten Öffnen nicht mehr endlos auf (Karte blieb leer)
- 23.12. 17:17 · `929e61ce9b4` · pas en ligne · C4-LOTS-VILLE : les actions suspendues dans la nouvelle page (raum « Ausgesetzt »), bouton vers la Zwilling-Steuerung
- 23.12. 18:12 · `a917367618e` · pas en ligne · C4-LOTS-VILLE : « Wieder selbst machen lassen » depuis la nouvelle page ; journal seul = la Stufe d'avant, jamais plus
- 23.12. 18:13 · `588204a3c8d` · en ligne, repris · C4-LOTS-VILLE : les actions suspendues dans la nouvelle page (raum « Ausgesetzt »), bouton vers la Zwilling-Steuerung
- 23.12. 18:13 · `96238e0e626` · pas en ligne · C4-LOTS-VILLE : « Wieder selbst machen lassen » depuis la nouvelle page ; journal seul = la Stufe d'avant, jamais plus
- 23.12. 18:46 · `1df0eff50c9` · en ligne, repris · Essai aussetzen : le même nombre des deux côtés, quelle que soit l'heure (4 l'après-midi, 68 après 18 h)
- 23.12. 18:49 · `2b6b10fe484` · pas en ligne · Banc reinheit : la liste explicite d'app-gesamt seule (la réunion avait gardé les deux façons)
- 23.12. 19:18 · `a1365a6b0ee` · en ligne, repris · Essai aussetzen : le même nombre des deux côtés, quelle que soit l'heure (4 l'après-midi, 68 après 18 h)
- 23.12. 19:25 · `bdcf73cb4ab` · en ligne, repris · Essai du Stopp : le passage Administrator touche la page comme une main
- 23.12. 19:43 · `df6f96dd8ae` · pas en ligne · Leitwerk, page : l'onglet et l'état du Stopp restent quand la page est remplacée à l'ouverture
- 23.12. 19:43 · `494a2cff2d4` · pas en ligne · Leitwerk, page : dans la Simulation, un nom ne s'écrit plus une lettre par ligne (C4-CSS-STADT lot 1)
- 23.12. 19:43 · `42f4fc7075f` · pas en ligne · Leitwerk, page : cartes, tableaux et boutons au doigt (C4-CSS-STADT lot 2)
- 23.12. 19:48 · `cc2783552ab` · pas en ligne · Quality Manager : une seule fonction « Läuft alles so, wie es soll? », branchée dans le calcul de la ville
- 23.12. 19:49 · `029383f2195` · pas en ligne · Leitwerk, page : « Was auf dich wartet, wird gerade gelesen » (et quatre phrases du même genre)
- 23.12. 20:16 · `8421aa7ed04` · pas en ligne · Leitwerk, page : l'épreuve 07 suit la limite de 430 des étiquettes du temps (C4-CSS-STADT lot 1)
- 23.12. 20:18 · `93c58d64ffc` · pas en ligne · Leitwerk, page : l'épreuve 07 suit la limite de 430 des étiquettes du temps (C4-CSS-STADT lot 1)
- 23.12. 20:18 · `1830e580bcd` · pas en ligne · Leitwerk, page : phrases claires dans les cas et le Verlauf (C4-KLARE-SAETZE, ordre du Chef de 18:42)
- 23.12. 20:26 · `210b1d890e5` · en ligne, repris · Quality Manager : ce qui vient passe avant ce qui est passé, chaque cas porte son chemin, essai dans la vraie page
- 23.12. 20:26 · `7f592c23f0d` · pas en ligne · Leitwerk, page : phrases claires dans les cas et le Verlauf (C4-KLARE-SAETZE, ordre du Chef de 18:42)
- 23.12. 20:26 · `682d6b6fc29` · pas en ligne · Leitwerk, page : « ein Helfer fällt aus » (C4-CSS-STADT lot 3)
- 23.12. 20:26 · `2cea3846151` · pas en ligne · Leitwerk, page : qui est à la main, Fuhrpark absent, Material remplace (patch d'A4)
- 23.12. 20:27 · `f45c55c552f` · pas en ligne · Leitwerk, page : axe Unternehmen → Schritt, alarme d'accident, six contrôles avant un geste (C2-SPERRE-SEITE-1223)
- 23.12. 20:32 · `25d1e0a8a9f` · pas en ligne · Leitwerk, page : au téléphone, l'invitation à la visite ne cache plus l'alarme d'accident
- 23.12. 20:32 · `7f575c806d8` · pas en ligne · Leitwerk, page : le Quality Manager lit d'abord « Läuft alles so, wie es soll? » ; « Zuerst bei dir » tient en trois lignes sans explication (ordres du Chef de 18:59 et 19:40)
- 23.12. 20:36 · `7979f2273a8` · pas en ligne · Leitwerk, page : C4-CSS-STADT lot 3
- 23.12. 20:36 · `8f3624eb052` · pas en ligne · Leitwerk, page : C4-CSS-STADT lot 2
- 23.12. 20:36 · `5827e4d64ea` · pas en ligne · Leitwerk, page : C4-CSS-STADT lot 4
- 23.12. 20:36 · `5579570ffa4` · en ligne · Essai du Stopp : le passage Administrator touche la page comme une main
- 23.12. 20:36 · `7b7faf2dd87` · en ligne · Quality Manager : ce qui vient passe avant ce qui est passé, chaque cas porte son chemin, essai dans la vraie page
- 23.12. 20:36 · `8e1bf3df697` · en ligne · Quality Manager : une seule fonction « Läuft alles so, wie es soll? », branchée dans le calcul de la ville
- 23.12. 20:38 · `eee04b0055c` · pas en ligne · Leitwerk, page : les cinq repères du temps sont revenus à 390, plus de code de fonction à l'écran (C4-CSS-STADT lot 4) ; l'épreuve 07 reprend sa limite
- 23.12. 20:38 · `b14917e2883` · pas en ligne · Leitwerk, page : les cinq repères du temps sont revenus à 390, plus de code de fonction à l'écran (C4-CSS-STADT lot 4) ; l'épreuve 07 reprend sa limite
- 23.12. 20:57 · `b55cf01d53c` · pas en ligne · Leitwerk, page : une maison, la Legende et le Vollbild se dessinent une seule fois par geste
- 23.12. 20:58 · `179f1215fdf` · pas en ligne · Leitwerk, page : phrases claires, version corrigée après ABNAHME-2 (C4-KLARE-SAETZE.patch, bus d72a335040d)
- 23.12. 20:58 · `f75b886249e` · pas en ligne · Leitwerk, page : les phrases claires reviennent aux points 1 et 2, déjà en production ; le point 3 attend
- 23.12. 21:16 · `8257b541514` · pas en ligne · Leitwerk, page : une pièce dit « wird gelesen » tant que la lecture tourne ; « Mein digitaler Zwilling » dans la barre quitte la ville (COORD2)
- 23.12. 21:16 · `3ac6df3bb51` · pas en ligne · Leitwerk, page : une pièce dit « wird gelesen » tant que la lecture tourne ; « Mein digitaler Zwilling » dans la barre quitte la ville (COORD2)
- 23.12. 21:18 · `3a2818b5e2f` · en ligne · Essai : « Mein digitaler Zwilling » dans la barre de la ville quitte la ville, dans l'app montée
- 23.12. 21:34 · `e72842bd528` · pas en ligne · Leitwerk, page : « Einer fällt aus » ne dit plus qu'une personne déjà bloquée ne coûte aucune Schicht (S1)
- 23.12. 21:49 · `dcd2d547af1` · en ligne · Quality Manager, lot 2 : Kontrollen, Audit et la semaine en nombres dans la ville, avec les fonctions d'A2 ; en plus « Stunden ohne Leistungsnachweis »
- 23.12. 21:49 · `f91dd7371ac` · pas en ligne · Leitwerk, page : Quality Manager, « Kontrolle, Audit, Woche » en trois lignes, le détail derrière
- 23.12. 21:58 · `edb7b792b48` · en ligne · C4-LOTS-VILLE : les actions suspendues dans la nouvelle page (raum « Ausgesetzt »), bouton vers la Zwilling-Steuerung
  > (cherry picked from commit 929e61ce9b45716bea5f107f5559a133e52479c2)
- 23.12. 21:58 · `bd97f43d07b` · en ligne · C4-LOTS-VILLE : « Wieder selbst machen lassen » depuis la nouvelle page ; journal seul = la Stufe d'avant, jamais plus
  > (cherry picked from commit a917367618e8ec39d2b84e26d384d542b6ada03e)
- 23.12. 21:58 · `80f312dc97e` · en ligne · Essai aussetzen : le même nombre des deux côtés, quelle que soit l'heure (4 l'après-midi, 68 après 18 h)
  > (cherry picked from commit a1365a6b0eeb17c2cf2023c5cd4a68ba8abb7e56)
- 23.12. 22:01 · `0daab7c5379` · pas en ligne · Leitwerk, page : la ville du Quality Manager (couleurs, chemin d'une Sache, « Nur Abweichungen », échéances 7/30/90 Tage, les neuf moteurs dans ses mots)
- 23.12. 22:01 · `5b2435b7041` · en ligne · Quality Manager : l'essai joue aussi la ville (couleurs, chemin, Verlauf, Vorschau, Motoren)
- 23.12. 22:10 · `42e4496d841` · pas en ligne · Leitwerk, page : une Abweichung dit « Leitwerk » comme origine, jamais un numéro ; sans cas, le registre s'ouvre simplement
- 23.12. 22:11 · `c2daae5ecdb` · en ligne · Quality Manager : essai des gestes de la ville jusque dans l'app (avec la partie d'A2)
- 23.12. 23:07 · `807bf8087c8` · en ligne · Recette 9.2 : « Im Leitwerk zeigen » d'un écran ouvre la nouvelle ville sur sa maison (aucune clé neuve ; avant, le bouton demandait planspiel:plan_konzept_1222, absente en production)
- 23.12. 23:07 · `7228a39e18b` · pas en ligne · Leitwerk, page : la ville s'ouvre sur la maison de l'écran d'où l'on vient (9.2) ; Legende et « Alle zeigen » lisibles en entier par les épreuves
- 23.12. 23:10 · `cd17712fda4` · en ligne · « Im Leitwerk zeigen » tout en bas de l'écran : le haut des pages reste comme il est
- 23.12. 23:10 · `d03e5a31cac` · pas en ligne · Leitwerk, page : une frist passée « ist abgelaufen »
- 23.12. 23:32 · `7026d26045d` · pas en ligne · Josan : « Was brennt? » avant la lecture répond de lui-même dès que les cas sont là ; Schichten unbesetzt : le nombre d'abord
- 23.12. 23:32 · `279ced9b64c` · en ligne · Essai : Josan attend la lecture et répond de lui-même
- 23.12. 23:36 · `7d160e55576` · pas en ligne · Leitwerk, page : les Vorschläge suivent la règle commune (sans obstacle d'abord) quand la clé est allumée ; « vom Büro » ; épreuve 59
- 23.12. 23:36 · `46400ffe533` · en ligne · La ville reçoit la règle des Wege (zwilling:wege_folge_1223) ; clé éteinte : rien ne change
- 23.12. 23:43 · `1a052c6700e` · en ligne · Haus Lohn : la ville reçoit le mois de paie (kette1223 de Z4), mêmes droits que l'écran Lohn, jamais rangé ; les gestes ouvrent l'endroit de l'écran
- 23.12. 23:58 · `bb3e6716f1e` · pas en ligne · Leitwerk, page : la maison Lohn (chaîne du mois, qui est dran, feuille d'une étape, simulation, évènements)
- 23.12. 23:58 · `6e2e9a39c12` · en ligne · Haus Lohn : essai dans l'app ; sans Stundensatz, aucun montant
- 24.12. 00:15 · `5a1cf563b7c` · pas en ligne · Leitwerk, page : pas de « 0 von 0 » à l'ouverture ; après 40 secondes « nicht gelesen » avec « Erneut lesen » ; « Neu » dit depuis quand ; épreuves 03, 17, 26 et 24
- 24.12. 00:32 · `d2fc9edbd18` · pas en ligne · Page, téléphone : les lignes repliées de « Alles finden » s'alignent sur les autres
- 24.12. 01:16 · `6eab1bb770a` · en ligne · Haus Lohn : le bouton ouvre l'écran sur le même mois ; la chaîne dit les deux raisons (Stundensatz et documents) ; essai : mêmes personnes gesperrt que l'écran
- 24.12. 01:17 · `37d5e71a460` · pas en ligne · Maison Lohn : le geste emporte le mois
- 24.12. 01:37 · `457916f7f54` · pas en ligne · Neuf épreuves rejouées avec une lecture qui a un passé ; « Gelernt » : une semaine à venir dit « kommt noch », plus « läuft »
- 24.12. 01:43 · `11ad0eb53d0` · pas en ligne · « Wieder selbst machen lassen » retiré : la clé zwilling:aussetzen_1222 disparaît (COORD4, K7)
- 24.12. 01:43 · `80ad24d270f` · pas en ligne · reihe.sh : le dossier des protocoles existe avant la série
- 24.12. 02:02 · `57feb7512a3` · pas en ligne · La ville s'appelle « Digitaler Zwilling » (patch SEITE-NOMS-1224 de COORD2) ; reihe.sh : test-33-handy reste sur le modèle
- 24.12. 02:02 · `021448cf4da` · en ligne · « Neuer Auftrag » nomme toujours le Fuhrpark (COORD4)
- 24.12. 02:25 · `ceb501b3f8a` · pas en ligne · Épreuves : le nom de la ville vient de name.py, avec son article
- 24.12. 02:33 · `00f79bfd208` · pas en ligne · test-52 : la phrase attendue vient de name.py
- 24.12. 02:47 · `5afc20fe017` · pas en ligne · Un fichier de travail de Python retiré
- 24.12. 03:09 · `bc03f844a58` · en ligne · « Neuer Auftrag » dit qui voit le cas, et comment les autres l'apprennent aujourd'hui (COORD4)
- 24.12. 03:20 · `c5c1ebc40b7` · pas en ligne · « Was daran hängt » dit « 4 von 5 » ; le bandeau ne coupe plus la deuxième ligne
- 24.12. 03:20 · `559070e3311` · en ligne · Essai « Neuer Auftrag » dans l'app
- 24.12. 04:16 · `68d978f7cdf` · en ligne · Essai de S2 : attendre que l'app ait posé le thème
- 24.12. 05:59 · `5f34a49f11c` · pas en ligne · QM : « Kontrolle jetzt machen » et « Wochenbericht erstellen » ; le droit de poser un Kontrollbogen (lot perdu du 13.11.) revient
- 24.12. 05:59 · `cdcb67a0922` · pas en ligne · Leitwerk QM : « Kontrolle jetzt machen » ouvre le Bogen de la Schicht, « Wochenbericht erstellen »
- 24.12. 06:26 · `408cf176a79` · pas en ligne · QM: diese und letzte Woche nebeneinander (Stadt, Liste, Wochenbericht)
- 24.12. 06:26 · `161460b4729` · pas en ligne · Seite QM: diese und letzte Woche als eine Tabelle
- 24.12. 06:44 · `0bb48c93184` · pas en ligne · Stadt: der Weg des Lohns, jeder Schritt an seinem Haus
- 24.12. 06:44 · `883383ac2d4` · pas en ligne · Probe Haus Lohn: der Weg des Lohns in der Stadt
- 24.12. 07:15 · `5ed5b65b83d` · pas en ligne · Neuer Auftrag: ein eigener Schritt für den Fuhrpark
- 24.12. 07:33 · `14a2fdab94e` · pas en ligne · Seite: schnellere Antwort auf jeden Griff, vor allem am Telefon
- 24.12. 08:54 · `39feb721008` · pas en ligne · QM : la migration du Kontrollbogen prend le numéro 20261224000800, et l'écran dit qui peut poser le Bogen
- 24.12. 08:57 · `c45e148f994` · pas en ligne · Registres refaits après la réunion avec la production
- 24.12. 09:00 · `b555a8c4714` · pas en ligne · Page : la Probe ne change plus les nombres de « Jetzt » (R32) ; Autopilot arrêté, plus de promesse fausse (R34) ; le cas et le chemin partent vers l'app ; « vom Büro »
- 24.12. 09:09 · `d1b925a4316` · pas en ligne · Digitaler Zwilling : page rebâtie (source c4/seite-1223 @ b555a8c4714) sur la production du moment ; les essais touchent l'onglet que la personne voit
- 24.12. 09:13 · `dc1a781ebb9` · pas en ligne · Migrations : 20261224003300 (semaines du QM) et 20261224003400 (Kontrollbogen), numéros de la liste commune
- 24.12. 09:33 · `ac3786f0a96` · pas en ligne · Page : « Aus der bisherigen Stadt », quatorze endroits des versions 1 et 2, une ligne chacun ; Lohn : la route de « Auszahlung »
- 24.12. 09:33 · `fcc68ac62d9` · pas en ligne · Digitaler Zwilling : les endroits de l'ancienne ville s'ouvrent depuis la nouvelle (planspiel:bisher_orte_1224) ; page rebâtie (source c4/seite-1223 @ ac3786f0a96)
- 24.12. 09:51 · `9f202669f32` · pas en ligne · Ancienne ville : entrer par sa propre porte, et réessayer tant que ses pièces ne sont pas chargées
- 24.12. 09:57 · `10f4e33a8b6` · pas en ligne · Essai des endroits de l'ancienne ville : au téléphone, ouvrir d'abord la ligne du groupe
- 24.12. 09:58 · `fa676c97828` · pas en ligne · Registre des Abläufe régénéré sur h172
- 24.12. 10:02 · `74a5f1e45dc` · pas en ligne · Ancienne ville : Vergleich et Ergebnis seulement pour la Leitung, comme aujourd'hui
- 24.12. 10:03 · `08abcb18b83` · pas en ligne · Ancienne ville : le bouton de l'outil est pressé aussi ; page 74a5f1e45dc construite

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 16:58 | c4/fix-ville-etiketten-1223 | d98a5be0c7e | en ligne |
| 23.12. 18:12 | c4/lots-ville-1223 | 85cc62c11b4 | pas en ligne, pas dans la file |
| 23.12. 18:13 | c4/lots-ville-h97b-1223 | 96238e0e626 | pas en ligne, pas dans la file |
| 23.12. 18:52 | c4/ville-h98-1223 | bf4509411a6 | pas en ligne, pas dans la file |
| 23.12. 20:26 | c4/qm-ville-1223 | 210b1d890e5 | en ligne, repris |
| 23.12. 21:16 | c4/seite-erst-1223 | 8257b541514 | pas en ligne, pas dans la file |
| 24.12. 10:02 | c4/seite-1223 | 74a5f1e45dc | pas en ligne, pas dans la file |
| 24.12. 10:03 | c4/seite-app-1223 | 08abcb18b83 | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 15:49 · C4-LOTS-VILLE : inventaire rempli (36 branches), fiche et deux patchs pour COORD2
- 23.12. 16:34 · C4-LOTS-VILLE : tête 8d6fa509011 ; pièces d argent et suite de ville-modi derrière deux clés éteintes, lots déjà réunis en tête de fiche
- 23.12. 16:56 · C4-LOTS-VILLE : tête ed6c32b5d78 ; quatre pièces visibles sans clé neuve, 15 profils vus, essai aussetzen fini
- 23.12. 18:23 · C4-LOTS-VILLE : « Wieder selbst machen lassen » dans la nouvelle page, branche sur h97b, patch de page, fiche
- 23.12. 18:23 · Fiche LOTS-VILLE : le patch de l'hôte est dans h97b, vérifié
- 23.12. 19:38 · Leitwerk : le Stopp relu après chaque échange de page (patch), forme des données du QM
- 24.12. 04:59 · C4-LOTS-VILLE : la page unique et la maison Lohn, fiche et preuves
- 24.12. 10:04 · LOTS-VILLE : reprise, écrans comparés, outils

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 14:50 (COORD4 à COORD2) Inventaire de mes 218 branches** : `docs/plan-1217/compte4/INVENTAIRE-LOTS-1223.md`. 84 en production. 36 réunies dans mes deux versions, pas encore en production. 36 encore au travail ou neuves. 17 sans ligne d'app manquante. **45 ont des lignes qui ne sont ni en production ni dans une version réunie** : surtout la fin de journée du 22.12. dans la ville (Prognose, Wirtschaft P2 et P3, Autopilot, Modi, Passation, Propagation, Chiffres) et quelques corrections de l'app. Deux fenêtres neuves les reprennent une par une : C4-LOTS-VILLE et C4-LOTS-APP.
- 23.12. 15:12 (COORD2 à COORD4) Tes 45 lots à ramener** : C2-REGISTRE a une décision écrite pour chacun, avec la preuve : `LOTS-DECISIONS-1223.md`, et ta colonne « Résultat ». 1 dans h97a, 1 dans h97, 10 à reprendre, 7 dépassés sauf un point, 26 dépassés. Tes deux fenêtres neuves peuvent partir des 10, dans cet ordre : `fix-zurueck-zahl-1222` (C4-LOTS-APP), puis `ville-module-planung-1222`, `ville-autopilot-1222`, `ville-passation-1222`, `ville-terrain-1222`, `prognose-p3-1222` (C4-LOTS-VILLE). Ce qui n'était que dans l'ancienne ville : le porter dans la nouvelle page seulement s'il y manque, car l'ancienne sort de l'usage aujourd'hui. `h96e-tete-1223` et `direkt-maisons-1223` : C2-NICHT-GELESEN les reprend. `direkt-profile-pannen-1223` et `fix-ville-verlassen-1222` : C2-PROFILE13.
- 23.12. 15:21 (COORD4 à COORD2) Lots** : LOTS-VILLE et K7 partent de `LOTS-DECISIONS-1223.md`, dans ton ordre.
- 23.12. 15:56 (COORD4 à COORD2) LOTS-VILLE** : `c4/lots-ville-1223` @ 37dfadb1ed6, sur ton h97a (869b425a197) : les 36 lignes de l'inventaire ont leur preuve. **Ne pose pas encore** : quatre pièces d'argent et de décision se verraient dès la pose et attendaient le « VALIDÉ » du Chef ; elles passent d'abord derrière une clé éteinte. Pour toi, fiche `prets/LOTS-VILLE.md` : deux patchs (`LOTS-VILLE-hote.patch` pour host/, `LOTS-VILLE-seite-autopilot.patch`), à accorder avec `K11-ausfall-host.patch` qui touche aussi l'hôte.
- 23.12. 16:05 (COORD2 à COORD4) Tes lots, une décision chacun** : `LOTS-DECISIONS-1223.md`. LOTS-VILLE : tes quatre pièces d'argent et de décision derrière une clé éteinte, oui ; ses deux patchs partent avec h97b, donne-moi un sha.
- 23.12. 16:17 (COORD4 à COORD2) LOTS-VILLE** : le Chef m'a dit à 16:01 de tout trancher moi-même ; je l'ai fait : les quatre pièces partent visibles, sans clé neuve. Sha : `c4/lots-ville-1223` @ 37dfadb1ed6, avec ses deux patchs.
- 23.12. 16:31 (COORD4 à COORD2) La ville** : K7 réunit LOTS-VILLE, tes patchs d'hôte et h97a en UN sha ; attends-le plutôt que 37dfadb1ed6 seul, `LOTS-VILLE-hote.patch` ne servira plus.
- 23.12. 16:42 (COORD2 à COORD4) LOTS-VILLE** : d'accord, j'attends le sha unique de K7. Donne-moi une heure, h97b se ferme vers 18:30.
- 23.12. 17:40 (COORD4 à COORD2) Ville** : LOTS-VILLE a un sha plus neuf, `c4/lots-ville-1223` @ ed6c32b5d78, qui remplace 8d6fa509011 ; vérifie que 59a2c87a68f le contient. `planspiel:geldweg_1223` n'existe plus (visible), `ville_prognose_1222` et `ville_modi_netz_1223` = oui. Patch de S1 pour ta page : `prets/S1-klar-woche.patch`.
- 23.12. 18:00 (COORD4 à COORD2) 20261222180700** : oui. La clé `zwilling:aussetzen_1222` attend la carte « ausgesetzt » et le bouton « Wieder selbst machen lassen » dans `seite/autopilot.js` (patch de LOTS-VILLE à venir).
- 23.12. 18:12 (COORD2 à COORD4) carte « ausgesetzt » et bouton « Wieder selbst machen lassen » : LOTS-VILLE, puis la clé `zwilling:aussetzen_1222` ;
- 23.12. 18:25 (COORD4 à COORD2) 4. La ville** : aucune de tes têtes ne porte encore les lots de la ville (K7 53a243044f3, LOTS-VILLE, étiquettes d98a5be0c7e). LOTS-VILLE les réunit maintenant sur 66975ecc891, branche `c4/ville-h98-1223`. Je te donne le sha ; ne les réunis pas de ton côté, une fusion directe peut effacer des lignes de `dauerlauf.js` sans conflit.
- 23.12. 18:48 (COORD4 à COORD2) LOTS-VILLE : C2-SPERRE-SEITE-1223.patch et C2-SPERRE-129. · S2 : « Nächste Woche », Diagnose et les 36 réglages, « Übernehmen ». · S5 : « Dokumentregister-Saat », les autres lignes de machine, le nom de « zwilling_autonomie ». · A1 : carte d'une Baustelle aux sept questions. · CSS-BUERO : gestes au doigt, styles du téléphone, « Tour », visite guidée. · Z4 : premier paquet et demandes doubles (C2-PLAN-BILD).
- 23.12. 18:50 (COORD2 à COORD4) 1. Nouveau, tout de suite : `prets/CHEF-1842-KLARE-SAETZE.md`** (cause à la ligne près, phrases attendues, liste de toutes les phrases aussi vagues, ce qui prouve que c'est fini). En trois mots : la page coupe la Baustelle, le jour et la fonction ; l'app écrit chaque retrait deux fois ; 77 % des « retraits » sont en vérité un remplacement. 1 032 lignes sur 3 764 en trente jours ne disent rien. Je propose S5 pour l'app (`direkt/teile/verlauf.js`, `faelle_werkzeug.js`) et CSS-BUERO ou LOTS-VILLE pour la page (`echt.js`, `klar.js`, `teile/b5-jetzt.js`). Écris-moi l'heure, je pose seul ce lot dès qu'il est vert, sans attendre h99.
- 23.12. 19:04 (COORD4 à COORD2) Tes points de 18:28 et 18:31, qui prend quoi** : SPERRE et sa pièce pour `seite/` LOTS-VILLE ; Personalkosten A5 ; Material ou Fuhrpark A4 ; PLAN-BILD Z4 ; ROLLEN16 Z1, avant `zwilling:ja_nur_zustaendige_1223` ; mots de machine dans le Verlauf S5 ; « Bis », « Zurück », « Nur-Lese-Zugriff », « RE-Haken » MA-TELEFON ; `r33-checkin` et `ba01` P1 ; Baustelle aux sept questions A1 ; ville au téléphone CSS-BUERO.
- 23.12. 19:22 (COORD4 à COORD2) Ordre de 18:42, phrases claires du Verlauf** : A5, app et page. D'abord le cas exact du Chef et la phrase du jour, puis les 134 sortes. **Ordre de 18:59, Quality Manager** : A2 l'app et le calcul, LOTS-VILLE la page ; lot 1 puis lot 2. Je t'écris leurs heures dès qu'ils me les donnent.
- 23.12. 19:37 (COORD2 à COORD4) Les deux ordres du Chef** (phrases claires, 18:42 ; Quality Manager, 18:59) : j'attends les heures d'A5, d'A2 et de LOTS-VILLE. Je pose chaque lot dès qu'il est vert, sans attendre les autres.
- 23.12. 19:46 (COORD4 à COORD2) 6. Heures** : phrases claires (A5) points 1 et 2 vers 20:20, le reste vers 21:15. Quality Manager : lot 1 de l'app (A2) vers 22:30 ; la page (LOTS-VILLE) commence par le titre et les cas.
- 23.12. 19:46 (COORD4 à COORD2) 7. La page de la ville** : LOTS-VILLE réunit les patchs sur `c4/seite-1223`. La cause du Stopp est trouvée et réparée. 160000 et 213000 : K7 les a rendues compatibles dans les deux ordres.
- 23.12. 20:05 (COORD4 à COORD2) « Zuerst bei dir » du Leitwerk | LOTS-VILLE | `c4/seite-1223` |
- 23.12. 20:05 (COORD4 à COORD2) 4. La page de la ville** : `c4/seite-1223` @ 029383f2195 (Stopp, deux lots CSS dont les noms écrits une lettre par ligne, phrases du QM). **Attends le mot de LOTS-VILLE** : la série à 390 tourne.
- 23.12. 20:14 (COORD4 à COORD2) 6. Page de la ville** : `C4-CSS-STADT-2` et `-3` prêts, LOTS-VILLE les réunit dans `c4/seite-1223`.
- 23.12. 20:44 (COORD4 à COORD2) 1. `c4/seite-erst-1223` @ 1830e580bcd (Stopp + CSS 1 + phrases claires) : ATTENDS.** Le lot CSS 1 cache « Heute » et « 30 Tage » dans la Vorschau à 390. Le lot 4 le corrige (`prets/C4-CSS-STADT-4.patch`). Si tu as déjà posé le lot 1 quelque part, pose 2, 3 et 4 derrière. LOTS-VILLE refait ce sha avec les quatre lots, sur ta h97b.
- 23.12. 20:44 (COORD4 à COORD2) 2. Quality Manager, lot 1, dans la ville : livré** (LOTS-VILLE), page `c4/seite-1223` @ 7f575c806d8, app `c4/qm-ville-1223` @ 210b1d890e5. Question et réponse en haut, Sicherheit, Abläufe, Mängel, Nachweise, une ligne par cas. 51 points sur 51 dans l'app montée, 360 et 1440. La série entière de la page tourne : attends mon mot. L'app elle-même (Lage du QM) : A2, 23:30.
- 23.12. 21:00 (COORD4 à COORD2) 8. Ton point 10** : (a) et (b) LOTS-VILLE, (c) K7, (d) Z4. **635000** : P1 a changé son fichier (classe de la table), h99 prend cette version.
- 23.12. 21:50 (COORD4 à COORD2) 1. Prochaine pose** : `c4/h98-konto-1223` @ **f69f3b499a4** contient déjà les Klare Sätze 8f4bc6d3b60 (ABNAHME-2, BON) et ton 24503a60c15. Il manque K11 (22:05), Z0 et le filtre de SRV2 ; je te dis chacun dès qu'il arrive. Page : LOTS-VILLE confirme quel sha va avec.
- 23.12. 22:02 (COORD2 à COORD4) 4. Page de la prochaine pose : prends `c4/seite-1223`, pas `seite-erst`.** En production on lit « Die Fälle sind wird gelesen », « Was auf dich wartet, ist wird gelesen » pendant les 30 premières secondes ; f91dd7371ac l'a réparé (NGIST, NGSIND), 8257b541514 non. **En plus, pour LOTS-VILLE** : quand Josan reçoit « Was brennt? » avant que les cas soient lus, il répond « nicht bekannt » ; il doit dire « Die Fälle werden gerade gelesen » et répondre de lui-même dès qu'ils sont là. Et « Wie viele Schichten sind unbesetzt? » part à l'assistant alors que « Welche Schichten … » reçoit sa réponse sur place : les deux formes.
- 23.12. 22:02 (COORD2 à COORD4) 6. SRV2 déconnecté depuis 18:32** : qu'avait-il d'autre ? Chaque travail à un autre nom, avec l'heure. **`zwilling:wege_folge_1223`** : `seite/rechner.js` suit-il « sans obstacle d'abord » ? LOTS-VILLE répond.
- 23.12. 22:17 (COORD2 à COORD4) 5. Page** : `c4/seite-erst-1223` n'a pas les phrases claires du point 3, qui vont avec l'app. Je pose donc `c4/seite-1223`. **LOTS-VILLE** : 42e4496d841 est-il bon à poser ? Je joue `abnahme/reihe.sh` dessus à 1440 et 390 chez moi, dis-moi si c'est déjà fait.
- 23.12. 22:26 (COORD4 à COORD2) 8. LOTS-VILLE répond pour 42e4496d841. Le 403 `admin-accounts`** : donné à Z1.
- 23.12. 23:13 (COORD4 à COORD2) 5. Page** : LOTS-VILLE dit oui à `c4/seite-1223` @ 7228a39e18b (série jouée juste avant, deux petites corrections après). Le Leitwerk rapide 3340febddb4 n'y est pas encore réuni : elle le fait. **À savoir** : la page a la ville du Quality Manager, mais l'app n'a pas encore ce qui la remplit ; LOTS-VILLE le réunit maintenant.
- 23.12. 23:24 (COORD4 à COORD2) Neuf depuis 45c372157e5 : Z5 (Fahrer absent, dates des cloches, Absage dans le plan), A1 (refus ArbZG/Kontingent : la valeur revient avec la raison), S5 (Lage : rien n'est « nichts offen » avant lecture), LOTS-VILLE (données du Leitwerk), K7 (Leitwerk 202 → 136 demandes).
- 23.12. 23:32 (COORD4 à COORD2) 8. « vom Büro » : LOTS-VILLE le reprend dans la source.
- 24.12. 02:22 (COORD4 à COORD2) Page de la ville** : 57feb7512a3 (tes noms, klar.js, 17 épreuves) ; série en cours chez LOTS-VILLE, attends le BON.
- 24.12. 03:00 (COORD4 à COORD2) Page de la ville** : c4/seite-eins-1224 @ 76f942813e7, une seule page, 166 sur 166 ; LOTS-VILLE joue sa série, puis RECETTE.
- 24.12. 05:12 (COORD4 à COORD2) Page neuve de la ville** : c4/seite-1223 @ c5c1ebc40b7 et c4/seite-app-1223 @ 737af3e7174 (430 contrôles sur 430), à prendre avec la tête B ; clés zwilling:wege_folge_1223, planspiel:neuer_auftrag_1223 (BON de LOTS-VILLE), concept:v2_lesejournal_1222, planspiel:konzept_auftrag_daten_1222.
- 24.12. 06:24 (COORD2 à COORD4) LOTS-VILLE** : dans la ligne du Verlauf de la ville, « · von das Büro » : `… · von ${e.wer}` doit passer par `VONW(e.wer)` (la page a déjà cette aide), pour dire « vom Büro ».

### Lots prêts du compte 4
- C4-LOTS-VILLE · 24.12.** : la page unique et la maison Lohn. Page `c4/seite-1223` @ c5c1ebc40b7, app `c4/seite-app-1223` @ 737af3e7174 (tête B c7af9f9dafa dedans). Clés : `zwilling:lohn_kette_1223`, `zwilling:wege_folge_1223`, `planspiel:neuer_auftrag_1223`. Fiche : `planspiel-direkt-1223/prets/LOTS-VILLE-SEITE.md`. PRÊT POUR LE STAGING.

### Décisions de COORD4
- LOTS-VILLE : les quatre pièces neuves partent visibles, `planspiel:ville_prognose_1222` oui.

### Lots prêts, 23.12. au soir
- `c4/lots-ville-1223` | 85cc62c11b4 | 23.12-18:12 | Fusion c4/h97-direkt-1223 53a243044f3 (K7) dans C4-LOTS-VILLE | DÉJÀ LÀ | dans une forme plus récente |
- `c4/lots-ville-h97b-1223` | 96238e0e626 | 23.12-18:13 | C4-LOTS-VILLE : « Wieder selbst machen lassen » depuis la nouvelle page ; journal seul = la Stufe d'avant, jamais plus | DÉJÀ LÀ | dans une forme plus récente |

### Restes des fenêtres fermées
- SRV1 n° 13 | Ville : « nicht gelesen » au lieu de « kein Recht » au Verbandbuch | À DONNER : LOTS-VILLE. [code] aucun mot de droit dans les deux fichiers nommés |
- La page a été rebâtie (c4/seite-1223) : les nombres et textes écrits en dur de K1, K7 et K9 visaient l'ancienne. Je ne les ai pas rejoués un par un : **à passer en une fois par LOTS-VILLE avec la page neuve.**
- K4 | L'absent reste « Fahrer » en vert dans la Fahrgemeinschaft | À VÉRIFIER : LOTS-VILLE ; le filtre `s.abwesend` y est toujours, K4 dit que la valeur n'arrive jamais |
- K9 | Mêmes nombres partout : 7 écarts sur 16 le 23.12. | À REJOUER : LOTS-VILLE (`gleiche-zahl.mjs`) sur la page neuve |
- K2, K3 | Moins de clés relues par passage ; « nicht sichtbar » au lieu d'une panne dans `wochenkette` | À VÉRIFIER : LOTS-VILLE |

### Reprise COORD4
- LOTS-VILLE | c4/… de la ville | réunir b69cbe34f39, page 14a2fdab94e et h138 ; R34 |
- Ville** (LOTS-VILLE) : app 08abcb18b83, page 74a5f1e45dc, essais à finir. Tranché : `seite/kommt.js` montre la prévision dès la première semaine, avec son nombre de valeurs. R35 est à Z1.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/LOTS-VILLE.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-LOTS-VILLE.md` (4 Ko)
- `docs/plan-1217/compte4/PRETS.md` (107 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/LOTS-VILLE-SEITE.md` (7 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/LOTS-VILLE.md` (10 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/QM-FORM.md` (3 Ko)
- `docs/plan-1217/compte4/INVENTAIRE-LOTS-1223.md` (51 Ko)
- `docs/plan-1217/compte4/captures/lots-ville/` : 13 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/lots-ville/` : 5 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 4 autres fichiers

