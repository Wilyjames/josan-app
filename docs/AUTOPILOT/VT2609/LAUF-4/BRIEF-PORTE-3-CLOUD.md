# BRIEF · PORTE 3 · les 42 mesures d'ouverture, au cloud

**M3, 13.10.2026.** Conduite M3, exécution par la fenêtre de la porte 3 au
cloud, lien par l'adjointe 2.

**Il y a 42 mesures à faire, pas 33 à repasser.** Les 42 ouvertures sont
**déclarées** — lues dans `src/diagnose/schirme-nach-abbildung.json`, la table
que l'app tient elle-même et que K9 lit déjà dans `scripts/v10/lauf4/ecran/p5.mjs`
(`p5TuerenLesen`) — et **aucune n'est mesurée** : `mesuree_a_l_ecran` est faux
pour les 42. La passe du 12.10 est périmée : elle devinait l'hôte dans le titre
de l'inventaire et donnait **19 hôtes faux sur 42**.

---

## 1. Ce qu'une ouverture doit prouver, et les trois formes qui valent preuve

Le critère est **nommé par le registre**, pas par moi : une des ancres
**propres** du panneau (champ `anker` du registre, recopié dans
`ouverture.ancres_du_panneau`) apparaît, et elle n'était pas là avant.

| forme | ce qui la prouve |
|---|---|
| `OUVERT_PAR_LE_PAS` | le clic déplie, et une ancre propre apparaît |
| `OUVERT_PAR_NAVIGATION` | l'adresse change **et** l'arrivée porte une ancre propre — une ancre `<vue>.tor` **naît** avec la vue, donc la navigation **est** l'ouverture |
| `OUVERTE_A_L_ARRIVEE` | le panneau est monté sans condition : ses ancres sont là **avant** tout pas |

**Deux critères que j'ai essayés et qui mentaient**, pour que personne ne les
reprenne : « le DOM a grandi » (deux ancres différentes de la coque donnaient le
**même** delta, 175 → 188 ancres : je mesurais la même chose deux fois) et « une
ancre contenant un mot de l'id apparaît » (un mot générique ne désigne personne,
et `telefon-hochformat-474` n'a **aucune** ancre portant son nom bien qu'il soit
un vrai écran — les siennes s'appellent `dispo.*`).

**Une porte est une chaîne, pas un clic.** Le registre donne plusieurs ancres par
porte : ce sont les pas successifs, à jouer dans l'ordre. Un P5 à plusieurs
portes essaie la suivante si la première échoue.

`A_NAVIGUE_SANS_LUI` reste un échec **nommé** : naviguer sans que l'arrivée porte
une de ses ancres ne prouve rien.

## 2. Le sol : la grille des trois barres, citée telle qu'elle est loi

> ① Source ou Vite non minifié : marqueur avec son compte.
> ② Dist construit, barre haute : le nom du morceau d'entrée `index-<empreinte>.js`
> relevé sur ce qui est servi et comparé au `dist/assets/` de l'arbre, seule
> preuve d'identité.
> ③ Dist construit, barre basse : littéraux via `paquet-servi.mjs`, avec mention
> obligatoire « preuve de lignée, pas d'identité » plus le morceau fouillé.
> Couperet : les quatre anciens marqueurs sur un bundle rendent la livraison
> **NON VÉRIFIABLE**.

**C'est la barre ① qui s'applique à cette passe**, puisque la fenêtre cloud
mesure une source ou un Vite non minifié. Donc : `kastenFortsetzen`,
`WOCHENPLAN_DICHTE_KEY`, `uebersetzungenLaden`, `zeilenOrdnen`, **avec leur
compte**. Mesuré sur l'arbre à jour `e239c7b72` (train 7), le 13.10 :

| marqueur | arbre à jour | checkout principal `4fb68befc` |
|---|---|---|
| `kastenFortsetzen` | **2** | 0 |
| `WOCHENPLAN_DICHTE_KEY` | **3** | 0 |
| `uebersetzungenLaden` | **3** | 0 |
| `zeilenOrdnen` | **2** | 0 |
| taille d'`App.jsx` | 1 631 786 octets | 1 477 670 |

Ces comptes sont **du jour** : ils bougent au fil des trains, donc on les relève
soi-même sur l'arbre joué, on ne recopie pas ce tableau.

**La barre ② corrigée, telle qu'elle est loi** (amendement adopté par le
vérificateur le 13.10) :

> Le nom du morceau d'entrée relevé sur ce qui est servi, comparé au
> `dist/assets/` de l'arbre, **ET** le `dist` doit avoir été construit **dans la
> passe** ou porter **à côté de lui le commit dont il sort**. Sans l'un des
> deux : **non vérifiable**.

