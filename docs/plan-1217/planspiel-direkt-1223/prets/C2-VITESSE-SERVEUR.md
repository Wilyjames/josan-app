# C2-VITESSE-SERVEUR : le serveur en un seul jeu, sept migrations

**PRÊT · `c2/serveur-eins-1223` @ 4681f6de04e** · base 3ad4ba9ac80 (h96d) · CONTROLE-OK · aucune clé à allumer, aucun fichier de l'app.
Réunit `c2/vitesse-serveur-1223b` et `c4/app-srv-schnell-1223` @ ff2b07a6291. Ne pose plus rien de ces deux branches séparément.

## Ordre de pose, strict
| Migration | Ce qui change |
|---|---|
| 20261223134000 | Rappel horaire : une cloche n'est plus comparée à tout le plan |
| 20261223135000 | Tick des 5 minutes : le personnel n'est recalculé que si quelque chose a changé, et une fois par heure |
| 20261223620000 | La carte des clés (87 Ko) n'est plus décompressée à chaque lecture |
| 20261223621000 | La décision « ce compte lit-il cette clé ? » garde son plan |
| 20261223622000 | `kv_zeilen_lesen` lit chaque ligne une fois au lieu de deux |
| 20261223623000 | `zwilling_fakten_melden` écrit tous les faits d'un coup |
| 20261223624000 | Le journal et les profils du Zwilling gardent leur plan |

- **`read_from` sans compression :** la version du compte 4 est gardée. Elle agit tout de suite et contrôle que la valeur n'a pas changé ; la mienne attendait une écriture de clé. **Aucune écriture de clé n'est donc nécessaire.**
- **Aucune fonction n'est remplacée deux fois.** `dokumente_ablauf_pruefen` ne l'est que par 135000 ; `waechter_uhr_ticken` n'est pas touchée.

## Quand
Aucune ne demande d'arrêt. 620000 ferme `app_config` un instant et attend le verrou 5 s au plus : pose-la entre deux ticks (minutes 8 ou 9, 18 ou 19, 28 ou 29…), jamais aux minutes 0 à 6. Si elle échoue, rien n'est posé : relance-la. Le plus calme reste le soir, après 18 h.

## Avant la pose
Lance V1 et V2 de `docs/plan-1217/compte2/besoins/serveur-eins-1223-VOR-NACH.sql` (lecture seule).
- **V1 doit rendre « true » partout.** « false » sur `v2_erinnerung_empfaenger_lauf` ou `dokumente_ablauf_pruefen` : ne pose pas cette migration, elle écraserait un autre corps. Ailleurs, la migration laisse la fonction telle quelle et avertit.
- **V2 dit si P2 et P3 (20261222122000 et 20261222123000) sont en base.** Leur absence n'est pas voulue de mon côté. Si V2 dit « false », leurs clés sont allumées pour rien et il faut les poser.

## 20261223621000 et les droits de lecture
**Aucun profil ne lit une clé de plus ni de moins :** le texte de chaque règle est repris mot pour mot, seule son enveloppe change.
Vérifié deux fois :
- banc du compte 4 : 16 profils, plus service, anonyme, compte inconnu et compte désactivé, sur toutes les clés du banc et sous plusieurs cartes de clés ;
- mon banc d'ensemble : mêmes lignes visibles et mêmes réponses pour les 16 profils, avec la carte des clés du 23.12.

## Mesures (banc PGlite, données inventées, carte des clés du 23.12., ms, médiane)
| | Avant | Après |
|---|---|---|
| Rappel horaire (800 cloches ouvertes) | 30 736 | 249 |
| Tick des 5 minutes | 4 018 | 697 |
| `kv_zeilen_lesen`, 20 clés, chefin | 60 | 28 |
| `kv_zeilen_lesen`, 20 clés, einsatzleiter | 40 | 23 |
| `kv_zeilen_lesen`, 20 clés, Mitarbeiter | 23 | 12 |
| `kv_tabellen_lesen`, 20 clés, chefin | 62 | 40 |
| `app_state`, 20 clés sous les droits, chefin | 50 | 17 à 22 |
| `zwilling_fakten_lesen`, chefin | 25 | 19 |

