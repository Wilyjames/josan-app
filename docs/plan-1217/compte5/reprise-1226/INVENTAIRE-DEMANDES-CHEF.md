# Inventaire de tout ce que le Chef a demandé · 24.12., 11:26 au 26.12., 13:55
Écrit par l'ancien COORD sur l'ordre du Chef (26.12.) et transmis au nouveau COORD. Les numéros renvoient à `CHEF-MOT-POUR-MOT.md`. Les demandes répétées sont réunies en une ligne.

**État du 26.12. à 18:30, après le 68 : 65 lignes avec « Wer ist da? » : 44 ✅ · 16 🟡 en partie · 5 ❌ pas encore visibles en production.** (À 17:20, contre le 67b : 43 · 17 · 4 sur 64.)
« En ligne » veut dire ici : le commit est dans 3f69a399b1a (`git merge-base --is-ancestor`), et la clé est notée allumée par COORD dans cette page. LOTS-RESTES n'a pas accès à la production et n'a pas rejoué les écrans.

Une ligne ne passe à ✅ qu'avec sa preuve en production. **Nouveau COORD : tiens cette page à jour après chaque train.**

## Zwilling (le jumeau, la ville)
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| ❌ | Zwilling = vrai poste de pilotage, informations structurées (**priorité 1**) | 204 | Pas en ligne. Les 7 parties sont réunies (`c4/stadt-naechster-1226` @ 69e60c8b40e). Manque : la série, les mêmes nombres pour 15 profils, les images au Chef. **Train Leitstand, LOTS-VILLE** |
| ❌ | Animation continue comme une vidéo, sans coupure ; l'allumer dès qu'elle ne saccade plus au téléphone | 159, 161, 188 | Code en ligne, clé `zwilling:zeitfilm_1225` éteinte. Manque : trois mesures avec gestes sur la page finale, le TEST, le regard du Chef au téléphone. **Train Leitstand, JUMEAU-1 et LOTS-VILLE** |
| ❌ | L'animation montre seulement des événements réels | 165 | Même clé que le film, donc pas encore visible. **Train Leitstand, JUMEAU-1** |
| ✅ | Voir en temps réel tout ce qui se passe, tous les profils | 162 | `zwilling:live_1225` allumée |
| ✅ | Voir les 5 dernières heures (Live et ville) | 181, 182, 187 | trains 57 et 58 |
| ✅ | Team intégré dans le Zwilling | 176, 177, 183, 186 | `zwilling:team_1225` allumée |
| 🟡 | Neuf moteurs précis, optimisés, calibrés | 155, 159, 163 | Calculs corrigés en ligne. Absicherung plus rapide (dd00a3f7001) **en ligne avec le 68, 17:53**. Manque : contrôle final par SMART-3 et l'arrêt d'une seconde (offeneWochen, JUMEAU-1) |
| ✅ | Régleur corrigé et calibré ; réglages tous reliés | 127, 135, 163 | 20261224018200 à 018900 en production |
| ✅ | Moteur « Ziel » compréhensible (avant : « inversé », « Woche ») | 139 à 141 | refait, « Vom Ziel zum Plan » |
| ✅ | Vollbild de retour | 138 | train 51 |
| ✅ | Noms des moteurs clairs et courts ; Machbarkeit reste, Empfehlung, Absicherung | 90, 107, 123, 124 | en ligne |
| ✅ | Nom et couleur sur chaque bâtiment | 80, 81 | train 41 |
| 🟡 | Un bouton pour régler chaque problème depuis le jumeau (Tankbeleg, LN, tous les profils et Abteilungen) | 78, 79 | En ligne pour beaucoup de cas (`zwilling:loest_alles_1224`). Manque : « Heute nicht da » et « Team: Abwesend » (cfb3016b38f). **Train Leitstand, SMART-3** |
| 🟡 | Ville et options moins encombrées, premium | 15, 120, 121, 123 | Vue calme en ligne (`zwilling:ruhe_1224`). Manque : la carte de la partie D. **Train Leitstand, JUMEAU-1** |
| 🟡 | Toutes les fautes du Zwilling réparées, à 100 % | 122, 155, 156 | 6323843515f et dd00a3f7001 **en ligne avec le 68, 17:53**. Nachweise non lus : dit par chaque plan, **en ligne avec le 67d, 18:27**. Personne en Urlaub proposée par Wily quand les absences ne sont pas encore lues : réparé, **en ligne avec le 67e, 19:05**. Manque : ce que la série du Leitstand trouvera : train Leitstand |
| ✅ | La nuit calculée sur le serveur, prête le matin | 82, 136 | en ligne |

