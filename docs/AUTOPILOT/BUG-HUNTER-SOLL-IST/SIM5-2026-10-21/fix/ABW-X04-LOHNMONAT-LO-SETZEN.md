# ABW-X04-LOHNMONAT-LO-SETZEN — un mois clos n'accepte plus une libération de paie

Ligne **O1** (la coque, Opus 5, CLOUD) · branche `sim5/korrektur-o1` · 22.10.2026

## L'écart, tel que l'écran l'a montré

S1-bureau, 22.10.2026 à 08 h 29 (`ist/x04-mois-clos-ecran.json`, build servi
`index-DDW1eYaE.js`, compte `p-rolle-chefin`), et la coordination l'a tranché à
10 h 40 (`COORDINATION.md`) :

L'écran Lohn-Monat (`/lohnmonat`) s'ouvre par défaut sur « Oktober 2026 » — le
mois réel de la machine, et un mois que le staging porte **clos**. Il offre 134
boutons « LO setzen ✓ » dont les cinq premiers sont `disabled=false` avec
`title=""` : **aucune marque, aucun motif**. Un clic réel sur le premier a
**écrit** : `POST /rest/v1/rpc/plan_woche_schreiben` 200, puis des
`PATCH /rest/v1/app_state` 200, et `[data-testid="toast"]` est resté **vide**.
Pendant ce temps, le Wochenplan **refuse** le même mois, avec son motif.

La lecture du mois reste possible — c'est ce que le Soll demande. C'est
l'écriture qui ne devait pas passer.

## La cause, fichier:ligne

**`src/legacy/App.jsx:16891`** (dans `LohnMonatView`, section
`LOHN-FREIGABE (LO)`), avant le geste :

```jsx
<button className="linkbtn" disabled={!!(lohnAb[mk]||{}).zu}
  title={(lohnAb[mk]||{}).zu?tt("Monat abgeschlossen — keine Änderung möglich"):""}
  onClick={()=>{if((lohnAb[mk]||{}).zu)return;
    updateWeek(r.wi,w=>{w.blocks[r.b.block].days[r.b.tag].lo="X";});}}>
```

Ce bouton ne consultait que **le verrou de la PAIE** — `lohnAb[mk].zu`, une
clôture Lohn locale portée par une prop de haut niveau — et **jamais la clôture
CENTRALE du mois**, `abschlussRepository.istGeschlossen`
(`src/modules/abschluss/repository.js:395`), celle que le Wochenplan consulte
par `monatSperrt` (`App.jsx:7632`, fondé sur l'état `monatZu`, l.7614-7627) et
que treize autres portes de la maison posent (`antraege`, `fahrgemeinschaft`,
`fuhrpark`, `kraftstoff`, `durchfuehrung`…).

Les deux partagent le mot « mois clos » **sans être la même donnée**. Puis le
bouton écrit par `updateWeek` (l.2421), **qui ne garde rien lui-même** : ni le
mois, ni le droit, ni la lecture seule.

C'est la famille **« une garde qui surveille un nom se contourne »** : la porte
en lit un et passe à côté de l'autre.

## Le correctif — à la cause, et une seule garde

**On AJOUTE la clôture centrale, on ne remplace pas le verrou de la paie.** La
Lohnbuchhaltung qui libère la paie d'un mois **ouvert** doit continuer à
pouvoir : c'est la « Kernaufgabe der Lohnbuchhaltung » que la section nomme
elle-même, et le témoin ⑥ du banc la garde.

**Jamais une seconde liste.** L'autorité du mois clos vit déjà dans
`src/lib/bugs947/monatsgarde.js` (`ersterGesperrterMonat`), lue par le
Wochenplan et par `WhatsAppExport` (`App.jsx:12836`). La coque s'y **branche** ;
elle n'écrit aucune seconde lecture du mois clos, et **aucune seconde copie de
la phrase du refus** : le mot vient de `zentralesMonatsUrteil`, qui le compose
au mot exact de `monatSperrt`.

**Aucun routage vers O2 n'a été nécessaire** : `monatsgarde.js` portait déjà la
fonction qu'il fallait (`ersterGesperrterMonat`), et `src/lib` n'est pas touché.

### Les trois retouches, et la loi du LAUF 4

`REMPLACER JAMAIS INSÉRER` tenue, vérifiée à `git diff -U0` :

| @@ | ligne | ce qui change |
|---|---|---|
| `-71 +71` | `App.jsx:71` | l'import de `monatsgarde.js` prend aussi `ersterGesperrterMonat` |
| `-16326 +16326` | `App.jsx:16326` | la lecture de la clôture centrale du mois affiché et son motif |
| `-16891 +16891` | `App.jsx:16891` | le bouton : `disabled`, `title`, et le refus avant l'écriture |

**Trois remplacements 1:1, zéro insertion dans le corps.** Les 66 lignes
ajoutées (le hook `useZentraleMonatssperre` et `zentralesMonatsUrteil`, avec
leur commentaire) sont **toutes après l'ancienne dernière ligne** :
22 161 → 22 227. Aucune citation `App.jsx:<n>` ne glisse — les registres
d'ancres du LAUF 4 le confirment (111 verts, voir ci-dessous).

### Ce que le bouton fait maintenant

- **Il le dit avant le clic** : `disabled` porte la clôture centrale en plus du
  verrou de la paie, et le `title` porte **le motif** quand le mois est clos —
  exactement comme il le faisait déjà pour la paie.
- **Il refuse avec son motif** : un clic sur un jour d'un mois clos toaste
  `« Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich. »` en
  **erreur**, et rend **avant** `updateWeek`.
- **Il ne refuse jamais sur une ignorance** : tant que la lecture n'est pas
  revenue, la carte est vide et rien n'est bloqué ; `ersterGesperrterMonat`
  avale déjà la lecture qui jette. Le verrou de la paie reste derrière.

## Le banc, rouge d'abord

`src/__tests__/sim5-x04-ein-abgeschlossener-monat-nimmt-keine-lohnfreigabe.test.js`
— 17 clauses, six blocs.

| | bloc | ce qu'il tient |
|---|---|---|
| ① | l'autorité unique, **jouée pour de vrai** | `ersterGesperrterMonat` rend la clé d'un mois clos, `""` pour le **témoin** d'un mois ouvert, `""` quand la lecture jette ; le motif nomme le mois |
| ② | une seule autorité de mot | le mot de `monatSperrt` extrait de la source ; Lohn-Monat le **demande** au lieu de le recopier |
| ③ | le branchement | Lohn-Monat lit la clôture centrale, et par `monatsgarde` + `abschlussRepository` |
| ④ | le bouton le dit **avant** le clic | `disabled` et `title` portent la clôture centrale |
| ⑤ | le refus parle | toast `"err"` du motif, et le refus rend **avant** `updateWeek` |
| ⑥ | on ajoute, on ne remplace pas | le verrou `lohnAb` toujours lu ; **témoin** : l'écriture d'un mois ouvert est toujours là |

**Rouge, banc FINAL joué contre le code d'AVANT** (`App.jsx` remis par
`git stash`, puis rendu identique — vérifié) : `evidence/.../fix/rouge.txt`,
**8 rouges / 9 verts**. Les huit rouges sont exactement les clauses du
branchement (②, ③, ④, ⑤) ; les neuf verts sont l'autorité et les témoins, qui
ne devaient pas bouger.

