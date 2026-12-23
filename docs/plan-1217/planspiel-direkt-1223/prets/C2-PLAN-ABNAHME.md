EN COURS · recette de la page réunie (audit revue 05, P1 à P11) · corrections E1, E2, E3 dans `seite/`, épreuve `seite/abnahme/test-26-eine-rechnung.mjs` · dans l'app (h96h) : Zusage et Absage visibles en 3,0 à 4,1 s

## Page réunie (bus 133ccfa2fe6) et app h96h @ de1a6de72ff (23.12., 13:14 à 13:45)
Exemplaire inventé (aucun vrai nom), page dans son cadre comme dans l'app, vrais clics à 1440 et 390, tour des vues à 360. Images : `captures/abnahme-05/`.

**Dans l'app** : Zusage → ville **3,0 s** (1440) et **4,1 s** (390) ; Absage **3,1 s** et **3,5 s**. h96d était entre 4,7 et 5,7 s : D3 est fermé sur ce banc. Dernière lecture par compte : 6/6. Aucune erreur de page, rien d'écrit.

| Point | Ce que j'ai fait | Ce que l'écran a répondu | Verdict |
|---|---|---|---|
| P1 | « Höchstens an Mehrkosten » = 100 €, le montant exact, 300 €, vide | « Grenze überschritten », « Grenze eingehalten » (au centime), rien quand le champ est vide | JUSTE |
| P2 | « Probe: Der Kraftstoffpreis fehlt » ; plan avec changement de véhicule sans prix | « Zu bestätigen. … noch ist kein Preis bekannt », « Bekannt sind … Es fehlt: 2 Fahrzeugwechsel ohne Betrag ». Jamais « eingehalten » | JUSTE |
| P3 | Fahrzeit 10, 26, 27, 200 min, vide | 27 min jusqu'à la fin ; arrivée 14:13 / 14:29 / 14:30 / 17:23 / 15:54 ; machbar 17, 1, 0, 0, 0 min : recalculé à la main, exact | JUSTE dans la Simulation, **FAUX dans la Vorschau (E1)** |
| P4 | Une personne, puis un véhicule retirés des données pendant une simulation | « In deiner Simulation nicht mehr frei : … steht nicht mehr im Wochenplan / im Fuhrpark », heures et coûts avant / après, garder ou prendre | JUSTE. Heures ouvertes / possibles / faisables / sûres : la somme tombe juste, mais **E2** |
| P5 | Deux sources manquantes ; coupure ; retour | « Live · teilweise gelesen · 2 fehlen » à côté de l'heure, la source nommée avec « fehlt seit » ; « Verbindung unterbrochen · Letzter Stand » ; retour seul | JUSTE. Retour après une mise à jour : même maison, pièce, objet, cas et hypothèse (test-27, 4 sur 4 à 1440 et 390) ; chaque nombre ouvre ses lignes (test-25, C1) |
| P6 | « Geht es auf? » | Qui est demandé par plusieurs chantiers, heures en conflit, redistribuées, confirmées (0) | JUSTE, sauf la liste des chantiers (**E2**) |
| P7 | Une personne et un véhicule absents ; puis 20 personnes et 5 véhicules | « Ohne Eingreifen offen » vient en premier, puis occupable, reste, sûr (0) ; chaque coup séparé, jamais compté deux fois ; retour au départ à la minute | JUSTE |
| P8 | Les mêmes crises, sans lit | Jaune : première cause et « Das klärt … ». Rouge : « In drei Versuchen keine Lösung gefunden … Das heißt nicht, dass es keine Lösung gibt », cause, qui la lève | JUSTE. Vert vu à 360 avec le plan construit de test-19 (aucun plan de l'exemplaire n'est vert de lui-même) : « Machbar … Gesichert ist der Plan erst mit dem Ja. Das Ja gibt Fuhrpark » |
| P9 | 1, 4, 13 semaines | 21.12. au 27.12., au 17.01., au 21.03., échéances le lendemain ; quatre nombres séparés ; « Genauigkeit: nicht gemessen », sans pourcentage | JUSTE à 1440, 390 et 360 |
| P10 | Wochenplan perdu, réponse vide, Freigabe, vraie réponse, Freigabe | S'arrête et dit pourquoi ; Freigabe refusée (« Erst neu lesen ») ; repart seulement après la lecture et le oui ; le journal garde tout, avec la preuve | JUSTE |
| P11 | Page 11 de l'audit : 01 plafonds 0 € et 20 €, tarif absent puis connu ; 02 trois écrans, minute par minute ; 03 crise complète et retour ; 04 dates, coupure, réponses incomplètes, reprise autorisée | 01 et 02 : test-20 (50/50 à 1440 et 390). 03 : test-19 (46/46). 04 : test-21, test-22, P9 et P10 à la main | 01 à 03 JUSTE. 04 JUSTE sur le banc ; **pas joué contre le serveur de recette** |

