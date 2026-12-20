# RENDU · App2 : C2-APP-PATCH et SIGNALE-APP-PATCH posés sur App.jsx (jeton M8)

Branche `m3/tb-app2`, base `origin/m9/tb-suivi2` @9aab37e19b, qui est la prod fc5a00fd16 plus trois fichiers de bancs.
L'App.jsx de la base est celui de la prod, octet pour octet (sha256 `7afec9a5…50bd4bb` des deux côtés).
Ce lot change le code seulement : aucune écriture en base, aucun deploy, aucune PR.

## 1. Les lignes posées

Il y a quatre remplacements sur quatre lignes et aucune insertion. App.jsx garde ses 22520 lignes. Chaque ancre a été
trouvée une seule fois, au numéro que donne le doc. Aucun numéro n'avait bougé.
`enteteModell.js`, `AuthGate.jsx`, `roles.js` et `src/styles.js` ne sont pas touchés. Aucun autre fichier de code n'est
touché non plus : le reste du diff, ce sont des bancs.

### C2 (docs/tagesbericht/C2-APP-PATCH.md)

**Ligne 200**, avant :

~~~~text
import StabilesFeld from "../components/StabilesFeld.jsx";import { wocheAendern } from "../lib/wocheEntwurf.js";import { weekEinsaetzeGemerkt as weekEinsaetze } from "../lib/weekEinsaetzeCache.js";import { leerlaufNach } from "../lib/leerlauf.js";import { GemerkterTeil } from "../hooks/GemerkterTeil.js";import { useMinutenTakt } from "../hooks/useMinutenTakt.js";   /* PERF 03.11 : une frappe ne copie que le chemin touché */
~~~~

après :

~~~~text
import StabilesFeld from "../components/StabilesFeld.jsx";import { wocheAendern } from "../lib/wocheEntwurf.js";import { weekEinsaetzeGemerkt as weekEinsaetze } from "../lib/weekEinsaetzeCache.js";import { leerlaufNach } from "../lib/leerlauf.js";import { GemerkterTeil } from "../hooks/GemerkterTeil.js";import { useMinutenTakt } from "../hooks/useMinutenTakt.js";import { useC2Quellen } from "../hooks/useC2Quellen.js";   /* PERF 03.11 : une frappe ne copie que le chemin touché */
~~~~

**Ligne 4524** (dans `function Dispo`, au niveau du composant, avant le `useMemo` de `menueWelt`), avant :

~~~~text
  const menueWeltBau=(jetztIso)=>weltFuerKoordination({   /* PERF 03.11 : le bâtisseur, rejoué par le tic avec l heure neuve */
~~~~

après :

~~~~text
  const c2Menue=useC2Quellen({drole,week,data});const menueWeltBau=(jetztIso)=>weltFuerKoordination({...c2Menue,   /* PERF 03.11 : le bâtisseur, rejoué par le tic avec l heure neuve */
~~~~

**Ligne 4577**, avant :

~~~~text
    dokVeilleSchale,radarMenue,koSchale.gelesen,koSchale.entscheidungen,qmMenue,minuteTick]);
~~~~

après :

~~~~text
    dokVeilleSchale,radarMenue,koSchale.gelesen,koSchale.entscheidungen,qmMenue,minuteTick,c2Menue]);
~~~~

### SIGNALE (docs/tagesbericht/SIGNALE-APP-PATCH.md)

**Ligne 6127** : un seul remplacement dans la ligne. Le reste de la ligne n'a pas changé, mot pour mot.
`menueWelt` et `drole` sont déjà passés à `MeinTagesbericht` sur cette même ligne (C-APP-PATCH). Avant :

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false} vorratWelt={menueWelt} drole={drole} planMontag={week&&week.monday?isoDay(revDate(week.monday)):null}/>}{view==="tagesberichte_team"&&<TagesberichteTeam/>}{view==="tagesbericht_stand"&&<TagesberichtStand konto={props.account}/>}
~~~~