La raison, reconnue en clair : la barre prouvait « ce serveur sert CE paquet » et
non « ce paquet sort de ma tête » ; sur une copie figée c'était une tautologie
présentée comme une preuve. La copie figée du J0 en est l'exemple — elle lit 6/7
et non 7/7 parce qu'elle date du 11.10. Le précédent était déjà dans la maison :
`juge-les-muets.mjs` l. 12-13, « l'ancre du jugement est le commit buildé… un
build sans son commit ne prouve rien », et sa l. 46 rend `--commit <sha>`
obligatoire avec sortie 2.

## 3. Les deux consignes de lancement, sans lesquelles la livraison ne vaut rien

**① Vite se lance PAR URL dans l'arbre de la fenêtre, JAMAIS par nom.**
`preview_start` par NOM lit le `launch.json` du **checkout principal** et lance
Vite depuis **cette** racine : la fenêtre mesure alors l'app de l'arbre
principal — à `4fb68befc`, 2 082 commits de retard, `App.jsx` modifié hors
commit — en croyant mesurer la sienne. C'est ce piège qui a tué une première
passe.

**② Le relevé des quatre marqueurs se fait AVANT chaque passe, avec son compte**
— pas une fois pour toutes. Un arbre resynchronisé entre deux passes change le
sol sous la mesure.

**③ La fenêtre repart d'un arbre À JOUR et nomme le hash JOUÉ**, en plus du socle
de référence. Deux hash, pas un : « socle `e239c7b72` » ne dit pas ce qui a été
mesuré si la fenêtre a commité par-dessus. Et puisque **la référence manque au
cloud** — le checkout principal n'y est pas —, `--attendu-entree` est
**obligatoire** là-bas : sans arbre de référence, la soustraction des littéraux
rendrait **tous** les littéraux de l'arbre, que le paquet servi porte forcément,
et le test passerait **par absence de référence et non par concordance**. La
garde refuse désormais ce cas au lieu de le laisser passer, mais une passe sans
`--attendu-entree` s'arrêtera donc là.

**La garde dit elle-même quelle barre s'applique** : son champ `serveur` vaut
`vite-dev` ou `paquet-construit`, et `barre_qui_s_applique` nomme la barre. Sur
un Vite de développement les modules ne sont pas minifiés, donc c'est bien la
barre ① — et les quatre marqueurs de noms valent mieux que les littéraux.

Et la note de livraison porte les deux : **comment le serveur a été lancé**, et
**le marqueur avec son compte**, relevé avant. Sans cela le vérificateur
d'avant-fonte classe la preuve **NON VÉRIFIABLE**.

## 4. Les quatre pièges d'écran, mesurés, et ce qu'ils coûtent si on les ignore

