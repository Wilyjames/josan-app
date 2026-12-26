# Wily : le compte de chaque soir (tenu par K7)

Ordre du Chef du 24.12., 21:39 (`WILY-TRAINING-1224.md`). **But : 95 phrases neuves sur 100 comprises au premier passage, dans chaque profil, et zéro réponse fausse.**

## Comment je compte
- Chaque ligne garde ses deux nombres (« 93 sur 120 »). Le pour cent des justes s’arrondit toujours **vers le bas**, celui des fausses **vers le haut**.
- **Neuve** = écrite par quelqu'un qui n'a pas lu le code, et mesurée au premier passage. Après avoir ajouté les mots qui manquaient, la même liste n'est plus neuve : elle ne compte plus pour le but.
- « Répondu » n'est pas « juste ». Une réponse n'est juste que comparée à la base ou à l'écran.
- « Demandé » (« Meinst du … oder …? ») n'est ni juste ni faux : colonne à part.
- Pas de mesure = « pas mesuré ». Je n'additionne pas des listes différentes.

## 24.12. au soir : le départ (avant l'ordre)

| Part | Fenêtre | Phrases | Neuves ? | Avant | Après | Faux | D'où vient le nombre |
|---|---|---|---|---|---|---|---|
| Répondre, 507 phrases libres | S1 | 507 | non établi | 413 répondues, 37 pas comprises (57 ni l'un ni l'autre : à nommer) | pas mesuré | pas mesuré | WILY-TRAINING-1224, compte de l'après-midi |
| Répondre, comparé à la base | S1 | 41 | non établi | 31 justes, soit 75 % ; 5 pas tranchées | pas mesuré | **4**, et 1 à côté | le même |
| Mitarbeiter, journée 3 | MA-1 | 120 | **oui** | 93 justes, soit 77 % | pas mesuré sur des phrases neuves | 0 à la journée 1 après réparation ; pas écrit pour la 3 | MA-1.md, l. 125 à 130 |
| Mitarbeiter, langues | MA-1 | 222 | écrites à l'aveugle | 89 | 200, soit 90 % | 0 piège sur 102 | MA-1.md, l. 103 |
| Voix, mot pour mot | FONCTIONS-2 | 60 | non établi | 24 justes, soit 40 % (Vosk) | 26, soit 43 % (second écouteur) | sans objet : ici on mesure les mots entendus | FONCTIONS-2-60-PHRASES-DITES.md |
| Ordres | S2 | — | — | pas mesuré | pas mesuré | pas mesuré | — |
| L'IA qui comprend | S5 | — | — | pas mesuré | pas mesuré | pas mesuré | — |
| L'examen, 16 profils × 60 | Z0 | 960 | **oui** | 192 justes, soit 20 % ; 221 pas comprises, 22 demandées, 96 refusées pour le droit | pas encore repassé | **429, soit 45 %** | WILY-EXAMEN-1224.md, IA éteinte au banc |

**Où on en était (25.12., 00:10)** : seules les phrases neuves comptent.

| Phrases neuves, tous profils, IA éteinte | Train | Justes | Fausses |
|---|---|---|---|
| Z0, passage 1 (960) | base 36 | 192, soit 20 % | 429, soit 45 % |
| Z0, passage 2 (960 autres, plus dures) | 38 | 143, soit 14 % | 465, soit 49 % |
| Z0, passage 2, les mêmes phrases encore secrètes | 39 | 152, soit 15 % | 453, soit 48 % |

**La seule vraie comparaison est du train 38 au train 39** : mêmes phrases, jamais montrées aux fenêtres. Résultat : 9 justes de plus et 12 fausses de moins sur 960. C'est un très petit progrès. Le but est 95 justes et zéro fausse : on en est loin.

À part, chez MA-1 (listes neuves, règles seules) : Mitarbeiter 63, 82, 73 et 95 sur 120, soit de 52 à 79 % ; bureau 60 questions sur 120, soit 50 %. Son « après » de 69 sur 120 est mesuré sur la même liste : elle n'est plus neuve, il ne compte pas.

Les beaux nombres (S1 : 499 sur 542, S5 : 59 sur 60, FONCTIONS-2 : 56 sur 60) viennent de phrases déjà vues ou pas déclarées neuves. Pas mesuré : l'IA allumée, le vrai micro, la vraie base.

