# Les écritures que personne ne demande

Deux relevés commandés par la coordination après trois trouvailles de la passe
d'écran. Ils répondent à une seule question : **où l'app écrit-elle sans qu'on
le lui demande ?** Deux familles, trois colonnes chacune — le constat, la ligne
qui le prouve chez son écrivain, et ce qui l'arrête ou « rien ne l'arrête ».

Arbre relevé : `1b8915e7d` (socle `b0dacaaae`, train 9), en lecture seule.
`src/` n'a pas été touché.

**Ce que j'ai vérifié moi-même est marqué ✔.** Le reste vient du balayage de
source et est cité avec son code ; les points les plus lourds sont tous ✔.

---

# PARTIE A — LE FAIT DE STRUCTURE

**Il n'existe aucun drapeau « lecture seule » dans ce dépôt.** Cherché :
`__MESSUNG__`, `readOnlyModus`, `nurLesenGlobal`, `window.__NO_WRITE` — rien.
Une fenêtre de mesure ne peut donc pas demander à l'app de se taire ; elle doit
choisir un **sol** et un **profil** qui ne déclenchent pas les écritures.

Trois leviers seulement, et aucun n'est gratuit :

| levier | la ligne qui le prouve | portée |
|---|---|---|
| ① **mode démo local** (`setDemo(true)`) | `storage.js` : `if(DEMO){meldeSchreiben(key);return;}` — l'écriture s'arrête dans `MEM` et **ne quitte jamais le navigateur** | **TOTALE** : le seul levier qui couvre les 34 effets d'un coup, parce qu'il coupe `sSet` à la source. **Mais il arme le semis de démo**, qui écrit ~25 jeux de données — en mémoire, et « s'oublie à sa sortie ». |
| ② **monde démo global** (`setGlobalDemo(true)`) | `storage.js` : `inDemoWelt` teste `^(state:|plan:|app:stammdaten$|chat:|file:|foto:|backup:)` puis préfixe `demo:` | **PARTIELLE — et elle a un trou mesuré** : la clé du cache de géocodage est `geo:…` (`lib/geo.js`), absente de cette liste, donc elle atterrit dans le magasin **RÉEL** même en démo globale. |
| ③ **le profil ouvert** (`torWache`) | `torwache.js` : `if (darfSchreiben(...)) return null;` sinon le texte du refus | **PAR DOMAINE**, et **inopérante pour la cloche** : `roles.js` donne `meldungen: { standard: ALLE_PROFILE }`. De plus `if (!drole) return null;` et `if (!istProfil(drole)) return null;` — hors session et pour un `mitarbeiter`, **la garde se tait**. |

**Et pour mon sol, le danger est nul, mais c'est une propriété de mon sol et
non de l'app** ✔ : ce conteneur n'a **aucun backend configuré** — seul
`.env.example` existe, et aucune variable `VITE_SUPABASE_*` n'est définie dans
l'environnement. Une écriture ne peut donc pas quitter le navigateur : elle
atterrit dans le profil jetable que Playwright jette à la fermeture. Sur un sol
**branché**, tout ce qui suit s'applique pleinement.

---

# PARTIE B — LES ÉCRANS QUI ÉCRIVENT AU MONTAGE, SANS AUCUN CLIC

**34 effets de montage écrivent. Six n'ont aucune garde de droit.** C'est la
famille la plus dangereuse de la campagne : aucun interdit de clic n'en
protège, et une fenêtre qui ouvre un écran « pour juste regarder » écrit.

## B.1 Les six sentinelles de la coque — le pire cas de tous

Elles ne rendent rien (`return null`) et sont montées **dans la barre du haut**,
donc présentes dans **n'importe quelle vue Dispo** : `MaterialWaechter`,
`FuhrparkWaechter`, `KraftstoffWaechter`, `AbwesenheitWaechter`,
`UnterkunftWaechter`, `KoordinationWaechter`. Aucune n'est montée avec
`aktiv={false}` ; deux n'ont même pas de prop `aktiv`.