**Trois défauts trouvés, corrigés par moi (demande de COORD2, 13:30)**
- **E1** · La Vorschau disait « Beginn dann ab 14:03 », « Fahrzeit nicht gelesen », « So rechnet auch die Simulation », alors que la Simulation calculait une arrivée à 16:59. Elle passe maintenant par `ANFAHRT`.
- **E2** · « Jede Baustelle der Woche » disait « geht » pour deux chantiers sans véhicule (16 Std. chacun). Elle lit maintenant `STUNDEN` : la somme des chantiers est égale au nombre du haut.
- **E3** · Une Schicht impossible à atteindre restait proposée, demandée et payée (6 trajets au lieu de 5). Une seule règle, `ANFAHRT.nurErreichbar`, pour chaque Vorschlag, « Vom Ziel her » et « Der beste Plan ». Une durée plus courte la fait revenir. Deux Vorschläge devenus égaux n'en font plus qu'un.
- Épreuve `test-26` : 10 rouges sur l'ancienne page, 16 sur 16 après, à 1440 et 390.

**Corrigé aussi** : à 360, « Sicherungsposten » passait sous la barre dans « Die engste Nacht » ; et l'écran disait « Engpass: 275. », il dit « Monteur / Lokführer ».
**Corrigés aussi** : « Es fehlt: Kraftstoffpreis » (le mot « fehlt » venait deux fois) ; autopilote arrêté : le grand bouton est « Neu lesen », puis « Wieder freigeben » (test-22, W1a, W2a, W7a : 2 rouges avant, 28 sur 28 après, à 1440 et 390).
**Fausse alerte, notée pour les autres** : l'exemplaire `muster/` porte un vieil état calculé d'avance (`vorab`). Avec lui, « Vom Ziel her » montre 0 Std. partout. L'app n'envoie plus cet état ; `seite-muster.sh` le vide maintenant aussi.

## h96d EN PRODUCTION @ 3ad4ba9ac80, clés de CLES-PROD-1223-H96.tsv (23.12., 09:21 à 09:55)
| Quoi | 1440 (14/16, puis 15/16) | 390 (14/16, puis 15/16) |
|---|---|---|
| Zusage → lisible | **4,7 s**, puis 5,7 s | **4,8 s à 4,9 s** aux deux passages |
| Absage → lisible | 5,5 s, puis **5,0 s** (4970 ms) | 5,4 s, puis 5,4 s |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | vert, vert | vert, vert |
| Panne dite par la page | 2,2 s, 3,3 s | 2,3 s, 2,6 s |
| Tête de la ville libre pendant la panne | rouge, puis vert (voir plus bas) | rouge, puis vert |

