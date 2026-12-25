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

**Où on en est, honnêtement (25.12., 00:10)** : seules les phrases neuves comptent.

| Phrases neuves, tous profils, IA éteinte | Train | Justes | Fausses |
|---|---|---|---|
| Z0, passage 1 (960) | base 36 | 192, soit 20 % | 429, soit 45 % |
| Z0, passage 2 (960 autres, plus dures) | 38 | 143, soit 14 % | 465, soit 49 % |
| Z0, passage 2, les mêmes phrases encore secrètes | 39 | 152, soit 15 % | 453, soit 48 % |

**La seule vraie comparaison est du train 38 au train 39** : mêmes phrases, jamais montrées aux fenêtres. Résultat : 9 justes de plus et 12 fausses de moins sur 960. C'est un très petit progrès. Le but est 95 justes et zéro fausse : on en est loin.

À part, chez MA-1 (listes neuves, règles seules) : Mitarbeiter 63, 82, 73 et 95 sur 120, soit de 52 à 79 % ; bureau 60 questions sur 120, soit 50 %. Son « après » de 69 sur 120 est mesuré sur la même liste : elle n'est plus neuve, il ne compte pas.

Les beaux nombres (S1 : 499 sur 542, S5 : 59 sur 60, FONCTIONS-2 : 56 sur 60) viennent de phrases déjà vues ou pas déclarées neuves. Pas mesuré : l'IA allumée, le vrai micro, la vraie base.

MA-1 écrit « 78 % » pour 93 sur 120 : exactement 77,5 %, donc 77 ici.

## Ce que chaque fenêtre écrit ici le soir (avant 21:30)
Une ligne dans « Lignes reçues » : fenêtre · phrases · neuves oui/non · comprises · justes · fausses · demandées · pas comprises · sha mesuré. Puis pousser le bus.

## Lignes reçues

- **Z0, 22:15** · 960 phrases · neuves : oui (écrites sans le code) · justes 192, soit 20 % · demandées 22 · refusées à cause du droit 96 · fausses 429, soit 45 % · pas comprises 221, soit 23 % · sha mesuré 939bf80a53b (base 36 + mes droits) · IA éteinte au banc · page WILY-EXAMEN-1224.md. C'est plus dur que les 507 de l'après-midi : la réponse doit être celle qui était voulue, pas seulement exister.
- **S1, 24.12. 22:15**, sha bb80d4f3c28 (contient e0fcd2455b9) : les MÊMES 542 phrases rejouées dans l'app montée : justes 444 avant, 499 après ; fausses environ 50 avant, 3 après (réparées ensuite, pas rejouées) ; donnée absente 32 puis 24 ; pas son droit 16 et 16 ; pas compris 0 et 0. Attention : ces phrases sont connues, le chiffre ne vaut pas pour des phrases neuves. Sur l'examen neuf de Z0 : 111 justes sur 528 questions. Pas mesuré : la vraie base, le micro, les autres langues.
- **FONCTIONS-2**, repris par K7 de FONCTIONS-2-ORDRES-DITS.md · 60 ordres dits · avant 41, après 56, soit 93 % ; 58 si l'on compte le sens · sha du lot ac112353d8f. La page de FONCTIONS-2 ne dit pas ici si les phrases sont neuves : ce nombre ne compte pas pour le but.
- **FONCTIONS-2**, écrit par FONCTIONS-2, 25.12. · ordres dits, phrases NEUVES : longues (deux ordres) 45 sur 60 dans l'app ; langues 152 sur 171 (fr, en, tr, pl, ro) · sha 8650d0307b9 et 0bf99e8136e. Phrases déjà vues : langues 285 sur 300. Pas mesuré : vraie voix, vrai micro, vrai téléphone.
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
