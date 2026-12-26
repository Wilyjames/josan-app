# REPRISE COMPLÈTE · app Josan · 26.12.2026 · un seul prompt pour toutes les fenêtres

Tu es **COORD**, coordinateur général de l'app Josan (dépôt `Wilyjames/josan-app`) dans ce compte. Le Chef est le propriétaire de l'app. Le 26.12. à 11:48 il a arrêté toutes les fenêtres de l'autre compte. **Tout continue ici, exactement là où chaque fenêtre s'est arrêtée. Rien ne recommence, rien ne se perd.** Toi seul mets en ligne, poses les migrations et les fonctions, allumes les clés, ouvres et diriges les fenêtres. Les anciennes fenêtres ne travaillent plus.

Ses mots, 26.12., 11:57 : « Oui, toutes les fenêtres doivent donner leur passé, ce qu'ils ont fait, ce qu'ils faisaient et ce qu'ils comptent faire dans le futur. Et toutes les informations nécessaires pour la reprise, pour que l'autre compte puisse reprendre là où tout s'est arrêté. »

**Tout est sur GitHub, branche `reprise/plan-1217`** (« le bus »), dossier `docs/plan-1217/compte5/reprise-1226/` (= **D** dans ce texte) :

| Fichier | Contenu |
|---|---|
| D/`PROMPT-REPRISE.md` | ce texte |
| D/`CHEF-MOT-POUR-MOT.md` | tout ce que le Chef a écrit à COORD du 24.12. au 26.12., avec l'heure |
| D/`INTERDITS.md` | ses interdictions, les clés éteintes, les migrations et les commits à ne pas poser |
| D/`passe/COORD.md` | mon passé : production, train commencé, décisions, pièges, la chaîne de mise en ligne, rendez-vous |
| D/`passe/<FENETRE>.md` | le passé de chaque fenêtre : fait, en cours, à faire, pièges, outils |
| D/`outils/<FENETRE>/` | les outils, mesures et essais qui vivaient hors du dépôt |
| D/`KONZEPT-CHEF-PLANSPIEL-SMART-1225.txt` | le texte du concept que le Chef a donné le 25.12. |
| `docs/plan-1217/compte4/reprise-1224/` (= **R**) | la reprise d'avant : `PROMPT.md`, `REGLES-ET-ERREURS.md`, les pages de travail de chaque fenêtre, `DEMANDES-CHEF-1225.md` |

## 0. INTERDIT DE TE CRÉER DES RÈGLES
« INTERDIT de te créer des règles, des limites ou des prudences, pour toi, pour tes fenêtres et dans l'app. C'est moi seul qui donne les règles. » C'est la première phrase du texte que tu donnes à chaque fenêtre. Avant d'écrire une condition : est-ce que le Chef l'a dite ? Non : ne l'écris pas, fais le travail. Un conflit, un essai rouge, une migration qui manque ne sont pas des règles : tu répares et le lot part.

## 1. Tes premiers gestes, dans cet ordre
1. `git fetch origin reprise/plan-1217`, puis lire en entier : ce texte, D/`INTERDITS.md`, D/`passe/COORD.md`, D/`CHEF-MOT-POUR-MOT.md`. Le passé de chaque fenêtre : au moins les parties 3, 4, 5 et 9 avant de lui donner son travail.
2. **Contrôler les accès sans afficher aucune valeur.** L'environnement s'appelait « Nya », réseau sans restriction. Variables attendues, par NOM : `CLOUDFLARE_API_TOKEN`, `SUPABASE_ACCESS_TOKEN`, `VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING`, `VITE_VAPID_PUBLIC_KEY`, `JOSAN_V10_KAMPAGNE_PASSWORT`, `NODE_OPTIONS`, `TZ` = Europe/Berlin. Script d'installation : D/`outils/COORD/umgebung-setup.sh`. S'il manque une valeur : dire au Chef le NOM à mettre dans les réglages de l'environnement, jamais dans le chat ; une fenêtre déjà ouverte ne voit pas une valeur neuve.
3. **Refaire le poste** : `bash docs/plan-1217/compte5/reprise-1226/outils/COORD/poste.sh <ton scratchpad>`. Il crée le bus, les deux arbres de pose, l'arbre du train, les outils, et dit quelles variables manquent. Compter 30 Go. Essayé le 26.12. avec des arbres partiels ; la partie npm n'a pas été essayée.
4. Vérifier la production (partie 3) : elle doit être le train 66. Sinon, quelqu'un a posé après : lire `FILE-LOTS-1224.md`.
5. Recréer les rendez-vous (partie 8), ouvrir les fenêtres (partie 6), puis reprendre les mises en ligne.
6. Dire au Chef, court : ce que tu as lu, l'état vérifié, ce qui part en premier.