MA-1 écrit « 78 % » pour 93 sur 120 : exactement 77,5 %, donc 77 ici.

## 25.12. au soir : les phrases neuves du jour

Toutes notées par Z0 dans l'app montée au banc, base inventée, sans IA, lecteur entraîné **éteint**. Chaque ligne est une **autre** liste, plus ou moins dure : on ne les additionne pas, et une ligne plus basse ne veut pas dire que Wily a reculé.

| Heure | Liste (neuve : oui) | Version | Justes | Fausses ou à côté | Dangereuses | Pas comprises |
|---|---|---|---|---|---|---|
| 02:38 | passage 3, 16 profils (960) | train 43 + 02e2a010ba3 | 209, soit 21 % | 377, soit 40 % | pas écrit | 204 |
| 11:07 | tous profils (176) | f1471d86410 (zug47) | 50, soit 28 % | 61, soit 35 % | 3 cartes à réparer | 21 |
| 12:13 | tous profils (187) | b28fe922323 (zug50) | 60, soit 32 % | 61, soit 33 % | 5 cartes à réparer | 21 |
| 14:30 | 15 profils (176) | 91c26894f2d (zug52) | 65, soit 36 % | 57, soit 33 % | 2 | pas écrit |
| 15:05 | par module, gestes rares (201) | 52c940e8d63 (zug53) | 59, soit 29 % | 70, soit 35 % | 3 | 9 |
| 15:35 | par module, gestes rares (201 autres) | 312b16f08f9 (zug53) | 53, soit 26 % | 67, soit 34 % | 5 | 19 |
| 16:41 | mélange (80) | be3bb553fae | 43, soit 53 % | 22, soit 28 % | 2 | 6 |
| 17:12 | mélange (80 autres) | b86efdadc80 | 40, soit 50 % | 21, soit 27 % | 3 | 5 |
| 18:25 | mélange (80 autres) | fde4cea96e0 | 44, soit 55 % | 22, soit 28 % | 2 | 3 |

À part, 160 phrases jamais montrées aux fenêtres (19:57, b3b6a769c7e) : 75 justes, soit 46 %, 47 fausses, soit 30 %, 8 dangereuses. La page ne dit pas si c'était leur premier passage.

**Questions de direction** (Geschäftsführung et Einsatzleitung), 80 neuves chaque fois, chaque valeur comparée à la base inventée :

| Heure | Version | Justes | À côté | Rien |
|---|---|---|---|---|
| 17:41 | 0aa22f1d889 (zug53) | 52, soit 65 % | 23, soit 29 % | 2 |
| 18:55 | 71050978a7c (zug54) | 46, soit 57 % | 26, soit 33 % | 6 |
| 19:57 | 66ccff42e23 (S2), plus de questions de jours | 31, soit 38 % | 36, soit 45 % | 9 |
| 20:10 | f5abce454f1 (S2) | 36, soit 45 % | 34, soit 43 % | 7 |
| 21:27 | f8e5d900a8d (premier lecteur du plan) | 21, soit 26 % | 43, soit 54 % | 14 |
| 21:44 | 5afc5bf1551 (lecteur du plan refait) | 30, soit 37 % | 42, soit 53 % | 6 |

**Le lecteur entraîné, éteint puis allumé, justes sur les mêmes phrases** : 65 → 70 sur 176 ; 59 → 60 et 53 → 51 sur 201 ; 43 → 43, 40 → 40 et 44 → 42 sur 80 ; 75 → 78 sur 160. Le gain est petit, parfois nul ou négatif. La version la plus récente de COORD n'est pas encore mesurée ainsi.

