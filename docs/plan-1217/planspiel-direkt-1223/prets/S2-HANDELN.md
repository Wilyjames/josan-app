# S2-HANDELN, lot 25 : la même vérité dans l'app montée, et Josan une journée à la voix (24.12.2026)

**À prendre : `c4/h98-josan-tag-1224` @ `07c8a4e56896d37bd8a37e135da7b229677afad1`** (contient 7065af8b6c0 ; production h176 réunie). Revérifié le 24.12. à 12:40 : 2 443 épreuves vertes de Josan, 22 des liens ; la journée à la voix dans l'app, 26 étapes sur 26 à 360 et à 1440. Neuf : `src/modules/assistent/insBild.js`, la fin de la réponse vient toute seule dans l'écran. Aucune migration, aucune clé neuve, aucun droit changé. La voix est sous `josan:zwilling_eins_1223` ; clé éteinte, rien n'est lu tout seul et les phrases sont celles d'hier.

**« Diesen Weg nehmen » et les ordres du Zwilling, dans l'app montée**
- « Plan senden » disait « Alle … haben den aktuellen Plan schon » alors que le plan venait de changer. Corrigé.
- Une panne se lisait comme un refus. Elle se dit maintenant « nicht bestätigt ». Un Rückgängig qui attend le réseau le dit aussi.
- Un résultat dont l'annonce se perd est redemandé une fois, puis relu.

**Josan sur la route (Einsatzleitung, 25 phrases dites)**

| Dit | Josan répond |
|---|---|
| Dario Beispiel ist heute krank | où il est eingeteilt, puis « Soll ich Ersatz suchen? » |
| Wir stehen im Stau | « Welcher Baustelle soll ich Bescheid geben? » |
| Das Auto XX-UE 101 springt nicht an | à qui il est zugeordnet, puis « Soll der Fuhrpark ein Ersatzfahrzeug stellen? » |
| Ist das Fahrzeug … einsatzbereit | « darf nicht fahren: Der TÜV ist seit dem … abgelaufen » |
| Ida Fantasius möchte am Montag Urlaub | eingeteilt ou non, puis « Soll die Verwaltung …? » |
| Ist die Rechnung für Musterstadt schon raus | « „Rechnungen“ gehört nicht zu deinem Bereich. Soll ich fragen? » |

- Une question dite reçoit une réponse dite, avec une seule question à la fois et le lien vers le cas. Rien ne part avant le « ja ».
- Corrigé aussi : la question et les boutons restaient cachés sous la barre de saisie quand la réponse grandissait.

**Joué** : `tag-stimme.mjs` à 360 et 1440 (micro et voix simulés, personnes inventées), clé éteinte comprise ; `weg-panne.mjs` et `zwilling-panne.mjs` à 360 et 1440. Tous verts à la fin. Bancs serveur de Josan : 369 verts. 151 fichiers voisins : 9 rouges, dont 8 de ce lot, réparés ; le 9e (`dossier-audit-3-1219`, fichiers épinglés) était déjà rouge sur la base. Liens recomptés, 26 épreuves vertes. Réuni en essai avec la ligne de S1 (8fafd6257d3) : la journée reste verte ; seuls les deux fichiers de liens se heurtent, à recompter.

**À savoir**
- `fix:vernetzung_einmal_1223` n'est pas allumée dans la carte de la production. Sans elle, un ordre dont l'annonce de résultat se perd deux fois peut repartir au passage suivant.
- À 1440, les boutons des cartes de Josan font moins de 44 px, comme avant ce lot. À 360, tous font au moins 44.

**Pas fait** : vrai téléphone, vrai micro, 768, suite entière du dépôt.

---

# S2-HANDELN, lot 24 : après le « Ja », jamais « erledigt » avant le serveur (24.12.2026)

**À prendre : `c4/h98-josan-ja-1224` @ `e4e2aac46103fa2376cce468d296906d2f690658`** (base c4/h98-suite-1224 @ abad7f0c93c). Une migration avec son retour : `20261223308000_josan_ruf_1223`, essayée sur PGlite, pas posée. Sans elle, l'app marche avec les fonctions d'avant. Aucune clé neuve, aucune allumée, aucun droit changé.

**Ce qui mentait**
- Une Aufgabe tombée en 503 se disait « durchgeführt » : elle attendait seulement dans le téléphone.
- Une réponse perdue se disait « nicht durchgeführt », « nicht gesendet », « nichts gespeichert », alors que c'était peut-être fait. Redire la phrase posait un deuxième Dauerauftrag ou une deuxième Erinnerung.
- La prise de l'ordre (« un seul appareil ») pouvait se perdre : l'ordre ne partait plus jamais, et Josan disait « schon beantwortet, vielleicht auf einem anderen Gerät ».
- « Diesen Weg nehmen » prenait un 502, 503 ou 504 pour un refus, et disait « Rückgängig ging nicht » sans le savoir.
- Un ordre du Zwilling fait, dont le résultat n'arrivait pas au serveur, se disait « Nicht ausgeführt. Bitte noch einmal versuchen. »

**Ce que l'écran dit maintenant**

| Ce qui s'est passé | Ce que la personne lit |
|---|---|
| Le serveur a dit oui | durchgeführt |
| Le serveur a dit non | nicht durchgeführt, avec la raison |
| Le serveur n'a pas répondu | nicht bestätigt : vielleicht gespeichert, bitte prüfen |
| L'écriture attend sur l'appareil | wartet auf Netz : geht von selbst raus |
| Quelque chose a changé pendant la question | rien ne part, la carte neuve attend un nouveau Ja |

- Daueraufträge, Erinnerungen, relais et demandes portent un numéro que le serveur reconnaît : sans réponse, l'app redemande une fois avec le même numéro. Le serveur n'en garde qu'un.
- Un ordre du Zwilling sans réponse va dans la liste « unklar » de Mein Zwilling, qui existait déjà.

**Joué** : panne, réponse perdue, deux appareils ou deux personnes, fait changé. Dans l'app montée (`scripts/josan-handeln-1223/ja-panne.mjs`), 40 contrôles à 360 et 40 à 1440, tous verts. « Diesen Weg nehmen » : chaque geste du banc, trois sortes de panne. Bancs serveur de Josan : 22 fichiers, 358 épreuves vertes. 1 156 fichiers voisins : 24 rouges, dont 7 de ce lot, réparés et rejoués ; les 17 autres sont rouges aussi sur la base, avec les mêmes noms. Registre des liens refait.

**Pas fait** : « Diesen Weg nehmen » et les ordres du Zwilling sont prouvés par les bancs, pas dans l'app montée. La paie n'est pas touchée (A5). Vrai téléphone pas essayé.

**Aussi livré**
- `c4/h98-neuer-auftrag-1224` @ `c747f50c46d` : un « Neuer Auftrag » se range par son jour d'arrivée (« neu seit heute »), plus jamais sous « Später ».
- `c4/seite-eins-1224` @ `ba963bcfc7c` : la page unique rebâtie avec les deux corrections de LOTS-VILLE (source c4/seite-1223 @ c5c1ebc40b7). Essai dans l'app montée : 166 sur 166.

