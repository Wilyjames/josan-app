# PREUVE-T5 — relecture adverse H2-bis tour 5 (5ed312f0c)

**Verdict : ACCEPTÉ**, avec une réserve majeure HORS CONSIGNE à trancher par le coordinateur (MA-1 ci-dessous).

- Commit : 5ed312f0c, en avance rapide depuis bf019f459.
- Patch-id `--stable` : 10f4861e44a20a7f475238757b5a36cea8f3c7e8, conforme à l'annonce (10f4861e44a2…).

B-1 est fermé. Une entrée `spur_zu_gross` n'écrase plus jamais le serveur, et je n'ai trouvé aucune route où une valeur du collègue disparaît.
Les points (1), (2), (3) et (4) de la décision sont tenus dans storage.js. Le seul trou restant tient à l'écran : en ligne, le geste « Meine Version als Datei sichern » n'est pas atteignable (MA-1).

## Sondes rejouées sur 5ed312f0c (sondes de origin/coord/preuves-h2b-t3)
- S1 à S8, toutes corrigées :
  - S1, S2 et S3 (128) : garées `spur_zu_gross` avec `sv` ;
  - S4 : 50 sSet → 50 lectures et 50 écritures ;
  - S5 : la ligne suivante est gardée ;
  - S6 : `gesendet` en mémoire ;
  - S7 : `motiv:"a-…"` ;
  - **S8** : `bestaetigen:false`, toujours garée, le serveur garde `KOLLEGE-`.
- N1 : `serveur249:"KOLLEGE-249"`.
- N2 : `serveur:"KOLLEGE-0"`.
- N3 : la décision n'a pas pris, l'entrée est regarée `spur_zu_gross`. Le serveur garde `NEUER-249`, et `MEINS-249` reste dans `ausstand:schreiben`.
- N4 (9 jeux de caractères) : le bord est toujours exact. Le dernier envoi pèse 65 536 octets, et l'octet suivant est garé.
- N5 : NUL et surrogat seul sont acceptés (double échappement).

## Routes cherchées pour une perte de la valeur du collègue
| route | résultat |
|---|---|
| `ausstandBestaetigen` par tout appelant (OfflineLeiste, Diagnose `warteschlangeRejeu`, tests) | La garde est DANS `ausstandBestaetigen` (storage.js:1140) : refus pour tout appelant. M-F le prouve. |
| Diagnose : garée → Verwerfen → « Wiederherstellen » (T3) | Revient garée `spur_zu_gross`, le serveur garde `KOLLEGE-249`. Le rejeu rend `"wartet auf Bestätigung"` (voir mi-1). |
| La branche spur de `zusammenfuehrenUndSenden` (2400) | Inconditionnelle : une entrée décidée pour une AUTRE cause est garée aussi. M-G le prouve. |
| Rechargement entre décision et envoi, puis le collègue réécrit (T5, cause `vorab_ohne_ausgangsstand`) | `entschiedenAuf:2` survit au rechargement ; le serveur passe en v3 ; la décision s'efface (`entschiedenGilt`) et l'entrée est regarée. Le serveur garde `NEUER`. |
| Deux onglets sur le même disque : B relit la clé AVANT l'écriture du collègue, puis saisit (T4b) | Le sSet de B part avec `erw v1` : collision, et le serveur garde `KOLLEGE-249`. |
| Nouvelle saisie sur une clé garée (T4) | L'ancienne saisie va au Papierkorb (« … von einer neuen Eingabe abgelöst — hier aufbewahrt »), et la nouvelle est jugée à son tour. |

Hors lot, pour mémoire : dans T4, l'onglet B n'avait JAMAIS lu la clé et aucun `spiegelstand` n'existait. Son sSet part sans `erw`, donc en upsert aveugle, et KOLLEGE est écrasé. C'est le comportement général de sSet sans version connue, antérieur à H2-bis. Dans l'app, la clé est lue avant d'être écrite.

## Le fichier téléchargé (`ausstandAlsDatei`, T1)
- Contenu : exactement `{key, ts, gesichertAm, wert}`. `wert` est MA saisie entière (`MEINS-249` présent) et ne contient rien de KOLLEGE.
  Aucun `konto`, `erw`, `intent`, `rf`, `fb` ni `entfernen`. Aucun secret.
- Nom : `meine-version-<clé assainie [A-Za-z0-9_-]>-<ts>.json`. Exemples :
  - `meine-version-plan_week_14_09-20_09_26-5000.json`
  - `state:../../etc` donne `meine-version-state_etc-5000.json` (pas de traversée de répertoire)
- mi-2 · une clé qui porterait une adresse la recopie dans le nom (`file:max.muster@firma.de/…` donne `file_max_muster_firma_de_…`).
  Je n'ai pas vérifié qu'une vraie clé en porte. C'est à surveiller, pas bloquant.
- mi-3 · un autre compte n'est refusé que si le compte courant est connu (`e.konto&&id&&e.konto!==id`, storage.js, ausstandAlsDatei).
  Une entrée `konto:"uid-AUTRE"` s'exporte quand `id` est nul (T1, `ok:true`). D'ordinaire, `kontoAngleichen` a déjà garé ces entrées dans `ausstand:fremd`.

## Point 4 : en ligne
- **OfflineLeiste** : `if (online) return null` (OfflineLeiste.jsx:257). En ligne, aucune ligne garée ni aucun geste n'est rendu.
  Pire : le nouveau bouton par ligne « Prüfen & senden » est conditionné par `online && …` dans un composant qui rend `null` en ligne. C'est du **code mort**.
  Le bouton groupé l'était déjà avant ce tour. Le point (2) tient donc trivialement.
