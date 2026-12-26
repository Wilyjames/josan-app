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
- **La page de la ville en production est celle de l'app `d15356eb10141260ce191522a7c5f522007369bb`**, train 63, en ligne depuis le 26.12., 05:26 (dit par COORD à 05:45). Son commit est dans `c4/zug65-stand-0940` et `c4/zug66-stand-1050` (vérifié par git). Je n'ai pas lu moi-même la version servie.
- Étapes dites par COORD : Regler plus rapide (`076ad9de492`), train 25, 24.12., 16:48 ; ville calme, 24.12., 18:48, clé `zwilling:ruhe_1224` ; noms et couleurs des bâtiments, train 41 ; boutons qui règlent chaque problème, train 43, clé `zwilling:loest_alles_1224` ; Dossier, train 44, clé `zwilling:dossier_1225` ; panneau Smart + Wily, train 46, 25.12., 08:43 ; Vollbild de retour, train 51, 25.12., 13:44 ; « Ziel », train 53 ; moins de demandes au serveur, train 55, 25.12., 21:01, clé `netz:lese_sammler_1225`.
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
| « Bester Plan » lit les Nachweise (SMART-2, lots 75 à 78) | Même nombre partout, une phrase dit ce qui n'est pas vérifié | `planung:plan_ungeprueft_1226`, déjà « an » en production le 26.12. à 11:05 (PROD-CLES-1226-1105.tsv) |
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
- Pas vérifié : la cause de test-76 à 1440 sous charge ; le « 225 Std. » de Smart ; la page bba7a2ce63 (aucun essai).
- L'ancienne ligne « page 481e90a2074 et app 5277585ee45 » dans `prets/FILE-LOTS-1224.md` est dépassée : 6323843515 la contient et la remplace.

## 10. Rendez-vous
Aucune tâche programmée par cette fenêtre.