---

# S2-HANDELN, lot 23 : LA page unique, sur l'app avec la production (24.12.2026)

**À prendre : `c4/seite-eins-1224` @ `76f942813e795000ae10399451aea58fe4547254`** (remplace 587e22c7b08 du lot 22). C'est c4/h98-essai-1224 @ b57a84fab94 (production ffbd151726d comprise) + 021448cf4da (le Fuhrpark toujours nommé) + la page bâtie avec ce moteur. Source : `c4/s2-seite-eins-1223` @ `3dda4480cecdb252cd5d6e938b2b969783fbb588` (c4/seite-1223 @ 886997220fb + ce lot). Aucune migration de ce lot, aucune clé allumée.

- Essai dans l'app montée : 360, 768, 1440, clair et sombre, trois profils : **166 sur 166**. Bancs de la page et du nom : 1 642 essais verts.
- `node scripts/name-zwilling.mjs .` : **0**. Dans la page, « Leitwerk » ne nomme plus que la page Tagesberichte/Team. Réparé : dans « Alles finden », ce mot menait encore à la maison du Zwilling, il mène maintenant aux Berichte ; test-52-name le garde (8 sur 8 à 360 et 1440).
- Reste : série complète des épreuves de la page (LOTS-VILLE la joue), vrai téléphone, suite entière du dépôt.

---

# S2-HANDELN, lot 22 : la page unique essayée dans l'app (24.12.2026)

**À prendre : `c4/s2-seite-app-1223` @ `587e22c7b083ea4c9b8b825bc129d9b45e63fc01`** (c4/seite-app-1223 @ 021448cf4da + la page). Source de la page : `c4/s2-seite-eins-1223` @ `85fa07bd4c205b12eebbecd638e622a38d60468e` (c4/seite-1223 @ 57feb7512a3 + mes corrections). Aucune migration, aucune clé allumée.

- **Essai dans l'app montée** (`scripts/planspiel-direkt-1223/seite-ganz-live.mjs`, base inventée, clés de la prod plus trois clés de la page) : 360, 768, 1440, clair et sombre, Geschäftsführung, Einsatzleitung, Mitarbeiter : **166 sur 166**. Le Mitarbeiter voit son app, la ville ne lui est pas proposée. La page de la ville reste sombre dans les deux thèmes, comme avant.
- **Réparé, vu seulement dans l'app** : l'Überblick replié annonçait 5 679 points au téléphone, il en a 2 646 (Einsatzleitung 4 122 → 2 658). « Was kommt? » disait « -1 Tage » pour une Schicht commencée hier : maintenant « Jetzt ». Au grand écran, un long texte de cette tuile passait sur les outils de la carte : deux lignes au plus.
- **Vitesse** (téléphone ralenti 4 fois) : retour à l'Überblick 126 → 98 ms (82 avant le lot 21), ouvrir un bâtiment 267 → 238 ms (237 avant).
- **test-48 E1, cause trouvée** : l'épreuve, pas la page. Les données d'essai n'ont déjà aucune distance ; la condition « aucune distance lue » était donc vraie dans l'ancien cadre, encore là sous charge. Elle attend maintenant les Schichten du nouvel état. Sous charge : 16 rouges sur 18 avant, 8 verts sur 8 après.
- **Contrôles** : test-58 (contrôle 9 neuf), test-48 (G1, G2 neufs) ; 92 épreuves à 360 contre la page d'avant le lot 21, aucun rouge neuf, 5 rouges de moins (jouées avant la dernière réunion avec c4/seite-1223 ; test-48 et test-58 rejoués après) ; bancs de la page dans l'app : 1 637 essais verts.
- **Reste** : vrai téléphone pas essayé ; suite entière du dépôt pas jouée ; à 768 et 1440, la barre de défilement de l'Überblick reste une estimation, comme avant.

---

# PRÊT · S2-HANDELN · lot 21, panneaux et fenêtres du Leitwerk courts au téléphone (23.12.2026, nuit)

Branche `c4/s2-tafeln-1223` @ `a19cbcca8ad` (pas `4fa25cc38ae` : là, « Zuerst bei dir » et un curseur étaient fermés à tort). Elle contient les lots 19 et 20 de la page. En patch, sans ces lots : `prets/S2-HANDELN-tafeln-seite.diff`. Ni clé ni migration, l'app ne change pas. Jusqu'à 700 px de large ; à 1440, rien ne change.

- **En haut**, ce qui demande un geste. **Fermé dessous**, par titre, ce qui informe. Un point rouge ou jaune dit que quelque chose y est ouvert. Ce que la personne ouvre reste ouvert ; un saut de la page ouvre d'abord le groupe.
- **Jamais fermé** : un champ, un curseur, le bouton principal, « Zuerst bei dir ».
- **Sous une carte ouverte**, le bâtiment tient en une ligne (« Das Gebäude: Einsatzleitung · 5 stehen still »).
- **Hauteurs à 360**, données inventées, avant → après : Legende 11087 → 1576, Alle Vorhersagen 5461 → 1553, Überblick 5177 → 2072, Prüfen 4314 → 1254, Alle Einstellungen 4268 → 2522, Alles finden 3650 → 702, Vorschau « Im Einzelnen » 3496 → 2285, Einsatzleitung 3315 → 2246, Wochenplan 2807 → 2055, Fuhrpark 2470 → 2265.
- **Listes au téléphone** : 12 lignes d'abord dans « Alle Einstellungen » (avant 40), 20 dans « Wer bekommt was? » (avant 60), puis « Weitere … zeigen ».
- **Preuve** : `test-58-kurz` (neuve) 8 sur 8 à 360 et 390, 1 sur 1 à 1440 : aucun mot perdu, aucun rouge caché sans point. Les 92 épreuves jouées à 360 et comparées à la page d'avant : aucun rouge neuf. `test-48-vier-funde` E1 est instable, avant comme après (sous charge, 16 rouges sur 18 des deux côtés) : elle lit avant la fin du calcul.
- **Épreuves** : `abnahme/lib.mjs` ouvre les groupes (`window.KURZ_OFFEN`), car elles lisent tout le texte. `test-53-schmal`, `test-56` et `test-58` voient la page fermée, comme la personne.
- **Fichiers** : `kurz.js` et `stil-zz7-kurz.css` neufs, `reihenfolge.txt`, `empfang.js`, `einstell.js`, `abnahme/`.
- **Pas fait** : essai monté dans l'app ; vrai téléphone. Le Fuhrpark reste haut : sa phrase, ses trois comptes et ses six pièces restent visibles.

---

# PRÊT · S2-HANDELN · lot 20, « Der Zwilling » : qui agit, Tankbeleg, une seule question (23.12.2026, soir)