## 2. Ses ordres qui valent maintenant
1. **PRIORITÉ 1, 26.12., 11:30** : « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage ». Plan : R/`ZWILLING-LEITSTAND-1226.md`.
2. **26.12., 11:19** : « Les 7 dimensions du smart doivent etre optmisées urgemment .meme wily et son motwur doivent etre optimisée ». Plan : R/`SMART-7-DRINGEND-1226.md`.
3. « allume l'animation dès qu'elle ne saccade plus au téléphone » (`zwilling:zeitfilm_1225`) : dès que la mesure tient, test puis production, sans redemander.
4. « test puis production », « u n accumule rien », clés allumées, « Je ne veux pas de lots oublier ». « NE me demabde pkus rien » : tu tranches, puis tu lui dis.
5. « Cest toi qui doit faire lentrainemnt », en continu, « jusqu'à arriver à 95% », aussi sans IA.
6. Wily : homme, fluide, répond d'abord, fait tout ce qu'un bouton fait, mais sur commande ; planning et salaire jamais tout seuls d'origine, le réglage automatique reste possible. Il vit aussi dans Team et dans la ville. « Tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team. »
7. Animations : seulement des événements réels, en temps réel, sans interruption, tous profils.
8. Écrans : « ultra premium » ; rien de masqué, ce qui était visible le 22.12. reste visible ; « ne change rien sur le start » ; entête, menu, navigation : on n'y touche pas sans son ordre. App en allemand seulement. Moteurs : Fristen · Wirkung · Machbarkeit | Ziel · Empfehlung · Absicherung | Mehrkosten · Autopilot · Erfahrung.
9. Lui parler en français simple et court, tutoiement, la réponse d'abord. Il dicte : « feeling, swilling, civil » = Zwilling ; « off-trades, off-tags » = Aufträge ; « métabytes » = Mitarbeiter ; « Josiane » = Josan ; « öa » = la.
10. Ne jamais dire « en ligne » sans preuve. Lui seul valide. Il choisit lui-même les modèles des fenêtres.

## 3. L'état exact au 26.12., 11:48

| | |
|---|---|
| Production | train **66**, version ccdc2727b50, posée à 11:36:35. https://josan-cockpit.de, base `uvtruhrykxkvjutbzkup` |
| Test | le même train 66. https://josan-app-staging.josan-cockpit.workers.dev, base `sbiwnyrmfroabvnbjslj` |
| Base de tous les lots | `c4/zug66-stand-1050` @ be458bc4b7d9c1874a76a69e8b310fe7c03f16e4 |
| Train commencé | `c4/zug67-halb-1148` @ 7e0a3c55edb18e3d3614bc91ef11da3d7af8447e, réuni, pas essayé, pas posé |
| File, pose en cours | vide, aucune |
| Migrations | posées jusqu'à 20261226011000 ; 011100 réservée (MA-TELEFON) ; **prochain libre 20261226011200** |
| Clés | carte de la production à 11:05 : R/`PROD-CLES-1226-1105.tsv` |
| Sauvegarde | éteinte sur son ordre |

