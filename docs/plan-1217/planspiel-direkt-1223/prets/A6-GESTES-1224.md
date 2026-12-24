# A6 · Les gestes jamais cliqués : Kaution, Schlüssel, Protokoll, matériel, Klärung (24.12.2026)
Branche `c4/a6-gesten-1223` @ 1341fa8bcb8feb99aa7e318a32fa3ed98e2c2ea5, base `c4/next-tout-1223` @ e700281af1d. Sans clé, sans migration, aucun droit touché. App montée, clés de la production, données inventées, vrais clics, serveur en panne puis page rechargée. Pour la tête `c4/h98-essai-1224` @ 9ed1a0987f6, prendre `c4/a6-gesten-h98-1224` @ 0a63632a1d1 (même correction, sans conflit).

| Geste | Avant | Après |
|---|---|---|
| Kaution 1.500 €, double clic | **deux écritures, 3 000 €** | une écriture, 1 500 € |
| Protokoll d'entrée, double clic | deux protocoles | un |
| Formulaire Kaution rouvert | portait encore l'ancien montant, l'ancien motif et « einbehalten » | vide |
| « Lohnabzug vorschlagen » sans nom | « Kaution gebucht ✓ », la proposition disparaît | « Mitarbeiter für den Lohnabzug fehlt. », la saisie reste |
| Protokoll sans « Zustand » | refusé, mais la photo était déjà envoyée | refusé avant l'envoi |
| Schlüssel ausgeben et zurück, double clic | une écriture, puis un message d'erreur à tort | une écriture, sans erreur |
| Serveur en panne pendant la Kaution | gardée, part au retour | pareil |
| Ausgabe de matériel, double clic | juste : une sortie | pareil |
| Ausgabe sans Empfänger, puis serveur en panne | juste : refusée ; gardée, part au retour | pareil |
| « Entscheidung festhalten », serveur en panne puis page rechargée | juste : la décision reste, une seule fois | pareil |

Essais : 4 neufs (3 rouges avant) ; 2 523 voisins verts, 3 rouges, `r58-hote-architektur`, rouges aussi sans ma correction.
Essayé ensuite : voir « Double clic et réponse perdue ».
À savoir : le champ « Mitarbeiter » du Lohnabzug est un texte libre ; un nom mal écrit part tel quel dans la cloche du Lohn. Rien n'est retenu sans la décision du Lohn.

## Relecture : le 1er du mois précédent (Z4, 84078b3726a) : BON
- **Calcul**, chaque jour de 2020 à 2044, huit heures du jour (300 mois, 73 056 cas) : à l'heure de Berlin, l'app ajoute un seul jour, le 1er du mois précédent, et rien d'autre. Jamais une question que le serveur refuserait. Avant, ce jour manquait dans plus de la moitié des cas.
- **App montée**, novembre 2026, avec et sans la correction, trois personnes à surveiller : au travail le 01.11. avec un certificat valable : bloquée → plus bloquée. Au travail le 01.11. avec un certificat expiré le 20.10. : reste bloquée, seul le faux motif « +1 » part. Certificat expiré le 10.11. : reste bloquée.
- **Personne ne devient libérable à tort** : la correction pose seulement la question ; le serveur donne la réponse, jour par jour.
- Reste comme avant : un appareil dont l'horloge retarde, juste après minuit le 1er d'un mois, voit « Prüfung nicht möglich » jusqu'à la demande suivante. Bloqué, jamais libéré.

## Double clic et réponse perdue sur tout ce qui écrit de l'argent ou une pièce (suite du 24.12.)
Branche `c4/a6-gesten-h98-1224` @ 4bf06ac42cbf21964e2dbc5b269467fd3eb35f5d, base `c4/h98-essai-1224` @ 9ed1a0987f6. À prendre après 0a63632a1d1 : 25e6996f0342d4d176439a8da09baa43bbb11676, 35939edeadce382aae78ae6bc88f47d61d104726, 4bf06ac42cbf21964e2dbc5b269467fd3eb35f5d. Sans clé, sans migration, aucun droit touché.
« Réponse perdue » = le serveur a écrit, mais l'écran reçoit une erreur 503 et la personne reclique.

