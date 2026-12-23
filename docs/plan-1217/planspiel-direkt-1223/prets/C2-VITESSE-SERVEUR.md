# C2-VITESSE-SERVEUR (ligne 3) : lire vite, garder la dernière lecture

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