App : `c4/s2-zwilling-zustaendig-1223` @ **`66a8687b21b`** (pas `6bff6743cfc` : là, le Ja du Wochenkontingent n'écrivait rien), trois commits sur `c4/app-gesamt-1223` @ `493e00334e5`. Page : `c4/s2-tankbeleg-1223` @ `e8797640654`, un commit sur `c4/seite-1223` @ `f91dd7371ac` ; le même en patch : `prets/S2-HANDELN-tankbeleg-seite.diff`.

- **« Niemand zuständig »** : quand la ligne ne dit pas qui agit, le profil vient du catalogue. Rechnung fehlt → LN-Management ; Stunden ohne LV-Position → Projektmanager ; Schicht nicht bestätigt → Einsatzleitung ; Träger ohne Recht, Vertretung ohne Recht → Administrator ; Tankbeleg fehlt → Kraftstoff. Le passage du Zwilling en retard, freiné ou non parti → Administrator. Seul le nom affiché change, aucun droit. Sans clé.
- **Le banc** `motor-zustaendig-1223` rougit si une règle du catalogue ou un événement n'a pas de profil.
- **« Vertretung ohne Recht »** se tait quand l'horloge `fix:vertretung_recht_1217` donnerait ce droit à la personne. Le Hauptträger sans droit sonne toujours. Clé éteinte : comme hier.
- **« Tankbeleg fehlt »** : la page range ces cas sous « Tankbeleg fehlt », plus sous « Wartet auf eine Prüfung ».
- **Wochenkontingent** : une seule question, « Personen: 79 · Stunden je Woche: 40 ». 40 est la valeur que l'app suppose déjà sans contrat (ou `zielStunden`). Rien ne s'écrit sans le Ja ; une fiche changée entre-temps reste comme elle est ; « Rückgängig » retire exactement ce que ce Ja a écrit.

**COORD2, à poser** : `20261223307000_josan_vertretung_gedeckt_1223` (retour joint, essayée sur PGlite, après `20261223305000` et `20261223306000`). **À allumer** : `zwilling:kontingent_einmal_1223` (fiche dans `docs/schalter`), sans migration.

**À décider, COORD2** : deux noms diffèrent de ta liste, j'ai suivi le catalogue. Rechnung fehlt : LN-Management (toi : Verwaltung). Auffälligkeit im Dokument : Teamleiter (toi : Administrator). Pour changer : la ligne `besitzer` dans `lib/entscheidungen.js`, puis `BESITZER_BAUEN=1` sur le banc. À vérifier avant : si `besitzer` décide aussi qui reçoit la Glocke.

- **Preuve** : bancs neufs verts, dont la migration (clé éteinte, allumée, six cas où elle doit encore sonner, retour, rejeu) ; `motor`, `planspiel1215/lesen`, `planspielFassung`, `zwillingNeu`, `vernetzung`, `stammdaten` joués ; page : `test-57-tankbeleg` (neuve) 2 sur 2 à 390 et 1440 ; l'app se bâtit.
- **Rouges d'avant ce lot, inchangés** : `pont-projekte` (22 au lieu de 21), `referenzen20.gen.json` pas à jour, `test-25-stellen` D1 à 390 (« blockiert » dans 7 Tafeln).
- **À l'écran, app montée, 360 et 1440** (`scripts/zwilling-neu-1223/kontingent-einmal.mjs`, base inventée relue après chaque geste) : 36 contrôles sur 36. Nein n'écrit rien et la question ne revient pas ; Ja écrit exactement les 24 personnes demandées, une ligne chacune au Verlauf ; Rückgängig rend tout. **Trouvé et réparé** : un ordre du Zwilling ne garde que du texte et des nombres ; la liste des personnes s'y perdait, donc le Ja échouait.
- **Pas fait** : la suite entière du dépôt ; la vraie base, donc le compte des 18 cas après la pose n'est pas vérifié.

---

# PRÊT · S2-HANDELN · lot 19, les cartes ouvertes au toucher sont courtes (23.12.2026, soir)

Branche `c4/s2-karte-1223` @ `1c258e2a93b`, un seul commit sur `c4/seite-1223` @ `eee04b0055c`. Le même en patch : `prets/S2-HANDELN-karte-seite.diff`. Ni clé ni migration, l'app ne change pas. Ordre du Chef de 19:40.

- **En haut** : ce qui se passe, ce qui coince (depuis quand, qui est dran), **un** bouton juste dessous, puis les lignes du moment. Véhicule : qui le conduit, prochaine Fahrt et lieu, TÜV, Schaden. Personne : maintenant, ensuite, sa semaine. Baustelle : heute, morgen, unbesetzt. Schicht : Baustelle, qui, Fahrzeug.
- **Fermé en bas**, par thème : Warum und Folge, Papiere, Zustand, Bedingungen, Weitere Handgriffe, Nicht eingetragen, Verlauf… Un groupe fermé montre un point de couleur et « 1 offen » quand quelque chose y coince. Ce que la personne ouvre reste ouvert.
- **Personne et Baustelle** : la question de la maison passe sous la carte, dans un groupe fermé.
- **Hauteur à 360**, données inventées, avant → après : véhicule 1531 → 843, Schicht 2470 → 983, Baustelle 2007 → 1356, personne 2175 → 1207, Projekt 1818 → 825. Une fois la carte remontée, le bouton du véhicule et de la Baustelle se voit ; avant, il était plus bas.
- **Trouvé et réparé** : certaines cartes « Leistungsnachweis » (5 sur 26 regardées) retombaient sur l'ancien affichage à cause d'une erreur avalée dans `ordne`. Défaut d'avant ce lot.
- **Preuve** : `test-56-karte-kurz` (neuve) 7 sur 7 à 1440, 390 et 360 : aucune ligne perdue, aucun groupe qui cache un point ouvert. Toute la série des épreuves jouée deux fois contre la page d'avant (360 sur l'ancienne tête, 390 sur la tête `eee04b0055c`) : aucun rouge neuf. Les rouges restants sont les mêmes avant et après avec nos données d'essai.
- **Épreuves adaptées** : `test-40-faden`, `test-53-schmal` et `pruefen-gesten` ouvrent d'abord les groupes. **À rejouer avec vos données** : `test-40-faden` et la fin de `test-35-dingkarte` s'arrêtent avec les nôtres, avant comme après.
- **Pas fait** : la page montée dans l'app n'a pas été essayée. Sous la carte, « Der Weg durch das Haus » reste long.

---

# PRÊT · S2-HANDELN · lot 18, le calendrier de la page : année, semaine, date (23.12.2026, soir)

Branche `c4/s2-kalender-1223` @ `665eb10ef79`, sur `c4/seite-1223` : d'abord « Nächste Woche » (lot 17), puis ce lot. Le même en patch : `prets/S2-HANDELN-kalender-seite.diff` (après celui du lot 17). Ni clé ni migration, l'app ne change pas.