**Ouvrir l'app, quel que soit l'écran, les fait toutes tourner.**

| sentinelle | ce que l'effet écrit | ce qui l'arrête |
|---|---|---|
| `UnterkunftWaechter` (2 effets) | inscrit **et retire** des candidats de décision d'hébergement, émet un lot de cloches | `kandidatenAlle === null` tant que la lecture n'a pas abouti ⇒ **magasin `unterkunft` vide, ou pas de semaine de plan** |
| **`KoordinationWaechter`** | cloches d'escalade **et retrait en masse** | **RIEN DE FIABLE — voir B.2, c'est un défaut** |
| `MaterialWaechter` ✔ | cloches « Rückgabe fällig » / « Mindestbestand », **et retrait** de trois familles d'avis | `if (mat.laedt \|\| !(mat.inventar\|\|[]).length \|\| !(mitarbeiter\|\|[]).length) return;` — deux sorties indépendantes, et le fichier documente la garde : « un inventaire pas encore chargé ressemble trait pour trait à “tout est rentré” » |
| `FuhrparkWaechter` | relances TÜV, et retrait des périmées | `if (!fp.fahrzeuge \|\| !fp.fahrzeuge.length) return;` |
| `KraftstoffWaechter` | cloches de carburant | source vide |
| `AbwesenheitWaechter` | cloches d'absence | source vide |

L'en-tête d'`UnterkunftWaechter` assume la chose en clair : « C'est ce composant
qui fait tourner la Prüfung **sans que personne ouvre un écran**. Il ne rend
RIEN : il monte avec la coque, il lit, il juge, et **il franchit les portes du
dépôt**. »

## B.2 Un défaut, pas seulement un risque : `KoordinationWaechter` ✔

Les quatre sœurs portent la garde « ne jamais balayer sur une source vide ».
Celle-ci ne l'a pas, et le retrait est **hors** du test de liste :

```js
if (ko.laedt) return;
…
if (notifs.length) await notificationsRepository.sendeAlle(notifs);
await notificationsRepository.raeumeAuf({ praefix: AUFGABE_ESKALATION_PRAEFIX,
  typen: [AUFGABE_ESKALATION_TYP], sollIds: notifs.map((n) => n.id) });
```

`raeumeAuf` part **toujours**, même avec `sollIds: []`. Et la seule garde est
`ko.laedt`, c'est-à-dire `q.isLoading` — alors que **le hook expose, deux
lignes plus bas, exactement le champ qu'il aurait fallu** :

```js
laedt: q.isLoading,      // ligne 45, utilisé
gelesen: q.data !== undefined,   // ligne 53, PAS utilisé
```

**Conséquence, lisible dans le code sans l'exécuter** : sur une lecture en
**erreur** (pas en chargement, et sans donnée), `notifs` vaut `[]`, l'émission
est sautée — et le retrait part quand même et **retire toutes les escalades
posées**. Le commentaire du hook dit la cause générale : « `todos: []` répond
“aucune” aussi bien quand le magasin est vide que quand la porte n'a rien
rendu ». Le correctif tient en un mot : garder sur `gelesen` au lieu de `laedt`.
Ce n'est pas mon lot — je le signale comme Befund.

## B.3 Ce qui part au démarrage, avant qu'un écran soit choisi