## Smart
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| 🟡 | Les sept dimensions optimisées, urgent | 202, 203 | **2 sur 7 en ligne** : Erfahrung (67) et Kette (67b, 14ac54f5696, `smart:kette_klar_1226` allumée). Manquent : Assistent (974a15aeb31, SMART-1), Kompass (081d578321d, A6), Vorschau (b60a07f4e58, K7), Radar (9dc341f4f03, Z4) : **train Lage, CSS-BUERO** ; Zwilling (f29db6718a0, SMART-2) : **train Leitstand** |
| 🟡 | Smart et Wily intégrés à fond dans le Zwilling, les deux concepts à 100 % | 14, 20 à 27, 31, 32, 105, 106, 109, 112 à 119, 152 | En ligne en grande partie. Manque : une fois sur dix à 390, la ville se relit et ferme la fenêtre avec « Rückgängig » (pas rejoué) ; la phrase avant le geste dans la ville. **SMART-1** ; une seule application : **train quatre applications, SMART-3** |
| ✅ | « Bester Plan » proposé avant « Plan senden » | 22 | en ligne, aussi pour les semaines à venir |
| ✅ | Une proposition se voit comme « Vorschlag » | 200 | Dans l’app et dans la ville (29834fe6a69), **en ligne avec le 68, 26.12. 17:53** |
| 🟡 | « Nicht gelesen » : lire vraiment les données, pas effacer le mot | 23, 38 | `fehler:lese_tuer_1226` allumée. Manque : la ronde des lectures ratées, profil par profil (K7, après la Vorschau) et le Monatsabschluss vraiment lu dans la Lage (081d578321d, A6, **train Lage**) |
| ✅ | Maquette de Smart et Wily, puis dans l'app | 49, 76, 107 | construite et en ligne |

## Wily
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| ❌ | Entraîner Wily jusqu'à 95 %, comprendre tout le vocabulaire | 72 à 74, 157, 158, 160, 164, 166, 179, 201 | Pas atteint. L’élève E est fabriqué (1e681f2320c), un essai rouge, à juger par Z0 contre celui en ligne ; lehrerF ensuite. **FONCTIONS-1 et Z0, dès qu’il est meilleur** |
| 🟡 | Moteur de Wily optimisé | 203 | Premier pas en ligne (67). Au banc : phrases ratées 693 → 510, cartes fausses 117 → 35, mesurées avec les deux clés du lecteur comme en production (`josan:wily_trainiert_1225` allumée, `josan:wily_leser_vorn_1226` éteinte). Ces phrases ont servi à l’entraînement. Manque : vitesse (Z2 afa4c8cfff9), une seule voie. **69 puis 70, S5** |
| 🟡 | Wily fait tous les Aufträge et répond à toutes les questions | 14, 23, 73, 122, 149, 150 | Beaucoup en ligne. Relu sur le 67 : environ 33 phrases sur 222 manquent encore, environ 65 reçoivent « la App ne le fait pas ». Partie 1 (8c75149d723) : **69** ; parties 2 et 3 : **70, A1** |
| ✅ | Nouveau lecteur entraîné allumé | 189 | `josan:wily_trainiert_1225` allumée |
| ✅ | Marcher aussi sans IA | 100, 157 | en ligne, sur l'appareil |
| ✅ | S'appelle Wily, partout | 39, 40, 44 | en ligne |
| ✅ | Voix d'homme | 41, 171 | en ligne |
| ✅ | Le micro sans rien télécharger ; la voix peut passer par le serveur | 170, 171, 178 | en ligne (`josan:ohr_server_1225`) ; jamais essayé sur un vrai téléphone |
| 🟡 | Micro qui comprend, conversation fluide | 14, 99, 170, 171, 202 | Accent et bruit : 4715f9ee3f0 est en ligne. Manque : attendre le serveur jusqu’à 7 s, aucune phrase perdue (7f4a67e5096) : **70, FONCTIONS-2** ; un essai sur un vrai téléphone n’a jamais été fait |
| ✅ | Répondre d'abord à la question, sans ouvrir le plan | 170, 171 | en ligne |
| ✅ | Nouvel endroit, lisible, pour ses réponses | 99, 107 | train 43 |
| ✅ | Penser plus loin, faire ce qu'on ne lui demande pas | 164 | `josan:wily_denkt_weiter_1225` allumée ; planning et salaire seulement sur demande |

