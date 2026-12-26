# LOTS-VILLE

Écrit le 26.12.2026 vers 12:00. Deux arbres : la **page** (source de la ville) et l'**app** (qui porte la page construite). Tout est poussé, les deux arbres sont propres.

| | Branche | Tête (sha complet) |
|---|---|---|
| Page | `c4/seite-kontrolle-pm-1224` | `bba7a2ce63b1d247918d2edb37ebca68563ec657` |
| App | `c4/stadt-kontrolle-pm-1224` | `6323843515f7a30fc47fb4950d776828ffde3ef8` |

**Attention : l'app 6323843515 contient la page `e4a81cc77f7591d90e7ff1e62d52c5969c31bba0`, pas la tête de la page.** La tête de la page est plus neuve (voir 4).

## 1. Qui je suis : mission, ordres
**Mission** : réunir la ville (« Digitaler Zwilling ») et les lots des autres fenêtres, la prouver, donner un seul sha à COORD. COORD seul met en ligne, pose les migrations et allume les clés.

**Le Chef, dans cette fenêtre, dans l'ordre (mot pour mot) :**
1. « Execute »
2. « Tu dois améliorer le code du régleur dans le zwilling. Tu dois le faire. Le code du régleur, comment le régleur encadre les moteurs. Ça doit être optimisé. »
3. « Je parle du regler du zwilling »
4. « Pour ça, tu dois d'abord comprendre comment ça consiste. Tu dois lire les deux concepts. Ne fais pas ça pour faire. Ne saute pas les étapes. »
5. « Oui, mesure les moteurs d'abord »
6. « Tu dois tout toucher. Je t'ai dit de ne pas te mettre des limites. Tu dois tout toucher. Là où c'est nécessaire que tu touches, tu dois toucher. »
7. « Continue jusqu'au bout, livre la ville à COORD »
8. « continu » (deux fois)

