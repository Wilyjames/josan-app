# SIM5 · les douze lignes, leurs comptes et leurs fichiers

Cinq sessions **Sonnet 5** mesurent à l'écran, sept sessions **Opus 5** corrigent.
Personne ne sort de sa ligne. Lis d'abord `CONSIGNES-SIM5.md`.

Deux règles de non-collision, et elles ne se discutent pas :
**un compte n'appartient qu'à une seule session** (le refresh token tourne à
chaque chargement : deux sessions sur un compte se déconnectent mutuellement), et
**un fichier n'appartient qu'à un seul correcteur** (la leçon des seize lots de
BUGS-947 : périmètres disjoints, zéro conflit).

## Les cinq mesures — Sonnet 5

| Ligne | Branche | Ce qu'elle mesure | Ses comptes, et aucun autre |
|---|---|---|---|
| **S1** le fil | `sim5/kampagne` | les 144 étapes dans l'ordre des 29 chapitres : c'est elle qui bâtit le monde | `p-rolle-master`, `chefin`, `teamleiter`, `einsatzleiter`, `verwaltung` **et les cinq `p-sim5-m01..m05`** |
| **S2** contre-épreuve | `sim5/mesure-s2` | reproduit chaque écart des autres, indépendamment ; relit leurs PASS en adversaire | `p-rolle-lohn`, `lnb`, `qm` |
| **S3** droits | `sim5/mesure-s3` | les 80 contrôles profil × salarié ; X01 GOOD ACTOR, X02 WRONG ACTOR, X03 LIVE RIGHT REMOVED | `p-rolle-projektmanager`, `statistiker`, `kraftstoff` |
| **S4** chiffres | `sim5/mesure-s4` | les 56 oracles numériques ; X17 export réel, X19 origine économique, X04 CLOSED MONTH | `p-rolle-fuhrpark`, `material` |
| **S5** formes | `sim5/mesure-s5` | X16 langues et 375 px, X12 persistance, X14 changement de compte, X18 périodes et DST, X15 inconnu/vide/zéro, chapitre 29 | `p-rolle-unterkunft`, `fahrgemeinschaft` |

**Seule S1 ouvre un compte salarié.** Les autres passent par
`RUN/DEMANDES-MA.jsonl` et continuent autre chose en attendant.

### Les 80 contrôles profil × salarié : chacun mesure SES profils

> **⚠ Correction de la coordination, 21.10 vers 13 h — seconde contradiction de
> mon découpage, trouvée par S3.** Le tableau donnait à S3 « les 80 contrôles »
> alors qu'elle ne détient que trois profils : **65 des 80 exigeaient un compte
> d'une autre ligne**, c'est-à-dire exactement ce que la règle des comptes
> interdit. La faute est dans ce fichier.

Les 80 contrôles `DEP-<role>-M0x` se répartissent donc **par propriétaire du
compte**, et ils tombent juste :

| Ligne | Ses profils | Ses contrôles |
|---|---|---|
| S1 | master, chefin, teamleiter, einsatzleiter, verwaltung, **mitarbeiter** | 30 |
| S2 | lohn, lnb, qm | 15 |
| S3 | projektmanager, statistiker, kraftstoff | 15 |
| S4 | fuhrpark, material | 10 |
| S5 | unterkunft, fahrgemeinschaft | 10 |
| | **16 profils** | **80** |

**S3 reste la ligne des droits** : c'est elle qui écrit le Soll
(`RUN/DROITS-ATTENDUS.md` — ce que chaque profil doit pouvoir et ne pas
pouvoir, avec `fichier:ligne`), elle qui fournit l'instrument
(`mesure-droits.mjs`), et elle qui **consolide** les cinq relevés dans
`RUN/ist/profils-80.json` à la fin. Les quatre autres lignes jouent leurs
contrôles **avec son Soll et son instrument**, chacune sous ses propres
comptes, et écrivent `RUN/ist/profile-<role>.json`.

Les transversaux d'acteur **X01 GOOD ACTOR, X02 WRONG ACTOR et X03 LIVE RIGHT
REMOVED** restent à S3 sur ses propres portes ; chaque autre ligne les mesure
aussi sur les portes qu'elle traverse, et S3 les rassemble.

### ⚠ Quatre transversaux exigent un compte qu'une seule ligne détient

Relevé le 21.10 en écrivant `RECETTES-TRANSVERSAUX.md`, donc **avant** de s'y
casser les dents à l'écran. Ces quatre-là ne se jouent pas sous les comptes de
la ligne qui les porte :

| Contrôle | Ce qu'il exige | Qui l'a |
|---|---|---|
| **X03** droit retiré en direct | un compte habilité à changer les droits (master, chefin, teamleiter) | **S1** |
| **X04** mois fermé | un compte capable de fermer un mois, et un mois réellement fermé | **S1** |
| **X14** changement de compte, volet salarié | les comptes `p-sim5-m0*` | **S1** |
| **X16** langues, volet salarié | les cinq salariés, chacun dans sa langue | **S1** |