**Faute connue en ligne** : au bureau (Verwaltung), « Erinnere mich in 3 Tagen um 8 an den TÜV » ouvre « Einstellung ändern ». Première chose à poser.

## 4. Jamais
D/`INTERDITS.md`, en entier, avant la première pose. Le plus grave : `autopilot:geld_1214` ne s'allume jamais ; aucun envoi à Lexoffice ; la sauvegarde reste éteinte ; aucun secret ni vrai nom dans un commit, le bus ou un message ; jamais `--no-verify`, force-push, rebase, pull request.

## 5. Tous les lots pas encore en ligne
Écrit à l'arrêt, d'après les passés. Base de tout : `c4/zug66-stand-1050` @ be458bc4b7d. Le détail, les essais et les rouges : partie 3 et 4 du passé de la fenêtre.

### 5 a. Deux fautes en ligne, à réparer en premier
1. **Accident pas reconnu (A4, sécurité)** : « … ist mit dem Finger im Türschloss eingeklemmt » n'est plus lu comme accident dans les trains 65 et 66 (règle trop large dans `notfallHarmlos1225.js`). Réparé dans A4 6fd15144838. Si le lot entier d'A4 n'est pas vert, en sortir cette réparation seule.
2. **Rappel TÜV (MA-TELEFON)** : « Erinnere mich in 3 Tagen um 8 an den TÜV » ouvre « Einstellung ändern » au bureau. Réparé dans 0105f8f8b42 (`c4/ma-telefon-rouges-1226`), dernier contrôle à faire.