**Le voile qui mange les clics.** `.modal-bg` (et `.phc-voile`) couvre la page et
intercepte **tous** les clics : le menu devient inatteignable. Une ancre lue
« absente » sous un voile n'est pas absente, elle est **couverte**. On referme
par son **« × »** (`setAnsicht(null)`, `DatencenterView.jsx:740`, un pur fermer
qui n'écrit rien) et **jamais par le fond** : sur certains modals le fond ferme,
sur d'autres il ne fait rien, et un geste qui marche parfois n'est pas un geste.
Échap en second recours, et on **vérifie** que le voile est parti au lieu de le
supposer. Refermer **avant d'arriver** et **avant de repartir** : une navigation
ne traverse pas un voile.

**L'ancre qui EST le panneau — et elles sont SIX, pas une.** Recensées
mécaniquement sur les 2 160 ancres du dépôt, toutes dans la coquille et au même
code à la virgule : `plan.import-vorschau`, **`plan.schicht-detail`**,
`kette.fenster`, `wochenplan.soll-bogen`, `wochenplan.schichten-bogen`,
`wochenplan.duplizieren-bogen`. Chacune est portée par le `div.modal-bg`
lui-même (le motif de `App.jsx:3185`), dont le `onClick` **ferme** quand on
touche le fond : la cliquer refermerait le panneau qu'on veut ouvrir. Avant de cliquer, regarder **ce qu'est** l'ancre — mais **la balise ne suffit pas**
(voir juste en dessous).

**Et pour ces six, on ne cherche PAS à les refermer.** Aucune des six ne porte
de croix `.m-x` ni ne répond à Échap, donc le clic sur le **fond** serait leur
seule sortie — mais leur fond est **l'ancre même qu'on vient de constater** : le
clic refermerait la preuve. Un « × » qu'on n'a pas ne se remplace pas par un
fond qu'on s'est interdit. **Leur présence vaut constat, et on quitte l'écran
par l'adresse.** Il n'y a rien à forcer : `seite.navigieren` appelle le `go` de
l'app **dans la page** (`seite.mjs:646`), pas par un clic, et un voile
n'intercepte que les **clics**. Le voile est donc relevé, nommé, et laissé tel
quel.

**Trois états d'une ancre, qu'il ne faut pas mélanger** — et je m'étais trompé
sur le premier : `count()` compte la **présence dans le DOM**, pas la
visibilité, donc un voile ne peut **jamais** faire lire « absente » une ancre
présente.

| état | ce que c'est |
|---|---|
| `ABSENTE_DU_DOM` | hors du DOM alors que la source la veut : **un défaut** |
| `COUVERTE` | dans le DOM, **clics** interceptés par un voile |
| `PAS_ENCORE_NEE` | condition de montage non remplie — **pas un défaut** : c'est la moitié utile de la preuve, puisqu'elle montre que l'ancre **naît du geste** au lieu de dormir dans la page |


**Le bouton d'exécution à portée.** Une porte s'ouvre, elle n'exécute pas. Sur
`assistent.befehl` l'ordre sort **complet**, donc `assistent.befehl.ja` est né et
**actif**. Dix-huit verbes sont refusés au clic
(`ja`, `nein`, `ausfuehren`, `senden`, `speichern`, `anlegen`, `loeschen`,
`bestaetigen`, `abrechnen`, `melden`, `freigeben`, `buchen`, `absenden`,
`starten`, `uebertragen`, `zuordnen`, `erfassen`, `abschliessen`). Mesure :
**aucune des 52 ancres de porte n'en est un**, mais **quatre ancres propres en
sont** — `assistent.befehl.ja`, `assistent.befehl.nein`,
`unterkunft.haeuser.neu.anlegen`, `datencenter.vorschlag.bestaetigen`. Comme les
ancres propres servent de **critère de preuve** et ne sont **jamais** cliquées,
l'interdit est respecté par construction. **`assistent.befehl.ja` ne se clique
pas** : s'il fallait un jour exercer ce chemin, la voie sûre est un ordre
volontairement **incomplet** — `verfuegbarkeit-fragen`, qui exige une personne
(`auftragKatalog.js:141-143`).

**Mais une garde par liste de verbes ne suffit pas : il faut une garde par
EFFET.** Deux écritures lui échappent, et aucune ne porte un nom de la famille.

- **Deux boutons sur six qui écrivent au clic.** Dans `AufgabePanel`,
  `const offenbar = !!b.braucht;` puis `if (offenbar) { setOffen(…); return; }` :
  quand `braucht` est **nul**, on tombe droit dans `onBefehl(b, "")`. Or dans
  `src/modules/todo/aufgabe.js`, `aufgabe-panel-starten` et
  `aufgabe-panel-pruefen` portent `braucht: null` alors que les quatre autres
  commandes de la **même rangée** ouvrent un champ. Six boutons d'apparence
  identique, **deux qui écrivent**, et leurs noms ne sont dans aucune liste.
- **Un écran qui écrit SANS AUCUN CLIC.** `KontrolleVorbereiten` appelle
  `Promise.resolve(onVorbereiten({…}, {…, nachfuehrung: true}))` dans un
  `useEffect`, **au montage**. La seule garde qui tienne est
  `vorbereitung.refus` : ouvrir la Kontrolle **sans jour visé** rend le refus
  `kein_tag` et l'effet sort. Donc **jamais depuis une Schicht**, qui passe un
  `tag`, **sur une AKTE portant déjà un Kontrollbogen**. Une fenêtre qui ouvre cet
  écran pour « juste regarder » **écrit dans le monde**.

Le vérificateur **s'abstient** donc sur `kontrolle-vorbereiten` tant que la
condition de sûreté n'a pas été prouvée à l'écran, et il le dit en clair
(`--malgre-le-montage "<motif>"` pour le faire sciemment, et le motif voyage avec
la preuve). Une abstention mesurée vaut mieux qu'une écriture faite en voulant
regarder.

**Le choix de profil.** `?dev=dispo` rend 135 éléments et **zéro ancre** : quinze
tuiles de choix de profil. Zéro ancre ressemble à un écran mort et n'en est pas
un. `seite.ankommen` le traite déjà : si `.pw-h1` est là sans la maison, il
**exige qu'une seule tuile** soit offerte, refuse en nommant leur nombre sinon,
clique, puis attend la maison.

## 5. Ce que le monde doit porter, sinon l'échec n'est pas celui de l'ancre

**La semaine du 26.11 est vide** : `plan:index: []` (relevé M7). Les volets du
Wochenplan n'auraient rien à ouvrir, et l'échec serait celui du **monde**, pas de
l'ancre. La semaine qui porte des chantiers est **KW42, le 12.10**. D'où la
séparation **semaine** (`--tag`) / **horloge** (`--uhr`) : on va chercher la
semaine là où elle est sans confondre les deux.

Le relevé compte donc les lignes de Wochenplan rendues par l'hôte, et nomme une
semaine vide comme telle. Un hôte qui dit encore « Wird geladen » n'est pas un
sol vide : c'est un sol pas encore posé.

## 6. Les trois passes, un navigateur chacune, fermé après

Le découpage vient des profils que le registre donne à chaque écran. Les hôtes
`ma` et `heute` **ne se prouvent jamais sous un rôle du bureau** : il y a quinze
vraies sessions de salarié (`p-vt2609-m01` … `m15`), et une vraie session vaut
mieux que `?dev=ma&mid=<id>` — le portail est alors celui d'un salarié qui
existe, avec ses données.

### `master` — 16 écrans

| écran | hôte | chaîne de la porte | ancres de preuve |
|---|---|---|---|
| `buero-kalender` | `kalender` | `buero-erfassungsart` › `buero-erfassung-tag` › `buero-erfassung-kalender` › `buero-kalender-karte` | `bk`, `bk-aktionen` |
| `lnw-vorbereitung` | `ln` | `ln.lnw-vorbereitung` | `lnw.schirm`, `lnw.wahl` |
| `stammdaten-kombinationen` | `stamm` | `stammdaten.kombinationen` | `stammdaten.kombinationen.zeile` |
| `kraftstoff-verbrauch-woche` | `fuel` | `kraftstoff.reiter-verbrauch` | `kraftstoff.verbrauch` |
| `bericht-leser` | `berichte` | `gf-bericht-leser` | `bericht-leser`, `bericht-leser-kopf` |
| `unterkunft-haeuser` | `unterkunft` | `unterkunft.seg-haeuser` | `unterkunft.haeuser` |
| `lnw-bearbeiten` | `datencenter` | `dokument.bearbeiten` | `lnw-bearbeiten` |
| `datencenter-nachweis-paket` | `datencenter` | `datencenter.nachweis-paket-tor` | `datencenter.nachweis-paket` |
| `datencenter-blicke-suche` | `datencenter` | `datencenter.blick.dokumente` | `datencenter.blicke` |
| `datencenter-zu-klaeren` | `datencenter` | `datencenter.blick.situationen` | `datencenter.situationen` |
| `datencenter-dossiers` | `datencenter` | `datencenter.blick.dossiers` | `datencenter.dossiers` |
| `datencenter-fiche` | `datencenter` | `datencenter.fiche.oeffnen` | `datencenter.fiche` |
| `pflichten-deckung` | `dokumente` | `pflichten.wirt` | `pflichten.deckung` |
| `qm-uebersicht` | `qmcockpit` | `qmcockpit.tor` | `qm.schirm`, `qm.kopf` |
| `audit-mappe` | `auditmappe` | `auditmappe.tor` | `auditmappe.schirm` |
| `bilanz-listen` | `lage` | `lage.bilanz-tor` | `bilanz`, `bilanz-ungelesen` |

**`bilanz-listen` demande une attention** : forme attendue `OUVERTE_A_L_ARRIVEE`,
car `bilanzSichtbar = aufLage && BILANZ_PROFILE.includes(drole)`
(unique dans `App.jsx`) — aucun pas à jouer. **Le profil décide** : `BILANZ_PROFILE`
vaut `master`, `chefin`, `teamleiter`, `qm` (`bilanzRepository.js:29`), donc sous
`einsatzleiter` il ne se monterait pas et l'échec serait dû au profil. Et un
désaccord du registre est à **dire** s'il se confirme : il nomme
`BilanzSchirm.jsx` et ses ancres (`bilanz`, `bilanz-liste`, `bilanz-zahl`) alors
que la Lage monte `BilanzWoche`.

### `einsatzleiter` — 20 écrans

| écran | hôte | chaîne de la porte | ancres de preuve |
|---|---|---|---|
| `dokument-ansicht` | `datencenter` | `phasec.voile` › `phasec.panel` | `dokument.schirm` |
| `baustellen-checkliste` | `plan` | `phasec.anr-wahl` › `phasec.anr-waehlen` | `checkliste.schirm` |
| `kontrolle-vorbereiten` | `plan` | ⊘ **ABSTENTION : cet ecran ECRIT AU MONTAGE, sans clic** (§4) | — |
| `import-vorschau` | `plan` | `plan.import-vorschau` ⚠ **c'est le fond du modal : ne pas cliquer** | `import-vorschau` |
| `schicht-detail` | `plan` | `plan.schicht-detail` ⚠ **ancre-panneau : fond de modal, ne pas cliquer** › `wochenplan.zelle.zusatz.detail` | `schicht-detail` |
| `nachweis-panel` | `plan` | `sd-nachweis` | `nw`, `nw-kasten` |
| `wochenplan-zelle-zusatz` | `plan` | `wochenplan.zelle.zusatz` | `wochenplan.zelle.zusatz.leer` |
| `wochenplan-material` | `plan` | `wochenplan.material` | `wochenplan.material.zeile` |
| `nav-lupe` | `*` (la coque) | `schale-suche-oeffnen` | `schale-suche-josan` |
| `nav-favoriten` | `*` (la coque) | `menue-oeffnen` | `menue-favoriten` |
| `nav-tasten` | `*` (la coque) | `schale-schirm-titel` | `nav.tasten` |
| `unterkunft-entscheidung` | `unterkunft` | `unterkunft.seg-entscheidung` | `unterkunft-entscheidung` |
| `unterkunft-uebersicht` | `unterkunft` | `unterkunft.seg-uebersicht` | `unterkunft.uebersicht.alarm` |
| `ln-postfach` | `ln` (2 portes, `dateien` en second) | `ln-volet-postfach` | `ln-postfach` |
| `nk-register` | `abweichungen` | `abweichungen.tor` | `nk.schirm`, `nk.kopf` |
| `erfahrung-karte` | `ln` **seul** | `erfahrung.wirt` | `erfahrung.karte` |
| `josan-tiroir` | `plan` | `josan-tiroir.tor` | `josan-tiroir` |
| `assistent-heute` | `assistent` | `assistent.reiter` | `assistent.heute` |
| `assistent-befehl` | `assistent` | `assistent.faden` | `assistent.befehl`, `assistent.befehl.fehlt` |
| `telefon-hochformat-474` | `plan` (3 portes) | `wochenplan.raster` | `dispo.falten`, `dispo.falte` |

**`erfahrung-karte` est tranché LN seul** : son titre le dit — « la leçon et la
statistique avec son périmètre, **à la préparation** ». Les montages sous
`unterkunft` et `matverfolgung` portent la **même** ancre `erfahrung.wirt` : même
composant ailleurs, pas une autre porte.

**`telefon-hochformat-474` est un vrai écran** (`DispoFalten.jsx`), et la largeur
est la **condition** de son rendu, pas sa nature : sa porte `plan` veut le
**téléphone en portrait**. Sa porte `ma` reste en repli sous une session de
salarié.

### `p-vt2609-m01` — 6 écrans

| écran | hôte | chaîne de la porte | ancres de preuve |
|---|---|---|---|
| `kraftstoff-meine-woche` | `ma` | `kraftstoff.meine-anfragen` | `kraftstoff.meine-woche` |
| `kraftstoff-anfrage-motiv` | `ma` | `kraftstoff.neue-anfrage` | `kraftstoff.schicht-heute` |
| `sakra-mappe` | `ma` | `ma-tabbar` | `sakra-mappe`, `sakra-mappe-kopf` |
| `ln-unterwegs` | `ma` | `sakra-mappe-unterwegs-tor` | `ln-unterwegs` |
| `ma-dokument` | `ma` | `ma-dokument-tor` | `ma-dokument` |
| `ma-abweichung` | `heute` | `heute.abweichung.tor` | `ma.abweichung` |

## 7. Ce qui est interdit

- **Aucune écriture.** Lecture seule, et la garde réseau **nomme** les lectures
  permises (`/auth/v1/`, `rpc/*_lesen`) au lieu de trier par méthode : les
  lectures de PostgREST passent en **POST**, donc un tri par méthode laisserait
  tout passer ou tout bloquer.
- **`assistent.befehl.ja` ne se clique pas**, ni aucun des dix-huit verbes.
- **Jamais `page.clock`** : il fausse `Date` pour supabase-js aussi, et la
  session part en boucle de rafraîchissement, puis en 429 (vécu le 10.09).
  L'horloge s'injecte par `addInitScript(uhrQuelle(versatzFuer(...)))`.
- **Jamais `preview_start` par NOM** (voir §3).

## 8. Les outils, et comment on les appelle

`scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs` — la passe elle-même.
Elle **refuse de mesurer** un paquet qu'elle n'a pas daté, avec sortie 1, avant
tout navigateur.

```
node scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs \
  --base <url> --profil <master|einsatzleiter|p-vt2609-m01> \
  --tag 2026-10-12 --uhr 2026-11-26 \
  --serveur "<comment le serveur a ete lance>" \
  [--attendu-entree index-XXXX.js] [--reference <arbre>] [--seulement id1,id2] --ecrire
```

`scripts/v10/lauf4/harmonie/paquet-servi.mjs` — la garde de provenance, appelée
avant toute mesure, qui date le paquet **par HTTP** sur l'adresse même où la
mesure ira (un dossier sur le disque n'est pas ce que le navigateur reçoit :
autre racine, cache, repli sur `index.html`).

```
node scripts/v10/lauf4/harmonie/paquet-servi.mjs --base <url> \
  [--reference <arbre>] [--attendu-entree index-XXXX.js]
node scripts/v10/lauf4/harmonie/paquet-servi.mjs --selbsttest
```

Sortie JSON, **0 si ça passe, 1 si ça refuse**. Les champs qui comptent : `ok`,
`entree_servie`, `vus`/`marqueurs`, `marqueurs_utilisables` +
`marqueurs_pourquoi`, `identite_ok` (`true`/`false`/`null`), `preuve_de`,
`fouille` (`morceaux` fouillés, `morceaux_lus`, `octets`, `morceaux_en_attente`,
`complete`), **`zero_fiable`**, `verdict`.

**`zero_fiable` est le champ à lire** : un zéro sous une fouille coupée n'est
**pas** une absence, c'est un **inconnu**, et les deux ne se disent pas de la
même façon. Le balayage suit le graphe des imports de façon **transitive** —
parce qu'un littéral absent du morceau d'entrée n'est pas un littéral absent
(`josan:assistent:stimme` vit dans `stimme-*.js`, `kamera_verweigert_android`
dans `MaterialScan-*.js`).

`scripts/v10/lauf4/harmonie/p5-ancres-vivantes.mjs` — relit les ancres dans la
source **à la tête de l'arbre**, pour qu'une passe ne dépense pas un navigateur
sur une ancre morte au code. `--controle` l'éprouve sur six cas connus dont deux
inventés. **À rejouer après chaque resynchronisation** : au 13.10 à ma tête, 52
ancres vivantes, 0 morte, et les 42 ont au moins une ancre propre vivante.

## 9. Ce que la livraison doit porter, par ligne mesurée

- la **forme** (`OUVERT_PAR_LE_PAS` / `OUVERT_PAR_NAVIGATION` /
  `OUVERTE_A_L_ARRIVEE`) et la **porte** qui a ouvert ;
- les ancres propres **avant** et **après**, et les **nouvelles** ;
- l'**adresse** avant → après, quand il y a eu navigation ;
- l'état du **voile** à l'arrivée et à la sortie ;
- la **cause nommée** en cas d'échec — semaine vide, hôte hors menu, voile,
  « Wird geladen », ancre absente — jamais « échec » seul ;
- et, une fois pour la passe : **comment le serveur a été lancé** et le
  **marqueur avec son compte**, relevé **avant**.

## 10. Deux chiffres de cadrage, et ce qu'ils changent pour la passe

**1 444 ancres sur 2 160 sont des CONSTATS et non des gestes** : leur présence
suffit, et deux sur trois se prouvent donc **gratuitement**. C'est la voie sûre
la plus large et la moins chère, et c'est exactement la forme
`OUVERTE_A_L_ARRIVEE` du §1 — qui, rappelons-le, était comptée en **échec** par
ma version précédente. Attendez-vous à ce qu'une bonne part des 42 tombe là.

**Quatre des quatorze cas « D » ne sont sans voie que sur une base VIDE** : ce
qui leur manque n'est pas une voie, c'est une base. Même famille de cause que
`plan:index: []` au §5 : avant de déclarer qu'un panneau ne s'ouvre pas, il faut
savoir si le monde porte ce qu'il doit montrer. Un échec sur une base vide se
nomme comme tel.

## 11. L'état de l'arbre au moment où ce brief est écrit

| | |
|---|---|
| socle de référence | `e239c7b72` (train 7, treize branches propres) |
| ancres de porte relues | **52 vivantes, 0 morte, 0 composée** |
| critère de preuve tenable | **42 / 42** |
| marqueurs barre ① | `kastenFortsetzen` 2 · `WOCHENPLAN_DICHTE_KEY` 3 · `uebersetzungenLaden` 3 · `zeilenOrdnen` 2 |
| `App.jsx` | 1 631 786 octets |

**À rejouer après chaque resynchronisation**, parce que ces chiffres sont du
jour : `node scripts/v10/lauf4/harmonie/p5-ancres-vivantes.mjs` (et
`--controle` pour éprouver l'instrument lui-même), puis le relevé des quatre
marqueurs sur l'arbre joué. Ne recopiez pas ce tableau : mesurez-le.

---

## 12. Où lit-on la loi, et qui gagne en cas d'écart

Ce brief est une **commodité** : il doit rester lisible seul par une fenêtre qui
n'a pas le reste sous la main. Mais l'autorité est le document de doctrine
d'écran, `docs/AUTOPILOT/VT2609/LAUF-4/P5-ARRIERE-PLAN-DE-LECTURE.md` (tête
`552b8ad8b` sur `lauf4-adjointe-doctrine-ecran`). **En cas d'écart entre ce
brief et lui, c'est lui qui gagne** — et me le dire, que je corrige la copie
plutôt que de la laisser dériver.

| ici | là-bas |
|---|---|
| §2 la grille des trois barres | section **A** |
| §8 les outils et leur forme d'appel, et l'état des quatre trous | section **B** |
| §4 ce qu'on ne clique pas, les dix-huit verbes | section **C** |
| §4 les six ancres-panneaux | section **D** |
| §4 l'écriture au montage | section **E** |
| §4 les trois verdicts d'ancre et l'hygiène du voile | section **F** |
| §10 les chiffres de cadrage | section **G** |

**Et un verrou à lire avant de lancer quoi que ce soit** : la section B numérote
l'état des quatre trous de la garde de provenance **au socle**. Au 13.10, deux
des quatre correctifs sont au socle (`5f3206aed`, `2bfcb709b`) et **deux ne le
sont pas** (`05cf29a99`, `641174e1a`). Une fenêtre qui appelle
`paquet-servi.mjs` **depuis le socle** obtient donc encore un outil qui plante
sur un Vite de développement, dont l'autocontrôle peut rendre un vert à vide,
qui refuse un paquet correctement identifié au cloud, et qui déclare fiable un
zéro tiré d'un graphe vide. **Vérifier avant de jouer** :

```bash
node scripts/v10/lauf4/harmonie/paquet-servi.mjs --selbsttest
```

S'il n'annonce pas **onze cas** et qu'il ne les joue pas tous, l'outil n'est pas
celui de ce brief : la version complète est sur `claude/lauf4-m3-phase-d-d97f3c`
à `641174e1a`.

---

## 13. Hors de ce poste : trois options, et une limite qui ne se comble pas

Trois chemins de la machine de le propriétaire étaient codés en dur et empêchaient la
passe de démarrer ailleurs. Deux sont devenus des options ; la troisième est une
limite, et elle doit être **pesée et écrite**, pas comblée.

| option | pourquoi | défaut |
|---|---|---|
| `--navigateur <chemin>` | `channel: "chrome"` cherche le Chrome du **poste** ; dans un conteneur il n'y est pas | essaie `--navigateur`, puis le canal, puis le **Chromium groupé** de Playwright — et **jamais** un téléchargement |
| `--etats <dossier>` | les `storageState` vivent où la mesure se fait | le dossier local du poste ; **ils ne voyagent pas** (voir plus bas) |
| `--reference <arbre>` | l'arbre auquel comparer les littéraux | **aucun** : un défaut muet faisait croire à une fenêtre que son **sol** était mauvais alors que c'était l'option |

**Un navigateur ne se télécharge pas.** Celui qu'on téléchargerait au vol n'est
ni celui du poste ni celui du conteneur, et personne ne saurait lequel a mesuré.
Le Chromium groupé (`/opt/pw-browsers/chromium` au cloud) est **déjà là** : c'est
le repli, pas un pis-aller. La voie prise est **dite** au démarrage.

**Et on n'a pas besoin qu'on nous prête un arbre de référence** — trouvaille de
la fenêtre des lectures, et elle est élégante : **l'histoire du dépôt en contient
un**.

```bash
git worktree add <dossier> 4fb68befc
```

C'est le checkout principal **du piège lui-même**, et c'est le bon : c'est celui
dont on veut prouver qu'on ne le mesure **pas**. Il porte 9 littéraux `josan:`
contre 14 à la tête, donc **cinq marqueurs discriminants**. Sans référence,
l'ensemble des marqueurs est **vide** : rien à soustraire, rien à chercher, et le
test « passerait » par absence de référence. Le refus de la garde nomme
désormais cette commande.

### Les états de session ne voyagent pas, et c'est une limite assumée

Un `storageState` porte des **jetons d'authentification**. Ce sont les
identifiants de le propriétaire, **pas une ressource de test** : une fenêtre à qui on en
prêterait un agirait sous son identité, sur une base réelle, hors de sa propre
autorisation. **Le dossier du cloud a refusé qu'on lui en prête, et ce refus
était juste.** Ce brief ne prévoit donc **aucun transport d'état**, et
`--etats` ne nomme qu'un dossier **local à la machine qui mesure**.

La route de remplacement est le **mode harnais**, et c'est une décision de la
coordination : `?dev=dispo` puis la tuile du profil pour les deux profils de
bureau, `?dev=ma&mid=<id>` pour le salarié.

**Mais l'écart entre les deux routes doit être écrit, pas oublié** : une vraie
session de salarié et un commutateur de développement ne montrent pas la même
chose — le portail d'un salarié qui existe, avec ses données, contre une vue
forcée. Le §6 préfère la vraie session pour cette raison. Si la passe se fait au
harnais, chaque ligne des six écrans du portail doit porter **par quelle route** 
elle a été mesurée. Une preuve obtenue au harnais reste une preuve ; elle ne dit
simplement pas tout à fait la même chose, et le lecteur a le droit de le savoir.

---

## 14. Trois règles corrigées en JOUANT, et la route du harnais

### La balise ne suffit pas à reconnaître un geste

« Ni bouton, ni lien, ni champ, donc constat » est un bon **premier tri** — il
attrape les six ancres-panneaux, qui sont des `div` sans curseur. Mais sondée
dans le raster, la case est `div.wm-card[data-anker="wochenplan.karte"]` : un
`div`, **avec** un curseur pointeur et un gestionnaire, et c'est **elle** qui
ouvre le détail du Kasten. **La refuser au clic fermait cinq écrans pour rien.**

**Le test qui décide est le GESTIONNAIRE ou le CURSEUR**, pas la balise. React
18 ne pose pas `onclick` sur le nœud — il délègue — mais il y laisse ses props
sous une clef `__reactProps$…`, et c'est là qu'un `onClick` se lit. Le
vérificateur relève les trois (gestionnaire, curseur, balise) et **dit lequel a
parlé**.

### Une ancre de porte est souvent un conteneur

`assistent.reiter` est un `nav` dont les enfants sont
`assistent.reiter-heute`, `-auftraege`, `-gespraech`. **On descend donc vers
l'enfant dont le nom PROLONGE celui du conteneur** — c'est ce lien de nom qui
dit qu'il appartient à cette porte et pas à un voisin. Le vérificateur le fait,
écrit `descendu_vers`, et le juge crible **les deux** ancres : sans cela, une
descente vers un bouton d'exécution échapperait au crible (défaut trouvé en me
posant la question, et c'est la deuxième fois que « mon outil ne connaît qu'une
forme » me prend).

