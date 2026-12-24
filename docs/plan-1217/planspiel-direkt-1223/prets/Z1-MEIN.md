# Z1-MEIN · Mein digitaler Zwilling

**PRÊT · Première ouverture de la ville et de « Mein Überblick »** · `c4/h98-erste-oeffnung-app-1224` @ 9d5144ffccd16aa1db26260a06b46effb168223e · 24.12 · contient `c4/h98-naechste-1224` @ 27ec79023e6, `c4/h98-erste-oeffnung-1224` (SRV2) @ 0cc8e990558 et 7c865b7a2a0. De moi : aucune migration ; de SRV2 : 667000. Clé neuve `planspiel:vorbereiten_1224` (fiche dans docs/schalter).

- **Préparer au repos** : un compte sans lecture gardée la calcule une fois, 12 s après le démarrage, sur n'importe quelle page du bureau. D'abord « Mein Überblick », puis la ville. Quelqu'un ouvre au milieu : il reprend le calcul en route.
- **Catalogue de SRV2 reçu d'avance**, seulement pour qui la ville est ouverte.
- **Un seul plan** : trois demandes à `plan_wochen_lesen` (15, 26 et 3 semaines) deviennent une, partie en premier.
- **Documents** : « Mein Überblick » lit les têtes, plus la ligne entière. Avec `perf:start_lesen_1223` (Z5), la ville ne redemande que ce qui a changé. **Cette clé est à allumer** : sans elle, la liste des têtes descend en entier à chaque fois.
- Mesuré au banc (Direction, 360 px, 0,3 s par trajet, données inventées) : ville 5,6 s sans préparation, 0,6 s avec. Pas mesuré en production.
- **Point « première image d'abord » : essayé, pas livré.** Retenir 26 petites lectures jusqu'à ce que les autres soient là ne gagne rien (9,1 à 11,3 s avant, 9,2 à 10,5 s après, serveur ralenti exprès). La première image a besoin de presque tout, parce que le Teil `quellen` lit presque tout d'un coup. Il faudrait le couper en deux.
- Ligne facultative pour COORD2 dans `einstieg/Direkt.jsx`, à la place de l'appel à `vorlesen` : `await (await import("../vorbereiten/stadt.js")).stadtVorbereiten({ profil, gelesen })`. La lecture d'avance se range alors aussi.

**PRÊT · « wird gelesen … » ne reste plus** · `c4/h98-ueberblick-1224` @ 7c865b7a2a0ee4073c4f831607888156e7f77ecc · 24.12 · refus, réseau tombé, serveur sans réponse, relecture tombée : le nombre mesuré par l'appareil reste, un essai par minute ensuite. Dedans aussi : Material dit « für dein Profil nicht sichtbar » (8edf96d058e), le nombre ne recule plus (64f83a8e677).
- Limite : si un autre poste a mesuré zéro « Fehlende Rechnungen », Material lit encore « nicht gelesen ». Il faudrait un signal du serveur.

**PRÊT · Ordre du Chef, 19:40 : la page n'est plus encombrée** · `c4/h98-mein-platz-1223` @ a7ea80f8b1274ac980cee618c8775ee8bffb3407 · 23.12 · contient `c4/h98-zeile-1223` @ 9bdb8c6354b (Z0, avec h98-konto). Aucune migration, aucune clé nouvelle ; `zwilling:nach_planspiel_1223` éteinte : comme hier.