## Team
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| ✅ | Frag Wily dans Team côté Disposition, avec liens vers le Zwilling | 172, 173, 175 | `team:wily_buero_1225` allumée |
| ✅ | Donner les Aufträge à Wily depuis Team ; tout ce que Smart et Wily savent faire | 174 | `team:wily_alles_1226` et `team:wily_aus_chat_1225` allumées |
| ✅ | Photo en pièce jointe côté Dispo | 169 | train 53c |

## Planning, salaire, statistique, droits
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| ✅ | Planning et salaire jamais automatiques, seulement sur demande ; réglable | 143, 144, 153 | en ligne |
| ✅ | Rendre les droits de travail enlevés | 154 | fait le 25.12. à 14:59 |
| ✅ | Droits acceptés le 24.12. (« oui à tout », neuf points) | 51 à 54 | posés |
| ✅ | KW 53 dans l'app | 191 | 0 écart |
| ✅ | Fiches manquantes créées | 192 | 3 fiches |
| ✅ | Salaire quand le contrat change dans le mois | 194 | allumée ; agit dès janvier 2027 |
| ✅ | Module Lohn corrigé | 13, 142 | défauts connus corrigés ; restes à la main du bureau : passé COORD, partie 9 |
| ✅ | Statistique : tous les coûts réels remontent | 46, 142 | en ligne ; l'app dit ce qui manque encore dans les coûts |

## Écrans et aspect
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| 🟡 | Remettre les écrans cassés ou masqués, tous les modules | 128 à 133, 142, 145 | 15 profils relus contre le 22.12. par A4 (`ECRANS-REVENIR-1225.md`). **Une vraie perte trouvée** : Teamleiter, Lohn-Monat, « Was den Abschluss aufhält » et les points ouverts, depuis le 24.12. Remis, **en ligne avec le 67d, 26.12. 18:27**. Manque : Projektmanager, Statistiker et Geschäftsführung à relire contre le 22.12. (**A4**, après « Wer ist da? ») |
| ✅ | Changer de semaine et de date dans les modules (LN, Material…) | 129, 130 | en ligne |
| ✅ | Fonctions sans écran : inventaire et correction | 128, 133, 145 | relu contre le 66b par MA-3 (`CODES-SANS-ECRAN-1226.md`) : une seule fonction restait sans écran, la source d’un LN manquant (« Woher weiß Wily das? »), faite, part avec le 70 |
| 🟡 | CSS ultra premium partout, au téléphone aussi | 25, 123, 125 | Smart, ville, polices faits. Manque : Lage (**train Lage**), puis Anträge, Dokumente, Finanzen, Rechnungen (34536a5ec7e, pas encore vert). **CSS-BUERO, écran par écran, train à fixer** |
| ✅ | App penchée réparée, effet cockpit enlevé | 91 à 97, 101, 103, 104, 106, 108 | droite depuis le 25.12., 02:06 |
| ✅ | Barre de navigation avec son dégradé | 77 | en ligne le 24.12. ; redressé ensuite, car il penchait l'écran |
| ✅ | Démarrage sans texte d'erreur | 18, 19, 98, 110 | en ligne |
| ✅ | App en allemand seulement | 126 | en ligne ; l'accident reste lisible dans la langue de la personne |