**Vert** : `evidence/.../fix/vert.txt`, **17/17**.

> **Ce que ce banc ne prouve pas, et qui ne lui appartient pas.**
> `LohnMonatView` n'est pas exportée : elle vit au milieu d'un fichier de
> 22 000 lignes qui monte tout le contexte de l'application. La maison a déjà
> tranché comment on la juge (`agenten-responsive-legacy-dispo.test.jsx` : « on
> lit sa source, commentaires ÔTÉS — jamais un commentaire ne doit pouvoir
> faire passer ce banc »), et le banc suit cette règle : il **joue** l'autorité
> et **tient** le branchement, les deux lectures du refus côte à côte pour
> qu'elles ne puissent pas divergir. **La preuve du refus À L'ÉCRAN appartient
> à S1-bureau** : aucun correcteur de cette campagne n'a de compte staging ni
> de navigateur.

## Voisins, registres et Gate Sweep — aucun ancien vert perdu

- **Voisins du domaine** (`evidence/.../fix/voisins.txt`) : **56 fichiers,
  525 verts, 0 rouge** — S20 Monatsgrenze, le verrou de mois du Material, les
  trois mois sans accès (n°188), la monatsleiste de KONF2, n°195, le couloir
  responsive du legacy, et **tout** `bugs947/l01` + `bugs947/l16` (dont
  `monatsgarde.test.js`, `JOSAN-V2-F01` et `l16-routes-3-30-34-x18`, qui citent
  des lignes d'App.jsx).
- **Registres d'ancres du LAUF 4 + bancs du Gate Sweep**
  (`evidence/.../fix/gardes-apres.txt`) : **6 fichiers, 111 verts, 0 rouge** —
  `code-anker-register`, `leser-anker`, `invarianten-register`,
  `src/__tests__/gate-sweep*`.
- **Gate Sweep, le moteur** (`evidence/.../fix/gate-sweep-apres.txt`) :
  **4206 verts · rot: 0 · ohne: 3197 · ohneTor: 68** — chiffre pour chiffre
  celui d'avant ce geste. C'est attendu : le Gate Sweep mesure les **portes de
  repository**, et ce correctif n'en modifie aucune — il en fait **lire** une
  de plus (`abschlussRepository.istGeschlossen`, `nur Lesen`, onze contrôles
  `ohne` : `evidence/.../fix/gate-sweep-tor-abschluss.txt`).
- `docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl` **relu avant le rouge** :
  trois constats y sont tenus ouverts exprès sur le mois clos (n°1
  `unterkunftRepository.freigeben`, n°466 `rechnungRepository` qui ne juge que
  le début d'une période, n°467 le chemin des tables sans verrou). **Aucun ne
  porte sur `App.jsx` ni sur `LohnMonatView`** : ce correctif n'en masque
  aucun, et aucun ne le contredit.

## Le recensement demandé — tous les chemins d'App.jsx qui écrivent un jour

La consigne de 10 h 40 demandait « pas ce seul bouton » : chercher **tous** les
chemins qui appellent `updateWeek` pour un jour d'un mois clos sans consulter la
clôture centrale. Fait, un par un, sur les 22 227 lignes.

### Déjà gardés, rien à faire

| ligne | geste | garde |
|---|---|---|
| `8074` `mut`, `8075` `mutAuto` | les gestes du Wochenplan | ~25 appels `monatSperrt(d)` chez leurs appelants (7998, 8042, 8369, 8372, 8404, 8451, 9174, 9202, 9263, 9291, 9312, 9327, 9691, 9847, 10919…) |
| `8133` `mutMat` | matériel du Kasten | `matSperrt(tagWert)` l.8121, fondé sur le même `monatZu` |

### Verrou différent, et légitime — on n'y touche pas

| ligne | geste | verrou |
|---|---|---|
| `16891` | « LO setzen ✓ » | `lohnAb[mk].zu`, le verrou de la **paie** — il **reste**, la clôture centrale s'**ajoute** |
| `17180→17182` | `propagateNr` | `abschluss[w0.tag]`, la clôture de la **semaine** |
| `3062` | `mitarbeiterUmbenennen` | un renommage ne change aucun **fait daté** |

### `updateWeek` lui-même (l.2421) — et pourquoi la garde n'y va PAS

`updateWeek` ne garde rien : ni mois, ni droit, ni lecture seule. Y poser le
refus serait tentant — un seul point de passage. **On ne l'a pas fait**, et
c'est une décision, pas un oubli : `updateWeek` est **synchrone** et appelé
depuis une centaine d'endroits (onChange, onBlur, drag). Un refus posé là ne
pourrait que **laisser tomber l'écriture en silence** — exactement la doctrine B
que cette campagne poursuit, et exactement l'écart qu'on corrige ici. **Un refus
dit son motif** : il appartient donc au geste, qui sait nommer le mois et
désactiver son bouton avant le clic.

### Les trous RÉELS de la même famille, restant après ce geste

Même acte que X04 — écrire ou supprimer un jour d'un mois **centralement clos**,
sans refus ni motif. Tous dans le périmètre d'O1 (`App.jsx`), aucun prouvé à
l'écran à ce jour :

| ligne | geste | ce qu'il écrit |
|---|---|---|
| ~~`14426, 14569, 14575, 14583, 14611, 14662`~~ | ~~`LNView`~~ | **FERMÉ, geste B ci-dessous** |
| ~~`8650→8723`~~ | ~~`delB`~~ | **FERMÉ, geste C ci-dessous** |
| ~~`8261→8309`~~ | ~~`dupAusfuehren`, volet « semaine SUIVANTE »~~ | **FERMÉ, geste H ci-dessous** |
| `12201` | `PlanKonflikte.onWahl` | `Object.assign(w, r.woche)` |
| `12254` | `ErsatzKette.onWoche` | remplace **tous** les blocs de la semaine |
| `5233` | `Dispo` → `tauschImPlan` | une personne sur une Schicht — zéro `istGeschlossen` dans 4004-6244 |
| ~~`15622` (+ ses six appelants)~~ | ~~`MaterialView`, la semaine affichée~~ | **FERMÉ, geste D ci-dessous** |
| ~~`15796, 15980, 15444`~~ | ~~`MaterialView`, `MatVerfolgungStandalone` — les écritures visant une **autre** semaine~~ | **FERMÉ, geste E ci-dessous** |
| `17361` | `reSync` | `days[d].re` sur sept jours |
| ~~`18642, 18694→18701`~~ | ~~`austrittSchichten` / `austrittZelleLeeren` — le vidage des cellules d'un sortant~~ | **FERMÉ, geste G ci-dessous** |

**Hors périmètre d'O1**, routé : `6012`/`6016`/`6196`/`6197` — les portes
`planSchreibenTuer` et `planZuruecknehmenTuer` sont **montées** dans `App.jsx`
mais **vivent** dans `src/lib/assistent/planSchreiben*.js` et
`planZurueck.js` (O2), où ni `monat` ni `abschluss` n'apparaissent. Voir
`ROUTAGE.jsonl`.

Ces trous reçoivent la **même** garde (`useZentraleMonatssperre` +
`zentralesMonatsUrteil`, l'autorité unique de `monatsgarde.js`), par gestes
séparés et chacun avec son rouge : un seul geste de quinze chemins sur six
écrans serait précisément le correctif qui apporte une erreur. L'état d'O1
(`etat/O1.json`) porte la liste et la prochaine action exacte.

## Geste B — `LNView` : un Nachweis d'un mois clos ne bouge plus

Le plus large des neuf chemins, fermé par la **même** garde, avec son propre
rouge. Banc :
`src/__tests__/sim5-x04-ein-nachweis-eines-abgeschlossenen-monats-bleibt-stehen.test.js`,
13 clauses, preuves dans `evidence/.../fix-lnview/`.

**Ce qui était faux.** `LNView` (`App.jsx:14339`) porte sept écritures qui posent
ou retirent le haken du Leistungsnachweis d'un jour — `days[d].ln` : « per
WhatsApp erhalten », geprüft, abgelehnt, « fehlt », le retour en arrière, le
basculement de drapeau, et l'écriture basse `setRec`. Elles ne demandaient que
la lecture seule. **L'écran n'avait aucune lecture de la clôture du mois** :
zéro `istGeschlossen`, zéro `monatSperrt` dans ses 477 lignes. Un Nachweis d'un
mois dont la paie est partie pouvait être retourné, rejeté ou effacé — en
silence.

**Et une des sept était déjà gardée, ailleurs qu'à l'écran** — le banc l'a
trouvé en rougissant sur elle, et c'est le banc qui avait raison : la reprise
d'acceptation (`akzeptanzZurueck`, l.14510) écrit par sa **porte**, et cette
porte lit `lnMonatVerriegelt` (`src/modules/ln/managementRepository.js:202`),
qui interroge la **même** autorité centrale ; son `updateWeek` n'arrive
qu'après le oui de la porte. Elle n'est donc **pas** un trou : le banc la tient
comme **témoin**, pour qu'on ne lui empile pas une seconde garde par-dessus la
sienne. Le recensement de départ la comptait à tort parmi les sept.

**Où la garde est posée, et pourquoi là.** Dans `nurLesenStop` (l.14347), le
refus que les gestes portent déjà en tête — pas dans les sept gestes. Le
fichier dit lui-même la raison, à propos de son écriture basse : « Elle porte
la garde elle-même, et pas seulement ses appelants : une septième porte ajoutée
demain passerait par ici sans y penser. » Une garde posée sept fois est sept
occasions de l'oublier une huitième.

**La semaine à cheval est jugée JOUR PAR JOUR.** Une semaine du LN peut porter
deux mois (KW 40 porte septembre **et** octobre) : la garde demande les deux
(`wochenMonate`) et juge **chaque jour par le sien**
(`zentralesMonatsUrteil(lnMonatVonTag(r.d), lnMonatZu)`) — sinon un jour
d'octobre ouvert serait refusé parce que son lundi tombe en septembre clos. Le
bloc ① du banc le joue pour de vrai, dans les deux sens, avec son témoin.

**On ajoute, on ne remplace pas** : la lecture seule garde son propre motif et
son **avertissement** ; le mois clos, lui, parle en **erreur**.

| @@ | ligne | ce qui change |
|---|---|---|
| `-14341 +14341` | `App.jsx:14341` | la garde des mois de la semaine, et le mois d'un jour |
| `-14347 +14347` | `App.jsx:14347` | le refus de l'écran juge aussi le mois clos, et le dit |

**Deux remplacements 1:1, zéro ligne ajoutée** : 22 227 lignes avant comme
après. Aucune citation ne glisse.

- **Rouge** (`evidence/.../fix-lnview/rouge.txt`) : **4 rouges / 9 verts** —
  les quatre sur le branchement, les neuf sur l'autorité, les témoins et la
  porte de la reprise.
- **Vert** (`evidence/.../fix-lnview/vert.txt`) : **30/30**, les deux bancs X04
  ensemble.
- **Voisins du domaine LN** (`evidence/.../fix-lnview/voisins.txt`) : **71
  fichiers, 1233 verts, 0 rouge** — tout `src/modules/ln`, les trois audits LN,
  les deux scénarios LN-Management, le modèle et l'écran du Nachweis, le zusatz,
  la colonne LN du plan.
- **Registres d'ancres, bancs du Gate Sweep, `bugs947/l01` + `l16`, couloir
  responsive, S20 Monatsgrenze** (`evidence/.../fix-lnview/gardes-apres.txt`) :
  **58 fichiers, 570 verts, 0 rouge**.
- **Gate Sweep, le moteur** : **4206 verts · rot: 0 · ohne: 3197 · ohneTor:
  68** — inchangé chiffre pour chiffre.

**Un constat annexe, routé et non tranché ici** (`ROUTAGE.jsonl` → **O5**) : la
porte LN refuse le mois clos par « Der Monat **2026-10** ist geschlossen. »
quand le Wochenplan refuse le même fait par « **Oktober 2026** — Monat
abgeschlossen: keine Änderung mehr möglich. » Les deux lisent la même autorité
de **donnée** ; c'est le **mot** qui diverge, et l'une montre la clé du mois au
lieu de son nom. Antérieur à SIM5, non bloquant, et une question de mot
n'appartient pas à la coque.

## Geste C — `delB` : une Baustelle supprimée n'emporte pas un mois clos

Le plus **grave** des restants — le seul qui détruit. Banc :
`src/__tests__/sim5-x04-eine-baustelle-nimmt-einen-abgeschlossenen-monat-nicht-mit.test.js`,
14 clauses, preuves dans `evidence/.../fix-delb/`.

**Le motif ⑫ de la maison, ici à l'envers.** `delSchicht` (`App.jsx:8457`), qui
retire **une** Schicht d'**un** jour, demande le mois clos (l.8451,
`monatSperrt(d)`) et refuse en le nommant. `delB` (l.8650), qui supprime une
Baustelle **entière** — « Cascade sur toute l'application, réparable seulement
par un backup », dit son propre commentaire — ne le demandait **jamais**. Le
petit geste était gardé, le grand ne l'était pas.

**Et il ne touche pas que la semaine affichée.** `baustellenLoeschplan` parcourt
`data.weeks` et rend des `refs` dans **toutes** les semaines ; la l.8723 boucle
dessus et filtre les blocs de chacune. Une Baustelle qui court sur octobre clos
et novembre ouvert perdait donc **aussi** ses jours d'octobre — des jours dont
la paie est partie, effacés sans un mot. C'est aussi pourquoi le `monatZu` du
Wochenplan ne pouvait pas servir ici : **il ne connaît que les mois de la
semaine affichée.** La garde demande donc les mois de **chaque semaine que le
plan nomme**, par l'autorité unique — et `delB` est déjà `async`, donc elle se
lit par un `await` franc, sans état React.

**Le mur se dit avant qu'on tape « LÖSCHEN ».** `delB` fait taper le mot avant
d'agir ; refuser après l'aurait fait découvrir trop tard. La maison a déjà
tranché l'inverse (§0 bis, 22.10 07 h : « une porte qu'on ne peut pas
satisfaire est un mur : l'écran doit le dire **avant** le clic, pas après »). Le
refus se pose donc **après le plan** — il faut savoir quelles semaines sont
touchées — et **avant la question**, donc avant `baustelleSidecarsLoeschen` et
avant tout `updateWeek`. Le bloc ④ du banc épingle cet ordre.

**Ce qu'on ne fait PAS, et c'est une décision.** On ne supprime pas « la part
ouverte » en laissant la part close : découper une cascade que personne n'a
demandé de découper serait un comportement **neuf**, et un demi-effacement
silencieux. La cascade est refusée **entière**, avec le nom du mois qui
l'arrête ; le mois rouvert, le geste repasse. **Témoin** (bloc ⑤) : une
Baustelle dont toutes les semaines tombent dans des mois **ouverts** se
supprime exactement comme avant — la lecture seule, le mot tapé et le verrou de
cascade restent tous les trois en place.

### Et le MOT a désormais une seule maison

Ce geste a fait apparaître le besoin : `delB` connaît déjà la clé du mois clos
(l'autorité la lui rend), il n'a pas de carte à consulter. Plutôt que de
recopier la phrase une troisième fois, elle a été sortie dans
**`monatsSperrSatz(mk)`** (fin de fichier), et `zentralesMonatsUrteil` la lui
**demande** : le jugement juge, il ne parle pas. Tout geste de la coque qui
refuse un mois clos passe par là — c'est la règle que la maison écrit
elle-même à côté de `monatSperrt` (« une seule autorité de mot pour un seul
fait », n°326). Les bancs des gestes A et B ont été recalés sur cette maison
dans le **même** geste : ils exigent maintenant que `zentralesMonatsUrteil`
**délègue** et que `monatsSperrSatz` porte la phrase. Aucune assertion n'a été
retirée ni affaiblie — elles suivent le mot là où il vit.

| @@ | ligne | ce qui change |
|---|---|---|
| `-8665 +8665` | `App.jsx:8665` | la garde des mois de toutes les semaines du plan, et son refus |
| `-22222,3 +22222,11` | fin de fichier | `monatsSperrSatz`, la maison unique du mot |
| `-22226 +22234` | fin de fichier | `zentralesMonatsUrteil` lui demande la phrase |

**Un seul remplacement 1:1 dans le corps (l.8665)** ; tout le reste est dans le
bloc de fin de fichier, après l'ancienne dernière ligne : 22 227 → 22 235.
Aucune citation ne glisse.

- **Rouge** (`evidence/.../fix-delb/rouge.txt`), banc final joué contre le code
  d'avant (`App.jsx` remis par `git stash`, puis rendu identique — vérifié) :
  **4 rouges / 10 verts**, les quatre sur le branchement et l'ordre du refus.
- **Vert** (`evidence/.../fix-delb/vert.txt`) : **44/44**, les **trois** bancs
  X04 ensemble.
- **Voisins du Wochenplan et des cascades**
  (`evidence/.../fix-delb/voisins.txt`) : **12 fichiers, 96 verts, 0 rouge** —
  S77 la cascade qui travaillait encore, la cascade du storno, S58, S01 le
  Kasten du dimanche soir, S53, S63, le jumeau du Wochenplan, le refus de la
  Rechnungs-Nr, R13, X18 la Schicht et son jour, S20 Monatsgrenze, le verrou de
  mois du Material.
- **Registres d'ancres, bancs du Gate Sweep, `bugs947/l01` + `l16`, couloir
  responsive** (`evidence/.../fix-delb/gardes-apres.txt`) : **57 fichiers,
  561 verts, 0 rouge**.
- **Gate Sweep, le moteur** : **4206 verts · rot: 0 · ohne: 3197 · ohneTor:
  68** — inchangé chiffre pour chiffre, pour la troisième fois.

## Geste D — `MaterialView` : le matériel d'un mois clos ne change plus, et il ne déménage pas

Le mieux **justifié** des restants, parce que la maison avait déjà tranché son
intention ailleurs. Banc :
`src/__tests__/sim5-x04-das-material-eines-abgeschlossenen-monats-zieht-nicht-um.test.js`,
17 clauses, preuves dans `evidence/.../fix-material/`.

**L'asymétrie, et c'est elle qui prouve l'intention.** Les `mat[]` d'un Kasten
s'éditent sur **deux** écrans, et le fichier le dit lui-même (clause 220,
l.15625 : « **LA MÊME PORTE QUE LE WOCHENPLAN** »). Côté Wochenplan, `mutMat`
(l.8131) demande le mois clos par `matSperrt` (l.8121, fondé sur `monatZu`,
donc sur `abschlussRepository.istGeschlossen`) et refuse en nommant le mois.
Côté écran Material, `mut` (l.15622) était `(fn)=>updateWeek(wi,fn)` — **rien**.
Deux écrans, le même acte, une seule garde, et elle n'était pas dans celui-là.
La maison n'avait donc pas à décider si le matériel d'un mois clos est protégé :
**elle l'avait décidé**, et un seul des deux écrans le savait.

**Le piège que les trois autres gestes n'avaient pas : l.15694 ne modifie pas
une ligne, il la DÉPLACE.** `mat[mi].tag=+e.target.value` fait passer une
position d'un jour à l'autre. Un seul jugement aurait laissé le trou **à
moitié** :

- juger le seul jour d'**arrivée** laisse **sortir** du matériel d'un mois clos ;
- juger le seul jour de **départ** laisse **entrer** du matériel dans un mois clos.

Les **deux** mois doivent être ouverts. Le bloc ① du banc joue les deux sens
pour de vrai, sur la semaine du lundi **28.09.2026** — lundi-mercredi en
septembre, jeudi-dimanche en octobre — avec son témoin (les deux ouverts : le
déménagement passe) et sa lecture qui jette (rien n'est refusé).

**Et les trois poussées neuves ont un jour, qui n'est pas « aucun ».**
« + Material » (l.15733), « alle übernehmen » (l.15749) et « + übernehmen »
(l.15760) écrivent `{tag:0,…}` — le **lundi** de la semaine affichée. C'est ce
lundi-là qui est jugé, jamais la semaine en bloc : dans une semaine à cheval,
son lundi peut être clos quand son vendredi est ouvert, et l'inverse.

**La maille est celle de la maison, et sa réserve aussi.** `mut` reçoit
désormais son ou ses jours — `mut(fn, ...tage)` — exactement comme `mutMat`
reçoit son `tagWert`, et il refuse **avant** `updateWeek`, en erreur, au mot du
Wochenplan. Un appel qui ne passerait aucun jour ne serait pas gardé : c'est la
réserve que `mutMat` porte déjà (`tagWert!==undefined`), et je ne prétends pas
l'avoir dépassée. Ce que je fais à la place, c'est la **tenir** : les **six**
appels de `mut` de cet écran — il n'y en a pas un septième, vérifié — sont
épinglés **nommément** par le bloc ④, par leur acte, dont celui qui en passe
deux.

| @@ | ligne | ce qui change |
|---|---|---|
| `-15622 +15622` | `App.jsx:15622` | la garde des mois de la semaine, le jour d'une ligne, le jugement par jour, et `mut` qui refuse avant d'écrire |
| `-15636 +15636` | `App.jsx:15636` | la retouche d'une ligne passe le jour de **cette** ligne |
| `-15694 +15694` | `App.jsx:15694` | le déplacement passe le jour de **départ ET** d'arrivée |
| `-15730 +15730` | `App.jsx:15730` | la suppression d'une position passe son jour |
| `-15733 +15733` | `App.jsx:15733` | « + Material » passe le lundi qu'il écrit |
| `-15750 +15750` | `App.jsx:15750` | « alle übernehmen » passe le lundi qu'il écrit |
| `-15762 +15762` | `App.jsx:15762` | « + übernehmen » passe le lundi qu'il écrit |

**Sept remplacements 1:1, ZÉRO ligne ajoutée** : 22 235 avant comme après. La
garde n'a pas été réécrite — `useZentraleMonatssperre`, `zentralesMonatsUrteil`
et `monatsSperrSatz` étaient déjà là depuis les gestes A à C. Aucune citation ne
glisse.

- **Rouge** (`evidence/.../fix-material/rouge.txt`), banc final joué contre le
  code d'avant (`App.jsx` remis par `git stash`, puis rendu identique —
  vérifié) : **8 rouges / 9 verts**. Les huit sur le branchement et les six
  appels ; les neuf verts sont l'autorité jouée dans les deux sens,
  l'asymétrie et les témoins — ils ne devaient pas bouger.
- **Vert** (`evidence/.../fix-material/vert.txt`) : **61/61**, les **quatre**
  bancs X04 ensemble.
- **Voisins du domaine matériel** (`evidence/.../fix-material/voisins.txt`) :
  **86 fichiers, 1152 verts, 0 rouge** — tout `src/modules/material`, le verrou
  de mois du Material côté App, la pastille lettre par lettre.
- **Registres d'ancres, bancs du Gate Sweep, `bugs947/l01` + `l16`, couloir
  responsive, S20 Monatsgrenze**
  (`evidence/.../fix-material/gardes-apres.txt`) : **58 fichiers, 570 verts,
  0 rouge**.
- **Gate Sweep, le moteur** : **4206 verts · rot: 0 · ohne: 3197 · ohneTor:
  68** — inchangé chiffre pour chiffre, pour la **quatrième** fois.

## Geste E — une autre semaine est aussi un mois

Le geste D avait fermé l'écran Material **pour la semaine affichée** et le fix
le disait : `matMonatUrteil` dérive le jour de `week.monday`, il ne connaît que
la semaine qu'on regarde. Trois écritures du même domaine visent `v.wi` —
**n'importe quelle semaine**. Banc :
`src/__tests__/sim5-x04-eine-andere-woche-ist-auch-ein-monat.test.js`,
17 clauses, preuves dans `evidence/.../fix-andere-woche/`.

| ligne | geste | ce qu'il écrit |
|---|---|---|
| `15979→15980` | « Position entfernen » (bande des stornos) | **supprime** une position de plan |
| `15796` | `onPlanMengeAendern` (onglet Verfolgung) | la **quantité** de plan |
| `15444` | `onPlanMengeAendern` (`MatVerfolgungStandalone`, l'écran monté seul) | la même |

**Le geste D est la preuve par contraste.** Le **même** acte, sur le **même**
`mat[]`, était gardé dès qu'on passait par la table de la semaine et pas gardé
dès qu'on passait par la Verfolgung. Une garde qui dépend de l'écran par lequel
on arrive n'est pas une garde.

### Le mois se lit dans LE PLAN, pas dans l'objet transmis

C'est le choix qui porte ce geste, et il mérite son paragraphe. L'objet `v`
arrive de **deux** sources (`MaterialVerfolgung.jsx:1661` :
`vorschlagAktion ? {...vorschlagAktion.aktion,…} : geplanteAusgabe(…)`), et
seule la seconde porte à coup sûr un `dateIso`. **Se fier à un champ qui peut
manquer, c'est se fier à une garde qui s'évapore** — et elle s'évaporerait
exactement sur le chemin le moins prévisible, celui d'une action proposée.

`matMonatVonRef(weeks,wi,bi,mi)` part donc du **plan** : la semaine
`weeks[wi]`, puis le `tag` de la position elle-même. Même raisonnement que
`matTagVon` au geste D, et c'est aussi plus **juste** : la position a pu bouger
entre l'affichage et le clic, ce que ces portes vérifient déjà par le nom
(« Der Plan hat sich geändert »). Une référence illisible rend `""` — on ne
refuse jamais un geste ordinaire sur une ignorance. Le bloc ② du banc interdit
explicitement `dateIso` dans cette lecture.

**Pourquoi une porte asynchrone et pas le hook.** La carte de
`useZentraleMonatssperre` ne porte que les mois d'**une** semaine. Pour une
semaine quelconque, `zentralerMonatsStopp(mk)` demande la clôture par un
`await` franc — exactement ce que `delB` fait au geste C — et les trois sites le
permettent : l.15979 est déjà `async`, les deux rappels de quantité le
deviennent (personne ne lit leur retour).

**Et le mur se dit avant la question**, à l.15979 comme pour `delB` : refuser
après qu'on a confirmé « Position entfernen? » serait un mur découvert trop
tard. Le bloc ④ épingle l'ordre : le refus **avant** `frage`, et avant tout
`updateWeek`.

| @@ | ligne | ce qui change |
|---|---|---|
| `-15444 +15444` | `App.jsx:15444` | le rappel devient async et refuse avant d'écrire |
| `-15796 +15796` | `App.jsx:15796` | idem |
| `-15979 +15979` | `App.jsx:15979` | le refus passe **avant** la question |

**Trois remplacements 1:1 dans le corps** ; les 42 lignes ajoutées
(`matMonatVonRef`, `zentralerMonatsStopp` et leur commentaire) sont **toutes
après l'ancienne dernière ligne** : 22 235 → 22 277. Aucune citation ne glisse.

- **Rouge** (`evidence/.../fix-andere-woche/rouge.txt`), banc final joué contre
  le code d'avant (`App.jsx` remis par `git stash`, puis rendu identique —
  vérifié) : **9 rouges / 8 verts**.
- **Vert** (`evidence/.../fix-andere-woche/vert.txt`) : **78/78**, les **cinq**
  bancs X04 ensemble.
- **Voisins du domaine matériel** : **86 fichiers, 1152 verts, 0 rouge**.
- **Registres d'ancres, bancs du Gate Sweep, `bugs947/l01` + `l16`, couloir
  responsive, S20** : **58 fichiers, 570 verts, 0 rouge**.
- **Gate Sweep, le moteur** : **4206 verts · rot: 0 · ohne: 3197 · ohneTor:
  68** — inchangé, pour la **cinquième** fois.

> **Et le banc a attrapé un vert à vide, le mien.** Mon extracteur de corps de
> fonction cherchait `^function <nom>(` : `zentralerMonatsStopp` est une
> `async function`, donc il rendait une chaîne **vide** — et une assertion
> `not.toContain(…)` sur du vide est verte pour rien. Deux clauses sont tombées
> au premier vert et l'ont dit. L'extracteur accepte désormais le préfixe
> `async`, et la clause qui interdit `dateIso` exige d'abord que le corps ne
> soit pas vide. C'est la même leçon que la maison écrit partout : un vert sans
> ligne ne vaut pas plus que la phrase du cahier.

**Un QUATRIÈME site du même acte, trouvé et routé** (`ROUTAGE.jsonl` → **O6**) :
`src/modules/material/components/MaterialMaBereich.jsx:473` porte **mot pour
mot** le même callback, et il est atteint depuis l'écran matériel **d'un
salarié** (le formulaire QR) — donc par le profil le moins outillé pour
comprendre un refus tardif. Il vit dans `src/modules/material`, pas chez moi ;
sa recette exacte, avec le piège du `dateIso`, est dans le routage.

## L'effet de bord de la mesure — ce n'est PAS à O1

Le clic de la mesure a **réellement** coché « LO » sur une ligne d'octobre 2026
du staging. S1-bureau l'a identifiée (`BLANCS.jsonl`,
`BLANC-S1-chap3-006`) : **première** ligne de `LOHN-FREIGABE (LO) — OFFEN IM
OKTOBER 2026`, « Do 01.10.26 · VT2609-B01 Frankfurt · DB InfraGO – RB Mitte ·
semaine 28.09-04.10.26 ». Elle la rend de son côté.

O1 n'y touche pas : **aucun compte staging, aucun navigateur, jamais la
production.** Et ce correctif, par construction, **empêche la récidive sans
effacer celle-ci** — c'est exactement la branche (b) du `ferme_quand` de ce
blanc.

## Commit

Branche `sim5/korrektur-o1`.

---

## Geste F — les deux portes de l'assistant reçoivent leur mois (et une rétractation)

### La moitié qui manquait à la moitié de la coordination

Mon recensement avait routé à O2 les deux portes du plan de Josan —
`planSchreibenTuer` écrit une personne sur une Schicht, `planZuruecknehmenTuer`
vide la cellule — montées dans `App.jsx` mais vivant dans `src/lib`, donc hors
de mon périmètre. **La coordination cloud l'a pris et corrigé** (`aefc7ae4d`,
`fix/ABW-X04-ASSISTENT.md`) : les deux refusent désormais un mois clos, par la
**même** autorité que la coque (`ersterGesperrterMonat`) et avec le **même** mot
que `App.jsx:7634`. Convergence complète, sans nous être parlé.