**Le Chef, transmis par COORD :**
- « allume l'animation dès qu'elle ne saccade plus au téléphone »
- « tout part clé allumée, après essais clé allumée et écran premium » ; « fais attention au CSS »
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. »
- 26.12., vers 11:35 : le Zwilling devient un vrai poste de pilotage, priorité 1. Texte complet : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`.
- 26.12., 11:48 : tout s'arrête, le travail continue dans un autre compte.

**COORD, dernières demandes :**
- 11:36 : réunir l'ensemble sur `c4/zug66-stand-1050` avec SMART-3 `289b399bab4` et la page `e4a81cc77f7`, essais ciblés, donner le sha ; les essais 90 et 91 (vitesse du film) ne bloquent pas. Ensuite réunir les parties A à G du Leitstand en petits trains, clé `zwilling:leitstand_1226`.
- Critère du film : à 390, processeur ÷ 4, 5 min en Jetzt et 5 min en Wiedergabe, machine calme, trois fois : page ≥ 50 images/s, figures ≥ 50, aucun arrêt de plus de 200 ms.
- « On n'enlève à personne les droits de son travail. » Aucun texte « nie allein » ni plafond à 3 dans les Einstellungen de la ville.

**Mots et façons** : l'assistant s'appelle Wily dans tout texte neuf ; l'app, l'entreprise et le logo restent Josan. Les moteurs : Fristen, Wirkung, Machbarkeit, Ziel, Empfehlung, Absicherung, Mehrkosten, Autopilot, Erfahrung. Rien vers Lexoffice. Ne jamais allumer `autopilot:geld_1214`. Les 14 clés du Chef restent éteintes.

## 2. Fait et EN PRODUCTION
- Mon dernier commit contenu dans les trains 65 et 66 de COORD est l'app `d15356eb10141260ce191522a7c5f522007369bb` (26.12., 04:19). Vérifié par l'histoire git, dans `c4/zug66-stand-1050` @ be458bc4b7d. **Je n'ai pas lu la version servie en production** : COORD sait quel train est en ligne.
- Ce que cela couvre : le Dossier dans la ville, les problèmes à résoudre par maison, le Team dans la ville, l'Einstellungen des moteurs, la première version du film, l'essai des boutons.
- Avant le 24.12., 12:00 : `docs/plan-1217/compte4/reprise-1224/passe/releve/LOTS-VILLE.md`.
- Listes des commits depuis le 24.12., 10:00 : `outils/LOTS-VILLE/mesures/commits-app.txt` et `commits-page.txt`. La première contient aussi des réunions de COORD.

## 3. Fait, PAS encore en ligne
**Tout ce qui suit d15356eb101 (26.12., 04:19) n'est dans aucun train.** Tout est dans un seul sha :

### App `6323843515f7a30fc47fb4950d776828ffde3ef8`, branche `c4/stadt-kontrolle-pm-1224`
Base : `c4/zug66-stand-1050` @ be458bc4b7d9c1874a76a69e8b310fe7c03f16e4. Aucune migration. `App.jsx` et `supabase/migrations` ne diffèrent pas de la base. Aucun lookbehind dans `src/` (hors essais) ni dans la page construite. `kern.js` identique à celui bâti depuis l'app. Fonctions du serveur changées : `zwilling-nacht` (index.ts, kern.js, quellen.js et le paquet) et `zwilling-ersatz` (le paquet) : **les deux fonctions du serveur sont donc à redéployer avec ce lot** (non vérifié si COORD le fait à chaque train).

Dedans :
| Quoi | Ce que la personne voit | Clé |
|---|---|---|
| La ville reste debout quand seule l'heure a changé (moi, JUMEAU-1) | Elle ne se reconstruit plus à chaque lecture : 4 reconstructions en 8 min au lieu de 9 | — |
| Styles sans `:has()` sur toute la page (`hat.js`, moi) | Ouvrir une fenêtre ou une maison bloque environ moitié moins | — |
| « Vorschlag » avant le Ja (JUMEAU-3, SMART-3, CSS-BUERO) | « könnte einspringen », « bliebe », étiquette Vorschlag ; après le Ja « springt ein » | — |
| « Bester Plan » lit les Nachweise (SMART-2, lots 75 à 78) | Même nombre partout, une phrase dit ce qui n'est pas vérifié | `planung:plan_ungeprueft_1226`, livrée éteinte ; COORD l'allume |
| Preise connus dans le calcul (JUMEAU-3) | Coûts lus de la même source | — |
| Banc Dossier corrigé | rien | — |

Le film reste derrière `zwilling:zeitfilm_1225`, éteinte.

**Essais joués sur 6323843515** (commencés à 11:38, arrêtés à 11:51 par l'ordre d'arrêt ; brut : `mesures/ziel66-e4a81cc-6323843515-teilweise.txt`) :
- Construction de l'app : réussie.
- Page e4a81cc77f7, essais ciblés : 33 résultats, 31 verts. Deux rouges à 1440 : `test-76-ziel-plan` 21/22 (« Mehr einstellen » est fermé et ne perd aucune commande : légende) et `test-77-zeitfilm` 26/27 (le film pendant que la page est bloquée, 19 images : vitesse du film, éteint).
- test-76 à 1440 était déjà rouge sur le même point dans la série d'avant, et vert (22/22) rejoué seul sur la page 8c44f3ced6. **Il n'a pas été rejoué seul sur e4a81cc77f7.** Cause probable, non prouvée : la charge de trois essais à la fois.
- **Pas joués** : à 390 test-77-motoren-klar, test-77-zeitfilm et test-79-regler ; les six bancs dans l'app montée ; les tests du code (vitest).

**Essais joués sur le sha d'avant**, app `febe32e45c430260014b0ac44cfd7d315460a2e5` + page `8c44f3ced676540eb35eb8a9c83178a3374184ab` (`mesures/reihe-s66-…txt`, `baenke-…txt`) :
- Série entière de la page, 1440 et 390 : 242 lignes, 5 rouges. test-17 et test-76 à 1440 verts rejoués seuls ; test-93 à 390 : l'essai attendait 60 ms, corrigé dans d665417369, vert (171/171). Restent test-90 et test-91 à 1440, vitesse du film, pas rejoués au calme.
- Dix bancs dans l'app montée, tous à 0 : team, dossier, orte, zahlung, live-stadt, smart-druck, wily-tausch, tafel-finger, psa, smart. Le banc « zehn » a été coupé.

**Tests du code** (vitest, dossiers de la ville), joués sur `4b1a8f90ee49998e7712ea6e882067b540f14804` : 14 589 verts, 10 rouges. Rejoués sur la réunion suivante (9eef89ef06) : 9 rouges.
- 8 sont rouges aussi sur la base nue b922bf2d5b, sans mon travail : band-handeln-1213 (migrations de paie 92 au lieu de 91), modul-band-1213, modul-verhalten-f5b-geld-1213, motor-id-1217, katalog1217, ablaeufe-1222, innen-real-1220, univers-nur-bild-aus-1220.
- Le 9e, `ablaeufe-v2-1216`, vient de la réunion : seulement deux numéros de ligne de FolgenVorGeste.jsx dans `ablaeufeV2_1216.gen.json`. COORD refait cette liste à chaque train (« Listen neu »).
- **Pas rejoués depuis la réunion avec le train 66.**

### Ce qui reste avant de poser 6323843515
1. Construire l'app (`bau.sh`), puis les six bancs : tous à 0.
2. Les essais de page pas joués, et test-76 à 1440 seul : 22/22.
3. vitest : seulement les 9 rouges connus, ou moins.
4. Si COORD a avancé la base : la réunir d'abord (recette au 8).
5. Donner « tu peux poser » avec le sha et les nombres. **Je n'ai pas encore donné ce feu vert.**

## 4. À MOITIÉ FAIT
Aucun fichier non commis, donc pas de branche « halb ». Mais deux réunions ne sont pas finies :

**a) Page d'après, `bba7a2ce63b1d247918d2edb37ebca68563ec657`** = e4a81cc77f7 + deux choses de JUMEAU-1 + mon essai 93 corrigé :
- `b8fd5711038f7f0f2a7f3ff6b6a0ae0d9e7836f1` : les appuis ne mesurent plus la page avant de dessiner. JUMEAU-1 demande d'attendre sa mesure 3 + 3 avec gestes avant de la poser. Je n'ai pas reçu cette mesure. **Aucun essai n'a été joué sur la page réunie.**
- `32885fcf3ce2fa06572b35d58e34d997d9b9b547` : base du Leitstand, `LEIT.an` (ruhe-grund.js) et la classe `html.leit`. Clé éteinte, rien ne change.
- Pas suivant : lire le passé de JUMEAU-1, réunir l’app `f4c063d754bdee2322cd9e906d48a7f3c20c8769` (`c4/jumeau1-loesen-1224`, la clé `zwilling:leitstand_1226` côté app, **pas encore dans mon app**), bâtir la page dans l'app, série entière.

**b) Film (`zwilling:zeitfilm_1225`)**, tableau complet dans `compte4/reprise-1224/ZEITFILM-1225.md` :
- Sans gestes, trois passages : Wiedergabe 58,8 / 59,1 / 58,6 images/s, 0 arrêt > 200 ms ; Jetzt 59,2 / 59,1 / 58,8, avec 0 / 0 / 2 arrêts (267 ms au plus).
- Figures avec gestes : 60 images/s, plus long écart 75 à 101 ms. But tenu.
- Page avec gestes : dix appuis au-dessus de 200 ms (201 à 332). JUMEAU-1 a réduit : maison Kraftstoff 284 → 121. Restent, d'après son relevé, la première ouverture de la Simulation (403) et du Vorschau (318). But pas prouvé.

## 5. À FAIRE ENSUITE
1. **Finir la preuve de 6323843515** (3) et le donner à COORD. Fin : posé.
2. **Leitstand, priorité 1.** Réunir A à G en petits trains : JUMEAU-3 (A, B, E), SMART-3 (C, G), SMART-2 (mêmes chiffres), JUMEAU-1 (D), JUMEAU-2 (F), CSS-BUERO (aspect). Règles de réunion écrites au bas de ZWILLING-LEITSTAND-1226.md. Fin de chaque train : clé éteinte, la page est la même ; clé allumée, série verte à 390 et 1440 ; un seul sha.
3. **Page d'après** (4a). Fin : série entière verte, mesure avec gestes reçue.
4. **Film** (4b). Fin : trois passages avec gestes au critère du 1 ; alors dire à COORD que la clé peut s'allumer.
5. **Six points de SMART-2 sur la ville**, aucun commencé :
   - Empfehlung, chefin, 1440 : la page dit « nichts mehr offen » et « Probe 0 Std. », Smart dit « 225 Std. blieben offen ». La page compte la semaine affichée à partir de maintenant (`motoren-klar.js`, `ruhe.js#vergleich`). La période de Smart n'est pas connue : question posée à SMART-2, sans réponse. Fin : même nombre, ou la phrase nomme sa période.
   - Verlauf à 390, app claire : coins blancs à côté des coins arrondis du haut de la feuille.
   - 390, textes coupés par « … » : « An fällige Aufgabe erinnert: … » et la ligne sous « Dein Fall wartet hier ».
   - Erfahrung à 390 (einsatzleiter) : « rechnet … » coupé de 61 px.
   - Wirkung et Autopilot à 1440 : la pastille « 1 » couvre « Materialwirtschaft » ; d'autres couvrent « Einsatzleitung », « Bestätigt », « Nachgewiesen », « Baustellen ».
   - 390 (fuhrpark, verwaltung) : 1 à 4 px entre « 13 Änderungen ansehen » et « 2 ».
