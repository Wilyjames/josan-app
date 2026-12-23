# S1-FRAGEN : le catalogue des questions (V5 §4.2) et la grammaire (§6)

- Branche `c4/smart-josan-fragen-1223` @ b9a13378af7aa4ae030173e25bcf1efe7e282215, posée sur `c4/zwilling-smart-tete-1223` @ e722f641300 (deux commits de plus : ba491c0122d et b9a13378af7)
- Base : `reprise/c2-h96-tete-1223` @ c8df5beecde, et S7-EINS (`c4/smart-josan-eins-1223` @ b5d402101da) réunie dedans : **poser S7 d'abord**. La tête actuelle (3ad4ba9ac80), S2, S3, S5 et S6 se réunissent sans conflit (essayé avec git, pas testé).
- Clé : `josan:zwilling_eins_1223`, créée par S7, seulement lue ici. Aucune migration, aucune clé neuve, rien de posé ni d'allumé.

## Dernier lot : les questions du Mitarbeiter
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