**Mais sa moitié ne gardait rien sans la mienne.** Les deux portes lisent
`h.istGeschlossen` — ce que l'**hôte** leur passe au montage. Or
`ersterGesperrterMonat` commence par
`if (typeof istGeschlossen !== "function") return ""`. Sans cette clef dans
l'objet de montage, **la garde neuve rend toujours « rien ne s'y oppose », et la
porte écrit dans un mois clos comme avant.** C'est le pendant exact du blanc
`BLANC-O1-01` (« une autorité juste que personne n'appelle ne cloisonne rien »),
dans l'autre sens : une garde juste que personne n'**alimente** ne garde rien.

Le bloc ① du banc **joue cette nécessité pour de vrai** sur le vrai
`ersterGesperrterMonat` : avec une fonction, le mois clos est trouvé ; avec
`undefined` ou `null`, il ne l'est pas. Ce n'est pas une question de style, c'est
la raison d'être de la ligne.

**QUATRE montages, pas deux.** L'assistant est monté **deux fois** dans
`App.jsx` — une fois dans le corps, une fois dans le tiroir Josan — donc deux
portes × deux montages = **quatre** objets d'hôte, et il suffit d'en oublier un
pour que le chemin par l'autre reste ouvert. Le bloc ③ les compte et les exige
tous les quatre.

**J'ai fondu `origin/sim5-koordinateur`** (merge propre, sans conflit, il
n'apporte que ce lot) pour que le couple hôte + porte soit vrai **ensemble** dans
mon arbre : sans cela, mon banc n'aurait mesuré qu'une forme, et mon vert aurait
été un vert de façade.

| @@ | ligne | ce qui change |
|---|---|---|
| `-6012 +6012` | `App.jsx:6012` | montage 1, `planSchreiben` reçoit la lecture du mois |
| `-6017 +6017` | `App.jsx:6017` | montage 1, `planZuruecknehmen` |
| `-6196 +6196` | `App.jsx:6196` | montage 2 (tiroir Josan), `planSchreiben` |
| `-6198 +6198` | `App.jsx:6198` | montage 2, `planZuruecknehmen` |

**Quatre remplacements 1:1, zéro ligne ajoutée** : 22 277 avant comme après.

- **Rouge** (`evidence/ABW-X04-ASSISTENT/fix-coque/rouge.txt`) : **2 rouges /
  7 verts** — les deux sur les montages ; les sept verts sont la nécessité jouée
  pour de vrai et la présence de la moitié `src/lib`.
- **Vert** (`.../fix-coque/vert.txt`) : **483 verts / 25 fichiers** — mon banc
  **et tous ceux de `src/lib/assistent/__tests__`**, dont celui de la
  coordination : les deux moitiés sont vertes ensemble.
- **Voisins, registres d'ancres, Gate Sweep, et le banc bau7**
  (`.../fix-coque/voisins-et-gardes.txt`) : **13 fichiers, 225 verts, 0 rouge**.
- **Gate Sweep, le moteur** : **4206 verts · rot: 0** — inchangé, sixième fois.

### Et une rétractation : mon routage `LagerAbgleich` était FAUX

La coordination m'a aussi écrit que `LagerAbgleich` n'était **pas** un écart.
**J'ai lu la source, et c'est elle qui a raison.**
`src/modules/material/components/LagerAbgleich.jsx:60-72` lit
`abschlussRepository.istGeschlossen` pour **chaque** mois touché, écarte les
lignes d'un mois clos **une par une** (`gesperrt += 1; continue;`), et son repli
quand la lecture jette est `zu[m] = true` — **un état de clôture illisible compte
comme clos.** C'est plus prudent que la coque, qui ne refuse jamais sur une
ignorance. Le fichier le dit même en clair dans son commentaire.

**Mon recensement l'avait classé « ne consulte aucune clôture » en le DÉDUISANT
de son montage** (`App.jsx:15675` lui passe `updateWeek` et `data.weeks`) —
**sans ouvrir le fichier.** C'est exactement ce que l'ordre du jour de la
campagne combat : un candidat déduit n'est pas un écart. La faute est à moi, pas
à l'instrument. Le routage est **retiré** de la file d'O6 et remplacé par une
rétractation nommée dans `ROUTAGE.jsonl`, pour que personne ne travaille sur un
faux. Les trois autres routages du même recensement (O2, `MaterialMaBereich:473`,
O5) ont été vérifiés à la source, eux.

---

## Geste G — un départ s'enregistre toujours, mais il ne vide plus les cases d'un mois clos

Banc : `src/__tests__/sim5-x04-ein-abgang-raeumt-keinen-abgeschlossenen-monat.test.js`
(28 clauses) · Rouge d'abord : **14 rouges / 14 verts**, puis **28 verts**.

### Ce chemin avait une raison écrite — et c'est ce qui le rendait différent

Les six gestes précédents fermaient des portes qui n'avaient **aucune** raison
d'être ouvertes. Celle-ci en avait une, écrite noir sur blanc dans le fichier
lui-même, `App.jsx:18636` :

> « **LE MOIS CLOS N'A PAS BESOIN DE GARDE ICI, et c'est une raison, pas un
> oubli** : seules les cases STRICTEMENT APRÈS le jour du départ sont vidées,
> et un Monatsabschluss ne ferme que des mois passés. La porte accepte quand
> même un juge (`gesperrt`) — le jour où un écran voudra purger autre chose que
> le futur, il n'aura pas à réinventer la règle. »

C'est pour cela que ce chemin a été mis en attente d'une décision au lieu d'être
codé avec les autres : le refuser d'office aurait été corriger un code dont
l'auteur avait **déjà pensé** au mois clos.

**La prémisse est fausse dans le monde de SIM5**, et c'est tout l'écart. Le
raisonnement « un Monatsabschluss ne ferme que des mois passés » se tient sur le
calendrier ; la clôture, elle, est une **donnée** que quelqu'un pose. Le staging
porte **octobre 2026 CLOS** alors que T0 est le **22.10.2026** : les cases du 23
au 31 octobre sont **à la fois** strictement après le jour du départ **et** dans
un mois clos. Le commentaire ne mentait pas : il **déduisait**. Et un candidat
déduit n'est pas un fait — la leçon que ce lot a déjà payée une fois avec la
rétractation `LagerAbgleich` du geste F, cette fois dans l'autre sens.

Le banc joue la prémisse et sa chute :

```js
expect("2026-10-23" > STICHTAG).toBe(true);        // strictement après le départ
expect(OKTOBER_CLOS("2026-10-23".slice(0, 7))).toBe(true);  // et dans un mois clos
```

### Ce qui est refusé, et ce qui ne l'est PAS

`CONSIGNES-SIM5.md` §0 bis, 22.10 14 h 45, point 6, a tranché, et le geste suit
mot pour mot : **le départ reste enregistrable** — c'est un fait de personne,
pas une retouche de plan. Ce qui est refusé, c'est le **VIDAGE** des cellules
d'un mois clos : elles restent telles quelles, les cellules des mois ouverts se
vident, et **l'écran DIT lesquelles il a gardées et pourquoi**.

Le bloc ⑤ du banc tient cette moitié-là, et il la tient **négativement** : entre
la boîte de confirmation et `mitarbeiterSchreiben(` il ne doit apparaître **ni**
`austrittMonatGesperrt` **ni** `monatsSperrSatz`. Aucune garde de mois ne
s'interpose devant le retrait de la fiche.

### La porte était déjà prête — et c'est la moitié de l'histoire

`austrittSchichten` (`src/modules/einsatzsteuerung/logic.js:1743`) accepte depuis
le début un juge `gesperrt = () => false` et range les cases jugées closes dans
une **troisième** liste :

```js
if (!datum || datum <= tag0) { out.behalten.push(eintrag); continue; }
if (gesperrt(datum))        { out.gesperrt.push(eintrag);  continue; }
out.entfernen.push(eintrag);
```

C'est **exactement** le motif du geste F : une garde juste que personne
n'alimente ne garde rien. Le défaut inerte faisait que la porte se comportait
comme avant tant que l'hôte se taisait — et le banc le **joue** comme témoin de
l'écart, avec la vraie porte :

| appel de `austrittSchichten` | `entfernen` | `gesperrt` |
|---|---|---|
| sans juge (l'état d'avant) | `23.10`, `24.10`, `02.11` | `[]` |
| avec le juge (l'état d'après) | `02.11` | `23.10`, `24.10` |

et `behalten` garde dans les deux cas le `21.10` et le `22.10` — le passé et le
jour du départ lui-même, que l'homme a travaillé.

### Le juge est synchrone, donc la carte se lit avant — et avant la BOÎTE

`gesperrt(datum)` répond sans attendre. La coque demande donc d'abord à la porte
**pure**, sans juge, quelles cases elle viderait, ne lit la clôture que pour les
mois de celles-là, puis rappelle la porte avec le juge. Deux passes sur le plan,
et c'est voulu : la porte reste pure.

Et il **faut** que ce soit **avant la boîte**, pas seulement avant l'écriture :
la boîte annonce `planFolgen.entfernen.length` avant le clic. Une boîte qui
promet cinq cases pour n'en vider que trois serait un mensonge signé d'un mot
tapé à la main — `LÖSCHEN`. En posant la carte avant, le compte de la boîte
redevient vrai **tout seul**, sans qu'une seule ligne de la boîte change. Le
banc épingle l'ordre (`austrittMonatsKarte(` avant `titel:tt("Mitarbeiter
entfernen?")`) et le compte intact.

### Les trois retouches, et la loi du LAUF 4

Même loi qu'aux gestes A à F : **remplacer, jamais insérer**. `git diff -U0`
montre deux remplacements 1:1 dans le corps et un ajout en fin de fichier.

| ligne | avant | après |
|---|---|---|
| `18642` | `const planFolgen=austrittSchichten((data&&data.weeks)||[],` | `const austrittMonate=await austrittMonatsKarte(…);` puis le même appel |
| `18643` | `{name:…,maId:…,stichtag});` | `… ,gesperrt:(d)=>austrittMonatGesperrt(austrittMonate,d)});` |
| `18707` | `if(planFolgen.entfernen.length)` | `austrittGesperrteMelden(planFolgen.gesperrt,m,toast);` puis le même `if` |

Les trois fonctions neuves (`austrittMonatsKarte`, `austrittMonatGesperrt`,
`austrittGesperrteMelden`) vivent **après la dernière ligne** du fichier, avec le
bloc des gestes A à F. Aucune citation `App.jsx:<n>` ne bouge.

### L'écran dit lesquelles, le Verlauf dit lesquelles et pourquoi

Le rapport fait les deux moitiés que la décision demande :

* **l'écran** : un toast en `warn`, comme ses deux voisins de la même boîte, qui
  porte le compte et le **motif en toutes lettres** — par `monatsSperrSatz`, la
  maison unique du mot depuis le geste C ;
* **le Verlauf** : **une ligne par case gardée** (`aus_schicht_behalten`), avec
  sa semaine, son Kasten, son jour, son `datum`, sa Baustelle et sa fonction.
  C'est le motif S33 que le fichier porte déjà pour le vidage (« UNE CASE, UNE
  LIGNE DE VERLAUF », signature d'échec « une seule ligne de Verlauf pour dix
  conséquences »), appliqué à son inverse.