- **Les deux vagues ont divisé le délai par deux environ** (h96b : 7,8 à 10,8 s). Il manque au plus 0,7 s sur ce banc. Moteur seul : 24,2 s, 78 Teile, 238 requêtes ; une Zusage est relue en entier en 25,2 s, l'image change bien avant.
- **Dernière lecture par compte : 6/6** dans les deux sens. Deuxième ouverture de la Geschäftsführung : 6,4 s (4,2 s sur ma branche, un seul passage chacune).
- **Textes coupés : 0** à 1440, 820 et 390.
- **D4 n'est pas revenu** : la page se replace sous le bandeau une fois par seconde (`host/band.js`), et mon essai regardait juste avant. Il attend maintenant 2,5 s au plus. La tête de la ville peut donc rester couverte jusqu'à une seconde environ.
- **Fermés, vus à l'écran : D7 et D8** (carte du cas), et l'étiquette de version sur les boutons.
- **Toujours là : D9** (« für Fuhrpark » absent), **D10, D11, D12** (comptes et phrase des pièces). D6 n'a pas été recherché.

## h96b EN PRODUCTION @ 95cbba9b7a7 (23.12., 07:10 à 07:45)
**1 · Texte coupé** : aucun texte tronqué par sa boîte à 1440, 820 et 390 (quatre vues, cas, 22 maisons à chaque taille). La mesure ne voit pas ce qu'un autre élément couvre : l'étiquette de version sur les boutons, à 1440, est vue à l'œil et corrigée sur la branche de page.

**2 · Dernière lecture montrée à un autre profil** (`ablage.mjs`, app montée)
| | h96b tel quel (3/6) | avec c2/direkt-lesung-je-konto-1223 (6/6) |
|---|---|---|
| Geschäftsführung sans droits Unterkunft : donnée lue par l'Administrator | **visible, 12 s, à chaque ouverture** | jamais |
| La même par la table planspiel_fassung | **rendue** | refusée |
| « nur die Geschäftsführung » dans ce que reçoit la Geschäftsführung | **22 fois** (réglages bloqués de l'Administrator) | 1 fois, comme dans sa propre lecture |
| L'Administrator retrouve sa propre lecture | oui | oui, même si la Geschäftsführung a lu après lui |
| Deuxième ouverture | rapide, mais avec la lecture d'un autre | rapide (4,2 s), la sienne, la source fermée est nommée |

À savoir avant la pose : après la migration et la page, la ligne simple rangée à la main n'est plus lue par le direct ; chaque compte a UNE première ouverture sans ville gardée, puis la sienne.

**3 · Changement → ville**
| Quoi | 1440 (13/16) | 390 (13/16) |
|---|---|---|
| Zusage | **8,6 s** | **7,8 s** |
| Absage | **10,8 s** | **8,7 s** |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | ROUGE | ROUGE |
| Panne dite par la page | 1,9 s | 10,2 s |

C'est le meilleur passage jusqu'ici (h96 : 9,7 à 11,6 s), mais un seul passage. Le délai n'a pas été mesuré à 820. Moteur seul : 25,2 s, 77 Teile, 238 requêtes.

## h96 EN PRODUCTION @ a1829afc77b, avec les clés de la production (23.12., 06:15 à 07:05)
**1 · Texte coupé.** Mesuré dans les quatre vues, 7 cas et toutes les maisons, à 1440 et 390 : aucun texte tronqué par sa boîte. Vu sur les images :
- à 1440, l'étiquette de version couvrait le bas des derniers boutons (« Hineingehen », « Einstellen », « Zurück zu Jetzt ») → **corrigé** (page @ 100f10f18cc) ;
- à 390, un titre sur deux lignes passe à moitié derrière les boutons fixes ; il se lit en faisant défiler → non corrigé, à décider ;
- sur la carte, un nom long est raccourci : « XX-UE 107 · Kleinwagen 8 … » → non corrigé.

**2 · Dernière lecture partagée : fuite réelle, corrigée.** Une Geschäftsführung sans droits Unterkunft recevait une donnée de « Probleme der Unterkunft » lue par l'Administrator : dans la page pendant environ 15 s, à chaque ouverture, et aussi par la table elle-même. `ablage.mjs` : 2/4 avant, 5/5 après.
- Le serveur calcule la place « fassung.compte.droits ». Un droit retiré rend l'ancienne lecture invisible, même à son auteur. `unter()` seul n'aurait pas fermé la table.
- Une source fermée au compte n'empêche plus de garder sa lecture ; elle revient nommée « für dein Profil nicht sichtbar ». Une panne l'empêche toujours.
- **À poser : 20261223120000** (inverse écrite). Ordre libre : sans elle, la page n'a plus d'ouverture rapide, mais rien ne fuit par la page.
- **À décider : la ligne simple `f4cacc33` déjà en base.** Elle reste lisible à toute la direction (ancienne page statique) et peut contenir une lecture directe d'un autre compte. La migration ne l'efface pas.
- Non rejoué : `fassung-ablegen-pglite.test.js`, adapté aux places par compte, mais la configuration l'exclut. `scripts/pglite-ausschluss-1219.json` et son `.txt` sont à régénérer (mon clone n'a pas `docs/`).