### Et la chaîne du registre omet parfois son PRÉALABLE

La famille des cases exige **d'ouvrir une case**, et ce geste ne porte **aucun**
`data-anker`. Quand l'ancre de porte est un conteneur dont des enfants
prolongent le nom mais qu'**aucun ne porte de geste**, le vérificateur le dit
ainsi : la chaîne omet son préalable. C'est une ancre à poser, donc **une ligne
pour K16**, pas un échec de la passe.

### La route du harnais, implémentée — et ce qu'elle change

`--route harnais` **ne demande aucun état** : c'est tout son intérêt, et c'est
pourquoi il n'y a **aucun jeton à transporter**. Lu chez son producteur
(`src/lib/dev-harnisch.js`, `harnischKonto`) :

| | |
|---|---|
| `?dev=dispo` | compte **sans session**, `drole: "master"` et `droles` = les **quinze** (`HARNISCH_PROFILE`). Depuis la **clause 301** le compte porte les quinze, donc **une tuile choisie tient** — avant, quatorze portes sur quinze rebondissaient sur Administrator, et une passe aurait mesuré le menu du Master en croyant mesurer un autre profil |
| `?dev=ma&mid=<id>` | compte Mitarbeiter ; **`--mid` est obligatoire**, sans id l'app sort sur « Kein Mitarbeiter-Datensatz » |
| `if (!istEntwicklung) return null` | **le harnais n'existe qu'en développement** |

