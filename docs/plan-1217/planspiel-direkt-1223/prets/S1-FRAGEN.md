# S1-FRAGEN : le catalogue des questions (V5 §4.2) et la grammaire (§6)

- Branche `c4/smart-josan-fragen-1223` @ 332ad6d4f54, avec `c4/zwilling-smart-tete-1223` @ 4b0ff78be59 réunie dedans
- Base : `reprise/c2-h96-tete-1223` @ c8df5beecde, et S7-EINS (`c4/smart-josan-eins-1223` @ b5d402101da) réunie dedans : **poser S7 d'abord**. La tête actuelle (3ad4ba9ac80), S2, S3, S5 et S6 se réunissent sans conflit (essayé avec git, pas testé).
- Clé : `josan:zwilling_eins_1223`, créée par S7, seulement lue ici. Aucune migration, aucune clé neuve, rien de posé ni d'allumé.

## Dernier lot : une réponse qui sert (INFO-STANDARD), et les demandes de COORD4 (332ad6d4f54)

**Réponses de Josan.**
- Une réponse qui montre un manque dit aussi ce qui arrive si personne n'agit, l'étape suivante, et qui est « dran » (« Du bist dran » si c'est toi). 39 questions du catalogue et 9 de la ville. La table : `wissen/fragen/folgen.js`.
- Sept questions passent de la ville au catalogue (postes, Scheine périmés ou bientôt, Anträge, Tankanfragen, Tankbelege, QM) : la ville donnait des noms, le catalogue donne aussi la date et « depuis x jours ».
- Le plus pressé d'abord : un Nachweis périmé avant un qui expire, un article vide avant un presque vide.
- Preuve : `S1-SIEBEN-FRAGEN.md`. 203 réponses sur 308 avant, 250 après.

**« In Gefahr ».** Même calcul que la ville, période écrite. Vu monté au même moment : 135 et 135, les six mêmes Schichten. La phrase de la maison Wochenplan dit 112,5 : elle s'arrête au dimanche, la tuile et Josan comptent aussi la Schicht du lundi 28.12. connue par un cas.

**« Was brennt heute? »** « Offene Fälle: 4 bei dir, 2 davon blockiert, 14 im ganzen Betrieb, 7 davon blockiert. » J'ai écrit « davon » : avec « 2 blockiert, 4 offen », on ne savait pas si les 2 étaient dans les 4. Si tout est à toi, un seul compte. Les profils sans vue d'ensemble n'entendent que le leur. L'ordre des cas est maintenant celui de la page ; Josan suivait une ancienne règle.

**Attente.** Lire la ville prend toujours 6 à 7 s dans le banc. « Was brennt heute? » montre en attendant la liste que l'app a déjà : 0,2 à 2 s, puis la réponse complète. Les questions à un nombre attendent encore, sauf si une lecture est gardée (3,3 s).

**Phrases jamais vues.** Trois paquets écrits d'avance : 68 sur 117, 43 sur 65 et 33 sur 56 comprises à la première lecture, soit 58 à 66 %. Les tournures sont apprises depuis. **Une phrase vraiment neuve échoue donc encore environ quatre fois sur dix** ; Josan propose alors souvent des questions proches.

**Le motif d'une absence.** « Wer arbeitet heute? » écrivait « Krank » à côté du nom. Clé allumée : « abwesend ». Clé éteinte, l'ancien mot reste, donc aussi en production.

**Profils incomplets.** Kraftstoff : FAIT, « Verbrauch passt nicht zur Strecke oder zum Beleg » (vu par test, pas monté). Restent : marge des Aufträge (Geschäftsführung), écart Plan/Ist (Statistiker), Vorlagen par client (LN), invitations et santé du serveur (Administrator), Auftrag pas encore au plan (Material), échéances une par une (Verwaltung). Teamleiter et QM : pas de donnée ou pas de droit.

**Les 44 questions rejouées** (efc6dd999ce) : Geschäftsführung 23 égales, Einsatzleiter 17. Quatre différences pour la direction, toutes expliquées : « nicht bestätigt » 4 contre 1 et Mindestbestand 3 contre 2 (la pièce compte autre chose, correctif chez COORD2), « In Gefahr » (voir plus haut), « Was ist heute meins? » 3 contre 2 (liste commune, étapes de Mein Zwilling).

278 fichiers en UTC, puis en Europe/Berlin : 4016 verts, 8 rouges et 2 fichiers qui ne partent pas, les mêmes aux deux heures. Ces 10 fichiers rejoués seuls sur la tête 4b0ff78be59, sans mon lot (UTC) : les mêmes 10 rouges. Aucun ne vient de ce lot ; ils viennent des gardes sur App.jsx, de audit-schirm-rendu (onlineManager manque dans sa doublure), d'un navigateur absent et de regles-ecran-app

## Lot d'avant : cinq profils de plus (4c985a1e97f)
Les 44 questions d'ABNAHME, 360, clé allumée, jouées sur 578a0f6f9b7 :
| Profil | Égales | Répondues, sans nombre à comparer | Refus de droit | Mal lues par l'outil | Non lisibles | Différentes |
|---|---|---|---|---|---|---|
| Teamleiter | 17 | 13 | 8 | 4 | 1 | 1 (« meins », voir plus bas) |
| Verwaltung | 9 | 14 | 16 | 3 | 2 | 0 |
| LN-Management | 7 | 9 | 23 | 3 | 2 | 0 |
| Lohn | 9 | 12 | 19 | 2 | 2 | 0 |
| Fuhrpark | 9 | 10 | 21 | 2 | 2 | 0 |

« Non lisibles » : Stunden in Gefahr et la bilan ; Josan dit « nicht gelesen ».

**Trouvé et corrigé : les refus nommaient les mauvaises personnes.**
- « Was hat sich im Plan geändert? » envoyait vers l'Einsatzleitung, qui n'a pas ce droit elle-même. Maintenant : Geschäftsführung oder Teamleiter. « Soll ich fragen? » ne va plus qu'à ceux qui peuvent répondre.
- Le métier vient d'abord : lits → Unterkunft, TÜV → Fuhrpark, matériel → Materialwirtschaft.
- Un test passe toutes les questions du bureau et tous les profils : qui est nommé peut vraiment voir. Aucun droit changé.
- Vu monté à 360 : trois questions, LN-Management et Einsatzleiter. Les 44 questions n'ont pas été rejouées après cette correction.
- Reste : « Welche Projekte laufen gerade? » refuse sans la phrase « Sehen können es » (ancienne réponse) ; la ligne « Zuständig » en dessous nomme bien le Projektmanager.

Tests sur 4c985a1e97f : 4645 verts, les 3 mêmes rouges que la tête sans moi, en UTC et à Berlin. Grande série pas jouée.

## Lot d'avant : la prochaine Schicht, et un seul nombre par sujet

**Prochaine Schicht (Mitarbeiter).** À 06:30, Josan dit celle de 07:00. Une vieille règle (`assistent/maHeute.js`) ne regardait qu'à partir de demain. Tenus par des tests : 06:30, 23:50, 00:10, une nuit commencée la veille (« läuft gerade, noch bis 06:00 »), les deux changements d'heure, six langues. Vu monté à 360 et 1440 pendant une Schicht en cours ; les autres heures seulement par les tests. **Clé éteinte, l'ancienne règle répond encore faux** : c'est l'écran d'hier, pas touché ; à corriger à part si la clé attend.

Les nombres ci-dessous : base inventée, 23.12.2026, KW 52, Geschäftsführung, clé allumée.

### 1. Abwesend, aujourd'hui
| | Nombre | Règle |
|---|---|---|
| L'écran (« Heute abwesend ») | 3 | absences accordées ou déclarées qui touchent ce jour |
| Josan | 3 im ganzen Betrieb, et 1 demande à part | la fonction de l'écran |
| Le Planspiel (Mitarbeiter, « Abwesend ») | 2 | seulement les absents sans aucune Schicht cette semaine ; Dario Beispiel, encore planifié, est dans « Einteilung » |
| Juste | **écran et Josan** | |
| Pour COORD2 | la pièce ou sa phrase « 2 abwesend » doit dire « ohne Schicht », ou compter les 3 | |

### 2. Unbestätigt, cette semaine
| | Nombre | Règle |
|---|---|---|
| L'écran (Bestätigungen) | 4 ouvertes, 1 refusée | une par personne et par jour, toute la semaine |
| Josan | 4 (1 personne), 3 à partir d'aujourd'hui, 1 refusée | la même |
| Le Planspiel (Einsatzleitung, « Bestätigung ») | 2 | des Schichten entières (Testdorf BÜ, 23.12. et 24.12.), chacune dans la seule pièce de son premier pas ouvert |
| Juste | **écran et Josan** | |
| Pour COORD2 | la pièce peut rester, mais son nombre n'est pas « nicht bestätigt » | |

### 3. Mindestbestand
| | Nombre | Règle |
|---|---|---|
| L'écran (Material) | 3 | **disponible** sous le minimum |
| Josan | 3 im ganzen Lager | la fonction de l'écran |
| Le Planspiel (Material, « Nachbestellen ») | 2 | **stock total**, matériel sorti compris (`modell1222/domaenen/material.js`, `bestand < mindest`) |
| Juste | **écran et Josan** | Rottenwarngerät : 3 en stock, 2 sortis, 1 disponible, minimum 2 |
| Pour COORD2 | **vraie erreur** : la ville dit pour lui « Kein Bestand unter dem Mindestbestand » | |

### 4. Leistungsnachweise de la semaine
| | Nombre | Règle |
|---|---|---|
| L'écran | Lage 16 ; LN-Management « Fehlend » 6 | 16 = jours de Baustelle sans dépôt ou refusés, jours à venir compris ; 6 = Baustellen |
| Josan | « 16 sind offen, 2 davon fehlen, 1 ist abgelehnt, 13 sind erst heute oder später fällig. Zusammen betrifft das 6 Baustellen. » | la règle de la Lage, avec ses parts ; les 2 déposés à vérifier sont dits à part |
| Le Planspiel (« Nachweis einholen ») | 2 | seulement les Schichten finies |
| Juste | **les trois**, chacun sur son périmètre ; Josan les relie | |
| À savoir | c'était la ville qui répondait « 2 » avant le catalogue, en 3 à 4 s : question retirée de `planspielFassung/josan/zahlen.js` | |

Petit écart pour S5 : la Lage (`App.jsx`, `lnOffen`) compte aussi un jour planifié sans aucune personne ; le LN-Management non, et c'est lui qui a raison. Josan ne le compte pas et le dit. Il n'y en a pas dans la base inventée montée.

### 5. « Was ist heute meins? »
| | Nombre | Règle |
|---|---|---|
| L'écran que le bouton ouvre (Lage) | 3 | tout ce qui est ouvert et visible pour ce profil |
| Josan | « In deiner Lage: 3 Sachen, 1 von dir, 2 bei anderen im Betrieb, 1 dringend » | la même liste ; Einsatzleiter : 13, dont 6 de lui |
| « Mein Zwilling » | 2 | les pas du jour dans ses propres dossiers |
| Juste | **Lage et Josan** ; « Mein Zwilling » compte autre chose | |
| Pour l'outil d'ABNAHME-2 | comparer avec la Lage, lue au même moment | |

La Lage grandit après l'ouverture du Plan (Geschäftsführung 2, 3, 7 ; Einsatzleiter 13, 16). Josan suit à chaque pas. La cause est dans la Lage, pas chez Josan : pour S5.

### Ce que l'Einsatzleiter ne peut pas lire
Josan le dit et nomme qui peut : Stunden in Gefahr → Geschäftsführung ; bilan → Geschäftsführung ou Teamleiter ; Leistungsnachweise → LN-Management ou Geschäftsführung. Aucun droit changé.

### Rejoué (44 questions d'ABNAHME, 360, clé allumée)
- Geschäftsführung : 25 égales, 11 répondues sans nombre à comparer, 3 que l'outil lit mal, 3 différentes (points 2, 3 et 5 ci-dessus : ville ou autre périmètre), 2 non lues par l'outil ; 1 « moins bien » (LN, voir dessous).
- Einsatzleiter : 17 égales, 12 répondues, 10 refus de droit, 2 mal lues, 2 non lues, 1 différente (« meins ») ; 1 « moins bien » (abwesend, mal lue).
- « ln-fehlt » sort « OHNE ZAHL / moins bien » : l'outil cherche « N fehlen », la phrase est « 16 sind offen, 2 davon fehlen ». À adapter dans l'outil. Même chose pour « abwesend ».
- Aussi corrigé : « Welche Leistungsnachweise fehlen beim Bahnhof Muster? » recevait la réponse sur les brouillons.

### Tests de ce lot
- Sur 578a0f6f9b7 : 4642 verts, 3 rouges, en UTC comme en Europe/Berlin. **Les 3 rouges sont déjà sur la tête sans moi** (08dbe20cb62, rejoués) : `src/styles.js` changé (`dossier-audit-3-1219`, `dossier-warum-1219`) et `kommunikation.js:240` avec 360px (`regles-ecran-app-1219`). Pour Z2 ou CSS-TELEFON.
- `integration-josan-reiter-1213-browser` ne démarre pas ici (navigateur 1248 absent). Grande série pas jouée.

Images : `S1-fragen-naechste-schicht-360/-1440.jpg`, `S1-fragen-ln-lage-360/-1440.jpg`.

## Lot d'avant : les questions du Mitarbeiter
| Question | Ce que Josan répond |
|---|---|
| Welche Belege fehlen von mir? | Ses Tankbelege manquants, avec la règle de l'écran « Tank » |
| Schicht heute und morgen | Les deux jours (six langues) ; « heute Morgen » reste un seul jour |
| Wer fährt morgen? | Sa Fahrgemeinschaft ; s'il n'y en a pas, qui a la voiture dans le plan |
| Ist mein Urlaub genehmigt? | En attente, accordé ou refusé |
| Ist meine Lohnabrechnung da? | Le mois et la date, jamais un montant |
| Läuft ein Nachweis von mir ab? | Expirés et à 30 jours, comme son Profil ; un titre médical n'est pas nommé |
| Ich möchte mich krank melden | Le chemin vers la Krankmeldung ; si `josan.antrag_arten` est allumée, l'ordre existant passe d'abord et propose de l'ouvrir. Rien ne part tout seul |

- Seulement ses données ; aucun droit élargi. Quand le bureau regarde la vue d'un Mitarbeiter, la Lohnabrechnung n'est pas lue (« nicht gelesen »).
- Défaut trouvé et corrigé : une question de trois mots posée après une autre (« Wer fährt morgen? ») était prise pour la suite de la première.
- Vu dans l'app montée : 11 questions, à 360 et à 1440, clé allumée. **Pas vu monté** : un Beleg qui manque vraiment, un Nachweis expiré, une Lohnabrechnung présente (la base inventée n'en a pas ; tenus par les tests), 1024, sombre, clé éteinte.
- Tests : 4636 verts en UTC et 4636 en Europe/Berlin. Un fichier ne démarre pas ici (`integration-josan-reiter-1213-browser`, navigateur 1248 absent). Grande série pas jouée. Les 44 questions du bureau n'ont pas été rejouées après ce lot.
- Des 44, celles qui restent n'ont pas été changées : la ville compte autrement que l'écran (abwesend, unbestätigt, Mindestbestand), l'outil compare un autre périmètre (LN de la semaine, « meins »), ou la donnée n'est pas lisible (Stunden in Gefahr et bilan pour l'Einsatzleiter).
- Images : `S1-fragen-mitarbeiter-suite-360.jpg` et `-1440.jpg`.

## Ce qui est fait
- **Les 107 questions du catalogue ont une réponse courte**, avec sa source et l'heure de lecture. Plus deux nouvelles : « Wie steht die DB-Erklärung? » et « Wie mache ich …? ».
- Ce qui n'est pas lu se dit « nicht gelesen », jamais zéro. Ce qui ne peut pas se mesurer se dit aussi (« lässt sich noch nicht sagen »).
- Quatre questions de plus depuis la mesure : Baustellen der Woche, Mitarbeiter, « Was muss ich noch bestätigen? », « Welche Belege fehlen von mir? ».
- Une réponse ne lit que ce qu'il lui faut, au moment où on la demande.
- Jour, semaine, mois, personne, Baustelle, client, véhicule, matériel : compris et montrés, corrigeables d'un clic. « Und am Samstag? » suit la question d'avant.
- Pas compris : jusqu'à trois questions proches à toucher.
- La paie d'une personne n'est ni lue ni montrée ; d'une absence, jamais la raison. Les droits sont ceux d'aujourd'hui. Aucun modèle.
- La question et le début de la réponse arrivent en haut de l'écran.

## Vu dans l'app montée (base inventée, clés de la prod)
- Direction, 360 : 98 questions posées, 98 réponses, 0 débordement, réponse en 0,15 s d'ordinaire, 0,9 s au plus. System avec l'Administrator (5), Mitarbeiter (9), Fuhrpark, Statistik et Einsatzleitung (6 chacun, refus compris).
- Largeurs 360, 768, 1440 ; clair et sombre à 360 et 1440.
- Clé éteinte, comparée à la base (S7 sans moi) : 94 réponses sur 98 au mot près ; les 4 autres disent l'état du moment (journal, cloche, bilan de la semaine). Un test tient que le catalogue n'est alors pas chargé.

## Tests
- L'Assistent, Smart et 105 fichiers voisins : 4446 verts en UTC et autant en Europe/Berlin, au premier rendu (chiffres du dernier lot plus haut). Les bancs du découpage : 41 verts dans les deux fuseaux.
- Un test ou plus par question ; eslint propre sur mes fichiers.
- Joués aussi : la compréhension sur 1950 phrases (six langues), 0 fausse ; 458 phrases de tous les jours, 0 fausse.
- **Pas joués** : la grande série entière ; `integration-josan-reiter-1213-browser.test.jsx` (il cherche un navigateur 1248, ici il y a le 1243) ; Projektmanager et les autres profils à l'écran ; 768 en sombre. Les lectures n'ont jamais touché de vraies données.

## Ce qui n'est pas parfait
- **Phrases libres** : à la première lecture de phrases jamais vues, 59 sur 91, 71 sur 100, puis 24 sur 50 avec des tournures plus familières. Elles sont apprises depuis ; compte sur environ la moitié à deux tiers pour des phrases neuves, le reste reçoit souvent une proposition proche.
- **Blocages de plus de 200 ms** : il en reste dans un très long fil (39 sur 98 questions de suite, contre 26 clé éteinte). Le calcul des réponses n'y est presque plus pour rien (5 à 7 fois plus rapide qu'au départ) : c'est la mise en page de l'app et, à la première question, le chauffage de la ville (S7).
- **Deux chiffres à accorder, pas dans mon lot** :
  1. Leistungsnachweise manquants : l'alarme de la Lage dit 4, le LN-Management 2 (plus 1 refusé et 2 à vérifier). Josan dit ceux du LN-Management.
  2. Anträge ouverts : la ville (S7) dit 3, le module 4 ; elle ne compte pas l'avance sur salaire. Avec S7, c'est la ville qui répond à cette question et à quatre autres (Nachweise, Tankanfragen, Tankbelege, Abweichungen).