6. **Plus ancien** : prévenir Z3 pour b7-folgen (`scripts/vor-der-pose/alle-schirme.mjs`) ; image du bureau 1440 à CSS-BUERO ; jouer `wily-ja.mjs` chez lohn et einsatzleiter ; causes sans bouton (absage, lohn, bett, bau, kenntnis) ; bancs le dimanche ; banc « zehn » n° 1 : deux ERR_FAILED en console à identifier.

## 6. Décisions et raisons ; ce qui ne marche pas
- **La page de JUMEAU-1 (b8fd571) n'est pas dans 6323843515** : pas encore mesurée, à sa demande.
- **Déplier les `:is(…)` à la construction** : aucun gain mesuré, retiré.
- **Un vrai changement de données rebâtit encore la ville** dans un cadre caché ; seule l'heure qui avance ne le fait plus.
- **« Roh: Zusagen Folgen »** avait deux noms : celui de SMART-2 est gardé (ablaufNamen.js).
- **`besterPlan/rechnen.js`** : la version de SMART-2 (lot 78) est gardée telle quelle.
- **Page 6751fb0753 : ne pas la reprendre.** `hat.js` n'y tourne pas ; réparé dans 481e90a2074.

## 7. Pièges
- **Clone partiel** : toujours `git -c gc.auto=0 …`. Un gc a pris 7 Go et presque rempli le disque. Jamais `git log -S` ni `-G`.
- **`BEW.push` après `teile/d4-eingabe.js` ne s'exécute jamais** ; test-93 le refuse.
- **Pas de `:has()`** sur body, html, header, #rahmen, #szene : tout le style est recalculé à chaque changement. Utiliser `data-hat`.
- **`kern.js`** : jamais mélangé à la main, toujours rebâti depuis l'app. Ne jamais commettre `echt/` ni `probe-h96.html`.
- **Conflit dans `rechner.gen.js`** (nacht, ersatz) : prendre un côté, puis relancer les deux scripts `zwilling-*-buendel-1224.mjs`.
- **`scripts/ablaeufe-1216/rassembler.mjs`** : je ne le relance pas, COORD le fait.
- **Mémoire 15 Go** : jamais construction, série et vitest ensemble ; vitest `--maxWorkers=3`. Mesures de vitesse seules sur la machine.
- **Durées** : construction 3 min ; série entière environ 50 min ; dix bancs environ 20 min ; vitest 13 min.
- **Images** : la série écrit plus de 2 Go dans `<dossier>/bilder` ; les effacer après.
- **Rouges sous charge** : test-17, 76, 77-zeitfilm, 90, 91 à 1440. Les rejouer seuls avant de chercher une faute.
- **Le dossier d'une série doit être neuf** : reihe.sh refuse un dossier qui existe.
- Construire l'app avec `neu:true` (bau.sh le fait), sinon l'ancienne page revient.