- **Tiroir du bureau** (App.jsx `WarteschlangeFuss`, :3943-3947, rendu en ligne) : il montre la ligne garée avec `haltGrundSatz("kollision")`,
  sans dire « zu groß », et un seul bouton « ✕ Verwerfen ». Ce bouton vaut « Version des Kollegen behalten », mais sous l'étiquette générique.
- **Diagnose › Tafel** (WarteschlangeTafel.jsx:66) : en ligne aussi, elle montre la ligne `spur_zu_gross` avec « zu groß, um die Kollegen-Version zu sichern ».
  Elle n'offre aucun geste sur une entrée en file.
- **Réponse** : la Tafel la montre en ligne. Un utilisateur en ligne peut garder la version du collègue (Verwerfen, dans le tiroir), mais il ne peut
  **pas** sauver sa version en fichier sans repasser hors ligne. Or le parcage n'arrive qu'en ligne, pendant la fusion.

## Constats
### Majeur (hors consigne, à trancher)
**MA-1 · « Meine Version als Datei sichern » est inatteignable en ligne** (OfflineLeiste.jsx:257, 394-409 ; App.jsx:3943-3947)
- Scénario : un employé en ligne a une entrée garée `spur_zu_gross`. Il voit au mieux, dans le tiroir, « Verwerfen » sous un motif de collision générique.
- Sa version reste sur l'appareil (file, puis Papierkorb), donc rien n'est perdu. Mais l'un des deux gestes décidés en (1) ne lui est jamais offert.
- Ce n'est pas une faute du lot : l'ordre du 22.10 (« EN LIGNE, le bandeau ne se lève PLUS JAMAIS ») en est la cause.
- Pistes : poser le bouton fichier et l'étiquette « Version des Kollegen behalten » dans la ligne du tiroir (App.jsx, remplacement sur place, 22520 lignes
  gardées), ou laisser OfflineLeiste rendre les seules lignes `spur_zu_gross` en ligne.

### Mineurs
- **mi-1** (warteschlange.js:86-87) : le rejeu Diagnose d'une entrée `spur_zu_gross` rend « wartet auf Bestätigung ». Or aucune confirmation n'est possible :
  le message trompe.
- **mi-2 et mi-3** : nom du fichier et compte inconnu (voir plus haut).
- **mi-4** (storage.js:2342) : le point (3) ne vaut que pour les parcages porteurs de `sv`. Une décision sur une entrée garée « schleife » n'a pas
  d'`entschiedenAuf`, et elle survit à un changement du serveur. Aucune perte : la fusion reste tracée entière, ou garée `spur_zu_gross`.
- **mi-5** : la phrase « zu groß, um die Kollegen-Version zu sichern » est NEUVE et ne figure pas dans la décision. Elle n'est pas passée par le registre.
  Les trois nouvelles phrases n'ont pas de traduction (repli allemand de `tt`).

## « gesendet » sans minuteur (choix accepté par le coordinateur)
T2, avec des écouteurs `pagehide` et `visibilitychange` réels (doublures) :
- avant : `["eingereiht"]` ; après pagehide : `["eingereiht","gesendet"]` ;
- après le sSet suivant : le « gesendet » d'avant part avec le nouveau « eingereiht » ;
- onglet caché : vidé ;
- après 30 sSet puis onglet caché : `eingereiht:32, gesendet:32`.

Aucune perte dans un parcours normal (écriture suivante, fermeture, rechargement, onglet caché). Seul un plantage sans pagehide ni
`visibilitychange` la perd, et le journal n'est lu par aucune logique.

## Mutants (storage.js, remis après chacun, `git diff --quiet` vérifié ; banc h2bis, 64 tests)
| mutant | changement | sort |
|---|---|---|
| M-F | `ausstandBestaetigen` accepte `spur_zu_gross` | TUÉ (3) |
| M-G | la branche spur laisse passer une entrée `entschieden` (le trou B-1) | TUÉ (1) |
| M-H | `entschiedenGilt` ignore la version | TUÉ (1) |
| M-I | grund en clair au journal | TUÉ (1) |

## Bancs, portes, build, invariants
```
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis src/__tests__/h2/ src/__tests__/k4 src/__tests__/k4-*.test.js \
  src/lib/__tests__/k4-teil-abgelehnt-grund.test.js + 46 bancs du bandeau, de la Tafel et de la file (grep OfflineLeiste|WarteschlangeTafel|warteschlange.js|WarteschlangeFuss)
 Test Files  113 passed (113)
      Tests  965 passed (965)       (k4-lesen-schreibt-nie-dokumente compris : vert)
liens.mjs --plan --controle → exit 0 (« la table écrite est celle du code d'aujourd'hui (7820 gestes, 4834 liens ouverts). Rien à relancer. »)
refus-motif-leer.mjs        → exit 0 (0 violation sur 7820 gestes)
npm run build               → exit 0 (built in 6.29s)
wc -l src/legacy/App.jsx    → 22520 (App.jsx non touché)
```
Le commit ne touche aucun fichier drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL-*.json, WELT-DUMP.json ni gate-sweep.json.

Les changements à h2bis-tour4.test.js suivent la décision : mi-5 attend désormais le refus, et mi-3 attend le vidage à pagehide. Ce n'est pas un affaiblissement.

Sondes T1 à T5 (`t5.test.js`), non commitées.