Et **rien à dire ne dit rien** : `if(!liste.length)return;` — un rapport à zéro
serait du bruit, ce que les deux toasts voisins posent déjà.

### Aucun mot neuf — et ce n'est pas une négligence, c'est le périmètre

`src/i18n.auto.js` est **hors du périmètre d'O1**, et une phrase allemande sans
ses cinq traductions est un demi-écran : le banc `n°168` tient lui-même cette
règle pour la phrase de cette boîte (« la phrase existe dans les cinq autres
langues — I6 »). Le rapport ne compose donc **que** des unités déjà traduites :
le compte par `tt("geplante Schicht(en) betroffen")` (traduit en fr/en/tr/pl/ro,
`i18n.auto.js:9517` et suivants) et le motif par `monatsSperrSatz`. Le banc le
**vérifie contre la table** : chaque `tt("…")` du rapport doit s'y trouver.

Une phrase dédiée (« … behalten — Monat abgeschlossen ») serait plus claire que
« betroffen ». Elle est **routée** (`ROUTAGE.jsonl`), pas improvisée : inventer
une phrase allemande que personne ne traduira, c'est livrer un écran à moitié.

### Le piège du voisinage, mesuré avant d'écrire

Ce code **porte lui-même** l'avertissement : neuf lignes de commentaire écrites
jadis entre `details:` et le mot d'irréversibilité avaient poussé celui-ci à plus
de 900 signes de l'ancre, et `agenten-bauD-app-zusage-kachel-feld-2026-09-04`
lit cette boîte par une **fenêtre de 900 signes**. C'est la même famille que le
banc `agenten-bau7` que j'ai cassé puis réparé le même jour.