- **Vue « Jahr »** (Verlauf) : un clic sur le nom du mois montre douze petits mois avec les mêmes couleurs, rouge pour une Absage ou un Notfall, ambre pour ce qui est encore ouvert. Un clic ouvre le mois. Hors de ce qui est lu : « nicht gelesen » ou « kommt noch ».
- **« Woche wählen »** (Wochen davor) : une ligne « ‹ KW 51 · 14.12. bis 20.12.2026 › » et le même mois, où une ligne est une semaine, à la place des douze boutons. La semaine en cours ramène à « Jetzt ».
- **Date** dans « Was wäre wenn? » : notre calendrier à la place de celui du navigateur (`datumfeld.js`). Le champ garde sa valeur ; tout `<input type="date">` futur l'aura aussi.
- Clavier partout (flèches, Enter, Esc), boutons d'au moins 44 px au doigt.
- **Preuve**, données inventées sur quatorze mois : `test-55-kalender` 29 sur 29 à 1440, 23 sur 23 à 390 et 360 ; `test-26-tage` 38 sur 38 à 1440 ; `test-25-was-waere`, `test-53-auswahl`, `test-54` verts à 1440 et 360 ; `test-53-schmal` à 360 : 963 états, 0 rouge.
- **Trouvé et réparé** : au téléphone, « Lange drücken und ziehen » ne choisissait jamais la période. Le panneau suivait le doigt (`blatt.js`), et les jours avec lui. Défaut d'avant ce lot. `test-26-tage` s'arrêtait là ; il donne maintenant 29 sur 29 à 390 et 360. `test-31-blatt` et `test-17-finger` verts à 360.
- **Pas fait** : un calendrier dans Vorschau. La page y va par étapes (heure, jour, semaine), il n'y a pas de jour à choisir ; le Steuerpult est dans l'app, pas dans cette page. Les heures « Beginn » et « Ende » restent les champs du navigateur. La page n'a pas été essayée montée dans l'app.

---

# PRÊT · S2-HANDELN · lot 17, « Nächste Woche » dans la simulation (23.12.2026, soir)