## 11. Ce que j'ai appris (Erfahrung)
**La ville**
- La page est un programme à part, sans React. Elle calcule tout au démarrage à partir d'une lecture. Quand des données arrivent, un nouveau cadre `stadt.html` caché se construit, prend la vue de l'ancien et le remplace. Presque toutes les fautes « ça disparaît tout seul » viennent de cet échange : un appui, une fenêtre ouverte, un « Rückgängig » doivent survivre au remplacement.
- Deux nombres qui se contredisent viennent presque toujours de deux calculs, pas d'un mauvais calcul. Exemple : « Woche » disait 8 Std. à sauver, « Bester Plan » 199. La réparation est un seul calcul pour les deux.
- « Nichts offen » ne se dit que si tout a été lu. Non lu, refusé et vide sont trois choses différentes ; la page doit les dire différemment.
- Pour la vitesse, ce n'est pas l'animation qui bloque : c'est la construction de la nouvelle ville, la mémoire à nettoyer, le style recalculé pour toute la page, et la mise en page forcée quand le code mesure avant de dessiner.
- La base d'essai change souvent d'elle-même (l'heure, les noms lus plus tard). Un banc doit attendre un état, jamais une durée.

**Le serveur et le réseau**
- Avec un réseau faible, c'est le nombre de demandes qui étouffe, pas leur durée. Une lecture groupée qui tombe se redemande groupée ; jamais éclatée en une demande par clé.

**Le Chef**
- Il juge sur l'écran, souvent au téléphone. Une chose cachée est pour lui une chose enlevée.
- Il veut un bouton qui règle le problème sur place, avec un résultat visible et « Rückgängig ». Une phrase sans geste ne lui sert pas.
- Il veut le petit lot en ligne dès qu'il est vert, pas une grande version.
- Il change vite un mot ; le dernier mot compte (« Prüfung » est redevenu « Machbarkeit » en quelques minutes).
- Il demande de comprendre avant de coder : lire les concepts, mesurer, ensuite changer.

**Ce que j'aurais voulu savoir le premier jour** : page et app sont deux arbres, et `kern.js` les relie ; un essai rouge à trois en même temps ne prouve rien ; la base de COORD bouge pendant qu'on essaie, donc on réunit d'abord et on joue la longue série une seule fois.

## 12. Erreurs
**Les miennes**
| Erreur | Cause | Coût | Comment l'éviter |
|---|---|---|---|
| `hat.js` ne tournait pas (page 6751fb0753, donnée à COORD puis retirée) | inscrit dans `BEW` après d4-eingabe.js, où plus rien n'est lu | une série perdue, trois fenêtres dérangées | regarder l'effet dans le navigateur avant de donner un sha ; test-93 le contrôle |
| Le Sammler cassait la connexion par lien reçu par mail | `SAMMLER` lu avant d'exister dans supabase.js ; trouvé et réparé par COORD (fccaf61f0d4) | une faute dans un lot déjà donné | essayer tous les chemins de connexion quand on touche supabase.js |
| Le poids du moteur attribué à un lecteur innocent | cause supposée, pas mesurée | du temps ; JUMEAU-2 avait déjà la vraie réparation | mesurer avant de changer, regarder la tête du train avant de réparer |
| « Cadre remplacé après Rückgängig » cherché longtemps | fausse alerte de A6, rejouée quatre fois sans la voir | du temps | rejouer d'abord le cas seul |
| L'outil du film mesurait aussi son propre travail | il lisait la place des figures dans la page | 40,8 au lieu de 44,3 images/s, tableau « avant » peu comparable | l'instrument ne touche pas la page |
| Une lecture git a lancé un nettoyage de 7 Go, disque presque plein | `gc.auto` pas éteint | 32 Mo libres au pire | `git -c gc.auto=0` partout |
| Essai 60 rouge après « könnte einspringen » | l'essai citait l'ancien mot | un rouge pour rien dans deux séries | changer le mot et son essai ensemble |
| Essai 93 et banc Dossier rouges sous charge | attente fixe de 60 ms ; clic sur le cadre qui s'efface | plusieurs rejeux | attendre l'état ; viser le cadre visible |

**Trouvées chez d'autres ou héritées**
- La ville calme cachait Vollbild, Suche et Ebenen au téléphone (une règle CSS). Le Chef l'a vu avant nous. Compter les boutons avant et après chaque page (`data-do`).
- « Planen darf nur die Einsatzleitung » (page 305cfb76e9b) fermait des boutons à d'autres métiers : retiré sur ordre du Chef.
- « Nichts wartet auf dich » alors que rien n'était lu (motoren-klar.js) : réparé avant la pose.
- Le train 65 contenait des lookbehind dans `alsVorschlag1226.js`, qu'un vieil iPhone ne lit pas (trouvé par SMART-1). Mon contrôle ne regardait que la différence avec la base : il ne pouvait pas le voir. La tête 6323843515 n'en a plus ; contrôler toujours l'arbre entier : `git grep -nE '\(\?<[!=]' -- src`.
- Un même geste réparé par deux fenêtres (« Das brennt », le poids du moteur) : annoncer le fichier avant de commencer.

## 13. Les interdits
**Du Chef, mot pour mot, ceux qui touchent la ville :**
- « Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. » (dans l'ouverture de cette fenêtre par COORD)
- « c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. » (24.12., 16:24)
- « La partie horizontale ne doit pas être modifiée et encombrée. » · « Qui vous a demandé de toucher aux entêtes et à la barre de nav ? » (relevé dans REGLES-ET-ERREURS.md)
- « laisse les 14 clés éteintes pour l'instant » (22.12., 08:06). La liste est dans `compte4/reprise-1224/CLES-PAS-ALLUMEES.md`.
- `autopilot:geld_1214` ne s'allume jamais ; rien ne part seul vers Lexoffice.
- On n'enlève à personne les droits de son travail (25.12., transmis par COORD).

Toutes les autres règles : `compte4/reprise-1224/REGLES-ET-ERREURS.md`.

**Une vieille consigne qui ne vaut plus** : « Ne pas toucher PlanspielTor.jsx, Direkt.jsx, Host.jsx, band.js, steuerung/* » venait des fenêtres, pas du Chef. L'ordre de 16:24 la remplace. En-tête, menu et barre du bas restent interdits.

**Ce qui casse si on y touche mal** : `kern.js` écrit à la main ; `rechner.gen.js` mélangé à la main ; `BEW.push` après d4 ; `:has()` sur toute la page ; `supabase.js` et `storage.js` sans essayer connexion, lien par mail et réseau coupé.

**À ne pas prendre**
| Sha | Pourquoi | À la place |
|---|---|---|
| page 6751fb0753, app 531e144dd1 (qui la porte) | hat.js inactif | la tête 6323843515 |
| page 305cfb76e9b, 89b7b40d651 | ferment des boutons à d'autres métiers | déjà remplacées dans la ville en ligne |
| page 8276add5a2a | anciens mots de la barre | déjà remplacée |
| app 5277585ee45, febe32e45c4 | dépassées | 6323843515 |
| page bba7a2ce63 | pas encore essayée | après la série (partie 4) |
| clé `zwilling:zeitfilm_1225` | ne pas l'allumer avant la mesure avec gestes | partie 4b |

## 14. TOUTES les instructions du Chef reçues
**Dites dans cette fenêtre** (24.12.2026, heure de Berlin)
| Heure | Mot pour mot | État |
|---|---|---|
| après l'ouverture | « Execute » | faite : travail repris |
| 15:49 | « Tu dois améliorer le code du régleur dans le zwilling. Tu dois le faire. Le code du régleur, comment le régleur encadre les moteurs. Ça doit être optimisé. » | faite : 076ad9de492 et a9117f9cc9a, trains 25 et 27 |
| 15:49 | « Je parle du regler du zwilling » | faite, même lot |
| 15:49 | « Pour ça, tu dois d'abord comprendre comment ça consiste. Tu dois lire les deux concepts. Ne fais pas ça pour faire. Ne saute pas les étapes. » | faite : concepts lus avant le code |
| 16:22 | « Oui, mesure les moteurs d'abord » | faite |
| 16:23 | « Tu dois tout toucher. Je t'ai dit de ne pas te mettre des limites. Tu dois tout toucher. Là où c'est nécessaire que tu touches, tu dois toucher. » | règle suivie, reste valable |
| 17:32 | « Continue jusqu'au bout, livre la ville à COORD » | en cours : ville livrée jusqu'au train 63 ; la dernière réunion n'a pas encore son feu vert (partie 3) |
| 20:17 | « continu » (deux fois) | faite |

**Transmises par COORD** (les guillemets sont les mots du Chef ; sans guillemets, c'est la phrase de COORD)
| Date | Instruction | État |
|---|---|---|
| 24.12., 14:32 | La page refaite, calme et premium | faite, en ligne le 24.12. à 18:48 |
| 24.12., 16:24 | « c'est interdit de se donner des limites. […] Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. » | règle permanente |
| 24.12., vers 17:15 | L'assistant s'appelle Wily ; « fais attention au CSS » | faite dans la page ; règle permanente |
| 24.12., 17:33 | Tout part clé allumée, après essais clé allumée et écran premium | règle permanente |
| 24.12., 18:44 | Kontrollbogen ouvert au QM et au Projektmanager : la ville doit le proposer | faite (confirmé par COORD à 21:41) |
| 24.12., 23:08 | Chaque problème du Zwilling se règle avec un bouton, sur place, avec des alternatives | faite pour la plupart ; restent sans bouton : absage, lohn, bett, bau, kenntnis (partie 5) |
| 24.12., vers 23:16 | « tu devrais quand même mettre le nom des bâtiments (chaque profil), sinon on ne sait pas quoi est quoi » | faite, train 41. Le Leitstand du 26.12. la change : en vue normale, seuls les bâtiments touchés gardent leur nom |
| 24.12., 23:19 | « ils doivent avoir les couleurs et aussi avec leur nom » | faite, train 41 |
| 25.12., vers 00:30 | « mets le train 42 en prod dès que c'est vert » | faite |
| 25.12., vers 01:50 | « ok fait le concept » (DOSSIER-SMART-1225.md) | faite, clé `zwilling:dossier_1225` allumée |
| 25.12., vers 06:35 | « pourquoi je ne vois pas l'intégration de Smart et de Wily dans le Zwilling ? » | faite, train 46 |
| 25.12., 06:47 | La ville corrigée et les deux concepts à 100 % (CONCEPTS-100-1225.md) | en cours ; le compte exact n'est pas vérifié |
| 25.12., matin | Mots de la barre : Machbarkeit reste, Empfehlung, Absicherung | faite, train 46 |
| 25.12., 12:33 | « il n'y a plus le Vollbild modus dans le Zwilling » | faite, train 51 |
| 25.12., vers 14:55 | On n'enlève à personne les droits de son travail ; planification et paie réglables dans tous les modes ; standard 3 ; aucun « nie allein », aucun plafond à 3 | faite dans la page du 53 ; règle permanente |
| 25.12., vers 15:10 | Le film continu avec curseur du temps (ZEITFILM-1225.md) | en cours : construit, éteint |
| 25.12., 16:39 | L'app ne marchait pas en WLAN faible : beaucoup moins de demandes | faite, train 55 ; le but « divisé par trois » n'est pas revérifié ici |
| 25.12., 17:18 | Team dans la ville (TEAM-IM-ZWILLING-1225.md) | faite, clé `zwilling:team_1225` allumée en production |
| 25.12., vers 22:30 | Revenir sur les 5 dernières heures (« Letzte 5 Stunden ») | faite dans la page du 58 |
| 25.12., 23:18 | « allume l'animation dès qu'elle ne saccade plus au téléphone » | en cours : figures bonnes, certains appuis encore au-dessus de 200 ms |
| 26.12., matin | « Vorschlag » avant le Ja, « könnte einspringen » | faite dans 6323843515, pas en ligne |
| 26.12., vers 11:35 | « le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage » | commencée : seule la base commune est prête |
| 26.12., 11:48 | « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. […] » (texte entier : ORDRE-ARRET.md) | faite |
| 26.12., 12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres » | faite avec ces parties 11 à 15 |

Les consignes de COORD, toutes, mot pour mot : `outils/LOTS-VILLE/mesures/ordres-coord-mot-pour-mot.md`.

## 15. Mes stratégies
**Ce qui marche**
- **Trouver** : reproduire seul, au plus petit, avant de lire le code. Pour la vitesse, un profil du processeur (`film.mjs --stopp 200`, `stil-grund.mjs`) avant toute idée.
- **Réparer** : une cause à la fois, à la source du nombre. Écrire l'essai qui aurait vu la faute.
- **Essayer** : pendant le travail, les cinq à dix essais voisins ; la série entière une fois, sur le sha final. Un rouge de vitesse se rejoue seul.
- **Séparer mes rouges de ceux de la base** : rejouer les mêmes fichiers sur la base nue, dans un `git worktree`. Neuf minutes, et la discussion est finie.
- **Réunir** : demander à chaque fenêtre un sha posé sur la tête du moment ; ses fichiers à elle ; refaire les fichiers générés au lieu de les mélanger.
- **Livrer** : un sha, ses nombres, ce qui n'est pas dedans. Si une source bloque, livrer sans elle.

**Ce qui fait perdre du temps**
- Rejouer 50 minutes de série parce que la base a changé pendant ce temps.
- Construction, série et tests du code ensemble : la mémoire manque et les rouges sont faux.
- Attendre une retouche de plus avant de livrer.
- Deux fenêtres dans le même fichier sans se le dire.

**Ma recommandation pour la suite**
1. Finir d'abord 6323843515 : il porte tout le travail de la ville depuis 04:19 et ne demande plus que des essais.
2. Puis le Leitstand, partie par partie, dans cet ordre : une seule source pour les nombres (SMART-2, SMART-3), ensuite la phrase et les trois décisions (JUMEAU-3), ensuite la carte (JUMEAU-1), la Zeitleiste (JUMEAU-2) et l'aspect (CSS-BUERO). Sans la source unique, les nouveaux instruments montreraient encore des nombres qui se contredisent.
3. Montrer au Chef une image à 390 et une à 1440 après chaque partie, avant de bâtir la suivante.
4. Garder une seule fenêtre qui réunit et bâtit la page.

## 16. État dans le nouveau compte (26.12.2026, 15:05)
**Train 68 = ville + Leitstand (A, B, C, E, G) + 67 final** : `a56697fdc588288910db1bedac8777006d8c3a12`, branche `c4/leitstand-vereint-1226`. Pas encore vert. Clés `zwilling:leitstand_1226` et `zwilling:zeitfilm_1225` éteintes. Page dedans : `e0bddf8c2dc896ca5ddb76403e38a56c871e8bc2`. zwilling-nacht et zwilling-ersatz à redéployer ; 20261226011200 ne se pose pas.
Sortie de secours sans Leitstand, pas essayée et sans la fin du 67 : `95aacd4892d7843bf6cec100a3335ef4560fcc26` (`c4/stadt-kontrolle-pm-1224`, page e4a81cc77f7).

**Fait**
- 6323843515f vert (page 35/35, dix bancs à 0, vitest 14 601 verts et 5 rouges connus). Lot 79 réuni, lecteurs inscrits, `josan:platz:` admis au Diagnose.
- Page 5f1e78e33e9, série entière à 1440 : 123/124 (`mesures/reihe-5f1e78e33e9-1440.txt`). Rouge : test-91 21/22 (vitesse du film), à rejouer seul.
- test-23 : 16/16 sur e0bddf8c2dc, bba7a2ce63b et e4a81cc77f7. test-95 clé allumée : 31/31, 5/5 et 4/4, 74/74.
- Dans l'app a56697fdc58 : team, dossier, zahlung, live-stadt, smart-druck, psa à 0. **orte rouge** : à 390, dans la maison, « Nächster Raum » lu comme deuxième bouton plein. Hypothèse non prouvée : couleur lue pendant sa transition.

**En cours** : fin des bancs, vitest, puis rejeu de page (`outils/LOTS-VILLE/kette2.sh`). À 390 : JUMEAU-2 joue la série entière de 5f1e78e33e9.

**Reste** : orte seul trois fois ; test-91 seul ; résultat de JUMEAU-2 ; donner le vert à COORD.
**Train d'après** (JUMEAU-1 réunit) : 4fd709e43b1 (D, appuis), F de JUMEAU-2 (42abc514ff5 + 81dd2253f64), voix 06a3ba16558, page réparée de JUMEAU-3, SMART-3 00959d9a316. Là : trois passages du film avec gestes, puis film au TEST. Avant d'allumer le Leitstand : la feuille « Smart » couvre « Jetzt entscheiden », et une image à 390 et 1440 pour le Chef.

**Pièges neufs**
- `reihe-allein.sh` contient un vieux lanceur `eine.sh` : il ne donne pas la page directe aux essais 61 et 62. Prendre `reihe.sh` de la page, ou copier son `eine.sh`.
- test-29-leiste et test-33 ont besoin de `JOSAN_APP`.
- Avant de changer l'app pendant une série : prendre un autre arbre, test-33 lit l'app.

### 16:10 · Train 68 vert
`ce4c3c802306ab856145490825f56d9116697ae2`, donné à COORD. orte, tafel-finger, test-62 et test-93 n'ont rougi que sous charge ; verts seuls trois fois sur trois (les deux bancs aussi avec deux files). Une moitié de vitest avait perdu des processus par manque de mémoire : rejouée entière.
**Train d'après** : app `55eb08226631f9f3a380f335038fb6b440672e81` (`c4/stadt-naechster-1226`), page `e0827a2772a0a7be45e2a65ab95d552b7672a07d` (`c4/seite-kontrolle-pm-1224`). Pas essayé. Manque : les noms des bâtiments (JUMEAU-1), puis série à 1440 (moi), 390 (JUMEAU-2), film trois passages (JUMEAU-1), nombres pour 15 profils (SMART-2).
Pour ajouter un lot : fusionner sans commettre dans l'arbre de l'app et celui de la page, puis `outils/LOTS-VILLE/vereinen.sh "<titre>"`.


## Partie 17 : 26.12., 16:35 à 17:45 — le 68 final est vert, le train du Leitstand est réuni et gelé

**Train 68 : `af7aa2909ed2127fc053256899c6e25675ffd3a6` (c4/zug68-mit-67b-1226), VERT, donné à COORD à 17:45.** Il contient le 67b, le 67c, la réparation des trois plans (S5), la carte « Ketten » (`faul` au lieu de `lazy` nu) et les listes 331219de796. Preuves : construction ; `ziel-nachweise-1226.mjs` Chefin et Einsatzleitung, 1440 et 390 ; dix bancs à 0 ; Wily 12 578, 0 rouge ; code voisin 4 844 ; démarrage, Team, Smart 1 584 verts et 5 rouges de listes, réparés dans 2fb70a3f31b (pour le 69). Série `outils/LOTS-VILLE/end68.sh`.
- live-stadt et tafel-finger n'étaient rouges que sous charge. live-stadt note maintenant l'heure du film dans la ville, toutes les 20 ms ; limite inchangée.
- Dans un journal vitest « dot », ne pas chercher la lettre x : les avertissements en contiennent. Lire les totaux.

**Train du Leitstand (gelé, rien n'entre sauf un vrai rouge) : page `30a833949b79bfb95c6a211906605f115c442d87` (c4/seite-kontrolle-pm-1224), app `32ee7fc057b53cc99be95c6d3a9749fb45bc4ce4` (c4/stadt-naechster-1226).** Contient le 68 final, SMART-2, SMART-4, MA-TELEFON, JUMEAU-1, 2 et 3. En cours : série de la page à 1440 (`outils/LOTS-VILLE/leit2.sh`) ; 390 et 360 chez JUMEAU-2 ; film chez JUMEAU-1 ; vitest en trois : LOTS-RESTES 1/3, JUMEAU-1 2/3, LOTS-VILLE 3/3. Ensuite : dix bancs, images à 1440, 390 et 360 pour le Chef. « in Gefahr » peut baisser aussi clé éteinte (ohne Sperre kein Blockieren) : voulu par COORD.

## Partie 18 : 26.12., 18:47 à 19:10 — tête unique du Leitstand

App `9b84d52d1a368a5fd076390ff1b7ba8ec8e71186`, page `3199ec3566e7434715bdf0c370b8eaae7484cd78` : remplace la tête gelée de la partie 17. Ajoute SMART-2 `56fd7ecd76e` et la production 67e `eaa1b415bbd`. Construction bonne, dix bancs à 0, donnée à COORD pour le TEST.
- Conflit dans `wilyChat1225/satz.js` : les deux règles gardées, « … fällt aus, ich brauche Ersatz » lue en premier.
- Une construction et une grande série ensemble dépassent la mémoire : jamais les deux à la fois. La part 3/3 se joue en tranches (`reihe3.sh <arbre> 3`, tranches 40 à 60 sur 60) : on voit l'avancement et une coupure ne perd qu'une tranche.
- Suite : `end-leit.sh` (film, page à 1440, code changé), puis `reihe3.sh`.
- Pour la petite ville suivante : phrase d'effet de SMART-1 visible au téléphone (`seite/loesen.js`), lots de SMART-1, FONCTIONS-2, JUMEAU-2.