**Les deux routes ne sont donc pas interchangeables** : états de session sur la
copie figée (un build de **production**, où le harnais n'a aucune porte), harnais
sur un **Vite de développement**. Et ce n'est pas un hasard : le défaut n°155
était précisément « un paramètre d'URL accorde un rôle », mesuré **en production**
le 15.08 — `?demo=dispo` ouvrait le cockpit complet en `master`, sans mot de
passe. La garde qui ferme cette porte est la même qui rend le harnais
inutilisable sur la copie figée.

**Et voici l'écart, écrit comme je l'avais demandé — il est plus grand que
« vue forcée contre vrai portail ».** Le compte du harnais porte
`__devDemo: true`, donc l'app passe en **mode démo**, et ses données viennent de
`demoData.js` : « rien n'est lu/écrit vers Supabase » (`App.jsx:1087`).
**Une mesure au harnais ne mesure pas le même monde.**

- Pour ce que la porte 3 demande — cette ancre ouvre-t-elle ce panneau —
  la structure est la même et **la mesure vaut**.
- Mais tout ce qui dépend des **données** est jugé contre la démo : les quatre
  écrans du §4 de la préparation, et tout ce qui exige une semaine peuplée. Une
  mesure faite dans la démo peut **inventer un défaut**.

**Donc chaque ligne porte sa route** (`ouverture.route_de_mesure`), et pas
seulement les six du portail : c'est un monde contre un autre, pas une nuance de
profil. Une ligne dont on ignore la route ne se juge pas.
