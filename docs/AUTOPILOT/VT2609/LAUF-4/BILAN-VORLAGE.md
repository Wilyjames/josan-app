# LAUF 4 : la forme du bilan, et ce qu'il lit

Écrit le 11.10.2026 par le lot K13 (clause 545 : « tester le travail de chaque profil dans son entiereté »). Concept : `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md`, §3 bis, §3 ter (point 4), §4.3, §7 et §11. L'outil est `scripts/v10/lauf4/bilan.mjs` ; son banc est `src/__tests__/lauf4/bilan.test.js`.

Ce document dit trois choses : comment le bilan se lit, ce qu'il attend de chaque source (pour que les lots qui écrivent ces sources sachent ce qu'il en relit), et la forme des deux documents qu'il rend.

## 1. Lancer le bilan

| Commande | Ce qu'elle écrit |
|---|---|
| `node scripts/v10/lauf4/bilan.mjs` | `BILAN-<jour>.md` pour chaque jour qui porte un geste ou une preuve, sur les 21 jours et les sept jours d'hiver ciblés (WINTERTAGE de `geste-schema.mjs`, décision Porte 5 §4), puis `BILAN-LAUF-4.md` |
| `node scripts/v10/lauf4/bilan.mjs --tag 2026-12-03` | le seul `BILAN-2026-12-03.md` ; un jour d'hiver (`--tag 2026-12-24`) se lit de même, sans être numéroté « jour N » |
| `--voll` | le bilan du lauf porte aussi la journée entière de chaque profil, jour par jour (long) |
| `--stdout` | affiche au lieu d'écrire |
| `--dir`, `--drehbuch`, `--aus` | un autre dossier de sources, de gestes ou de sortie |

Les documents s'écrivent sous `docs/AUTOPILOT/VT2609/LAUF-4/`. L'outil ne joue rien, n'écrit dans aucune base, n'ouvre aucun navigateur. Il refuse d'écrire un document qui porterait un tiret long ou une ligne de liste à tiret : les textes venus des sources sont nettoyés (un tiret long devient une virgule).

## 2. Les règles de lecture

1. **Un geste sans preuve n'est jamais vert.** Sans ligne de preuve, un geste est « non joué », ou « non jouable » s'il le déclare (`banc.spielbar` ou `ecran.spielbar` à `false`, avec son motif). Il n'entre jamais dans les verts.
2. **Un PASS doit porter sa preuve.** Une ligne PASS qui ne porte aucun des champs de preuve (`lu`, `gelesen`, `lesen`, `werte`, `messung`, `beweis`, `be`, `anker`, `ergebnis`, `basis`, `assertions`, `kontrollen`) est un « vert sans preuve ». Une lecture du banc du lot K2 (`tor` nul, `ergebnis` nul) se prouve par sa liste `lesen`. Une ligne PASS dont une assertion dit `ok: false` est un rouge (« vert contredit »).
3. **Le dernier verdict gagne.** Un geste rejoué garde la dernière ligne écrite. Les lignes d'un même geste qui diffèrent par `rezept`, `spieler`, `kontrolle`, `weg` ou `essai` (par exemple les deux essais du mauvais acteur, par l'interface et par la base) sont jugées chacune ; le verdict du geste est le pire des deux.
4. **Un inconnu se dit inconnu, jamais zéro.** Un jour sans comparateur rend « inconnu » pour les justes et pour chaque classe ; un jour sans mesure de volume rend « inconnu » ; un registre absent le dit en toutes lettres.
5. **Juste veut dire trois fois égal.** Un geste est juste quand il est vert au banc, vert à l'écran, et que le comparateur le classe PASS. Un PASS du comparateur sur un geste qui n'a pas ses deux preuves vertes n'est pas compté juste ; il est nommé.
6. **Une classe A, B ou C est un défaut de l'app** (§4.3), même quand un des deux côtés dit vrai. Les classes I et M sont l'outil et le monde.
7. **OFFEN n'est ni une classe ni un PASS.** Le comparateur du lot K2 laisse `klasse` à null et écrit `stand: "OFFEN"` avec `fehlt` (banc ou ecran) quand un témoin manque encore. Le bilan le compte à part, dit le côté qui manque, et ne le compte jamais juste ni comme un écart.

