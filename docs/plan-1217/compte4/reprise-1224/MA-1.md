# MA-1 · état du 24.12., 12:27 (reprise ; l'ancienne page est dessous)

| Point | Résultat |
|---|---|
| 740abb6dc00 avec le bon « avant » | l'ordre tient, neuf comptes à 390 ; un écart réparé (conducteur : « Führerschein verlängern » en haut) → 3a486c34575 |
| J9 et la date 2026-12-27 | fait → 1bcbe6552f1 ; la date vue dans les essais seulement |
| J2 | fait → bbe1169c745. Le code de af9da22b783 était bon : `setOffline` seul ne coupe pas la base inventée, il faut aussi `route.abort` sur supabase.co (`drei.js`) |
| J4a, tout en 503 | rien à coder : « wartet auf Netz » à côté de la Ist-Zeit, puis en base au retour (vu à 360) |
| Petits Verlauf | fait → 7b8a2454a92, trois gardes accordées, vus à 1440 |
| Check-in : l'heure | fait → fdd8318167f |
| Journée entière à 360 | deux défauts réparés : 250b3f587d4, 2beb052e2db |

**Où il doit chercher, à 360, depuis le haut de Heute** (px à défiler ; c'est l'ordre du 22.12., voulu, donc rien changé) : Morgen 2 429 · PSA bestätigen 1 885 · Ist-Zeit eintragen 1 862 · Leistungsnachweise offen 1 603 · Krank ou Urlaub par « Verhinderung melden » 680 à 890 (0 par Team › Schnell melden) · Schicht bestätigen 310 · Vor Ort, Route, Feierabend 0. Le bouton final de Krank, Urlaub, Tankbeleg, Ist-Zeit et LN se voit sans défiler dans la feuille.

**À A5 (storage.js), pas réparé :** après un 503, une fois sur deux essais, la Krankmeldung envoyée a disparu de Heute 13 s, puis est revenue ; `k2.js` le rejoue.

**Pas essayé :** un vrai téléphone, Safari, le mode sombre, la vraie base.

**Clés :** `ma1-outils/cles-heute.tsv` est refait depuis `passation-coord2/listes/cles.tsv`, moins les six éteintes le matin. L'ancien n'avait pas seize clés de production. `cles-alt.tsv` = CLES-AVANT-1222-CORRIGE.

---

# Passation MA-1 · « Meine Arbeit » (24.12.2026)

**Mission** : app Mitarbeiter, Heute, Plan et Schicht : remettre ce qui était visible le 22.12. (ordre du Chef), puis J2 et J4 de MA-RECETTE, puis « lecture refusée n'est pas vide » pour les petits Verlauf.

## EN PREMIER : revérifier 740abb6dc00 avant la pose
Mon « avant » du 22.12. (`cles-alt.tsv`) avait 509 clés mal lues : « autre » pris pour éteint, 384 valent « ein » (COORD4, 09:00Z). L'ordre de Heute n'est donc **pas encore confirmé**, ni les comparaisons d'ECRANS-MA-1.md.
Pas exact : ouvrir a638160e5ba avec `docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv`, jouer `ord.js` et `hp.js`, comparer ; dire « tient » ou l'écart à COORD2 et COORD4. Pas fait : fenêtre arrêtée.

## Fini, dans prets/FILE-LOTS-1224.md
| Sha | Branche | Quoi | État |
|---|---|---|---|
| 48af4fdcf21 | c4/ma-nummern-zurueck-1224 | SAP-Nr. et Share-ID sur la feuille de la Schicht | en production, h156 |
| 740abb6dc000662defe61b626063a99018451a89 | c4/ma-heute-reihe-1224 (sur h157, contient 36290fc2cb5) | Heute dans l'ordre du 22.12. ; « Als Nächstes » et « Morgen » après « Noch offen » ; « Fahrgemeinschaft: Ich komme? » aussi pour le conducteur | **à poser**, sans clé ni migration ; vu à 390, 360, 1440 |
| d67aba7cb77 | c4/lot-verlauf-sparsam-1224 | grand Verlauf : seulement les nouvelles lignes toutes les 30 s | à poser |
| 08acdc77901 | c4/lot-buero-leer-1224 (contient d67aba7cb77) | bureau : une lecture refusée ne se lit plus comme vide | à poser |

- **ma:platz_1223** : éteinte en production à 09:21. Vérifié clé éteinte avec c246dc4469d (MA-3) : Tank, Material, Stunden comme le 22.12.
- **J4** : rien à coder, la clé `fix:monat_ungelesen_1224` suffit. Vu : J4b avec tout en 503, et « Zeiten erfassen » avec la seule lecture du Monatsabschluss coupée : « Monatsabschluss nicht gelesen ». **Pas joué** : J4a avec tout en 503.
- Comparaison 22.12. / aujourd'hui : prets/ECRANS-MA-1.md et ma partie de prets/ECRANS-RECETTE.md.