## Serveur, vitesse, mise en ligne
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| 🟡 | Audit et correction du serveur : vitesse, sécurité, place | 16 | Fait en grande partie. Manque : le nettoyage de la base, ce soir 23:30 (**COORD et K7**) ; mesures du 27. et du 28.12. (**Z1**) |
| 🟡 | « L'app n'est pas utilisable » (réseau faible) | 167, 168 | Réparé. Manque : au réseau très faible, le champ de Wily arrive en 63 s et sa réponse en 180 s. 5d8eabd72bb : **69** ; e778dc14ece (A5, série à faire) : **70, à confirmer par COORD** |
| ✅ | Sauvegarde éteinte | 84, 86 | éteinte, personne ne la rallume |
| ✅ | Fichiers sortis de la base | 194, 197 | 280 sortis, 0 écart |
| ✅ | Toutes les migrations finies posées | 114, 132, 190, 193, 197 à 199 | aucune finie n’attend. 20261226011100 et 011300 posées le 26.12. à 15:23. 011200 ne se pose pas sans le mot du Chef. 011400 part avec le train Lage |
| 🟡 | Toutes les clés allumées, sauf les interdites | 45, 114, 132, 190, 193, 198, 199 | 3 des 9 allumées le 26.12. : `fehler:lese_tuer_1226`, `smart:kette_klar_1226`, `zwilling:ziel_nachweise_1226`. Les 6 autres : `josan:wily_leser_vorn_1226` (code en ligne depuis le 67 : **COORD, TEST d’abord**), `josan:oeffnung_spaet_1226` (69), `zwilling:zeitfilm_1225` et `zwilling:leitstand_1226` (train Leitstand), `smart:vorschau_1226` et `smart:radar_1226` (train Lage) |
| ✅ | Ses deux refus : cloches lues, données personnelles | 196 | restent éteintes |
| ✅ | Retirer `ln:box_datei_zuerst_1223` | 10 | retirée |
| ✅ | Trains 42, 47, 50, 52, 57 et 58 en production | 85, 126, 137, 146, 184, 185 | tous en ligne ; aujourd'hui le 66 |
| 🟡 | Aucun lot oublié | 11, 29, 114, 132 | Recompté contre le 67b (441 branches) : aucun lot fini oublié. Lots neufs sans train : voir la relecture de 17:20 plus bas |

## Passation
| | Demande | Messages | État et ce qui manque |
|---|---|---|---|
| ✅ | Prompt de reprise, passé de toutes les fenêtres, demandes, clés, canal | 205 à 211 | fait ; le nouveau COORD a pris la main à 13:27 |

## Relecture contre le 67b · LOTS-RESTES, 26.12., 17:20
Passées de ❌ à 🟡 : les sept dimensions (2 sur 7 en ligne). Passée de ✅ à 🟡 : les écrans remis (une perte trouvée chez le Teamleiter). Aucune ligne 🟡 n'est finie en entier : à chacune il manque ce que dit sa colonne.