| # | ce que l'effet écrit | ce qui l'arrête |
|---|---|---|
| **`planFolger`** ✔ | **deux secondes après l'arrivée**, crée ou versionne **un Leistungsnachweis et une Checkliste par grappe de chantier**, avec trace au Verlauf | trois gardes tiennent : `session.role !== "dispo"` ; **plan vide** (`!data.weeks.length`) ; le droit `dateien` à la porte `nachfuehren` (`wache("nachfuehren")` rend un refus) — donc un profil comme `statistiker`, `material`, `projektmanager` n'écrit rien. Et `clearTimeout` au démontage : **une fenêtre de moins de 2 s annule l'écriture.** |
| la semaine courante | si la semaine courante manque, **écrit une semaine neuve + réécrit l'index + pose une ligne de Verlauf** | `laufendeWocheFehlt` rend `null` si `!geladen.length` : **un monde entièrement vide n'écrit rien** — et le code le dit : « écrire une semaine dans une base neuve au premier boot venu la remplirait à l'insu de tous » |
| la présence au plan | **ouvrir l'écran du plan écrit la présence**, tout de suite, puis toutes les 30 s, et encore au démontage | **une seule garde : `if(!weekTag) return;`** — aucun droit, aucun `nurLesen`, aucun anti-répétition. L'analogue littéral du cas de référence : ouvrir le plan **sans semaine**. |
| les cloches d'échéance | émet les échéances de documents du personnel, **et retire** les périmées | `mitarbeiter` vide. La garde de droit est **inopérante** (domaine `meldungen` ouvert à tous). |
| la lecture du plan | **rétrograde des confirmations** en « pendeln » | un profil sans droit `plan` |
| les dossiers Smart | crée ou rapproche un dossier | pas de `smartDossier` dans l'adresse |

## B.4 Les écrans qui écrivent à la seule arrivée

Les plus notables, avec leur garde :

- **`VerwaltungBereich`** : déplacement de **données sensibles** au montage ; la
  garde est à la porte, pas dans l'effet. Trois autres effets du même écran :
  le catalogue de types se sème, le report de congés se périme tout seul, et
  **ouvrir une fiche fait passer l'année**.
- **`FgVorschlaege`** : un covoiturage **confirmé passe en « Problem »**, plus
  trois familles de cloches. Garde : parc vide, ou mois clos.
- **`MaterialVerfolgung`** : du matériel **rentre au stock tout seul**. Garde :
  aucune remise de plus de 14 jours.
- **`WirtschaftCockpit`** : jusqu'à 24 cloches, **sans aucun `ref`, aucun
  droit, aucun `laedt`**. Garde : liste d'alarmes vide, et rien d'autre.
- **`PhaseCSchirme`** : nouvelle version de Checkliste — **le frère jumeau du
  cas de référence**, et sa garde est du même genre : une grappe sans chaîne
  existante.

## B.5 « Regarder » EST l'écriture : les accusés de lecture

`SakraKanal`, les deux fils de discussion, `MaDokument`, et trois quittances
« à la navigation » dans la coque : **ouvrir l'écran signe à la place de
quelqu'un**. Pour une sonde, c'est la famille la plus sournoise, parce que
l'écriture est le comportement *voulu* du produit. Gardes : `michId` nul, une
vue empruntée (`nurLesen`), ou hors ligne.

## B.6 Trois indécidables, dits comme tels

1. ~~**`window.__SEED__`**~~ — **RÉSOLU, et ma formulation était fausse.**
   J'avais écrit « aucun poseur dans `src/` — il vient de l'extérieur ». C'est
   l'inverse : le poseur **est** dans `src/`, et rien ne l'injecte de
   l'extérieur. La démonstration complète est dans
   `P3-LE-GLOBAL-D-AMORCAGE.md` ; en un mot, l'app écrit ce global **dans un
   fichier HTML téléchargé**, pas dans la page qui tourne, et aucun outil de la
   campagne ne le pose. **L'inconnue est fermée avec sa preuve**, et ma phrase
   d'origine avait lancé une fausse piste : on a cherché dans le harnais ce qui
   était dans l'app.
2. **Le mode `tables` de la cloche** : en mode équipe, chaque cloche part
   **aussi** côté serveur. La valeur effective de `notificationsBackend()` dans
   la fenêtre de mesure n'a pas pu être lue. **Si elle vaut `"tables"`, les
   cloches des six sentinelles sortent du navigateur**, et le levier ② ne les
   couvre pas — seul le levier ① les arrête.
3. **`setDispoProfiles`** : l'inscription du profil Dispo connecté à l'arrivée.
   La règle de `dispoEintragFaellig` n'a pas été lue, donc on ne peut pas
   affirmer qu'une ouverture par un compte **déjà inscrit** n'écrit rien. La
   garde visible qui tient : ouvrir **sans `account.email`**.

