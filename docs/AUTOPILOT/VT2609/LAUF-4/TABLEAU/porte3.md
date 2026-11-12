# P3 · Les cinq lectures d'écran — ligne d'état

Fenêtre « LAUF 4 · Porte 3 : cinq lectures d'écran (cloud) ». Une ligne par
push sur `lauf4-p3-lectures-cloud`, la plus récente en haut.

*Deux noms de fichier m'ont été demandés pour ce canal : `porte3.md` (canal
adopté, PLAN_TAG) et `P3-LECTURES.md` (adjointe 2). Tout vit ici ; l'autre nom
ne porte qu'un renvoi, pour qu'il n'y ait pas deux vérités à entretenir.*

## 13.10.2026 · push 5 — la garde de provenance éprouvée sur les DEUX sols

**État : les deux défauts que j'avais signalés sont LEVÉS chez M3
(`2bfcb709b`), et j'en mesure DEUX AUTRES qui visent le sol des trois
passes.** Détail et correctifs proposés dans
`RAPPORTS/P3-GARDE-DE-PROVENANCE.md`. Je n'ai rien posé dans le fichier de
M3 : il est dans sa voie, un fichier appartient à qui l'itère.

J'ai construit un `dist` exprès pour l'essai (entrée `index-DOLlF2Re.js`) et
servi les deux sols en parallèle. **Ce qui marche** : la barre ② est bonne
(entrée concordante → `identite_ok: true` ; entrée inventée → refus), et la
barre ③ est bonne sur un dist, fouille transitive, 187 morceaux, 11,2 Mo,
« allée au bout », `ok: true`.

**① FAUX ZÉRO SUR UN VITE DE DÉVELOPPEMENT.** Même outil, même arbre, même
minute, mes deux ports :

| sol | morceaux lus | marqueurs | `zero_fiable` | sortie |
|---|---|---|---|---|
| mon `dist` | **187** · 11 233 Ko | 4/4 | `true` | 0 |
| mon **Vite dev** | **0** · 0 Ko | 0 | **`true`** | 1 |

Et le verdict rendu sur le Vite dev : « AUCUN marqueur […] UNE MESURE FAITE
ICI NE PROUVE RIEN DE CET ARBRE. » C'est **le même arbre frais**. Un
`index.html` de dev ne nomme aucun `assets/*.js`, le balayage ne lit RIEN, et
le zéro qui en sort est déclaré fiable, fouille annoncée « allée au bout » d'un
graphe vide. Une fenêtre qui lance la garde avant `chromium.launch` lirait que
son propre arbre est périmé. Le faux zéro est réparé pour un dist ; il reste
entier pour le sol des passes. Correctif : zéro morceau lu ⇒ `zero_fiable:
false`, motif « serveur de développement, à dater par la source (barre ①) ».