**3 · Changement → ville**
| Quoi | 1440 (13/16) | 390 (13/16) |
|---|---|---|
| Zusage | **10,3 s** | **11,5 s** |
| Absage | **11,6 s** | **9,7 s** |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | ROUGE | ROUGE |
| Panne dite par la page | 3,9 s | 5,7 s |

Moteur seul : 26,1 s, 77 Teile, 241 requêtes.

**Autres corrections, page** (c2/direkt-abnahme-seite-1223, un commit chacune) : D7 et D8 ; « seit Mi 23.12.. » avec deux points. Gestes sur la page de h96b corrigée : 18/18 à 1440 et 390. Pas encore jouées dans l'app montée.

## Dernier passage (23.12., 05:51 à 06:09) : h96 @ 57437778d44 tel quel, aucune fusion de ma part
| Quoi | 1440 (14/16) | 390 (14/16) |
|---|---|---|
| Zusage → lisible | **13,8 s** | **8,5 s** |
| Absage → lisible | **9,9 s** | **13,3 s** |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | vert | **vert** (rouge au passage d'avant) |
| Panne dite par la page | vert, 5,0 s | vert, 3,9 s |
| Tout le reste | vert | vert |

- Moteur seul : passage complet 27,7 s, 76 Teile, aucun en échec, 234 requêtes. Après une Zusage : `quellen` 4,5 s, `appstand` 7,8 s, `einzel` 12,2 s, `graph` 16,8 s, `bau` 19,9 s, `haeuser` 21,0 s, `rest` 22,2 s.
- Pas de gain mesurable sur 95a507a0713 pour Zusage et Absage (9 à 13 s alors, 8 à 14 s maintenant) : l'écart entre deux passages reste plus grand que la différence.
- Quatre autres mondes (R1) rejoués : 11/11 chacun, passage complet en 21 à 27 s.
- D7, D8 et D9 sont toujours là.

## Réserve R4 · la maison Materialwirtschaft (h96d 3ad4ba9ac80, `haus.mjs`)
Les sept pièces s'ouvrent à 1440 et à 390, avec le même contenu. Justes face à la base (`state:material`) : 2 besoins que le stock ne couvre pas, 2 articles sous le minimum, 1 retour à contrôler, aucune perte. Écarts : **D15** et **D16**.

## Réserve R4 · la maison Fuhrpark (h96d 3ad4ba9ac80, `haus.mjs`)
Les six pièces s'ouvrent à 1440 et à 390, avec le même contenu. Les 8 véhicules de la base (`state:fuhrpark`) y sont, chacun une seule fois et dans la bonne pièce : 1 prêt sans conducteur, 4 avec conducteur, 2 à contrôler (TÜV passé le 17.12.2026, TÜV jusqu'au 30.12.2026), 1 en réparation. L'en-tête est juste : 2 points bloqués, 6 choses ouvertes. Écart : les comptes de deux pièces (**D13**).

## Réserve R4 · la maison Unterkunft (h96b 95cbba9b7a7, `haus.mjs`)
Les six pièces s'ouvrent à 1440 et à 390, avec le même contenu.