---

# PARTIE C — LES COMMANDES QUI ÉCRIVENT AU CLIC, SANS RIEN DEMANDER

La protection en vigueur est une liste de **verbes interdits** dans le nom de
l'ancre. Elle protège par le NOM — et ces cas-là passent à travers précisément
parce que **leur nom ne prévient pas**. C'est la liste noire par **comportement**
qui manquait.

## C.1 Le motif de référence, et son jumeau exact

Dans `AufgabePanel` ✔ : `const offenbar = !!b.braucht;` puis, au clic,
`if (offenbar) { setOffen(…); return; }`. Quand `braucht` est **nul**, on tombe
droit dans `onBefehl(b, "")`. Vérifié dans `src/modules/todo/aufgabe.js` :
`aufgabe-panel-starten` et `aufgabe-panel-pruefen` portent `braucht: null`, les
quatre autres commandes de la **même rangée** ouvrent un champ. Six boutons
d'apparence identique, **deux qui écrivent**.

**Et le jumeau** : `projekte.nachtrag-status` — **six boutons portent la même
ancre**, rendus par un `.map`. Trois demandent confirmation (`genehmigt`,
`abgelehnt`, `abgerechnet` passent par `frage`), **trois écrivent au premier
clic** (`→ einreichen`, `→ zur Prüfung geben`, `→ zurück zu erfasst`). Le tri
vient d'une config figée dans `statusSetzen`. Même forme : un drapeau qui fait
que le voisin identique se comporte autrement.

## C.2 Les faux amis dans les deux sens