Le verdict d'un côté, du pire au meilleur :

Le statut se lit dans `statut`, `status` ou `verdict` (le banc du lot K2 écrit `verdict`), sinon dans `ok` en booléen.

| Statut lu | Mot du bilan | Compté joué | Compté vert |
|---|---|---|---|
| FAIL, ou un PASS contredit | rouge | oui | non |
| FEHLER (le banc de K2 n'a pas pu jouer le geste) | outil en échec | oui | non |
| BLOCKED | bloqué | oui | non |
| MONDE (le banc de K2 : le monde ne porte pas l'objet) | monde sans l'objet | oui | non |
| PASS sans champ de preuve | vert sans preuve | oui | non |
| OHNE, ou un statut illisible | sans verdict | oui | non |
| FREI | libre, sans verdict | oui | non |
| SKIP | sauté | non | non |
| NICHT_SPIELBAR écrit par le banc, ou aucune ligne et le geste se déclare non jouable | non jouable | non | non |
| aucune ligne | non joué | non | non |
| PASS avec sa preuve | vert | oui | oui |

## 3. Ce que le bilan lit, source par source

| Source | Lot | Ce que le bilan en relit | Si elle manque |
|---|---|---|---|
| `drehbuch/<jour>.<quelle>.json` | K5 à K8, K10, K4 | les gestes, par `liesDrehbuch` de `geste-schema.mjs` : `id`, `tag`, `uhr`, `akteur`, `quelle`, `tor`, `text`, `kette` et `glied`, `liens`, `nach`, `herkunft`, `aufgabe`, `deckt`, `banc` et `ecran` | aucun geste : le bilan le dit ; une faute de schéma est un point qui bloque |
| `BEWEIS-BANC-<jour>.jsonl` | K2 | la ligne de `banc/spieler.mjs`, une par geste : `id`, `verdict` (PASS, FAIL, FEHLER, MONDE, NICHT_SPIELBAR), `motif`, `ergebnis` (`erwartet`, `erhalten`), `kontrollen` (`kontrolle`, `verdict` PASS, FAIL ou NICHT_SPIELBAR), `lesen`, `werte` ; les contrôles du Gate Sweep sont comptés depuis `kontrollen` ; une ligne `art: "orakel"` (`geprueft`, `gleich`), si le banc en écrit un jour, prime pour l'oracle du soir | chaque geste du jour est « non joué » au banc ; contrôles inconnus |
| `BEWEIS-<jour>.jsonl` | K9 | le format du LAUF 2 : `id`, `statut`, `grund`, `spieler`, `rezept`, `lu`, `assertions`, `be` ; une ligne `art: "orakel"` aux jalons | chaque geste du jour est « non joué » à l'écran |
| `VERGLEICH-<jour>.json` | K2 | la forme de `vergleich.mjs` : `{ tag, summe, gesten: [ { id, klasse, stand, motif, fehlt?, banc: { verdict }, ecran, orakel: { ergebnis, werte } } ] }` ; `klasse` vaut PASS, A, B, C, I ou M, ou null avec `stand: "OFFEN"` ; `motif` dit la cause (et le sens d'un C) ; l'oracle du jour se tire des entrées dont une valeur cite un chemin d'oracle (`orakel.werte[].orakel`) : au banc, jugées si le banc a joué, égales si non classées A ; à l'écran, jugées si classées PASS, B ou C, égales si PASS. Un bloc `orakel: { banc, ecran }` à la racine, s'il existe, prime ; `ursache`, `richtung` et une liste à la racine sont aussi lus | justes, classes et oracle inconnus pour ce jour |
| `VOLUMEN-<jour>.json` | M2, la fenêtre de jeu | la forme du LAUF 3 (`tag.mjs`) : `debut.octets_total` et `fin.octets_total`, ou `erreur` | volume inconnu, « non mesuré » |
| `DECKUNG-PLAN-LAUF-4.json` | K11 | la forme de `deckung-plan.mjs` version 4 : `resume`, `familien` (`gesamt`, `ausgeschlossen`, `banc`, `ecran`, `beide`, `trous` par famille), `fehlendeQuellen`, `trous.gesamt` et `trous.parFamille`, `ausschluesse.angewendet` et `ausschluesse.nichtAngewendet` (chacune avec `id`, `motif`, `signiert`), `ketten[].maillons` (le nombre de maillons attendus de chaque chaîne), `nichtZuDecken` ; une exclusion signée de clef « profil-modul:<profil>\|<vue> » marque sa case « exclu » dans la matrice | éléments sans geste et maillons attendus inconnus |
| `LIENS-LAUF-4.json` | K1 | la forme de `liens.mjs` : `{ liens: [ { id, fait, art, ecrivain: { porte, modul, datei, zeile, ecriture, via? }, lecteurs: [ { modul, ecran ou fonction, datei, zeile, weg } ], provenance } ], rayes, horsDesLiens, matrice, portes, fonctions }` ; `id` vaut `<porte>><fait>`, celui que nomme `liens` d'un geste ; le nom affiché vient de `ecrivain.modul` et des modules uniques de `lecteurs` ; un lien du registre non cité par un geste se dit « sans geste », un lien cité par un geste et absent du registre se dit hors registre, jamais rayé (le rayé de K1 est une confrontation aux documents, sans id de geste) | nombre de liens attendus inconnu ; seuls les liens que les gestes nomment paraissent |
| `PROFILE-LAUF-4.json` | K10 | `{ profile: { <profil>: { menue: [ { view, label, v3, deckung } ], aufgaben: [ { id, takt, v3 } ], zuErledigen } } }` ; `zuErledigen` vaut soit `{ geliefert: [ { box, wo, beleg, was } ], fehlend: [ { box, beweis } ] }` (relevé approfondi), soit `{ boitesVues: [ … ], coquilleCommune, note }` (relevé direct) | cases attendues de la matrice, tâches de métier et boîtes « zu erledigen » inconnues |
| `src/diagnose/gate-sweep.json` | déjà au socle | le module de chaque porte (`tore[].porte` et `modul`) | le geste se range sous l'écran qu'il lit |

Les trois registres du lauf se cherchent d'abord dans `LAUF-4/`, puis dans `docs/AUTOPILOT/VT2609/` (le §14 du concept les y range). Une ligne de preuve qui ne renvoie à aucun geste du Drehbuch ne colore rien ; le bilan les compte.

Deux remarques pour les lots qui écrivent ces sources :

1. Le joueur de l'écran (K9) propose la classe « ecart » quand tout est présent et que la valeur diffère ; c'est au comparateur de choisir A ou B en regardant le banc. Une entrée de `VERGLEICH` qui garde « ecart » est comptée « classe inconnue », jamais rangée d'office.
2. Une ligne de preuve d'un essai qui n'est pas le geste lui-même (un contrôle du Gate Sweep, le second essai du mauvais acteur) garde l'`id` du geste, et se distingue par `kontrolle`, `weg` ou `essai`. Un suffixe `#…` après l'`id` est aussi relu.

## 4. Comment une case, un maillon ou un lien prend son état

Une case de la matrice, un maillon de chaîne, une tâche de métier et un lien rassemblent des gestes. Leur état est :

| État | Quand |
|---|---|
| vert | chaque geste est vert au banc et à l'écran, et le comparateur n'a aucun écart sur eux |
| rouge | un geste est rouge, bloqué, en échec de l'outil, sans l'objet du monde, vert sans preuve ou sans verdict d'un côté, ou le comparateur a un écart sur lui (OFFEN n'est pas un écart) |
| banc seul | chaque geste est vert au banc, l'écran n'a pas encore tout joué |
| en cours | une partie est jouée |
| non joué | des gestes existent, aucune preuve verte |
| ouvert | le relevé des profils attend la case, aucun geste ne la joue |
| sans geste | un lien du registre ou une tâche du relevé qu'aucun geste ne porte |
| exclu | par la liste signée de le propriétaire (§12, décision 4) |

Une chaîne est verte quand chacun de ses maillons l'est ; un maillon sans geste est un trou. Sur le lauf entier, le nombre de maillons attendus vient du plan de couverture (`ketten[].maillons`) ; sans plan, il se dit inconnu, et seuls les trous entre deux maillons joués se voient. Une famille du plan dont la source manquait au plan (`fehlendeQuellen` : les liens pour la famille « lien », le relevé des profils pour « profil-modul », « aufgabe » et « profil-refus ») se dit inconnue, jamais zéro. Un geste entre dans une ligne de la matrice par l'entrée de menu qu'il couvre (`deckt` en « ansicht: » ou « ma-tab: », ou le renvoi `v3` ou `deckung` du relevé de K10) ; sinon par le module de sa porte, noté « (porte) », ou par l'écran qu'il lit. Une tâche de métier est jouée par un geste qui la nomme (`aufgabe`) ou qui vient de la phrase du Drehbuch v3 que le relevé lui donne (`herkunft` égal à un renvoi `v3`).

## 5. La forme du bilan d'un jour, `BILAN-<jour>.md`

1. **Ce que le propriétaire doit savoir, en dix lignes numérotées** : combien joué ; le banc et ses contrôles du Gate Sweep ; l'écran et les siens ; combien juste ; le comparateur par classe ; les défauts de l'app trouvés (A, B, C) avec les deux premiers et leur cause ; les profils qui ont joué et ceux qui n'ont rien ; les chaînes et les liens ; l'oracle du soir et le volume écrit ; ce qui bloque.
2. **La journée de chaque profil**, d'un bloc, dans l'ordre où le joueur joue le jour (l'heure, puis `nach`, puis le rang de la source, comme `ecran/tagesplan.mjs`) : l'heure, le geste, la porte, le verdict au banc, le verdict à l'écran, la classe du comparateur avec sa cause. Chaque Mitarbeiter a sa journée sous son compte (M01 à M15).
3. **La matrice profil par module** du jour, avec ses seules cases jouées.
4. **Les chaînes T1 à T17**, maillon par maillon.
5. **Les liens** que les gestes du jour nomment : joués des deux côtés, ou ouverts avec leur état.
6. **Les écarts du comparateur par classe** : le tableau des six classes, puis chaque écart avec son jour, son heure, son profil, son geste, sa cause (« cause non écrite » si le comparateur ne la donne pas) et son état.
7. **Les jalons de l'oracle** : le soir au banc, et à l'écran si le jour est un jalon (30.11, 05.12, 09.12, 16.12).
8. **Le volume écrit dans la base**, début, fin et différence.
9. **Ce qui bloque**, en entier et numéroté.
10. **Les sources lues**, présentes, absentes ou illisibles.

## 6. La forme du bilan du lauf, `BILAN-LAUF-4.md`

Les mêmes dix lignes de tête, sur les 21 jours ; puis les trois semaines de chaque profil (une ligne par jour : nombre de gestes, première et dernière heure, verts au banc, verts à l'écran, justes, ce qui reste ouvert) ; la matrice profil par module avec les cases attendues par le relevé de K10, et les tâches de métier de chaque profil ; les chaînes ; les liens du registre, joués et ouverts, et ceux que les gestes nomment hors du registre ; les écarts par classe ; l'oracle chaque soir au banc et aux quatre jalons à l'écran ; le volume jour par jour ; la couverture (le verdict du plan, ses familles, les éléments sans geste, les exclusions avec leur motif et leur signature) ; ce qui bloque ; les sources lues jour par jour ; la boîte « zu erledigen » de chaque profil, telle que le lot K10 la relève dans le code (les boîtes qu'il porte réellement, et si un Postfach unique les réunit).

## 7. Ce que le bilan ne mesure pas

1. Si la boîte « zu erledigen » d'un profil était vide un soir donné, ou si chaque entrée restante porte son motif (§3 ter, point 5) : cela demande une preuve de geste liée à ces boîtes, qu'aucune source ne porte encore. Ce que `PROFILE-LAUF-4.json` relève du code (quelles boîtes existent, et si un Postfach unique les réunit) paraît au §12 du bilan du lauf ; c'est une mesure du code d'aujourd'hui, pas du jour joué, et le bilan ne confond jamais les deux.
2. Les invariants transversaux (§3 bis, point 5) et les colonnes banc et écran de la Seitenabdeckung et du Gate Sweep (lot K12) : ils ont leurs propres registres.
3. La mise en page et le temps réel : le bilan relit des preuves, il ne regarde aucun écran.

## 8. Un exemple

Les dix lignes de tête du bilan d'un jour, rendues par le banc sur ses exemples (douze gestes, des preuves de banc au format du lot K2, une entrée de chaque classe au comparateur) :

1. Joué : 12 gestes au Drehbuch sur 1 jour, 10 joués au banc et 10 à l'écran.
2. Au banc : 10 joués sur 12, 10 verts (83,3 %), 0 rouge, 0 bloqué, 0 en échec de l'outil, 0 sans l'objet du monde, 0 sans verdict, 0 vert sans preuve ; 1 non joué, 0 sauté et 1 non jouable ; contrôles du Gate Sweep : 11 essayés, 10 verts, 0 rouge, 1 non jouable.
3. À l'écran : 10 joués sur 12, 5 verts (41,7 %), 2 rouges, 1 bloqué, 0 en échec de l'outil, 0 sans l'objet du monde, 1 sans verdict, 1 vert sans preuve ; 2 non joués, 0 sauté et 0 non jouable ; contrôles du Gate Sweep : inconnu.
4. Juste (oracle, banc et écran égaux, deux preuves vertes) : 2 sur 12 gestes comparés (16,7 %).
5. Le comparateur par classe : PASS 3, A 1, B 1, C 2, I 1, M 1, OFFEN 0, classe inconnue 1.
6. Défauts de l'app trouvés (classes A, B et C) : 4 ; A sur `lohn|abzug|a` (le moteur compte le Lohnabzug deux fois) ; B sur `lohn|zuschlag|b` (l'écran lit le chemin KV, pas la table) ; et 2 autres au §6.
7. Profils : 3 profils ont joué (chaque Mitarbeiter sous son compte), dont 0 entièrement vert au banc et à l'écran ; sans aucun geste : master, gf, teamleiter, verwaltung, material, fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, statistiker, lnb, projektmanager, qm.
8. Chaînes : 1 verte sur 17 (3 portent au moins un geste) ; liens : 1 joué des deux côtés, 2 ouverts.
9. Oracle du soir au banc : 40 sur 40 (100 %), fermé ; à l'écran : 38 sur 40 (95 %), ouvert ; volume écrit dans la base : 12345 octets de plus entre le début du 30.11 et la fin du 30.11.
10. Ce qui bloque : 2 gestes ne sont pas verts au banc : l'écran ne se joue pas avant (§8) ; 1 geste se déclare non jouable, avec son motif ; 2 écarts ouverts de l'outil ou du monde (classes I et M) ; 1 écart du comparateur ne nomme pas sa cause ; et 1 autre point au §9.

Pour relire les exemples en entier : `BILAN_BEISPIEL_AUS=<dossier> npx vitest run src/__tests__/lauf4/bilan.test.js` écrit les trois documents de l'exemple dans ce dossier.