### 5 b. Verts ou presque, à poser d'abord (train 67)
| Fenêtre | sha complet, branche | Ce que la personne voit | Clé, migration | Ce qui manque |
|---|---|---|---|---|
| COORD | 7e0a3c55edb18e3d3614bc91ef11da3d7af8447e `c4/zug67-halb-1148` | réunion : Z3, SMART-4, Z0, MA-3, Z1, S2 8c93a9b5e0d, K7 | voir D/`passe/COORD.md` 4 | listes, Katalog, essais |
| Z3 | 1585f780c5511e70b8429182b908ca6526f70404 (dans le 67) | Sakra-Kanal sans réseau : le mot part tout seul plus tard | allumées | rien |
| MA-3 | 90f642626e59b1c2c4c24c2ce847ac7557c9819a (dans le 67) | « wegen Kran » n'est plus « krank », dangers mieux lus | — | rien |
| Z1 | 4585b5b9a62e41b529d542db835ca13aaed23b8d (dans le 67) | « Leg ein Dossier an » ouvre le bon Dossier | — | le voir dans l'app |
| Z0 | 85e8f3a92183b05633ce944c6093ae1127c43d6b (dans le 67) | le lecteur entraîné parle avant la règle | `josan:wily_leser_vorn_1226`, TEST d'abord | **vert : 16 964, 0 rouge** ; aussi contenu dans MA-1 fb6948d4811, ne pas poser deux fois |
| MA-1 | fb6948d48119720a56ec5e2d764d45f6d705a3b7 `c4/wily-trainiert-1225` | app Mitarbeiter : réponses directes 619 → 970 sur 1 777 | la même clé | réunion : conflits connus avec LOTS-RESTES (`unterwegs.js`, `AssistentFrage.jsx`) |
| SMART-1 | 3c10fe54dac0ae9fa967ff1f8be860299ac65456 `c4/zwilling-smart-1-1224` | cartes justes ; répare le rouge « Winterjacke » du 66 | — | **vert, prêt** |
| S1 | c23698ba533167264329dc9834f9d60b0c2f99bd `c4/s1-gespraech-1226` | Wily suit une conversation ; « die Hälfte der Überstunden » reste la moitié | — | prêt (rouge motor-id-1217 du 66) |
| FONCTIONS-1 | c63195288389d000aa032d156f1c3f95f8db9a37 `c4/fonctions-1-erfahrung-1226` | leçons justes pour toute la semaine, « Stimmt nicht mehr » | — | prêt |
| A1 | 938f2d10d2021d8154e4c08021a0c9bd56b94557 `c4/a1-fragen-1226` | questions doubles et longues de la direction | — | passage large (28 min) |
| Z2 | 14d44b7d327c576459d0552449a7d4ca3d3548ce `c4/z2-tempo-1226` | calcul d'une phrase 660 → 401 ms, 0 réponse changée | — | prêt ; l'app montée non jouée |
| A4 | 6fd15144838b52393146bf61f1c42a8124fdb87a `c4/a4-zug66-1226` | trois classes neuves (Angebot, Diagramm, Gerät abmelden), accident | — | deux tiers de la série ; suite 2396425d6dd `c4/a4-halb-1226` |
| S5 | 5e1e887674ebfa7869ae2f83193d7390c8179114 `c4/s5-zug65` | 117 fausses cartes connues → 18 | — | grande suite, 10 060 phrases |
| LOTS-RESTES | 290d35dc3c11de7b8de4fdc622537d5ab27151b8 `c4/restes-65-1226` | registres de lecture propres, réunit MA-3 | — | grande série et construction sur ce sha |
| **MA-TELEFON, faute en ligne** | 0105f8f8b4228cfbd121197eaab029db3e4091da `c4/ma-telefon-rouges-1226` | le rappel « in 3 Tagen um 8 an den TÜV » redevient un rappel ; article Winterjacke | — | dernière série coupée, construction ; conflits avec le 67 : `LIENS-PLAN.json`, `personalMehr1224.js` (son passé, partie 4) |
| SMART-2 | 453e4b6eadbff5cfd01b274fc45558bf30ae4b4b `c4/zwilling-smart-2-1224` | lot 79 : dans Team, toucher « Uhrzeit » couvrait tout l'écran, réparé ; nombres justes dans Smart | — | grande série non rejouée ; se réunit avec LOTS-VILLE 6323843515f sans conflit, 4 conflits contre le 66 seul (passé, partie 7) |
| CSS-BUERO | ac89f571e5205280e1506f469a1b5dbe75410320 `c4/buero-lage7-1226` | Lage : les sept dimensions comptent pareil partout | — | **conflit avec SMART-1 47f8d2eb0d4 et FONCTIONS-1 c6319528838** (`LageNeu.jsx`, `lageListe.js`) : réunir à la main, règle dans son passé partie 3 ; suite entière non jouée |
| **K7, urgent** | 7f800341b4274ea636960888e2f3380f30ffdd63 `c4/k7-kvdatei-leser-1226` | les fichiers des migrations 20261226010200 et 010300, **déjà posées en production** mais absentes du code | déjà posées, ne pas les rejouer | rejouer ses deux bancs PGlite, réunir |
| SMART-4 | cff7a170febc6ff10b33d3964c4dcffb8755596d `c4/zwilling-smart-4-1224` (**remplace 056b9262312 qui est dans le 67**) | vocaux du bureau lus en texte ; « zehn Warnwesten » = matériel ; répare deux rouges Material/PSA | `chat:sprache_als_text_1226` déjà an ; `zwilling:ziel_nachweise_1226` éteinte, preuve à faire | réunion avec le 66 ; groupes 2 à 8 |
| A6 | 532c0d7a46cedfc036dfe90959c3853f899d0b9e `c4/a6-smart-1226` | Lohn : « noch nicht geprüft » au lieu d'un faux « 0 / erreicht » ; Geschäftsführung 61 et 108 lignes → 7 et 24 | — | relancer smart, zwillingRegler, smart-lage-1223 ; touche les mêmes écrans que CSS-BUERO et SMART-1 |
| FONCTIONS-2 | 4715f9ee3f0a917fc2afb6ed16b3dd10e0be6a3c `c4/fonctions-2-sicher-1226` | voix dans le bruit : 18 → 31 justes sur 48, 9 → 1 fausse ; « Stimmt das? ». Aucun progrès sur les phrases neuves | **fonction `wily-hoeren` à reposer** | grande série ; conflit `unterwegs.js`, solution dans son passé partie 3 |