**Le nom dit écrire, le geste n'écrit rien** — ces gestes sont **sûrs**, et ils
sont souvent la clé d'une voie de preuve : `ln-postfach.papier-anlegen`
(`setNeuOffen(!neuOffen)`), `fg.vorschlag-bestaetigen` (ouvre le formulaire),
`kraftstoff.anfrage.annehmen` / `.ablehnen` (`setModus`),
`planung.zwilling-starten` (`setSim`, état local), `machbarkeit.pruefen`
(simulation en mémoire), `akte.audit-probe-starten` (calcul pur), les onze
`nk.geste.*` (`setPanel`), `assistent.befehl.nein` (l'état du fil seul).

**Le nom paraît neutre, et ça ÉCRIT** — à ne jamais cliquer :

| ancre ou libellé | ce qu'elle fait réellement |
|---|---|
| ✔ `unterkunft.haeuser.karte.status` | un **`<select>`** dont l'`onChange` fait `await unterkunftRepository.aendern(...)` : **il ne faut pas même le parcourir au clavier** |
| ✔ `datencenter.vorschlaege.suchen` | `vorschlaegeErzeugen(...)` **pose des Zeiger** dans le registre, et le toast compte ce qui a été posé |
| `unterkunft.haeuser.karte.km` | « km berechnen » — *calculer* — écrit `entfernungKm` |
| `projekte.preiskatalog.*` | un **`onBlur` sans aucun bouton** écrit le **prix de vente par défaut** de tous les projets du client. L'en-tête du fichier atteste que cette écriture a déjà mordu en `onChange` (« taper 48.5 posait QUATRE prix successifs ») ; le remède a déplacé le geste, pas supprimé l'écriture sans geste nommé. **Aucune comparaison avec la valeur d'avant** : un simple passage de focus réécrit. |
| quatre `onBlur` de Unterkunft | déplacent des séjours et des nuitées facturées. L'infobulle de l'un avoue l'effet : « offen — **Ende setzen = Auszug** ». Ceux-là comparent au moins à la valeur d'avant. |
| la case « Aufrechnung » (Leitstand) | **touche le SALAIRE** d'un salarié et **fait sonner son téléphone** — le commentaire du dépôt le dit. Aucune ancre sur la case. |
| un bouton **au nom d'une personne** (`↩ Anna`) | fait descendre ce collègue du covoiturage. **Aucun mot d'action dans ce qu'on lit.** |
| « Matrix füllen » | écrit toutes les distances par paquets de 20. Aucune ancre, aucun `disabled`, aucune question. |
| le lien **« WhatsApp »** | écrit un cran de relance qui **pousse l'escalade** vers la Teamleitung — et le droit n'est pas vérifié à l'écran, contrairement à son voisin immédiat. Le refus de porte est **avalé** (`.then()` sans `.catch`). |
| trois `input type=file` « **Anhang (optional)** » | le binaire part dans le magasin **dès la sélection**, avant tout enregistrement ; « Abbrechen » ne défait rien. |
| les cases des sous-tâches | cocher écrit la tâche entière ; vingt lignes plus bas, **Entrée** écrit aussi |
| « Säen » / « Purgieren » | semis et purge **en masse dans la base de production** — et l'en-tête l'assume : le paramètre d'URL `?saat=1` « n'est pas une sécurité, c'est une barrière d'INTENTION » |
| `wirtschaft.befund.aufgabe` | crée une tâche chez le responsable et **envoie une notification** |
| `kette.dossier-oeffnen` | l'ancre dit **öffnen** ; elle crée le dossier de chaîne en base |

## C.3 Et trois modèles à imiter, trouvés dans le même dépôt

Le dépôt sait faire, et trois endroits le prouvent — utiles comme témoins :

1. **`PraesenzKontrolle`** : le seul `onBlur` qui **demande avant d'écrire**, et
   qui **remet le champ en place** sur un refus (`if (el) el.value = alt;`).
   C'est exactement ce qui manque au catalogue de prix et aux quatre `onBlur`
   d'hébergement.
2. **`BaustellenPostfach`** (`delLn`, `delRechnung`) : `frage` + `gefahr: true`
   + motif obligatoire, **avant** la moindre écriture.
3. **`KostenInventar`** : un `<select>` écrivant qui **demande**, et qui
   **repose la valeur d'avant** quand on dit non. Le contre-modèle direct de
   `unterkunft.haeuser.karte.status`.

## C.4 Quatre indécidables, dits comme tels

- Le drapeau `textPflicht` de `kraftstoff` **ressemble** à `braucht: null` mais
  n'a pas pu être rattaché à une écriture : le clic ne fait qu'un
  `setEntwurf({…})` local. Signalé pour qu'un balayage de drapeaux ne s'y
  trompe pas.
- Les répondeurs « Antworten » / « Senden » de deux écrans n'ont **aucun
  `disabled`** : un clic avec le champ vide part avec `""`. Si la porte rejette
  un texte vide n'a pas été lu, et ce sont des chemins à **deux** clics.
- `MaterialVerfolgung` « Transferieren » : prouvé gardé côté sortie de stock,
  **indécidable côté transfert**.
- La garde générale `torWache` protège par domaine, mais **elle ne distingue
  pas un clic d'essai d'un clic voulu** : un profil qui a le droit passe. Elle
  n'est donc pas une protection de campagne.

---

# Ce que ces deux relevés changent pour une passe d'écran

**Sur un sol branché, « ouvrir pour regarder » n'existe pas.** La coque monte
six sentinelles qui écrivent, le démarrage crée des documents deux secondes
après l'arrivée, et ouvrir le plan écrit la présence immédiatement. Une
campagne qui veut une garantie n'a qu'un levier total, le mode démo local, et
il arme son propre semis.

**La protection par liste de verbes ne suffit pas**, et ce relevé dit pourquoi :
le nom se trompe dans les deux sens. Il faut une garde par **effet** — et, à
défaut, la liste par comportement ci-dessus.

**Et le plus sûr reste de choisir son sol** : un monde vide sur la source qui
compte (inventaire, parc, semaine, hébergement, personnel) désarme la plupart
de ces effets par leur propre garde, nommément. C'est la généralisation du
« ouvrir la Kontrolle sans jour visé » : pour chaque écrivain, il existe une
**source vide** qui le fait sortir avant d'écrire — sauf `KoordinationWaechter`,
qui est un défaut, et `WirtschaftCockpit`, qui n'a que sa liste d'alarmes.