**Lots poussés que je ne trouve dans aucun train** (têtes de 68, 69, 70, Leitstand, Lage, quatre applications) :
| Fenêtre | Lot | Pourquoi ça compte |
|---|---|---|
| Z4 | 5d86a43b6ae, Minijob 2027 | **doit être en ligne avant le 31.12.** |
| MA-TELEFON | b87a52f657c, Baustellen-Postfach et autres textes au téléphone | état des essais à demander |
| SMART-1 | a8420193c31, effet d'une Einstellung sur les autres écrans (`zwilling:quer_wirkung_1226`) | réglages reliés, clé neuve |
| SMART-1 | f17a8e8eb3c, dernière étape de l'Audit-Probe (`audit:meldung_1226`) | clé neuve, l'app n'envoie rien |
| SMART-1 | 245ed42656f, « Falsch verstanden? » plus coupé | petit |
| SMART-4 | 76c6ab8b6c0, message du chat, rien deux fois | petit |
| A5 | e778dc14ece, Wily au réseau faible | série à faire |
| FONCTIONS-2 | 73d67499540 (`josan:ohr_anfang_1226`), encore en mesure | pas fini |
| Z2 | e26aceee583, Umsatz und Gewinn dans le Worker | noté pas vert |
| K7 | 6dfb0f8a805 (`perf:hat_marken_1226`) | noté pas vert |

Les lots de S1, S2, MA-1, MA-3, Z0, A1 et Z1 qui ne sont pas encore dans le 70 y sont prévus par `PROCHAINS-PAS-1226.md`.

## Qui fait quoi, et avec quel train (nouveau COORD, 26.12., 14:05)
Ordre du Chef, 26.12., 14:03 : « Tout ce que j'ai demandé doit aller aussi également urgemment en production. » Rien n'attend un gros train : chaque lot part dès qu'il est vert.

| | Demande | Fenêtre | Part avec |
|---|---|---|---|
| ❌ | Poste de pilotage | JUMEAU-3 réunit A, B, C, E, G ; JUMEAU-1 D ; JUMEAU-2 F ; SMART-2 nombres ; SMART-3 instruments ; CSS-BUERO aspect ; LOTS-VILLE sha final | 69 |
| ❌ | Animation continue | LOTS-VILLE (bba7a2ce63b), JUMEAU-1 mesure ; COORD clé au TEST, le Chef regarde | 69, clé après son regard |
| ❌ | Animation : événements réels | JUMEAU-1, LOTS-VILLE | avec le film |
| ❌ | Sept dimensions | SMART-1 Assistent, FONCTIONS-1 Erfahrung (déjà dans le 67), JUMEAU-2 Kette, A6 Kompass, SMART-2 Zwilling, K7 Vorschau, Z4 Radar ; CSS-BUERO réunit | prêtes : 68 ou 69 ; le reste dès que vert |
| ❌ | Entraîner Wily, 95 % | FONCTIONS-1 entraîne ; Z0 juge ; S1 et MA-1 suites ; A1 et Z1 examens | dès que meilleur que l'élève en ligne |
| ❌ | Moteur de Wily | S5 une seule voie ; Z0 lecteur ; Z2 vitesse ; S2 vérité | 67 en ligne ; suite 69 |
| 🟡 | Neuf moteurs précis et calibrés | SMART-3 contrôle | 68 en ligne ; reste le contrôle |
| 🟡 | Un bouton pour chaque problème | SMART-3 | dès que vert |
| 🟡 | Ville moins encombrée | JUMEAU-1 (partie D) | 69 |
| 🟡 | Fautes du Zwilling | LOTS-RESTES | 68, 67d et 67e en ligne ; reste le train Leitstand |
| 🟡 | Smart et Wily dans le Zwilling, concepts à 100 % | SMART-1 (`CONCEPTS-100-1225.md`) | dès que vert |
| ✅ | « Vorschlag » visible dans la ville | LOTS-VILLE | 68, en ligne 17:53 |
| 🟡 | « Nicht gelesen » : lire vraiment | K7 (`fehler:lese_tuer_1226`) ; SMART-2 | 67 en ligne, clé allumée |
| 🟡 | Wily : tous les Aufträge, toutes les questions | A1 (`FEHLT-1225.md`, lot 1 : 8c75149d723, passage large pas encore fait) ; A4 ses modules | 67 en ligne ; suite 69, puis dès que vert |
| 🟡 | Micro, conversation fluide | FONCTIONS-2, vrai serveur au TEST | `wily-hoeren` en production ; suite après le 69 |
| 🟡 | CSS premium partout | CSS-BUERO | écran par écran |
| 🟡 | Audit du serveur | Z1 ; K7 et COORD nettoyage 23:30 | ce soir |
| 🟡 | Réseau faible | A5 ; Z3 réseau coupé | dès que vert |
| 🟡 | Clés allumées (9 restantes) | COORD, avec le lot de chacune | 67b à 69 |
| 🟡 | Aucun lot oublié | LOTS-RESTES, recompte après chaque train | recompte du 67 à faire |
| ❌ | Team, Wily, Smart et Zwilling unifiés (26.12. 15:06) | SMART-3 mène ; JUMEAU-2, MA-3, MA-1, Z3 : `AUFTRAG-VIER-APPS-1226.md` | après la 69 |
| 🟡 | Wily entraîné sans arrêt (26.12. 15:06) | FONCTIONS-1 ; phrases S1, S2, MA-3 ; juge Z0 | permanent |
| ✅ à relire | Écrans remis | A4 (`ECRANS-REVENIR-1225.md`) contre le 66 | |
| ✅ à relire | Fonctions sans écran | MA-3 (`CODES-SANS-ECRAN-1225.md`) contre le 66 | |