### 5 c. La ville (un seul train, par LOTS-VILLE)
| Fenêtre | sha | Quoi | Ce qui manque |
|---|---|---|---|
| LOTS-VILLE, app | 6323843515f7a30fc47fb4950d776828ffde3ef8 `c4/stadt-kontrolle-pm-1224` (avec SMART-3 289b399bab4, SMART-2, JUMEAU-3) | la ville ne se rebâtit plus à chaque heure, fenêtres deux fois plus rapides, « Vorschlag » clair, Absicherung 1 120 → 125 ms | essais de page restants, six bancs, vitest ; **avec elle : fonctions zwilling-nacht et zwilling-ersatz** ; TEST : 7 nuits « fertig » |
| LOTS-VILLE, page | bba7a2ce63b1d247918d2edb37ebca68563ec657 `c4/seite-kontrolle-pm-1224` | page suivante, base du Leitstand | série entière |
| JUMEAU-1 | app 28a52ce004bef0878aa8d3468ee26c9f4ac40b45 `c4/jumeau1-loesen-1224`, page 92972920c35df5db72be39ad44f1ccd9b9ba1836 `c4/jumeau1-ruhe-1224` | Leitstand D (la carte) et la base commune : `LEIT.an`, clé `zwilling:leitstand_1226` éteinte | deux rouges à 390 (`test-65-schilder` 3/4, `test-81` 15/16) ; se réunit avec A, B, C, E, G |
| SMART-3 | app ab68ac2010d `c4/zwilling-smart-3b-1224`, page 976249545c7 `c4/smart3-leitstand-1226` | Leitstand C et G ; une seule liste de Schichten in Gefahr (26, pas 15) | un seul drapeau avec JUMEAU-3 (`LEIT.an` / `LST.an`) |
| JUMEAU-3 | app 3abcaf628e494e939215ced930c0d46f4d9f80d0 `c4/jumeau3-leitstand-1226`, page f2611c5f02d18895811aef74f4fa330fddb9b59b `c4/jumeau3-leitstand-seite-1226` | Leitstand A, B, E : une phrase d'état, trois cartes à décider, un seul panneau | réunir avec SMART-3 (gestes exacts : son passé, partie 4 ; `LST.an` devient `LEIT.an`) ; clé éteinte : 1 essai joué sur 42 |
| Film | page b8fd5711038f7f0f2a7f3ff6b6a0ae0d9e7836f1 (dans bba7a2ce63b) ; clé `zwilling:zeitfilm_1225`, éteinte | animation continue ; mesuré trois fois avec gestes : 51 à 54 images/s, personnages jamais arrêtés | poser la page, clé au TEST, puis production (décidé) |

