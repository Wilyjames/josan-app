# `josan:stimme_akzent_1225` — Wily : comprendre l'allemand parlé avec un accent

**Clé** : `read_from["josan:stimme_akzent_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucun téléchargement. Rien ne sort de l'appareil (décision 56). N'a d'effet qu'avec `josan:stimme_geraet_1224` et `josan:stimme_haus_1224`. Retour : enlever la clé, l'écoute est celle d'avant.

**Pourquoi** : le Chef, 25.12. : « il entend pas bien les questions ». Avec un accent français, le moteur écrivait « wäsche fach so wir sind mobilen fei » pour « Welche Fahrzeuge sind morgen frei? ».

| Avant | AN |
|---|---|
| La seconde écoute recevait aussi les mots de la première, même faux | une écoute STRICTE d'abord, seulement avec les phrases de la maison ; elle ne vaut que si une phrase entière de la maison en sort (`src/lib/stimme/hausSatz.js`), sinon tout se passe comme avant |
| Un son faible était réécouté faible | il est monté à un niveau normal pour la seconde écoute |
| Une pause d'une demi-seconde finissait la question | 0,9 s ; 2,6 s si la phrase n'est pas finie (« wer arbeitet am … ») ; la seconde écoute travaille déjà pendant la pause |
| Au tout premier chargement, ce qui était dit était perdu | la phrase en cours est gardée depuis la dernière pause |

**Les garde-fous.** Une phrase étrangère (« Wie hoch ist der Eiffelturm? ») n'est jamais pliée : chaque suite de trois mots doit exister dans les phrases de la maison. Un nom doit ressembler à ce qui a été entendu à ce moment-là, sinon la phrase stricte est refusée. Un mot qui efface ou change (« streiche », « lösche », « plane »…) n'est jamais ajouté par réparation. Rien ne s'exécute sans le « Ja ».

**Mesuré le 25.12.** Deux voix FABRIQUÉES qui lisent l'allemand avec des sons français (h muet, « ch » dit « sch », « r » français) ; noms inventés ; textes exacts :

| | avant | AN |
|---|---|---|
| 15 questions, deux voix (ont servi au réglage) | 10 sur 30 | 23 sur 30 |
| 15 questions neuves, deux voix, premier essai | 7 sur 30 | 14 sur 30 (16 après deux petits ajouts) |
| 30 phrases hors de la maison, deux voix | — | aucune pliée, sur 60 écoutes |
| sans accent, 480 écoutes des jeux du 24.12. | 368 | 406 ; 3 textes changés sans changer le sens (« hab ich » → « habe ich ») |
| 123 personnes et 36 lieux : les 60 écoutes des deux premières lignes | 17 | 39 |

DANS L'APP, au micro de la page, 15 questions du premier jeu : la bonne réponse 7 fois avant, 14 fois AN. La réponse part 2,1 s après la voix au lieu de 1,8 s (médianes, 11 phrases du second jeu).

**Whisper en premier : essayé, écarté.** Sur ces mêmes 30 sons, Whisper « small » (280 Mo) n’en écrit qu’UNE juste (« Verhiste, diese Vorkanke » pour « Wer ist diese Woche krank? »), 4 à 5 s de calcul par phrase. Avec les noms et des phrases de la maison en aide : 5 sur 30, encore loin des 23. Il reste ce qu'il était : l'aide pour les longues phrases d'un sujet étranger.

**Deuxième lot, 25.12., même clé.** Quand la phrase stricte ne passe pas, la phrase entière de la maison qui SONNE le plus près est prise (« wer ist diese woche gern » → « … krank », « vera du noch nicht gestempelte » → « wer hat noch nicht gestempelt »). Seulement des questions et « zeig mir », jamais un ordre qui change quelque chose ; elle doit être proche pour les deux écoutes et nettement plus proche que toute autre ; un nombre ou une heure entendus ne disparaissent pas ; ce que les deux écoutes disent pareil reste.

| Textes exacts, deux voix fabriquées à accent | sans la clé | AN |
|---|---|---|
| 15 questions toutes neuves | 14 sur 30 | 28 sur 30 |
| les mêmes, bruit de chantier fabriqué 10 dB sous la voix | 9 | 22 |
| les mêmes, bruit 5 dB sous la voix | 4 | 15 |
| 60 écoutes hors de la maison (celles du premier lot) | — | aucune pliée |
| 15 pièges voisins (« Wer hat heute noch nicht gefrühstückt? »), 30 écoutes | — | 4 pliées vers une question proche |
| sans accent, 480 écoutes | 368 | 410 |

DANS L'APP, les 15 questions neuves : 13 textes exacts. Avec bruit, 8 questions : 1 avant, 6 AN. La couche de Z0 (`gehoertRichten`) passe ensuite : sur 13 jeux, aucune phrase juste abîmée.

**Troisième lot, 25.12., même clé : « Ich bin nicht sicher. Meinst du …? »** Quand la question n'est que probable (deux phrases qui sonnent presque pareil, ou un mot long entendu tout autrement), Wily ne choisit plus : deux boutons, la phrase la plus proche et la suivante, ou « Nein, wie gehört: … ». Un appui pose la question. Un ordre n'est pas concerné : il montre déjà sa carte. Sur les phrases justes, Wily demande 5 fois sur 337 sans accent, 12 fois sur 103 avec accent, 15 fois sur 69 dans le bruit. Les 5 pièges pris à tort (sur 60 écoutes, dont 30 avec bruit) reçoivent tous la question.

**Pas prouvé** : la vraie voix du Chef, un vrai micro, un vrai chantier. Un accent fabriqué n'est pas un vrai accent. Encore mal entendu : « Wer kann heute einspringen? ».

**Quatrième lot, 26.12., même clé : les phrases courtes des Mitarbeiter** (`src/lib/stimme/kernSatz1226.js`). « Ich bin krank » était entendu « Ewig gern ». Si aucune phrase de la maison n'est sûre, l'appareil réécoute le même son avec environ 90 phrases seulement (krank, getankt, Tankbeleg, Schaden, zu spät, Schicht bestätigen, Urlaub, Material fehlt, Unfall, Handschuhe, Vorschuss). Sûr : la phrase. Pas sûr : deux boutons. Un montant ou une durée n'est repris que si l'écoute libre l'a aussi entendu, sinon deux boutons.

**26.12., même clé :** la liste courte a 231 phrases dans l'App der Mitarbeiter (86 au bureau), voir `josan-ohr-server-1225.md`.