| Pièce | Base inventée (`state:unterkunft`) | Écran |
|---|---|---|
| 1 Bedarf klären | 6 personnes au plan sans lit | 6, noms justes |
| 2 Bett zuweisen | 2 lits libres | 2, les bons lits (**D12**) |
| 3 Bewohnt + 4 Aufenthalt bestätigen | 7 lits occupés | 6 lits + 1 lit, les bons ; mais la pièce 3 affiche « 9 » (**D11**) |
| 5 Problem klären, 6 Auszug | 0 | leer |

## Réserve R4 · la maison Kraftstoff, pièce par pièce, comparée à la base inventée (h96 @ 57437778d44)
| Pièce | Base (`state:fuelreq`) | Écran |
|---|---|---|
| 1 Angefragt | 2 demandes « eingereicht » | 2, deux noms justes |
| 2 Geld freigegeben | 0 demande en attente de trajet | « 1 Fahrzeug » (**D10**) |
| 3 Tankbeleg fehlt | 2 demandes acceptées, 2 reçus « fehlt » | 2, deux noms justes |
| 4 Tankbeleg prüfen | 0 | leer |
| 5 Rückzahlung offen | 0 | leer |
| 6 Abgeschlossen | 1 demande close, 1 reçu contrôlé | 1 frühere Anfrage, 1 früherer Tankbeleg |

Les six pièces s'ouvrent au clic à 1440. À 390, la maison s'ouvre et la première pièce se lit ; les cinq autres n'y ont pas été touchées.

## Passage d'avant (23.12.) : h96 @ 95a507a0713 tel quel, hôte et bau dedans, aucune fusion de ma part
| Quoi | 1440 (14/16) | 390 (13/16) |
|---|---|---|
| Zusage → lisible | **9,1 s** | **12,6 s** |
| Absage → lisible | **12,3 s** | **10,8 s** |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | vert | ROUGE (données trop tard) |
| Panne dite par la page | vert, 5,2 s (avant : 24 s) | vert, 5,5 s (avant : 21 à 41 s) |
| Tout le reste | vert | vert |

Moteur seul : passage complet 28,7 s, 75 Teile, aucun en échec, 252 requêtes. Les plus lents : `bau` 12,2 s, `appstand` 6,5 s, puis `einst_wirkung`, `szenen` et `quellen` à 5,1 s. Après une Zusage : `quellen` 5,3 s, `einzel` 13,0 s, `bau` 20,9 s, `haeuser` 22,0 s, `kern` et `rest` 23,6 s. Un seul passage : l'écart d'un passage à l'autre reste de plusieurs secondes.

## Réserve R1 · quatre autres mondes inventés, même h96 (`welten.mjs`)
| Monde | Teile lus | Ville ouverte, « Direkt · Stand », aucun mot vide dans les quatre vues, bonne KW, aucune erreur (1440 et 390) |
|---|---|---|
| La semaine en cours n'est pas au plan | 75/75 en 25 s | vert · 0 / 0 Std., Baustellen 0 / 6 |
| Aucun véhicule, aucune attribution | 75/75 en 28 s | vert |
| 31.12.2026, KW 53 | 75/75 en 29 s | vert |
| 01.01.2027, KW 53 | 75/75 en 29 s | vert |

Ce que ces mondes ne prouvent pas : les gestes et le délai n'y sont pas rejoués, et les maisons n'y sont pas ouvertes une à une.