## 8. Outils
Dossier : `docs/plan-1217/compte5/reprise-1226/outils/LOTS-VILLE/`. Les scripts contiennent l'ancien chemin `/tmp/claude-0/s/414782769455/scratchpad` (S) : le remplacer partout. Ils attendent `S/outils`, `S/log`, `S/ap`, `S/bank`, `S/ess1`, l'arbre de la page dans `/home/user/busp` et celui de l'app dans `/home/user/zugk` (avec node_modules).

**Réunir la page et l'app, pas à pas :**
1. Page : dans busp, `git -c gc.auto=0 merge --no-ff <sha des fenêtres>`.
2. App : dans zugk, réunir la base de COORD, puis les sha des fenêtres.
3. `node scripts/zwilling-nacht-buendel-1224.mjs` et `node scripts/zwilling-ersatz-buendel-1224.mjs`.
4. `node scripts/planspiel-fassung/kern-bauen.mjs <fichier>` ; s'il diffère de `seite/kern/kern.js` de la page, le copier là et le commettre dans la page.
5. `bash recette-bau-r.sh /home/user/busp /home/user/zugk` : bâtit la page et la pose dans `public/planspiel-fassung/` ; doit dire « kern identique ». Pour bâtir une page plus ancienne que la tête : `git archive <sha> docs/plan-1217/planspiel-direkt-1223/seite | tar x -C <dossier>` et donner ce dossier.
6. `node scripts/zwilling-fichen-index.mjs` et `node scripts/planspiel-inventar-1222/inventar.mjs`.
7. Chercher `(?<!` et `(?<=` dans `src/` et dans `public/planspiel-fassung`. Commettre, pousser.