après :

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false} vorratWelt={menueWelt} drole={drole} planMontag={week&&week.monday?isoDay(revDate(week.monday)):null}/>}{view==="tagesberichte_team"&&<TagesberichteTeam vorratWelt={menueWelt} drole={drole}/>}{view==="tagesbericht_stand"&&<TagesberichtStand konto={props.account}/>}
~~~~

## 2. Clés AUS : ce qui reste comme dans la prod, et la réserve

On parle ici des six clés `entscheidungen:*` du C2 et de `tagesbericht:signale`, toutes AUS.

- **Rendu et monde de la file : comme dans la prod.** `useC2Quellen` rend `C2_LEER` à chaque rendu, toujours le même
  objet gelé et vide. `...C2_LEER` n'ajoute aucune clé, et la dépendance `c2Menue` ne bouge pas. Donc `menueWelt`, les
  pastilles et la file restent ceux de la prod. `TagesberichteTeam` ne lit pas ses deux props et rend les empreintes de
  la prod, avec ou sans elles. Les bancs ② de `app2-c2-montage` et de `app2-signale-montage` le prouvent.
- **Réseau : comme dans la prod.** Les cinq `useQuery` du hook ont `enabled: false`, donc aucune requête ne part.
  `rechnung_fehlt` ne fait pas de requête du tout. Les bancs vérifient que fetch n'est jamais appelé et que le cache
  reste au repos.
- **Réserve, en mémoire seulement, mesurée et non corrigée (hors du patch).** Ces cinq `useQuery` désactivés sont tout
  de même des observateurs montés dans `Dispo`. Quatre d'entre eux partagent la clé de cache d'un module :
  `["material","inventar"]`, `["fuhrpark","uebersicht"]`, `["sonstige_antraege","uebersicht"]` et
  `["projekte","lv-cockpit"]`. Tant que `Dispo` est monté, ces entrées ne sont donc plus ramassées après `gcTime`
  (5 min). Un cinquième, `["c2","anforderungen"]`, reste au repos et sans donnée.
  - Mesure faite (banc jetable, react-query 5.101.2) : sans C2, l'entrée a disparu 6 min après la sortie du module ;
    avec C2 AUS, elle est encore là, en `success`.
  - Effet : on revient dans Material, Fuhrpark, Anträge ou le LV-Cockpit plus de 5 min après les avoir quittés. Dans la
    prod, l'écran montre d'abord le chargement. Avec le patch, il montre d'abord la donnée gardée, puis la rafraîchit.
  - Les appels réseau restent identiques : la donnée a plus de 30 s (`staleTime`), donc le retour dans le module la
    relit dans les deux cas.
  - Le `queryFn` du hook est le même que celui des modules sur ces quatre clés. La forme de la donnée ne change donc pas.
  - Correction possible, dans `useC2Quellen.js` et pas dans App.jsx, donc hors de ce lot : ne monter que les requêtes
    allumées, par exemple avec `useQueries` sur la seule liste des requêtes `enabled`. Toutes clés AUS, il n'y aurait
    alors plus aucun observateur.

## 3. Bancs

Tous les bancs sont passés avec `--maxWorkers=1`, `TZ=Europe/Berlin` et `PGLITE_MODELL_ORT=/home/user/wt-app2/.pgmodell`.