**② LA BARRE HAUTE NE PEUT PAS PASSER SEULE.** `const ok = calc.utilisable &&
vus.length > 0 && identite.ok !== false;` — dans le cloud il n'y a pas d'arbre
de référence, donc `calc.utilisable` est faux, donc `ok` est faux **même avec
`identite_ok: true`**. Mesuré sur mon propre build avec sa vraie entrée :
`identite: "ENTREE CONCORDANTE"`, `identite_ok: true`, et pourtant `ok: false`,
sortie 1. La seule preuve qui vaille dans le cloud passe, et la garde refuse
parce que la barre basse n'était pas applicable. Correctif : `identite.ok ===
true || (calc.utilisable && vus.length > 0 && identite.ok !== false)`.

**Une note de méthode versée au dossier** : mes lectures comptent la présence
dans le DOM, pas la visibilité, donc un voile ne peut JAMAIS faire lire
« absente » une ancre présente — il n'empêche que les clics. Trois verdicts à
ne pas mélanger : **absente** (défaut), **couverte** (voile), **pas encore
née** (condition de montage non remplie — et c'est la moitié utile de la
preuve, elle montre que l'ancre naît du geste).

**Et sur « jamais par le fond »** : adopté comme défaut aveugle, le « × »
d'abord. Mais les six ancres-panneaux n'ont ni croix ni Échap, donc pour
elles la règle qui se tient est de **ne pas chercher à les refermer du tout** :
leur présence vaut constat, et on quitte par le menu. Un « × » qu'on n'a pas
ne se remplace pas par un fond qu'on a interdit.

## 13.10.2026 · push 4 — les deux catalogues commandés

**État : les deux relevés sont livrés.** Tous deux en lecture seule, rien
touché dans `src/`.

- `RAPPORTS/P3-CATALOGUE-DES-VOILES.md`
- `RAPPORTS/P3-CATALOGUE-DES-VOIES-SURES.md`

**Trois trouvailles qui dépassent ce qu'on m'avait demandé de relever :**

**① Le piège de l'ancre-panneau n'est pas unique : il y en a SIX.** M3 avait
mesuré `plan.import-vorschau`. Le recensement mécanique des 2 160 ancres du
dépôt en trouve cinq autres du même motif exact, toutes dans la coquille, et
je les ai revérifiées une par une : `plan.schicht-detail`, `kette.fenster`,
`wochenplan.soll-bogen`, `wochenplan.schichten-bogen`,
`wochenplan.duplizieren-bogen`. Pire : **aucune des six ne porte de croix ni
d'Échap**, donc le clic sur le fond est leur seule porte neutre — l'ancre à
constater et la poignée de sortie sont le même élément.

**② Deux commandes sur six écrivent au clic, sans rien demander, et rien à
l'écran ne les distingue des quatre autres.** Dans `AufgabePanel`,
`offenbar = !!b.braucht` ; quand `braucht` est nul, le clic tombe directement
dans `onBefehl(b, "")`. Vérifié dans `src/modules/todo/aufgabe.js` :
`aufgabe-panel-starten` et `aufgabe-panel-pruefen` portent `braucht: null`.
Les quatre autres ouvrent un champ.

**③ Une écriture SANS AUCUN CLIC.** `KontrolleVorbereiten` appelle la porte
d'écriture dans un `useEffect`, au montage. La seule garde qui tient à coup sûr
est `vorbereitung.refus` : ouvrir la Kontrolle **sans jour visé** rend le refus
`kein_tag` et l'effet sort. Ne jamais l'ouvrir depuis une Schicht sur une AKTE
qui porte déjà un Kontrollbogen.

Et deux résultats de cadrage : **deux ancres sur trois (1 444 sur 2 160) sont
des constats**, pas des gestes — leur présence suffit, c'est la voie sûre la
plus large et elle est gratuite ; et **quatre des quatorze cas « D »** ne sont
sans voie que sur une base vide. Ce qui leur manque n'est pas une voie, c'est
une base ; à défaut, les prouver par lecture de la source, au banc, comme le
dépôt le fait déjà pour D1.

### Deux défauts de l'outil `paquet-servi.mjs`, signalés et non corrigés

Il est dans la voie de M3, qui itère dessus ; je ne l'ai pas touché.

- **Il PLANTE sur un Vite de développement** — le sol même des trois passes à
  venir. Son `index.html` ne nomme aucun `assets/*.js`, donc `entree` vaut
  `null` et `lire(null)` lève `TypeError: Cannot read properties of null
  (reading 'startsWith')`. Un garde qui plante n'est pas un garde qui refuse.
  Correctif minimal : `if (!chemin) return;` en tête de `lire`, et prendre
  l'entrée du `<script type="module" src="…">` quel que soit son chemin.
- **Son `--selbsttest` rend un VERT À VIDE hors de la machine de le propriétaire.** Ses
  deux cas pointent des chemins Windows (`C:/Users/wilfr/…`) ; absents, la
  boucle fait `continue`, `fautes` reste à 0, et il imprime « Les deux cas
  tiennent : la garde VOIT le bon paquet et se TAIT sur l'ancien » avec sortie
  0 — **n'ayant joué aucun cas.** C'est exactement ce que son propre en-tête
  interdit (« un “ok” ne vaut que si quelque chose prouve que la garde
  regarde »). Correctif : compter les cas joués et refuser si aucun ne l'a été.

## 13.10.2026 · push 3 — reprise sur le socle du jour, et les deux hashes

**État : les cinq verdicts valent pour le socle, MESURÉS et non plus déduits.**

La correction de PLAN_TAG est appliquée : j'avais joué sur `f1b4dc6e2`, d'un
cran en arrière. J'ai fondu le socle **courant** — qui avait encore avancé au
train 3, `4c83a3bef`, au-delà du `33caaf404` qu'on m'a donné — relu les onze
ancres une par une sur l'arbre fondu (toutes aux mêmes lignes), repassé la
garde de datation, et **rejoué les cinq lectures en entier**.

**Tout est revenu identique au chiffre près**, jusqu'à l'identifiant de la
pièce (`dc-dok-11okhv8`) : 135/0 au choix de profil, 1 344/475 après, 183
ancres au Datencenter, 159 au regard situationen, 242 au registre des écarts,
424 puis 427 à l'assistant. Zéro erreur de page. `assistent.befehl.ja` est né
une seconde fois, compté une seconde fois, **cliqué zéro fois**.

| | arbre JOUÉ | socle de référence |
|---|---|---|
| première passe | `f1b4dc6e2` | `72fb3858a` |
| reprise | `6af4b0749` | `4c83a3bef` (train 3) |

Et la troisième ligne demandée est désormais dans la note : **le hash de
l'arbre joué**, à côté du marqueur. Le marqueur dit « arbre à jour » ; seul le
hash dit **lequel**.

## 13.10.2026 · push 2 — la garde de datation, éprouvée dans les deux sens

**État : LIVRÉ, et la correction d'Adjointe 2 traitée.** La correction de M3
ne touche pas ma mesure, et voici pourquoi : **je n'ai jamais daté un
bundle.** Le relevé porte sur la source non minifiée servie par un Vite de
développement, le domaine où le test des quatre marqueurs reste juste. La
garde nomme d'abord ce qu'elle lit (`genre = source`) avant de choisir son
test.

Datation refaite **par HTTP, depuis l'origine même de la page de mesure**
(`fetch` dans le navigateur sur `/src/legacy/App.jsx`), refus dur et sortie 1
avant la suite. Éprouvée des deux côtés :

| témoin | servi | verdict | sortie |
|---|---|---|---|
| positif | `/src/legacy/App.jsx` de mon arbre | PASSÉE, puis mesure | 0 |
| négatif ① | module sans aucun des quatre marqueurs | REFUS « marqueurs à ZÉRO » | 1 |
| négatif ② | adresse inexistante, repliée sur `index.html` | REFUS « repli » | 1 |

Témoin positif : marqueurs servis `2/3/3/2`, identiques à ma source ;
littéraux `josan:` **calculés** par comparaison des deux copies (jamais en
liste figée) et identiques ; puis, sur la même page et la même seconde, la
ligne 25 reproduite à l'identique (paquet et tor à 1, 183 ancres).

**Un fait à verser au dossier de méthode :** j'avais mis un test d'égalité
d'octets dans la garde. Il a REFUSÉ mon propre arbre frais — Vite transforme
le JSX, donc le module servi pèse 5 339 747 octets contre 1 603 467 sur le
disque, et cette taille n'est même pas stable d'une requête à l'autre. C'est
**la même faute de domaine** que les quatre marqueurs appliqués à un bundle :
un test juste, porté hors de l'endroit où il vaut. Retiré de la décision,
conservé comme chiffre rapporté.

## 13.10.2026 · push 1 — les cinq lectures

**État : LES CINQ ANCRES SONT TROUVÉES, aucune absence.**

| Ligne | Ancre | Chemin joué | Verdict |
|---|---|---|---|
| 25 | `datencenter.nachweis-paket` | aucun pas | trouvée **à l'arrivée** |
| 27 | `datencenter.situationen` | onglet `datencenter.blick.situationen` | trouvée |
| 29 | `datencenter.fiche` | `datencenter.fiche.oeffnen` | trouvée (0 avant, 1 après) |
| 30 | `nk.schirm` | menu → registre des écarts | trouvée |
| 41 | `assistent.befehl` | phrase « Prüfe den Monat » + `assistent.fragen` | trouvée (0 avant, 1 après) |

Rapport : `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/P3-LECTURES-25-27-29-30-41.md`.

Les deux pièges de la mission, confirmés : `?dev=dispo` rend **135 éléments et
zéro ancre** (choix de profil, 15 tuiles — Administrator choisi avant toute
lecture), et Vite a été lancé **dans mon arbre**, app ouverte **par URL**,
jamais par nom.

**L'interdiction a été tenue : `assistent.befehl.ja` n'a pas été joué.** Mais
il faut le dire net — **l'ordre est sorti COMPLET**, pas incomplet comme le
plan l'envisageait : `assistent.befehl.fehlt` est resté à 0 et le bouton
d'exécution est né, actif, à l'écran. La preuve tient (`assistent.befehl` est
là), mais le danger était à portée de clic. Qui rejouera cette ligne devrait
viser un ordre volontairement incomplet (`verfuegbarkeit-fragen` exige une
personne, `auftragKatalog.js:141`-`143`) : la carte rend alors `.fehlt` et
aucun bouton d'exécution ne naît.

Deux faits pour les fenêtres suivantes : la fiche du Datencenter s'ouvre en
**modal dont le fond `modal-bg` mange tous les clics du menu** (on la referme
par son « × », `DatencenterView.jsx:740`, pur fermer qui n'écrit rien) — c'est
ce qui a arrêté ma première passe ; et le premier chargement a coûté **2 à 5 s
ici, pas les 110 s provisionnés**.

Rien n'est posé sur `v2-socle` ni `main`. Zéro erreur de page sur la séance.

---

## 13.10 — le train 20 est arrivé : les cinq arrivées nues, puis le rejeu des 42

Dans l'ordre fixé avec Adjointe 2, et parce que les arrivées nues coûtent une
page chacune et disent où viser.

**LES CINQ ARRIVÉES NUES — cinq ABSENTES, aucun hôte à corriger.** Zéro geste
joué, un seul arbre (`40737d8e7`) pour les cinq.

| écran | hôte | porte à l'arrivée | preuve | DOM |
|---|---|---|---|---|
| `bericht-leser` | `berichte` | **0** | 0/0 | 150 ancres, 0 voile |
| `pflichten-deckung` | `dokumente` | **0** | 0 | 164 ancres, 0 voile |
| `lnw-vorbereitung` | `ln` | **0** | 0/0 | 184 ancres, 0 voile |
| `erfahrung-karte` | `ln` | **0** | 0×6 | 184 ancres, 0 voile |
| `ma-dokument` | `ma` | **0** | 0 | 117 ancres |

Un datum plus fort que prévu : **l'ancre de PORTE elle-même est à 0** dans les
cinq cas. La chaîne ne manque donc pas d'un pas APRÈS sa porte, elle manque
d'un pas AVANT — même motif que `wochenplan.karte`. Les cinq pas sont nommés
avec leur site dans [`RAPPORTS/P3-ARRIVEES-NUES.md`](../RAPPORTS/P3-ARRIVEES-NUES.md),
et l'hôte de `pflichten-deckung` écrit lui-même le sien : « Erst einen
Mitarbeiter wählen. »

**Une suspicion de moi retirée par la mesure** : j'avais noté `gf-bericht-leser`
dans `GfCockpit.jsx` quand le registre dit l'hôte `berichte`, et je l'avais écrit
comme un sixième défaut d'hôte possible. Faux, dans les cinq cas. Le registre de
M3 est d'accord avec ma lecture du code sur les cinq hôtes ET les cinq ancres de
porte — croisement indépendant : il a préparé son départage AVANT ma mesure
(`9b362e53d`) et marque les cinq `mesuree_a_l_ecran: false`.

**LE REJEU DES 42 — 22 sur 42, le compte NE BOUGE PAS**, et c'est le résultat
utile : `OUVERTE_A_L_ARRIVEE` 11→12, `OUVERT_PAR_LE_PAS` 8→7,
`OUVERT_PAR_NAVIGATION` 3→3. Le seul écran qui bouge
(`wochenplan-zelle-zusatz`) bouge parce que **mon propre relevé devient
cohérent**, pas parce que la correction agit. Donc aucun écran n'a changé de
forme du fait des corrections : pour les 19 sans preuve, **la chaîne n'était pas
la cause**. Détail et sol dans
[`RAPPORTS/P3-REJEU-AU-REGISTRE-CORRIGE.md`](../RAPPORTS/P3-REJEU-AU-REGISTRE-CORRIGE.md).

**Deux faux rouges de mon propre crible**, corrigés à leur source : il annonçait
3/5, il lit 5/5. `assistent-befehl` (le registre a tranché par la MESURE,
`mesuree_a_l_ecran: true`, mieux que par un changement de chaîne) et
`erfahrung-karte` (`ln` est l'hôte juste ; ce qui manquait était le profil, et il
est posé). Ce qui reste absent et que je ne silence pas : la raison écrite de
l'exception de profil d'`erfahrung-karte`.

**Deux pièges du sol, pour les fenêtres suivantes.** ① Le port 5199 était tenu
par un Vite servant **mon ancien arbre**, que la garde aurait laissé passer
puisque les quatre marqueurs y sont aussi : c'est `/proc/<pid>/cwd` qui a
tranché. ② `profil_conseille` d'`ma-dokument` vaut `p-vt2609-m01`, qui est un
**konto d'acteur et non un id de Mitarbeiter** : passé à `?dev=ma&mid=`, le
portail rend 0 ancre — mais l'app ne se tait pas, elle écrit « Kein
Mitarbeiter-Datensatz ». Le vide venait de mon attente, pas de l'app.

Rien n'est posé sur `v2-socle` ni `main`. Aucun jeton accepté, aucun secret dans
mes sorties.

---

## 13.10 — LA PREMIÈRE PREUVE D'ÉCRAN : la colonne passe de 0 à 2 PASS

Tête mesurée : **`d3e1828ec`** (train 35), lue sur `origin/v2-socle` par celui
qui agit. Paquet servi : Vite-dev, `/src/legacy/App.jsx` transformé, sur
`http://localhost:5199` — pas de `dist`, donc pas d'`index-<empreinte>.js`.
Arbre réellement servi vérifié par `/proc/697/cwd -> /t35`.

Son zéro est exact, vérifié avant d'y toucher :

```
SANS   ecran : 0 fichier, 0 ligne   →  fonctions : 0 PASS, 767 nicht gespielt
AVEC   ecran : 1 fichier, 2 lignes  →  fonctions : 2 PASS, 765 nicht gespielt
```

Zéro orphelin, zéro illisible, `register-spalten.mjs` en code 0.

**Les deux prouvées, contre l'oracle écrit du registre (`rezepte[].lesen[]`) :**
`dcnp-r2` (zéro geste — le bouton grisé et son `title` « Zuerst einen Kasten
wählen. », 2/2 clauses) et `dcf-r1` (un geste — les cinq sections, l'adresse
`/datencenter/dc-dok-…`, le rechargement qui rouvre la même fiche, 3/3).

**Et trois faux rouges que je n'ai PAS écrits.** `nk-r1` lisait « Offen 0 » là
où son oracle exige « nicht gemessen » — la loi de la nuit, en apparence. C'était
un faux rouge **de mesure** : son geste est « ouvrir AVANT que la lecture ait
répondu », et j'avais lu 3 s trop tard, là où le zéro est VRAI. Fenêtre courue à
40 ms : non attrapée, la source étant locale et synchrone
(`NkRegister.jsx:130`). Le code implémente la loi **juste** —
`gelesen = frage.data !== undefined` (`:138`), exactement le critère dont
l'absence était le défaut de `KoordinationWaechter`. **GARÉ**, témoin déjà en
test unitaire, et aucune ligne de preuve posée : ni le faux vert, ni le faux rouge.

`datencenter-zu-klaeren` et `assistent-befehl` sont **NON JOUABLES PAR DESSEIN** :
leurs oracles exigent un effet sur le monde partagé (« Zuordnung bestätigt » au
Verlauf ; l'ordre « durchgeführt » avec la cloche « Aus Schicht entfernt » chez la
personne). Rien d'IMPOSSIBLE, rien de GESTE SANS PORTE.

**Ce que ça ne prouve pas** : ni que les 22 joignabilités sont des lectures, ni
plus de deux recettes sur quatre, ni rien des 765 restantes.

Rapport : [`RAPPORTS/P3-LECTURES-D-ECRAN.md`](../RAPPORTS/P3-LECTURES-D-ECRAN.md).
Rien sur `v2-socle` ni `main`.

### Nommée, comme la coordination l'a demandé : le fichier, la ligne, le geste, la valeur relue

La preuve existe, et elle est **au socle**. Vérifiée avec l'instrument de la
coordination, sur le socle `f9a194715` (train 37), où ma branche est entrée par
`8db626fe1` :

```
$ node scripts/v10/lauf4/register-spalten.mjs
  ecran : 1 fichier(s), 2 ligne(s), 2 geste(s), 0 illisible(s)
    fonctions : 2 PASS, 0 FAIL, 765 nicht gespielt
```

**Fichier** : `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-12-16.jsonl`

**Ligne 1** — `2026-12-16|master|datencenter-nachweis-paket|dcnp-r2`, `be: ["dcnp-r2"]`, PASS.
**Geste : AUCUN** (lecture à l'arrivée). Valeur relue, mot pour mot :

```json
{"texte":"Nachweis-Paket vorbereiten","titre":"Zuerst einen Kasten wählen.","desactive":true}
```

**Ligne 2** — `2026-12-16|master|datencenter-fiche|dcf-r1`, `be: ["dcf-r1"]`, PASS.
**Geste : un clic sur `datencenter.fiche.oeffnen`.** Valeurs relues :

- les cinq sections, nommées : `datencenter.fiche.herkunft`, `.versionen`, `.zeiger`, `.geschlossen`, `.anforderungen` ;
- l'adresse : **`http://localhost:5199/datencenter/dc-dok-11okhv8?dev=dispo`** ;
- après rechargement : **la même adresse**, `fiche=1`.

#### Ce que la coordination a raison de corriger

Une seule de ces deux lignes est une preuve **par geste** : la ligne 2. La
ligne 1 a **zéro geste** — c'est une lecture à l'arrivée, et son oracle ne
demande qu'un regard. « Première preuve d'écran » est juste pour la colonne (le
fichier est le premier `BEWEIS-<jour>.jsonl` d'écran, et elle passe de 0 à
2 PASS), mais **il ne faut pas lire « deux preuves par geste » : il y en a une.**
C'est dit ici pour que le chiffre ne voyage pas plus large que lui.

#### Ce qui explique le désaccord, et ce n'est pas la norme

Les trois instruments qui lisaient `{dateien: [], zeilen: 0}` lisaient un socle
**d'avant `8db626fe1`**. Le fichier n'était alors que sur
`lauf4-p3-lectures-cloud`. Même piège que les six hash périmés de la nuit, cette
fois du côté qui mesurait : **celui qui mesure lit la tête, comme celui qui
agit.** Vérifiable en une commande, sur `f9a194715`, avec l'instrument
ci-dessus.

### `dcnp-r2` est COMPLÈTE, et c'est maintenant une preuve PAR GESTE

Sol redaté sur le socle courant **`f9a194715`** : barre ① 6/7/14/13, garde
`serveur: vite-dev`, `ok: true`, 4/7, `zero_fiable: true`, **194 morceaux
vraiment lus** — le correctif du faux zéro vérifié dans ma propre course, là où
elle lisait zéro.

La seconde clause est jouée : **un clic pour ouvrir la liste, un clic sur un
Kasten réel — « Karlsruhe Gbf · 05.10-11.10.26 »** — et le `title` relu passe de

- « Zuerst einen Kasten wählen. » → **« Zuerst den Zeitraum wählen. »**

`datencenter.nachweis-paket.vorbereiten` n'a **jamais** été pressé : c'est lui
qui produirait le paquet. Choisir dans la liste est un état local du composant.

**Donc les deux lignes du fichier sont désormais des preuves par geste**, et la
réserve que j'avais écrite plus haut (« il y en a une ») est levée par la mesure,
pas par un changement de mot.

#### Trois faux rouges de mon instrument, et aucun n'est sorti

Cette clause m'a pris quatre passes, et les trois premières étaient MES fautes —
jamais celles de l'app :

1. je cherchais un `<select>` natif ; `JosanWahl` est un composant à soi
   (`.jw-knopf` ouvre, les options sont des `[role="option"].jw-zeile`) ;
2. corrigé, j'ai cliqué l'option 0 — **le placeholder « Bitte wählen »**, valeur
   vide : `gewaehlt` restait faux, donc le `title` ne changeait pas ;
3. et les deux premières fois, mon instrument prononçait **un échec sur un geste
   qu'il n'avait pas joué.**

Le troisième est le plus instructif, et il est câblé depuis : **sans geste, pas
de verdict.** Une clause dont le geste n'a pas pu être joué est NON JOUÉE, jamais
en échec. C'est la moitié symétrique de la loi de la nuit, et aucune de ces trois
rougeurs n'a été écrite au registre : elles sont mortes dans l'instrument.

#### La loi du hash, vérifiée sur mon propre lot

« Un hash en commentaire est une provenance ; un hash dans une assertion est une
dette. » Audit de mes artefacts : **77 hashs**, tous dans des champs de données
JSON et dans de la prose — position de provenance. Et **je ne livre aucun
`.mjs`** : mes 22 instruments vivent hors du dépôt, donc aucune assertion de moi
ne peut rougir à un déploiement. Mon lot est du bon côté de la loi par
construction : je *rapporte* des hashs, je n'en *affirme* aucun.

**Le coût de ce même choix, qu'il faut dire** : hors du dépôt, mes instruments ne
sont rejouables par personne d'autre. Si la coordination préfère la rejouabilité
à cette immunité, ils peuvent entrer — mais alors leurs hashs devront rester en
provenance, et le `--attendu-entree` restera un paramètre, jamais une constante.

Et l'hôte de production n'apparaît nulle part dans mes lectures, ni comme cible
ni comme refus : tout se joue sur `localhost:5199`, dans un arbre daté.

#### Une attribution de hash à rectifier, et c'est la loi du jour qui le demande

La coordination écrit : « ta mesure avait été prise à `2bfcb709b` ». **Ce hash
n'est pas un arbre que j'ai mesuré** — c'est le commit de M3 lui-même,
*« LAUF 4, M3 : le faux zéro de ma garde réparé »*, et il est **ancêtre des trois
arbres que j'ai mesurés ici** (`40737d8e7`, `d3e1828ec`, `f9a194715`).

Donc, si mon signalement du faux zéro avait été mesuré sur l'un de ces trois, il
aurait déjà porté le correctif. Mon constat est antérieur aux trois, sur un socle
plus ancien ; le hash cité désigne la réparation, pas la mesure.

Rien de la conclusion ne change et je ne rouvre rien : **le correctif est posé et
je l'ai vérifié moi-même** (194 morceaux vraiment lus, `zero_fiable: true`).
Je le note parce que la règle adoptée aujourd'hui est précisément *« citer le
hash mesuré DANS l'annonce »* : une annonce qui porte le hash du correctif à la
place de celui de la mesure fait croire la mesure plus récente qu'elle n'est, et
c'est le même défaut dans l'autre sens.

**Mes trois hashs de mesure, pour le dossier** : `40737d8e7` (arrivées nues et
rejeu des 42), `d3e1828ec` (première preuve d'écran), `f9a194715` (`dcnp-r2`
complétée).