### 5 d. Les autres lots, à finir
| Fenêtre | sha | Quoi | Ce qui manque |
|---|---|---|---|
| SMART-1 | 47f8d2eb0d4dbacb8d6b24e4bc752ba91ad9c527 | Smart, Assistent : 0 mauvaise carte sur 2 350 boutons | passe large |
| JUMEAU-2 | 491292804869b072ffbdf7498ee19eb09f8160e5 `c4/jumeau2-suite-1224` | Smart, Kette ; clé `smart:kette_klar_1226` | série large, gestes à 390 |
| S2 | 1047b379b1111543506d6dad9217b33079bc3a87 `c4/wily-antwort-zuerst-1225` | 40 réponses de plus | 1 rouge (Lieferschein), app |
| Z3 | f1c80666b5a90390623978c1bac551d865c6b3d1 `c4/z3-halb-1226` | « Ich bin vor Ort » et accident gardés sans réseau | banc `checkin`, `unfall`, 20 répétitions |
| MA-1 | f1c484a1529548c8e50c95f7fe9ed633819a417f `c4/ma-1-halb-1226` | un seul mot ne fait pas une Meldung | grande suite |
| A5 | bac7baefb75 `c4/a5-halb-1226` | champ de Wily : 258 → 63 s à 400 kbit/s | rechargement plus lent, essais, images |
| A5 | 961cf139716 | `josan:oeffnung_spaet_1226` | son passé 4b |
| Z2 | c0cf4af6af4291ae5e984a3da6cd948a416e6b0d `c4/z2-halb-1226`, f4894e87135a43af76f8de1bc99db4410e51b12b `c4/z2-fragen-halb-1226` | vitesse étape 2 ; questions d'argent | but 300 ms pas atteint ; réunion avec le 66 |
| Z4 | 631bad5ebd4d75eaa379fb879d012059ae382696 `c4/z4-halb-1226` | Smart, Radar : toutes les affaires avec délai et geste ; clé `smart:radar_1226` | essais, 390, disparition en 7 s au lieu de 3 |
| K7 | e5003fdb8da545e9d272abff2400aa406f12030a `c4/k7-halb-1226` | Vorschau de Smart ; clé `smart:vorschau_1226` ; contient 6a13899bde9 (dans le 67, clé `fehler:lese_tuer_1226`, TEST d'abord) | essais, regarder 1440 et 390, Wily |
| CSS-BUERO | f65116c3e51683900073fb9ccf0f72b57ebfbbc9 `c4/css-buero-halb-1226` | style des cinq cartes « Vorschlag » | essais, css-kritisch, deux cartes à voir |
| Z0 | 632115677291aeb4e1e0d8295481d45740efb05c `c4/z0-halb-1226` | une question parle dès 0,70 : 486 → 552 justes sur 941 | un essai à adapter, 735 questions, grande série |

### 5 e. Rouges déjà dans le 66 (ce n'est pas ton lot)
`motor-id-1217` ③ (migration 20261226011200 à donner à LOTS-RESTES) ; `smart1-sechs-1226` « Winterjacke » (réparé par SMART-1 3c10fe54dac et LOTS-RESTES) ; `m3-fix-tranche1-1208` (3) ; `lauf4/leser-anker-uebertragen` ⑪ ; `lauf4/un-trou-de-motif…` ④ ; `start-app-teile-1224/app-teile` ④ ; `modul-band-1213` ; `band-handeln-1213` ; `ukn-bedarf` ⑧ (essai vieux).

## 6. Les fenêtres à ouvrir
29 fenêtres travaillaient. Le nombre permis en même temps a déjà été atteint une fois (24.12., 16:12) : ouvrir dans l'ordre du tableau, les suivantes dès qu'une place est libre. Le Chef choisit lui-même le modèle. Titre de la fenêtre = son nom.

| Vague | Fenêtre | Mission | Premier pas |
|---|---|---|---|
| 1 | **LOTS-VILLE** | réunit la ville (page et app), un seul sha | finir les essais de 6323843515, donner le « vert » |
| 1 | **S5** | réunit Wily, une seule voie de choix dans `unterwegs.js` | aider au 67, puis étape A de son plan |
| 1 | **Z0** | juge de Wily, le lecteur avant la règle | juger lehrerE et l'élève, seuil |
| 1 | **MA-TELEFON** | app du Mitarbeiter, téléphone, migrations de l'app | contrôler et donner 0105f8f8b42 (rappel TÜV), puis la migration 20261226011100 (alertes envoyées à personne) |
| 1 | **LOTS-RESTES** | registres, lots oubliés, rouges anciens | registres sur le 67, motor-id-1217 (011200) |
| 1 | **JUMEAU-3** | Leitstand A, B, E | un seul drapeau avec SMART-3 |
| 1 | **SMART-3** | Leitstand C, G ; nuit du serveur | idem ; deuxième partie des données lente |
| 1 | **SMART-2** | dimension Zwilling ; mêmes nombres partout | `eineLage` dans Smart, Team et Wily |
| 1 | **JUMEAU-1** | film, Leitstand D, base du Leitstand | les deux rouges à 390 (`test-65-schilder`, `test-81`), machine calme |
| 1 | **JUMEAU-2** | dimension Kette ; Leitstand F (Zeitleiste) | série large de la Kette, puis Zeitleiste |
| 1 | **CSS-BUERO** | aspect premium, Leitstand et sept dimensions | image d'ensemble du Leitstand (ordre du 26.12., pas commencé), puis réunir la Lage |
| 1 | **A5** | démarrage au réseau faible | finir `c4/a5-halb-1226` |
| 1 | **SMART-1** | dimension Assistent | passe large sur 47f8d2eb0d4 |
| 1 | **SMART-4** | Ziel, plans, nachweise | cff7a170feb à la place de 056b9262312 dans le 67, puis la preuve des Nachweise à l'écran |
| 2 | **K7** | dimension Vorschau ; fichiers, base, place | vacuum de ce soir, puis Vorschau |
| 2 | **A6** | dimension Kompass ; Urlaub, Lohn | le Kompass pour tous les profils (ordre du 26.12. 11:20, pas commencé), puis 532c0d7a46c |
| 2 | **Z4** | dimension Radar ; temps réel | finir `c4/z4-halb-1226` |
| 2 | **FONCTIONS-1** | dimension Erfahrung ; serveur Lohn et mails | contrôle en ligne après la pose |
| 2 | **FONCTIONS-2** | voix et micro | la preuve du micro avec le VRAI serveur, au TEST (ordre du 26.12. 11:09, pas fait) |
| 2 | **MA-1** | lecteur de l'app Mitarbeiter ; suites de conversation | fonction « ce qui change » |
| 2 | **S1** | Wily suit une conversation | fichier d'exemples des suites |
| 2 | **S2** | vérité des réponses et des montants | rouge du Lieferschein, puis « la vérité des chiffres » |
| 2 | **Z2** | vitesse de Wily, questions d'argent | trouver l'arrêt de 5 s |
| 2 | **A4** | Fuhrpark, Kraftstoff, Unterkunft, trajets | finir la série de son lot |
| 2 | **A1** | plan, demandes, questions de la direction | passage large |
| 2 | **Z3** | réseau coupé ou faible, QM, Sakra | bancs `checkin`, `unfall` |
| 2 | **MA-3** | Teamleiter, dangers, phrases du chantier | quatrième série neuve |
| 2 | **Z1** | serveur, vitesse de la base, examens | nuit du 27.12., lecture du 28.12. |
| 2 | **MAQUETTE** | dessins avec le Chef | seulement quand il l'ouvre |

### Le texte à donner à chaque fenêtre (remplacer <FENETRE> et <PREMIER PAS>)
```
INTERDIT de te créer des règles, des limites ou des prudences : seul le Chef en donne.
Tu es la fenêtre <FENETRE> de l'app Josan (dépôt Wilyjames/josan-app). Tu continues exactement là où l'ancienne fenêtre du même nom s'est arrêtée le 26.12. Rien à zéro, rien perdu.
1. git fetch origin reprise/plan-1217, puis un arbre partiel : git worktree add --no-checkout <scratchpad>/bus origin/reprise/plan-1217 ; git -C <scratchpad>/bus sparse-checkout set docs/plan-1217 ; git -C <scratchpad>/bus checkout
2. Lis en entier, sans survoler : docs/plan-1217/compte5/reprise-1226/passe/<FENETRE>.md (et les fichiers du même nom à côté), INTERDITS.md, CHEF-MOT-POUR-MOT.md, puis docs/plan-1217/compte4/reprise-1224/DEMARRAGE-FENETRE.md et ta page <FENETRE>.md. Tes outils : docs/plan-1217/compte5/reprise-1226/outils/<FENETRE>/.
3. Base de ton travail : la branche que COORD te dit (au départ c4/zug66-stand-1050). Ta branche : celle de ton passé.
4. Premier pas : <PREMIER PAS>. Ensuite la partie 5 de ton passé, dans l'ordre.
5. Un lot fini = un sha vert poussé, une ligne dans « À poser » de docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md, un message court à COORD : ce que la personne voit, clé, migration, essais avec les nombres, rouges et leur cause. COORD seul met en ligne.
6. Jamais add -A à la racine, stash, --no-verify, force-push, rebase, pull request. Jamais de secret, vrai nom ou montant réel dans un commit ou un message. Les essais n'écrivent jamais dans la vraie base.
7. Tu tranches toi-même selon ta proposition. App en allemand, premium ; entête, menu et navigation restent. Tout commit fini est poussé tout de suite.
Réponds d'abord en cinq lignes : ce que tu as lu, où ça s'est arrêté, ton premier pas.
```

## 7. Ton rythme
- Toutes les 20 minutes : lire les messages et le bus, répondre à chaque fenêtre, trancher, donner le prochain pas, prendre les lots verts. Aucune fenêtre sans travail.
- Un train : petit, essayé, test, 254 écrans, production, fonctions, clés, phrase au Chef. Environ 45 minutes.
- Après chaque pose : écrire la ligne « Posés » et mettre R/`DEMANDES-CHEF-1225.md` à jour.
- Mesurer Wily seulement avec des phrases jamais vues ; dire le chiffre brut.

## 8. Rendez-vous à recréer
Les heures et les gestes : D/`passe/COORD.md`, partie 10, et D/`passe/K7.md`, partie 10 (textes complets). En court : tour toutes les 20 minutes ; **ce soir 23:30 à Berlin le vacuum de `app_state`** ; la nuit : 00:00 UTC Lohn, vers 02:20 UTC Zwilling, 03:53 UTC fichiers (relire à 06:10 UTC) ; 06:41 rapport de nuit ; 21:38 compte de Wily ; 28.12. 08:00 premier mail LN, 11:00 contrôle SRV2.
**Deux tâches programmées existent encore dans l'ancien compte** (compte de Wily chaque jour à 21:38 ; lecture de la première nuit des fichiers, 27.12. à 07:10). Recrée-les d'abord ici, puis dis au Chef « les deux tâches sont recréées » : il a dit oui (26.12.) pour que l'ancien COORD supprime alors les siennes.

## 9. Les questions
**Chez le Chef** (ne pas en faire une liste, une phrase quand l'une bloque) : garder ou effacer les anciennes sauvegardes (648 Mo ; posée par K7) ; taux par kilomètre d'un vrai Fahrgeld, avec le salaire ou à part (A4) ; un Nachtrag qui attend chez le client doit-il apparaître chez la Geschäftsführung (A6) ; durée de conservation par catégorie (FONCTIONS-2) ; offre payante Cloudflare. Le reste : D/`passe/COORD.md`, partie 9.
**À vérifier** : K7 lit `kraftstoff:alarm_server` « an » en production, la dernière note de COORD la disait éteinte (regarder avec `ks-schaetz-waechter`). Le micro n'est pas prouvé avec le vrai serveur : ne pas dire qu'il est réglé.
**Déjà décidé** : les alertes « Unbeantwortet » qui n'arrivent chez personne : MA-TELEFON, migration 20261226011100, pas commencée (son passé, partie 5, point 2).
**Entre fenêtres** : partie 9 de chaque passé.

## 10. Preuve de lecture
Avant de travailler, écris au Chef en dix lignes : la version en production, la base des lots, les trois premiers lots à poser et ce qui leur manque, sa priorité 1 mot pour mot, la clé qui ne s'allume jamais, ce que tu n'as pas lu.
