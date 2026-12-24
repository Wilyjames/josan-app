EN COURS · c4/direkt-abnahme3-1223 · **fausses cloches : 45d9150008e BON, peut être posé** · h96c (c8df5beecde) : rien contre jusqu'ici · réception de l'ordre 1 (1132842ae39) en cours

# VERDICT : c4/fix-karte-eins-1223 @ 45d9150008e, BON (23.12.2026, 11:30)

App montée, clés H96, base inventée, deux mondes neufs par essai. Scripts : schreibt-in-der-panne, klick-holt-karte, quittung-in-der-panne.

| Cas | Joué chez | Résultat |
|---|---|---|
| app_config coupée | les 16 profils | 0 fausse cloche, 0 document, 0 écriture de trop, pendant et après |
| pareil, plus cinq écrans de modules | Direction, Material | pareil |
| elle revient seule après 25 s | Direction, Verwaltung, Mitarbeiter | relue dans la seconde qui suit, sans recharger ; rien de faux |
| retour du réseau | Direction, Einsatzleitung | relue en moins de 0,1 s |
| serveur muet, clic « Erneut versuchen » | Direction | relue 91 et 133 ms après le clic |
| serveur qui tombe après le profil | Direction | 0 fausse cloche, 0 document |
| carte lente (6 s) | Direction | 0 fausse cloche, 0 document |
| Quittung pendant la panne | Direction | gardée sur l'appareil, puis UNE ligne, même contenu que sans panne ; pareil si la page est rechargée en pleine panne |

- Au retour partent 52 à 64 ordres du Zwilling, et deux fois une demande de LN de la bande : les automates voulus, avec la carte lue. Une ouverture normale de 7 minutes crée aussi 64 ordres.
- Non essayé : la vraie base, un vrai téléphone, un geste autre que la Quittung pendant la panne, deux appareils. QR-Verfolgung : rien n'est parti, mais le banc n'a peut-être pas le cas qui déclenche.
- Les versions seules (8b711216d6e de COORD2, 1461f6e7c38 de K5) sont remplacées.

# Écrans du Zwilling, mesure « avant » (zwilling-mass.mjs, h96c, clés H96, base inventée)

Place en px du premier bouton utile (dans une carte qui nomme une Baustelle, une personne, un véhicule ou un jour ; pour la Steuerung, aussi un bouton qui règle ou arrête). **Gras** = visible sans défiler. « – » = pas d'accès.

| Mein Zwilling (Mitarbeiter : Heute) | 360 × 780 | 768 × 1024 | 1440 × 900 | hauteur à 360 |
|---|---|---|---|---|
| master | 2690 | 2125 | 2185 | 3533 |
| chefin | 3637 | 2740 | 2650 | 7229 |
| teamleiter | 2267 | 1830 | 1644 | 5721 |
| einsatzleiter | 3877 | 2859 | 2866 | 7999 |
| statistiker | 4513 | 3109 | 2760 | 5540 |
| kraftstoff | 2763 | 2130 | 2136 | 3790 |
| fuhrpark | 891 | **766** | **511** | 4475 |
| verwaltung | 857 | **766** | **540** | 4535 |
| lohn | 1937 | 1514 | 1543 | 3031 |
| material | 941 | **766** | **540** | 7755 |
| lnb | 5453 | 3825 | 3112 | 6547 |
| projektmanager | 2319 | 1821 | 1626 | 6363 |
| unterkunft | 881 | **789** | **534** | 7411 |
| fahrgemeinschaft | 2146 | 1717 | 1554 | 3790 |
| qm | 2603 | 2049 | 1985 | 3697 |
| mitarbeiter | **345** | **343** | **185** | 4033 |

| Écran | 360 × 780 | 768 × 1024 | 1440 × 900 | hauteur à 360 | appels au serveur |
|---|---|---|---|---|---|
| master · steuerung | aucun | aucun | aucun | 7195 | 34 |
| chefin · steuerung | aucun | aucun | aucun | 7195 | 34 |
| master · entscheidungen | 1001 | **640** | **472** | 1187 | 8 |
| chefin · entscheidungen | 1041 | **656** | **472** | 1187 | 8 |
| qm · entscheidungen | aucun | aucun | aucun | 780 | 6 |
| master · ablaeufe | 2037 | 1533 | 1221 | 10667 | 35 |
| chefin · ablaeufe | 2037 | 1533 | 1221 | 10667 | 35 |

Images : compte4/captures/zwilling-1223/VOR-*.jpg. Temps (processeur ×4) : non fait, en cours.

# h96c, c8df5beecde (23.12.2026, 08:55), direction, base inventée

- 24 maisons à 1440 et 390 : 144 pièces, 108 choses, 0 erreur de page ; 21 manques d'explication connus (« Was beweist es? » et autres), pas de nouveau défaut.
- Trois cas de manque (gruen.mjs) : 0 vert faux ; 22 maisons vertes quand tout est lu.
- Huit Brücken (bruecken.mjs, manque simulé) : non lu, en partie, vide, caché : quatre phrases justes, sur les huit.
- Stufen dans les 14 cas, lues dans les données de la page : chaque cas a UNE étape « jetzt ». TÜV : le rendez-vous ; Zusage : la relance ; Stelle unbesetzt : le remplaçant. **À revoir, petit** : « 2 Aufgaben sind überfällig » dit « jetzt : Aufgabe an eine Abteilung zuweisen », alors qu'elles sont déjà données. (C2, faelle)
- « Bei wem » : TÜV et Fahrzeug sont chez Material, pas chez Fuhrpark ; c'est la Vertretung enregistrée dans la base du banc, pas un défaut.

# Serveur muet 20 s à l'ouverture (server-stumm.mjs)

h95, h96b et h96c : pareil, donc pas nouveau. 8 s : « Keine Verbindung zum Server » ; toujours là à 201 s, aucun appel ; « Erneut versuchen » : l'app est là en 1,4 à 1,9 s.
**Mais après ce clic**, serveur revenu : 95cbba9b7a7 (en ligne) écrit les 9 documents et les 13 notifications ; 84bcfdff1c5 : 0 document, 13 notifications. Cause lue : app_config n'est relue que toutes les 5 minutes, même après un échec (backendFlag.js, ladeKonfig).

# app_config illisible : l'app écrit toute seule (23.12.2026, 08:15)

L'app entière, pas le Planspiel. Base inventée. `ohne-schalter.mjs`, `schreibt-in-der-panne.mjs` (deux mondes neufs, appels et toutes les tables avant et après), `checkliste-knopf.mjs`.

Écrit **seulement** quand app_config tombe (comparé à six ouvertures saines ; état de state:notifv2 et de toutes les tables avant et après) :