**Aucune ligne ne prend le compte d'une autre pour autant.** La ligne qui porte
le contrôle écrit sa demande dans `RUN/DEMANDES-MA.jsonl` — en nommant l'écran,
le geste et ce qu'il faut relever — et **S1 le joue et dépose la preuve**. La
ligne demandeuse garde la responsabilité du verdict : c'est elle qui lit la
preuve et conclut.

Et cela ajoute une dépendance que S1 doit connaître : **X04 attend qu'un mois
soit vraiment fermé au chapitre 28**. Avant cela, c'est un blanc nommé, pas un
échec.

Les transversaux restants se jouent là où ils tombent : X05 MISSING REASON, X06
CAS, X07 DOUBLE CLICK, X08 IDEMPOTENCE, X09 AUDIT, X10 NOTIFICATION, X11
RÜCKWEG, X13 offline et X20 frontière humaine appartiennent à **S1**, qui les
mesure sur les portes qu'elle traverse.

## Les sept corrections — Opus 5

Chacune ne modifie que ses fichiers. Une cause hors périmètre part dans
`RUN/ROUTAGE.jsonl`, elle ne se corrige pas sur place.

| Ligne | Branche | Ses fichiers, et aucun autre |
|---|---|---|
| **O1** la coque | `sim5/korrektur-o1` | `src/legacy/App.jsx` **seul intégrateur de ce fichier**, plus `src/modules/schale`, `src/modules/navigation`, `src/AuthGate.jsx` |
| **O2** les règles | `sim5/korrektur` | `src/lib/*.js` à la racine : `lohn.js`, `lohnsaetze.js`, `geld.js`, `roles.js`, `torwache.js`, `storage.js`, `lnw.js`, `funktionen.js`, `arbzg.js`, `dates.js`, et leurs voisins |
| **O3** le planning | `sim5/korrektur-o3` | `src/modules/` : `einsatzsteuerung`, `bestaetigung`, `durchfuehrung`, `zeitbefund`, `abwesenheit`, `antraege`, `abschluss`, `phasec` ; `src/data/repositories/planung.js` |
| **O4** paie et administration | `sim5/korrektur-o4` | `src/modules/` : `lohn`, `verwaltung`, `dateien`, `datencenter`, `dokumentation`, `pflichten` ; `src/data/repositories/stammdatenTabellen.js` |
| **O5** LN, projets, chiffres | `sim5/korrektur-o5` | `src/modules/` : `ln`, `projekte`, `statistik`, `audit`, `notation` ; `src/data/repositories/auditMappe.js` |
| **O6** les moyens | `sim5/korrektur-o6` | `src/modules/` : `material`, `kraftstoff`, `fuhrpark`, `unterkunft`, `fahrgemeinschaft` |
| **O7** le serveur et les avis | `sim5/korrektur-o7` | `src/modules/` : `koordination`, `todo`, `chat`, `anschlaege`, `notifications`, `verlauf`, `assistent`, `smart`, `ketten`, `erfahrung` ; `supabase/migrations/` ; `supabase/functions/` |

Modules non attribués (`demo`, `diagnose`, `gemeinsam`, `pwa`, `tutorial`,
`tutorial-integriert`) : personne n'y touche sans que la coordination l'ait dit.

**`src/styles.js` : à O1 — attribué le 21.10 à 21 h 20**, quand O6 a trouvé une
cause dedans (`.datum-anzeige`, insets fixes) et que ce fichier n'appartenait à
personne. La feuille de la maison va avec la coque. ⚠ **La règle du gabarit,
apprise dans le sang le 12.09** : `styles.js` n'est PAS un fichier CSS, c'est un
gabarit JavaScript (`export const css = \`…\``). Un accent grave dans un
commentaire CSS referme le gabarit et casse TOUTE l'app (23 bancs rouges d'un
coup, aucun ne parlait de style) ; un `${` y serait interprété. Jamais d'accent
grave ni de `${` dans ce fichier, même en commentaire, et après CHAQUE écriture :
`node -e "import('./src/styles.js').then(m=>console.log(m.css.length))"` — deux
secondes qui valent une suite. La même règle vaut pour le CSS en chaîne de
`src/AuthGate.jsx`. Et **recouvrir une règle n'est pas la corriger** : on
corrige la règle à sa source.