`prets/S2-HANDELN-naechste-woche-seite.diff`, à appliquer sur `seite/` (s'applique sur 51017cca5a2 ; `kern/kern.js` à bâtir comme toujours). `seite/` n'est pas touché. L'app doit porter `c2/stufe4-1223` @ e2fbae40ca0 (déjà dans `c2/rattrapage-1223`). Outil et monde inventé : `c4/s2-uebernehmen-1223` @ `c95657a5c03`. Ni clé ni migration.

- **À l'écran** : dans « Durchspielen » (Signal ou Handgriff), « Diese Woche » et « Nächste Woche », avec les dates et le nombre de Schichten. Choix de la Schicht, de la personne, report sur d'autres jours : tout se fait sur la semaine choisie.
- **Calcul** : un second moteur en arrière-plan (`naechste.js`), lancé au premier clic. Sans Worker, la page calcule elle-même puis revient à cette semaine. Personnes et véhicules passent par `p` et `f`.
- **Ruhezeit** : qui finit dimanche à 22:00 reçoit pour lundi 07:00 « Nein. Weniger als 11 Std. Ruhe ». Quelqu'un de reposé reçoit « Ja ».
- **`kern` null** : la phrase de l'app telle quelle. Une app qui ne livre pas `naechste` : pas de bouton.
- **Trouvé** : `rechner.js` devait quand même changer, à deux endroits. Le dimanche d'avant, livré pour la Ruhezeit, comptait comme une Schicht de la semaine suivante (24 au lieu de 23). La règle ne joue que si le « heute » du monde est dans le futur ; cette semaine ne change pas. `kosten.js` prend aussi les distances des personnes et lieux que seule la semaine suivante connaît, sans changer celles de cette semaine.
- **Limite** : « Als Annahme dazunehmen » n'est pas offert pour la semaine suivante, et les hypothèses de cette semaine n'y comptent pas (c'est écrit). « Der beste Plan », « Vom Ziel her » et les autres vues restent sur cette semaine.
- **Preuve** : page bâtie, données inventées. `test-54` 30 sur 30 à 1440, 390 et 360 ; `test-54b` (sans Worker) 3 sur 3 à 1440 ; `test-40-spielen` et `test-25-was-waere` verts à 1440 et 360. `test-49` (1 rouge) et `test-51` (3 rouges) : exactement les mêmes rouges sur la page d'avant avec ces données, trop petites pour eux ; à rejouer avec les vôtres. Pas joué : les autres épreuves de la page, ni la page neuve montée dans l'app.
- Données pour rejouer : `BANK_WELT=naechste BANK_TMP=<d> node scripts/planspiel-direkt-1223/daten-holen.mjs --karte <CLES.tsv> --aus daten.json`.

---

# PRÊT · S2-HANDELN · lot 16, « 5 ou 104 décisions », et la suite de COORD2 (23.12.2026, soir)

Aucune migration ni clé neuve. Rien posé, rien allumé.

| Quoi | Branche @ sha | Base |
|---|---|---|
| « 5 ou 104 décisions », Josan à 600 px, Diagnose | `c4/smart-josan-handeln-1223` @ `88bf39e3946` | `c4/app-gesamt-1223`, réunie |
| « Übernehmen » de l'Einsatzleitung | `c4/s2-uebernehmen-1223` @ `a73f82831e2` | `c2/rattrapage-1223` @ 52cabbff3fd |
| Les 36 réglages de `heute-lesen.sql` | `c4/s2-heute-lesen-1223` @ `e41cb997c77` | `c2/einstellen-1223` @ efc3af258f2 |

## 5 ou 104 décisions (MA-2)
- **Cause** : la première personne du jour mesure les faits et les envoie au serveur ; le serveur les rend aussitôt. L'écran « Entscheidungen » gardait pourtant sa vieille liste jusqu'au prochain changement du plan. Même faute dans « Wochenvorrat » et « Signale ».
- **Maintenant** : l'écran suit seul (5, puis 173 au banc, sans un clic). Jusque-là : « Weitere Punkte sind gefunden und werden gerade übertragen. Die Zahlen oben ändern sich noch. », et Josan répond « Bisher: 5 … ».
- **La minute d'attente** disparaît avec `zwilling:nach_planspiel_1223` (socle 17 de Z0, éteinte dans la carte H96) : l'envoi part en quelques secondes. Le menu suit avec `fix:vorwarnung_eine_zeile_1223`.
- Preuve : `scripts/josan-handeln-1223/liste-gleich.mjs`, master et chefin, 1440 et 360 ; master à 600. 0 rouge.

## Josan en sombre et à 768
- `app-bank.mjs --dunkel --breite 768` : dix gestes et le reste, 0 rouge. `ersatz-gleich.mjs` à 768 et 1440, `ausfall-alle.mjs` à 360, dix profils : 0 rouge.
- Trouvé et réparé : entre 431 et 620 px (téléphone couché), « Fragen » passait sous la barre du bas. Feuille critique refaite.

## Diagnose
La page du Leitwerk garde dans l'appareil la dernière visite (deux clés), l'invitation au Rundgang et l'état du calendrier. Diagnose les dénonçait comme inconnues. Inscrites ; un banc lit maintenant aussi la page livrée.

## « Übernehmen » de l'Einsatzleitung
- C2 avait déjà ouvert la porte et la page. Il manquait : Zuständigkeit et Verteilung n'étaient lues que pour la direction, et les lignes des maisons n'avaient pas leur clé (champ 18, attendu par `einst-app.js`). **Aucun changement dans `seite/`.**
- Elle règle Fristen, Vertretung, Zuständigkeit, Verteilung. Soll, Abläufe et Motoren : « Das stellt nur der Administrator ein. », refusé aussi par le serveur.
- Demande `planspiel:rechte_1223`, `planspiel:fassung_einstellen_1223`, `planspiel:fassung_alle_profile_1223`. Sans la première : comme hier.
- Preuve : `einsatz-uebernehmen-live.mjs`, app montée, 1440, 390, 360 : maison, valeur, Ja, écrit au serveur, « Rückgängig » ; 0 rouge. `einsatzleitung-1223-pglite.test.js` 5 sur 5 ; 1594 tests voisins verts.
- **Trouvé** : l'app montée ne démarrait plus sur `c2/rattrapage-1223` (213000 après 160000). L'ordre n'était corrigé que dans une des deux chaînes de bancs ; il est maintenant à un seul endroit (`scripts/lib/migrations-bootstrap.mjs`).

## Les 36 réglages
Bewertung 19, Projekte 6, Standardwerte 5, Dokument-Typen 2, Netz 3, Tagesbericht 1. Un seul SELECT en lecture seule ; par projet, type ou signal, seulement la valeur et combien de fois : ni titre ni nom. Sans la table des Standardwerte (150400), le reste se lit. Essayé sur PGlite avec des données inventées, pas sur la vraie base.

## Rouges de la base, pas de moi
Série des styles, 530 fichiers : 5965 verts, 18 rouges. Deux de moi, corrigés ; un délai dépassé, vert seul ; une clé d'`AuthGate.jsx` (`app-kopplung`) ; les 14 autres tombent pareil sur 2fb51567c5a sans mes lignes. `zwilling-signal-regler-1204` ④ aussi (un `import` neuf dans `signalRegler.js`).

---

# PRÊT · S2-HANDELN · lot 15 bis, « wenn … ausfällt » pareil pour tous (MA-2, défaut 3)

- Branche `c4/smart-josan-handeln-1223`, sha `a133db0f257` : contient le lot 15 ci-dessous et `c4/app-gesamt-1223` @ 2a344601f4a. Aucune migration ni clé de plus.
- Avant : 15 Std. chez la direction ; 82,5 Std. sur quatre semaines chez les autres, avec la Schicht du matin déjà finie, et « für 0 gibt es einen Vorschlag ».
- Maintenant : de l'heure présente à dimanche partout, une Schicht finie ne compte plus, les semaines suivantes sont dites à part. Geschäftsführung, Administrator et Einsatzleitung lisent la même liste (Kira, Lasse, Mila, Oda). Les autres lisent qui l'a : aucun droit de plus.
- Ida n'est plus nommée comme 325 BÜP : c'était l'ancienne liste de la ville, sur eec79b33092.
- Preuve : `scripts/josan-handeln-1223/ausfall-alle.mjs`, dix profils à 1440, 0 rouge ; 2454 tests voisins verts. Pas joué au téléphone.
- Reste : « Wer kann … übernehmen? » chez qui n'écrit pas au plan montre encore les personnes libres sans la fonction, et le dit. Pour une Schicht déjà finie, tous les profils lisent cette réponse.

---

# PRÊT · S2-HANDELN · lot 15, plus de faux « nichts », et ce qui compte dit avant le oui (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `2a6d205c14a`. `c4/app-gesamt-1223` @ 2a344601f4a y est réunie.
- **Une migration neuve à poser par COORD2 : `20261223306000_josan_ohne_konto_1223.sql`** (lecture seule, retour dans `supabase/rollback/`, essayée sur PGlite, jamais posée). `20261223305000` attend toujours aussi. Aucune clé neuve, rien allumé.

## Les quatre restes d'ABNAHME-2
| Point | Cause | Maintenant |
|---|---|---|
| « wartet nichts auf die Geschäftsführung » | Josan ne comptait que les décisions au nom de la Geschäftsführung. **Elle-même lisait « nichts »** avec 3 à l'écran | Geschäftsführung : 3 et 3, la même liste. QM : « Was auf die Geschäftsführung wartet, siehst du mit deinem Profil nicht vollständig », et qui le voit |
| « für 200 zulässig » sans Nachweis | texte du moteur repris tel quel | la raison seule. Corrigé dans Josan, pas besoin de patch pour `seite/` |
| « ohne Konto » dit après le oui | Josan lisait une autre règle que l'envoi, réservée au droit du plan | les 8 personnes sur 9 nommées avant le oui, aussi chez Lohn. Sans la migration : comme hier |
| Tausch « SO NICHT MÖGLICH » pendant le contrôle | pas d'état « en cours » | « wird geprüft », aussi pour les messages et les demandes |

## La même forme ailleurs
- « Welche Anträge sind offen? » : QM ne lit plus « kein Antrag » quand des Arten lui sont cachées.
- Écran « Entscheidungen » : QM l'ouvre sur « Meine » ; il lisait « Nichts wartet … » avec « Alle 1 » au-dessus. Maintenant « Hier steht nichts. Unter „Alle“: 1 ».

## INFO-STANDARD (partagé avec S1)
| Question | Avant | Après |
|---|---|---|
| Entscheidungen | texte seul | cause, Frist, kritisch, qui |
| Anträge | nom et dates | « steht an 3 Tagen noch im Wochenplan », « wartet seit 1 Tag » |
| Führerscheine | « bis 04.01.2027 » | et « nächste Schicht 23.12.2026, Testdorf BÜ » |
| Tankanfragen | date | et l'attente en jours |
| Abweichungen | état | et pourquoi c'est encore ouvert |
| Baustellen, Nächte d'une personne | un nombre | et la période d'avant, seulement si elle est chargée en entier |

## Autres textes
Verlauf : « Anlass: LN fehlt » au lieu de « View: ln · Regel: … · Quelle: src/… » (tout reste dans les données et dans la recherche). Dans le même fichier, une écriture que les iPhone avant iOS 16.4 refusent (lookbehind) est retirée.

## Preuves
- `scripts/josan-handeln-1223/liste-gleich.mjs` à 360 (chefin, qm) et `vor-dem-ja.mjs` à 1440 (chefin, lohn) : 0 rouge sur l'état réuni. `app-bank.mjs --teil rest`, 1440 : 50 contrôles verts, joué avant la réunion avec app-gesamt.
- 8539 tests voisins verts, juste avant les deux derniers commits d'app-gesamt. Un rouge, déjà là sans moi : `k1676` ② (« Freigabe abgelehnt »).

## Pas fait, ou vu et pas à moi
- **Administrator : 5 ou 104 décisions selon ce qui est déjà chargé**, chez Josan comme à l'écran. C'est le nombre instable connu (S5 / Z0).
- « Wie viele Stunden sind diese Woche geplant? » : la ville répond d'abord, sans la semaine d'avant.
- `ersatz-gleich.mjs` toujours à 360 seulement. Sombre et 768 pas rejoués pour ce lot.

---

# PRÊT · S2-HANDELN · lot 14, une seule Ersatzliste (325 BÜP), 11 h et 60 h dits, textes (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `145d03e4cbb`. La tête `c4/zwilling-smart-tete-1223` @ 1592b2542ac y est réunie.
- Aucune migration neuve, aucune clé neuve, rien n'est posé ni allumé.

## 325 BÜP : les mêmes noms, dans le même ordre (ABNAHME-2, point 3)
Josan prenait les Wege de la ville (Ida, Sverre), le Planungsassistent son brouillon (Kira, Lasse, Mila, Oda). Josan prend maintenant la liste du Planungsassistent (`assistent/handelnErsatz.js`, sous `josan:zwilling_eins_1223`).
- « Was passiert, wenn … ausfällt? », « Wer kann am … die 325 BÜP in … übernehmen? » et « Wer kann einspringen? » (places ouvertes) : mêmes personnes, même ordre, mêmes raisons que « Such einen Ersatz ». Ni « zulässig » ni « gerettet ».
- Ordre partout : sans obstacle, puis Nachweis manquant ou échu, puis repos et heures.
- Liste pas lue : Josan garde les Wege de la ville et dit que d'autres noms peuvent se trouver au plan.
- À rejouer : `BANK_TMP=<d> node scripts/josan-handeln-1223/ersatz-gleich.mjs --karte <CLES.tsv>` compare les trois réponses dans l'app entière. Résultat à 360 : tout vert, Kira, Lasse, Mila, Oda aux trois endroits, pour les deux jours.

## 11 h de repos et 60 h par semaine
Dits avant le oui (« nur 9 Std. Ruhe zwischen zwei Schichten », « 63 Std. in dieser Woche »), la personne passe derrière les autres et reste proposée. Si le réglage `planung:arbzg_streng` est allumé (éteint aujourd'hui), l'app refuserait l'écriture : la personne n'est alors pas proposée. Vaut pour le brouillon, l'Ersatz, l'échange et Josan.

## Textes
- Corrigés : umlauts, dates TT.MM.JJJJ, mois « 12.2026 » au lieu de « 2026-12 », milliers avec point, noms de champs et de fichiers à l'écran, boutons anglais, guillemets français, 16 actions du Verlauf sans nom allemand, noms de profils en clair.
- Outil : `scripts/texte-1223/app-texte.mjs` parcourt chaque écran et ses onglets pour un profil et relève ce qui reste. Dix profils du bureau parcourus avant les dernières corrections : la Geschäftsführung est passée de 70 trouvailles à 5, corrigées depuis.
- App.jsx : sept textes, nommés dans une liste fermée (`src/__tests__/texte-1223/_komplemente.js`).

## Tests
3094 voisins verts sur l'état réuni. Trois rouges, présents aussi dans la tête sans mes commits : `audit-schirm-rendu` (`onlineManager` absent du mock), `archivieren-kollision-vor-dem-depot` ③, `k1676` ② (« Freigabe abgelehnt », `lexofficeStatus.js`).

## Pas fait
- `ersatz-gleich.mjs` joué à 360 seulement. Le banc des gestes (`app-bank.mjs --teil rest`) n'a pas été rejoué depuis le lot 13 ; son essai « 325 BÜP » attend encore l'ancien texte.
- Dans la ville elle-même, « … fällt aus » montre toujours ses propres Wege (Ida, Sverre) : c'est le calcul de COORD2.
- Une absence, un Nachweis ou un véhicule dans « Wer kann einspringen? » : encore les Wege de la ville.

---

# PRÊT · S2-HANDELN · lot 13, une seule règle pour proposer, « kein Konto » avant le oui, Tausch joué en entier (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `5e59baa8ad7`. La tête `c4/zwilling-smart-tete-1223` y est réunie.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- **Une migration neuve, à poser par COORD2** : `20261223305000_josan_stufe_zuweisen_1223.sql` (retour : `…_inverse.sql`). Elle met « Aufgabe zuweisen » et « Fahrzeug zuordnen » au niveau 3 : Josan le fait après le oui, jamais seul. Un niveau déjà plus haut reste, un choix fait ensuite par la Geschäftsführung reste aussi au retour. Essayée sur PGlite, aller, retour et deux fois. Sans elle, Josan ne fait que préparer ces deux gestes.

## Une seule règle pour proposer une personne (DECISIONS-1223)
Proposée sauf si l'app, avec ses réglages, la dit gesperrt ; un Nachweis qui manque se dit sur la carte, et qui a le titre passe devant.
- Planungsassistent (brouillon, Ersatz, échange, « Frei geworden ») et Josan (« Wer kann … ») : changés, sous la clé. Clé éteinte : le brouillon d'hier.
- La ville suit déjà cette règle depuis le 18.12. (`sperre-1218.test.js`) : rien à changer pour COORD2.
- Épreuve « proposé ⇔ pas gesperrt » : `proposer-gesperrt-1223.test.js`, 720 combinaisons de réglages pour le brouillon, 144 pour l'échange, 48 pour Josan (avec et sans disponibilité déclarée).
- Repos de 11 h et 60 h par semaine : inchangés, comme avant, ils écartent encore du brouillon. La décision parle des Nachweise et de gesperrt ; je n'ai pas élargi.

## Deux défauts trouvés en jouant l'échange
- Deux personnes de la même Schicht : l'échange était refusé à tort (« in diesem Zeitraum nicht einsetzbar »).
- Une personne malade encore dans l'équipe rendait toutes les autres « nicht möglich » pour cette Schicht. Sa place s'ouvre, les autres sont jugées pour elles-mêmes. Un refus d'échange dit maintenant sa cause (krank, Nachweis), plus « die Planungsregel lässt es nicht zu ».

## « Ohne Konto in der App » avant le oui
Ist-Zeiten et Tankbelege : qui n'a pas de compte est nommé sur la carte et n'est pas demandé. Personne n'a de compte : pas de oui. Pas lu : c'est dit. Lecture existante (`push_erreichbarkeit`), droit d'aujourd'hui.

## Joué dans l'app entière
Un Tausch accepté : oui, écrit au serveur, puis repris, plan identique. `--teil rest` : 50/50 à 360 et à 1440. Les dix premiers gestes : 57/57 à 360. Tests voisins : 3704 verts, puis 1952 après la dernière retouche.

## Pas fait
- Tankbelege sans compte : même code que les Ist-Zeiten, joué dans le navigateur pour les Ist-Zeiten seulement.
- Échange dans la même Schicht : couvert par un test, pas dans le navigateur.
- pg_cron réel. `public/planspiel-fassung` : toujours à rebâtir par COORD2.

---

# PRÊT · S2-HANDELN · lot 12, les quatre rouges d'ABNAHME-2 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `a23462a8efa`. Y sont réunies la tête de COORD4 du 23.12. et `c4/tete-gardes-1223` (Z2). Sur ce sha : 3057 tests voisins verts, banc `--teil rest` 47/47 à 360 ; les nombres plus bas viennent d'avant cette dernière réunion (`fb46bd760dd`).
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée, aucune migration neuve.

## Les quatre rouges
1. **Tausch** : Josan joue le calcul du Planungsassistent (`tauschLauf`). Refusé ou pas jugé : pas de oui, et la raison. Le Planungsassistent n'offre plus « eintragen » non plus quand véhicule, trajet et lit n'ont pas été lus. Code : `handelnTausch.js`, `saetze.js`.
2. **Werkstatt** : la carte porte la phrase de l'écran, mot pour mot (`fahrzeugWarnung`). C'est un avertissement, pas un refus (décision du 02.09).
3. **Phrases passées au plan** : la phrase déposée était lue par l'ancien lecteur. Elle passe maintenant par le même lecteur que la phrase tapée, une fois le plan chargé. Aussi : une date TT.MM.JJJJ est comprise, et « KW 52 » se lit sur le lundi de la semaine.
4. **325 BÜP** : le Planungsassistent a raison, les deux personnes proposées n'ont ni titre ni pièce pour 325. La ville disait « noch nicht geprüft » faute de distinguer « rien enregistré ». Elle dit maintenant « kein Nachweis für 325 erfasst ». Corrigé à la lecture des personnes (`personenLesen.js`, `juges/richter.js`).

## À décider par la Geschäftsführung (rouge 4)
La ville propose encore ces personnes, avec la remarque « Nachweis fehlt ». Le Planungsassistent ne les propose pas. C'est la règle du 18.12 : « Ça ne propose pas SI ET SEULEMENT SI c'est gesperrt » (fiche `concept-v2-echte-daten-1217`). Je ne l'ai pas changée. Garder les deux règles, ou une seule : c'est à la Geschäftsführung de le dire.

## Petits défauts corrigés
Une Schicht storniert ne compte plus dans « Schichten in dieser Zeit ». Un Urlaub déjà genehmigt n'est plus montré comme ouvert. « Demande les pointages manquants » est compris. « Absperrgitter » suffit pour « Absperrgitter (…) » ; deux articles du même mot : Josan demande.

## Les sept oui dans l'app entière
`app-bank.mjs --teil rest` : Fahrt, Wochenziel, Maßnahme, Pflichtunterweisung, Ausgabe, Bedarf, Einladung, puis les quatre rouges. 47/47 à 1440 et 47/47 à 360. Les dix premiers gestes : 57/57 à 360. Clé éteinte : 12/12.
L'Einladung est passée par un serveur simulé dans la page, à une adresse inventée. Aucun e-mail n'est parti.

## Tests
2584/2584 ; 1129/1129 ; 2549/2549 ; `modules/v2`, gardes de Z2 et audit-schirm-rendu : 9685 verts, 6 échecs attendus. Le banc a tourné juste avant le dernier commit, qui ajoute une clé à la liste de la page.

## Pas fait, pas joué
- Un Tausch accepté puis écrit dans le navigateur : l'échange essayé est refusé des deux côtés. Le oui est couvert par les tests seulement.
- Ist-Zeiten et Tankbelege : une personne sans compte n'est toujours connue qu'après le oui.
- La page `public/planspiel-fassung` n'est pas rebâtie : à faire par COORD2, sa liste de clés a une ligne de plus.
- La suite entière et pg_cron réel.

---

# S2-HANDELN · lot 11 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `f5bddcdca56` (la tête `9e00eb3b0ba` y est réunie).
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée. Pas de nouvelle migration.

## Neuf gestes de plus : 27 en tout
Fahrt bestätigen, Wochenziel, Maßnahme, Schulung, Pflichtunterweisung, Ausgabe, Bedarf, Wochenbericht, Einladung zur App. La carte avant le oui, la porte de l'écran du module, les droits d'aujourd'hui, six langues.
- Retour partout, sauf l'Einladung : l'e-mail est parti, la carte le dit avant le oui.
- Schulung : les Kosten restent à la personne, et la carte le dit.
- Bedarf : c'est une Aufgabe au Material. Le plan ne change pas.
- Pflichtunterweisung : seulement les groupes que la personne gère elle-même.

## À décider par la Geschäftsführung
« Aufgabe zuweisen » et « Fahrzeug zuordnen » sont à la Stufe 1 au départ. À ce niveau, Josan prépare et ouvre l'écran, il n'écrit pas. Six des neuf gestes suivent la ligne « Aufgabe » (Wochenziel, Maßnahme, Schulung, Unterweisung, Ausgabe, Einladung), et le Bedarf aussi. Pour qu'il exécute après le oui, il faut monter ces lignes à la Stufe 3 dans la Zwilling-Steuerung. Fahrt bestätigen a sa propre ligne. Le Wochenbericht part dès le départ.

## Essai dans l'app entière (`scripts/josan-handeln-1223/app-bank.mjs`)
Monde inventé, clé allumée dans le banc seulement, clés de production du 23.12. Compte Geschäftsführung, lignes montées à la Stufe 3 dans le banc.
- Dix gestes : Nachricht, Erinnerung, Ist-Zeiten, Leistungsnachweise, Aufgabe, Frage an Lohn, Fahrzeug, Schulung, Abweichung, Wochenbericht. Puis un retour.
- 360 et 1440 : 57 contrôles sur 57 chacun, sur ce sha. 360 sombre (57/57) et clé éteinte (12/12) : verts juste avant la dernière réunion.
- Ist-Zeiten : les quatre personnes du monde d'essai n'ont pas de compte. Josan le dit et n'envoie rien. L'envoi réussi est couvert par les bancs, pas par cet essai.
- Einladung : regardée sans oui. Aucun e-mail n'est parti.

Trouvé et corrigé pendant l'essai : au téléphone, la carte écrivait un nom lettre par lettre à côté d'un long libellé ; le mot « durchgeführt » était à moitié effacé.

## Tests
- Sur `f5bddcdca56` : `josan-handeln-1223` + `lib/assistent` + `modules/assistent` : 2263/2263.
- Juste avant la dernière réunion : ces trois plus `lib/smart` 2309/2309 ; `planspielFassung` + `planenSmart` 1130/1130 ; `smart` + `notifications` + `einsatzsteuerung` 2519/2519.
- Pas joué : la suite entière ; pg_cron réel ; sept des neuf nouveaux gestes (tous sauf Schulung et Wochenbericht) n'ont pas eu leur oui dans le navigateur (vraies portes seulement).

## Vu, pas à moi
À 360, la bulle « J » couvre une partie du bouton « Fragen ».

---

# PRÊT · S2-HANDELN · suite, lots 6 à 10 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `a8c743910a8`. S6 (`5c4be68b391`) et S7 (`b5d402101da`) y sont réunis.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- Une migration de plus : `20261223304000`, après 303000, avec son retour.

## Pour COORD2 : pg_cron toutes les 5 minutes
Un passage à vide de `josan_wachen_pruefen` prend 1,1 ms (au plus 1,3). Avec 40 veilles ouvertes et rien de neuf : 1,5 ms (au plus 2,7). Mesuré sur PGlite, pas sur la base de production.

## Ce que la personne voit
1. Dix-huit gestes du bureau. Avant le oui, la carte montre les noms et le texte.
   - Écrits par la porte du module, avec un retour : Ist-Zeiten, Tankbelege, Leistungsnachweise, Dokument, Aufgabe zuweisen, verschieben, ablehnen, Abteilung fragen, Fahrzeug zuweisen, Werkstatt-Termin.
   - Une nouvelle à la personne, le retour propose une seconde nouvelle : Rückgabe, Besatzung, Übergabe-Protokoll.
   - Abweichung : entre au registre de la Qualität. Pas de retour, et la carte le dit avant le oui.
   - Josan montre les faits et ouvre l'écran, la personne décide là : Tankanfrage, Urlaub, Krankmeldung, Material nicht erhalten.
2. « Kopiere die Woche », « Fülle die offenen Posten », « Such Ersatz » : la phrase passe au Planungsassistent de S6. Pas de second moteur.
3. Ces ordres, les rappels et les veilles se comprennent en allemand, français, anglais, turc, polonais et roumain. Josan répond en allemand.
4. Un nom que l'app ne connaît pas arrête l'ordre. Avant, la demande partait à toutes les personnes concernées, aussi en allemand.
5. « Sag mir, wenn … » veille aussi sur une Bestätigung, un Nachweis qui expire, un TÜV et le Mindestbestand.
6. Un ordre exécuté par Josan, et son retour, entrent dans ENTSCHIEDEN. Avant ce lot, la réponse était non.

Sous la Stufe 3, rien ne change : Josan prépare, la personne envoie.

## Joué, sur ce sha
- `josan-handeln-1223` + `modules/assistent` + `lib/assistent` + `lib/smart` : 2287/2287.
- `planspielFassung` + `planenSmart` : 1087/1087.
- `smart` + `notifications` + `einsatzsteuerung` : 2414/2414.
- En UTC, les bancs des gestes, des langues, des veilles, d'ENTSCHIEDEN et du Verlauf : 431/431.
- Ajoutée après ces passages : la scène Chromium de l'Abweichung, 360 sombre et 768, verte. Le code n'a plus changé.

## Pas joué, à savoir
- La suite entière ; l'app complète (App.jsx) avec la clé allumée ; pg_cron réel.
- Dans le navigateur : Ist-Zeiten en quatre langues, le nom inconnu, la Woche et l'Abweichung. Les autres gestes sont essayés sur les vraies portes, sans navigateur.
- L'entrée dans ENTSCHIEDEN est essayée sur le Teil et la réponse de Josan, pas dans la ville ouverte.
- Le Werkstatt-Termin ne bloque pas le véhicule ce jour-là ; la carte le dit.
- Une demande de tâche partie des écrans de S6 (`RelaisKnopf`, `PlanungsPanel`) n'entre pas encore dans ENTSCHIEDEN.
- La liste d'exclusion des bancs PGlite reste à régénérer par COORD4 (ajouter `wachen-fakten-pglite`).

## Fichiers d'autres fenêtres touchés, très petit
- S7 : `direkt/teile/entschieden.js` (deux actions lues dans le Verlauf). Aussi `modules/verlauf/aktionen.js` (un libellé).

## Trouvé chez d'autres
- S6 : `IstLuecken` dans `legacy/App.jsx` reçoit `weekEinsaetze(week)` sans `date`. Chaque Schicht y compte donc comme « ohne lesbare Uhrzeit ».
- S6 : six fichiers `.basis-entlasten-24618-*.jsx` sont commités par erreur. Je n'y ai pas touché.

---

# PRÊT · S2-HANDELN · lots 1 à 5 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `f6876a553de`. Base `c8df5beecde` + S7 `e783488af57`.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- Migrations avec retour, à poser **avant la clé**, dans l'ordre : `20261223300000`, `20261223301000`, `20261223302000`, `20261223303000`. Retour : de 303000 à 300000. 303000 ajoute une tâche pg_cron, `josan-wachen`, toutes les 5 minutes.

## Ce que la personne voit
1. « Jeden Freitag um 15 Uhr: … » : un ordre permanent du compte, préparé au serveur, avec une cloche et son résultat.
2. Deux appareils disent oui ensemble : un seul envoi. Le serveur se tait : rien ne part.
3. Une question à un autre profil : une seule réponse gagne, elle revient dans la Lage de qui demandait.
4. Avant le oui, la carte montre les noms et le texte exact de la nouvelle. « Erinnere alle, die noch nicht bestätigt haben » trouve les personnes.
5. « Tausche A und B am … » : les deux lignes ou aucune, chaque personne jugée sur sa nouvelle place, avec le retour.
6. « Erinnere mich morgen um 8 an … », « Sag mir, wenn der LN Hanau da ist » : le serveur sonne une fois, même app fermée.
7. Après un retour en arrière, la seconde nouvelle attend son propre oui.

À savoir : tant que « Erinnern / Nachricht senden » et « Im Plan schreiben » sont sous la Stufe 3 dans le Regler, Josan prépare et ouvre l'écran ; il n'envoie pas.

## Joué
- Essai Chromium, deux appareils, vrai Postgres (PGlite), clés de production H96 : 8/8. 360, 768 et 1440, dont une vue sombre.
- `josan-handeln-1223` à Berlin : 71/72, le rouge était l'attente d'un de mes bancs ; corrigée, ce banc est vert seul (6/6). Deux tests ajoutés ensuite, verts.
- `modules/assistent` + `lib/assistent` : 1745/1745 (UTC). À Berlin 1744/1745 avant la correction ; `modules/assistent` rejoué ensuite 411/411.
- `smart` + `notifications` + `bestaetigung` + `smart-srv` : UTC 1564/1564 ; Berlin 1563/1564, `lage-schnell2-1220` a dépassé 20 s, vert seul (12/12). `smart` rejoué après le dernier changement : 377/377.
- `einsatzsteuerung` : 1333/1333 (UTC sur l'état d'avant le dernier changement, Berlin sur les lots 1 à 3).

## Pas joué, à savoir
- La suite entière ; l'app complète (App.jsx) avec la clé allumée ; pg_cron réel.
- La cloche ouvre l'assistant sur « Unterhaltung », pas directement sur « Heute ».
- L'échange dans le plan est essayé par ses tests, pas dans le navigateur.
- La liste d'exclusion des bancs PGlite n'est pas régénérée : son script demande `paie-garde.wache.mjs`, absent de ma machine. À lancer par COORD4 pour `dauer-`, `lauf-`, `relais-`, `wachen-pglite` et `handeln-browser`.

## Fichiers d'autres fenêtres touchés, très petit
- S7 : `lib/assistent/` (`auftragAusSatz`, `auftragLauf`, `planTuer`, `planZurueck`), `AssistentFrage`, `AuftragKarte`, `AuftraegeListe`, `HeuteReiter`, `handelnTueren`.
- S5 : `smart/components/Lage.jsx`. Aussi `PlanungsPanel.jsx` et `NotificationBell.jsx`.

Captures : `docs/plan-1217/compte4/captures/zwilling-1223/s2-*.png` (noms inventés).