Mesure avant d'écrire : `unwiderruflich` est à **461** signes de l'ancre, marge
**439**. Les trois retouches de ce geste sont donc placées **hors** de cette
fenêtre — deux avant l'ancre, une après le mot — et **rien** n'est ajouté au
`details:` de la boîte. Le banc de ce geste **épingle la marge** (clause ⑦,
`< 900`) pour qu'un geste futur de cette ligne ne puisse plus casser bauD sans
qu'un rouge le dise d'abord.

### Voisins — aucun ancien vert perdu

| banc | verdict |
|---|---|
| `n168-was-ein-abgang-mitnimmt` | 12 verts |
| `agenten-bauD-app-zusage-kachel-feld-2026-09-04` (fenêtre 900) | 30 verts |
| `agenten-phase2-wochenplan-s33-der-austritt-und-der-plan` | 14 verts |
| `agenten-konf2-S34-die-stumme-lohnzeile` | 20 verts |
| `agenten-konf2-S34-die-waisenzeile-vor-dem-tor` | 13 verts |
| `bugs947/l10/S126-2` | 3 verts |
| `agenten-bau7-app-monatsschloss-und-rueckwege` (fenêtre 2200) | 27 verts |
| les six bancs X04 des gestes A à F | 87 verts |

`node scripts/v10/gardes/gate-sweep.mjs` : **4206 gruen · rot:0 · ohne:3197 ·
ohneTor:68** — identique à la ligne de base des sept gestes. Attendu : aucune
porte de dépôt n'a changé. ESLint sur `App.jsx` et sur le banc : propre.