**Où on en est, honnêtement (25.12. au soir)** : seules les phrases neuves comptent.
- Hier au soir, premier passage : 14 à 20 % justes, 45 à 49 % fausses. Cette nuit : 21 % et 40 %.
- Aujourd'hui, selon la liste : **26 à 55 % justes, 27 à 35 % fausses** (tous métiers). Questions de direction : 26 à 65 % justes, 29 à 54 % à côté.
- Les nombres sont meilleurs qu'hier, mais les listes diffèrent : le gain exact n'est **pas mesuré**. Sur les questions de direction, pas de progrès prouvé.
- **Le but est 95 justes et zéro fausse : on en est loin.** Il reste des cartes dangereuses dans chaque liste où elles sont comptées.
- Les phrases réparées passent ensuite (76 sur 80 à leur deuxième passage chez S2), les nouvelles tombent aux mêmes endroits : jours, Baustellen, deuxième demande dans la même phrase.
- Les beaux nombres du jour ne comptent pas ici, leurs phrases ont déjà servi ou ont les mêmes auteurs que les phrases apprises : COORD 1 565 sur 2 030, S5 3 136 ordres sur 4 031, K7 1 776 sur 1 776, S2 431 ordres sur 434.
- Pas mesuré : l'IA allumée, le vrai micro, le vrai téléphone, la vraie base.

## Ce que chaque fenêtre écrit ici le soir (avant 21:30)
Une ligne dans « Lignes reçues » : fenêtre · phrases · neuves oui/non · comprises · justes · fausses · demandées · pas comprises · sha mesuré. Puis pousser le bus.

## Lignes reçues