| lot | commande | résultat |
|---|---|---|
| modules | `src/modules/tagesbericht src/modules/todo src/modules/dispoteam` + `src/lib/__tests__/c2-quellen.test.jsx`, `app2-c2-montage.test.jsx` + les 3 bancs généraux retouchés (`src/modules/c2` et `src/modules/entscheidungen` n'existent pas) | **232 fichiers, 3528 verts, 2 skipped, 0 rouge** |
| bancs généraux | les fichiers de `src/__tests__` qui citent `legacy/App.jsx`, les 80 `*-aus-*` de tout `src/` (dont `d-aus-empreintes`, `kompakt-aus-empreintes`, `design7-aus-teamziele`) et les 3 `src/lib/__tests__/*entscheid*` | **620 fichiers de test (619 verts, 1 skipped), 5702 tests verts, 8 skipped, 0 rouge** (la recherche a aussi trouvé 38 aides, qui ne sont pas des bancs) |

Au premier passage du lot « modules », `dispoteam/__tests__/hotfix-team-rubriken-1111-browser.test.js` a échoué une
fois sur un `locator.click` en timeout (navigateur). Il est passé vert au second passage, sans rien changer : c'est un
banc instable.

### Bancs adaptés à l'état posé

Ils épinglaient l'état d'avant. Seule l'épingle a changé, pas ce qu'ils prouvent.

- `tagesbericht/__tests__/_patchStand.js` : deux couches de plus, C2 (l.200, 4524, 4577) puis SIGNALE (l.6127,
  posée sur l'« après » de C).
  - Le doc SIGNALE donne deux extraits ```js et non la ligne entière. Le bloc est donc bâti en remplaçant l'extrait
    « avant » dans l'« après » de C. Si cet extrait n'apparaît pas une seule fois, le banc donne un `fehler`.
  - La base de la veille reconstruite garde son empreinte épinglée `fad5067e…`. Aucune ligne n'a changé hors des patchs.
- `app-kopplung.test.js` ①, `erfassungs-stand.test.jsx` ⑤, `wochen-vorrat.test.jsx` ⑤ et
  `todo/tb-ersatz-bericht-tag.test.jsx` ⑪ : « gesetzt » veut dire maintenant base + A10 + A12 + AERSATZ + C + C2 + SIGNALE.
- `lib/__tests__/c2-quellen.test.jsx` ③ : chaque « après » est la ligne vivante, au lieu d'« App.jsx non touché ».
- `aud-d15-003-qm-quellen.test.js` ④ et les deux `p076-f1-lage-radar-gemessen.test.js` : la fin de la liste de
  dépendances se lit maintenant `…qmMenue,minuteTick,c2Menue]);`.

### Bancs neufs, un par patch

- `src/lib/__tests__/app2-c2-montage.test.jsx` (7 tests). Il exécute le **texte vivant** de la ligne 4524, lu sur le
  disque, dans un vrai rendu React avec QueryClient.
  - ① La ligne est là : 200, 4524 et 4577 sont les « après » du doc. Le hook est appelé une seule fois, au niveau de
    `Dispo`, avant le `useMemo`. `c2Menue` ferme la liste des dépendances, et l'étalement est en tête du monde.
  - ② Clés AUS (sans carte, les six « aus », « true »/« AN », d'autres clés allumées), pour cinq profils : le monde
    est celui de la prod et `c2Menue` vaut `C2_LEER` aux deux rendus. Aucun fetch, le cache reste au repos.
  - ③ Clé AN (`rechnung_fehlt`, profil lnb) : `rechnungFehlt` entre dans le monde et la file montre la règle. Le
    compteur du menu ne change pas (zéro pastille).
- `src/modules/tagesbericht/__tests__/app2-signale-montage.test.jsx` (20 tests). Les props sont **lues sur la ligne
  vivante** 6127, puis résolues dans la portée de la coque (`menueWelt`, `drole`).
  - ① L'extrait « Après » est là une fois et l'« Avant » n'y est plus. Il n'y a qu'un seul `<TagesberichteTeam`, et
    ses props sont exactement `vorratWelt` et `drole`.
  - ② Clé AUS (les 14 cartes de `signale-ansicht` ① et les valeurs « aus »/« true »/« AN ») : Cockpit, Stamm et
    Vertretung rendent les **empreintes de la prod** (`fixtures/signale-aus-empreintes.json`). Le monde passé n'est
    jamais lu : on passe un Proxy qui jette une erreur à toute lecture, et il ne jette rien.
  - ③ Clé AN : la tuile « Wochenvorrat je Funktion » compte les faits du monde passé (= `faelleJeFunktion`). Sans les
    props, comme hier, elle affiche « nicht gemessen ».

### Mutants (posés un par un, banc relancé, fichier remis par `git checkout -- <fichier>`)

| mutant | banc | résultat |
|---|---|---|
| C2-M1 : l.4524 sans `...c2Menue,` (les sources n'entrent plus dans le monde) | app2-c2-montage | **tué** 3/7 (①, ③) |
| C2-M2 : l.4524 `...c2Menue,c2:c2Menue,` (clé AUS, le monde gagne une clé) | app2-c2-montage | **tué** 7/7 (② sur les 4 cartes) |
| C2-M3 : l.4577 sans `c2Menue` dans les dépendances | app2-c2-montage | **tué** 2/7 (①) |
| S-M1 : l.6127 remise à `<TagesberichteTeam/>` (la ligne d'hier) | app2-signale-montage | **tué** 3/20 (①, ③) |
| S-M2 : `TagesberichteTeam.jsx` affiche la tuile dès que `vorratWelt` est passé, même clé AUS (les deux portes 364 et 368) | app2-signale-montage | **tué** 17/20 (tout ②) |
| S-M3 : l.6127 props croisées `vorratWelt={drole} drole={menueWelt}` | app2-signale-montage | **tué** 3/20 (①, ③) |

Un premier S-M2, qui n'ouvrait que la porte de la l.368, a **survécu**. C'était un mutant équivalent : la porte
extérieure de la l.364 (`signaleAn() || ungedecktAn()`) cache déjà le fragment. Le mutant a été refait sur les deux
portes, et il est tué.

## 4. Vote PAIE (P2/P6) : **OUI, sans réserve paie**

- **Écritures :** aucune table ni fonction Lohn, Urlaub, Abwesenheit (RH), Zeitbefund ou Stundenzettel n'est lue ni
  écrite par ce lot. Il n'y a aucune écriture du tout : pas de base, pas de migration, pas de deploy.
- **Requêtes que les clés peuvent allumer :**
  - `team_anforderungen_lesen` (RPC Anforderungen) ;
  - `state:sonstige_antraege` (le magasin des Anträge, dont seules les lignes `typ: "tausch"` sont gardées) ;
  - le LV-Cockpit (`projekte`) ;
  - le Material (`inventar`) ;
  - le Fuhrpark (`uebersicht`) ;
  - la semaine ouverte, sans requête.

  Aucune n'est une table de paie. Le magasin des Anträge, qui contient aussi les Vorschuss, n'est lu que par qui décide
  un Tausch (`kannBearbeiten(drole,"tausch")`, k97p R4, banc `c2-quellen` ④).
- **Imports au chargement.** Le k97p notait que, via `useC2Quellen`, des imports transitifs mènent à `antraege` →
  `lohn`/`rechte` et à `abwesenheit`, et que le hook n'était alors monté nulle part. Le montage les fait entrer dans le
  graphe d'App.jsx. Un `import` statique se charge quelles que soient les clés : AUS ne l'empêche pas, et ce sont les
  requêtes que les clés gardent. Mesure sur le graphe statique d'App.jsx, sans les `import()` dynamiques, parsé avec
  @babel/parser :
  - Avant le montage, la prod charge déjà **1526** modules, dont **159** de paie (`lohn`, `abwesenheit`, `urlaub`,
    `zeitbefund`).
  - Après le montage, elle en charge **1529**. Les **3 modules nouveaux** sont `hooks/useC2Quellen.js`,
    `lib/c2Quellen.js` et `modules/anforderungen/dispoAnsicht.js`. **Aucun n'est un module de paie**, et aucun n'a
    d'effet de bord au chargement.
  - Les **49** modules de paie que l'on atteint par `useC2Quellen` sont **tous déjà** dans le graphe de la prod. Par
    exemple :
    - `antraege/logic.js` → `lib/lohn.js`, `abwesenheit/logic.js` → `lohn/nachweis.js` → `zeitbefund/*` ;
    - `antraege/repository.js` → `lohn/rechte.js`, `abwesenheit/deckung.js` ;
    - `lib/roles.js` → `lib/lohnKontoProfile.js`.

  Le montage **ne charge donc aucun module de paie de plus**.
- **Exécution, clés AUS :** le hook n'appelle que `readFromKarte` (la carte des clés) et `istProfil`.
  `kannBearbeiten` et `rechteDienst.darf` sont derrière `an.tausch_offen` / `an.lv_alarm` (`&&` court-circuité), et
  aucune fonction des modules `antraege`, `lohn`, `abwesenheit` ou `zeitbefund` ne s'exécute.
- **SIGNALE :** aucun import neuf. `TagesberichteTeam` reste chargé à la demande (`faul(()=>import(...))`, l.717), et
  ses deux props ne passent que la file de la GF, déjà bâtie.

## 5. Ce que chaque clé allumera ensuite

Toutes les règles C2 sont `nurWennGefragt` et `pastille: false`. Elles vont dans la file (Entscheidungsfeld, Kompass,
Wochenvorrat), **jamais dans une pastille de menu**. Chaque lecture n'est activée que sous **sa** clé **et** pour un profil.

| clé | lecture allumée | règle(s) dans la file | propriétaire |
|---|---|---|---|
| `entscheidungen:anforderung_ueberfaellig` | RPC `team_anforderungen_lesen` (cache `["c2","anforderungen"]`, retry: false, 60 s) | `anforderung_ueberfaellig_{bestaetigung, ln, kraftstoff, verfuegbarkeit, anschlaege, checkliste}`, « Anforderung überfällig » | einsatzleiter, lnb, kraftstoff, teamleiter (×3) selon le flux |
| `entscheidungen:tausch_offen` | `state:sonstige_antraege` (cache partagé avec le module Anträge), **seulement si** `kannBearbeiten(drole,"tausch")` | `tausch_offen`, « Schichttausch wartet auf Entscheidung » | einsatzleiter |
| `entscheidungen:lv_alarm` | LV-Cockpit `["projekte","lv-cockpit"]`, **seulement avec** le droit `projekte` ; Tracker ou LvAlarme selon `trackerAn()` | `lv_alarm`, « LV-Budget fast ausgeschöpft — Nachtrag prüfen » | projektmanager |
| `entscheidungen:bestand_niedrig` | Material `["material","inventar"]` (cache partagé) | `bestand_niedrig`, « Bestand unter Mindestmenge » | material |
| `entscheidungen:fahrzeug_bedarf` | Fuhrpark `["fuhrpark","uebersicht"]` (cache partagé) + le plan (`data`) | `fahrzeug_bedarf`, « Fahrzeug benötigt » | fuhrpark |
| `entscheidungen:rechnung_fehlt` | aucune requête : la semaine ouverte (`week`) | `rechnung_fehlt`, « Rechnung fehlt » | lnb |
| `tagesbericht:signale` (avec `tagesbericht:modul`) | aucune requête : la file que la coque bâtit déjà (`menueWelt`) | Cockpit › tuile « Wochenvorrat je Funktion » : les faits ouverts de la file de la GF, par fonction. Stamm › « Signale » est pré-rempli | GF (Tagesberichte · Team) |

Une valeur autre que `"an"` vaut AUS. Une lecture encore en cours se tait (la clé est absente du monde). Une lecture
refusée donne `null` : « nicht gemessen », jamais un zéro.

## 6. Ce qui reste

- La réserve du §2 sur le cache (mémoire et premier rendu au retour après plus de 5 min ; réseau identique). C'est un
  correctif possible dans `useC2Quellen.js`, à décider. Il est hors du jeton App.jsx.
- La worktree `/home/user/wt-app2` est gardée et `.pgmodell` est retiré.