**66b EN PRODUCTION 26.12. 15:22** (726861db082, `index-DkbasdF8.js` servi par josan-cockpit.de, démarrage vu à 1440 et 390, 254 écrans) : accident « klemmt », rappel TÜV. **Migrations 20261226011100 et 011300 posées au TEST et en production à 15:23** (corps relus, 0 tâche en erreur sur 98) : « 5 Dokumente laufen ab » garde son nombre ; « Unbeantwortet » va à l'Einsatzleitung.

**67 EN PRODUCTION 26.12. 16:29** (f36ca79085a, `index-nNG0V_xY.js` servi par josan-cockpit.de, démarrage vu à 1440 et 390 ; au TEST avant : 254 écrans, 124 878 essais verts). Fonctions en production (401 sans clé) : wily-hoeren, ks-schaetz-waechter, lohnkosten-rechnen, zwilling-ersatz, zwilling-nacht. Clé `fehler:lese_tuer_1226` allumée.

**67b EN PRODUCTION 26.12. 17:00** (3f69a399b1a, `index-B-psAuoz.js` servi par josan-cockpit.de, démarrage vu à 1440 et 390 ; au TEST avant : 254 écrans, 15 511 essais verts). Fonctions zwilling-ersatz et zwilling-nacht, clés `zwilling:ziel_nachweise_1226` et `smart:kette_klar_1226` allumées. **67c** (Wily prend « den » pour un pronom, faute du 67) au TEST. 28 fenêtres sur 28 : interdits reçus et nettoyage faits (16:51).

**67c EN PRODUCTION 26.12. 17:24** (c120626dc0f, `index-D7sX6rRE.js`, démarrage vu à 1440 et 390 ; 254 écrans, 14 249 essais de Wily verts) : « den Krankenstand » ne devient plus « den Bus 5 » ; carte Ketten au réseau coupé. La vraie réparation suit dans le **67d** (règle réunie d0755daa435, Monatsabschluss du Teamleiter, « Bruno fällt aus » dans un chat, message à tous). **68** (la ville) part au TEST.

**68 EN PRODUCTION 26.12. 17:53** (af7aa2909ed, `index-7YT2tXC5.js`, démarrage vu à 1440 et 390 ; 254 écrans, 0 faute ; Wily 12 578 verts, 0 rouge ; dix bancs de la ville sur dix) : la ville. Fonctions zwilling-ersatz et zwilling-nacht redéployées à 17:54. Leitstand et film éteints.