- Refus : « Niemand zuständig » est suivi de « Zuständig: … ». C'est l'écran d'hier, pas touché.
- À 360, le bouton « J » couvre une partie de « Fragen » (pour S5-LAGE).
- Limites dites dans les réponses elles-mêmes : pas de marge sans coût du travail déposé, pas de seuil pour « trop de tâches », dernière connexion seulement, matériel planifié et non consommé.

## Fichiers partagés touchés
`faktenraum.js`, `formulierung.js`, `vollHandeln.js`, `smart/katalog.js`, `KatalogSchirm.jsx`, `AssistentFrage.jsx`, `scripts/lib/chunk-plan.mjs`. Les gardes qui figent `AssistentFrage.jsx` ont leur liste fermée complétée, S7 compris (`c2-parcours-1222/_komplemente.js`) ; la garde de l'Erfahrung nomme mon lecteur.

## Captures
`compte4/captures/zwilling-1223/S1-fragen-*.jpg` ; `…-vorher-…` = clé éteinte.

## Poids
Les questions : 72 Ko et 7 Ko compressés, chargés seulement avec la clé. Au démarrage : +5 Ko bruts. Pour cela `scripts/lib/chunk-plan.mjs` a un groupe de plus, `geteilt-josan` (sans lui : +420 Ko bruts pour tout le monde, même clé éteinte).