**Sans vrai gain :** `zwilling_regler_lesen`, `netz_eskalation_lesen`, `netz_zwilling_verlauf`, et les lectures d'un Mitarbeiter par `kv_tabellen_lesen` et `app_state_eigen_viele_lesen` (environ 350 à 530 ms sur ce banc). C'est la suite.
Rien n'est mesuré en production. Mesures du compte 4 sur PostgreSQL 17 : `prets/SRV2-SCHNELL.md`.

## Joué
- Le jeu entier posé puis retiré : mêmes réponses pour 16 profils sur 15 lectures, seules les fonctions prévues changées, droits d'exécution égaux ; les sept inverses rendent chaque fonction à l'identique.
- 232 bancs voisins, UTC et Berlin : 12 fichiers rouges, les mêmes sur la base. 6 autres étaient dus au jeu : corrigés, rejoués, verts. Parmi eux, ma table technique n'avait pas de classe, ce qui aurait bloqué la remise à zéro d'usine.
- 2 rouges de chronomètre sous charge (`fakten-melden-auf-einmal`, `dat-dateien-perf`), verts une fois rejoués.
- Pas joués : la suite entière, l'app montée, la préproduction.

## Après la pose
- **Tout de suite, N1 :** compression vide, 23 fonctions gardées, et une date au premier tick.
- **Une heure après, N2 :** le tick doit passer nettement sous 3 s, le rappel horaire sous 1 s. Un tick par heure reste plus long : c'est le passage complet.
- **Le lendemain :** L5 de `vitesse-serveur-1223-LECTURE.sql`, deux fois à 30 minutes d'écart.

## Revenir
`supabase/rollback/<numéro>_…_inverse.sql`, **dans l'ordre contraire** : 624000 d'abord, 134000 en dernier. Seul cet ordre est prouvé. La table `waechter_gemerkt_1223` reste, sans lecteur.

---

# Avant : ligne 3 : lire vite, garder la dernière lecture

PRÊT · `leseFenster.js`, `vorn.js`, `vergessen.js`, `ablage.js`, branchés dans `dauerlauf.js` et `lauf.js` · migration 20261223110000 · c2/direkt-serveur-1223 @ 35d398688c3 · égalité 200 692/200 692 valeurs (BAU et EINZEL, avec et sans fenêtre, même ordre) · carte 2,4 à 2,5 s

Contient c2/direkt-lauf-1223 @ bd67202eb52. Sans conflit avec h96, bau et la réunion du compte 4. 78 tests en UTC et à Berlin, dont PGlite. 51 bancs voisins : 4 rouges, les mêmes sans ce lot (audit-gesten, q9-textes). Statistik : 1 029/1 029. lot_fini CONTROLE-OK, --pruefen à 0.

## À poser par COORD2
- **20261223110000_planspiel_fassung_ablegen_1223** (+ inverse). L'ordre avec la table de h95 est libre ; sans la table, l'appel répond 42P01 et la page continue. **Je n'ai pas vu h95** (pas encore poussé) : la table du banc est imitée d'après le contrat, `inhalt` joué en `text` et en `jsonb`. Une colonne obligatoire de plus dans h95 ferait échouer la fonction : à vérifier en staging.
- Direction seulement (chefin, master). Tout ou rien : une partie déjà rangée qui manque = refus. Jamais une lecture plus vieille que celle rangée. `hinterlegt_am` = l'heure de la LECTURE.