---

## Geste H — le lundi de la semaine suivante est aussi un mois

Banc : `src/__tests__/sim5-x04-der-montag-der-naechsten-woche-ist-auch-ein-monat.test.js`
(17 clauses) · **rouge d'abord 5/12, puis 17 verts.**

### L'asymétrie était dans UNE SEULE fonction

`dupAusfuehren` (l.8259) duplique un jour du Kasten vers d'autres jours. Pour la
semaine **affichée**, elle demande la clôture centrale sans détour :

```js
const ziele=alleZiele.filter(d=>d<7&&!monatSperrt(d));
```

Puis, pour le lundi de la semaine **suivante** — que le code nomme `7` — elle
écrivait `updateWeek(nw.wi2, …)` (l.8309) sans **aucune** lecture du mois. Le
même geste, le même acte, gardé d'un côté et pas de l'autre. C'est le miroir
exact du geste E, et `grep nw.wi2` le confirme : **un seul** chemin d'écriture
vers l'autre semaine, donc ce lot est exactement d'un trou.

### Et la cause n'est pas un oubli de garde — c'est une question jamais posée

La carte `monatZu` de cet écran se remplit sur les jours `[0…6]` de la semaine
affichée. `tagGesperrt(7)` lisait donc `monatZu[<mois du lundi suivant>]`, une
clef **absente**, et rendait `false` — « rien ne s'y oppose », pour la bonne
raison de la maison : *on ne refuse jamais sur une ignorance*. **La garde était
juste ; personne ne lui avait demandé ce jour-là.** Même famille que le geste F,
prise à sa source. Le bloc ② du banc joue les deux états de la carte et le
montre : avec sept jours, le mois du lundi suivant n'est pas même **dans** la
carte ; avec le huitième, le refus tombe.