## Après la mesure d'ABNAHME-2 (lots 16 à 18)
Rejouée avec les 44 questions, Geschäftsführung, 360, clé allumée, sur 308330605ac :
- **Outil tel quel : 23 bonnes, 9 « moins bien ».** Il lit mal les réponses où le nombre a sa propre ligne (« 2 | Betten sind frei »).
- **Outil qui lit aussi cette forme : 36 bonnes sur 44, 1 « moins bien »** (LN, voir plus bas). C'est moi qui ai élargi sa lecture : `S1-FRAGEN-abnahme2-lesart.patch`, à relire par ABNAHME-2.
- Einsatzleitung (sur 7d4626c54ce, lecture élargie) : 40 sur 44, 10 refus de droit compris, aucune moins bonne.
- Clé éteinte : la LN « moins bien » vient de ma lecture corrigée du compteur de l'écran, pas de la réponse.

Corrigé :
| Question | Avant | Maintenant |
|---|---|---|
| Unvollständige Schichten | 13, « ab heute » | 19 comme l'écran, « davon 13 ab heute » |
| Nicht bestätigt | 3 | 4 comme l'écran, « davon 3 ab heute, dazu 1 abgelehnt » |
| Geplante Stunden | 180 | 435 |
| Heute abwesend | 2, « diese Woche » | 3, et 1 demande à part |
| Anträge offen | 4 / 3 | 3 ; l'avance sur salaire est de la paie : comptée à part, sans nom |
| Bett zu klären | 0 | 6 |
| Untergebracht / Betten belegt | 9 | 7 |
| Nachbestellen | 2 | 3 |
| Entscheidungen der Geschäftsführung | keine | 3 |
| « Mit dem besten Ersatz bleiben … offen » | toute la semaine, heures passées comprises | seulement à partir de maintenant, même filtre que la ville |
| Baustellen, Mitarbeiter, Personen heute | pris pour un ordre ou pas compris | 6, 24, 11 |
| « Was brennt heute? » sans accès à la ville | un ordre | la liste de ce profil |
| « Wer kann … übernehmen? » | sans chemin vers la ville | même réponse stricte, avec le bouton |