**67d EN PRODUCTION 26.12. 18:27** (1eda2fa4430, posé 78b417bed54, `index-DCT9k_vO.js`, démarrage vu à 1440 et 390 ; 254 écrans, 0 faute ; gardes 1 785 fichiers, 22 587 verts, les rouges restants sont anciens) : Nachweise non lus dits dans les trois plans, Monatsabschluss du Teamleiter revenu, « Bruno fällt aus » dans un chat, règle réunie de Wily. Aucune fonction, aucune migration, aucune clé.
**67e EN PRODUCTION 26.12. 19:05** (eaa1b415bbd, posé c24589f6e2d au test, `index-BVaU2BPf.js`, démarrage vu à 1440, 390 et 360, 0 erreur ; 254 écrans, 0 faute) : Wily attend les absences et les qualifications avant de proposer un plan, sinon il dit ce qui manque ; 0/6 personnes en Urlaub avec la réparation, 6/6 sans. La phrase est relue dans les fichiers servis en ligne. Aucune fonction, aucune migration, aucune clé. **6c86c109ddb n'est pas dans ce train** : à prouver d'abord (69).
**LAGE EN PRODUCTION 26.12. 19:45** (5cc1976375a, posé e44f5a407e2, `index-DzeVwxbn.js`, démarrage vu à 1440, 390 et 360, 0 erreur ; 254 écrans, 0 faute ; migration 20261226011400 posée 19:35) : Lage réunie, Kompass, Radar, Ketten. Clés éteintes en production ; `smart:vorschau_1226` allumée au TEST.
**FAUTE DU CHEF 26.12. 19:12, au STAGING** : Zwilling → « Ausführen » → « Ja » (rappel Leistungsnachweise aux Sakra) → toute l'app plante, le Zwilling se ferme ; staging très lent. Mesuré : ville ouverte = 30 à 90 appels par 5 s sans fin (film allumé ou éteint, donc production aussi exposée). ❌ pas réparé : JUMEAU-1 (relectures), LOTS-VILLE (échanges de la ville), JUMEAU-3 (preuve du geste).

67 = Wily et Lage ; 67b = accident « kleinen Unfall », Umsatz d'un client, ligne TÜV (S5 040599862e0) ; 68 = la ville ; 69 = poste de pilotage.

## Ses consignes permanentes (elles ne se terminent pas)
| Consigne | Messages |
|---|---|
| Aucune règle, limite ou prudence inventée | 11, 42, 47, 54, 132 |
| Mettre en production dès que c'est vert, ne rien accumuler, clés allumées | 3, 4, 11, 29, 45, 63 |
| Trancher soi-même, ne plus lui demander | 11, 47, 65, 107, 134, 197 |
| Se synchroniser avec toutes les fenêtres (20 min), aucune sans travail | 5, 17, 43, 55, 71, 83, 87, 88, 102, 111, 195 |
| Un écran neuf est premium avant la production | 25, 45 |
| Lire tout, sans survoler ; répondre à toutes ses questions | 8, 9, 30, 117 |
| Regarder la production avec le compte test, corriger les erreurs vues | 18 |
| Il change lui-même les modèles | 33, 34, 56 à 61 |
| Travailler de façon responsable | 11, 197 |
| Rien d'automatique vers Lexoffice | INTERDITS |

## Ce qui n'est pas compté ici
Ses simples questions, les ordres sur les fenêtres et les modèles, et ce qu'il a dit directement dans d'autres fenêtres : partie 14 du passé de chacune, surtout MAQUETTE, CSS-BUERO, A4 et A5.

**Nouvelle demande du Chef, 26.12. 17:15 : ❌ « Wer ist da? »**, une feuille où l'Einsatzleiter dit chaque semaine qui est disponible, simple, et le Zwilling travaille avec elle. A4 mène, avec Z4, SMART-2, JUMEAU-2, A1, Z3. Base posée au TEST et en production à 17:43 (20261226011500) ; écran fait dans l'app construite, pas encore en ligne. Détail : `AUFTRAG-VERFUEGBARKEIT-1226.md`.
