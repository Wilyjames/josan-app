# FONCTIONS-2 · accent fort : deux pistes mesurées

26.12.2026, hors ligne, même modèle Whisper turbo que Cloudflare (version int8), voix fabriquées, aucun quota. Bureau : 16 phrases écrites avant le réglage, 6 voix à accent. Mitarbeiter : 24 phrases connues d'anciens essais, 4 voix. 96 sons chacun. Sous −1 de confiance, le texte est vidé comme sur le serveur.

## A. Aide à l'écoute selon le profil, sans nom
| | aide d'aujourd'hui | aide du profil | gagnées / perdues | p |
|---|---|---|---|---|
| Bureau, toutes | 22 | 28 | 7 / 1 | 0,07 |
| Bureau, sans les phrases proches de l'aide | 16 sur 66 | 17 sur 66 | 2 / 1 | 1,00 |
| Mitarbeiter, toutes | 22 | 28 | 8 / 2 | 0,11 |
| Mitarbeiter, sans les phrases proches de l'aide | 18 sur 80 | 21 sur 80 | 5 / 2 | 0,45 |

**Lecture** : au bureau, le gain vient presque tout des phrases qui ressemblent à l'aide. Pour une phrase vraiment neuve, aucun progrès prouvé. Les p comptent chaque son comme indépendant, ce qui est trop favorable. Bon seulement pour y mettre les questions les plus fréquentes.

## B. Deuxième lecture avec un dictionnaire, tant que le moteur de l'appareil n'est pas là
Le juge `fernSatz1225.js` sait déjà rapprocher les sons, mais sans dictionnaire il croit que « Werfeldtote » est un mot. Aide d'aujourd'hui, appareil muet, dictionnaire de remplacement (`wordfreq`, 120 000 mots) :
| | juste | bon bouton | deux mauvais boutons | texte faux gardé | pas compris |
|---|---|---|---|---|---|
| Bureau, sans | 24 | 4 | 9 | 35 | 24 |
| Bureau, avec | 28 | 1 | 14 | 20 | 33 |
| Mitarbeiter, sans | 29 | 13 | 6 | 33 | 15 |
| Mitarbeiter, avec | 38 | 6 | 13 | 19 | 20 |

**Lecture** : presque moitié moins de textes faux, mais juste + bon bouton ne bouge presque pas (28 → 29, 42 → 44), et il y a plus de mauvais boutons. Ne compte que pour les premières phrases, avant que le moteur de 47 Mo soit chargé.

## Conclusion
Aucune des deux ne règle l'accent fort. Ces voix fabriquées exagèrent peut-être l'accent : je ne sais pas si 22 sur 96 ressemble à une vraie personne. **Le pas utile est une vraie voix** : dix minutes de vraies phrases, avant tout autre réglage.
Outils et bruts : `outils/FONCTIONS-2/echt-1226/` (`hBN.json`, `hN3.json`, `zaehl.mjs`, `paar.py`).

## C. Seconde lecture par le lecteur entraîné de Wily (« Meintest du … ? »)
Mêmes sons, textes de l'aide d'aujourd'hui. Seulement les textes dont le juge n'est pas sûr. Jusqu'à trois boutons ; le deuxième et le troisième seulement s'ils ont au moins 0,08. La bonne classe de chaque phrase a été fixée à la main avant de lire les textes entendus ; 4 sons (« Wir machen jetzt Pause ») n'ont pas de classe et ne comptent pas.

| Sûreté minimale du premier | Bureau, 57 textes : bon bouton / seulement faux / rien | Mitarbeiter, 55 textes |
|---|---|---|
| 0 | 34 / 23 / 0 | 43 / 12 / 0 |
| 0,2 | 30 / 14 / 13 | 42 / 6 / 7 |
| **0,3** | **29 / 10 / 18** | **37 / 4 / 14** |
| 0,42 | 27 / 6 / 24 | 32 / 2 / 21 |
| 0,6 | 15 / 4 / 38 | 30 / 2 / 23 |

Aujourd'hui, le juge des sons seul montre un bon bouton 9 fois au bureau et 14 fois chez le Mitarbeiter. À 0,3 le bon bouton est le premier 25 fois sur 29, et 34 fois sur 37. En moyenne moins de deux boutons.