## À moitié fait, NE PAS POSER
**1. J2 : c4/ma-fahrt-wartet-1224 @ af9da22b783700f6aaf35e74065f9314c53cb919** (sur 740abb6dc00)
But : sans réseau, « Kann nicht mitfahren » doit dire « wartet auf Netz », pas « Die Einsatzleitung organisiert neu ».
`src/modules/fahrgemeinschaft/components/FgWartet.jsx` est posé dans Plan.jsx, SchichtFahrgemeinschaft.jsx et ProfilMaquette.jsx ; les bancs sont verts. **Dans l'app montée, la phrase n'a PAS changé** (compte « dabei », Plan, 360, réseau coupé ; l'Absage arrive bien en base au retour).
Prochain pas : pendant la coupure, lire ce que `zeileWartet("state:fahrgemeinschaften", id, "fahrgemeinschaften")` (src/lib/storage.js, l. 3657) voit dans la file : l'écriture est-elle sous cette clé, sous quelle forme, et l'id est-il le même ? Cause pas trouvée. Puis `outils/j24.js` avec `["netz"]`.

**2. Petits Verlauf : c4/ma1-wip-kleine-verlaeufe @ c2e043351c17b8834bdc024e8bbe9699bbf7969a**
Fahrzeug-Akte, onglet Verlauf des LN, Historie de la Zeiterfassung, « gültig ab » des Konditionen : une panne dit « nicht gelesen » et « Erneut laden ». Vu dans l'app.
Prochain pas : trois gardes rouges à accorder : `ln-struktur-a-extraktion.test.js`, `entete-alle-1058-c.test.jsx` (lignes de LnManagementView), `ba03-freigabe-zeile-vorab.test.js` (ligne Speichern de KonditionenGueltigAb). Puis réunir avec la production, rejouer, une ligne dans la file.

## Pièges
- `src/legacy/App.jsx` est tenu par une douzaine de gardes : ne pas y toucher.
- `MaHeute.jsx` garde son nombre de lignes. Une ligne changée se déclare à trois endroits : `_gewollt.js`, `_ma1-1223-zeilen.js` (paires, `MA1_REIHE_PAARE` en premier), et le sha du commit dans `_commitsApp1223.js` (donc plus d'amend après).
- Rouges aussi sur h157, pas à nous : ma-optionen-1219 et titel-normal-ma-1222 (App.jsx, 2514f7a68e5), terrain-1218, design.schrift-einheitlich. S1 a les rouges d'App.jsx.
- Le banc `src/modules/v2/ansicht` efface le fichier suivi `vergleich.basis-fermeture-1219.tmp.js` : le rendre avant de committer.
- Plus de 200 bancs d'un coup épuisent la mémoire : `--maxWorkers=4`, par paquets.
- Une lecture refusée rend 200 sans ligne ; `app_state_lesbar` fait la différence.
- L'app s'ouvre sur Plan : toucher d'abord `[data-anker=ma-tab-heute]`.

## Outils : `reprise-1224/ma1-outils/`
`bau7.mjs <dist>` construit ; `K=<cles.tsv> bash start2.sh <port> <dist>` ouvre la base inventée ; `M=<s> P=<port> bash q.sh < x.js` joue. `cles-heute.tsv` = clés du jour, `cles-alt.tsv` = 22.12. `ord.js` = hauteurs des blocs de Heute, `tk.js` = Tank, Material, Stunden, `j24.js` = J2 et J4 (`weg2.js` avant, pour enlever des Ist). Les chemins du dossier de travail sont écrits dedans : à remplacer.

## J'attends
- Rien de COORD4 : « Geändert seit deiner Bestätigung » reste en haut (décidé). À vérifier : elle disparaît dès que la personne a répondu, et dit l'ancien et le nouvel horaire. Ensuite, avec MA-TELEFON : une journée entière du Mitarbeiter à 360, noter chaque endroit où il doit chercher.
- **COORD2** : la pose de 740abb6dc00.

**Pas essayé** : un vrai téléphone, Safari, le mode sombre, la vraie base.

## 15:00 · Carburant en panne, Josan au téléphone
| Lot | Branche | État |
|---|---|---|
| Demande de carburant pendant une panne | 45bb3d3dca1 (sur zug16) ; 6f2c30ccf50 est dans zug17 | gardée sur le téléphone, part seule une fois |
| Josan : phrases de chantier dans l'app du Mitarbeiter et du Sakra | 5236d55c633, c4/ma-josan-baustelle-1224 | dans « À poser » ; tableau : JOSAN-TELEFON-1224.md |

- Teamleiter : 12 bonnes réponses sur 30, un refus voulu. 6 questions envoyées à S1, 11 phrases à S2.
- Pas essayé : vrai téléphone, Safari, voix, autres langues que l'allemand pour les phrases neuves.

## Réponse du serveur perdue en route (24.12. 15:30)
- Carburant : l'envoi restait bloqué pour toujours. Réparé : c6086eed7f5, dans « À poser ».
- Krankmeldung et Urlaub, même coupure jouée à 360 : une seule ligne, rien ne reste en attente, rien à réparer. Pour la Krankmeldung, vérifié : une cloche par personne du bureau, aucune en double.
- Demande de carburant sur zug19 : une demande, une cloche dans les six coupures jouées.
- Pas essayé : vrai téléphone, Safari, vraie base.

## Josan, Teamleiter (24.12. 16:14)
- 035f72d269c : Josan sur le chantier, dans zug24.
- 4e9e33d8f97 : l'accident et les autres phrases du Teamleiter, dans « À poser ». Tableau : JOSAN-TELEFON-1224.md.
- Pas essayé : vrai téléphone, voix, vraie base. Les autres profils de bureau n'ont pas rejoué ces 30 phrases.

## Wily, app du Mitarbeiter, les questions (24.12. 17:28)
- 785b634f8d8 : c4/ma-josan-fragen-ma-1224, dans « À poser ».
- 76 questions jouées sur deux comptes inventés (plein, presque vide) : « nicht gelesen » 0 fois.
- Comparées à la base inventée, justes, sans rien d'une autre personne : Urlaub, Anträge, Schulung, Lohnabrechnung, Vorschuss, Schutzkleidung.
- Panne : chaque lecture tombe une fois, 17 réponses justes sur 17. Coupure de 3 secondes, 16 sur 17 ; la Lohnabrechnung demande parfois « Nochmal lesen ».
- selbstLesen1224.js (S1) : 3e essai après le signal de la Lese-Bremse (MA-3). La phrase dit « mehrmals versucht ».
- Pas essayé : vrai téléphone, Safari, voix, vraie base.
- 66878659662 (17:56) : c4/ma-rueckkehr-rouges-1224. Coupure de 3 secondes, 17 réponses sur 17, la Lohnabrechnung comprise. Coupure de 15 secondes : la réponse revient seule à la 22e seconde. Cinq fichiers d'essais rouges réparés.
- WebKit : le moteur n'est pas dans ce conteneur (seulement Chromium), et l'environnement interdit d'installer un autre navigateur. Safari reste à essayer ailleurs.
- bfb2cbf17a5 (18:40) : c4/ma-wily-fragt-buero-1224, sur zug30. Après une réponse « nichts eingetragen », Wily dit qui remplit et propose de demander au bureau ; au banc, « Ja » et le bouton créent bien la demande. L'ordre du soir est enregistré, dit « läuft schon » la deuxième fois et s'arrête sur demande. La Zusage du vendredi, enlevée de la base inventée, y est de nouveau après « Ja ».
- Pas essayé ensemble : la vraie sonnerie de 19 h (la migration est essayée seule sur PGlite, 9 essais verts). Le message n'est pas envoyé à l'heure exacte si le tick du serveur a du retard.
- 656e85a5057 (18:53) : c4/ma-abend-ganz-1224. Au banc, app montée : ordre dicté, tick de 19 h, cloche, clic, fiche de la Schicht. Plan changé à 18 h 30 sans renvoi : la cloche et le téléphone disent tous deux l'heure envoyée ; après renvoi, la nouvelle. Jour sans Schicht : « Am Samstag hast du keine Schicht ». L'essai a trouvé un profil sans nom (jour libre annoncé « kein Plan gesendet »), réparé. Le tick est appelé à la main au banc ; l'horloge réelle du serveur n'est pas essayée.
- 4354c6fbc7f (19:18) : c4/ma-stimme-sprachen-1224. Lecteur par idées (src/lib/assistent/maStimme1224.js, mots dans maStimmeWorte1224.js). Mesure sur des phrases écrites à l'aveugle par un autre agent : 200 sur 222 (89 sans le lot). 102 pièges (négation, collègue, hier) : aucun pris pour une demande. 17 phrases encore ouvertes, listées dans l'essai.
- Pas essayé : une vraie voix. Les phrases sont écrites comme la dictée les rend ; le micro et le moteur de dictée ne sont pas dans ce conteneur.

## Train 32, espace Mitarbeiter (24.12. 20:16)
- c4/zug32-stand-1915, clés du train allumées : 8 onglets et l'arrivée sur le Plan, 5 personnes, 360 et 390, clair et sombre, 180 écrans. Rien ne dépasse. **OUI.**
- « Das Büro sieht, wann du deinen Plan geöffnet hast. » : sous la semaine, lisible en clair et en sombre.
- Cloche du soir (009400) : heure envoyée, heure changée après renvoi, jour sans Schicht : juste. Le tick est appelé à la main au banc.
- Stunden sans réseau : saisie gardée (« wartet auf Netz »), un collègue écrit pendant ce temps, au retour les deux heures sont au serveur.
- Un défaut, réparé dans 9f3302a4f88 : la petite pastille « +2 » de Wily était trop pâle (3,5 à 3,8 pour 1).
- 9f3302a4f88 : les 17 phrases ouvertes sont comprises. Elles ont été réparées une à une : ce n'est pas une nouvelle mesure à l'aveugle.
- 43 demandes rejouées dans l'app montée, sur deux comptes : réponse courte pour les phrases étrangères.
- Pas essayé : vrai téléphone, vraie voix, vraie base.
- 6d75e8cfc7c : c4/ma-fragen-rest-suite-1224 réunit S5, MA-3 et mon lot, conflits réglés. « Je ne viens pas » menait au Wochenplan ; maintenant Wily demande si la personne est malade.
- d394a6db880 : même branche, réunie avec le train 33 (55d7ed87744), pour ouvrir le train 34. Essais de Wily : 4354 verts, puis un essai de plus, vert aussi (« ich komme » avec « nicht », « später » ou « aber » ne confirme jamais).
- c1863df03c1 (20:43) : c4/ma-psa-beleg-1224, deux points signalés par MA-3 : la PSA de la Schicht et le Tankbeleg. La liste de PSA n'arrivait pas jusqu'à Wily dans l'app montée, alors que les essais étaient verts : source ajoutée (maPsaSoll).

## 24.12. 21:37 — la journée avec Wily, avant et après

Lot `b271cb16a16` (`c4/ma-tag-wily-1224`). Phrases écrites à l'aveugle, jouées dans l'app montée au banc, 360 de large, profil Sakra.

| liste | avant | après |
|---|---|---|
| journée 1 (allemand cassé, turc, polonais), app montée | 51 fausses sur 108, 8 trop longues | 0 fausse, 0 trop longue |
| journée 2 (les mêmes, plus français, anglais, roumain), app montée pour ces trois-là | environ 60 ratées sur 192 à la première lecture | 1 ratée sur les 96 jouées |
| journée 3, première lecture jamais vue | 93 justes sur 120 | mots ajoutés ensuite, au test seulement |
| 48 pièges (« pas encore arrivé », « collègue malade ») | | 0 pris pour l'inverse |

- Chiffre honnête pour des phrases neuves : 78 % (93 sur 120), avant que les mots de la liste 3 soient ajoutés. En production, le reste passe encore par la reformulation IA, absente du banc.
- Reste non lu : « did 6 to 14:30 today », « baustelle wo straße nummer bitte ».
- Train 34 : le build mourait à 14 Go, cause `stilleBetten.js`. Garde : `src/__tests__/worker-allein-1224.test.js`.
- Pas essayé : vrai téléphone, vraie voix, vraie base.

## 24.12. 23:00 — Wily lit par règles, plus phrase par phrase

Lot `d09547b924c` (`c4/ma-regel-wily-1224`, contient le train 39).

| liste neuve, 120 phrases, première lecture | justes |
|---|---|
| liste 1 | 63 |
| liste 2 | 82 |
| liste 3 | 73 |
| liste 4 | 95 |

- Chaque liste est écrite à l'aveugle et lue une seule fois avant réparation. Les règles ajoutées ensuite ne comptent pas.
- Le but est 95 sur 100. Meilleure liste : 79 sur 100. Les règles seules plafonnent ; il faut l'IA de S5 par-dessus pour le reste.
- Les fausses n'ont pas été comptées à part à la première lecture : pas mesuré.
- Le dictionnaire : `src/lib/assistent/woerterbuch1224.js`, un seul fichier, six langues. Les règles : `src/lib/assistent/maVerstehen1224.js`. Pour l'IA et le micro : `glosse(phrase)` et `wortliste(langue)`.
- Deux signalements de Z0 et COORD réparés : « Krankenschein gilt bis 30.12. » et « Nächste Schicht: Fr. » pendant une maladie.
- Essais : 1577 verts. 38 phrases jouées dans l'app montée.
- Pas essayé : vrai téléphone, vraie voix, vraie base. Pas compris : « t'inquiete on a retrouve… ».
- Suite : les mots des profils du bureau (examen de Z0).

## 24.12. 23:56 — les mots du bureau

Lot `aad327a88ce` (`c4/ma-buero-worte-1224`, contient zug41-stand-2326).

| 120 questions neuves, 15 profils, écrites sans le code | justes |
|---|---|
| train 39, sans ce lot | 60 |
| avec ce lot, première lecture | 69 |

- 69 sur 120, soit 57 %. Compté par moi, à la lecture. Banc de lecture (règles), IA absente.
- Après, 13 phrases de cette liste ont été réparées par familles : elles ne comptent plus.
- Fichiers : les mots dans `woerterbuch1224.js` (`BUERO_WORTE`, `KEIN_NAME`), les règles dans `bueroVerstehen1224.js`. Une phrase nouvelle : ajouter un mot, pas une règle.
- Les anciennes règles passent d'abord ; les miennes lisent ce que personne ne comprend. Essayé dans l'autre sens : 17 réponses devenaient moins précises.
- Mitarbeiter : « krank bis dreißigsten » compris ; « Es gab einen Unfall » : l'aide d'abord.
- Pour le micro : `ohrSaetze("de")` dans `ohrSaetze1224.js`.
- Reste faux ou pas compris : « wo steht der weiße bus », « top 5 baustellen nach stunden », « gleis beispiel bis wann », « letzte sicherung wann ». Phrases rares : pour l'IA de S5.
- Pas essayé : vrai micro, vraie base, l'examen secret de Z0 sur ce sha.

## 25.12. 01:31 · les questions « Mitarbeiter » de Z0
- Fait : 5eabaaec7ec sur c4/ma-buero-worte-1224, dans « À poser ». Les 23 questions « Mitarbeiter » de l'examen de Z0 (part1 et part3) ont leur réponse. Ce sont des phrases connues : ce n'est pas une mesure sur des phrases neuves.
- Cause trouvée : une vieille couche disait « je connais » et ma lecture n'était pas essayée.
- Réparé aussi : « trag ein Mangel ein » et « wen anders der fährt », deux mauvaises cartes du train 41b.
- En cours : les dates (c4/ma-zeit-1224). « seit Montag », « von Montag bis Mittwoch », « bis Ende Januar », « vor zwei Wochen », « über die Feiertage » : un seul endroit pour toutes les questions.

## 25.12. 02:20 · les dates
- Fait : 2fc4b0fb092 sur `c4/ma-zeit-1224`, dans « À poser ». S1 avait écrit la même lecture des dates : je garde la sienne (`zeitSpanne1224.js`), la mienne (`zeitStueck1225.js`) ne remplit que ce qui manque. Une seule entrée : `zeitLesen`.
- Vu dans l'app montée (banc, données inventées) : 32 phrases, les dates du bureau justes 7 sur 7.
- Encore imparfait au téléphone : « frei morgen und übermorgen » (Wily demande), « bis achtzehn uhr gearbeitet » (il redemande), « mes équipements sont arrivés » (refus au lieu d'un message).
- Pas essayé : vrai téléphone, vraie voix, vraie base.
- Ensuite : les 97 phrases ratées de Z0 (`wily-fehler/passage2-train43/MA-1.md`).

## 25.12. 03:08 · les 97 phrases de Z0 et le blessé
- Fait : 6d2b0b9ed67 sur `c4/ma-woerter-1225`, dans « À poser ».
- La lecture : `freieSaetze1225.js`, une ligne par question, des groupes de mots dans n'importe quel ordre. Un mot nouveau va dans le groupe. Une règle exacte passe toujours avant.
- Le dialecte reste dans le fichier de S1 (`mundart1225.js`) : j'y ai ajouté les sons (j → g, va → ver, bs → bes), acceptés seulement si le mot obtenu est connu.
- Sur les 97 phrases, la plupart trouvent maintenant leur question. Elles sont connues : ce n'est **pas une mesure**. Z0 doit mesurer avec des phrases neuves.
- Comparé avant / après sur 830 phrases d'examen connues, relu à la main : trois ordres pris pour une question à cause du mot « adresse », réparés.
- Restent ratées : les ordres (« jib die Aufgabe weiter », « sperr den Achter », « 20 Std. auszahlen » : S2), « Sonntage in Prozent », la suite d'une auswertung, « wo sitzen die aus dem Bus 5 ».
- Le train 44 seul avait 11 rouges dans ces dossiers ; ils sont verts ici.
- Pas essayé : vrai téléphone, vraie voix, vraie base.

## 25.12. 04:02 · les 94 phrases de Z0 et les 80 phrases d'ouvrier
- Fait : 9eb45567f3c sur `c4/ma-woerter-1225`, dans « À poser ». La réunion avec S1 (705c50815a0) est déjà dans le train 44.
- **Au premier coup, avant réparation** : phrases neuves de Z0 (passage 3) 17 sur 94 ; ouvrier par écrit 35 sur 40 ; ouvrier en dictée 34 sur 40. Les 40 dictées sont écrites comme le micro les rend, ce n'est pas une vraie voix ; ce compte était fait sans la couche d'écoute de Z0.
- Après réparation, ces phrases sont connues : ce n'est plus une mesure. Des 94, environ 70 à 80 trouvent leur question.
- Trouvé dans l'app montée seulement, pas dans mon banc : « Mit wem arbeite ich am Dienstag? » répondait pour aujourd'hui. Une réécriture en suivait une autre. `tagBleibt` (`voll1224/arbeiterSatz1225.js`) garde maintenant le jour dit, pour toute phrase de l'app du Mitarbeiter ; essayé sur 26 questions et 5 façons de dire le jour.
- Le petit fichier : `voll1224/arbeiterSatz1225.js`, branché dans `unterwegs.js` ; essais dans `src/__tests__/ma-arbeiter-1225`.
- Encore imparfait : « 3 Tage im Februar » : la carte demande les dates, elle ne montre pas les 3 jours. « Wer ist nächste Woche Sakra? » donne le numéro à appeler, pas la semaine.
- Restent des listes de Z0 : les ordres (S2), « Sonntage in Prozent », « frei morgen und übermorgen ».
- Pas essayé : vrai téléphone, vraie voix, vraie base.

## 25.12. 04:43 · les échecs par cause, et une règle générale
- Fait : 926d070c7ef sur `c4/ma-woerter-1225`, dans « À poser ».
- **Cause des échecs** (92 des 94 phrases de Z0, étiquetées à la main ; lues par la version d'avant toute réparation) : 21 justes ; **59 : aucune règle ne connaît la tournure** ; 12 : une règle répond à une autre question.
- **La règle générale** : `aehnlich1225.js` compare la phrase à tout le livre `satzbuch1225.js` (347 questions). Idées, racines et morceaux de mots ; un mot rare compte plus, le jour ne compte presque pas, un mot inconnu rend Wily prudent.
- **Pour ajouter une tournure** : l'écrire dans `satzbuch1225.js` à sa question. Un mot : `woerterbuch1224.js`. Un son ou un dialecte : `mundart1225.js`.
- Sur ces 92 phrases, ces phrases n'étant pas dans le livre : la bonne question est première 61 fois, dans les deux premières 70 fois. Assez sûr pour répondre seul : 29 fois, dont 1 faux. **Attention** : j'avais lu ces phrases avant d'écrire le livre, donc ce chiffre est trop beau. La vraie mesure : les 40 phrases neuves de Z0.
- Temps : 0,2 seconde une seule fois à la première phrase inconnue, puis moins d'une milliseconde (mesuré ici, pas sur un téléphone).
- Pas couvert : l'app du Mitarbeiter, les ordres, une règle existante qui répond à côté (les 12).

## 25.12. · la vraie mesure : 11 sur 40, et ce qui change
- Z0 a posé 40 phrases neuves sur le train 45 : **11 justes, 2 « Meinst du … ? » avec la bonne question, 2 bons refus, 13 fausses, 12 pas comprises**. Le livre de phrases seul ne suffit pas.
- Fait : 27f05d14ce8, dans « À poser » : deux questions en une, faux départs, sons, plage de dates, mois gardé.
- En cours (demande de COORD) : un petit lecteur entraîné, dans l'app, sans réseau : `src/lib/assistent/trainiert/leser1225.js`, clé `josan:wily_trainiert_1225`. S1 le branche ; je fais les phrases, l'entraînement et les poids.

## 25.12. 06:26 · le lecteur entraîné est livré
- Fait : 17e77b847e9 sur `c4/wily-trainiert-1225`, dans « À poser », clé neuve `josan:wily_trainiert_1225` éteinte.
- **Mesuré sur 1460 phrases de MA-3, A5 et A1, que le modèle n'avait pas vues** : bonne lecture en premier 69 %, dans les trois premières 85 %. Sûr à 80 % ou plus : 40 % des phrases, dont 8 % fausses.
- **Sur les 1109 phrases du bureau, les règles seules** : 36 % justes, 39 % à côté sans le dire. **Règles et lecteur ensemble** (calcul, pas encore l'app) : 52 % justes tout de suite, 24 % « Meinst du … ? » avec la bonne réponse dans les boutons, 15 % à côté.
- Limites de ce chiffre : j'ai vu une partie des erreurs pendant le réglage ; il compte la lecture, pas la réponse finale ; les étiquettes sont strictes (une question voisine compte faux).
- Le modèle livré a ensuite appris aussi ces 1460 phrases. **La vraie mesure est celle de Z0**, avec des phrases qu'il garde.
- Où c'est : `src/lib/assistent/trainiert/` (lecteur, marques, phrase propre de chaque ordre, classes jumelles, poids) ; `scripts/wily-trainiert-1225/` (30 883 phrases, entraînement 1 min 30, contrôle).
- **Améliorer** : ajouter des phrases dans `saetze.tsv`, puis `node scripts/wily-trainiert-1225/ueben.mjs`. Jamais une phrase d'examen.
- La contre-vérification est dans `src/modules/assistent/trainiert1225.js#gegenprobe` ; les noms, jours et montants viennent toujours de la phrase dite, jamais du modèle.
- Pas fait : environ 100 ordres rares n'ont pas de phrase propre (le lecteur les reconnaît, mais ne les propose pas) ; vrai téléphone, vraie voix, vraie base.

## 25.12. 06:49 · deuxième vague du lecteur entraîné
- Fait : 1907b355c79 sur `c4/wily-trainiert-1225`, dans « À poser », clé éteinte.
- Sur les mêmes 1460 phrases, toujours hors apprentissage : en premier **76 %** (69 avant), dans les trois premières **90 %** (85). Sûr à 80 % ou plus : 46 % des phrases, dont 6 % fausses.
- Règles et lecteur ensemble, 1109 phrases du bureau, par calcul : 53 % justes tout de suite, 32 % « Meinst du … ? » avec la bonne réponse, 7 % « Meinst du … ? » sans elle, **8 % à côté** (39 % avec les règles seules, 15 % à la première vague).
- Limite : j'ai choisi les classes à renforcer d'après les fautes sur ces 1460 phrases ; aucune phrase n'a été copiée, mais le chiffre est un peu trop beau. Celui de Z0 compte.
- Vu, pas à moi : « bei Linus am Mittwoch bitte Arvid statt ihm » est lu à l'envers par les règles du plan (Arvid sort, Linus entre). Rien ne part sans « Ja ». Dit à S2.

## 25.12. 09:01 — Lecteur entraîné, troisième vague (1802a8593bd)
| Sur des phrases jamais apprises | Hier (1907b355c79) | Maintenant |
|---|---|---|
| 1460 phrases (MA-3, A5, A1) : première / trois premières | 76 % / 90 % | 78 % / 91 % |
| Sûr à 80 %, et faux | 6 à 7 % | 6 % (57 % des phrases au lieu de 47 %) |
| 140 phrases de Z0 mises de côté : première / trois premières | 61 % / 78 % | 64 % / 80 % |
- Deux juges neutres ont relu les 395 « fautes » d'une version d'essai, sans savoir laquelle était attendue : 87 étaient bonnes aussi. Avec eux : 81 % sur les 1460, 75 % sur les 140.
- La cible de COORD (85 % / 95 %) n'est pas atteinte.
- Calculé sur 1109 phrases du bureau : là où je suis sûr à 85 % et contredis les règles, j'ai raison 154 fois, les règles 5 fois.
- À côté, ici seulement : un grand modèle libre sert de professeur (`scripts/wily-trainiert-1225/lehrer/`). Un plus grand s'entraîne en ce moment.
- Les 160 phrases de Z0 qui servent d'examen n'ont pas été prises, malgré la demande de COORD : elles perdraient leur valeur. J'ai pris ses 760 d'entraînement, dont un quart mis de côté.

## 25.12. 10:17 — b47e6cccab9
- Les six cartes fausses et les cinq boutons contraires trouvés par Z0 sont fermés (`trainiertWache1225.js`, 26 essais).
- Reste : « urlaub von elf januar bis fünfzehn » est bien lu, mais la garde des cartes (Z0) ne retrouve pas « 15 » dans « 15.01.2027 ».

## 25.12. 11:27 — ef6d89eb4fb, et les deux chiffres demandés par COORD
| Sur des phrases jamais apprises (première / trois premières) | 1460 phrases | 140 de Z0 | Poids | Temps par phrase |
|---|---|---|---|---|
| Voie 1 : la phrase connue la plus proche, par morceaux de mots | 59 % / 81 % | 49 % / 68 % | pas mesuré | pas mesuré |
| Voie 2 : petit modèle de phrases (multilingual-e5-small, licence MIT), entraîné par nous, réduit à 8 bits | 76,7 % / 88,9 % | 62 % / 83 % | environ 47 Mo | 24 ms ici, environ 130 ms sur un téléphone simulé |
| Le lecteur livré, instruit par un grand modèle | 78,9 % / 91,6 % | 69 % / 83 % | 1,96 Mo | 0,3 ms ici |
- Je garde le lecteur livré : il lit mieux que les deux voies, avec 24 fois moins de poids. La cible 85 % / 95 % n'est pas atteinte.
- Des 109 phrases ratées par b47e6cccab9 chez Z0 : 27 refus honnêtes (la fonction manque), 22 avec deux demandes, environ 40 déjà bien lues mais perdues ensuite (compté à l'œil par moi), le reste est mal lu.
- Ces 109 phrases ont servi à comprendre : elles ne comptent plus comme examen pour la suite.

## 25.12. 12:09 — a1a5117d5c1 : après la lecture
- Trouvé en suivant 105 phrases dans l'app : quand Wily nettoyait lui-même la phrase, mon contrôle ne passait plus. Corrigé, avec les redressements notés dans FILE-LOTS.
- 485 phrases de S2, jamais apprises : 81 % en premier, 94 % dans les trois premières. Un accent souabe simulé coûte moins de 2 points : le dialecte n'est pas le gros problème.
- 309 phrases jamais apprises jouées dans l'app, avant et après : 8 réponses changent, 3 en mieux, aucune carte fausse de plus.
- Reste (pas compté) : des cartes que Wily ne sait pas remplir depuis la phrase (nuits de pension, échange de lits, chantier d'un ticket), « Das kann ich noch nicht » dit trop vaguement.

## 25.12. 12:27 — d3e046681f1
- Trois boutons au plus quand la lecture est probable mais pas sûre (demande de COORD).
- Cartes signalées par Z0 : « haus übungsblick hat jetzt fünf betten » donne la carte Bettenzahl 4 → 5 ; « lieferung is da … » ne propose plus de refuser la commande ; « dario hört auf ende januar » ouvre toujours « Person entfernen » avec la date 31.01.2027 : cette carte vient des règles, pas du lecteur.
- Les fonctions qui manquent sont chez SMART-4 et S2 (FONCTIONS-MANQUANTES-27-1225.md) : je n'y touche pas.

## 25.12. 12:43 — 7b0330e034c
- « Wer nemmt de Dario mit, un wann holt der en ab » (signalé par Z0) : voiture, heure et lieu sont dits. Une question sûre en entier n'est plus coupée.
- Accents simulés sur 1460 phrases jamais apprises : souabe 77 % au lieu de 79 % ; **palatin 71,5 % au lieu de 79 %**. Un nouvel entraînement avec les parlers entiers est en route.

## 25.12. 12:54 — essai contre l'accent palatin, pas posé
- Entraînement avec cinq parlers entiers, jugé sur des phrases jamais apprises : palatin simulé 71,5 → 72,7 %, souabe 77,3 → 78,0 %, 1460 phrases 79,0 → 79,1 % ; mais S2 81,2 → 80,0 % et les 140 de Z0 68,6 → 67,9 % (trois premières 82,9 → 79,3 %).
- Pas mieux partout : les poids livrés restent ceux de 7b0330e034c. Pour monter, il faut de vraies phrases palatines, écrites par quelqu'un d'autre que moi.
- J'attends : le verdict de Z0 sur 7b0330e034c, et les cartes de SMART-4 et S2 à brancher comme sorties du lecteur.

## 25.12., 13:28 : sept cartes (M1 à M7), b7e5ea25a1b
- Jouées dans l'app avec « Ja » et base relue : réservation (30.12. au 01.01.), lit rendu (28.12.), Schulung Erste Hilfe (11.01.), rappel aux Fahrer, note à tous, jour de congé (31.12.). M7 était déjà juste avec zug51 : carte vue, « Ja » non cliqué.
- Demi-jour de congé : l'app ne le connaît pas. Wily le dit et propose le jour entier.
- Ensuite : les 60 phrases palatines de S5, jouées une première fois dans l'app. Beaucoup échouent encore, surtout côté Mitarbeiter et Teamleiter.

## 25.12., 14:20 : le palatin, 9f34bfa158b
- Les 60 phrases de S5, jouées dans l'app : presque toutes ont maintenant la bonne carte ou la bonne réponse.
- Examen de S5 (45 phrases jamais vues), compté à la main : 8 bonnes avant, 13 après ma première correction. Les mêmes en allemand courant : environ 27. Après avoir corrigé avec ce jeu : 28. Ce dernier chiffre n'est plus un examen, j'ai vu les phrases.
- Traducteur : src/lib/assistent/pfaelzisch1225.js. Il ne touche ni l'allemand courant, ni le souabe, le bavarois, le berlinois, ni les autres langues (contrôlé sur les phrases des essais du dépôt).
- Tournures : src/modules/assistent/voll1224/sinnTreu1225.js.
- « Ja » cliqué et base relue : message à un collègue, absence avec motif, plainte d'un client, déplacement d'une personne.
- Encore à côté dans l'examen : numéro du Hausmeister, « Glocke aus », fin d'une pause non prise, code d'entrée de la Baustelle, entrée au Bautagebuch, équipe trop nombreuse, « warum steht Falk rot », Sakra pour la nuit, départ d'une personne.
- Vu en passant, pas de moi : Bruno déplacé au 31.12. de nuit n'a plus qu'une heure de repos avant le 1er ; la cloche le dit, la carte de Wily non.

## 25.12., 14:30 : 9f97dd1649b, les tournures suivantes
- Ajouté et joué dans l'app : cloche muette, heures de l'équipe, personnes en trop, retard d'un collègue, plainte du client, Sakra pour la nuit, départ d'une personne.
- Reste à côté : pause non prise (la bonne phrase est trouvée, un autre lecteur passe devant), numéro du Hausmeister, code d'entrée, entrée au Bautagebuch, « warum steht Falk rot », même équipe la semaine prochaine.
- Pour le Chef : la carte « einplanen » ne dit rien quand il ne reste qu'une heure de repos avant le poste suivant. Le contrôle existe ; sa clé planung:arbzg_streng est éteinte.
- 14:42 : gardes de Z0 livrées, b605552ac55. Ensuite : tout le répertoire de l'app Mitarbeiter et Teamleiter.

## 25.12., 22:32 : c6e1e081af5, le lecteur se tait quand Wily a trouvé
- Mesuré avec la clé éteinte puis allumée. 1 169 phrases connues : 637 justes → 704. 2 030 phrases de contrôle : 404 → 807. Aucune perdue. Ces chiffres comptent seulement la bonne carte du premier coup ; les phrases connues ne sont pas un examen.
- Banc des façons de dire (bureau, 1 756) : 1 401 bien servies, 204 à côté, 58 dangereuses. App Mitarbeiter (274) : 250 bien servies, 13 à côté, 3 dangereuses.
- Réparé : la lecture ne passe plus devant une carte trouvée par une autre porte ; boutons qui effacent ; clé par côté ; enfant malade ; Baustelle nommée dans « Problem melden ».
- Pas pris : les commits de Z0 0aa87df29d1 et suivants (plan-f50). Ils prennent 20 phrases à la bonne question ou à la bonne carte. Liste envoyée à Z0.
- Pas fait : jouer ce sha dans l'app montée après la réunion avec le train 56 ; le jugement de Z0 sur des phrases neuves.

## 26.12., 05:55 : ef5ffe63983, au-dessus de la tête de S5
- Banc des façons de dire : bureau 1 542 bien servies sur 1 756 (1 401 sur c6e1e081af5), 33 dangereuses (58) ; app Mitarbeiter 259 sur 274 (250), 0 dangereuse (3). Une partie de la hausse vient des lots des autres fenêtres réunis par S5.
- Ces phrases ont servi à réparer les règles : elles ne comptent plus comme contrôle. Liste : wily-fehler/GEFAHR-MA-1-ef5ffe63983.md.
- Lecteur éteint puis allumé, mesuré avant la dernière réunion avec S5 : 1 169 phrases connues 644 → 685 ; 2 030 autres 1 111 → 1 244 ; aucune perdue.
- Téléphone lent, 400 kbit/s, processeur ralenti 4 fois, app Mitarbeiter, une mesure par cas :
  - App déjà en mémoire : première réponse 2,65 s lecteur éteint, 2,67 s allumé. Le lecteur (2,49 Mo) arrive en 50 s, derrière.
  - Tout premier chargement : premier écran 79,5 s et 79,4 s ; Wily s'ouvre 83,4 s et 83,3 s après l'appui ; première réponse 3,0 s et 2,8 s. Le lecteur ne part qu'après les parties de l'app.
  - Le lecteur ne retarde donc pas la première réponse. Pendant ces 50 s, Wily répond comme sans lui.
  - Essayé puis retiré : une attente avant de charger le lecteur. Elle ne gagnait rien et le faisait arriver plus tard.
- À voir par d'autres : au tout premier chargement à 400 kbit/s, l'app attend 80 s puis Wily encore 83 s, même sans lecteur. Ce sont les gros morceaux communs.
- Reste : A4.121 (la deuxième moitié d'une phrase coupée reçoit une question à côté) ; « Tunnel-Maßnahme … hilft, und … erledigt » ouvre une carte au nom faux.

## 26.12., 06:58 : 03c54f63bc6, « Meinst du … oder … ? » mesuré sur 60 phrases neuves
- Les phrases : écrites par un assistant qui n'a vu que les titres de 60 cartes tirées au hasard. Liste et résultats : wily-fehler/NEU60-MA-1.md.
- Premier passage, sur ef5ffe63983, avant toute réparation : 39 bien servies sur 60, 10 cartes fausses. Wily montrait des boutons dans 23 cas sans ouvrir la bonne carte : la bonne y était 15 fois.
- Après réparation : 42 sur 60, 7 cartes fausses ; bonne carte dans les boutons 19 fois sur 27. Ces 60 phrases sont maintenant vues : ce second chiffre n'est plus un examen.
- Le prix : sur le banc de 1 756 phrases du bureau, 24 cartes justes de moins s'ouvrent directement (1 217 → 1 193), presque toutes demandent un appui de plus. Total bien servi 1 544 (1 542 avant), dangereuses 33, inchangé.
- Reste : les 33 du banc, par cause ; 7 cartes fausses des 60 phrases.

## 26.12., 09:56 : 7e54ac2f9ec, les 33 cartes dangereuses par cause
- 33 → 19 sur le banc du bureau (1 756 phrases), 0 dans l'app Mitarbeiter (274). Bien servies : 1 561 (avant 1 544), dont 1 220 par la bonne carte ouverte directement (avant 1 193). Ces phrases sont connues : ce n'est pas un examen.
- Les 19 qui restent sont surtout des jumelles : « Versetz Bruno » ouvre « Im Plan einplanen », qui déplace bien la personne ; « Vorschuss ablehnen », « Woche kopieren », « An alle Fahrer schreiben » sont la bonne action sous un autre nom. Vraiment ouvertes à deux sens : « Tunnel Montag erst 6:30 » (poste ou départ), « Linus heute raus » (plan ou logement), « Fahrt Tunnel: Fahrer Piet ».
- Les 24 appuis de plus (demande de COORD) : 48 questions viennent d'un désaccord entre la règle et le lecteur. La règle a raison 20 fois, le lecteur 19, aucun des deux 9. Aucun seuil ne les départage : la question reste quand la carte de la règle est grave ; sinon la carte s'ouvre et l'autre est en bouton.
- Nachweis-Paket : cinq endroits réécrivaient la phrase sans la semaine, le mois ni la A-Nummer. Une seule fonction maintenant (`paketSatz`, gefahr1225.js).
- Les 60 phrases de cette nuit : 48 bien servies (42 avant), 3 cartes fausses (7 avant).
- Reste : les trois phrases à deux sens, 4 « à côté » et 4 « rien » des 60 phrases.

## 26.12., 10:03 : phrases d'entraînement ma-f*
- wily-examen/SAETZE-TRAIN-MA-1-1226.tsv : 1777 phrases neuves, les 36 classes ma-f*, au moins 46 par classe (courtes, longues avec détour, téléphone, dialecte ou accent, voisines sous leur vraie classe). Aucune liste d'examen ouverte. Les phrases déjà connues de l'entraînement ou du banc des Redeweisen sont retirées.

## 26.12., 12:05 : fb6948d4811, app Mitarbeiter, le lecteur avant ce que Wily devine
- Un fichier à moi : `voll1224/maLeser1226.js`, derrière la clé de Z0 `josan:wily_leser_vorn_1226` (éteinte = comme aujourd'hui). `lesarten()` dans trainiert1225.js donne les lectures ; un seul appel dans AssistentFrage.jsx et dans `_lies1225.js`.
- Mesure sur les 1 777 questions ma-f* (jamais vues par le lecteur au moment de la mesure), clé éteinte → allumée : direct 619 → 970, par bouton 145 → 348, « ce n'est pas ton domaine / je ne connais pas » 127 → 22, cartes fausses 182 → 148 (4 nouvelles : « Kennzeichen bitte », deux « zwischen den Jahren/Feiertagen », « Zahnarzt … Vormittag »), 1 perdue (« Ist meine Schulung verschoben worden? » répond sur la Schicht).
- 274 ordres du banc Mitarbeiter : aucune bonne carte directe perdue ; plusieurs s'ouvrent maintenant sans passer par « Nachricht an die Disposition ».
- Le jour dit reste : « Welcher Sakra ist morgen bei uns? » répond pour demain.
- Rejoué dans l'app construite (schicht), captures relues.
- Reste, pour MA-3 (garde de sécurité, je n'y touche pas) : fausses alarmes « geht weg, 112 » sur « Was wollt'ch'n grade von dir? », « Löppt bi mi bald wat af? », « Hilfe mit App », « Fallen die Prämien für Nacht und Feiertag zusammen », « liegt da noch ein zettel für mich zum unterschreiben ».
- Reste chez moi : « fehlt/verloren » ouvre encore le texte de la Materialwirtschaft (« den Faden verloren ») ; environ 40 « Meinst du » sans lecture sûre.