| Geste | Double clic | Réponse perdue, second clic |
|---|---|---|
| **Verlust buchen** (matériel perdu, Baustelle passée) | une perte (pas recliqué à l'écran) | **avant : deux pertes, stock 30 → 28. Après : une perte, 29** |
| **Rückgabe du Mitarbeiter**, au téléphone | une | **avant : 2 pièces notées deux fois. Après : une fois** |
| Kaution, Protokoll (corrigés en 0a63632a1d1) | une | une |
| Vorschuss du Mitarbeiter, au téléphone | une | une |
| Ereignis du Fuhrpark, avec son coût | une, message affiché deux fois | une |
| Kfz-Kosten | une, message affiché deux fois | une |
| Kostenposition de la Verwaltung | une | une |
| Ausgabe déposée avec photo | une ; sans photo, le bouton est fermé | rien n'est écrit tant que la photo n'est pas partie, puis une |

Cliqués ensuite, une seule écriture au double clic et avec une réponse perdue : Schaden du Mitarbeiter (téléphone, avec photo) et Lohnabzug d'un Strafzettel (une proposition, une cloche au Lohn). Tankbeleg et Leistungsnachweis du Postfach : une écriture avec une réponse perdue ; le même fichier redonné n'en ajoute pas.
Lus dans le code seulement : PSA-Ausgabe, Arbeitsunfall, documents du véhicule. La photo du Postfach n'a pas de clef d'envoi : au pire un fichier en trop, jamais une ligne double.
Essais : 6 neufs verts ; Material 2 099 verts ; 148 fichiers voisins verts, dont `ma-04`, d'abord rouge sur l'ordre d'un champ, corrigé dans mon code et rejoué. Grande série complète : pas jouée.
Le cas restant (second envoi parti pendant que le premier tourne encore) est fermé par la migration ci-dessous.

## Migration 20261223550001 : une clef par envoi du Verlust (PAS POSÉE)
Branche `c4/a6-verlust-tuer-1224` @ 5d173a6df87, base `c4/h98-essai-1224` @ c0149f8d123. Inverse : `supabase/rollback/20261223550001_material_verlust_einmal_1223_inverse.sql` (l'ancien corps, mot pour mot).
La porte, sous son verrou, rend la perte déjà écrite pour une clef connue. Mêmes droits, mêmes refus ; sans clef, rien ne change ; une perte stornée ne compte plus. Banc sous RLS : 6 sur 6, retour et repose compris. À poser avec le client de 4bf06ac42cb, qui envoie la clef.

## Relecture d'A5, « la Freigabe attend les absences » (f90d62cd3c7) : BON avec un complément
- Lecture en cours : lu dans le code, juste ; pas rejoué à l'écran.
- **Lecture tombée (503) : la Freigabe passait.** L'export refusait, mais « Lohn freigeben » enregistrait 782 € alors que les 4 jours de Krank n'étaient pas lus. Ici le montant était le même ; ailleurs il peut être faux.
- Corrigé : `c4/a6-freigabe-gefallen-1224` @ 140ef68bf8d, base `c4/lohn-rouges-1224` @ 7f0d7d63c9c. Freigabe seule et « Alle prüfbaren » refusent avec le message de l'export ; les absences lues, elles passent comme avant. Rejoué à l'écran dans les deux cas.
- Lohn : 3 663 essais verts ; 10 fichiers PGlite rouges, tous à cause de 658000 (dessous).
- Le message dit « Export, Abzug und Abschluss gesperrt » ; il ne nomme pas la Freigabe.

## 20261223658000 (Compte 2) échoue dans l'ordre des numéros
Elle change `planspiel_rechte_wache` et `planspiel_freigabe_setzen`, créées par 661000 et 661100. Effet : l'app de test ne se monte plus sur h98 c0149f8d123, et les bancs qui jouent toutes les migrations tombent. Il lui faut un numéro après 661100.

## Relecture de la version finale d'A5 : BON
`c4/lohn-rouges-1224` @ 9844c5790fa, rejouée dans l'app ; 76fb590614d porte le même code du Lohn. Lecture tombée : Freigabe, « Alle prüfbaren » et export fermés, source nommée ; serveur revenu : tout se rouvre. Mon 140ef68bf8d n'est plus à prendre.

## Relecture d'A5, « Lohn-Monat à deux » (`c4/lohn-rouges-1224` @ 274cb01913b) : PAS ENCORE BON, deux défauts
Rejoué dans l'app montée, janvier 2027 inventé, 20 lignes, deux fenêtres (Lohn et Chefin), serveur en 503 sur `state:lohnfreigabe` seulement.

| Cas | Résultat |
|---|---|
| Panne au « Ja » (Sammel), rechargement, serveur revenu | juste : « wird gesendet », CSV et DATEV vides, aucune cloche ; puis 20 Freigaben au serveur, 20 cloches, export complet |
| Freigabe reprise pendant la question du DATEV | juste : pas de fichier, la personne est nommée ; au second essai, elle est dehors |
| Mois clos pendant l'attente | juste : « nicht angenommen », rien au serveur, aucune cloche, CSV refusé |
| Deux « Ja » presque ensemble | juste : 20 Freigaben, 20 cloches, pas de doublon ; la phrase « inzwischen schon … » n'a pas été vue à l'écran |
| **Panne, Ja, abmelden, wieder anmelden, toujours en panne** | **FAUX : la ligne dit « 🔒 freigegeben », le CSV l'emporte (1 von 20), le serveur n'a rien. Serveur revenu : la Freigabe arrive, mais aucune cloche** |
| **Panne chez A, B libère une des mêmes personnes, serveur revenu** | **FAUX : la carte d'A est garée (conflit). 19 personnes ne partent plus. La ligne dit « wird gesendet » sans fin ; après rechargement, une ligne le dit et une autre propose « Lohn freigeben »** |
| Montant changé pendant la question | la nouvelle absence n'est pas arrivée à l'écran en 20 s : l'ancien montant (1 872 €) est enregistré. Après rechargement, la ligne (2 592 €) n'est plus freigegeben et reste hors du CSV. L'argent est protégé, l'annonce manque. Au banc, le changement était écrit droit en base : à rejouer avec un vrai geste |

**Causes.** 1. Le marqueur s'appelle `spiegelstand:lohn:freigabe_wartet` : la déconnexion efface `spiegelstand:*` mais garde la file `ausstand:schreiben`. 2. `freigabeAbgelehnt()` ne connaît que « verweigert » ; une entrée garée a `wartetAufBestaetigung` et le motif « kollision ».
**À faire.** 1. Lire les lignes en attente dans la file elle-même, ou garder le marqueur avec le compte, comme la file. 2. Un troisième mot pour l'entrée garée (« Entscheidung nötig »), avec le chemin vers la décision. Le mieux : deux Freigaben de la même personne au même montant ne sont pas un conflit.

**Montants.** Les 141 fichiers que lit le calcul du mois sont identiques à l'octet à la production (ffbd151726d) : aucun montant ne peut changer. Le chemin de la Freigabe : 300 mois inventés, 1 200 lignes, montant enregistré = montant montré au centime ; un centime de plus est vu, une poussière d'arrondi ne déclenche rien.

## Le montant change pendant la question « Lohn freigeben? » (24.12., 05:00Z), sans clé
`c4/h98-betrag-frage-1224` @ 778d39ef3d0, posée sur `c4/lohn-rouges-1224` @ 274cb01913b d'A5 (contient son lot, à prendre seulement avec sa suite).
- **Avant** : la question gardait l'ancien montant, et 45 secondes plus tard l'écran ne savait toujours rien. Le Ja écrivait l'ancien montant ; la ligne redevenait « Lohn freigeben » et manquait dans le CSV.
- **Après** : la question relit les absences et les retenues, à l'ouverture puis toutes les 10 secondes. Elle dit « Inzwischen geändert: Enno Sandmark: 1.872,00 € → 2.592,00 €. Bitte neu prüfen. » avant le Ja. Un Ja quand même est refusé, rien n'est écrit. Pareil pour une personne et pour « Alle prüfbaren ».
- Panne complète pendant la question : elle dit ce qui n'est pas lu, le Ja est refusé.
- Joué dans l'app montée, données inventées : pour vingt personnes, pour une seule, puis redemandé avec le bon montant et accordé. 2 571 essais verts, 2 rouges déjà sur la base.
- Reste : un taux ou un plan changé pendant la question ne vient que par l'actualisation habituelle de l'app.
Image : `bilder-A6-LOHN/betrag-geaendert-in-der-frage.jpg`.