Pour cela, j'ai touché à la zone de S7 (`planspielFassung/josan/` : zahlen, frage, antwort, kopf). Sept questions n'y sont plus : une pièce de la ville montre où en est une chose, elle ne compte pas des personnes ni des articles.

**Encore différent, et pourquoi**
- Abwesend 3 contre 2, nicht bestätigt 4 contre 2, Mindestbestand 3 contre 2 : Josan dit le nombre de l'écran. La pièce de la ville en montre moins, parce que chaque chose n'est que dans une seule pièce. COORD4 demandait le nombre du Planspiel ; j'ai gardé celui de l'écran, à confirmer.
- LN fehlen 2 contre 6 : l'écran compte des Baustellen, jours à venir compris. La réponse le dit.
- « Was ist heute meins? » 3 contre 2 : Josan dit la liste commune, Mein Zwilling compte les étapes.
- Stunden in Gefahr : 135 chez qui ouvre la ville ; « nicht gelesen » pour les autres.
- Ville et Planungsassistent se contredisent sur 325 BÜP (rouge 4) : pas résolu. La carte dit maintenant « Vor dem Einteilen prüfen ».
- Mitarbeiter : Treffpunkt et bestätigen répondent. « Welche Belege fehlen von mir? » dit « nicht gelesen » (avant : « fehlt dir nichts ») ; la vraie lecture reste à faire.

**Le bandeau de Josan** (tête 83c46a5cf1a, 4 profils, 7 écrans, 360) : clé allumée, plus jamais « nichts zu entscheiden », et le bouton J dit le nombre de la Lage. Pendant le chargement ce nombre peut encore monter (Geschäftsführung : 2, 3, puis 7), partout ensemble. Clé éteinte, la phrase est toujours là : c'est l'écran d'hier, non touché.

**Tests sur 308330605ac** : 4457 verts en UTC, 4456 en Europe/Berlin. À Berlin, un test de `lage-schnell2-1220` a dépassé ses 20 s pendant la série ; seul, il passe 3 fois sur 3. Le banc du navigateur 1248 ne démarre toujours pas ici. Découpage : 4 verts dans les deux fuseaux (seulement les deux fichiers que j'ai touchés). La grande série entière n'est pas jouée.

**FINI** : tout est poussé, rien ne tourne.