| Profil (95cbba9b7a7, en ligne) | Documents | Notifications neuves |
|---|---|---|
| Direction | 9 (3 LNW-FWD, 6 Checklisten) | 13 : aufgabe_eskaliert 10, lv_alarm 2, au_fehlt 1 |
| Administrator | 9 | 13 : les mêmes |
| Projektmanager | 0 | 21 : aufgabe_eskaliert 10, fz_tuev 5, material_bestand_niedrig 3, material_rueckgabe_faellig 1, lv_alarm 2 |
| Verwaltung | 0 | 20 : aufgabe_eskaliert 10, fz_tuev 5, material_bestand_niedrig 3, material_rueckgabe_faellig 1, au_fehlt 1 |
| QM | 0 | 19 : aufgabe_eskaliert 10, fz_tuev 5, material_bestand_niedrig 3, material_rueckgabe_faellig 1 |
| Einsatzleiter | 0 | 16 : aufgabe_eskaliert 10, fz_tuev 5, au_fehlt 1 |
| Fuhrpark | 0 | 14 : aufgabe_eskaliert 10, material_bestand_niedrig 3, material_rueckgabe_faellig 1 |
| Mitarbeiter (écran d'accueil seulement) | 0 | 0 |

Vont à un Mitarbeiter : au_fehlt et une des fz_tuev. Plusieurs appareils en même temps : pas joué.

**Correction 84bcfdff1c5, direction** : 0 document, 0 au retour de la carte ; les 13 notifications restent (K5). Carte lente de 6 s : rien de plus qu'une ouverture saine. Serveur muet 20 s : voir plus haut.

- Mémoire du navigateur vidée : pareil. Seul le premier GET échoue : rien ne s'écrit, dans les deux versions.
- Bouton « Entwurf in das Baustellen-Postfach legen » : crée la Checkliste au nom de la personne, carte lue et en panne. « Vorbereitung anlegen » (LN) : pas joué.
- Cause : `ln:auf_kommando` pour les documents ; pour les notifications, probablement les clés « le serveur s'en charge » (lu dans le code).
- **Pas prouvé** : que ce soit arrivé en production. Rien n'y a été regardé.

# Sources coupées une à une, 326f3049fcc : 190 sur 190

| Résultat | Combien |
|---|---|
| Faux « Alles in Ordnung. » | 0 (le vert est jugé à part, tableau plus bas) |
| Faux vide « Hier liegt gerade nichts. » | 4 : planspiel_signale_zahlen, zwilling_autonomie_lesen, zwilling_fakten_lesen, zwilling_katalog_lesen ; corrigés dans h96b |
| Faux « nichts eingetragen » | 1 : client_fehler_uebersicht, Brücke · System (K3) |
| La ville ne s'ouvre pas, et le dit | 36 clés, même secondaires (state:kundenkataloge) ; avec une ville gardée, elle reste sur l'ancienne (essayé avec deux clés) |
| Le Planspiel n'est pas atteint | 2 tables : app_config, profiles |

Trois autres rouges (n3_prognose_ist, role_permissions, unterkunft_kandidaten) étaient une suite de la coupure de app_config ; rejoués seuls : rien.

# « Alles in Ordnung. » alors qu'une source n'est pas lue (23.12.2026, 06:50)

App montée, tête 326f3049fcc, direction, base inventée. Essai : `scripts/planspiel-direkt-wege-1223/gruen.mjs`. Les manques sont **simulés** dans les données que reçoit la page ; toutes les choses sont mises sur « ok ».

| Dans chaque maison | Page de h96 : maisons vertes | Avec les deux patchs |
|---|---|---|
| tout est lu | 22 sur 24 | 22 sur 24 |
| une source non lue | 22, puis « Nicht gelesen: X. » derrière | 0 : « Was gelesen ist, ist in Ordnung. Nicht gelesen: X. » |
| une valeur gardée d'avant | 22, sans rien dire en haut | 0 |
| une source cachée au profil (P1) | 22 | 0 |

- **Pas besoin de panne** pour le défaut des Baustellen : sans chantier bloqué, la page de h96 dit « Keine und 2 haben noch offene Punkte können diese Woche nicht wie geplant arbeiten. » ; une semaine vide : « Heute liegt hier nichts kann diese Woche nicht wie geplant arbeiten. » Corrigé dans le premier patch.
- **Vraies coupures (503), une source à la fois** (`panne.mjs`) : 190 sources, essai en cours. Aucun faux « Alles in Ordnung. » jusqu'ici, mais le monde du banc a presque partout une chose ouverte : ce n'est pas une preuve d'absence. Vu en vrai : « Fenster der App » (69 → 0) et « Katalog der Signale » disaient « Hier liegt gerade nichts. » (P2) ; corrigé dans le deuxième patch, rejoué.
- **Ouvert** : `client_fehler_uebersicht` en panne → « Brücke · System » dit « Für keine Schicht dieser Woche eingetragen. » au lieu de « nicht gelesen » (`form/haeuser.js`, bruecke).
- Mon premier essai (« 87 sources, aucun faux vert ») était **nul** : il lisait la dernière ville gardée, pas le direct.

# h96 sur tablette (23.12.2026, 06:50)

326f3049fcc avec sa page, 820×1180 et 1180×820, Chromium complet : 24 maisons avec et sans plein écran, 0 erreur de page ; doigt, plein écran et Retour bons ; 23 Handgriffe sur 23 dans chaque sens. Pas essayé : une vraie tablette, un iPad.

- **G1 levé** : « An den Tagesbericht erinnern » ouvre « Tagesbericht · Stand » (8ab3a813d1a, réuni par COORD4), rejoué à 390.
- **Sans le droit `sonder.tagesbericht_stand`** : l'Einsatzleiter (porte ouverte dans ma copie seulement) ne voit pas ce geste dans la ville du banc. L'adresse tapée à la main le ramène sur « Mein Zwilling », sans explication. Le clic du geste sans le droit n'est pas joué. Pour plus tard, h96 étant réservée à la direction.

# h96, tête 31d3d7ef1dd : l'Einsatzleiter en entier (23.12.2026, 05:40)

La porte est ouverte pour lui **dans ma copie seulement** ; la vraie reste à la direction et à l'Administrator (décision H2). App montée, base inventée, page du bus.

- **Il entre maintenant** : ville ouverte en 12 à 13 s, 24 maisons à 1440 et 390, 0 erreur de page. `motoren3` et `einst_pult` ne l'arrêtent plus (H2 levé).
- **0 montant** dans les données de sa page (direction : 90).
- Handgriffe à 390, un par maison : 12 sur 13 ouvrent l'écran prévu et le Retour rend la même pièce ; le 13e est P3. Onze maisons n'ont rien d'ouvert pour lui.
- Direction, même tête, à 390 : 23 sur 23 (Teamleiter n'a rien d'ouvert).
- Les Frist manquantes ont disparu pour l'Einsatzleiter. Restent 15 choses sans l'une des cinq réponses, 5 sans Handgriff, et toutes les cinq disent pourquoi (« Dein Profil hat hier keinen Handgriff »).

| N° | Vu par l'Einsatzleiter | Pour |
|---|---|---|
| **P1, trompe** | Finanzen dit « **Alles in Ordnung.** » alors que six pièces sur sept sont « für dein Profil nicht sichtbar ». Chez la direction : « An 1 Stelle geht es nicht weiter, 11 warten. » Piste, non essayée : la règle du vert dans `echt.js` cherche « nicht gelesen », pas « nicht sichtbar ». | COORD2 / C2-KONZEPT-RECHTE |
| **P2, trompe** | Katalog der Signale : en haut « Die offenen Fälle sind nicht gelesen. », mais trois pièces disent « Hier liegt gerade nichts. » | C2-NICHT-GELESEN |
| **P3, petit** | Der Zwilling lui propose « In „Abläufe“ klären », puis répond « Dieses Fenster ist für dein Profil nicht offen. » : vrai, mais le bouton ne devrait pas être là. | C2-PLAN-DINGE |

À éclaircir (C2-KONZEPT-RECHTE) : la ville lui dit « QM : für dein Profil nicht sichtbar », alors que le menu de l'app lui montre « Qualitätsmanagement ». Pas creusé.

# h95b EN LIGNE, vérifiée dans son app (23.12.2026, 05:05)

d34c380c434, page 83191921, direction, base inventée, données anonymes, Chromium complet : 390×844, 844×390, 820×1180, 1440×900, avec et sans plein écran, **tout vert**. La fiche se tire au doigt jusqu'aux Handgriffe, le message reste dans l'image. 24 maisons à 1440 et 390, avec et sans plein écran : 0 erreur de page. Comparées à la page d'avant (20c5b6b5), sans plein écran : mêmes pièces, mêmes choses, mêmes manques, aucun écart. Pas essayé : un vrai téléphone, un iPhone, les vraies données.

# h96 : chaque sorte de Handgriff, à 390 (réunion d'essai 2aa408dab43)

« Est-ce l'écran de la chose choisie ? » 91 sortes (nom + écran visé), un vrai toucher pour chacune, puis le Retour. **91 sur 91 : l'écran est celui prévu, et le Retour rend la même maison et la même pièce.**

| La chose choisie, dans l'écran ouvert | Combien |
|---|---|
| dans l'image tout de suite (Wochenplan ouvert sur la case, Leistungsnachweis sur le jour) | 38 |
| sur l'écran, mais plus bas ; la page dit « suchst du dort: … » | 39 |
| son nom n'y est pas ; la page dit aussi de chercher | 14 |

(Comptes après un second essai de 14 gestes, avec un découpage des noms plus juste. Parmi les 14, trois visent une chose que le second essai a trouvée avec un autre geste (« Genehmigen », « Ablehnen », « Vorschlag ablehnen ») ; sept autres sont des messages ou des groupes, « TÜV wird fällig », « 3 Personen », sans nom propre à trouver. Restent G1 et G2.)

- **G1, mauvais écran (C2-PLAN-DINGE)** : « An den Tagesbericht erinnern » ouvre « Berichte », qui dit lui-même : « Die täglichen Berichte der Büros stehen unter „Digitaler Zwilling“. » Remède proposé, non essayé : `tagesberichte_team` dans `gesten/tabelle.js`. Le modèle de l'app donne la même mauvaise adresse (`berichte.js`, `mitarbeiter.js`, `baustelle.js`).
- **G2, à améliorer** : « Problem klären » (Fahrzeug nicht nutzbar) ouvre l'onglet « Vorschläge », où ce problème n'est pas. « Leistung abrechnen » et « Offene Leistungsnachweise ansehen » (un projet) ouvrent la liste de la semaine, sans le projet.

**À savoir, pas un défaut du Planspiel** : après « Leistung abrechnen », l'app a envoyé une demande de Leistungsnachweis (« LN angefordert → … »). C'est l'automate de l'app (`zwilling:band_handeln_1213`, acteur « Zwilling »), qui agit quand l'écran des Leistungsnachweise s'ouvre. Rejoué **sans** le Planspiel, sur une base neuve : la même demande part après Wochenplan, Leistungsnachweise, Lage, Leistungsnachweise ; pas en ouvrant l'écran une seule fois. Dans la ville, avant le Handgriff, 20 s sans rien toucher : aucune écriture. Épreuve : `schreibt.mjs`.

# h95 EN LIGNE, jouée dans son app (23.12.2026, 04:20)

Branche mise en ligne (6644c4b4d23), sa page (code 20c5b6b5), vraie connexion direction, « Neue Fassung des Planspiels öffnen », vrais en-têtes, Chromium complet, base inventée. Les données de la page sont l'exemplaire anonyme : **les vraies données n'ont pas été vues**.

| Taille | En ligne aujourd'hui | Avec le correctif |
|---|---|---|
| 390×844, 844×390 | V1 : en plein écran, ni chose ni Handgriff au doigt ; V2 : message hors de l'image | tout s'atteint, message visible |
| 820×1180 | V1 : pas de Handgriff en plein écran ; V2 aussi | tout s'atteint, message visible |
| 1440×900 | tout va | pareil |

Aux quatre tailles : la page s'ouvre en moins d'une seconde, le plein écran s'ouvre et se ferme, « ‹ JOSAN » ramène à l'app, 0 erreur, aucun réseau étranger.
**En attendant le correctif : sur téléphone et tablette, ne pas utiliser le plein écran.** Sans lui, tout s'atteint.

**V1 et V2 : posés par COORD2 dans la page du bus (2cd18d6d685, 04:22)**, mes deux épreuves y sont vertes. Mon correctif, inutile maintenant, est retiré du bus. La version en ligne garde le défaut jusqu'à la prochaine mise en ligne.

**Posés par COORD2 à 04:49 (374ed7e8c00)** ; les deux fichiers sont retirés du bus. Ils contenaient :
- `git apply …/prets/ABNAHME3-M3-seite.patch` : M3, `echt.js` seul, refait sur cette base. La maison ajoute ce qui manque : « An 4 Stellen geht es nicht weiter, 5 warten. Nicht gelesen: Konten. ». Épreuve verte.
- `git apply …/prets/ABNAHME3-E1-h95.patch` : E1, `teile/d3-act.js` seul. « Das machst du in der App, im Bildschirm „Wochenplan“. Von hier aus öffnet er sich nicht. » L'écran est nommé pour les 72 sortes de Handgriff de l'exemplaire, d'après la table de l'app (`direkt/gesten/tabelle.js`). Ne se voit que si la page n'a pas reçu les gestes : en h96, `gesten.js` répond avant.

**Ce que la direction voit d'autre de faux en ligne**
- **E1, trompe : aucun Handgriff n'agit.** La fenêtre dit « In der App öffnet sich hier der Bildschirm … Danach ändern sich Gebäude, Wege und Zahlen von allein », alors qu'on est dans l'app et que rien ne s'ouvre. Le programme en ligne n'a pas encore `gesten.js` ; la page de h96 l'a.
- M3, comme ci-dessus ; 30 choses sans Frist ni « ohne Frist » sur l'exemplaire.

**Piège du banc** : le `bank.mjs` de h95 lance le « headless shell », qui ne défile pas en plein écran. Mes premiers résultats plein écran y étaient faux ; `h95-app.mjs` impose le Chromium complet. Rejouer : `KARTE=<clés> node …/h95-app.mjs <dist> <daten.json> <dossier>` depuis un dépôt h95.

# h96, dans l'app montée (23.12.2026, 04:00)

Essayé : c2/direkt-host-1223 @ 5d5cace7ea9 réunie en local avec h96 @ c9c81d073f7, page du bus de 03:22, vrais Bauer, vraie connexion, vrais en-têtes, base inventée. L'hôte et h96 ont avancé depuis (80bbf0bbca3, 48fd4451927) : **pas rejoué dessus**, seulement relu pour H1.

| N° | Vu dans l'app | Remède essayé | Pour |
|---|---|---|---|
| **H1, bloque** | **Aucun Handgriff n'ouvre son écran.** Après 4 s : « Die App hat nicht geantwortet. Es ist nichts passiert. ». L'hôte n'appelle jamais `gestenAnschliessen` (`direkt/gesten/anschluss.js`). Encore absent des têtes 80bbf0bbca3 et 48fd4451927 ; présent dans la réunion d'essai de COORD4 (b4ef4e81d69). | l'appeler dans `Host.jsx` à côté de `josanAnschliessen`, et l'arrêter au départ → 23 maisons sur 23 ouvrent un écran, en 1440 et en 390, et le Retour rouvre la même maison et la même pièce (deux retours pour l'écran d'une case du Wochenplan) | C2-VITESSE |
| **V1, bloque** | Le défaut de la page, confirmé dans l'app à 390 en plein écran : ni chose ni Handgriff au doigt. À 1440, tout va. | la même ligne de style (plus bas) → tout s'atteint | COORD2 |
| **H2, à décider** | L'Einsatzleiter n'a pas la nouvelle page : la porte est réservée à la direction et à l'Administrator. Ouverte dans ma copie seulement, **la page ne s'ouvre pas pour lui** (« Die Daten für die Stadt sind gerade nicht vollständig lesbar »), en 1440 et 390. Teile en échec : `motoren3` (« reading 'map' »), `einst_pult`, `netzv`. | aucun | K1 (Teile hors direction) ; avant d'ouvrir à d'autres profils |

**Direction, 24 maisons, 144 pièces, 106 choses, en 1440, 390 et 1440 plein écran** : ouverte en 20 à 27 s, « Direkt » avec l'heure, rien de non lu, 0 erreur de page, aucun réseau étranger. Restent les mêmes manques qu'à la page seule : 30 fois ni Frist ni « ohne Frist », 19 choses sans l'une des cinq réponses, 2 choses ouvertes du Zwilling sans Handgriff. À 390, huit maisons n'ont pas d'enseigne à l'arrivée, et trois partagent celle d'une autre ; la recherche mène aux onze.

`host-bank.mjs`, avec H1 corrigé : tout vert sauf un point, un changement visible après 18,7 s (1440) et 16,1 s (390) au lieu de 15 s. D'autres essais tournaient sur la machine : pas un verdict. Aucune table écrite directement pendant la lecture.

**Un Handgriff essayé par maison**, le premier d'une chose ouverte. Rien n'a été validé dans l'écran ouvert. Teamleiter n'avait aucune chose ouverte.
Pas essayé : 390 en plein écran sur les 24 maisons, une tablette dans l'app, les autres profils (K12), un vrai iPhone, la vraie base.

Pour rejouer, dans un dépôt qui a l'hôte : `KARTE=<clés.tsv> node …/handgriff.mjs <dist> <dossier> "" 390`, `finger-app.mjs <dist> <dossier> 390`, `wege.mjs app:<dist> <dossier>`.

# h95, la première mise en ligne : ce qui empêche un métier de travailler (23.12.2026, 03:30)

Parcours joué sur la page de COORD2 (02:50, corrections jusqu'à 03:14) ; V1, V2, M3 et D1 rejoués ensuite sur la page de 03:19 (bus af29996d03e), même résultat. Page montée seule, hors de l'app, avec l'exemplaire anonyme puis avec les vrais Bauer. 24 maisons de métier, chaque pièce, une chose par couleur, 1440×900 et 390×844, **avec et sans vrai plein écran** : 0 erreur de page, aucun onglet couvert. Avec l'exemplaire, toutes les maisons s'atteignent. **Avec les vrais Bauer, 27 relevés « verdeckt von toast »** (26 en plein écran, 1 sans) : « Ganze Stadt » couvert par le message, et trois maisons sans enseigne propre que la loupe, couverte aussi, n'ouvrait pas. Le message part après environ 6,5 s. Je l'attribue au défilement forcé de mon outil, **mais je ne l'ai pas prouvé au doigt** : à revoir une fois V1 et V2 corrigés. Le plein écran s'ouvre, tient tout le parcours et se ferme.

| N° | Ce qui bloque ou gêne | Remède essayé | Pour |
|---|---|---|---|
| **V1, bloque** | **Téléphone et tablette, en plein écran : la fiche ne défile pas au doigt.** À 390×844 et 844×390, on n'atteint ni les choses d'une pièce ni les Handgriffe ; à 820×1180, pas les Handgriffe. Sans plein écran, tout s'atteint. Même cause quand la page remplit seulement la fenêtre (comme sur iPhone). À 1440, tout va. Cause : sous 951 px, `#seite` n'a pas d'`overflow` en plein écran, et `#rahmen.voll` coupe ce qui dépasse. | `@media(max-width:950px){#rahmen.voll.tafel #seite{overflow-y:auto;overscroll-behavior:contain}}` → tout s'atteint aux trois tailles | COORD2 (`stil-voll.css`) |
| **V2, gêne** | Téléphone, sans plein écran : le petit message (`#toast`) s'affiche en haut de la page. Quand on a descendu jusqu'aux Handgriffe, il est hors de l'image : on touche, et rien ne semble se passer. | `@media(max-width:950px){#toast{position:fixed}}` → visible | COORD2 |
| **M1, trompe** | L'Einsatzleitung dit « nichts, was gelesen wurde » quand le Material manque. Défaut des données, pas de la page ; pas rejoué sur les données de h95. | aucun | C2-PS-INNEN-W1 |
| **M3, trompe** | « 15 Sachen warten. » (Störungen, Administrator) alors que 3 pièces sur 4 ne sont pas lues ; « Heute liegt hier nichts. » si rien n'est lu. | aucun | C2-NICHT-GELESEN / COORD2 |

**Déjà corrigé dans cette page** : les onglets couverts (D1, vert) ; les pièces vides disent pourquoi (D2) ; « Was gelesen ist, ist in Ordnung. » au lieu de « Alles in Ordnung. » ; Kommunikation non lue le dit en haut.
**Ne concerne pas h95** : M2 (l'heure) et M4 (droits par profil), qui sont des défauts du direct. **Reste, sans bloquer** : D4, D5 et D6 (Frist, « Was beweist es? », Dran absents), surtout au Zwilling.

Épreuves, avec le bus seul : `proben.mjs V1 <bus>`, `V2`, `M3`, `D1`. `VOLL=1 wege.mjs …` joue le parcours en plein écran.

**Deux pièges pour toute fenêtre qui essaie le plein écran** : 1. `scrollIntoView` (et donc `click()` de Playwright) déplace aussi ce qu'un doigt ne peut pas bouger ; mon propre parcours disait « ohne Fund » à cause de cela. 2. Le « headless shell » de Playwright ne défile pas en plein écran, même sur une page vide : prendre le Chromium complet, `/opt/pw-browsers/chromium`.

**Rejoué sur la page de 03:53** (4e8fb4c550f) : V1, V2 et M3 encore rouges, D1 vert.

**Pas essayé** : la page dans l'app h95 elle-même (pas trouvée sur le serveur), un vrai iPhone, les vraies données.

**Pour toutes les fenêtres qui montent la page de `seite/` avec `muster/` :** elle s'arrête à « Die Stadt wird aufgebaut … » (`Cannot read properties of undefined (reading 'liste')`, echt.js, `const PROFIL`). `muster/d3` ne contient pas `Z_profil`. Remède d'essai : `{"liste":[["gf","<Fall>"],…]}`, chaque profil avec le premier Fall dont `p` contient son code. `Z_zeit`, nommé dans le contrat, manque aussi, mais la page démarre sans lui. Les pièces d'habillage (stadt.json, stadt.webp, logo-gold.png, police, module.json) sont dans `maquette-1222/echt/`.

## Les épreuves : une commande par défaut

Prendre le dossier : `git checkout origin/c4/direkt-abnahme3-1223 -- scripts/planspiel-direkt-wege-1223`. `<bus>` = la racine d'un dépôt sur reprise/plan-1217, `<clés>` = `<bus>/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv`. Sortie 0 vert, 1 rouge, 2 pas de verdict. M1, M2 et M4 se lancent là où les branches du direct sont réunies (1 à 3 min) ; M3 et D1 n'ont besoin que du bus.

| N° | Commande `node scripts/planspiel-direkt-wege-1223/proben.mjs …` | État, 23.12. 03:05 | Pour |
|---|---|---|---|
| M1 | `M1 <clés> <bus>` | **rouge** : 2 Schichten sur 2, Material manque, l'Einsatzleitung ne le dit pas | C2-PS-INNEN-W1 |
| M2 | `M2 <clés> <bus>` | **rouge** : 5 maisons sur 5 ne suivent pas l'heure. Essayé dans ma copie : `"uhr"` ajouté à `tabellen` de `bau`, `einzel` et `sakra` → vert | C2-PLAN-BILD, C2-PS-INTERIEURS-3, C2-PS-INNEN-W2 |
| M3 | `M3 <bus>` | **rouge**, réparé en partie : la maison verte dit « Was gelesen ist, ist in Ordnung. ». Pas encore : « An 4 Stellen … », « 1 Sache wartet. », « Heute liegt hier nichts. » | C2-NICHT-GELESEN / COORD2 (`echt.js`, ligne 31) |
| M4 | `M4 <clés> <bus> [profil]` | **rouge** (nouveau, voir ci-dessous) | C2-PS-INNEN-W1, W2 et W3 |
| D1 | `D1 <bus>` | **vert** : réparé dans `stil-direkt.css`. Sans cette ligne, l'épreuve rougit (78 onglets sur 154 à 1440) | fini |

## Les autres profils : ce qui est caché est-il dit ?

Chaque profil calculé dans son propre processus, avec ses droits (`laufenMitRechten`), son compte et le paquet de K12 ; 15 profils du bureau, D1 et D2 livrés pour tous. Comparés à la direction, même monde, même heure (`verborgen.mjs`). À l'écran, avec la page de 02:57 : direction et Einsatzleiter, 24 maisons, 1440 et 390, 0 erreur ; Fuhrpark et Projektmanager, la maison Unterkunft seulement. Les autres profils : données seulement, **pas vus à l'écran**.

**Ce qui marche** : une maison interdite dit « Für dein Profil nicht sichtbar. » dans chaque pièce. L'Administrator voit la même chose que la direction.

| N° | Ce qui ment | Chez qui | Pour |
|---|---|---|---|
| M4a | **Unterkunft : « 7 Personen sind heute untergebracht », et les pièces Bett zuweisen, Bewohnt et Aufenthalt bestätigen sont vides, « Hier wartet nichts. »** Tout en bas seulement : « Nicht gelesen: Häuser und Betten ». Vu à l'écran. | Fuhrpark, Kraftstoff, LN-Management, Lohn, Material, Projektmanager, Statistiker | C2-PS-INNEN-W2 |
| M4b | **Materialwirtschaft : « Hier wartet nichts »**, « Kein Bestand liegt unter dem Mindestbestand. » ; la direction y voit 2 manques. En bas : « kein Recht auf das Lager ». | Verwaltung | C2-PS-INNEN-W2 |
| M4c | QM, Annahme : « Keine neue Abweichung » ; la direction en voit 1. Cause non cherchée (peut-être un droit partiel). | Verwaltung | C2-PS-INNEN-W3 |
| M4d | **« Nichts zu tun. » sur une chose rouge ou orange** parce que le geste n'est pas permis à ce profil : 11 à 23 choses par profil, surtout Mitarbeiter et Sakra. Exemple : « Leistungsnachweis fehlt. » → « Nichts zu tun. ». Il faudrait dire « Für dich nichts zu tun, dran ist … ». | tous sauf Administrator | C2-PS-INNEN-W1 |
| M4e | **« Abgelehnt, ohne Begründung. »** alors qu'il y a une raison, seulement cachée. | 10 profils | C2-PS-INNEN-W1 (`_w1.js`, « ohne Begründung ») |
| M3 | Phrase du haut muette. Verwaltung chez Einsatzleiter et Teamleiter : 5 pièces sur 6 non lues, « Heute liegt hier nichts. » ; Kommunikation chez Kraftstoff, LN-Management, Material et Statistiker : 4 sur 4, même phrase. | tous | voir plus haut |

À savoir : « Störungen » du Zwilling montre moins de lignes selon le profil (14 → 1 à 10), sans un mot. Je ne sais pas si c'est voulu.

**La page du moment** : les Handgriffe n'ouvrent plus une fenêtre mais un écran de l'app ; hors de l'app, elle le dit (« In der App öffnet sich hier: … »). Pas essayé : si un profil a vraiment le droit d'ouvrir l'écran nommé (à voir dans l'app montée). D4, D5 et D6 sont inchangés chez la direction.

**Une erreur à moi, corrigée** : mon premier calcul des profils avait tout lu comme la direction (profil non transmis). Rien n'en a été publié.

## Deuxième passage, 23.12.2026 : les vrais Teile et Bauer, monde inventé

Fusion d'essai locale, jamais poussée : h96 @ f032e84fca6 et les branches `c2/direkt-*` et `c4/direkt-*` de 02:20, sauf `c4/direkt-sofort-1223`. **68 Teile et Bauer sur 68 finissent**, 33 à 55 s en Node sur le banc (les plus lents : `bau` 12 s, `szenen` 8 s, `quellen` 6 s, avec d'autres essais en marche), aucune écriture vue. La page montée avec ce résultat : 24 maisons, 1440 et 390, 0 erreur, 0 réseau étranger. Le monde est lu à 10:00 (`UHR=…`) et aussi à 02:24.

Pas essayé : l'app montée, l'arrivée d'un changement, les gestes jusqu'au bout, les autres profils (K12).

### Ce qui ment
| N° | Constat | Preuve | Pour |
|---|---|---|---|
| M1 | **Material manque, et l'Einsatzleitung reste verte.** Probeheim, 24.12. : la Materialwirtschaft est rouge (« Es fehlen 3 Stück »), le Wochenplan est orange (« nicht im Bestand »), l'Einsatzleitung dit « bereit » et « nichts, was gelesen wurde ». Sa propre condition Material est pourtant orange. La phrase du haut du Wochenplan ne compte pas cette Schicht non plus. | `modell1222/einsatzWoche.js` : aucun `befund(…, "material", …)` | C2-PS-INNEN-W1 |
| M2 | **L'heure n'est pas suivie.** `bau`, `einzel` et `sakra` n'ont pas `uhr` dans `tabellen`, et les maisons prennent l'heure de la machine, pas `K.jetzt`. Une nuit finie à 06:00 ne change la ville qu'à la prochaine relecture d'une de leurs tables (celles que le temps réel n'annonce pas : toutes les 5 min dans l'hôte, lu dans le code, pas mesuré). Entre-temps, un Nachweis refusé reste dans « Noch nicht fällig » et la Korrektur dit « Kein Nachweis ist zurückgegeben. » | même monde : 02:24, « 4 von 22 » ; 10:00, « 5 von 22 ». Avec le seul `K.jetzt` changé : rien ne bouge | C2-PLAN-BILD, C2-PS-INTERIEURS-3, C2-PS-INNEN-W2 |
| M3 | **« 1 Sache wartet. » alors que 3 pièces sur 4 ne sont pas lues** (Administrator : « Konten: nicht gelesen. »). Pareil pour Kommunikation (« Postfach deiner Abteilung: nicht gelesen »). La phrase du haut (`seite/echt.js`, ligne 28) ne le dit pas. C'est D3, confirmé. | à l'écran | C2-NICHT-GELESEN |

### Ce qui manque
| N° | Constat | Pour |
|---|---|---|
| D1 | Onglets couverts par l'ombre du dessin : 55 pièces sur 144 à 1440. **Aussi à 390** : Material, onglet 4 (« Übergabe offen »). Remède : `.raumtabs{position:relative;z-index:1}`, essayé avec l'exemplaire anonyme. | C2-PLAN-DESIGN / COORD2 |
| D2 | **Réglé** par les vrais Bauer : chaque pièce vide dit pourquoi. | |
| D4 | Pas de Frist, et rien ne le dit : tous les Nachweise (LN-Management, Sakra, Wochenplan), Projekte, Panne, Kraftstoff, Nachbestellen, QM, Rechnungen, Statistiker. La même chose « Projekt » a une Frist chez Projektmanager, pas chez Projekte. | page (`karteDing`) : écrire « ohne Frist » |
| D5 | « Was beweist es? » absent : Anträge, Kraftstoff, Kommunikation, QM, Störungen, Administrator, Zwilling. | page : écrire « nicht gelesen » ou « noch keiner » ; C2-PS-INNEN-W3 |
| D6 | Personne « Dran » pour un Baustellen-Hinweis (Störungen, Administrator) et pour les Sinne du Zwilling ; pas de Handgriff (Zwilling : Vorausschau, Hände). | C2-PS-INNEN-W3 |

### Métier par métier (1440 et 390)
| Maison | Verdict |
|---|---|
| Einsatzleitung | marche, sauf M1 |
| Wochenplan, Baustellen, Mitarbeiter | marchent ; M1 dans la phrase du haut ; D4 |
| Sakra, LN-Management | marchent le jour ; M2 la nuit ; D4 |
| Projektmanager, Projekte | marchent ; D4 |
| Teamleiter | s'ouvre ; vide dans ce monde, donc **non jugé** |
| Anträge, Geschäftsführung | marchent ; D5 (Geschäftsführung : D4 aussi) |
| Fuhrpark, Kraftstoff | marchent ; D4 ; D5 pour Kraftstoff |
| Fahrgemeinschaft | marche, une fois le banc corrigé (ci-dessous) ; D4 |
| Unterkunft, Verwaltung | marchent, rien trouvé |
| Material | marche ; D1 à 390 ; D4 |
| QM, Kommunikation | marchent ; D4, D5 ; M3 pour Kommunikation |
| Finanzen, Statistiker | marchent ; D4 |
| Störungen, Administrator | D4, D5, D6 ; M3 pour Administrator |
| Zwilling | D4, D5, D6 |

### Deux choses pour les autres fenêtres
- **Le banc commun ment, pas l'app** (→ C2-PLAN-ABNAHME, `scripts/planspiel-abnahme-1222/woche.mjs`, partie ⑪) : il écrit les Fahrgemeinschaften avec `bestaetigt` et `durchgefuehrt`. L'app n'écrit que « Bestätigt » et « Beendet » (`FG_STATUS`). Effet : 13 Schichten « ohne Fahrt » au lieu de 3, « Keine Zusage fehlt » au lieu de 7. Corrigé seulement dans ma copie.
- **Conflits vus dans la réunion** (→ COORD2) : `_w3.js` (deux imports, il faut garder les deux : `arbzgArbeitsMinuten` et `mitLeer`), `innenW3Lesen1222.js` (h96 contre c2/direkt-innen-w3-1223), `simkern/index.js` (h96 contre c2/direkt-optimum-1223), `verwaltung.test.js` (15 heures sans la pause contre 16). Le reste : fichiers générés, un script (`huelle.mjs`) et le registre.

Rejouer : `UHR=<jour>T10:00:00+01:00 node scripts/planspiel-direkt-wege-1223/daten-bauen.mjs <bus>/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv <bus>/docs/plan-1217/planspiel-direkt-1223 <données>` dans la réunion, puis `seite-bauen.mjs <bus>/docs/plan-1217 <page> <données>`, puis `wege.mjs`.

## Premier passage, 23.12.2026, page V2 (4bd5145d) avec l'exemplaire anonyme

Vu dans le navigateur : 24 maisons de métier (la maison Lohn n'est pas jouée), chaque pièce, et par pièce une chose par état (rouge, orange, vert), en 1440×900 et 390×844, à la souris et au doigt. 0 erreur de page, 0 appel vers un autre serveur. **Ce n'est pas le direct** : les données sont fixes. Aucun geste n'a été envoyé ; seul le premier Handgriff de chaque chose a été ouvert, puis fermé.

Outil : `node scripts/planspiel-direkt-wege-1223/seite-bauen.mjs <bus>/docs/plan-1217 <dossier>`, puis `node scripts/planspiel-direkt-wege-1223/wege.mjs <dossier>/muster.html <sortie> [maisons] [largeur]`.

| N° | Ce qui ne va pas | Où | Pour |
|---|---|---|---|
| D1 | **À 1440×900, les onglets du milieu ne répondent pas au clic.** Une ombre invisible du dessin (`svg.haus-bild`, `overflow:visible`) déborde dessus. Mesuré dans Fuhrpark, Einsatzleitung et QM : 9 onglets sur 18 répondent ; 18 sur 18 à 1280 et à 390. Remède essayé dans la page : `.raumtabs{position:relative;z-index:1}` → 18 sur 18 aux trois largeurs. La liste à droite marche, elle. | presque toutes les maisons | C2-PLAN-DESIGN / COORD2 |
| D2 | Une pièce vide dit « leer » sans dire pourquoi (le champ de la raison est vide). On ne sait pas si c'est « rien » ou « nicht gelesen ». Les autres maisons le disent bien (« Kein Nachweis wartet auf die Prüfung. »). | Projektmanager, Anträge, Verwaltung, QM, Kommunikation, Finanzen, Statistiker, Geschäftsführung, Störungen, Administrator | Bauer `haeuser` (C2-PS-INTERIEURS-3) |
| D3 | « Alles in Ordnung. » dès qu'aucune chose n'est rouge ou orange, même si la même maison écrit « Signale: nicht gelesen » (vu chez Projektmanager). La phrase (`echt.js`, ligne 28) ne regarde pas ce qui n'a pas été lu : contraire à la règle du « nicht gelesen ». | toute maison verte | C2-NICHT-GELESEN |
| D4 | Une chose ouverte n'a pas de Frist, et ne dit pas non plus « ohne Frist » : la ligne disparaît. | Wochenplan, Baustellen, Sakra, LN-Management, Projekte, Fuhrpark (Panne), Kraftstoff, QM, Finanzen, Statistiker, Geschäftsführung, Störungen, Administrator, Zwilling | Bauer `haeuser` ; page (`karteDing`) |
| D5 | Une des cinq questions manque sans un mot (souvent « Was beweist es? »). | Anträge, Kraftstoff, Material, Verwaltung, QM, Statistiker, Geschäftsführung, Störungen, Administrator, Zwilling | Bauer `haeuser` |
| D6 | Des choses ouvertes sans personne « Dran » (Vorschläge, Hände, Gedächtnis) ou sans Handgriff (Störungen, Vorausschau, Hände, Gedächtnis ; Material, Bedarf klären). Une chose ouverte du Gedächtnis dit « Was fehlt? Nichts ». | Zwilling, Material | Bauer `haeuser` |

À savoir, sans que ce soit un défaut : à 390, quatre maisons n'ont pas d'enseigne dans la vue de départ (Mitarbeiter, Kraftstoff, Verwaltung, Kommunikation) ; la recherche y mène. Wochenplan, Projekte, Anträge et Finanzen partagent l'enseigne d'une autre maison ; on y va par l'onglet du haut ou la recherche.

D2, D4, D5 et D6 peuvent venir de l'exemplaire autant que du programme : je les rejoue avec le Bauer `haeuser` avant de les compter comme défauts du direct.

**Non fait :** le direct sur le monde inventé, dans l'app montée ; les gestes jusqu'au bout ; toutes les choses d'une pièce. Partage avec K12 : lui les profils et les droits, moi les lieux et les gestes.

## Réception de l'ordre 1 (Zwilling), en cours · 23.12.2026

360 × 780, base inventée, clé `zwilling:nach_planspiel_1223` allumée.

| Tête | Verdict | Pourquoi |
|---|---|---|
| 82c00466671 | pas à poser clé allumée | la liste change dans 7 ouvertures sur 8 ; Direction voit 2, 7 puis 103 ; premier Vorschlag sans dire qu'il manque un lit ; boutons rejoués pour Direction (6 sur 7) et Einsatzleiter seulement |
| 93e6b82d1a0 | mieux, pas encore à poser clé allumée | aucun bouton des 15 profils vers un écran fermé (bon) ; faux zéro « 0 von 2 Fällen » et « 0 von 13 Fällen » avant les cartes ; 2 ouvertures sur 8 où une carte montrée disparaît ; 19 boutons ouvrent la page sans la chose nommée dans la vue |

Envoyé : 19 boutons et liste à Z0, faux zéro et total qui bouge à Z1.
Limite : quelques cartes ne nomment rien, ou n'étaient plus là au moment du clic ; elles ne sont ni bonnes ni mauvaises.

Non fait : TÜV et premier Weg avec les lots 13 à 15 de Z3 ; clé éteinte contre la production ; 16 profils aux trois largeurs (en cours) ; temps avant et après ; liste sur la tête plus récente (en attente) ; h96c : gestes à 390 jusqu'au bout et coupures de sources.

### 5982bed7c0e (écran de Z1, socle 12, Z3 lots 13 à 15) : pas encore à poser clé allumée

BON : plus de faux zéro (« Deine Fälle werden geladen … ») ; première carte utile visible sans défiler pour les 16 profils à 360 ; TÜV : 45 Std. pour Direction, Administrator et QM, « Nur, wenn ein Bett gefunden wird » écrit dans le Vorschlag, QM dit « Fuhrpark (Vertretung nicht gelesen) ».

ROUGE :
1. Z0, Z1 : une carte montrée disparaît encore, 2 ouvertures sur 8 (Direction, 2e ouverture, à 8,7 s ; Einsatzleiter à froid, à 5,5 s).
2. Z3 : Entscheidungen ouvert directement déplie le cas de demain, le TÜV en retard reste fermé ; à la 2e ouverture c'est le TÜV qui est déplié (vu deux fois).
3. Z3 : Weg 2 et Weg 3 du TÜV sont les deux mêmes personnes dans l'autre ordre.
4. Z1, Z4 : première ouverture de Mein Zwilling, Lohn 85 appels, Direction 121 ; deuxième ouverture 2 et 5.
5. Z0 : les 19 boutons vus sur 93e6b82d1a0, pas rejoués ici.

Clé éteinte, 93e6b82d1a0 contre la production 3ad4ba9ac80 : 180 vues sur 180 des 15 profils du bureau disent le même texte. Mitarbeiter : les 3 vues différaient par l'heure de l'essai (la Schicht du jour avançait) ; à 360, base rejouée à la même heure : seule la minute du compte à rebours change. À 360, 58 vues sur 60 sont 44 px plus courtes ; sans doute le CSS de h96g réuni entre-temps, cause pas isolée. Même texte ne veut pas dire octet identique.

Non fait : 5982bed7c0e clé éteinte et à 768 et 1440 ; temps (en cours) ; h96c, gestes à 390 et coupures de sources.

### 6b01803a7a9 : clé éteinte BON, clé allumée pas encore

Clé éteinte, contre h96i (7bed6130f5b), lancés ensemble, 16 profils, 360, 768, 1440 : 183 vues, même texte et même hauteur ; une seule différence, une minute du compte à rebours chez Mitarbeiter. Les 44 px notés plus haut venaient de h96g : contre h96g, 132 vues sur 132 avaient la même hauteur. « Même texte, même hauteur » : je n'ai pas comparé octet par octet.

Clé allumée, 360 × 780 :

| Point | Résultat |
|---|---|
| Liste, 8 ouvertures | chaque carte garde sa place ; Direction voit 16 puis 4 sous le même titre (rouge) |
| Boutons, 15 profils | 63 bons, 4 rouges, 5 pas jugés ; aucun écran fermé |
| Entscheidungen | ouvert directement, déplie le cas de demain, pas le TÜV en retard (rouge, Z3) |
| Appels, première ouverture | Direction 77, Lohn 50, Einsatzleiter 52, Material 50 ; deuxième ouverture 2 à 5 |

Les 4 boutons rouges : onglet « Fehlend » deux fois (A2) ; « Korrektur nachfassen » (Probeheim absente, à attribuer) ; Material « Zur Lage » TÜV (Z0).

Z0 @ 02506d672b1, pas encore dans la tête : Material « Zur Lage » BON, deux sessions sur deux ; 16 puis 4 a deux titres justes, mais la carte des 16 est encore remplacée sous les yeux (rouge léger).

Non fait : images clé allumée à 768 et 1440 (en cours), temps avant et après, h96c (gestes à 390, coupures de sources).

### be920bc6da0 : les deux points de Z0, BON (clé allumée, 360 × 780)

- Carte des 16 chez Direction : quand elle devient « Bestätigte Schichten ohne Leistungsnachweis: 4 », à 3,9 s, son bouton bouge de 1 px, ceux au-dessus de 0. Touchée avant le changement, l'ancienne carte ouvre /ln/kw52-2026 (essayé une fois).
- Material « Zur Lage », TÜV XX-UE 101 : trois clics sur trois amènent le véhicule dans la vue (275 px), dans une session ; dans deux autres sessions la carte ne s'est pas montrée.

Restent : Entscheidungen, TÜV en retard ouvert d'abord, Weg 2 et 3 (Z3) ; onglet « Fehlend » et « Korrektur nachfassen » (A2).

### Images clé allumée (6b01803a7a9) et Z0 @ 47983da278f

- 16 profils à 360, 768, 1440, 183 vues dont 69 ouvertes aux profils : première chose utile visible sans défiler sur Mein Zwilling, Entscheidungen et Abläufe ; pas de débordement ; aucun mot de code trouvé par la recherche. Steuerung : 1 appel ; Administrator sans bouton, comme prévu. À l'œil : Direction seulement, 768 et 1440.
- À dire mieux : Steuerung « nichts wartet auf dich » contre « Deine Aufgabe als Geschäftsführung » dans Mein Zwilling ; « startet das Netz selbst ».
- 47983da278f, 360 : Direction, Lohn, Material ne perdent plus aucune carte ; la carte des 16 ne s'est pas montrée, donc « elle reste » n'est pas vu.

### Temps, processeur ×4, 360 × 780, une mesure par écran

Avant = h96i (7bed6130f5b), clé éteinte. Après = 47983da278f, clé allumée. Première chose utile / plus long blocage / appels. Règle : 2 s, 200 ms. Le banc ne rend pas le vrai serveur.

| Écran | Avant | Après | Verdict |
|---|---|---|---|
| Direction, Steuerung | rien d'utile, calme à 10,1 s / 298 ms / 34 | 0,7 s / 186 ms / 1 | bon |
| Direction, Abläufe | 7,5 s / 2028 ms / 34 | 6,1 s / 1810 ms / 12 | rouge, mieux qu'avant |
| Direction, Entscheidungen | 3,0 s / 740 ms / 9 | 4,7 s / 714 ms / 106 | rouge, plus lent qu'avant |
| Lohn, Mein Zwilling | 0,6 s, hors de la vue / 398 ms / 18 | 3,3 s / 78 ms / 51 | rouge pour les 2 s |
| Mitarbeiter, Heute | 1,8 s / 1082 ms / 16 | 1,8 s / 1205 ms / 16 | blocage déjà là avant |
| Direction et Einsatzleiter, Mein Zwilling | 0,9 et 0,6 s | 0,6 et 0,4 s | écran déjà ouvert au démarrage, pas une ouverture à froid |

### 4b0ff78be59, Z0 @ 19b83e1bde9, Z3 @ 1349002976f (clé allumée, 360 × 780)

- Entscheidungen, Direction, processeur ×4, trois mesures contre h96k : utile à 1,4 / 1,6 / 1,9 s, plus long blocage 121 / 187 / 277 ms, 100 appels (h96k : 2,0 s une fois, rien trouvé deux fois ; 1005 / 419 / 422 ms ; 8 appels). BON.
- Z0 : aucune carte perdue ; première ouverture 61 appels chez Direction, 41 chez Lohn. BON.
- Z3 : Wege en double réunis, BON. À froid, le cas ouvert saute encore de demain au TÜV en retard ; COORD4 : ne bloque pas la pose, Z3 corrige.

## POUR COORD2 : page du Planspiel, un zéro faux qui RESTE (h96k 58eb38969ba, en ligne)

Quand une seule source tombe (503) et que la « Welt des Rechenkerns » n'est pas construite, 33 pièces disent honnêtement « Wird gelesen. », mais 7 disent « Hier liegt gerade nichts. » alors qu'elles sont pleines :

| Maison › pièce | Vrai nombre au banc | Affiché |
|---|---|---|
| Zeit › Überfällig | 13 | 0, « Hier liegt gerade nichts. » |
| Zeit › Die nächste Stunde / Heute | 2 / 9 | pareil |
| Zeit › 7 / 30 / 90 Tage | 19 / 23 / 25 | pareil |
| Werkstatt › Noch nicht gebaut | 10 | pareil ; en haut « 0 Teile sind gebaut, 0 noch nicht. » |

- Prouvé seul, regardé à 0, 30, 60 et 120 s : `lohnkosten_je_baustelle` et `netz_leitung_lesen`. Le faux vide reste tant que la source est tombée. Elle revient : tout est juste en 60 s, sans recharger la page.
- En haut, la maison Zeit dit « – Sachen sind überfällig » : pas faux, mais la pièce la contredit.
- Cause, lue dans le code : dans `public/planspiel-fassung/direkt-8f5cde7f.js`, lignes 572 et 574, `fund('ort.zeit', …)` et `fund('ort.umsetzung', …)` sont appelés sans leur dernier paramètre `weg` ; c'est lui qui écrit « Wird gelesen. » dans une pièce vide (ligne 566). Correction à faire et à rejouer par le propriétaire de la page ; je n'ai rien changé.
- Rejouer : `scripts/planspiel-direkt-wege-1223/panne-bleibt.mjs`.
- Les 191 coupures continuent ; aucun faux « Alles in Ordnung. » jusqu'ici, mais le monde du banc n'en montre aucun même sans panne : ce n'est pas une preuve d'absence.

## Ordre 1, sha unique eec79b33092 (c4/app-gesamt-1223) : BON sur les points demandés

Clé `zwilling:nach_planspiel_1223` allumée, 360 × 780, base inventée. Aucun rouge bloquant.

| Point | Résultat |
|---|---|
| « Fehlend » (LN-Management) | bon : Musterstadt Gbf sous les yeux |
| « Korrektur nachfassen » | bon : KW 51, Probeheim Strecke sous les yeux |
| Boutons LN-Management et Administrator | 15 bons sur 15 ; la carte « Offene Leistungsnachweise der Woche » ne s'est pas montrée |
| Wege du TÜV | deux, plus de double |
| Entscheidungen, processeur ×4 | utile à 1,5 / 1,8 / 1,6 s ; blocage 124 / 225 / 232 ms ; 101 appels |
| Cas ouvert à froid | saute encore de demain au TÜV en retard ; COORD4 : ne bloque pas (Z3) |

Petit point : à 360, dans le LN, « Vorschlag » est coupé « Vorschl / ag: ».
Non rejoué sur ce sha : clé éteinte, 768 et 1440 ; les 13 autres profils et la liste sont en cours.

### Coupures sur h96k 58eb38969ba, une source à la fois : 157 sources différentes jouées, il en reste

Le banc voit 193 ou 194 sources, dont app_config et profiles laissées de côté. Mes 8 parts se sont recoupées : 157 noms différents, donc environ 35 pas encore joués. Aucun faux « Alles in Ordnung. » ; le banc n'en montre aucun sans panne, ce n'est pas une preuve d'absence.

- **12 sources donnent le même faux zéro** (Zeit : 6 pièces ; Werkstatt : « Noch nicht gebaut »), rien d'autre de faux :
  - `rpc lohnkosten_je_baustelle`
  - `rpc netz_leitung_lesen`
  - `rpc verlauf_gezielt`
  - `rpc zwilling_auftraege_lesen`
  - `schluessel state:finanzen`
  - `schluessel state:kundenkataloge`
  - `schluessel state:lohnkosten`
  - `schluessel state:statistik_befunde`
  - `schluessel state:statistik_entscheidungen`
  - `schluessel state:statistik_wirtschaftregeln`
  - `schluessel state:tankbelegzuordnung`
  - `schluessel state:unterkunft_zahlungen`
- **25 sources ferment toute la ville**, avec une phrase honnête : « Die Daten für die Stadt sind gerade nicht vollständig lesbar. Es wird gleich noch einmal gelesen. » Rien de faux, mais une petite source suffit (par exemple `state:fahrgemeinschaft_probleme`, `state:wa_ohne`, `verbandbuch_lesen`). À COORD2 de dire si c'est voulu.
- `role_permissions` : la ville garde la dernière lecture. `tabelle app_state` : pas demandée cette fois.
- Suite : les sources pas encore jouées et les 12 rouges sont en file sur h97c (d2f77775280). Lu dans le code : la correction de COORD2 y est ; elle n'est ni dans h97a (9c343f137b7), ni dans c4/app-gesamt-1223 @ 6e865f8669b.

### Suite : tous les profils (eec79b33092) et clé éteinte (6e865f8669b)

- Clé allumée, eec79b33092, 360, 15 profils : 69 boutons bons, 1 rouge (Teamleiter « Nachweis öffnen », Probeheim 1700 px au-dessus, vu une fois), 4 pas jugés. Liste, 8 ouvertures : aucune carte perdue.
- Même titre, deux nombres : « Pflichten vor dem Einsatz » 56 chez Direction et Administrator, 97 chez QM (question à Z0).
- Clé éteinte, 6e865f8669b contre h97a (9c343f137b7), Mein Zwilling et Entscheidungen, 93 vues : bon pour le Zwilling. 81 mêmes textes ; 9 vues avec une étape de plus dans le catalogue (1392 → 1393, 39 → 40) ; 3 vues du Mitarbeiter avec la ligne neuve « Fahrgemeinschaft: du fährst › », sans la clé du Zwilling, à confirmer par COORD4.

### Coupures sur h97c d2f77775280 : aucun faux zéro dans les pièces

- 48 sources coupées une à une, dont les 12 rouges de h96k. Partout où une pièce perd son contenu, elle dit « Wird gelesen. ». La correction de COORD2 tient : 12 sur 12.
- Aucun faux « Alles in Ordnung. » (le banc n'en montre aucun sans panne : pas une preuve).
- 7 autres sources ferment toute la ville, avec la phrase honnête : `app:stammdaten`, `state:anwesen`, `state:conf`, `state:fahrgemeinschaft`, `state:nachtraege`, `state:nichtkonformitaeten`, `state:unterkunft_probleme`.
- Avec les deux passages, 193 sources ont été coupées au moins une fois : 157 sur h96k, 48 sur h97c, dont 12 sur les deux. Les 145 qui n'étaient pas rouges sur h96k ne sont PAS rejouées sur h97c.
- Pas couvert : `app_config` et `profiles` (laissées de côté : sans elles l'app ne s'ouvre pas comme il faut), `tabelle app_state` (pas demandée), `role_permissions` (la ville garde sa dernière lecture).
- Z3 @ ac8d196a718 : bon ; le cas ouvert ne saute plus, QM ne lit plus le nom d'un examen médical.

### Coupures sur h97c : la série est finie

- Les 143 autres sources sont rejouées : aucun faux zéro. 119 laissent la ville juste, 24 la ferment avec la phrase honnête. Avec les 48 premières : 191 sources sur h97c. Non rejouées : `rpc zwilling_frist_wirkung`, `tabelle planspiel_fassung`. Laissées de côté : `app_config`, `profiles`.

### c638ec8f1d7, écrans de l'app hors de la ville, serveur coupé : ROUGE

1440 × 900, clés de la prod, données inventées. Outil : `scripts/planspiel-direkt-wege-1223/schirm-null.mjs`. (Une première lecture donnait trois faux rouges « 0 / 1 » de l'outil ; corrigé, tout est rejugé.)

**A · Seul le plan n'est pas lu (`plan_wochen`, `plan:week`, `plan:index`) — le cas réaliste.** Mêmes phrases sur h97c : pas nouveau.

| Écran | Ce qui est écrit | Vrai |
|---|---|---|
| Lage, Einsatzleiter | « Für diese Woche ist noch kein Plan angelegt. » (`Lage.jsx:216`) | 10 Schichten aujourd'hui |
| Lage, les deux | « Kein Nachweis läuft vor einem geplanten Einsatz ab. » (`Vorausblick.jsx:177`) | 2 (Einsatzleiter) |
| Lage, les deux | « Kein Bedarf in den nächsten 4 Wochen geplant. » (`Vorausblick.jsx:168`) | il manque 5, 12 et 17 Posten |
| Lage, Einsatzleiter | « 11 Tage · 0 Schichten betroffen » | 3 |
| Lage, Verwaltung | « Fristen, die eine Kette brauchen 0 », « Keine Frist verlangt eine Kette. » | 2 |
| Dokumente, Verwaltung | « Nichts läuft in diesem Horizont ab. » | à relire |
| Stammdaten, Verwaltung | « 0 » Einsätze à chaque Baustelle, à côté de « Archivieren » (`BaustellenAdressenPanel.jsx:114`) ; « 0 Wochen insgesamt » | 104 à 390 ; 26 |

Abwesenheiten : bon. Archiver demande une confirmation et se défait.

**B · Tout le serveur coupé, appareil vide — cas extrême.**
- Faux zéros : Lage (Aufgaben, Anträge, Nachrichten, « läuft », Fristen ; Verwaltung aussi « nicht planbar » et « Pflicht vor Einsatz »), Abwesenheiten « Heute abwesend (0) », Aufgaben « Wochenziele (0) » (Einsatzleiter), Dokumente « Wer ist nicht planbar (0) », « Dokumenttypen (0) », « Keine Mitarbeiter. », Stammdaten « Büro-Personal (0) », « Noch keine Baustellen ».
- Bons : Anträge, Projektierung, Fahrzeug-Wartung, Zuordnung, Führerscheine, Schulungen, Wochenplan, Unbesetzt, Material, Fahrzeugkosten, Tagesbericht ; Unterkunft dit « unvollständig gelesen ».
- Progrès depuis h97c chez Einsatzleiter : Aufgaben 8 faux zéros → 1, Unterkunft 5 → 0, Abwesenheiten 3 → 1.
- Pas jugés (l'adresse n'a pas ouvert l'écran) : Leistungsnachweise, Nachrichten, Projekte, Finanzen, Entscheidungen.

**Vrai zéro caché : aucun.** Bon serveur, 9 écrans comparés à h97c : les 49 vrais zéros sont toujours écrits 0, aucun trait nouveau, aucun « nicht gelesen ».

### c638ec8f1d7, clé allumée, 360 × 780

- « Pflichten vor dem Einsatz » : Direction 56, QM 56, Administrator 56 ; **Teamleiter 2** s'il ouvre le premier (6 fois sur 6). ROUGE, chez Z0.
- Liste, 8 ouvertures : une carte déjà montrée disparaît une fois (Einsatzleiter, première ouverture, « Offene Zusagen: 7 » à 4,4 s).
- Ouvertures, bouton du Teamleiter, tous les boutons : en cours.

Suite sur c638ec8f1d7 :
- 15 profils, 360 : 70 boutons bons, 1 rouge, 3 pas jugés (la carte n'était plus là).
- **Rectification** : « Nachweis öffnen » du Teamleiter avait été dit bon ; l'essai appuyait sur « Mehr dazu ». Le vrai bouton est ROUGE juste après « Status der Aufgabe setzen » : le Wochenplan file tout en bas. Seul, il est bon. Même chose sur 66975ecc891 (5 fois sur 5). Chez Z0.
- Coupures une par une, Lage et 6 autres écrans : `state:ketten` → Lage « 0 läuft » (vrai 8), rien d'honnête à côté ; `app:stammdaten` → Dokumente « Wer ist nicht planbar (0) » (vrai 1), « Keine Mitarbeiter. ». `state:verwaltung`, `state:dokumente`, `state:projekte`, `state:unterkunft`, `tagesbericht_…` : aucun faux zéro.
- Dokumente sans le plan : « Nachweise, die vor einer geplanten Schicht ablaufen (0) » est faux (vrai : 2).
- h97c a déjà ces défauts, ou plus ; A et B sont chez Z3.
- `state:chat` coupé : aucun faux zéro. La série une par une est finie sur c638ec8f1d7.

### 66975ecc891, serveur coupé, écrans pas encore jugés : ROUGE (pas comparé avec h97c)

| Coupure | Écran | Ce qui est écrit | Vrai |
|---|---|---|---|
| plan | Projekte (Direction, LN-Bearbeiter, Projektmanager) | « 0,0 / 3.600,0 Std. », « 0 % · Rest 3.600,0 Std. », 3 projets | 5.310 / 3.600, 147,5 %, dépassé |
| plan | Lage, Direction | « Heute ist keine Schicht geplant. » (2 fois) | 10 |
| plan et tout | Leistungsnachweise | « Keine Woche vorhanden. » | lecture manquante |
| tout | Projekte | « Projekte & Nachträge (0) » | 3 |
| tout | Entscheidungen, Direction | « Alle 0 », « Kritisch 0 », avec une phrase honnête à côté | 3 et 1 |

Non fait : Nachrichten (l'adresse ouvre un autre écran), Finanzen.

### b718e821fd3 (reprise/c2-h98-1223), « Mein digitaler Zwilling », clé allumée : trois défauts

360 × 780 et 1440 × 900, 15 profils, données inventées.

1. **Nombre faux** : « Pflichten vor dem Einsatz » 2 chez Teamleiter et QM, 56 chez Direction et Administrator. Rectification : le 56 du QM noté plus haut venait d'un profil qui avait calculé avant lui. Chez Z0.
2. Teamleiter, « Nachweis öffnen » après « Status der Aufgabe setzen » : le Wochenplan file en bas (360 et 1440). Chez A2.
3. Einsatzleiter, « Antrag öffnen » du Schichttausch : la page reste en haut, la demande est plus de 4300 px plus bas (360, 5 fois sur 5). Chez Z0.

Bon : 69 boutons à chaque largeur, 1 rouge (n° 2), 2 pas jugés dans la série (le n° 3 rejoué à part ; « Woche öffnen » chez Unterkunft). Liste, ouvertures des Entscheidungen, rien qui déborde chez Direction, Teamleiter, QM.
Non fait : clé éteinte contre la production ; temps avec appareil ralenti.

### h98, dernière tête ddf6e4d22f1 (code de l'app identique à b718e821fd3, le sha monté)

- Unterkunft : « Woche öffnen » bon, 360 et 1440. « Fehlende Rechnungen » y dit 6 s'il ouvre le premier, 79 après un autre profil (Z0).
- Einsatzleiter « Antrag öffnen » : rouge aussi en 1440.
- Par le menu, 360 et 1440 : Entscheidungen bon chez Direction, Administrator, QM ; Abläufe bon chez Direction, Administrator. Les autres profils n'ont pas ces écrans : question à COORD4.
- Processeur ×4, 360, première carte : 0,5 à 0,8 s ; **Teamleiter 3,8 s et Lohn 3,7 s à la première session**, 0,6 et 0,9 s ensuite. Premier appui : 0,3 à 0,6 s chez cinq profils ; Lohn 1,2 à 1,4 s ; Direction vers Finanzen 1,7 s (blocage 1,5 s). Entscheidungen 1,5 s (Direction), 2,6 s (QM) ; Abläufe 4,8 s.
- Clé éteinte contre h97f (945511fcb26), 93 vues : rien du nouveau Zwilling, aucune erreur ; mais les 93 textes changent (« Leitwerk », « Bitte prüfen … Quellen zeigen », cartes d'Entscheidungen, Fahrgemeinschaft du Mitarbeiter). À confirmer par COORD2. « Quellen zeigen » : pas essayé.
- c4/zwilling-neu-socle-1223 @ 846e57c7400, compte à deux profils : bon (Verwaltung + Fuhrpark, Lohn + QM) ; sur h98, « Nicht gelesen: Offene Fälle ».

### c4/h98-pflichten-1223 @ 456e411ea9b (Z0), clé allumée

- **Rectification** : « Pflichten 2 au lieu de 56 » venait de la base neuve du banc (4 types de documents ; la Direction en ajoute 15 à sa première ouverture). Avec 19 types et rien de publié avant, QM et Teamleiter lisent 56. Retiré des défauts. Pas vérifié : le nombre de types dans la vraie base.
- « Fehlende Rechnungen: mindestens 6 », avec sa phrase, chez Unterkunft, Lohn, Einsatzleiter, Verwaltung : bon.
- Einsatzleiter « Antrag öffnen » : bon, 6 sur 6 en 360 et en 1440.
- Rouge : Teamleiter « Nachweis öffnen » après « Status der Aufgabe setzen » (A2).
- Rouge : « Bestätigte Schichten ohne Leistungsnachweis », Direction : 3 si elle ouvre la première ou après Teamleiter et QM ; 9 après Unterkunft, Lohn, Einsatzleiter ou Verwaltung (Z0).
- À trancher : Verwaltung a une cinquantaine de cartes séparées « Vor dem Einsatz fehlt ein Pflicht-Nachweis », presque identiques ; les autres profils une seule, « 56 ».

### c4/h98-konto-1223 @ 07bb8ea76f3, clé allumée

- Les trois défauts sont corrigés : Pflichten 56 partout (19 types), Teamleiter « Nachweis öffnen », Einsatzleiter « Antrag öffnen » ; 360 et 1440.
- Boutons : 5 profils en 360, 3 en 1440, aucun rouge. Page du Mitarbeiter : pas jugée ici.
- Première carte lente, processeur ×4 : Teamleiter 3,6–3,7 s, Lohn 3,5 s, seulement sans résultat gardé pour ce compte (première fois ou plus de 24 h) ; sinon 0,8 s. Temps : démarrage du calcul environ 1 s, lectures 1,3 s (26 sur 68 pour le Verlauf entier), calcul 0,6 s. Donné à K11. Outil : `zwilling-wo.mjs`.
- Rouge : « Bestätigte Schichten ohne Leistungsnachweis » 3 ou 9 selon l'ordre (Z0).

### Ordre du Chef de 19:40 : l'« avant », sur 593ffaf6b8b

Clés `zwilling:nach_planspiel_1223`, `zwilling:entscheidungen_einsatzleitung_1223`, `josan:zwilling_eins_1223` allumées ; données inventées ; pris le soir (« Guten Abend »). Mots = premier écran. Choses = cartes vues en entier sans défiler, sur les cartes de la page.

| Profil | Écran | Mots 360 | Haut 360 | Choses 360 | Mots 1440 | Haut 1440 | Choses 1440 |
|---|---|---|---|---|---|---|---|
| Direction | Lage | 77 | 5405 | 1 sur 10 | 363 | 2991 | 3 sur 10 |
| Direction | Mein digitaler Zwilling | 76 | 4618 | 2 sur 10 | 133 | 3199 | 4 sur 10 |
| Direction | Entscheidungen | 133 | 1914 | – | 322 | 1256 | – |
| Direction | Abläufe | 101 | 3025 | 0 sur 8 | 255 | 1800 | 2 sur 8 |
| Einsatzleitung | Lage | 77 | 4013 | 1 sur 5 | 362 | 2103 | 4 sur 5 |
| Einsatzleitung | Mein digitaler Zwilling | 77 | 2463 | 2 sur 5 | 131 | 1856 | 4 sur 5 |
| Einsatzleitung | Entscheidungen | 134 | 1934 | – | 344 | 1207 | – |
| Verwaltung | Lage | 95 | 3781 | 1 sur 5 | 370 | 1993 | 3 sur 5 |
| Verwaltung | Mein digitaler Zwilling | 90 | 2676 | 2 sur 5 | 171 | 1935 | 4 sur 5 |
| QM | Lage | 72 | 3991 | 2 sur 5 | 358 | 2031 | 4 sur 5 |
| QM | Mein digitaler Zwilling | 78 | 2410 | 2 sur 5 | 155 | 1814 | 4 sur 5 |
| QM | Entscheidungen | 134 | 1929 | – | 346 | 1251 | – |

Pas d'accès : Abläufe chez Einsatzleitung, Verwaltung, QM ; Entscheidungen chez Verwaltung. Une carte fait 192 à 291 px en 360. Entscheidungen : la page n'a pas de cartes comptables, seulement mots et hauteur.
Images : branche c4/direkt-abnahme3-1223, `scripts/planspiel-direkt-wege-1223/bilder-vorher-1940/`. Outil : `lage-platz.mjs`. Gestes : en cours.

« 3 ou 9 » : 5153e2e0069 est bon (3 dans tous les ordres essayés), mais il n'est pas dans 593ffaf6b8b, qui dit encore 9 après Lohn.

### « 3 ou 9 », ef30d78f522 : BON
La Direction lit 3 après Lohn et après Unterkunft, aux deux ouvertures.

### Nom d'un document médical (22:00) : écran BON, données PAS BON
Un document médical et un ordinaire, inventés, absents chez une personne sur deux, échus chez l'autre. Seize profils, Lage, Mein digitaler Zwilling, Entscheidungen, feuilles ouvertes, messages du calcul, réponses du serveur, mémoire de l'appareil.

| Où | 5817345f6a9, trois clés | Production 3e990376b56, clés H96 |
|---|---|---|
| Administrator, Geschäftsführung, Verwaltung | lisent le nom : juste | juste |
| Teamleiter, à l'écran | rien | **lit personne + nom médical**, Lage, Kompass déplié |
| Einsatzleitung, QM, à l'écran | rien | **pareil** |
| Teamleiter, données | 17 faits avec personne et nom | 17 |
| Einsatzleitung et QM, données | 22 faits chacun | 22 chez Einsatzleitung |
| Dix autres profils du bureau | seulement la liste des types, sans personne | essayés : Lohn, Projektmanager : pareil |
| Mitarbeiter | son propre document | non fait |

- Appels : `zwilling_fakten_lesen`, `zwilling_schirm_lage_lesen`, `planspiel_fassung_fakten_meine_1223`. La Verwaltung publie, le serveur rend tel quel.
- La correction 9bdb8c6354b ne regarde que `pflicht_vor_einsatz` ; sans Sperre, le même manque est `nachweis_laeuft_ab`.
- COORD2 a compté en production : aucun fait médical aujourd'hui. La fuite est possible, elle n'a pas lieu.
- Essai de production sans les 27 clés allumées à 20:40. Filtre de SRV2 et garde de Z0 : pas encore rejoués.
- Banc : `scripts/planspiel-direkt-wege-1223/zwilling-medizin.mjs`.

### Faux zéros de Z3, 1re partie, bf79ced13ce
Einsatzleitung et Verwaltung à 1440, plan seul, Ketten seules, Stammdaten seules, tout coupé.
- Partis : « noch kein Plan angelegt », « Kein Nachweis läuft », Fristen 0, Dokumente (0), « Wer ist nicht planbar (0) », « 0 läuft ». Verwaltung : aucun faux zéro.
- Restent chez Einsatzleitung : Unterkunft, plan coupé : « Eingeplant, noch ohne Unterkunft (0) » (vrai : 32), « **Keine Schicht mehr in den nächsten 14 Tagen — Buchung beenden?** » (le plus grave : on y rendrait un lit), « Kein geplanter Einsatz … » ; Aufgaben, tout coupé : « WOCHENZIELE (0) » (vrai : 1) ; Plan, Stammdaten coupées : « 0 / 0 haben den Plan erhalten » (vrai : alle).
- 2e partie ede93fca276 : non fait.

### Ordre du Chef de 19:40, 869f10ea605 puis e9632bbc734 : en cours
- Lage 869f10ea605 : le haut est celui de la production. Hauteur à 360 : Direction 5405 → 1603 px, Einsatzleitung 4013 → 1522, Verwaltung 3781 → 1396, QM 3991 → 1583. Quatre points chez S5.
- « Was jetzt bei dir liegt » : « 164 offen » dans la Lage, « 5 von 21 » dans Mein digitaler Zwilling. Avant : « 21 Karten ».
- Barre du bas, Geschäftsführung : `josan:zwilling_eins_1223` ajoute l'entrée Audit-Probe (`src/modules/smart/auditProbeMenue.js`), qui prend la place de « Digitaler Zwilling ».

### Ordre de 19:40 sur e9632bbc734 : premiers verdicts (22:35)
« Avant » pour la hauteur : 593ffaf6b8b. « Avant » pour les choses et les gestes : code de production 3e990376b56, trois clés allumées.

| Écran, 360 × 780 | Hauteur avant → après | Verdict |
|---|---|---|
| Mein digitaler Zwilling, Direction | 4618 → 1476 | clair ; gestes : en cours |
| Mein digitaler Zwilling, Einsatzleitung | 2463 → 1003 | **BON** : 14 choses, même ordre, mêmes endroits, ligne et feuille |
| Mein digitaler Zwilling, Verwaltung | 2676 → 1024 | clair ; gestes : en cours |
| Mein digitaler Zwilling, QM | 2410 → 1087 | clair ; gestes : en cours |
| Entscheidungen, Direction | 1914 → 780 | clair, jour devant ; contenu des cas : en cours |
| Abläufe, Direction | 3025 → 1067 | clair ; contenu : en cours |

À 1440 : les mêmes trois écrans de la Direction sont clairs.

**PAS BON**
1. « Audit-Probe » passe devant Cockpit dans le menu de la Geschäftsführung, et prend la place de « Digitaler Zwilling » dans la barre du bas, dès que `josan:zwilling_eins_1223` est allumée. Cause : `auditProbeNav` (`src/modules/smart/auditProbeMenue.js`) : sans groupe SMART dans le menu, l'entrée est posée tout devant.
2. Le jour manque à 360 sur trois lignes (Direction : Handlampe, Fahrzeug ; Verwaltung : SiPo-Schein Musterstadt). Connu, chez Z0.
3. « 5 von 21 » a perdu le mot « Karten » : deux nombres sous le même titre avec la Lage.

« Bus 5 Panne: gemeldet » : absente chez l'Einsatzleitung déjà avec h97b, pas à cause de ce lot. À demander si c'est voulu.
Non fait : Mitarbeiter, Steuerung, Leitwerk, clés éteintes, Lage après les corrections de S5.

### Navigation contre la production (22:55) : BON pour les mots et l'ordre
47221c09c94, clés H96 plus `zwilling:nach_planspiel_1223` et `josan:zwilling_eins_1223`, contre 3e990376b56.
- Quinze profils du bureau, 1440 et 360 : menu, tiroir, onglets, barre du bas identiques mot pour mot. Mitarbeiter à 360 : barre identique.
- Chaque entrée ouverte à 1440 : aucun écran fermé ou vide.
- Six entrées arrivent sur un autre sous-écran : Administrator (Controlling, Qualitätsmanagement, Fuhrpark), Geschäftsführung, Teamleiter, QM (Koordination). Pas jugé : essai strict en cours.
- Non fait : clés éteintes (en cours) ; les 27 clés allumées à 20:40.
Outils : `navigation-gleich.mjs`, `menue-zahlen.mjs`.

### Mein digitaler Zwilling, bureau (23:05) : BON sur les choses et les gestes
e9632bbc734 contre 3e990376b56, trois clés allumées des deux côtés.

| Profil | Choses avant | après | Ordre | Endroits, ligne et feuille |
|---|---|---|---|---|
| Direction | 31 | 31 | gleich | mêmes |
| Einsatzleitung | 14 | 14 | gleich | mêmes |
| Verwaltung | 65 | 65 | gleich | mêmes |
| QM | 21 | 21 | gleich | mêmes |

- Une chose de chaque sorte est ouverte, pas les 131.
- Deux changements voulus : « Abwesenheit » ouvre Anträge (5eb013596a0) ; Verwaltung, Abweichung : « Das entscheidet: Qualitätsmanagement » sans bouton (b2c81cbe238).
- Direction, second relevé d'avant : 26 ; les autres faits arrivent du serveur plus tard.
- Restent : le jour coupé à 360 (Z0), « 5 von 21 » (Z1).
- Six entrées du menu : file vide, Administrator et Geschäftsführung ouvrent les mêmes endroits en production et avec deux clés. File remplie : en cours.

### Navigation, clés éteintes (23:10) : BON
47221c09c94 contre 3e990376b56, clés H96 : quinze profils du bureau, 1440 et 360, identiques ; chaque entrée arrive au même endroit. Les six entrées qui arrivent ailleurs ne le font donc qu'avec les deux clés, et seulement quand la file des cas est remplie. Compte en cause : en cours.

### Les six entrées du menu (23:25) : conclusion
File remplie, page ouverte 0,5 / 1 / 3 / 6 minutes, quatre profils, production 3e990376b56 contre 47221c09c94 avec deux clés.

| Entrée | Production | Deux clés | Verdict |
|---|---|---|---|
| Controlling | /finanzen, pastille 1 | pareil | pas un défaut |
| Qualitätsmanagement | /abweichungen, 1 | pareil | pas un défaut |
| Fuhrpark | /fzfuehrerschein, 3 | pareil | pas un défaut |
| Koordination | /koord, pas de pastille, même à 6 min | /todosall, pastille 3 | **changement réel** ; le 3 est juste ; à décider |

Koordination : compte `aufgabe_ueberfaellig`. Laquelle des deux clés : pas séparé.
Défaut : Direction, « 2 Aufgaben sind überfällig » et « Überfällige Aufgaben: 3 » sur la même page (l'un compte par jour, l'autre à l'heure).

### Faux zéros de Z3, sha réuni cd7d936cf5b, 1440
Plan seul coupé : BON (14 écrans, quatre profils). Tout coupé : BON chez Einsatzleitung, Verwaltung, Geschäftsführung ; lnb en cours.
Stammdaten seules coupées : **PAS BON** : Lage de la Geschäftsführung (ZU PRÜFEN 0, BEREIT 0, Bedarfsdeckung 0 %, huit Kennzahlen) ; Dokumente de la Verwaltung (« Heute gesperrt: 0 Personen », vrai 1).
cd7d936cf5b, suite : tout coupé, lnb : BON ; 360, plan coupé, Einsatzleitung et Geschäftsführung : BON.

### Livraison de Z0, tête 22a016a88b2 (23:45)
- **Jour à 360 : BON.** 58 lignes avec une date chez cinq profils, 58 dates entières. À relire : « Führerschein ungültig · bis 04.01. ».
- **Rechnung fehlt : BON.** Trois ordres d'ouverture, 80 s chacun : 73 ou pas de ligne ; jamais un petit nombre, jamais un chargement sans fin. L'Einsatzleitung qui ouvre la première n'a pas la ligne ; la phrase « für dein Profil nicht sichtbar » n'a pas été trouvée.
- **Document médical : en cours, neuf profils sur seize.** L'app ne publie plus le nom (0 fait sur 225). Filtre du serveur : SRV2, pas rejoué.

### Document médical, 22a016a88b2, les seize profils (22:58 UTC) : BON pour l'app
Trois clés, 360, 100 s par profil, lignes et feuilles ouvertes, données inventées (un document médical et un document ordinaire périmés).
- **Publication** : l'app publie 3 à 9 fois par profil ; le nom médical n'y est jamais ; 225 faits dans la base, 0 avec ce nom, 23 avec le document ordinaire.
- **Écran** : le nom n'est lu que par Administrator, Geschäftsführung, Verwaltung, et par le Mitarbeiter pour son propre document. Douze autres profils : jamais.
- **Document ordinaire** : arrive toujours (QM 46 textes).
- **Reste** : la liste des types de documents de l'entreprise arrive chez tous les profils du bureau, sans personne. Relevé séparé, en cours.
- **Non fait** : cloche, Verlauf, Tagesbericht ; le filtre du serveur (SRV2) ; les 27 clés allumées à 20:40.

### Entscheidungen et Abläufe ouverts, e9632bbc734 contre 3e990376b56 : BON
Direction 10 et 8 cas, Einsatzleitung 9, QM 9 : mêmes cas, même ordre, mêmes boutons, mêmes destinations. Seuls mots partis : l'heure du relevé et deux tournures (« überfällig seit 22:00 Uhr » → « bis heute » ; « nicht geklärt » → « Gestellt · beginnt heute »).

### Steuerung, 47221c09c94 contre production : BON
1440 : 182 → 124 mots, page 1366 → 1025. 360 : 99 → 70 mots, 1779 → 1015. Tous les boutons sont là (158 → 159). « Macht 3 von 150 allein, fragt dich bei 9 » est maintenant dans le Bereich ouvert.
Leitwerk : 1440 vu, une image chacun, pas jugé à 360 (mon outil a buté sur le menu ouvert).

### Menu, c4/h98-zeile-1223 @ ebee4f56005 (23:07 UTC) : BON
Deux clés, page ouverte 0,5 / 3 / 6 minutes, Teamleiter, Administrator, Geschäftsführung, QM : « Koordination » ouvre toujours /koord, la pastille 3 reste ; Controlling, QM, Fuhrpark ouvrent la même page que la production. Menu entier sur quinze profils : en cours.

### Types de documents dans state:verwaltung (23:07 UTC) : qui reçoit quoi
Relevé sur ebee4f56005, seize profils, 19 types dont 2 médicaux, 33 documents dont 2 médicaux.

| Profils | Types | Noms des types médicaux | Documents médicaux de personnes |
|---|---|---|---|
| Administrator, Geschäftsführung, Verwaltung | 19 | lus | 2 sur 2 (ils ont le droit) |
| Mitarbeiter | 19 | lus | 1, le sien |
| Les douze autres | 19 | lus | **0** (le serveur les retire) |

- On y lit par type : numéro, nom (« Psychologische Untersuchung », « Bahnarzt-Untersuchung »), Pflicht oui/non, jours d'alerte, Kategorie, fonctions qui l'exigent. Aucune personne, aucune date, aucune note.
- La même liste reste sur l'appareil (`spiegel:state:verwaltung`), avec le même filtre.
- À l'écran, ces noms sont déjà remplacés par « Pflichtuntersuchung » pour qui n'a pas le droit (`medizinSicht.js`) : le vrai nom n'est que dans la réponse du serveur.

### Filtre médical du serveur, 94bf3f9e5c9 (20261223672000), 23:12 UTC
Joué dans la base du banc, avec l'app de production 3e990376b56 (clés H96), qui publie encore le nom : 17 puis 22 faits le portent. Données inventées.
- **Réponses du serveur : aucun défaut vu.** Teamleiter, Einsatzleitung, QM, Mitarbeiter : le nom n'est plus dans aucune réponse de faits. En plus, toutes les lectures sans paramètre ouvertes aux comptes (354, dont 262 à 269 répondent) : 0 avec le nom chez QM, Einsatzleitung, Teamleiter, LN-Beauftragte ; le Mitarbeiter ne lit que son propre document. Tables lues en direct : 0.
- Le document ordinaire reste nommé.
- **DÉFAUT M1, dans l'app de production, pas dans le filtre** : `/lage`, carte « Fristen, die eine Kette brauchen » : Teamleiter et Einsatzleitung lisent « Bahnarzt-Untersuchung · Frist 23.12.2026 · 13 Schichten betroffen », une ligne par personne, sans le nom de la personne sur la ligne. Le nom vient de la liste des types (`mitNachweisErinnerungen`, `lib/ketten/erneuerung.js`). Prochaine version : à l'essai.
- Non fait : préavis des documents dans la cloche (les gardiens n'en ont créé aucun au banc : les documents n'étaient que dans state:verwaltung) ; lu dans le code seulement : le texte pour l'Einsatzleitung dit « Ein Nachweis », le nom va à `dispo:verwaltung` et à la personne elle-même.

### Carte « Fristen, die eine Kette brauchen » (23:30 UTC) : deux défauts, aussi dans ebee4f56005 avec les clés de production
`/lage`, 360, clés H96, filtre 672000 posé. Avec les trois clés du Zwilling (22a016a88b2) la nouvelle Lage n'a pas montré le nom.
- **M1** : Teamleiter et Einsatzleitung lisent le nom de l'examen (« Bahnarzt-Untersuchung · Frist · 13 Schichten betroffen »), douze lignes. Ouverte, la carte dit la Baustelle et propose « Kette vorbereiten ». La personne n'est pas nommée à l'écran.
- **M2, plus grave** : ces lignes sont FAUSSES. J'ai donné à tout le monde un document médical valable jusqu'au 01.12.2027 : la Verwaltung voit 0 ligne, Teamleiter et Einsatzleitung en voient toujours 12, « Frist 23.12.2026 ». Le serveur leur retire les documents médicaux, l'app les compte alors comme manquants (`personenDeckungsLage` → `mitNachweisErinnerungen`). Le bouton prépare une chaîne pour un document qui ne manque pas.
- Il faut : sans le droit, un type médical n'est pas jugé (« nicht gelesen »), donc aucune ligne.

### Cloche, Verlauf, Tagesbericht, toutes les pages (23:30 UTC), app de production + filtre
- **Cloche : BON.** Gardiens du serveur lancés avec 24 documents à J-1, J, J+7, J+30 : le nom va à la Verwaltung et à la personne elle-même. L'Einsatzleitung lit « Ein Nachweis », « Ein Voraussetzungs-Dokument ». Cloche ouverte chez six profils : jamais le nom chez un profil sans droit.
- **Mein Tagesbericht et toutes les pages du menu à 1440** (QM 21, Teamleiter 19, Einsatzleitung 16, LN-Beauftragte 12) : le nom n'est nulle part, sauf la carte M1.
- **Verlauf du Leitwerk** : QM et Teamleiter, rien. Einsatzleitung et LN-Beauftragte n'ont pas ce bouton, ou mon outil ne l'a pas trouvé.
- Mitarbeiter : lit son propre document, c'est voulu.

### Menu entier et Leitwerk, ebee4f56005, deux clés : BON
- Quinze profils, 1440 et 360 : mots, ordre et destinations comme en production. Seuls écarts : Controlling, QM, Fuhrpark (Administrator), déjà expliqués : l'entrée suit sa pastille, la production fait pareil.
- Leitwerk, Direction et Einsatzleitung, 1440 et 360 : s'ouvre, sans différence vue à 360 avec la production.

### M2, suite (23:45 UTC) : les fausses alertes entrent dans la base commune
Tout le monde a un document médical valable jusqu'au 01.12.2027. Clés de production, filtre posé, 100 s d'attente.

| Ouvre l'app | 3e990376b56 (production) | ebee4f56005 |
|---|---|---|
| Verwaltung | 0 faux fait | 0 |
| puis Teamleiter | **12 faux faits**, avec le nom | **12 faux faits**, sans le nom (« medizinisch ») |

Destinataires : Administrator, Geschäftsführung, Verwaltung, QM, Teamleiter, Einsatzleitung. Titre : « Nachweis fehlt vor einer geplanten Schicht ». Le masque du nom ne les retire donc pas. Cloches : aucune créée au banc.

### Z3, e92796dc0ca, Stammdaten seules coupées, 1440 : les deux points sont BONS
Quatre profils, 14 écrans : 0 faux zéro. Direction `/lage` et Verwaltung `/dokumente` disent que les données ne sont pas lues.
**Nouveau, M3** : `/dokumente`, « Abgelaufen oder bald ablaufend » : « pa-ma-03 · nicht mehr vorhanden » pour trois personnes qui existent ; seules les Stammdaten manquent. Attendu : « Name nicht gelesen ». Même drapeau `maFehlt` dans la cloche du bureau (`verwaltung/repository.js`), lu dans le code, pas essayé.

### Le même genre d'erreur ailleurs, c4/h98-konto-1223 @ bf239b6ab6f (00:55 UTC+1)
Méthode : la file commune est remplie par Geschäftsführung et Verwaltung (160 faits), puis chacun des quinze profils du bureau ouvre l'app seul sur cette même file, 100 s ; je compare. Clés de production, données inventées.

| Profils | Faits nouveaux | Vrais faits fermés | Faits changés |
|---|---|---|---|
| Teamleiter, Einsatzleitung, QM | 0 | 0 | **1 : M4** |
| les douze autres (Lohn, Kraftstoff, Fuhrpark, LN, Projekte, Statistik …) | 0 | 0 | 0 |

**M4** : « Mitarbeiter nicht planbar » passe de 1 (vrai, vu par la Verwaltung) à **24, tout le monde**, en rouge. Chez le Teamleiter, à 4 s le serveur répond « planbar » 140 fois sur 140 ; à 62 s l'app publie 24. Le calcul fait avant la réponse n'est pas refait (`legacy/App.jsx:4493`, sans `medizinStand()`). Chez Z0.
Factures et LN : aucun faux manque publié. Un profil ne peut pas fermer le cas d'un autre : le serveur ne retire que son propre témoignage.
Limite : le monde du banc n'a pas de cas ouvert pour chaque règle du Lohn et des Kosten ; pour elles, je sais seulement qu'aucun faux cas n'apparaît.
Le cas M2 n'apparaît pas dans ce tableau : dans ce monde, les documents médicaux manquent déjà vraiment.

### Masque du nom des types, 20261223674000 @ fc9ca822dda : PAS BON seul (**M5**)
Le nom est bien masqué (« Pflichtuntersuchung » chez Teamleiter et Einsatzleitung). Mais l'app reconnaît « bahnarzt » et « psycholog » **par le nom** pour ne pas les exiger de Helfer, Bahnerder, SAS (`pflichtAusnahme.js`, ordre du propriétaire du 10.11.2026). Même monde, sans puis avec la migration : 24 → 30 faits médicaux, 12 → 15 personnes, chez les deux profils. Trois personnes exemptées reçoivent une alerte à tort.
Ordre sûr : d'abord la correction de Z0 (sans le droit, un type médical n'est pas jugé), ensuite cette migration, puis je rejoue les deux ensemble.
Non fait : l'enregistrement d'une Schulung par un profil sans le droit.

### M3, Z3, c4/h98-lohn-entscheidungen-1223 @ a445c2afeb8 (01:00) : BON à l'écran
Stammdaten seules coupées, 1440, Verwaltung et Direction, `/dokumente` : « Name nicht gelesen » 12 fois sur chaque écran, plus aucun « nicht mehr vorhanden » ni « pa-ma-… ». Aucun faux zéro sur `/lage`, `/stamm`, `/schulungen`. La cloche du bureau : corrigée d'après Z3, pas rejouée par moi.

### Mitarbeiter, tête réunie 0894e3259ee, deux clés, contre 3e990376b56 (01:05) : BON
360, six onglets : tous les boutons sont là, aucune erreur, rien ne déborde. Plan, Stunden, Team, Tank, Material : mêmes mots. Heute dit en plus « Dein Team hat dich um … vor Ort gemeldet » et la Schicht de demain.

### M1, M2, M4, M5 rejoués, Z0, c4/m2-medizin-1223 @ 459495a0c19 (24.12., 00:35) : BON
Clés de production, données inventées, filtre 672000 posé pour M1/M2.

| Essai | Avant | 459495a0c19 |
|---|---|---|
| M1/M2, tout le monde a un document valable : lignes médicales dans la Lage, Teamleiter et Einsatzleitung | 12 | **0** |
| M2, faux faits dans la base commune, après Verwaltung, Teamleiter, Einsatzleitung et QM | 12 | **0** |
| M4, « Mitarbeiter nicht planbar », après Teamleiter, Einsatzleitung | 24 | **1**, le vrai |
| M5, avec en plus la migration 20261223674000 de P1 : alertes médicales en trop | 6 | **0** ; nom lu « Pflichtuntersuchung » |

- Les vrais manques restent annoncés : 24 faits médicaux vrais, publiés par la Verwaltung, et les 32 faits sur les documents ordinaires.
- **Ordre de pose : Z0 d'abord dans l'app, puis 20261223674000.** Un onglet resté ouvert sur l'ancienne version compterait encore de travers.
- **Anciens faux faits** : d'après Z0, ils ne partent que si le compte qui les a publiés rouvre l'app. Pas rejoué ; le nettoyage de P1 reste utile.
- Non fait : l'enregistrement d'une Schulung ou d'un congé, à l'écran, par un profil sans le droit.

### Suite de 459495a0c19 et 20261223674000 (24.12., 01:40) : BON
- **Une Einsatzleitung ne ferme pas un vrai cas** : file remplie par Geschäftsführung et Verwaltung (161 faits, vrais manques médicaux compris) ; Teamleiter, Einsatzleitung, QM, LN-Beauftragte et Lohn l'ouvrent chacun seul : 0 fermé, 0 nouveau, 0 changé.
- **Enregistrer sans le droit, masque posé** : Lohn, page Urlaub, « bearbeiten », « Speichern » : seul `urlaubKonto` change ; les vrais noms des types et les 31 documents restent. « Pflichtuntersuchung » n'entre jamais dans la base.
- QM ouvre Dokumente, Schulungen, Urlaub sans aucun bouton pour écrire ; rien ne s'écrit. Teamleiter et Einsatzleitung n'ont pas d'écran pour créer une Schulung ; « Genehmigen » sur un Antrag n'a rien écrit dans state:verwaltung.

### Nettoyage des faux faits, P1, 20261223675000 @ eeb0e067661 (24.12., 01:55) : PAS BON (sans effet)
Faits publiés par l'app d'avant (bf239b6ab6f), Teamleiter seul : 15 sur le type médical d'essai, dont 9 faux. Après la migration : 0 fermé. Elle vise `pflicht_vor_einsatz` ; les faux portent `nachweis_laeuft_ab`. Aucun vrai cas fermé (manquant, expiré, non contrôlé, refusé, corbeille). Chez P1.

## 24.12.2026 · 675000 corrigée (P1, cf0ba69c13e) : BON
- Vrais faux faits, publiés par l'app d'avant Z0 (Teamleiter), six cas, données inventées. **Avant** : 8 faux (pièce valable), 4 vrais ouverts (fehlt, abgelaufen, ungeprüft, Papierkorb).
- **Après** : les 8 faux fermés, **aucun vrai fermé** (les 4 restent ouverts). Tous les faits ouverts : 123 → 115, soit exactement les 8.
- « abgelehnt », second essai : 2 cas, restés ouverts ; 7 faux fermés (123 → 116).
- Même essai quand la Verwaltung a ouvert l'app d'abord : 8 fermés, son fait « abgelaufen » reste ouvert (169 → 161).
- Non fait chez moi : le chemin de retour, et deux poses de suite (P1 les a dans son banc).
- 674000 : annulée par COORD4, essai arrêté, **aucun verdict** sur 8d12b2aede8.
- « ohne Satz » du Teamleiter sur Lohn (automatisch) : fausse piste. Dix lignes aussi chez la Geschäftsführung et au Lohn.

## 24.12.2026 · faux « fehlt / 0 » page par page, production a969fa5e268 (douze profils, données inventées)
**Défaut 1 : Projektmanager, Rentabilität (/rentab).** Carburant compté 0,00 € au lieu de « nicht gelesen ».
- Mêmes chantiers, même moment : Musterstadt 0,00 € chez lui, 10,48 € chez la Geschäftsführung ; Übungstal Tunnel « Kosten 0 € » contre 16 € ; 13 alarmes contre 15.
- Cause : le serveur ne lui donne pas `state:fuelwk` ; la page compte le vide comme zéro. Kosten, Gewinn, Marge, Prognose suivent.
- Sa visite n'enregistre rien de faux (seules ses notifications changent). Statistiker reçoit la clé : pas touché.
- Correction attendue, sans changer un droit : « nicht gelesen » au carburant, et la réserve sous Kosten et Gewinn.

**Défaut 2 : « LN fehlt » écrit dans la file commune pour des LN déjà reçus.**
- Quand quelqu'un ouvre Leistungsnachweise › Postfach, neuf cas « LN fehlt · Baustelle · n Schichten » (texte « Bestätigte Schichten ohne LN ») entrent dans la file : la LN-Beauftragte passe de 4 à 24 « LN fehlt » sur sa Lage.
- KW 52, sur l'écran Deckung de la même page : 4 vraiment sans LN, 3 « Prüfung erwartet, gedeckt durch 1 ». Modellingen Hbf : 2 sur 2 sont reçus, et pourtant « LN fehlt ». Les 4 vrais sont comptés deux fois (déjà dans la file).
- KW 51 (13 Schichten) : l'écran Deckung de cette semaine n'a pas été ouvert ; deux LN de Modellingen vus « Rücklauf liegt zur Prüfung vor ».
- Cause : `postfachRadarKonstate` (src/modules/zwillingZustand/assistenten.js) garde tout ce qui n'est pas « gedeckt » ou « ausnahme » ; il faut seulement `ln_fehlt`. Déjà dans l'ancienne production.

**Rien de faux trouvé** pour Lohn, QM, Verwaltung, Einsatzleitung, Material, Unterkunft, Kraftstoff, Fuhrpark, Fahrgemeinschaft, Statistiker, Teamleiter. Limite : l'outil compare les phrases « fehlt / 0 / keine » à celles de la Geschäftsführung ; un chiffre faux sans ces mots lui échappe.
Lecture des LN lente (25 s) ou tombée : pas de « LN fehlt » en plus ; mais l'appareil avait déjà lu une fois, le tout premier démarrage n'est pas essayé.

**Défaut 3 : Wochenplan (/plan), 58 Konflikte au lieu de 8** (KW 52, mêmes données).
- Projektmanager, LN-Beauftragte, Material, Unterkunft, Kraftstoff, Fuhrpark, Statistiker : 58, et « 23 × Pflichtnachweis » en rouge. Geschäftsführung, Einsatzleitung, Teamleiter, QM, Lohn : 8, aucun Pflichtnachweis.
- Chaque ligne en trop dit « Pflichtnachweis (Prüfung nicht möglich) » : ces profils n'ont pas le droit de poser la question à `planbar_medizinisch`, l'app ne la pose pas, et le Plan compte « pas de réponse » comme un conflit. Même famille que M4.
- N'apparaît que si les types Bahnarzt et Psycho existent dans le catalogue (dans mon monde, la Geschäftsführung les sème en ouvrant l'app).

**Défaut 4 : Lage › Kennzahlen, bouton « Fuhrpark öffnen » muet** (360 et 1440, Geschäftsführung). `RueckkehrBlock.jsx`, ligne TOR : « /fuhrpark » n'existe pas, la page est « /fzliste ».

**Défaut 5 : QM, Dokumente, « Plansperre — je Funktion »** : Helfer 4, BAE 4, SAS 5 types exigés ; Geschäftsführung et Verwaltung : 2, 2, 3. Bahnarzt et Psycho y sont comptés malgré l'ordre du 10.11. : l'app masque le nom (`typenMaskiert`) et l'exemption se lit au nom. Le nombre de personnes gesperrt est le même.

**Défaut 6 : base neuve.** `20261223658000` (production 3baab8ad268) cherche deux fonctions créées par 661000 et 661100 : une base vide, et nos bancs, s'arrêtent là.

**Phrase à revoir : Abweichungen.** Verwaltung, Material, LN, Kraftstoff, Statistiker, Projektmanager lisent « Alle 0 » et « Das Register wurde gelesen: … steht nichts offen », alors qu'il en existe une. C'est voulu qu'ils ne voient que les leurs ; la phrase devrait dire « von dir gemeldet ».

**Chiffres comparés au même libellé, premier passage** (pages du menu, douze profils ; Fahrgemeinschaft et Lohn pas finis) : rien d'autre de faux. « 0 bereit, 22 zu bestätigen » contre « 7 bereit, 15 » dans Mein digitaler Zwilling : prudent, cause pas cherchée.
**En cours** : Statistik, Zahlen-Cockpit, Kosten, Kraftstoff, Fuhrpark, sur l'app 3baab8ad268.
**Pas encore rejugé** : corrections du Wochenplan, du Postfach des LN et de la Rentabilität (branches pas encore poussées).

**Gestes de la Lage, Geschäftsführung à 360** : Prognose, Liste, Karte, Ursache prüfen, Optionen vergleichen et les deux cartes d'heures répondent ; « Spätere Woche » est grisé. « Fuhrpark öffnen » est muet.

## 24.12.2026 · « LN fehlt » corrigé (A1, c4/h98-ln-fehlt-1224 @ c289cf04a39) : BON
- Neuf faux cas écrits par l'app d'avant (a969fa5e268), puis la nouvelle app sur la même base : plus montrés chez la LN-Beauftragte ni chez la Geschäftsführung.
- Après le Postfach (KW 52 puis KW 51) : 10 cas, 4 + 6, exactement les lignes « Leistungsnachweis fehlt » de l'écran Deckung. Modellingen et Übungstal (LN reçus) ont disparu. **Correction de ma première fiche** : en KW 51, 6 LN sur 13 manquaient vraiment.
- Reste : juste après le Postfach, 14 au lieu de 10 pendant environ 40 s, puis juste.
- Non essayé : l'automate de demande des LN.

## 24.12.2026 · les 11 « Nachweis fehlt » restés ouverts en production après 675000
Requête en lecture seule pour COORD2 : `prets/ABNAHME-3-nachweis-fehlt-pruefen.sql`. Une ligne par cas, sans nom ni identifiant : `urteil` (WAHR, FALSCH, ANDERS, VERDACHT, ÜBERHOLT, PRÜFEN) et `warum_noch_offen` (encore signalé, ou le compte qui l'a signalé n'a pas rouvert l'app).
Essayée sur données inventées, 54 cas dont six préparés exprès (pièce valable, expirée, corbeille, type en double, jour passé, plus de compte actif) : chacun bien rangé. Le verdict sur les 11 vrais cas attend que COORD2 la joue.

## 24.12.2026 · chiffres comparés, second passage fini (app 3baab8ad268, base de a969fa5e268)
Statistik, Bilanz, Zahlen-Cockpit, Kosten, Kraftstoff, Fuhrpark, Datencenter, Aufgaben et le reste des menus, treize profils : **aucun nouveau chiffre faux**.
- Datencenter « Alle (0) » pour Verwaltung, Lohn, Kraftstoff, Fuhrpark, Einsatzleitung : juste, l'écran dit « In deinem Bereich liegt nichts. Ganzes Haus zeigen (536) ».
- Bilanz : dit elle-même « nur für die Profile der Bilanz ». Montants des Fahrten masqués « ••• » pour l'Einsatzleitung.
- Limite : seuls les nombres au même libellé sont comparés ; un bloc absent chez un profil n'est pas signalé. Pages Lohn exclues.

## 24.12.2026 · migration 20261223500000 (A1, 36fe7043d77), vieux faux « LN fehlt » : BON
Neuf lignes vraiment écrites par l'app d'avant, données inventées.
- 3 fermées (Modellingen deux fois, Übungstal : tous les LN sont là). 6 restent ouvertes : au moins un LN y manque vraiment.
- Reste ouverte si un seul LN est refusé, supprimé, seulement demandé, ou envoyé sans fichier. Se ferme si la Schicht sans LN est annulée. Kasten sorti du plan : reste ouverte. Lignes de la nouvelle app : pas touchées.
- Rejouée : 0 de plus. Retour : les lignes fermées rouvrent toutes, avec leurs Melder.
- Nombre attendu avant la pose : `prets/ABNAHME-3-ln-fehlt-erwartet.sql` (lecture seule, sans nom). Même nombre que la migration dans les neuf essais.

## 24.12.2026 · Rentabilität (CSS-TELEFON, c4/h98-rentab-gelesen-1224 @ c050a888ab5) : BON
- Projektmanager, 360 et 1440 : « nicht gelesen » à la place de 0,00 €, « nicht alles gelesen » sous un montant partiel, « ohne Kraftstoff » sous Kosten, Gewinn, Marge et Prognose. 15 alarmes comme la Geschäftsführung (13 avant). Rien ne déborde à 360.
- Geschäftsführung : pas une ligne de différence avec la production a969fa5e268.
- Non essayé : PDF, Excel et CSV.

## 24.12.2026 · c4/h98-suite-1224 @ 7c9e7a34607, essayée avec les clés nach_planspiel, zwilling_eins et ressourcen:info
- **Mein Überblick : BON pour le cadre.** Avant, à 360, une ligne coupée en bas chez la Geschäftsführung ; maintenant aucune (Geschäftsführung 360 et 1440, LN-Beauftragte 360, Einsatzleitung 1440). Rien ne déborde. **Vitesse « 5 s au lieu de 14 » : non jugée**, mon serveur d'essai répond trop vite pour le voir.
- **Fahrtage : BON.** Fahrzeugliste, TÜV & Wartung, Führerschein : « 19 von 55 », « 16 wegen des Fahrzeugs, 3 wegen des Fahrers », partout, à 360 et 1440. Chaque page dit ensuite combien de causes elle montre.
- **Lage, gestes de l'Einsatzleitung à 360** : Bestätigungen nachfassen, Bei dir, Diese Woche, Schichten ohne Zusage, Schicht nicht bestätigt et TÜV arrivent. Non retrouvés par mon outil, donc non jugés : Heute, Zwilling, Kompass, Alle Aufgaben, « Woher kommt diese Zahl? ».

## 24.12.2026 · migration 20261223677000 « Der Tag ist vorbei » (P1) : BON
- Sur les cas publiés par l'app, clé allumée, quatre nuits jouées : ne ferme que les cas dont le dernier jour est passé, aucun d'aujourd'hui ou de plus tard. Une période de Fahrzeugbedarf attend son dernier jour. Clé éteinte : rien. Sa requête de comptage donne le même nombre à chaque fois.
- Un cas encore vrai revient quand un poste du bureau rouvre l'app : 2 sur 2, sans la phrase « Der Tag ist vorbei ».
- **À savoir** : pflicht_vor_einsatz se ferme après le premier jour, même si la personne travaille aussi le lendemain sans le papier. Le cas manque donc dans la file de la nuit jusqu'à la première ouverture de l'app.
- Non essayé : material_nicht_bereit et planaenderung (aucun cas dans mon monde), et si la cloche sonne une seconde fois au retour.

## 24.12.2026 · Wochenplan de Z0 (baafecc3901), essayé dans c4/h98-naechste-1224 @ ee74bfef6aa : BON
- **Konflikte, KW 52** : Projektmanager, LNB, Material, Unterkunft, Kraftstoff, Fuhrpark, Statistiker : 51 avant, **8 maintenant**, comme la Geschäftsführung et la Verwaltung. Une phrase le dit : « Pflichtnachweise: für dein Profil nicht lesbar ».
- **Un papier vraiment abgelaufen compte encore.** Deux SiPo-Scheine abgelaufen de plus : 8 → 17 chez Geschäftsführung, Material, LNB et Einsatzleitung. Un papier médical abgelaufen de plus : 22 chez la Geschäftsführung, 22 chez l'Einsatzleitung (écrit seulement « Pflichtnachweis »), toujours 17 et la phrase chez Material et LNB.
- **La porte refuse toujours sans réponse.** Einsatzleitung, serveur sans réponse, « Tag duplizieren » Freitag → Samstag : les trois personnes refusées, « Pflichtnachweis (Prüfung nicht möglich) », aucune écrite. Le plan dit « Pflichtnachweise: nicht gelesen » et garde 8 Konflikte. Avec réponse : deux personnes passent, celle qui est krank est refusée.
- **Aucun mot Bahnarzt / Psycho** à l'écran du Wochenplan ni dans les réponses du serveur, pour les huit profils sans ce droit, avant comme après.
- **Aucun droit changé** par les deux commits de Z0 : ils ne touchent aucune migration (lu dans le diff).
- **Plansperre je Funktion** : le QM voit les mêmes nombres que la Geschäftsführung (200 HELFER 2, 250 BAE 2, 300 SAS 3 …), avec « Pflichtuntersuchung » à la place du nom.
- Non essayé : les autres écrans touchés (Radar der Verwaltung, « gesperrt für », Frage an Josan, tuile Koordination), et le téléphone.

## 24.12.2026 · migration 20261223679000 (P1, 0eac29a1071) : BON
- Première version de 677000 posée, une nuit jouée : 10 cas fermés, dont 8 « Pflicht vor Einsatz ». La migration en rouvre **4 : exactement ceux dont la personne est encore au plan**, identiques à avant la nuit. Les 4 personnes sans plan restent fermées, les 2 fahrzeug_bedarf aussi.
- Un cas fermé à la main et un fermé par l'app, tous deux avec une personne au plan : restent fermés. Aucune cloche de plus. Sa requête avait annoncé 4, puis 0. Rejouée : rien ne bouge. Nuit suivante : rien. La Verwaltung ouvre l'app : les 4 restent ouverts.
- Six des huit cas sont des copies inventées d'un vrai cas de l'app. Retour (inverse) : non essayé par moi ; il ne fait rien, c'est voulu et écrit dedans.
- Ma remarque sur 677000 (cas fermé après le premier jour) est donc réglée.

## 24.12.2026 · correction de ma ligne sur le Wochenplan
J'avais écrit « aucun mot Bahnarzt / Psycho dans les réponses du serveur ». **C'est faux.** Mon outil n'écoutait qu'après l'ouverture de l'app. Écouté dès le début (Einsatzleitung, Teamleiter, QM) : le serveur envoie la **liste des types** de documents avec leurs vrais noms, à ces profils aussi. Aucune personne n'est à côté. C'était déjà ainsi, Z0 n'y a rien changé. L'écran, lui, ne montre aucun de ces mots. Le verdict BON reste.

## 24.12.2026 · Fristen (c4/h98-fristen-1224 @ e652e6ff471) : écran BON, un défaut plus ancien dans les données
- Une ligne par personne, véhicule ou matériel ; « 17 Zeilen · 71 Fristen » dans mon monde. Lignes de 52 à 53 px à 360, 47 à 48 à 1440. Rien ne déborde.
- Pièce médicale chez l'Einsatzleitung : le serveur ne l'envoie pas, elle n'est donc pas dans sa liste (35 Fristen au lieu de 71). Une pièce au nom médical rangée dans une autre catégorie s'écrit « Pflichtnachweis » (15 lignes sur 15). Recherche « Bahnarzt » : « Nichts gefunden ».
- **DÉFAUT (déjà en production)** : la Geschäftsführung prépare la chaîne « Erneuerung » d'une pièce médicale, et `state:ketten` garde le vrai nom de la pièce avec le nom de la personne. Le serveur envoie les deux à l'Einsatzleitung. Source : `src/lib/ketten/erneuerung.js`, `kontextBasis.name` ; `objektId` porte aussi l'identifiant du type. À compter en production, lecture seule : `ABNAHME-3-ketten-medizin-zaehlen.sql` (essayée : 3 cas posés, 3 / 1 / 2 trouvés).
- Reste, hors de cette liste : ailleurs sur la Lage, l'Einsatzleitung lit le nom d'une pièce au nom médical (« G25-Untersuchung ») si elle est rangée dans « Prüfung ». La règle du serveur suit la catégorie. À voir seulement si un tel type existe en production.

## 24.12.2026 · Rentabilität @ 2d0b4152b45 (dans c4/h98-naechste-1224 @ d50031850de) : BON
- Projektmanager, 360 et 1440 : « nicht gelesen » et « nicht alles gelesen », jamais 0. Geschäftsführung : page identique à avant.
- Lecture du carburant tombée chez la Geschäftsführung, puis revenue : les vrais montants reviennent seuls en 60 s, les mentions partent. Aucun bouton « Erneut laden » sur la page.
- Non essayé : PDF, Excel, CSV.

## 24.12.2026 · les autres écrans de Z0 (naechste @ d50031850de)
- **Radar « Wer ist nicht planbar » : BON.** QM et Geschäftsführung : les 3 mêmes personnes ; le QM lit « Pflichtnachweis (abgelaufen) », aucun mot médical.
- **« gesperrt für » : BON.** Mêmes 3 personnes, mêmes fonctions, sans le nom médical chez le QM.
- **Frage an Josan : le changement de Z0 n'est pas atteint** avec les clés de production ; avant et après, une autre réponse sort. Deux défauts plus anciens :
  1. « Warum ist (Person) nicht planbar? » est compris comme un ordre : Josan prépare « Im Plan schreiben », en Entwurf (rien n'est écrit sans Ja). Vu chez QM, Geschäftsführung, Teamleiter, Projektmanager.
  2. « Wer ist nicht planbar? » (QM, Geschäftsführung) : pour la personne bloquée par la pièce médicale, Josan donne « Erste Hilfe abgelaufen » et dit « deshalb nicht planbar ». La cause est fausse : ce papier ne la bloque pas.
- **Tuile Koordination : non jugée.** Le nombre changé ne sert que dans le formulaire de Bericht de la Verwaltung, que mon outil n'a pas su ouvrir. Ce profil a le droit de lire les pièces.
- Cas « sans réponse du serveur » sur ces écrans : non jugé ; les profils essayés ont eu leur réponse ou n'ont pas la page.

## 24.12.2026 · migration 20261223684000 (A4, fd042ff52de) : BON ; mais l'app qui doit la précéder ferme encore 4 vrais cas
- L'ancienne app ouvre la KW 50 : 9 vrais cas fermés. La migration en rouvre 5, avec titre, données et Frist d'avant (elle en rouvre 6 en tout). Les 4 autres sont des « LN fehlt » dont la Frist est passée : elle les laisse fermés, comme écrit ; la nouvelle app les rouvre à la première Lage.
- Restent fermés : à la main, par la nuit, fermé depuis 8 jours, Frist passée, autre source. Si une app a mesuré depuis : rien ne bouge. Aucune cloche. Rejouée : rien.
- Un cas vraiment réglé se rouvre aussi, puis la première app le referme : vu.
- Petit écart : la requête de comptage ne regarde pas la Frist. Elle peut annoncer un cas de plus (6 annoncés, 5 rouverts).
- **DÉFAUT, app c4/h98-naechste-1224 @ 99464d27f90 (contient la correction d'A4)** : la Geschäftsführung feuillette le plan jusqu'à la KW 50 : les **4 « LN fehlt » de cette semaine se ferment encore pour tous**, et un « LN fehlt » de la KW 50 s'ouvre. Vu quatre fois, par l'adresse et par la flèche « Vorherige Woche ». Ils reviennent quand la Lage est rouverte. Les autres règles restent bien ouvertes. Chez l'Einsatzleitung : rien ne se ferme. Banc : `scripts/planspiel-direkt-wege-1223/andere-woche-schliesst.mjs`.

## 24.12.2026 · chaînes et pièces médicales (Z0, c4/h98-kette-medizin-1224 @ 5bb8d0208fc, migration 20261224000400) : BON
- Même une ancienne app n'écrit plus le nom : le serveur garde « Pflichtnachweis », sans Frist. L'identifiant dit encore le type jusqu'au rangement.
- Rangement : compte 1, range 1, puis 0. La nouvelle app retrouve la chaîne ouverte.
- Nouvelle app, pièce au nom anodin mais de catégorie médicale : « Pflichtnachweis », identifiant neutre. L'Einsatzleitung ne reçoit plus aucun nom à côté d'une personne ; seule la liste des types reste.
- **Ordre à tenir** : l'ancienne app ne retrouve pas une chaîne rangée et propose d'en préparer une seconde. Ranger seulement après la nouvelle version de l'app.
- Reste : l'ancien identifiant (personne + type) demeure dans les journaux `event_log` et `vernetzung_ereignis`, et le compte de la fonction ne les nomme pas. L'Einsatzleitung ne les a pas reçus dans mon essai.
- Lu dans le code, non essayé : une ancienne app avec une pièce médicale au nom anodin écrirait encore ce nom, car le serveur ne juge que le mot.

## 24.12.2026 · Bericht de la Verwaltung et tuile Koordination (chemin donné par K7) : nombre BON, mots à corriger
- « nichtPlanbar 3 » = Radar 3, à 360 et 1440. Sans le droit de lire les pièces (retiré dans mon banc) : le nombre n'est plus écrit, au lieu d'un faux.
- **Défaut de texte** : la ligne montre « kosten », « nichtPlanbar », « dokLaeuftAb », des noms de code.
- « dokLaeuftAb 5 » : non comparé.

## 24.12.2026 · Rentabilität, fichiers PDF, Excel, CSV : BON, avec un petit manque
- Lecture du carburant tombée : « nicht gelesen » dans les cases et « (ohne Kraftstoff) » dans les titres Kosten, Gewinn, Marge des trois fichiers. Après le retour : fichiers comme avant la panne. Projektmanager : mêmes mentions.
- **Petit manque** : quand le carburant n'est lu qu'en partie, l'écran dit « nicht alles gelesen », les trois fichiers montrent le montant partiel seul (0,48 au lieu de 10,96 ; Summe 1,42 au lieu de 63,82), sans mention dans la case. Montants inventés.

## 24.12.2026 · nettoyage des chaînes, 20261224000400 @ faf5ea930de (version avec copie et retour) : BON pour le retour, un défaut sur ce qu'il touche
Vingt chaînes d'essai avec un papier et trois d'une autre sorte, posées à la main, données inventées.
- **Il ne touche pas que des noms médicaux.** 4 papiers non médicaux deviennent aussi « Pflichtnachweis » sans Frist : Lichtbild, Bankverbindung, Schweißer-Zulassung, Hochspannung Zulassung. Cause : un mot inconnu compte comme médical.
- **Il laisse un nom médical** : « Nachweis Stufe 2 », de catégorie médicale mais au nom anodin. La garde à l'écriture laisse passer le même. Je l'avais écrit « lu, non essayé » : maintenant essayé.
- Cause commune : le serveur juge le mot. La catégorie du type est dans `state:verwaltung`. À corriger chez Z0 : regarder d'abord la catégorie, le mot seulement si le type est inconnu.
- Bien : SiPo-Schein, Aufenthaltstitel, Erste Hilfe, Führungszeugnis, Prüfungsschein, TÜV, Führerschein et Krank : inchangés. « dt-g2 » n'est pas confondu avec « dt-g25 ». Texte libre des Aufgaben inchangé, leurs liens suivent. Compter n'écrit rien. Un second passage : 0.
- **Retour essayé** : chaînes, Aufgaben et cloches exactement comme avant, une chaîne ajoutée entre-temps reste. Marche aussi après l'inverse. Copie fermée aux comptes de l'app. Effacée après 30 jours : 31 jours part, 29 reste.
- Dans l'app, avec cette version : une ancienne app écrit toujours sans le nom, la nouvelle retrouve la chaîne rangée.
- Banc : `scripts/planspiel-direkt-wege-1223/ketten-aufraeumen-nur-medizin.mjs`.

## 24.12.2026 · mots des Berichte et fichiers de la Rentabilität : corrigé par moi, `c4/h98-worte-bericht-1224` @ 90a52b59994
Part de c4/h98-naechste-1224 @ 802bae9121a. Pas de migration, pas de clé, aucun droit touché. Autre regard utile : c'est moi qui ai écrit et essayé.
- **Bericht** : « Kosten: … · Personen nicht planbar: 3 · Dokumente laufen ab oder sind abgelaufen: 5 ». Vu à 360 et 1440, profil Verwaltung. Mêmes mots pour les huit Abteilungen, dans le Cockpit de la Geschäftsführung et dans le lecteur des Berichte (ces deux écrans : test seulement, pas vus montés). Ce qui est enregistré ne change pas.
- **Livres exportés (PDF)** : « Korrekturen » et « Umplanungen » imprimaient « mitarbeiterId: … · weekTag: … » et du JSON. Maintenant chaque champ a son mot. Test seulement, livre pas ouvert dans l'app. Les numéros internes restent, sous « Kennung … ».
- **Rentabilität** : « 0,48 € (nicht alles gelesen) » dans la case et dans la Summe, en PDF, Excel et CSV. Vu dans les trois fichiers sortis de l'app. La colonne Excel s'élargit seulement dans ce cas. Tout lu : CSV et feuille Excel identiques à l'octet, PDF même texte sauf l'heure.
- Tests : 8 080 verts avant l'élargissement de la colonne, puis 1 208 verts sur la Statistik.
- Laissé tel quel : l'écran Diagnose (technique) et les sources des écrans V2 (« quellen ») montrent encore des noms de code.

## 24.12.2026 · Z4 c3d2a8e18e6, droits des cas d'heures : BON
60 Schichten inventées avec d'autres heures que le plan, neuf profils, à 1440, clés `zwilling:nach_planspiel_1223` et `zwilling:lohn_kette_1223` allumées.
- **Voient les cas** : Geschäftsführung, Administrator, Lohn. **Rien** : Teamleiter, Einsatzleitung, QM, Verwaltung, Projektmanager, Mitarbeiter.
- **Aucun montant** dans la liste, chez personne : des noms, des jours, des heures.
- Lohn sans « Beträge je Person » (droit retiré dans mon banc) : il voit les heures, aucun montant à l'écran. Dans le code, la lecture ne laisse sortir que des champs nommés, et la raison d'une Freigabe reprise n'en fait pas partie.
- **À corriger dans la fiche de la clé** : elle dit que le Teamleiter n'a pas l'écran Lohn. En production `lohn:teamleiter_lesen` est « an », donc il l'a. Il n'a pas trouvé d'entrée vers la feuille dans mon essai, mais la règle `darfLohnKette` lui dit oui. Il recevrait des noms et des états, sans montant, par un écran qui l'appellerait.
- **Non fait** : régler un groupe, le Nachtrag d'un mois clos, le bloc « Abgerechnete Stunden zum Ansehen » (aucun décompte dans mon monde), 360, une vraie Freigabe reprise.
- Banc : `scripts/planspiel-direkt-wege-1223/lohn-stunden-rechte.mjs`.

## 24.12.2026 · chaînes médicales, correction de Z0 @ bd5161337a4 : BON, le défaut est corrigé
Même banc, types posés avec leur catégorie, cinq cas de plus, données inventées.
- Lichtbild, Bankverbindung, Schweißer-Zulassung, Hochspannung Zulassung et « Arztwagen Einweisung » : inchangés.
- « Nachweis Stufe 2 » (catégorie médicale, nom anodin) est rangé, et la garde à l'écriture le cache aussi. De même : type dans le Papierkorb, pièce désignée par son document, type sans catégorie.
- Seul reste : un type que les Stammdaten ne connaissent pas, avec un nom anodin. Là, le mot décide ; rien ne dit qu'il est médical.
- 8 rangés, puis 0. Texte libre inchangé, liens suivis. Retour exact, aussi après l'inverse. Copie fermée aux comptes, effacée après 30 jours.
- App montée : l'ancienne app écrit sans le nom, la nouvelle retrouve la chaîne rangée. L'ordre reste : ranger seulement après la nouvelle version.
- Inchangé : l'ancien identifiant reste dans `event_log` et `vernetzung_ereignis`.

## 24.12.2026 · KW 50, correction d'A4 : BON, tête @ 797d7dc5737 et production @ 16f4401d10e
Geschäftsführung, deux fois « Vorherige Woche » jusqu'à la KW 50, puis retour à la Lage. Données inventées, 1440.
- Avant : les 4 « LN fehlt » de la semaine se fermaient pour tous. Maintenant : 0 fermé, 0 ouvert à tort. Vu deux fois sur la tête, une fois sur la branche de production.
- L'autre sens, sur la tête : un « LN fehlt » que l'app ne signale plus reste ouvert pendant qu'on feuillette, puis se ferme au retour sur la Lage. Les 4 vrais restent.
- 684000 n'attend donc plus rien de ce côté. **Ordre** : l'app corrigée d'abord, puis la migration ; une ancienne app encore ouverte peut refermer les cas.
- Non fait : autres profils avec cette version, 360, requête de comptage corrigée par A4 (pas rejouée).
- Banc nouveau : `scripts/planspiel-direkt-wege-1223/ln-fehlt-erledigt.mjs`.

## 24.12.2026 · Le mois de novembre de la Lohnbuchhalterin, du début à la fin : PAS BON (argent, D1)
App c4/h98-naechste-1224 @ 02feb39159f, 1440, employé à 390. 15 personnes et montants inventés, neuf clés `lohn:*_1223`, `zwilling:nach_planspiel_1223` et `zwilling:lohn_kette_1223` allumées dans le banc.

**Vu, bon**
- Groupe de 30 Schichten, serveur coupé au milieu : 1 réglée, 29 restent ouvertes ; repris en 4 s ; rien de perdu, rien de doublé, paie inchangée.
- Moins de 8 h : décision une par une, motif obligatoire ; seul le salaire de la personne baisse (2 h, −36 €).
- Mois clos (octobre) : la Lohn ne peut pas, elle lit que c'est à la Geschäftsführung ; celle-ci règle 5 Schichten en Nachtrag, avec motifs, puis « Alle gesehen ».
- 15 Freigaben d'un coup. Une heure changée après la Freigabe : « neu freigeben » pour cette seule personne.
- Clôture, réouverture avec motif, nouvelle clôture. DATEV, CSV, Excel et PDF égaux à la clôture : 15 personnes, Brutto 35.794,88, versement 36.082,88.
- Abrechnung déposée : l'employé la voit dans son profil, l'ouvre, et la cloche le dit. Celle d'un collègue : ni dans son profil, ni par une demande directe du fichier ou de la liste.

**Défauts**
- **D1, argent, décision du Chef.** Clore (3.064,50), rouvrir et reclore (3.028,50, ce que DATEV exporte), puis Nachtrag de −36 : décembre retient **−72,00 €** au lieu de −36,00 €. `lohnAusgleich.js` et `abschluss/logic.js:306` tiennent toujours la première clôture pour l'argent payé (règle « B », écrite pour octobre). Preuve : le même monde avec la deuxième clôture comme référence donne −36,00 €. Question : à la réouverture, demander « Wurde dieser Monat schon ausgezahlt? » et, si non, retenir la dernière clôture ?
- **D1b.** Nachtrag dans un mois clos et jamais rouvert : rien en décembre. Le Lohn-Schirm avertit et propose de reclore ; sans ce geste, l'écart n'est pas compensé.
- **D2 (A5, Z4).** Clore moins de 30 s environ après un changement dans le même onglet fige l'ancien montant, avec « ✓ Unverändert seit dem Abschluss ». L'avertissement vient plus tard. `lohnMonatQuelle.js:163`.
- **D3 (Z4).** Après la panne, « nicht gelesen » jusqu'à 5 min après le retour, pas de bouton pour relire ; « x abgerechnet, y nicht » n'est pas montré pendant la panne. `lohnSicht.js`, `LohnStunden.jsx`.
- **D4 (Z4).** « Einzelne in der Zeiterfassung entscheiden » ouvre le Board de la KW 52, pas la Zeiterfassung de la KW 46.
- **D5 (Z4).** Après la première clôture la feuille passe à décembre, alors que DATEV et 15 Abrechnungen manquent.
- Petits : « Nachweise und Stunden: Fertig » alors que des Schichten restent à régler ; « Nach der Freigabe … gesperrt » est faux ; « Freigabe zurücknehmen » coupé à 1440 ; « Werksreset ausgeführt: Monat geschlossen → offen » dans la carte de clôture ; l'écran de dépôt propose décembre juste après la clôture de novembre, et se fait une personne à la fois.

**Noté, rien changé** : 684000 est inutile (compte de COORD2 en production) ; `lohn:teamleiter_lesen` est allumée depuis longtemps, aucun droit touché.
**Non fait** : Vorschuss et Krank en novembre, panne pendant la Freigabe et la clôture (fait par A5), 360 pour la Lohn, effet en argent des Nachträge d'octobre (mon octobre n'avait pas de photo de clôture), les 13 autres dépôts.
**Limites du banc** : cloche dans l'ancien rangement (en production : tables) ; table du personnel complétée à la main pour deux personnes.
- Banc : `scripts/planspiel-direkt-wege-1223/offener-stand.mjs` et `lohn-november/01.txt` et suivants.

## 24.12.2026 · COMPTE-CLES § 4, les clés où le serveur agit seul (ma part : les quatre `zwilling:`)
Tête c4/h98-naechste-1224 @ e95490ce4d8, app montée, données inventées. Partage avec A4 : lui les 27 premières, `server_lauf` et `abgleich_server` ; moi les 27 dernières.

| Clé | Verdict | Ce que j'ai vu |
|---|---|---|
| `zwilling:vertretung_lauf_1223` | **PAS BON, santé** | Verwaltung absente : le QM lit le nom d'un examen médical dans sa cloche |
| `zwilling:vorschlag_ja_1223` | **PAS BON sur la page de production** | « Ja, ausführen » n'y est pas pour une proposition ; la suite après le Ja est bonne |
| `zwilling:unfall_alarm_1223` | BON côté serveur | une alarme à la Geschäftsführung, sans nom ni blessure ; compte GF désactivé : la Vertretung. Pas jouée depuis le téléphone |
| `zwilling:selbst_aufraeumen_1223` | BON côté serveur | 34 tests sur 34 rejoués, retrait avec la raison, retour si le fait revient ; pas suivi dans l'app sur plusieurs jours |

**vertretung_lauf, deux chemins.** (1) Le serveur copie « Dokument läuft ab » avec le nom de l'examen : `zwilling_glocke_geschuetzt` ne connaît pas Untersuchung, Arzt, Eignung, G25, AU, schwanger. (2) Plus ancien : l'app envoie la cloche au remplaçant (`zwilling:katalog_ueberall_1213`, `ueberall.js`), avec le nom de la personne ET de l'examen. Le QM n'a pas `personal.gesundheit_lesen` ; son écran Dokumente lui cache ces documents. Contre-essai, Verwaltung présente : rien au QM. Correction proposée : la catégorie du type décide, et la copie dit « Ein Nachweis läuft ab ».
Petit : la cloche d'origine passe de « 1 offen » à « 5 offen », la copie garde l'ancien texte et ne sonne plus.

**vorschlag_ja, page « Mein digitaler Zwilling » avec les clés de production** (`zwillingNeu/mein/Auftraege.jsx`) :
- une proposition n'a que « Verwerfen » ; un ordre « nicht gelungen » n'a aucun bouton (ni « Noch einmal » ni « Verwerfen ») ;
- **le Ja se demande à l'aveugle** : « Auftrag 1 — Der Zwilling hat dazu nichts weiter notiert — Ja, ausführen », alors que l'ordre vise « Prüfungsschein 100 SI ». Ailleurs, des numéros internes à la place des noms (« pa-ma-19 »). `zwilling:auftrag_klartext_1223` est allumée, mais ne sert que l'ancienne carte, où les noms sont justes.
- Bon, sur l'ancienne carte : double clic, deux personnes en même temps, serveur coupé après le Ja : une seule exécution. Type utilisé entre-temps : refusé, rien d'effacé, mais la raison n'est pas dite.
- Bon, sur la page neuve : la réponse finale se perd, l'app dit « Der Schritt ist gemacht, aber der Server hat das Ergebnis nicht bestätigt ».
- Banc : `scripts/planspiel-direkt-wege-1223/server-allein/`.

## 24.12.2026 · Lohn-Monat, corrections de Z4 @ 534ebbaf9db : BON, un texte faux reste
Clés de production du 24.12., 1440, données inventées. La migration 20261224000600 est dans le banc (onze étapes).
- D3 BON : serveur coupé après la 1re Schicht de 30 ; la progression et « 1 Schicht abgerechnet. 29 Schichten nicht » se voient. Heures relues 20 s après le retour ; le reste de la feuille pas encore à 30 s. Second envoi : 29, rien de doublé.
- D4 BON : ouvre la Zeiterfassung de novembre. D5 BON : novembre clos reste, avec l'étape DATEV. « Abrechnung offen » et le nombre de Schichten : BON.
- **À corriger** : pendant la panne, la raison dit « dieses Profil darf eine abgeschlossene Schicht nicht ändern ». Faux, le profil a le droit.
- Ouverts : D1, D1b (décision du Chef), D2 (A5). Non fait : 360.

## 24.12.2026 — les 25 dernières clés sans avis (COMPTE-CLES § 4)

App e693a0bb127, clés du 24.12, données inventées. « Vu » = fait à la main dans l'app montée, écriture vérifiée dans la base quand il y en a une.

| Clé | Avis | Preuve |
|---|---|---|
| planspiel:fassung_antwort_1223 | BON | vu : « Ja » dans la ville, feuille de l'app, 1 ligne sur 12 cochée, 1 Auftrag exécuté, « Rückgängig » |
| planspiel:fassung_einstellen_1223 | BON | vu : une Frist de rien à 2 Werktage, enregistrée, tracée, reprise |
| planspiel:fassung_geste_1223 | BON | vu jusqu'à la liste de l'app (3 pas, ce qui manque est dit) ; le dernier « Ja » non fait |
| planspiel:fassung_projekt_1223 | BON | vu : « Neues Projekt » s'ouvre avec titre et dates, rien n'est écrit |
| planspiel:josan_antwort_1223 | BON | vu : « Was brennt gerade? » rend les 19 cas de la Tafel, avec source et heure |
| planspiel:fassung_alle_profile_1223 | BON | vu avec le profil Unterkunft ; les autres profils non faits |
| planung:absage_im_plan_1223 | BON | vu : « Kann nicht » au téléphone, puis ✋, 2/3 et 11/15 au Wochenplan ; motif jamais montré |
| planung:zutun_vorbei_1223 | BON | vu : 4 à faire, « Schon vorbei 5 » replié |
| projekte:stammdaten_bearbeiten_1223 | BON | vu : Projekt-Nr. corrigée et enregistrée |
| ressourcen:zuweisen_ab_heute_1223 | BON | vu au Fuhrpark : inscrit dès le 24.12, pas dès lundi ; Unterkunft non fait |
| rollen:vertretung_menue_1223 | BON | vu : bandeau, menu du profil remplacé, retour ; droit retiré, tout disparaît |
| stammdaten:adress_vorschlag_1223 | BON | vu : adresse d'une Tankanfrage reprise. Limite : une adresse à moitié remplie n'a aucune proposition |
| zwilling:warum_stau_1223 | BON | vu : 1 point bloqué montré puis fermé. Limite : la carte ne se relit pas tant que la page reste ouverte |
| zwilling:signal_fristen_1223 | BON | vu : les sept lignes dans « Fristen » ; changer une valeur non fait |
| standardwerte:rechnen_1223 | affichage BON | vu : 7 valeurs « Standardwert » avec leur bouton ; les calculs eux-mêmes non faits |
| zuordnung:suchen_server_1223 | BON par essais | 34 essais serveur verts ; pas vu à l'écran |
| zwilling:ersatz_person_1223 | BON par essais | mêmes essais ; au banc, Unterkunft sans compte passe à Fahrgemeinschaft |
| planspiel:prognose_datiert_1223 · planspiel:rechte_1223 · projekte:abruf_rechnung_vorschlag_1223 · unterkunft:nachfassen_nach_recht_1223 · start_wiederholt_1223 | essais verts seulement | 956 essais ; pas vus dans l'app. start_wiederholt_1223 a bien du code (useStartWiederholt.js), le compte disait « sans code » |
| stammdaten:liste_einlesen_1223 | pas jugée | le bloc et son bouton sont là, aucun fichier lu |
| planspiel:app_ruht_1223 · planspiel:vorlesen_1223 | pas jugées | vitesse, non mesurée |

Trouvé au passage : Planungsassistent, onglets invisibles à 1440 → c4/ecran-planungsassistent-1224 @ f3540e01d61.

## 24.12., 09:10 (Berlin) — Onglets du Planungsassistent, et la date de l'Urlaubsantrag pour QM

**Planungsassistent, h124 (c2a7bf47348), assistant ouvert, clés du jour (sans kasten_fluss_1121, ein_block_1224, info_unten_1223).**
Jours fermés à 1440 : onglets entiers. Un jour ouvert à 1440 : 19 px sur 44, écrasés. À 390 : entiers.
Réparé : 3cf8396b4ca, c4/planungsassistent-h124-1224 (44 px, la liste défile dessous ; 390 : image identique). Essais 1488 sur 1488. Images : bilder-C4-ABNAHME-3. css-kritisch et design.schrift-einheitlich verts dans ce lot.

**Qui cache la date au QM : la clé serveur `read_from.antraege_daten_nur_ansicht` = « ein ».**
| Date | Ce qui s'est passé | Preuve |
|---|---|---|
| 27.10. | décision du Chef, citée dans la migration : « QM sieht ALLE Menüs, aber nur LESEND » | 20261028030300, citée dans 20261029180300 |
| 11.11. | la clé est écrite, éteinte : qui n'a pas `schreiben.antraege` reçoit seulement id, name, maId, typ, art, von, bis, status. `erstellt` n'y est pas | commit 5cfd300766b, 20261111111970 |
| 12.11. | décision du Chef pour huit profils sans la vue Anträge. QM n'en est pas : il a la vue, « INCHANGÉS » | 20261112431180 |
| entre le 13.11. et le 17.11. | la clé est allumée en production : absente de la carte ajoutée le 13.11., présente dans celle du 17.11. Je n'ai trouvé ni qui, ni un ordre | prod-read-from-1112.json, prod-karte-hf1124d.json |
| 23.12. | l'écran ne fait que le dire : « Antragsdatum für dein Profil nicht sichtbar » ; avant il montrait « — » | commit f5067d86102 |

Phrase qui justifie la clé (20261111111970) : la liste entière, avec les motifs, « n'est plus livrée aux profils qui n'ont pas la vue Anträge ». Elle range QM parmi eux, alors que QM a la vue. Le même texte dit : « Réduire ce qu'un profil reçoit : décision du propriétaire. »

Essai sur le banc, même version h124, données inventées, compte QM : clé « ein » → « Antragsdatum für dein Profil nicht sichtbar » ; clé absente → « wartet seit 178 Arbeitsstunden · Überfällig ».
Version du 22.12. avec les mêmes clés : « — ». **Je corrige ma phrase d'hier : je ne retrouve pas les 176 h affichées au QM.** Le 22.12. il ne voyait déjà plus la date.
Attention : éteindre la clé rendrait la liste plus large à tous les profils qu'elle limite, pas seulement au QM. Rien n'est changé au serveur ; c'est une décision d'accès pour le Chef.

## 24.12. — Relecture de c4/h98-paie-alles-1224 @ 8e4372f40db (A5), les documents après une panne
Six gestes joués sur le banc, dans les deux modes, puis les mêmes sur h124. Cas : C4-ABNAHME-3-panne-cas.txt. Données inventées.

| Geste | h124 | Lot A5 |
|---|---|---|
| A. Le serveur écrit, la réponse se perd ; la personne change **le même** document, encore en panne | le dernier état arrive seul | **reste retenu, « von jemand anderem geändert » : c'était elle-même** |
| A2. Pareil, mais le serveur est revenu pour le deuxième geste | arrive | arrive |
| B. Une décision refusée par le serveur, puis une décision sur un autre document | la refusée quitte la file sans un mot | pareil |
| C. Deux changements du même document, le premier encore en route, les deux tombent | une fois, le dernier état | pareil |
| D. Le premier arrive, le deuxième (autre document) tombe | les deux arrivent, 2 envois | les deux arrivent, 1 envoi |
| E. Un autre supprime le document qui attend | la saisie disparaît sans un mot | le document ne revient pas, la saisie reste visible : mieux |

**Verdict : rien ne se perd, rien ne part deux fois, rien d'un autre n'est écrasé dans ces gestes. Un défaut nouveau, A : il faut un toucher de trop, et la phrase est fausse. B existait avant.**

### Pour le Chef, en quatre lignes : la date d'une demande d'Urlaub, vue par le QM
1. Le Qualitätsmanagement voit la demande d'Urlaub (nom, jours, statut), mais pas depuis quand elle attend ; ce n'est pas nouveau, c'était déjà ainsi le 22.12.
2. Une clé du serveur cache cette date, avec les motifs, à tous les profils qui ne décident pas des demandes ; elle est allumée depuis la mi-novembre.
3. L'éteindre montrerait aussi plus de choses à d'autres profils (Material, Fuhrpark, Unterkunft …) ; nous n'y touchons pas.
4. À décider : le QM doit-il voir la date de la demande, et seulement la date ? Si oui, on l'ajoute pour lui seul.

## 24.12., 09:40 (Berlin) — Clôturer les heures du mois pendant une panne, clés de maintenant : BON
Version h124 (c2a7bf47348), fix:monat_ungelesen_1224 allumée, profil Lohn, 1440, données inventées.
- Serveur coupé après la 1re Schicht de 30 : « 1 Schicht abgerechnet. 29 Schichten nicht », avec « Monatsabschluss nicht gelesen. Die Änderung ist gesperrt, bis er gelesen ist. » La phrase « dieses Profil darf … nicht ändern » ne sort plus.
- Serveur revenu : second envoi « 29 Schichten abrechnen » → 30 au serveur, aucune en double.
- Petit : 40 s après le retour, l'ancienne liste « 29 nicht » est encore là, jusqu'au second envoi. Elle dit ce qui s'est passé, elle n'est pas fausse.
- Lots mis dans la file : 82f72c3a898 (QM), c07ba6afb65 (stock de la semaine), 2b6d7cfb330 (lignes du LAUF-4). Trois rouges de tagesbericht existent déjà sur h137 sans moi : app-kopplung, erfassungs-stand ⑤, train11.

## 24.12. — Les clés « essais verts seulement », vues dans l'app
Version h124, clés du jour, données inventées, 1440.

| Clé | Verdict | Ce que j'ai vu |
|---|---|---|
| unterkunft:nachfassen_nach_recht_1223 | BON | « Noch aktuell » : 7 boutons chez Unterkunft, aucun chez Teamleiter et Fahrgemeinschaft, qui lisent quand même les lignes. Un clic : la date est au serveur, 4 fällig → 3 |
| projekte:abruf_rechnung_vorschlag_1223 | BON | LN sans facture au Los : « Rechnung UE-2 übernehmen » ; un clic, le numéro est au serveur, le bouton part |
| start_wiederholt_1223 | BON | serveur muet à l'ouverture (15 s), écran « Keine Verbindung zum Server » ; serveur revenu, l'app s'ouvre seule en 3 s |
| planspiel:prognose_datiert_1223 | BON | 21 prévisions gardées, un second passage n'en ajoute aucune ; modifier ou effacer est refusé ; la carte sur la Lage dit « noch offen, Vergleich ab 04.01.2027 » et « Keine Vorhersage möglich » quand il manque des semaines. Le vrai lancement à 05:17 UTC : pas vu |
| planspiel:rechte_1223 | BON côté serveur | Geschäftsführung et Einsatzleitung : Soll et moteurs refusés, Fristen et Szenario passent la garde des droits. Statistiker et Mitarbeiter : tout refusé, avec la phrase en clair. L'écran de l'Administrator : pas vu, le banc n'a pas ce compte |
| stammdaten:liste_einlesen_1223 | BON pour les Fahrzeuge | fichier Excel inventé : rien d'écrit à la lecture ; date passée et Kennung inconnue refusées avec leur raison ; « Ja » écrit 2 valeurs, « Rückgängig » les retire, deux lignes au Verlauf. Les quatre autres feuilles : pas jouées |
| planspiel:app_ruht_1223 | aucun gain mesuré | 24 changements en 24 s, ville ouverte, deux fois chacune. Travail long de l'app derrière : clé allumée 1,9 s et 2,0 s ; éteinte 1,9 s et 1,4 s. Le banc est trop petit et trop inégal pour juger |
| planspiel:vorlesen_1223 | pas jugée | la ville s'ouvre avec « gelesen », mais je n'ai pas comparé avec la clé éteinte |

Onglets du Planungsassistent : posés en production à 09:38 par COORD2 (h152, ea76396e8d4). Pas revus par moi sur h152.

## 24.12. — Rejeu du lot des documents de A5, c4/h98-dokumente-1224 @ ee42844390c (sur h152) : BON
Mes sept gestes dans les deux modes, plus son banc : 51 essais sur 51. Données inventées, au banc, pas dans l'app montée.
- A (réponse perdue, même document changé encore) : la deuxième saisie arrive seule, un envoi. Corrigé.
- F, nouveau (réponse perdue, un autre change ensuite, puis moi) : la version de l'autre reste, la mienne est retenue et visible.
- B (refusée par le serveur, puis autre décision) : elle reste en file ; au renvoi suivant elle va à la corbeille. Pas perdue.
- C, D, E : bons, comme avant.
À savoir : au renvoi, la décision refusée part à la corbeille SANS nouvelle demande au serveur (0 appel), même si le serveur l'accepterait maintenant. C'est pareil sur h152 : ce lot n'y change rien, mais la description « le serveur est redemandé » n'est pas exacte dans ce cas.