## Deux derniers passages (23.12., 04:22 à 04:42) : h96 @ 48fd4451927, plus hôte @ 80bbf0bbca3 et bau @ 7d647f545d0 (arbre local, jamais poussé)
| Quoi | 1440 (12/16, puis 13/16) | 390 (12/16, puis 14/16) |
|---|---|---|
| Zusage → lisible | **18,3 s**, puis **13,5 s** | **11,9 s**, puis **19,2 s** |
| Absage → lisible | **13,4 s**, puis **19,1 s** | **17,2 s**, puis **16,2 s** |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | ROUGE, ROUGE | ROUGE, vert |
| Panne dite par la page | 24 s, 24 s | 21 s, 41 s |
| Tête de la ville libre pendant la panne (**D4, FERMÉ** par l'hôte : la page commence sous la barre) | vert | vert |
| Tout le reste | vert | vert |

- **Le nouveau `bau` ne se voit pas dans le temps total sur ce banc** : après une Zusage, `quellen` 7,8 s, `einzel` 15,2 s, `bau` 25,7 s, `haeuser` (D1) 25,7 s, `rest` (D2) 28,0 s (moteur seul). L'écart entre deux passages (11,9 à 19,2 s) est plus grand que le gain annoncé (environ 1,5 s) : je ne peux ni le confirmer ni le nier. Ce qui bloque reste l'attente de `bau` entier.
- **Entrée** : la clé est maintenant `planspiel:fassung_1223` seule. `scripts/planspiel-fassung/direkt-beweis.mjs` (h96) allume encore `planspiel:fassung_direkt_1223` : il n'ouvrira plus la ville dès que l'hôte @ 80bbf0bbca3 sera réuni.

## Passage précédent (23.12., 03:43 à 03:52) : h96 @ 77d1bd000a4, sa propre page, plus hôte @ 5d5cace7ea9, bau @ e1096e3e8b9 et lauf-serveur @ bc74e235553
Réunis dans mon arbre local, jamais poussés. Conflits : les deux registres générés (hôte) ; `innen.js`, `innenLauf.js`, `bau.js` (branche bau) : j'ai gardé la version de h96, donc **le nouveau `bau` n'est mesuré qu'en partie**.

| Quoi | 1440 (13/16) | 390 (12/16) |
|---|---|---|
| Zusage → lisible | **12,1 s** | **12,0 s** |
| Absage → lisible | **12,1 s** | **15,8 s** |
| « Neue Daten sind da » pendant une Probe, en moins de 5 s | vert | ROUGE (même cause : les données arrivent trop tard) |
| Panne dite par la page | vert, 40 s | vert, 10 s |
| Tête de la ville libre pendant la panne (D4) | ROUGE | ROUGE |
| Tout le reste | vert | vert |

Moteur seul : passage complet 25,3 s (74 Teile, aucun en échec ; avant : 27 à 49 s). `bau` 10,3 s, `appstand` 5,4 s, `szenen` 4,6 s, `quellen` 4,5 s. Après une Zusage : `quellen` 6,7 s, `einzel` 12,9 s, `bau` 22,0 s, `haeuser` (D1) 22,0 s, `rest` (D2) 23,5 s. Pour tenir 5 s, il faut que la maison touchée parte sans attendre `bau` entier.

## Premiers passages : ce qui a été joué (23.12., 03:10 à 03:40, monde inventé, clé `planspiel:fassung_direkt_1223` AN)
Réunion d'ESSAI, locale, jamais poussée : h96 @ f0f9ce72ec4 + hôte c2/direkt-host-1223 @ ca65e56a12f + c2/direkt-lauf-serveur-1223 @ e725a63f5fe + page du bus @ b56d046d399. L'hôte n'est pas encore dans h96. La fusion ne se heurte que sur deux fichiers générés (`fichenIndex.json`, `schalterManifest.json`).

| Quoi | 1440 | 390 |
|---|---|---|
| Mein Zwilling › Planspiel ouvre la nouvelle ville, données de la base, « Direkt · Stand HH:MM:SS » | vert | vert |
| Zusage du salarié (vrai geste, autre écran) → lisible dans sa maison | **31,1 s**, puis **12,3 s** au passage suivant | **16,0 s**, puis **14,6 s** |
| Absage → lisible (« Nein. Abgelehnt am … ») | **24,3 s**, puis **16,2 s** | **13,1 s**, puis **10,3 s** |
| La vue reste (maison, pièce, caméra, défilement), sans rechargement | vert | vert |
| Stand plus jeune que le changement | vert | vert |
| Pendant une Probe : rien ne bouge, « Neue Daten sind da » | vert | vert |
| Toutes les lectures en panne : la page le dit (« 19 Teile nicht gelesen », Bestätigt « nicht gelesen », jamais 0) | vert, dit après 44 s | vert, dit après 33 s |
| Pendant la panne, la tête de la ville reste utilisable | **ROUGE** (D4) | **ROUGE** (D4) |
| Erreur de page, mot vide, écriture par la ville | 0 | 0 |

## Le temps, dans le moteur seul (`motor.mjs`, 71 Teile)
- Passage complet : 27, 41 et 49 s sur trois essais ; 71 Teile sur 71 lus.
- Les plus lents (dernier essai) : `bau` 21,5 s · `appstand` 9,6 s · `einst_wirkung` 8,8 s · `kern` 8,5 s · `quellen` 7,6 s.
- Après une Zusage : `quellen` à 11 s, `bau` à 28 s, puis seulement `haeuser` (D1) à 33 s, `rest` (D2) à 36 s, `kern` à 39 s. **D1 et D2 attendent `bau`, qui est relu en entier pour une seule Schicht : c'est lui qu'il faut raccourcir d'abord.**
- Limite : une seule base PGlite sert toutes les requêtes l'une après l'autre, sur 4 cœurs partagés avec deux navigateurs. Ces durées comparent deux versions, elles ne prédisent pas la prod. À mesurer aussi sur staging, en lecture seule, par qui en a le droit.

## Défauts ouverts
- **D3 · la limite de 5 s n'est pas tenue** (`bau`, puis `quellen`) → C2-PLAN-BILD, C2-PLAN-QUELLEN.
- **D4 · FERMÉ (hôte @ 80bbf0bbca3, vérifié aux deux tailles). Avant : pendant une panne, la barre « Quelle fehlt » de l'app (`src/components/OfflineLeiste.jsx`) passe par-dessus la ville** : à 390 elle cache les quatre vues, à 1440 toute la tête, retour compris. La page dit déjà elle-même ce qui n'est pas lu → C2-VITESSE (hôte) ou C2-CSS-RESSOURCEN.
- D5 · Bestätigt 337,5 Std. sur la carte : même cause que l'écart 3 de K9 (heures comptées seulement si toute l'équipe a confirmé), à vérifier après sa correction.
- D6 · Vollbild à 390 : une fois, le premier appui est resté sans effet ; pas reproduit en 24 appuis et 4 passages.