| Fichier | À quoi ça sert, commande |
|---|---|
| `bau.sh dist16` | construit l'app d'essai |
| `ganz.sh <nom neuf>` | série entière, dix bancs, « zehn », vitest ; résultat `S/ap/<nom>/ergebnis.txt` |
| `ziel66.sh` | les essais ciblés de 6323843515, à finir ; mettre un nom de dossier neuf à la place de s66b |
| `reihe-allein.sh <commit> <dossier neuf> 1440 390` | essais choisis, un à la fois : `PROBEN="test-76-ziel-plan" JOSAN_APP=/home/user/zugk` devant, depuis busp |
| `recette-bau-r.sh`, `seite-neu.sh` | page construite vers l'app |
| `ab.sh` | ouverture de la ville, avant et après, téléphone lent |
| `katalog-unterschied.mjs` | ce qui diffère dans le catalogue des Abläufe, sans rien écrire |
| `freitag.sh <commande>` | joue une commande avec l'horloge d'un vendredi |
| `ligne.sh "<ligne>"` | ajoute une ligne à « À poser » |
| `karte-ruhe.tsv` | les clés pour les bancs (nom et état, rien d'autre) |

Bancs, depuis l'app : `BANK_TMP=<dossier> node scripts/zwilling-loest-1224/<nom>.mjs --karte karte-ruhe.tsv --dist <dist16>`. Pour la vitesse : `film.mjs --min 5 --stopp 200`, `was-aendert.mjs` (reconstruit ou non), `stil-grund.mjs` (coût des styles par geste).

## 9. Questions ouvertes, pas vérifié
- Au Chef : aucune question ouverte de ma part.
- Rien n'a été vu sur un vrai téléphone : toutes les mesures viennent d'un navigateur ralenti.
- Pas vérifié : la version servie en production ; la cause de test-76 à 1440 sous charge ; le « 225 Std. » de Smart ; la page bba7a2ce63 (aucun essai).
- L'ancienne ligne « page 481e90a2074 et app 5277585ee45 » dans `prets/FILE-LOTS-1224.md` est dépassée : 6323843515 la contient et la remplace.

## 10. Rendez-vous
Aucune tâche programmée par cette fenêtre.