- La liste est la page, une ligne par chose. Toucher la ligne ouvre la feuille avec l'ancienne carte entière.
- Dessous, une ligne fermée par partie, son nombre à droite : heute getan, als Nächstes, Vorschläge, Nach Thema, Entscheidungen, Alle Funktionen, « Mehr zu dieser Seite » (heure, Vertretung, ce qui n'est pas lu). « 2 Teile nicht gelesen » se voit sans ouvrir.
- « Ist das schon passiert? » : une ligne aussi, les deux boutons dedans.

| 360 × 780, app montée, données inventées | Hauteur avant → après | Choses visibles sans défiler | Mots de la page au premier écran |
|---|---|---|---|
| Geschäftsführung | 3368 → 1088 | 2 → 9 | 79 → 124 |
| Einsatzleitung | 1835 → 695 | 2 → 5 (toutes) | 79 → 79 |
| Qualitätsmanagement | 1983 → 779 | 2 → 5 (toutes) | 90 → 105 |
| Fuhrpark | 1863 → 715 | 2 → 5 (toutes) | 81 → 100 |

Où les mots au premier écran augmentent, c'est que plus de choses y tiennent. Par chose visible, la Geschäftsführung passe d'environ 40 mots à 14.
- Même liste, même ordre. 18 boutons cliqués avant et après (Geschäftsführung, Fuhrpark, Einsatzleitung) : 18 fois le même endroit. Aucune phrase de l'ancienne carte ne manque dans la feuille (ces 18 clics : version juste avant la dernière réunion de la « Zeile »). Console propre. 371 essais du module verts ; suite entière pas jouée. Mode sombre à 360 et 1440 : liste, parties ouvertes et feuille, aucun texte sous le contraste 4,5.
- Image : `compte4/captures/zwilling-1223/Z1-mein-platz-vorher-nachher.jpg` (avant, après, feuille, Einsatzleitung).
- **Défaut trouvé et corrigé dans la feuille de Z0** (`kern/blattWeg.js`, commit 20b3939c672) : après une feuille fermée puis un bouton, un lien de l'app vers « Mein Zwilling » renvoyait à l'écran d'avant. Joué avant (faux) et après (juste).
- **Défaut corrigé (a7ea80f8b12)** : un profil sans Leistungsnachweise restait pour toujours sur « wird geladen … Fehlende Rechnungen », sans total, dès qu'un autre profil avait mesuré les Rechnungen. Il lit maintenant « für dein Profil nicht sichtbar » et voit son total. Aucun droit changé.
- **Réunion avec la version premium, faite** : `c4/z1-platz-gesamt-1223` @ 7067da51261effb51fa112d2de382b9a1d810eaa, sur `c4/app-gesamt-1223`. La liste d'abord ; les nombres par urgence, la recherche et le Lohn dessous ; la phrase de la situation dans « Mehr zu dieser Seite » ; chez la Lohnbuchhaltung, le Lohn reste en haut. À poser sur la tête d'A3 (`c4/next-h99-1223`) quand elle est là.
- À trancher (Z0) : dans la feuille, la même chose dit « Zuständig ist Einsatzleitung » et « dran: Geschäftsführung ».

**PRÊT POUR LA RÉUNION · Qui décide (reste de C2-ROLLEN16)** · `c4/z1-entscheidet-1223` @ 1fc809d9af85b18231bb631edd9cb81996bb31f7 · 23.12 · contient `c4/app-gesamt-1223`, `c4/h98-mein-1223` et la version premium (eb0af02c74c). Aucune migration, aucune clé nouvelle.

- « Mein digitaler Zwilling » lit `darf_entscheiden` et `entscheidet` (migration 20261223662000). Qui ne décide pas lit « Das entscheidet: … », sans bouton, et l'ordre passe chez « Noch offen bei anderen im Büro ».
- Groupe mêlé : « Alle verwerfen » ouvre d'abord la liste, dit « Davon entscheidest du 3 Vorschläge. Die anderen bleiben, wie sie sind. » et n'envoie que ceux-là.
- Champs absents (`zwilling:ja_nur_zustaendige_1223` éteinte, ou migration pas posée) : comme hier.
- Joué dans l'app montée, 360 px, réunie avec `c2/rattrapage-1223`, données inventées : Statistik (clé éteinte, puis allumée), Fuhrpark, son remplaçant Material, Geschäftsführung. Trois ordres rejetés, les deux des autres intacts en base. Console propre. Image : `compte4/captures/zwilling-1223/Z1-wer-entscheidet.jpg` (hier, clé allumée, question).
- **Trou au serveur, à fermer par COORD2 avant d'allumer la clé** : `zwilling_auftrag_unklar_klaeren` (20261223211000) ne passe pas par la garde de 662000. Prouvé au banc : clé allumée, la Statistik fait repartir un ordre du Fuhrpark. Migration écrite, pas posée : `prets/20261223662100_zwilling_unklar_nur_zustaendige_1223.sql` (après 211000 et 662000), retour à côté, à passer avant le retour de 662000. Banc `prets/Z1-UNKLAR-BANK.mjs` tout vert : clé éteinte, 64 réponses comme hier ; allumée, 64 jugements justes ; retour mot pour mot.
- **« Rückgängig » n'était pas gardé non plus** (prouvé au banc : la Statistik annule un ordre du Fuhrpark, clé allumée). `prets/20261223662200_zwilling_rueckgaengig_nur_zustaendige_1223.sql`, après 662000, pas posée ; retour à côté, avant le retour de 662000. Même règle que Ja et Nein ; en plus, qui a décidé l'ordre lui-même peut l'annuler, et le dossier le sien. La ligne porte `darf_rueckgaengig` et `entscheidet`. Banc `prets/Z1-RUECK-BANK.mjs` vert : 192 réponses comme hier clé éteinte, 192 jugements justes allumée. Mon écran le lit (dernier commit de la branche).
- Tous les gestes sur un ordre, relus dans la base du banc : Ja, Nein, Einspruch (Stopp d'un ordre), « Vorschlag übernehmen », « Noch einmal » et « Verwerfen » d'un échec passent par la garde de 662000. Arrêter un Bereich a sa propre garde (Geschäftsführung, Administrator). Reporter un ordre : aucune fonction n'existe.
- Reste ouvert, exprès : réserver, exécuter et marquer « erledigt » un ordre déjà décidé, et le passage automatique du niveau 3 au niveau 4 (`zwilling_auftraege_heben`), se font par n'importe quel poste du bureau. Les garder arrêterait le battement automatique.
- `ZwillingAuftraege.jsx`, `AntwortEmpfang.jsx`, `V2Ausfuehrung.jsx` (COORD2) ne lisent pas encore `darf_rueckgaengig` : le bouton y reste, et le serveur refuse avant toute écriture, tant que `fix:vernetzung_rueckgaengig_1218` est allumée. Si elle est éteinte, l'app défait d'abord et demande après.

**PRÊT · Trois corrections h98** · `c4/h98-mein-1223` @ 1d76f9f07eba : « Eilig bei anderen » avant « Das siehst du mit », aucun code de fonction dans les phrases, le bouton « Alle ansehen » compte les cartes. Réunion avec la version premium, conflit résolu : `c4/z1-info-1223` @ eb0af02c74c.

**PRÊT POUR LA RÉUNION · Droits du Planspiel** · `c4/z1-rechte-1223` @ 3500d32d183 · 23.12 · clé `planspiel:rechte_1223` seulement (éteinte : comme hier), aucune migration nouvelle.

COORD2 porte déjà les gestes, le catalogue et l'envoi des droits à la page (`c2/rattrapage-1223`). Je lui ai laissé ces fichiers. Ici : Steuerpult, moteur du Netz, Stopp, onglet « Einstellen », Regelkreis, « Was wäre wenn », lectures ouvertes au bureau.

**1. Vu dans l'app montée, 360 px, clé allumée, `c2/rattrapage-1223` + ma branche + mon patch, les 15 profils du bureau**

| Profil | Lit la page | Übernehmen | Fristen, Vertretung | Ziele, Selbstständigkeit |
|---|---|---|---|---|
| Administrator | oui | oui | règle | règle |
| Geschäftsführung | oui | oui | règle | « Nur ansehen. Freigeben kann der Administrator. », aucun bouton |
| Einsatzleitung | oui, sauf 4 blocs | oui | règle | la phrase, aucun bouton |
| Les 12 autres | oui, sauf 4 blocs | non | la phrase, aucun bouton | la phrase, aucun bouton |

- **Sans `c2/rattrapage-1223`, la clé ne doit pas être allumée** : la page ne reçoit pas les droits, et la Geschäftsführung garde des réglages que le serveur refuse.
- **« Chacun lit toute la page » n'est pas encore vrai pour 13 profils.** Quatre blocs disent « für dein Profil nicht sichtbar » : Abläufe, Einstellungen des Netzes, Frühere Änderungen, Uhr und Aufträge. De 285 Regeln und Fristen, ils en voient 33. C'est le serveur qui refuse (liste au point 3).
- La Lohnbuchhaltung ne voit pas la liste des réglages (« Lohn stellst du im Lohnbereich ein »). À confirmer : voulu ou non ?
- Pas joué : enregistrer vraiment un réglage dans cette page, et le bouton « Übernehmen » d'une Simulation. J'ai lu les droits et les boutons.

**2. La phrase**
- La même partout dans mes fichiers.
- `Z1-RECHTE-REST.patch` (pour COORD2, à poser sur `c2/rattrapage-1223` réuni avec ma branche ; 6 fichiers) : le Stopp de la page dit encore « nur die Geschäftsführung » ; « Wieder starten » s'y ouvre à la Geschäftsführung, que le serveur refuse ; dans l'Autopilot de la ville, l'Administrator est refusé par l'écran alors que le serveur dit oui. Essayé sur la réunion : 478 tests verts.
- Reste dans la page (sources de COORD2, onglet Überblick) : « Einstellen kann die Geschäftsführung oder der Administrator. » et « In der App setzt die Geschäftsführung diese Werte selbst. »
- À trancher : COORD2 a trois phrases (« Nur ansehen … », « Soll, Abläufe und Motoren stellt nur der Administrator ein. », « Das stellt nur der Administrator ein. »). Les deux dernières disent la même chose que le serveur. Je n'y ai pas touché.

**3. Le serveur refuse-t-il ce que l'écran cache ? Oui.**
- 56 fonctions × 16 profils, sur le banc (vraies migrations, données inventées) : tout est vert. Soll, Abläufe, Schutzregler, moteurs (49) : Administrator seul. Fristen, Vertretung, Zuständigkeiten (5) et Szenarien (2) : aussi Geschäftsführung et Einsatzleitung. Clé éteinte : 1136 réponses identiques à hier.
- **Écritures sans la garde des droits, encore ouvertes à la Geschäftsführung.** À trancher : réglage de fond, ou décision de tous les jours ?

| Fonction | Ce qu'elle fait |
|---|---|
| `tagesbericht_draht_entscheiden` | autoriser une Verbindung |
| `netz_leitung_entscheiden` | décider une ligne du Netz |
| `netz_pause_fragt_setzen` | la question de la Pause du moteur |
| `netz_motor_entscheiden` | décider une proposition du moteur (aucun écran ne l'appelle) |
| `tagesbericht_stamm_schreiben`, `tagesbericht_frist_schreiben` | Stamm et Fristen du Tagesbericht |

- **Lectures refusées aux 13 autres profils :** `tagesbericht_ablaeufe_lesen`, `netz_steuerung_versionen`, `netz_eskalation_lesen`, `netz_leitung_lesen`, `netz_motor_lesen`, `netz_verteilung_lesen`, `netz_profil_verteilung_lesen`, `zwilling_dossier_lesen`, `planspiel_regler_zahlen`, `planspiel_motoren_lesen_1223`, `v2_selbst_faelle`, `planspiel_fassung_fakten`. Pour que chacun lise tout, il faut les ouvrir au droit `planspiel.lesen`. Travail du serveur ; attention à `zwilling_dossier_lesen`, qui peut nommer des personnes.

**4. BLOQUANT POUR UNE BASE NEUVE (COORD2)** : sur `c2/rattrapage-1223`, `20261223160000` (droits) passe avant `20261223213000` (Stopp), qui s'arrête : « zwilling_bereich_stopp_aufheben porte un corps inconnu ». Dans l'autre ordre, tout passe. Il faut donc poser 213000 avant 160000, ou donner à 160000 un numéro plus grand. Vérifier ce qui est déjà en production.

**5. Fermé au passage** : ma réunion locale portait des marques de conflit dans `fichenIndex.json` ; réparé avant de pousser.

**Tests :** 12467 verts, 16 rouges, les mêmes 16 sur la tête sans mon lot ; après avoir rendu les fichiers à COORD2, 3618 verts, 0 rouge. Suite complète : pas jouée.

---

**PRÊT POUR LA RÉUNION · Info et Lohn** · `c4/z1-info-1223` @ 27442d4def5 · 23.12 · clé `zwilling:nach_planspiel_1223` seulement (éteinte : comme hier), aucune migration nouvelle. Socle 20 dedans (f6dfbcd9bf3).

**1. Les appels de la première ouverture** (app montée, page et Worker comptés ensemble)

| Profil | Socle 16 | Maintenant |
|---|---|---|
| Direktion | 74 | 57 |
| QM | 59 | 50 |
| Einsatzleitung, Fuhrpark | 53 | 44 |
| Lohn | 50 | 41 |

- D'où ils viennent : 5 de l'écran (la file, la liste gardée, le miroir, le rangement, le tampon de la Verteilung) ; tout le reste du calcul des cas dans le Worker.
- Enlevé : la question « quelle version ? » pour une clé que le Worker vient de lire ; dix clés de plus dans la lecture groupée.
- FAELLE et DRAN identiques, ancien contre nouveau : 0 valeur différente chez les cinq profils. Pour la Direktion : trois paires jouées de suite, après une première paire faussée par une Schicht finie à 15:00 entre les deux essais.
- **Le but de 16 n'est PAS atteint.** Le reste, ce sont une trentaine de fonctions différentes, lues une fois chacune. Pour descendre : une seule fonction du serveur qui les réunit, ou moins de sources dans le calcul (travail de Z0 ou SRV2).
- **Première carte : pas une seconde à froid.** Sans liste gardée, environ 4 à 5 s chez l'Einsatzleitung et le Lohn dans cet essai (attente du banc comprise), pareil avant et après. Avec une liste gardée : 0,8 à 0,9 s.

**2. INFO-STANDARD, l'écran**
- La situation en une phrase : « 6 Sachen brauchen dich heute. Nächste Frist: heute. 2 Sachen liegen bei anderen. »
- Un nombre par urgence : Passiert gerade, Heute zu klären, Diese Woche, Später oder ohne Termin. Le toucher ouvre ces lignes, et seulement elles.
- « Alle ansehen » : un titre et un compte par groupe ; plus de 12 lignes : une recherche en haut. Le bouton disait « 13 Fälle » et ouvrait 8 cartes ; il dit « 8 Karten ».
- Nombre = liste, vérifié en cliquant : 5 profils, à 390, 360 sombre et 1440, tous égaux.
- Clics jusqu'à la liste d'une urgence : 1 (avant : impossible, il fallait lire toute la liste).

**3. « Zwilling · Lohn »** (trouvé par A5)
- Pas encore contrôlé dans cette session : « nicht gemessen », et un bouton qui ouvre la Prüfung. Plus jamais « 0, ruhig ».
- Contrôlé : « Dezember 2026: 131 schwere Punkte verhindern den Abschluss », le même nombre que le Prüfassistent. Dit aussi dans Mein Zwilling, en haut pour la Lohnbuchhaltung.
- Seulement un nombre et un mois, en mémoire de la session, par compte. Sans point grave, il dit les points encore ouverts (orange). Aucun nom, aucun montant. Aucun calcul de paie touché : l'écran de la paie dit le nombre qu'il affiche déjà.
- Limite : le nombre n'existe qu'après l'ouverture du Lohn. Le dire dès le matin demande que le serveur le calcule.

**4. PREMIUM** : une ligne fine, plus de boîtes en pointillé, un seul bouton plein. Planche : `compte4/captures/zwilling-1223/Z1-info-vorher-nachher.jpg`. C'est au Chef de dire si c'est beau.

**5. Preuve du § 6 : les lignes elles-mêmes n'ont pas changé.** Dix cartes au hasard sur 36 : 42 réponses sur 70. Was 10, wen und wie viele 3, bis wann 9, warum 0, Folge 10, was tun und wer 10, woher 0. La ligne est chez Z0, je lui ai envoyé ce qui manque.

**Tests :** 6389 verts ; après correction, les rouges restants sont tous déjà sur le socle sans mon lot. Suite complète : pas jouée.

---

**PRÊT POUR LA RÉUNION · quatre yeux joués dans l'app** · `c4/z1-tete-1223` @ 39b258d8ad8 · 23.12 · aucune clé, aucune nouvelle migration (20261223462000 reste à poser). Partie de la tête Zwilling @ 6b01803a7a9.

- **Aucun faux zéro, aucun total qui bouge** : pas de nombre tant que les cartes ou une partie des lectures manquent.
- **`unteransicht`** transmis à `gesteOeffnen` (copie exacte d'A2, 26edf5c1cde). L'onglet du LN ne s'ouvre qu'avec sa ligne d'`App.jsx` : pas vu dans l'app.
- **Quatre yeux, app montée, 360 px, geste « Aufgabe prüfen »**

| Cas | Résultat |
|---|---|
| Ja sur l'Aufgabe d'un autre | geprüft, au nom de la personne |
| Ja sur sa propre Aufgabe | « Wer eine Aufgabe gemeldet hat, prüft sie nicht selbst » ; rien d'écrit, l'ordre reste ouvert pour une autre personne |
| Ja donné, page fermée, même personne plus tard | exécuté à son nom |
| Ja donné par une autre personne | rien d'écrit, l'ordre attend |
| Aucune personne connue | refusé : « Diese Prüfung braucht eine Person, die Ja sagt … » |

- **Deux défauts trouvés en cliquant, corrigés :** la phrase du refus était remplacée par « Nicht gelungen » ; un Ja sur son propre travail usait l'ordre. La ligne dit maintenant le titre de l'Aufgabe.
- **POUR COORD2, `laufTakt1221.js`, pas touché :** à l'ouverture, le premier passage des ordres ne part pas. La carte des clés arrive avant que l'app sache qui est connecté ; avec `fix:auftrag_nur_buero_1222` allumée, le passage est sauté, et le suivant part à 5 min environ (mesuré : 291 s la carte, 312 s les ordres). Une session plus courte n'exécute aucun ordre dû.
- **Relevés des Abläufe** : dissection réancrée sur P3, P4 et h96i ; `ablaeufe-v2-1216` vert. Restent 4 rouges dans `tests/ablaeufe-1216` (preuves de lecture intégrale), déjà rouges avant.
- **Tests :** grande série UTC 12755 verts ; ses 8 rouges : 4 anciens, 4 dus aux lignes déplacées. Après correction, séries ciblées : 5803 et 3260 verts, il ne reste que les 4 anciens. Berlin 652 verts. Suite complète : pas jouée.

---

**CONTENU DANS LE SHA CI-DESSUS** · `c4/z1-tete-1223` @ beada3bd6c9 · 23.12 · aucune clé.

Partie de c4/zwilling-smart-tete-1223 @ dec4af9e6d6 (descend de 0c8c3f479e9, socle 11 dedans). Contient tout le lot ci-dessous (quatre yeux et R14, bandeau, Stopp) et P3 c4a45c68277. **Migration à poser par COORD2 :** 20261223462000.

**Socle 11 dans mon écran**
- Une carte montrée garde sa place ; le neuf se compte dessous, avec « neue anzeigen ».
- Premier calcul sans carte sûre : « Deine Fälle werden geladen … », jamais « 0 von 7 ».
- « Alle ansehen » montre `liste.karten` : ce qui est à un autre et se répète tient en une ligne. Le compteur dit « 5 von 8 Karten » ; le bouton garde le vrai nombre de Fälle.
- Un autre écran s'ouvre en haut, aussi depuis la carte de la Lage. Le saut est immédiat : l'app défile en douceur, une remise à zéro simple partait en animation.

**R14 (Ja, page fermée, reprise ailleurs) : fermé.** Un geste ordinaire repris par un autre poste porte le nom de la personne du Ja. Une validation à quatre yeux n'y est pas exécutée : elle attend la session de cette personne. Bancs ②, ③, ⑦ de `vier-augen-1223.test.js`.

**App montée**, 360 x 780, 8 profils : rien ne déborde, premier bouton entre 353 et 511 px. Depuis le bas de page (771, 1175 et 1871 px), l'écran ouvert est à 0. « Zurück » d'un Ablauf ramène à la carte.

**À VOIR AVEC Z0 : la première ouverture est plus lente.** Sans ralentir le processeur, première carte après 1,6 s (QM), 1,7 s (Einsatzleiter), 2,8 à 3,4 s (direction) ; au lot 7 : 0,15 à 0,27 s. Le socle 11 attend le premier calcul avant de montrer ce qui n'est pas sûrement à la personne. Deuxième ouverture : 0,04 s. Le but de 2 s n'est donc pas tenu chez la direction, et ce n'est pas mesuré à processeur x4.

**Tests :** UTC 14363 verts, 2 échecs attendus, 3 rouges (`ablaeufe-v2-1216.test.js`, les mêmes que ci-dessous). Berlin 617 verts, 1 échec attendu. **Pas vu dans l'app :** le bouton « neue anzeigen » (aucun cas neuf n'est arrivé pendant l'essai ; prouvé par banc). Suite complète : pas jouée.

---

**CONTENU DANS LE SHA CI-DESSUS · quatre yeux, bandeau, Stopp** · 23.12 · aucune clé.

| Branche | Sha | Contenu |
|---|---|---|
| `c4/app-ln-wer-1223` | 15100b3cd2d | points 1 et 2 : bandeau, quatre yeux. Remplace 09ecd87498e |
| `c4/zwilling-neu-mein-1223` | c6ad3adc24a | point 3 : ma page et le Stopp de Z2 (56c5a2ce48d dedans). Toujours seulement avec Z3 |
| `c4/z1-reunion-1223` | fc5b69e33b5 | les deux réunies, avec P3 à jour (c4a45c68277) : à prendre comme modèle pour les conflits |

**Migration à poser par COORD2 :** `20261223462000_vernetzung_wer_hat_ja_gesagt.sql`, avec son retour. Un ordre dit le nom de la personne du Ja, et « c'est moi » ; niveau 3 seulement ; ni identifiant ni adresse. Pas posée : un ordre à quatre yeux fini hors de la session du Ja est refusé avec une phrase ; le reste marche comme avant.

**Ce qui change**
- **Quatre yeux.** Quatre familles de gestes valident le travail d'un autre : heures de bureau (jour et mois), Aufgabe, dossier de Projektierung. Elles ne comptent que dans la session de la personne qui a dit Ja. Ailleurs l'ordre attend : « Diese Prüfung wartet auf die Person, die Ja gesagt hat. » Sans personne connue : « Diese Prüfung braucht eine Person, die Ja sagt. Nichts geprüft: bitte selbst prüfen. » Jamais seules : niveau 3 au plus. La porte des heures refuse aussi « Zwilling ».
- **Deuxième contrôle contourné, trouvé en chemin :** l'Endabnahme d'une Aufgabe (« Wer eine Aufgabe gemeldet hat, prüft sie nicht selbst »). Fermé aussi. À compter en production, comme les heures.
- **Bandeau.** « Rückgängig » nomme la personne. L'action qui part seule à l'ouverture de l'écran reste « Zwilling », car personne n'a cliqué ; `details.sitzung` dit chez qui.
- **Stopp.** « angehalten, bis der Bereich wieder startet », aussi pour un ordre encore dans son délai. Une partie seulement : « davon 1 angehalten ». Stopp pas lu : l'écran le dit et ne promet plus « gleich ». La lecture du Stopp ne part que s'il y a de tels ordres.
- **« Alle ausführen »** continue avec les autres et compte à part les Ja gardés. Ton neutre aussi quand un autre poste a pris l'ordre.

**À la réunion, attention**
1. `ausfuehren.js` : git laisse **sans conflit** deux lignes `reservieren`, l'ancienne de P3 et celle de Z5. Garder `zwilling_auftrag_einmal_reservieren`. La migration 20261223420000 a été abandonnée par P3 ; la branche de P4 la porte encore : ne pas la poser.
2. `projekteLos1223.js` (P3) écrivait « Zwilling » en dur : corrigé dans la réunion.
3. `steuerung/beginn.js` (Z2) : cinq déclencheurs de P3 y manquaient : ajoutés dans la réunion.

**App montée**, 360 x 780, base inventée, sur ma branche et sur la réunion : trois ordres, un Bereich arrêté, « Alle ausführen » : 1 exécuté, 2 gardés, l'écran le dit, rien ne déborde. Elle a montré un défaut de ma migration, corrigé : un compte du bureau sans nom rendait « personne ».

**Tests**
- `c4/app-ln-wer-1223` : UTC 10954 verts, Berlin 380 verts. Ensuite, seuls la migration et son banc ont changé.
- `c4/zwilling-neu-mein-1223` : `zwillingNeu` et un banc de `lib/vernetzung`, UTC, 213 verts et l'échec attendu.
- Réunion : dernière série UTC, 6014 verts, l'échec attendu, **3 rouges** dans `ablaeufe-v2-1216.test.js` (relevé des gestes à réassembler) : 2 sont déjà rouges sur P3 seule, le troisième est un numéro de ligne cité, décalé par la réunion. Pas corrigés.

**Pas fait :** la suite complète. Les bancs PGlite du dépôt sont exclus et je ne les ai pas lancés : le cas ajouté à `ausfuehrer-v5-pglite` n'a donc jamais tourné ; la migration a été vérifiée à part, dans une base jetable sans migration de paie. Vier Augen : prouvé par bancs, pas cliqué dans l'app. L'exécution après « Wieder starten » (passage toutes les 5 minutes) n'a pas été attendue : preuve chez Z2.

---

**REMPLACÉ PAR LE LOT CI-DESSUS · la trace nomme la personne** · `c4/app-ln-wer-1223` @ 09ecd87498e, partie de c4/app-ln-auto-1223 @ 7ece663f0a6 · aucune migration, aucune clé.
- **Constat :** le défaut n'était pas propre au LN. Les 12 fichiers de gestes (LN, plan, paie, projets, parc, notes…) écrivaient tous « Zwilling » comme auteur.
- **Maintenant :** un Ja et un « Rückgängig » écrivent le nom de la personne. « über Mein digitaler Zwilling » est dans le motif, pour les gestes dont le motif est écrit au moment d'agir (le LN en fait partie). Un ordre parti seul après son délai reste « Zwilling ».
- **Pourquoi le nom seul, sans ajout :** le contrôle à quatre yeux des heures de bureau compare les noms. Avec « Zwilling », une personne pouvait valider ses propres heures en passant par un ordre. Cette voie est fermée. Pas cherché si c'est arrivé en production.
- **App montée**, avec ma page : la décision du LN porte le nom du compte et « über Mein digitaler Zwilling ».
- **Tests :** UTC, `lib/vernetzung`, `lohn`, `projekte`, `ln`, `antraege` : 7776 verts. Berlin : `lib/vernetzung`, p3, b55 verts.
- **Limites :** si l'appareil s'arrête entre le Ja et l'exécution, un autre poste termine et écrit « Zwilling » ; `entschieden_von` dans l'ordre garde la personne. Pour la paie, le motif reste « Vorschlag des Zwillings » : il est écrit dans l'ordre avant le Ja. Les traces déjà écrites ne changent pas.
- Les actions des bandeaux (`bandHandeln.js`) ont aussi « Zwilling » par défaut : pas touchées, pas vérifiées.
- À la réunion avec ma branche : 3 conflits, dans deux listes de bancs et `ausfuehrer-v5-pglite.test.js` ; pas dans l'app.

---

**À POSER SEULEMENT AVEC Z3 · lot 8, le dernier** · même branche @ 43efd7e772d · contient le lot 7 et Z3 ee50568a70b, dont la fiche dit encore « pas à poser ». Pour poser sans Z3 : prendre le lot 7, d862a63146a.
- **Un choix entre plusieurs Wege s'ouvre depuis sa carte**, avec le dossier de Z3 (`EntscheidungDossier`). Il prend les cas que le calcul partagé de Z0 tient déjà : aucune lecture de plus. « Zurück » ramène à la même hauteur (395 px avant et après).
- Seulement si `planspiel:fassung_geste_1223` est allumée ; elle est éteinte en production. Éteinte : la carte ouvre le plan, comme au lot 7 (vérifié).
- App montée, Einsatzleiter, 360 : dossier en 0,14 et 0,15 s, rien ne déborde, « Diesen Weg nehmen » ouvre la feuille « Übernehmen ». Avant le Ja, le plan n'est pas touché ; seuls deux magasins de rappels de l'app ont changé (`state:notifv2`, `state:aufgabenerinnerung`), leur déclencheur n'est pas cherché.
- **Pas essayé depuis ma page :** le Ja final dans cette feuille ; le dossier chez la direction.
- Tests : UTC, `zwillingNeu`, `zwillingMa`, `planspielFassung`, `koordination`, ancres : 2191 verts et l'échec attendu. Berlin : `zwillingNeu` vert, même échec attendu.
- Image : `z1-lot8-dossier.jpg`.

---

**PRÊT POUR LA RÉUNION (réception à faire) · lot 7** · `c4/zwilling-neu-mein-1223` @ d862a63146a · contient la base 3ad4ba9ac80, Z0 757f5d41314 (ses versions de `kern/`), Z3 26d8332e3b8, Z4 81b5c957bc4, Z5 79e65420632 · clé `zwilling:nach_planspiel_1223`, éteinte · aucune migration de moi.

**Ce qui change, clé allumée**
- **La réponse à un geste s'écrit à côté du bouton touché.** Si la ligne a disparu parce que c'est fait, la réponse prend sa place. Vaut pour les cartes, « Rückgängig », les groupes, les ordres un par un, les ordres « unklar » et la carte de la Lage.
- **Ordres « unklar »** (Z5) : « Ist das schon passiert? », sur quoi, où vérifier, puis « Ist erledigt » ou « Noch einmal ausführen ». Une seule réponse gagne.
- **Question avant le Ja** (`vorJa`, P4) : un tel geste n'a jamais de « Alle ausführen ». Le refus et « Abbrechen » disent leur phrase.
- **Un LN se nomme** par sa Baustelle, son numéro et sa période.
- **Chaque nombre a son mot** (« 30 Vorschläge, noch offen », « 5 von 13 Fällen », « Stand 10:50 Uhr »).
- **Un ordre arrive au bon métier.** Les ordres portent l'id du code (`D4.phasec.lnBuero`), `jumeau_katalog_1216` porte `d4_phasec_ln_buero`. La lecture de Z5 ne trouvait donc aucun métier : sauf pour la direction, tout tombait sous « Bei anderen ». Corrigé dans l'écran par une table tirée de `KATALOG.json` (14 Ko, chargée à part, `scripts/zwilling-neu-1223/zustaendig-bauen.mjs`).

**Joué dans l'app montée** (base inventée, clés H96, 360 × 780, base relue après chaque geste)

| | Résultat |
|---|---|
| LN de P4, sur un arbre d'essai avec c4/app-ln-auto-1223 @ f04718568b7 | visible en haut des Vorschläge pour la direction et le LN-Büro ; sous « bei anderen » pour le Fuhrpark |
| LN sans signature du bureau | « Das LN-Management hat noch nicht unterschrieben: nichts freigegeben. », rien d'écrit |
| LN signé | la boîte s'ouvre ; « Abbrechen » n'écrit rien ; « Jetzt freigeben » libère ce LN, et lui seul |
| « Alle ausführen » 3 ordres, « Rückgängig » 1, « Alle verwerfen » 30 | justes dans la base |
| Réseau coupé | rien d'écrit, l'écran le dit ; il se relit seul 1,4 s après le retour |
| « unklar » : erledigt, noch einmal, déjà répondu ailleurs | justes ; « noch einmal » exécute une fois |
| 8 profils (direction, Einsatzleiter, LN-Büro, QM, Fuhrpark, Projektmanager, Verwaltung, Unterkunft) | premier bouton entre 377 et 446 px, contenu en 0,15 à 0,27 s, rien ne déborde |

**Clé éteinte, ordres qui attendent un Ja (rien changé).** `MeinZwilling.jsx:154` : si `zwilling:mein_fokus_1208` est allumée, l'écran « Fokus » sort avant `MeinZwillingD1`, le seul à monter `ZwillingAuftraege`. Un ordre `wartet_ja` n'y a donc aucun bouton. Il faudrait ajouter dans `MeinZwillingFokus.jsx`, ligne 212, à côté de `zusatz` : `ausfuehrerAn() && !zwillingNeuAn() ? <ZwillingAuftraege /> : null`. Cela change l'écran d'aujourd'hui : décision du Chef, ou allumer la clé neuve.

**Tests :** UTC, `zwillingNeu`, `zwillingMa`, `maHeute`, `ma-design`, mz, einstieg, ancres, `zwillingRegler/vernetzung`, bancs `zwilling-*-1223` : 770 verts, 1 échec attendu, 1 sauté. Berlin, `zwillingNeu` et `zwillingMa` : 204 verts, le même échec attendu. `tagesbericht` : 3129 verts, 1 sauté. Après ces séries, un seul mot du titre a été raccourci ; `mein` et les ancres rejoués : 52 verts et l'échec attendu. ESLint propre.

**Pas fait**
1. La suite complète du dépôt.
2. La réunion avec P4 n'a été qu'un essai jeté : 3 conflits, dans deux listes de bancs et `ausfuehrer-v5-pglite.test.js`, pas dans l'app.
3. Les blocages de plus de 200 ms à processeur ×4 viennent du calcul en arrière-plan de Z0 (Worker de C2) ; pas remesurés dans ce lot.
4. « Heute für dich getan » n'existe pas chez le Mitarbeiter : aucune lecture ne lui est ouverte.
5. L'échec attendu : deux sessions exécutent un ordre deux fois tant que COORD2 n'appelle pas la réservation (`Z5-SERVER-einmal-p3.diff`).

**Pour les autres**
- **Z5 :** même défaut d'id dans `zwilling_schirm_getan_heute` : `fuer_dich` compte zéro, et « les miens d'abord » dans les 50 lignes ne marche pas. L'écran range bien les lignes lues, pas celles au-delà de 50.
- **P4 :** la trace du LN sans nom : corrigée, voir `c4/app-ln-wer-1223` en haut.
- **Z0 :** « Eine Abwesenheit ist nicht geklärt » ne dit ni où ni quand ; « eine 200 HELFER fällt aus » garde un code de fonction.

Images : `z1-lot7-*.jpg`.

---

**DÉJÀ RÉUNI · lots 4 à 6** · `c4/zwilling-neu-mein-1223` @ b92f1cc69d4 · contient la base 3ad4ba9ac80, Z0 f93accf3e61, Z3 26d8332e3b8, Z4 81b5c957bc4, Z5 b192bd87dcd · clé `zwilling:nach_planspiel_1223`, éteinte.

**Ce qui change, clé allumée**
- **Liste complète** (`useListe`) : les cas calculés y sont, avec leur heure. « Nicht gelesen: Berechnete Fälle » a disparu.
- **Une lecture pour les ordres** (`zwilling_schirm_mein_lesen`) : vrai nombre, « für dich », le reste sous « Für andere im Büro ». Fonction pas posée ou éteinte : les lectures d'aujourd'hui.
- **Un geste par groupe d'ordres**, toujours confirmé. « Alle ausführen » seulement si chaque ordre attend un Ja et se défait ; il ne prend que les ordres lus. « Alle verwerfen » et « Alle stoppen » sont en petit, après « Ansehen ». Arrêt au premier échec, avec le compte.
- **Une étape d'Ablauf s'ouvre sur place** (détail de Z4) ; « Zurück » ramène à la carte.
- **Page du Mitarbeiter** (« Alles ansehen » sur Heute) : ce qui l'attend, ce que le bureau fait pour lui, ses prochaines Schichten. Même liste et même nombre que Heute.
- **Carte dans la Lage** : ce que le Zwilling a fait, le nombre de propositions, un bouton vers la page. Pas de deuxième liste.
- **Retours de COORD4 :** le LV en une phrase ; « zuerst: Baustelle, bis Tag » ; ce que la personne voit seulement passe sous son propre titre ; place laissée au bouton J dans les cartes.
- **Décisions** (Z3) sous « Entscheidungen », lues seulement si on ouvre.

**Mesuré dans l'app montée** (base inventée, clés H96, migrations de Z5 posées dans le banc, 360 × 780)

| | Résultat |
|---|---|
| Premier bouton, 15 profils | entre 332 et 443 px, toujours visible ; direction 443 (3637 hier) |
| Contenu utile | 0,2 à 0,3 s ; Lohn 0,7 s ; direction à processeur ×4 : 0,7 s |
| Rien ne déborde, pas de « nichts für dich » | 15 sur 15 |
| 331 propositions inventées | nombres exacts ; rejeter 30 d'un coup : 0,5 s, vérifié dans la base |
| Réseau coupé pendant le geste | rien d'écrit, « 0 erledigt, dann angehalten. 300 noch offen. » |
| « Alle ausführen » sur 3 ordres, puis « Rückgängig » sur un | vérifié dans la base : 3 exécutés, puis 1 défait |
| Retour après une coupure | l'écran se relit seul, 1,9 s après le retour sur l'onglet |
| Einsatzleiter à 768 et 1440 | premier bouton à 278 et 284 px, rien ne déborde |
| Clé éteinte (direction) | le nouvel écran n'apparaît pas, celui d'hier est là (vu à l'image) |

**Tests :** au dernier commit, `zwillingNeu` et `zwillingMa` 196 verts et l'échec attendu, UTC et Berlin (UTC : `zwillingMa` avant la dernière retouche). Le reste a été joué au commit 48f2f7e1237, avant le socle 6b. UTC : `zwillingNeu`, `zwillingMa`, `maHeute`, `ma-design`, mz, audit104, einstieg, vitesse4-mz et le banc serveur de Z5, 703 verts et 1 échec attendu (deux sessions) ; `tagesbericht` 3129 verts ; `smart`, `raccord7` et le relevé des ancres 398 verts. Berlin : `zwillingNeu`, `zwillingMa`, `maHeute`, 359 verts et le même échec attendu. ESLint propre sur `zwillingNeu` et `zwillingMa`.

**Pas fait, pas essayé**
1. « Ja » et « Rückgängig » n'ont été joués dans l'app montée qu'avec un seul des gestes de l'app (`dc.zurueckholen`). 768 et 1440 : Einsatzleiter seulement.
2. La suite complète du dépôt.
3. **Blocages de 480 à 740 ms à processeur ×4** (but : 200). Mesuré au profileur chez Einsatzleiter et Lohn : l'écran s'affiche en 0,6 s, sans blocage de plus de 140 ms ; les longs viennent après 2 s, pendant le calcul en arrière-plan (Teile `eingang`, `wochenwelt`, `ablaeufe`) et l'arrivée des données (`v2Zufuhr`). Signalé à Z0.
4. La direction voit 45 à 83 requêtes à l'ouverture, presque toutes de ce calcul. Le but d'une lecture n'est tenu que pour les ordres.
5. « Was der Zwilling heute für dich getan hat » n'existe pas chez le Mitarbeiter : aucune lecture ne lui est ouverte.

**Fichiers d'autres fenêtres touchés**
- Z0 : `kern/worte.js` (`lv_waechter`, `lvSatz`) et `kern/liste.js` (LV, « zuerst »).
- `zwillingMa/beiDir1222.js` : la clé neuve allume aussi la liste commune de Heute. Sa clé d'origine (`planspiel:plan_konzept_1222`) n'est pas dans les clés H96 ; sans cela la feuille disait « 0 bei dir » pendant que Heute montrait des choses à faire. **Donc Heute change aussi, clé allumée.** « Ich bin vor Ort » ne bouge pas (389 px avec la bande d'anniversaire).
- Même fichier : « Präsenz deines Teams melden » était dit deux fois ; corrigé aussi sous `plan_konzept_1222`.

**Pour les autres**
- **Z0 et Z5 : les noms ne vont pas ensemble.** `kern/anschluss.js` appelle `zwilling_neu_berechnet_lesen` et `_ablegen` ; Z5 a livré `teile.direkt` et `zwilling_schirm_ablegen`. Aujourd'hui chaque ouverture reçoit un 404 et rien n'est gardé.
- **Z0 :** « Bus 5 Panne: gemeldet » n'a que « Öffnen » ; « … fällt am 24.12.2026 aus » répète le jour écrit dessous.
- **S5 :** une notification couvre encore les onglets « Mein Zwilling / Planspiel » pendant quelques secondes.
- **COORD2 :** deux sessions exécutent encore un ordre deux fois ; le remède de Z5 est prêt (`Z5-SERVER-einmal.diff`).

Images : `z1-lot6-*.jpg`.

---

**DÉJÀ RÉUNI · lot 3, l'écran du bureau branché** · `c4/zwilling-neu-mein-1223` @ 14a05f4c18f · base c8df5beecde + socle de Z0 ad7ab93f362 · clé `zwilling:nach_planspiel_1223`, éteinte · aucune migration.
- **Clé allumée**, onglet « Mein Zwilling » : le nouvel écran remplace toute la pile d'hier, qui reste sous « Alle Funktionen und Abläufe ». « Bisherige Ansicht » passe sous l'écran. **Clé éteinte, Lage, ou compte hors bureau : l'élément d'hier.**
- **App montée**, base inventée, clés de la prod H96, 360 × 780 :

| | Hier | Nouveau |
|---|---|---|
| Direction, premier bouton utile | 3637 px (C4-ABNAHME-3) | 347 px |
| Contenu utile après l'ouverture | pas mesuré | 0,1 à 0,9 s ; Administrator 1,4 s avec deux sessions en même temps |
| Direction, processeur ×4 plus lent | pas mesuré | 0,86 s |
| « nichts für dich » à côté d'un cas ouvert | oui | non, 15 profils sur 15 |

  Les 15 profils à 360 : premier bouton entre 347 et 431 px, mesuré avant de descendre « Bisherige Ansicht » ; rien ne déborde. 768 (direction) et 1440 (Einsatzleiter) aussi.
- **Lectures :** la liste vient de ce que l'app tient déjà. En plus : le Teil `dran` (4 appels) et `zwilling_auftraege_lesen` (2 appels). Le but d'UNE lecture attend Z5.
- **Tests :** `zwillingNeu` 50 verts + 1 échec attendu (deux sessions, voir plus bas), UTC et Berlin. Voisins (mz, audit104, einstieg, vitesse4-mz, K2) : 247 sur 247, UTC. `tagesbericht`, `lib/vernetzung` et `lauf4`, joués avant les deux derniers commits : 8 rouges pendant que la machine était chargée. Rejoués seuls : 1 venait de moi (relevé des ancres, régénéré), les 7 autres passent. `app-kopplung` ⑤ charge en 19 à 20 s pour une limite de 20 s, sur la base aussi. Suite entière du dépôt : pas jouée.
- `mz-1218.test.jsx` : son contrôle de `tagesbericht/index.js` connaît maintenant ma ligne ; le reste du fichier est comparé comme avant.
- Au banc (données inventées) : ouvrir, Ja, Rückgängig, relecture au signal. **Pas essayé dans l'app montée :** ces gestes, et le retour d'une coupure.
- Images : `z1-app-chefin-360-avant.png`, `z1-app-chefin-360-apres.png` et les autres `z1-app-*`.

**Ce qui manque encore, visible à l'écran**
1. « Nicht gelesen: Berechnete Fälle der Woche », toujours : personne ne les donne encore à cet écran (Z0 l'a demandé à Z5).
2. « Was der Zwilling heute getan hat » vaut pour tout le bureau, et l'écran le dit : filtre par personne attendu de Z5.
3. Une tâche longue de 212 ms à processeur ×4 (but : 200) ; sa cause n'est pas cherchée.
4. **Pour S5 :** sous ce même écran, avec 12 choses ouvertes, la bande de Josan dit « Hier ist nichts zu entscheiden ». Voir `z1-app-einsatzleiter-360-ganz.png`.
5. **Pour Z0 :** « LV-Wächter · Projekt … (geleistet, LN, offene RE) » n'a que « Öffnen » et parle en abrégés.
6. Suite chez moi : page du Mitarbeiter, carte du Tagesbericht, un geste par groupe d'ordres.

---

**EN COURS · lot 1, l'écran avec un exemple inventé** · `c4/zwilling-neu-mein-1223` @ 2054506dd1a, base c8df5beecde. **Pas à poser : monté nulle part, aucune vraie donnée.**
- `src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx` : cinq choses au plus, puis ce que le Zwilling a fait, puis ce qui vient. La même pièce pour la page, la carte du Tagesbericht et le Mitarbeiter. Une seule feuille, `stil.js`.
- Mesuré à 360 × 780 sur un banc (pas l'app montée) : premier bouton visible sans défiler (il finit à 286 px, avec un en-tête d'essai de 56 px), rien ne déborde à 360, 768 et 1440.
- Tests : 7 sur 7, UTC et Berlin ; ESLint propre sur le dossier. Suite du dépôt : pas jouée. Vitesse : pas mesurée.
- Images : `compte4/captures/zwilling-1223/z1-mein-*.png`, noms inventés.

**EN COURS · lot 2, ordres groupés, le calcul seulement** · même branche @ 6ad0e45e76b, pas à poser, monté nulle part. `mein/auftraege.js` : un groupe par sujet et par état ; « tout exécuter » seulement si chaque ordre attend un Ja et sait se défaire ; arrêt au premier échec. Tests : 13 sur 13 avec le lot 1, UTC et Berlin.

**Pour Z5 (lu dans `20261217120400_vernetzung_auftraege.sql`) :**
1. `zwilling_auftraege_lesen` rend au plus 200 ordres. Avec 331 ouverts, tout nombre compté dans l'app est trop petit. Il me faut le nombre par sujet et par état, compté au serveur.
2. Elle rend les ordres de tout le bureau, sans filtre par personne. « Was dein Zwilling heute **für dich** getan hat » serait donc faux avec elle. Il me faut les ordres exécutés aujourd'hui pour cette personne ou son profil, avec la Baustelle ou la personne concernée en mots.

**Pour Z0 :** j'utilise la forme du contrat, avec un ajout : `ziel.text`, le mot du bouton (« Ersatz auswählen ») ; sans lui, le bouton dit « Öffnen ».

**Reste :** clé et branchement dans l'app, vraies données (liste de Z0, lecture de Z5), « Rückgängig » réel, page du Mitarbeiter, carte du Tagesbericht, ordres groupés, app montée avec les 15 profils, inventaire. `ZwillingAuftraege.jsx` : attend le commit de COORD2.

**Ordres échus et nouvel écran** · épreuve `mein/__tests__/faellig-einmal.test.jsx` @ fc3c98b2db2, UTC et Berlin :
- `laufTakt1221.js` fait le même passage que l'ancienne carte (`wirkungLaden`, `vernetzungLauf`, `faelligeAusfuehren`). Ses clés sont « an » dans `CLES-PROD-1223-H96.tsv`. Avec le nouvel écran, un ordre échu part une fois : prouvé avec un serveur inventé, pas dans l'app montée.
- **Pas sans quelqu'un :** il faut une session du bureau ouverte, onglet visible. App fermée ou onglet caché : rien ne part, l'ordre attend. Le serveur marque l'ordre échu, il ne l'exécute pas. L'ancienne carte avait la même limite.
- **DÉFAUT D'AUJOURD'HUI, pour COORD2 (`ausfuehren.js`) :** `auftragAusfuehren` écrit d'abord dans l'app, puis marque l'ordre au serveur, sans le réserver. Deux sessions du bureau au même moment l'exécutent donc **deux fois** (vu dans l'épreuve ; pas cherché en production). Un geste qui supporte d'être répété n'en souffre pas ; les gestes n'ont pas été vérifiés un par un. Remède proposé : réserver l'ordre au serveur avant d'écrire, comme « Rückgängig » le fait déjà (`rueckReservieren`). L'épreuve est notée « échec attendu » : elle deviendra rouge quand ce sera corrigé, il faudra alors retirer `.fails`.

**LIVRÉ 24.12 · première ouverture et pages prêtes d'avance** · `c4/h98-erste-oeffnung-app-1224` @ 565c33f6db7 (b64735cec97 pour la coupe).
- `quellen` en deux temps + lectures d'avance complètes : ville 10,3–10,9 s → 7,5–7,9 s (chefin, 360 px, banc avec les durées de la production, sans lecture gardée ; pas mesuré en production).
- Leitwerk 1,2–1,4 s → 0,25–0,34 s ; Zwilling-Steuerung 0,93 s → 0,13 s, clé `planspiel:vorbereiten_1224`, direction seulement.
- **Pour COORD2 :** la Steuerung a besoin de 3 lignes dans `zwillingNeu/steuerung/Host.jsx` : `Z1-STEUERUNG-SOFORT.patch` (clé AUS : comme hier). Sans elles, seul le code de la page est prêt.