Le cas n'est pas rare et le banc ne le devine pas : il **cherche** dans le
calendrier le premier lundi dont le jour `7` tombe dans un mois absent des sept
jours affichés (c'est-à-dire tout lundi dont le dimanche clôt un mois).

### Le remède n'ajoute aucune autorité

`dayDate(week.monday,7)` **EST** le lundi suivant — le code appelle déjà ce jour
`7` dans la feuille de duplication. Il suffisait donc d'ajouter son mois à la
liste que l'effet interroge : `monatVonTag(7)`, `tagGesperrt(7)`,
`monatSperrt(7)` et `monatUrteil(7)` fonctionnent alors **tels quels**. Aucune
seconde liste, aucune fonction neuve, aucune ligne ajoutée.

### Pourquoi pas `[0…7]`, qui aurait été plus court

Parce que `agenten-bau7-app-monatsschloss-und-rueckwege` **épingle le littéral**
`[0,1,2,3,4,5,6]` de cette ligne, et que ce banc **n'est pas le mien** : je n'ai
aucune autorisation écrite de reformuler son assertion — celle du 19 h 05 ne
couvrait que les trois regex de la puce. Le littéral reste donc intact et le
lundi suivant s'ajoute à la liste **sans doublon**, ce qui tient aussi la
propriété que bau7 énonce (« une seule question par mois touché »). C'est le
même banc que j'ai cassé ce matin et réparé : la deuxième fois, je l'ai mesuré
**avant** d'écrire.

*Et une erreur à moi, corrigée dans la minute* : ma première version ajoutait
une **ligne** au corps d'`App.jsx` — ce que la loi du LAUF 4 interdit, et qui
aurait décalé des milliers de citations. Tout tient désormais sur la ligne
existante ; `22490` lignes avant comme après.

### Le refus se dit aux DEUX bouts

* **avant le clic** : la case « Montag · nächste Woche » est désactivée et **dit
  pourquoi**. Ce n'est pas une invention : elle porte déjà `disabled={!!nw.fehlt}`
  et une phrase pour le cas « la semaine suivante n'existe pas encore ». Le mois
  clos prend le **même** chemin, avec `monatUrteil(7)` — le mot du Wochenplan ;
* **à l'exécution** : `const inNaechste=alleZiele.includes(7)&&!monatSperrt(7);`
  — strictement symétrique du filtre des jours affichés, et le banc vérifie que
  le refus arrive **avant** `updateWeek(nw.wi2`.

### Voisins

34 fichiers rejoués, **zéro rouge** (dont `agenten-bau7` 27 verts, et les neuf
bancs X04). Gate Sweep **4206 gruen · rot:0**, inchangé pour la dixième fois.
ESLint propre. Quatre remplacements 1:1, **aucune ligne ajoutée**.