**À garder en tête**
- Bon bouton = la bonne SORTE de question. Le jour, le nom ou le nombre peuvent encore être faux.
- L'app interroge déjà ce lecteur quand elle ne comprend rien. Je n'ai pas mesuré combien de ces réponses elle donne déjà : le gain réel dans l'app est donc plus petit que cet écart, et reste à mesurer.
- Le seuil 0,3 est lu sur ces mêmes phrases ; à confirmer sur des neuves.
- Textes vidés sous −1 : le lecteur n'y trouve presque rien (0 sur 21, 2 sur 14 à 0,3). Les vider reste juste.
Outil : `leser1.mjs`.

## D. Ce que l'app répond déjà à ces mêmes textes (26.12., mesuré)
Les 112 textes dont le juge n'est pas sûr, passés dans la lecture de l'app (lecteur de Wily allumé). « Juste » = la même réponse que pour la phrase bien écrite, ou la bonne sorte fixée à la main. Mêmes phrases que la partie C, pas des neuves.

| | Bureau, 57 | Mitarbeiter, 55 |
|---|---|---|
| Déjà juste | 23 | 32 |
| Demande avec le bon bouton | 7 | 1 |
| Autre réponse ou autre carte | 16 | 17 |
| Pas compris | 11 | 5 |

Ce que les boutons (sûreté 0,3) changeraient, seulement là où l'app se trompe ou ne comprend pas :

| | Bureau, 27 | Mitarbeiter, 22 |
|---|---|---|
| Bon bouton | 3 | 11 |
| Seulement de faux boutons | 8 | 3 |
| Rien montré | 16 | 8 |

**Lecture** : au bureau, presque aucun gain et plus de faux boutons que de bons : ne pas le construire. Chez le Mitarbeiter, 11 sur 22 rattrapés. Parmi les erreurs du Mitarbeiter, 7 ouvrent une carte « Nachricht » pour une simple question mal entendue (« Von ist meine Nächster Schicht »).
La partie C annonçait plus, parce qu'elle comptait aussi les phrases que l'app comprend déjà.
**Pas vérifié** : des phrases neuves ; un vrai Mitarbeiter.
Outils : `leser2.mjs`, puis `fragen95.test.js` du dépôt, puis `app-zaehl2.mjs`.

## E. Phrases neuves du Mitarbeiter (26.12., mesuré hors serveur)
20 phrases neuves, 6 voix à accent fort, 120 sons. Bonnes réponses fixées avant de lire les textes entendus. 20 textes vidés, 26 sûrs, 74 pas sûrs. Ces 74 :