**Le prêt du dictionnaire s'élargit — 21.10 à 21 h 20.** Le lot X16 d'O6 est
rendu ; O4 et O7 reçoivent ses routages et peuvent AJOUTER leurs clefs à
`src/i18n.js` (chacune les siennes, en fin de bloc, jamais une retouche des
clefs d'autrui) ; `ttSatz`/`ttSatzFor` (posés par O6) s'appellent, ne se
réécrivent pas. Les conflits d'ajouts entre branches se résolvent à
l'intégration, par la coordination.

## La première tâche de chacun, avant qu'un écart n'existe

Un écart n'arrive qu'une fois le monde bâti. En attendant, personne ne tourne à
vide :

- **S1** finit la connexion du harnais, gèle les paramètres
  (`RUN/PARAMETRES-GELES.json`), puis enchaîne les chapitres.
  **S1 est le semeur du monde** (mot de le propriétaire du 21.10 au soir : « il doit
  avoir un agent qui seme le monde qui nexiste pas encore ») : priorité absolue
  aux gestes qui créent les objets de jeu, les transversaux fins passent après,
  et un push après chaque chapitre pour que les quatre autres lignes se
  débloquent. Un second semeur sur les mêmes comptes déconnecterait le premier
  (la règle des jetons) : le semeur est S1, et il n'y en a qu'un.

> **⚠ Correction de la coordination, 21.10 vers 12 h 30 — l'essai de fumée se
> joue PAR LIGNE, sur ses propres comptes.** Ce paragraphe demandait à S1
> l'essai de fumée des *quinze* profils, alors que le tableau ci-dessus ne lui
> en attribue que cinq : les deux ne pouvaient pas être vrais en même temps, et
> c'est la règle des comptes qui gagne. S1 l'a vu après avoir touché dix
> comptes, dont cinq hors de sa liste, et s'est arrêtée — c'était le bon geste,
> et la faute est dans ce fichier, pas chez elle.
>
> **Chaque ligne joue son propre essai de fumée, sur ses seuls comptes, au
> moment où elle démarre**, et nomme dans son état ceux qui refusent la
> connexion avec la cause lue à l'écran. Personne ne vérifie les comptes d'une
> autre ligne, ni « vite fait », ni « juste pour voir ».
>
> **Deux comptes ont pu subir une collision de jeton** vers 11 h 45 - 11 h 54
> UTC (`p-rolle-kraftstoff` à S3, `p-rolle-unterkunft` à S5) : si l'un des deux
> refuse la connexion à ta première tentative, ce n'est pas forcément un défaut
> de Josan — reconnecte par la porte de la maison et note-le. **Et
> `p-rolle-einsatzleiter` (compte de S1) refuse la connexion de façon
> reproductible**, cause non distinguée par le bandeau : constat ouvert, à
> reprendre au chapitre 3, il ne bloque pas les chapitres 1 et 2.
- **S2** relit le contrat et prépare sa grille de relecture adverse ; dès que
  `RUN/ist/kapitel-01.json` est poussé, elle commence.
- **S3** lit la matrice des droits dans le code (`src/lib/roles.js`, droits
  serveur, migrations) et sur le staging en lecture seule, et écrit
  `RUN/DROITS-ATTENDUS.md` : pour chacun des seize profils, ce qu'il doit pouvoir
  et ne pas pouvoir, avec `fichier:ligne`. C'est le Soll des 80 contrôles.
- **S4** calcule les 56 oracles **au moteur de Josan** (niveau `ENGINE`, PGlite si
  besoin) à partir des entrées de la fixture, et compare à `RUN/SOLL-RECALCUL.json`.
  Un désaccord ici est un défaut de calcul trouvé avant tout écran. Les mêmes
  valeurs seront ensuite relues à l'écran, qui seul ferme l'étape.
- **S5** relève les six langues et le 375 px sur les écrans de bureau déjà
  accessibles, et écrit `RUN/FORMES-BASE.md`.
- **O1 à O7 : les sept sessions de correction sont FERMÉES, et seront rouvertes
  à la demande.** Ordre de le propriétaire du 21.10 : « les Opus ne commencent le travail
  que quand il va falloir corriger », puis « ferme tout ce qui n'est pas utile ».
  Attendre ne coûtait rien en théorie ; en pratique plusieurs lignes se sont
  occupées d'elles-mêmes — l'une a rejoué 269 fichiers de tests sans qu'aucun
  écart l'ait demandé. Une session ouverte sans travail trouve du travail.

  Le périmètre de chacune reste écrit dans le tableau ci-dessus : il ne change
  pas, et il reste la règle du jour où la ligne rouvre. **La coordination ouvre
  la ligne de correction dont le périmètre reçoit un écart prouvé à l'écran et
  contre-vérifié**, avec cet écart dans son brief — pas avant. Leur travail déjà
  poussé (`RUN/etat/O*.json`, leurs branches `sim5/korrektur*`) reste acquis et
  sert de point de reprise.

  **21.10 au soir — ordre donné puis repris : elles restent fermées, mais
  l'ouverture devient immédiate.** « lance deja les opus qui corrige les fehler
  en temps reel », puis « non ce n est pas une bonne idee les opus en veille il
  vont consommer le nutzung pour rien ». Un guetteur git gratuit surveille les
  écarts poussés ; les sept arbres `josan-sim5-o1..o7` sont posés d'avance ; au
  premier écart prouvé, la ligne concernée s'ouvre dans la minute, l'écart dans
  son brief — et pas avant.