- (FERMÉ, h96d) **D7 · une phrase s'arrête sur « : » dans la carte du cas** (« TÜV abgelaufen am …: », « Übernahme nicht unterschrieben: », « Heute gültig: »), à chaque condition sans texte. Cause : `seite/teile/b4-meldung.js` ligne 5 écrit toujours `${q[0]}: ${q[1]}`, même si `q[1]` est vide ; même chose dans `title` → page (C2-PLAN-DESIGN).
- (FERMÉ, h96d) **D8 · les pictogrammes au-dessus ne correspondent pas à la condition** : même ligne, `BEDIC[i]` prend l'image par la place dans la liste. Un TÜV passé montre une PERSONNE en rouge, et la voiture est grise ; le bouton « TÜV abgelaufen » mène à `bed.person_regel`, « Führerschein gültig » à `bed.material` (lu sur la page ouverte) → page (C2-PLAN-DESIGN).
- D9 · « Dran: Materialwirtschaft » pour un cas du Fuhrpark est juste (le Fuhrpark est absent, Material le remplace), mais « (für Fuhrpark) » ne s'affiche pas alors que `seite/uebergabe.js` sait l'écrire. Pistes non vérifiées : `dran` envoyé avant que les cas soient lus, ou au cadre qui va être échangé → hôte (C2-VITESSE).