## Pour C2-VITESSE (l'hôte)
```js
import { letzteLesung, ablageNeu } from '…/direkt/ablage.js'
const alt = await letzteLesung(supabase, fassung, ['d1','d2','d3'])   // { teile, gelesen } ou { teile: null, grund } : à montrer tout de suite, avec son heure
const ablegen = ablageNeu(supabase, fassung)                          // une par page ouverte
// dans fertig(s) : await ablegen({ gelesen: s.gelesen, teile: { d1, d2, d3 }, bericht: s.bericht })
```
Un passage où un Teil a échoué ou été laissé de côté n'est pas rangé ; sinon au plus toutes les 5 minutes. **Tant qu'un Teil attend un livreur absent (`stunde`, `bauer-profil` aujourd'hui), rien ne se range.** Les autres profils n'ont pas de lecture rangée : la table est à la direction.

## Mesures (monde inventé, 1440, Chromium, 27 Teile, réseau 80 ms ajouté)
| | sans fenêtre | avec |
|---|---|---|
| Requêtes, premier passage | 531 à 575 | 218 à 302 |
| Carte là (quellen, appstand, graph, kurz, eingang), base qui répond en parallèle | 2,5 à 2,7 s | **2,4 à 2,5 s** |
| Passage entier, base en parallèle | 9,7 s | 9,2 à 9,6 s |
| Carte là, base du banc (une requête à la fois) | 7,4 à 7,7 s | 6,3 à 7,0 s |
| Passage entier, base du banc | 17,7 à 18,4 s | 15,1 à 15,6 s |

« En parallèle » : réponses enregistrées, rendues après leur durée en base + 80 ms ; 28 à 42 requêtes n'y étaient pas et sont allées à la base du banc. **390 px, processeur 4 fois plus lent, base du banc : carte 10,4 s, passage 35 s** (mesuré avant la dernière correction). Le but des 3 s n'est donc prouvé qu'au bureau. Pas mesuré sur la vraie base.
Refaire : `browser.mjs … --latenz 80 [--fenster 0]`.

## Pour les autres
- **C2-PLAN-BILD (`bau`)** : mettre `gern: ['AS']`. Dans la chaîne d'origine, sans l'état de l'app lu avant, l'Einsatzleitung dit « Bestätigt: nicht gelesen » alors que la réponse existe (« alle haben zugesagt », « 1 Zusage fehlt »), et Finanzen diffère de quelques centimes. 224 valeurs. Pas revérifié avec le nouveau socle.
- **Toutes** : pendant un passage, l'app elle-même écrit parfois (`zwilling_auftrag_anlegen`, 39 fois au démarrage sur une base vierge). Ce n'est pas un Teil. Une fonction qui n'est ni `…_lesen` ni dans `FENSTER_LESER` compte comme une écriture et vide la fenêtre : si ton Teil appelle une lecture au nom différent, ajoute-la à cette liste (le banc vérifie qu'elle ne change rien).

## Corrigé en route : des valeurs gardées toute la session
L'app garde les coûts par Baustelle pour la SESSION, les prix 5 minutes, les Belege 1 minute, Verwaltung, Fuhrpark et Material 30 secondes. En direct, une facture changée serait restée invisible jusqu'au rechargement, sous une heure de lecture fraîche. Chaque passage les oublie maintenant d'abord (`vergessen.js`), sauf si seuls des messages ou avis ont changé.
- Vérifié en comptant les relectures : avant, la vieille valeur était resservie ; après, relue une fois. Dans ce monde inventé, l'écart ne se voyait pas à l'écran.
- `gleich.mjs --aendern` vide cette mémoire avant son passage « tout neuf » : sans cela, il ne pouvait pas voir ce défaut. À refaire pour les Teile qui passent par Finanzen ou Projekte (`aenderungen/geld-und-bestand.mjs`).
- **Fichier de paie touché** : `statistik/lohnkosten.js`, une ligne : les sommes par mois se lisent ensemble au lieu de l'une après l'autre. Mêmes valeurs, même erreur (test).

## Pas atteint
**« Vu en moins de 5 s » après un changement** : sur la base du banc (une requête à la fois, +80 ms), une Absage est dans `graph` après 4,6 s, dans `einzel` après 4,6 s, dans les maisons (`bau`) après 9,8 s. `bau` recalcule ses 34 lieux à chaque réponse ; à moi seul je ne peux que raccourcir ses lectures. Piste pour C2-PLAN-BILD : ne relire que les lieux dont une source a changé (`{ geaendert, alt }` du socle).

FINI · ligne 3. Libre pour un contrôle de la Réserve.