| | Lecteur de Wily seul (aujourd'hui) | Avec `josan:wily_leser_vorn_1226` (Z0) |
|---|---|---|
| Juste | 39 | 41 |
| Demande avec le bon bouton | 5 | 11 |
| Autre réponse ou carte | 25 | 14 |
| Pas compris | 5 | 8 |
| Mes boutons en plus : bon / seulement faux | 16 / 6 | 8 / 6 |

**Décision** : ne pas construire de nouveaux boutons. Au bureau ils se trompent plus qu'ils n'aident ; chez le Mitarbeiter, la clé de Z0 pose déjà la question et mes boutons n'apportent ensuite presque rien (8 bons, 6 faux). Les deux mesures vont dans le même sens (partie D, avec la clé de Z0 : de 33 à 38 bonnes sur 55, puis 6 bons et 3 faux).
**Proposition à COORD** : allumer `josan:wily_leser_vorn_1226` au TEST.
**Au bureau, la clé de Z0 ne change rien** à ces textes mal entendus (30 sur 57 avec et sans).
**Pas vérifié** : un vrai Mitarbeiter ; l'écran lui-même avec cette clé.

## F. Correction de D et E, et la solution retenue (26.12., 16:30)
**Erreur dans D et E** : les textes bruts du serveur étaient donnés à l'app. En vrai, le juge des sons les corrige d'abord, demande « Meinst du … ? » ou dit qu'il n'a pas compris. Refait avec la vraie fonction (`fernRichten`), le téléphone supposé muet. Les nombres de D et E ne sont plus à utiliser ; la décision (pas de nouveaux boutons « Meintest du … ? ») reste.

Clé de Z0, textes incertains du Mitarbeiter, réponse fausse : 22 → 10 sur 59 (premières phrases), 13 → 10 sur 41 (phrases neuves).

**Solution : `josan:ohr_leser_1226`, éteinte.** 456 sons à fort accent.
1. Lecteur sûr à 0,9 : réponse directe au lieu de « Meinst du … ? ». 25 questions en moins sur 114 ; 24 réponses justes, 1 fausse. Phrases neuves seules : 8 justes sur 9.
2. Premier mot mal entendu : 8 réponses de plus justes chez le Mitarbeiter, aucune perdue. Phrases neuves seules : 1. La liste de mots a été écrite d'après les anciennes phrases : ce gain-là n'est presque pas prouvé.

**Ce qui reste perdu** : sur 24 phrases neuves en 6 voix, 26 textes vides et 14 refusés sur 144. La voix à l'accent arabe est la plus mal comprise. L'app n'y peut rien : le texte du serveur ne contient plus la phrase.
Outils : `zz-texte.test.js.txt`, `zz-app.test.js.txt` (à poser dans `src/__tests__/ohr-server-1225/`), `endlich.mjs`.

## G. La demande au serveur peut-elle aider ? (26.12., 17:00, hors serveur)
Même modèle que le serveur (Whisper large v3 turbo) sur cette machine, voix et noms inventés. Ici le décodage est simple ; le vrai serveur en compare cinq à la fois, il peut donc faire un peu mieux.

**Déjà dans la demande** : langue fixée sur l'allemand, mots de l'entreprise.

**Forme de l'aide**, 24 phrases, accents arabe et turc, mots justes sur 270 : aide d'aujourd'hui 113, sans aide 93, seulement des mots 108, « avec un fort accent : … » 100. Rien de mieux : garder l'aide d'aujourd'hui.

**Noms dans l'aide** (11 personnes, 6 Baustellen inventées), 12 phrases qui contiennent un nom, 5 voix sans l'arabe, 60 sons :
| | Sans les noms (aujourd'hui) | Avec |
|---|---|---|
| L'app donne la bonne réponse ou le bon bouton | 26 | 39 |
| Texte vide | 15 | 6 |

C'est le plus grand gain mesuré. Mais des noms de personnes partiraient chez Cloudflare. INTERDITS.md dit « aucune liste de noms n'est transmise » : rien n'est construit, à décider par COORD et le Chef. Limite : 17 noms ici ; l'aide n'a de place que pour une cinquantaine de mots de plus. Un nom dit à voix haute part déjà aujourd'hui dans le son.

**La voix arabe fabriquée n'est pas un bon juge.** Avec un accent très léger, presque l'allemand normal, la même voix est aussi mal comprise (« Wann » → « Fän », « Wie viel » → « Fee »). C'est le programme qui parle mal l'allemand, pas l'accent. Il ne faut régler Wily que sur une vraie personne. Les totaux d'accent des parties précédentes sont donc trop sombres quand la voix « r » y compte.

**Autre modèle de la même offre** : `nova-3`, hébergé par Cloudflare, accepte une liste de mots à favoriser. 0,0052 $ par minute au lieu de 0,000513. Sa page ne dit pas si l'allemand est pris en charge. À juger seulement sur le vrai serveur du TEST, un autre jour, avec des voix fabriquées.

## H. `josan:ohr_leser_1226` dans la vraie app (26.12., 17:15) : ces chiffres remplacent ceux de F
**Erreur dans F** : le banc supposait un téléphone muet mais avec son dictionnaire. Cela n'arrive pas. « 25 questions en moins sur 114 » n'est pas à utiliser. Les comptes de la clé de Z0 (22 → 10 et 13 → 10) viennent du même banc : le sens est probable, pas les nombres.
Dans l'app construite, téléphone à l'écoute, 30 sons choisis parce que la clé devait y changer quelque chose : 10 questions remplacées par la bonne carte, 7 mauvaises réponses corrigées, 0 perdue, 8 pareilles ou presque, 5 phrases d'accident. Avec la réparation de l'accident, 112 vient tout de suite (3 rejouées sur 3 ; une quatrième n'a pas été captée par le banc).
Quand Wily n'est pas sûr (« neue Veste »), « Meinst du … ? » reste.