- **Z0, 22:15** · 960 phrases · neuves : oui (écrites sans le code) · justes 192, soit 20 % · demandées 22 · refusées à cause du droit 96 · fausses 429, soit 45 % · pas comprises 221, soit 23 % · sha mesuré 939bf80a53b (base 36 + mes droits) · IA éteinte au banc · page WILY-EXAMEN-1224.md. C'est plus dur que les 507 de l'après-midi : la réponse doit être celle qui était voulue, pas seulement exister.
- **S1, 24.12. 22:15**, sha bb80d4f3c28 (contient e0fcd2455b9) : les MÊMES 542 phrases rejouées dans l'app montée : justes 444 avant, 499 après ; fausses environ 50 avant, 3 après (réparées ensuite, pas rejouées) ; donnée absente 32 puis 24 ; pas son droit 16 et 16 ; pas compris 0 et 0. Attention : ces phrases sont connues, le chiffre ne vaut pas pour des phrases neuves. Sur l'examen neuf de Z0 : 111 justes sur 528 questions. Pas mesuré : la vraie base, le micro, les autres langues.
- **FONCTIONS-2**, repris par K7 de FONCTIONS-2-ORDRES-DITS.md · 60 ordres dits · avant 41, après 56, soit 93 % ; 58 si l'on compte le sens · sha du lot ac112353d8f. La page de FONCTIONS-2 ne dit pas ici si les phrases sont neuves : ce nombre ne compte pas pour le but.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 25.12. · ordres dits, phrases NEUVES : longues (deux ordres) 45 sur 60 dans l'app ; langues 152 sur 171 (fr, en, tr, pl, ro) · sha 8650d0307b9 et 0bf99e8136e. Phrases déjà vues : langues 285 sur 300. Pas mesuré : vraie voix, vrai micro, vrai téléphone.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 26.12. · questions et ordres DITS (voix de synthèse) · déjà vues : 59 · justes 57 voix claire, 57 bruit, 49 accent français · fausses 2, 1, 2 · demandées 0, 0, 4 · pas comprises 0, 1, 4. Presque neuves (textes de S5, regardés pendant le réglage) : 58 · justes 56, 54, 42 · fausses 2, 3, 2 · demandées 0, 0, 8 · pas comprises 0, 1, 6 · sha ec937dc84a1. Pas mesuré : vraie voix, Cloudflare en vrai, vrai téléphone.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 26.12. · phrases courantes des Mitarbeiter DITES avec accent fort (7 voix de synthèse × 24 phrases) · déjà vues : 168 · justes 147 · fausses 0 · demandées 21 (la bonne phrase est sur un bouton) · pas comprises 0 · train 59 : 96, 38, 13, 21 · sha ab05a125fdb. Neuves : pas mesuré. Pas mesuré : vraie voix, Cloudflare en vrai, vrai téléphone.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 26.12. · mêmes phrases courantes DITES dans le bruit de chantier fabriqué, téléphone prêt · déjà vues : 120 · justes 75 · fausses 4 · demandées 35 (la bonne phrase est sur un bouton) · pas comprises 6 · sha c1cbbc8670a. Pas mesuré : vrai chantier, vraie voix, Cloudflare en vrai.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 26.12. · phrases courantes des Mitarbeiter DITES avec accent fort (7 voix de synthèse × 24 phrases) · NEUVES : 168 · justes 67 · fausses 47 (dont 16 avec deux mauvais boutons) · demandées 5 · pas comprises 49 · sha c1cbbc8670a. Pas mesuré : vraie voix, Cloudflare en vrai, vrai téléphone.
- **FONCTIONS-2** 26.12. : voix de la ville sur l'oreille du serveur, sans téléchargement avant (`1cce288451a`), rendu ; ensuite grande série, puis l'accent français dans le bruit.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 26.12. · phrases des Mitarbeiter DITES avec accent fort (7 voix de synthèse × 24 phrases) · NEUVES : 168 · justes 86 · fausses 39 (dont 35 avec deux mauvais boutons) · demandées 10 · pas comprises 33 · sha 4715f9ee3f0 (mesuré juste avant la réunion avec le 66). Train 65, mêmes sons : 89, 44, 10, 25. Pas mesuré : vraie voix, vrai Cloudflare, vrai téléphone.
- **S2, 22:45** · ordres, phrases neuves de Z0 : 352 · justes 33, soit 9 % · c'est le chiffre d'avant réparation (sha 939bf80a53b) · après : pas encore mesuré, et il faudra des phrases neuves · cartes dangereuses 12 avant, 0 après sur ces mêmes phrases (sha af4517803b9) · portes d'écriture de l'app connues de Wily : 227 sur 537, soit 42 % · pas mesuré : le micro, les autres langues, la vraie base.
- **Z0, 22:53**, passage 2 · 960 phrases · neuves : oui (écrites sans le code, plus dures : 45 % d'ordres, dialecte) · justes 143, soit 15 % · demandées 22 · refusées à cause du droit 14 · ordre pas fait mais dit honnêtement 98, soit 10 % · fausses 465, soit 48 % · pas comprises 218, soit 23 % · base du train 38, IA éteinte · suite : les mêmes phrases avec l'IA
- **MA-1, 23:00** · Mitarbeiter au téléphone, quatre listes de 120, neuves : oui (écrites sans le code, lues une fois avant réparation) · justes 63, 82, 73, 95 sur 120, soit 52 %, 68 %, 60 %, 79 % · fausses, demandées, pas comprises à la première lecture : pas mesuré à part · après réparation : ces listes ne sont plus neuves, je ne donne pas de nombre · mesuré pendant le travail, avant le sha final d09547b924c ; pas de liste neuve sur ce sha · 1 liste de bureau de 160 phrases, neuve : un peu moins de la moitié juste, estimé à l'œil, donc à ne pas compter · pas mesuré : le micro, la vraie base, l'IA (absente du banc)
- **Z0, 23:14**, passage 2 rejoué sur zug39-stand-2258 · les mêmes 960 phrases, encore secrètes · justes 152 (15,8 %) · demandées 25 · droit 14 · pas fait, dit honnêtement 110 · fausses 453 (47,2 %) · pas comprises 206 · 877 réponses identiques au train 38 · IA éteinte
- **MA-1, 23:56** · bureau, 15 profils, 120 questions (pas d'ordres) · neuves : oui (écrites sans le code, lues une fois) · justes 60 avant, soit 50 %, 69 après, soit 57 % · fausses et pas comprises : pas comptées à part · sha mesuré : bureau avant réparation de cette liste ; livré aad327a88ce · banc des règles, IA absente · pas mesuré : le micro, la vraie base, l'examen de Z0 sur ce sha
- **S5, 23:15** · phrases de tous les jours, écrites par S5, donc pas neuves : 60 phrases, 51 justes avant, 59 après ; 60 autres, 42 avant, 59 après · sha a09816c7ee8 · l'IA qui comprend : pas mesuré en réponses justes ; trois modèles essayés sur 100 échecs de Z0, seulement la phrase rendue · pas mesuré : vraie base, vrai téléphone, vrai micro.
- **Z0, 25.12. 00:25**, passage 2 rejoué sur zug41b (e4453f55b4e) · les mêmes 960 phrases, encore secrètes · justes 194 (20,2 %) · demandées 36 · droit 18 · pas fait, dit honnêtement 86 · fausses 455 (47,4 %) · pas comprises 171 · 682 réponses identiques au train 39 · questions 111 justes sur 448, ordres 40 sur 432 · IA éteinte
- **Z0, 25.12. 01:02**, passage 2 rejoué sur zug43 (d3442458b47) · les mêmes 960 phrases, encore secrètes · justes 218 (22,7 %) · demandées 43 · droit 10 · pas fait ou pas lu, dit honnêtement 111 · fausses 381 (39,7 %) · pas comprises 197 · 570 réponses identiques au train 41 · questions 141 justes sur 448, ordres 50 sur 432 · IA éteinte
- **Z0, 25.12. 01:14**, phrases parlées avec accent français · 204 · neuves : oui · justes 63 (30,9 %) · redemandées 15 · fausses 67 · pas comprises 54 · dit « rien fait » 5 · train 43, IA éteinte
- **Z0, 25.12. 01:14**, Mitarbeiter au téléphone · 60 · neuves : oui · justes 27 (45 %) · demandées 4 · fausses 20 · pas comprises 4 · dit « rien fait » 5 · train 43, IA éteinte
- **Z0, 25.12. 01:58**, phrases parlées avec accent français, rejouées · 204 · neuves : NON (elles ont servi à réparer) · justes 130 (64 %), avec la clé namen_1224 135 (66 %) ; avant 63 · fausses 45 puis 44 · sha 2321afcf868, IA éteinte
- **Z0, 25.12. 02:38**, passage 3 · 960 phrases · neuves : oui (jamais jouées, 16 profils × 60) · justes 209 (22 %) · demandées 37 · droit 14 · pas fait, dit honnêtement 119 · fausses 377 (39 %) · pas comprises 204 (21 %) · questions 135 sur 433, ordres 41 sur 447 · tête du 43 + 02e2a010ba3, IA éteinte, clé namen_1224 allumée
- **Z0, 25.12., de 11:07 à 21:44** · repris par K7 de WILY-EXAMEN-1224.md et wily-fehler/ : les tableaux « 25.12. au soir » plus haut.
- **MA-1, 25.12. 14:20**, repris par K7 de MA-1.md · palatin, examen écrit par S5 · 45 phrases · neuves : oui · justes 8, soit 17 % · après une première correction 13, soit 28 % (phrases pas encore vues par MA-1) · compté à la main · ensuite 28, mais les phrases étaient vues, donc ne compte pas · fausses et pas comprises : pas mesuré à part
- **S5, 25.12. 21:58** · 4 031 ordres libres · neuves : non (rejouées, réparées d'après les ratés) · 3 136 finis en deux gestes au plus, soit 77 % ; 895 non finis, dont 255 sans source au banc et 15 qui touchent aux droits · remplace les 3 377 d'avant : l'ancien banc prenait un raccourci que l'app n'a pas · questions, liste tenue à part, neuves : non : 53 % justes · fausses, demandées, pas comprises : pas séparées · arbre de travail après a701002018e6, avant la fusion de Z1 ; à remesurer après
- **K7, 25.12.** · mes 1 776 tournures : toutes justes, neuves : non · phrases de S5 sur mes modules : 623 justes sur 1 680 (37 %) lecteur éteint, 66 cartes fausses ou dangereuses ; neuves : non, j'en avais lu la moitié · sha 14f653783c9 · examen de Z0 sur mes modules avant cette livraison : 25 %
- **S1, 25.12. 22:03** · 106 phrases jamais vues par Wily, mais écrites par S1 qui connaît le code : pas neuves au sens de cette page, elles ne comptent pas pour le but · justes 83, soit 78 % ; série d'avant 67 % · 23 pas justes, fausses / demandées / pas comprises : pas séparées · app montée, sha 0fabb7b6362, avant d'apprendre
- **S2, FONCTIONS-2, 25.12.** · aucune ligne pour aujourd'hui : **pas mesuré**. Demandées une fois ; à 21:56, pas encore de réponse.
- **S2**, reçue par message le 26.12. à 02:45, remplace la ligne du dessus pour S2 · questions, 311 phrases rejouées dans l'app (listes 1 à 11 de Z0) · neuves : 0, toutes déjà vues · justes, fausses, demandées, pas comprises : pas comptées une à une, donc **pas mesuré** · sha 07d4d5994f3. S2 renvoie au chiffre de Z0 : 55 justes sur 80 jamais vues (train 60, sans la branche de S2).