- D10 · Kraftstoff, pièce 2 : « Hier liegt das freigegebene Geld bis zur Fahrt. 1 Fahrzeug », sans dire lequel ni pourquoi, alors qu'aucune demande n'y attend. Le compte « 1 » se lit comme de l'argent en attente → contenu des maisons (`bau`, C2-PLAN-BILD).

- **D11 · Unterkunft, pièce 3 : « Wer heute Nacht untergebracht ist. 9 »**, alors que 6 lits y sont occupés (7 personnes dans la maison, et l'en-tête dit bien 7). Les 3 logements entiers sont comptés avec les lits. Même famille que D10 : un compte de pièce mélange deux sortes de choses → `bau` (C2-PLAN-BILD).
- D12 · Unterkunft, pièce 2 : « Der Bedarf steht fest, das Bett fehlt » au-dessus de deux lits LIBRES. La phrase dit le contraire de ce qui est montré → `bau` (C2-PLAN-BILD).
- D13 · Fuhrpark, même famille que D10 et D11 : la pièce 4 affiche « 8 » en rouge pour 2 véhicules et 6 permis tous valables aujourd'hui ; la pièce 5 affiche « 2 » pour un seul véhicule en panne (le véhicule, puis sa panne). Proposition pour les trois maisons : ne compter que ce qui attend un geste → `bau` (C2-PLAN-BILD).
- D14, à décider · Fuhrpark, pièce 4 : un permis de la base inventée expire dans 12 jours, la pièce le montre comme les autres, sans le dire. Pour un véhicule, elle annonce le TÜV qui approche (« TÜV bis 30.12.2026 »). Ne pas montrer la date d'un permis est voulu (`modell1222/domaenen/fuhrpark.js`) ; dire « läuft bald ab » sans date resterait possible → C2-PLAN-BILD.
- **D15 · Materialwirtschaft, pièce 3 : « Hier liegt, was ausgegeben werden kann. 26 weitere Artikel im Lager »**, alors que 3 articles seulement ont du stock. Les 23 autres viennent du catalogue de base (`MATERIAL_STAMMDATEN`, stock 0, sans minimum) : ils comptent comme « ruhig » (`modell1222/domaenen/material.js`) → n'y mettre que les articles avec du stock libre → C2-PLAN-BILD.
- D16 · Materialwirtschaft, pièce 5 : « Hier steht, was auf den Baustellen ist », 1 affiché, 3 sorties en cours dans la base. La pièce ne montre que ce qui est dehors depuis plus de 7 jours : dire cette règle dans la phrase, ou montrer les trois → C2-PLAN-BILD.

## Défauts fermés
- D1 · onglets de pièces couverts par l'ombre : corrigé par C2-PLAN-DESIGN, vérifié ici.
- D2 · `muster/` sans `Z_profil` : la page démarre maintenant sans lui ; `seite-muster.sh` le fabrique par règle.

## Banc : une faute à moi, utile à tous
Jusqu'à 78b2cfb3e16, `bank.mjs` rendait les colonnes `date` comme un instant (« 2026-12-28T00:00:00.000Z »), alors que PostgREST rend « 2026-12-28 ». Un Teil juste tombait alors en « Invalid time value » (vu avec `kom`, qui n'a rien). Corrigé dans ma branche : prenez ce `bank.mjs` si un Teil échoue sur une date.

## Rejouer
- `KARTE=<bus>/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv AN=planspiel:fassung_1223 BANK_TMP=<dossier> node scripts/planspiel-direkt-abnahme-1223/direkt.mjs` (parcours complet, environ 6 min par taille), `motor.mjs` (durées par Teil), `gesten.mjs` (gestes), `WELT=leer|ohnefahrzeug` ou `UHR=2026-12-31T09:00` avec `welten.mjs` (autres mondes).
- La page doit être dans `public/planspiel-fassung/` avant le build : `seite-muster.sh <bus> <dossier>` puis `direkt-bauen.py`.
- `bank-direkt.mjs` : le banc à plusieurs écrans avec temps réel, utilisable par toutes les lignes.
