# P3 · Les cinq lectures d'écran — ligne d'état

Fenêtre « LAUF 4 · Porte 3 : cinq lectures d'écran (cloud) ». Une ligne par
push sur `lauf4-p3-lectures-cloud`, la plus récente en haut.

*Deux noms de fichier m'ont été demandés pour ce canal : `porte3.md` (canal
adopté, PLAN_TAG) et `P3-LECTURES.md` (adjointe 2). Tout vit ici ; l'autre nom
ne porte qu'un renvoi, pour qu'il n'y ait pas deux vérités à entretenir.*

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
