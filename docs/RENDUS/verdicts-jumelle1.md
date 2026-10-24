# Verdicts de la session de VÉRIFICATION — SIM5, lots du train 9

Toutes les mesures ci-dessous ont été jouées par cette session, sur les têtes
exactes nommées, sous la serrure réseau (`grep -c setup-netzsperre
vite.config.js` = 1 à chaque tête). Aucun essai, aucune source, aucun oracle
n'a été modifié. Les artefacts dérivés réécrits par la chaîne ont été rendus
à leur état poussé après chaque mesure.

---

## ① `t9-unterkunft-el-prime` — **RÉPARÉ : BON POUR TRAIN sur `a51397e6b`**

> ⚠ **AVERTISSEMENT D'IDENTIFIANTS.** La coordination demande de vérifier la
> tête `af3281b7`. **CE HACHAGE N'EXISTE PAS** dans le dépôt, ni
> `cfe993489` (correction I1), ni `792a811b`. La branche a été RÉÉCRITE
> (dernier commit : « signature alignée sur la campagne, jalons redatés » —
> métadonnées réécrites, donc tous les hachages descendants changés). La tête
> réelle de `origin/t9-unterkunft-el-prime` est **`a51397e6b`**, et c'est
> elle qui est mesurée ci-dessous. Pire : le RENDU committé à `2232a8291`
> s'intitule lui-même « tête af3281b7 » — **le RENDU du lot cite un hachage
> mort**. Fondre `a51397e6b`, pas ce qui a été noté.

**LE ROUGE QUE CETTE SESSION AVAIT NOMMÉ EST FERMÉ**, par la réparation
prescrite et par elle seule : la fiche de faits de
`unterkunftElMarkeRepository.setzen`, une ligne dans `kontrollen.mjs`.

| | ancienne tête `0e5721c96` | tête réelle `a51397e6b` |
|---|---|---|
| a. gate-sweep | rc=0 38/38 | rc=0 **38/38** |
| b. kontrollen | **rc=1** · `0 gestes sur 0 jours ; fehlendeFakten : 1` | **rc=0** · `3241 gestes sur 16 jours`, `fehlendeFakten` absent du rapport |
| point fixe R38 | — | passe 1 : 3 fichiers réécrits ; passes 2 ET 3 : 0. Empreinte `fab90be24d…` → `21dc687d2f…`, stable |
| c. chaîne (11 cmds) | 11/11 rc=0 | **11/11 rc=0** |
| d. deux portes | rc=0, rc=0 | rc=0, rc=0 |
| e+f+banc du lot | **rc=1** · 7 failed / 185 passed (192) | **rc=0** · **15 fichiers / 203 essais** |
| composition | — | 192 (LAUF-4, 13 f.) + 5 (netzsperre) + 6 (banc du lot) = **203**, exact |
| liste sensible | 111 f. / 1511 essais | **120 passés / 1 ignoré (121 f.), 2577 passés / 4 ignorés, rc=0** |
| balayage sur la porte | `IDEMPOTENCE : rot (I1)` | **aucun `rot`** · `IDEMPOTENCE : gruen` l.98 |

**LA FICHE NE FABRIQUE PAS DE PREUVE — vérifiée, pas crue.** Tous les blocs
obligatoires présents (`audit`, `cas`, `doppel`, `idempotenz`, `ohne`,
`recht`, `glocke`, `zweifel`, `wache`, `tagBeleg`). Les QUATRE citations du
Drehbuch sont exactes à la ligne : l.352 = « ## 28.11. (samedi) · acte
CONSTRUIRE » ; l.378 = « ### VT2609 Einsatzleitung · Marek Wolf » ; l.380 = la
Schicht M01 sur VT2609-B05 Darmstadt, d'où vient l'`eingabe` ; l.407 = la
ligne « Wochenplan (1/2) : 8 fonctions jouées PAR LEUR ANCRE », qui contient
bien l'ancre `einsatzleiter-plan-equipe-affecter` que la fiche quote.
`data-anker="wochenplan.unterkunft-berechtigt"` est un VRAI attribut sur un
`<input type="checkbox">`, ajouté en 1+/1− sans déplacer une ligne (App.jsx
reste à 22593). Et son `zweifel` déclare franchement que le Drehbuch ne joue
pas la case elle-même — née le 24.10, après son écriture. Même patron honnête
que `aktenRepository.punktGeprueft`.

**LA CORRECTION I1 EST SUBSTANTIELLE, pas cosmétique** : une `kennung`
déterministe tirée de `elMarkeSchluessel({maId, name, baustelle})` est posée
sur la marque, et l'écriture filtre toute marque de même `kennung` avant
d'ajouter — le même couple (personne, chantier) reposé REMPLACE au lieu de
dupliquer.

**Le lot a écrit sa propre clause de digue** : clause ⑥, « la Digue du
Wortlaut 444 tient : aucun littéral de couleur, aucun `font-weight:900`
neuf ». C'est pourquoi le compte de couverture du Wortlaut 444 passe de 6 à 7
dans `WORTLAUT-ABDECKUNG.md`. Le lot ne touche pas la fenêtre
`dispo444`/`w444-mitarbeiter` (0 occurrence au diff).

**L'IGNORÉ est le même harnais que partout** : les deux
`_orakel-ableiten.test.js` en `skipIf` sur `ORAKEL_ABLEITEN`, qui ÉCRIVENT
l'oracle. Porte gardée qui doit rester fermée, pas un rouge caché.

**TROIS POINTS POUR LA FONTE.**
1. Les hachages — voir l'avertissement ci-dessus.
2. **Le compte de gestes annoncé est faux de 7** : la coordination annonce
   `3234 gestes`, la mesure donne **`3241`**. L'écart est cohérent (la fiche
   neuve apporte sept gestes), donc son 3234 précède la fiche. Un bon compte
   portant une mauvaise explication est précisément ce que cette campagne
   chasse.
3. **Le lot commite un `RENDU.md` de 225 lignes À LA RACINE du dépôt.** Aucun
   des quatre autres lots vérifiés n'en a — effet de bord du canal
   `send_message` cassé. La fonte doit trancher si ce fichier entre dans le
   socle ou reste sur la branche du lot.

**Bilan du lot contre `09aa18e9f`** : `RENDU.md` +225 ; `kontrollen.mjs` **+1**
(la fiche) ; banc du lot +364 ; `i18n.auto.js` +35 ; `App.jsx` **4+/4−**
(remplacement pur, 22593 lignes) ; `elMarke.js` +116 ; `elPrime.js` +218 ;
`planBedarf.js` **4+/4−**.

---

## ① (HISTORIQUE) `t9-unterkunft-el-prime` — tête `0e5721c96` — **PAS BON POUR TRAIN**

**Le lot casse `kontrollen.mjs`, donc la chaîne et le banc LAUF-4.**

Comparaison décisive, MÊME séquence (§13.1 a. gate-sweep, puis b. kontrollen) :

| | base `09aa18e9f` | lot `0e5721c96` |
|---|---|---|
| a. gate-sweep | rc=0, 38 passed | rc=0, 38 passed |
| b. kontrollen | **rc=0** — `3234 gestes sur 16 jours` | **rc=1** — `0 gestes sur 0 jours ; fehlendeFakten : 1` |
| c. chaîne (11 cmds) | — | 11/11 rc=0 |
| d. deux portes | — | rc=0, rc=0 |
| e. banc LAUF-4 | — | **rc=1 — 7 failed / 185 passed (192), 3 fichiers** |

Motif nommé par l'outil lui-même (`kontrollen.mjs --bericht`, lecture seule) :

    fehlendeFakten = ["unterkunftElMarkeRepository.setzen"]

Mécanisme, lu à la source :

1. La porte est NEUVE du lot — `git grep unterkunftElMarkeRepository` sur la
   base `09aa18e9f` : aucune occurrence. Sur la tête du lot : 4 fichiers.
2. Le Gate Sweep régénéré la classe `tore[578]` : `schreibend: true`,
   `ohneGarde: false` — elle A une garde, `wache: torWache("unterkunft")`
   (`src/modules/unterkunft/elMarke.js:111`).
3. Aucune fiche de faits ne la nomme :
   `grep -c '"unterkunftElMarkeRepository.setzen"' scripts/v10/lauf4/kontrollen.mjs`
   → **0**. Le lot n'a pas touché `kontrollen.mjs` (0 ligne au numstat).
4. `kontrollen.mjs:472-476` tranche ce cas, et son propre commentaire
   (l.467-470) l'énonce : « une porte SANS GARDE et sans fiche est NOMMÉE à
   part (`schreibtOhneGarde`) et le générateur continue. Une porte **AVEC
   garde et sans fiche arrête toujours tout** ». → `fehlendeFakten` non vide
   → `return { tage: {}, bericht }` → zéro geste → `process.exit(1)`.
5. D'où les 7 clauses rouges, qui comptent toutes sur un générateur non vide
   (`expected 0 to be greater than 3000`) : `kontrollen.test.js` ①③⑦,
   `kontrollen-motif.test.js` ④⑤, `liens.test.js` ⑦⑧.

**La réparation appartient au lot et elle est petite** : écrire la fiche de
faits de `unterkunftElMarkeRepository.setzen` dans
`scripts/v10/lauf4/kontrollen.mjs` — un jour du Drehbuch avec son `tagBeleg`,
un acteur, un écran, l'objet, puis les blocs `doppel` / `idempotenz` / `cas` /
`audit` / `ohne` / `wache`. Cette session ne l'écrit PAS : le commentaire du
générateur le dit mieux — « on n'invente pas une preuve pour faire taire un
instrument ». Une fiche inventée par le vérificateur serait un geste de
campagne inventé.

**Ce qui est vert sur ce lot, et que la réparation ne doit pas défaire** :
bancs t7/t8/t9-rueckzug intacts, aucune clause réécrite ; `App.jsx` 4+/4− à
22593 lignes inchangées sur 3 hunks (remplacement pur, aucune citation
déplacée) ; i18n 6 clefs × 5 blocs + 5 commentaires = 35 ; rouge-d'abord
vérifié sur `b925a8d43` (rc=1, 6 failed/6) ; banc neuf + t7 + t8 = 17/17 ;
liste sensible 111 fichiers / 1511 essais verts ; `merge-tree` rc=0, derrière
1 / devant 2. `planBedarf.js` 4+/4− : comportement à référence complète
inchangé, référence nue désormais id OU nom — correction d'un défaut, pas une
régression.

**AVERTISSEMENT POUR LA FONTE EN COURS** : le « rc=0 sur les 7 lots » relevé
par la coordination est le rc de `merge-tree`, pas celui de la chaîne. Les
deux ne se contredisent pas — mais si ce lot entre dans la fonte, la fonte
sortira `kontrollen` rc=1 et 7 clauses rouges au banc LAUF-4.

---

## ② `t9-postfach-profile` — tête `345c0232f` — **PAS BON POUR TRAIN**

**Le critère dur est violé sur ses deux moitiés** : *une consultation admin
d'une boîte étrangère ne doit produire AUCUNE écriture (ni `gelesen_am`, ni
`spure`/`logEreignis`, ni Verlauf) ; les gestes de mutation ne doivent pas
être offerts.*

Ce que le lot a bien fermé (4 chemins, vérifiés) :
`onAlleGelesen={quittiert ? markAlleGelesen : null}` ·
`lesemarkierungZurueck = quittiert ? … : null` ·
`korrigieren = quittiert ? … : null` (donc `markUngelesen`,
`quittungZuruecknehmen`, `ablehnungGrundKorrigieren`) ·
`onAufgeraeumt={pf.fremd ? null : refresh}`. `markGelesen` est tenu par
`quittiert` à ses deux appels (l.132, l.145). `postfach.js` n'importe
effectivement que `sGet`.

Ce qui reste OUVERT : `onAktion={handleAktion}` est passé **sans condition**,
et `handleAktion` ne garde que `nav` et `antworten`. Trois branches appellent
les portes sans vérifier `quittiert` :

    NotificationBell.jsx:159  if (aktion.kind === "bestaetigen") { if (!n.bestaetigt_am) bestaetigen(n.id); return; }
    NotificationBell.jsx:165  if (aktion.kind === "ablehnen")    { ablehnen(n.id, (opt && opt.grund) || null); return; }
    NotificationBell.jsx:166  if (aktion.kind === "snooze")      { erinnern(n.id, aktion.stunden || 3); return; }

Les boutons SONT offerts — mesuré en appelant `aktionenFuer` du dépôt, pas en
lisant la source :

| avis dans la boîte étrangère | boutons rendus |
|---|---|
| non lu quelconque | `["snooze"]` |
| non lu, `prioritaet: kritisch` | `["bestaetigen","snooze"]` |
| `schicht_zuweisung` à venir, non lue | `["bestaetigen","ablehnen","snooze"]` |
| déjà lu **par son propriétaire** | `[]` |

Ce n'est pas un cas tiré par les cheveux : `logic.js` pousse un `snooze` sur
TOUT avis non lu — `if ((istOffen(n) || !n.gelesen_am) && !out.some(a =>
a.kind === "snooze"))` — et `gelesen_am` est ici l'état lu du PROPRIÉTAIRE
(c'est tout l'objet de `statusJeBesitzer`). L'Administrator qui ouvre la
boîte de Dorian voit un « ⏰ Erinnerung » sur chaque avis que Dorian n'a pas
encore lu.

**Tentative de falsification du rouge** — une garde de destinataire dans les
portes rendrait le clic inoffensif. Elle n'existe pas, et l'absence aggrave :

- `erinnern` → `sSet(KV_NOTIF_V2_KEY, …map(n => n.id === id ? {…n, deadline:
  bis} : n))` : **par id seul, aucun `who`**. L'échéance de l'avis de Dorian
  bouge pour de bon, dans le sidecar PARTAGÉ.
- `erinnern` → écrit `state:notifstatus[nsVon(who)][id] = { g: null }`, donc
  **fabrique une entrée dans le carnet de l'ADMIN pour l'avis d'un autre** —
  mot pour mot ce que la clause ④ du lot interdit (« la consultation a
  fabriqué une clé de stockage »), mais ④ n'éprouve que le chemin de lecture.
- `erinnern` → `spure({ aktion: "notification_erinnerung", details: {
  empfaenger: nsVon(who) } })` : une ligne de Verlauf **qui nomme
  l'Administrator**. L'inverse exact de la décision du 24.10 citée en tête du
  module : « toutes les traces de l'admin sont invisibles ».
- `bestaetigen` → `_setStatusErstmals(who, id, { b: jetzt, g: jetzt })` +
  `spure notification_bestaetigt` ; `ablehnen` → idem + `spure
  notification_abgelehnt`.

**Le banc du lot avoue son périmètre dans son propre titre** : « ⑤ … **les
deux chemins** qui journalisent par `spure` ne doivent pas être ATTEIGNABLES ».
Il y en a cinq ; il en ferme deux, plus deux autres, et laisse trois ouverts.
Jamais `onAktion`, `bestaetigen`, `ablehnen` ni `erinnern` n'apparaissent dans
ses 295 lignes. Sa clause ④ mesure que `postfach.js` n'a pas de porte
d'écriture : c'est vrai, et ce n'est pas le chemin d'écriture. **C'est la
leçon K12** — une garde qui mesure ce qui n'était pas en doute.

**Réparation** (les deux moitiés sont dues, la seconde parce que la doctrine
de la maison est « sans handler, pas de bouton ») : (a) la barrière
d'écriture, un `if (!quittiert) return;` dans `handleAktion` après la branche
`nav` — `nav` doit rester, consulter n'est pas muter ; (b) ne plus offrir les
boutons de mutation dans une boîte étrangère. Le lot tranche le comment.

À noter aussi : le bouton `antworten` est rendu alors que `handleAktion` le
refuse en silence (l.179) — un bouton mort, pas une écriture.

**Tout le reste du lot est vert** : derrière 0 / devant 2, `merge-tree` rc=0 ;
rouge-d'abord exemplaire (`2a742d89c` = le banc SEUL, 295 lignes, 0 source ;
`345c0232f` = les sources seules) ; `NotificationBell.jsx` 7+/7− à **294
lignes inchangées** (remplacement pur — le lot entasse ses instructions sur
les lignes existantes précisément pour ne déplacer aucune citation) ; i18n 3
clefs × 5 blocs + 5 commentaires = 20, union complète, `"Postfach"`
préexistait dans les 5 langues ; `PostfachWahl.jsx` sans règle de feuille,
sans couleur en dur, sans graisse — digue 444 hors d'atteinte par
construction ; §13.1 a rc=0 38/38, b **rc=0 `3234 gestes sur 16 jours`** (0
réécriture, empreinte `fab90be24d…` inchangée AVANT/après : R38 ne mord pas
ici), c 11/11 rc=0, d rc=0 + rc=0, e+f+banc du lot **vert, 15 fichiers / 216
essais** ; **liste sensible 232 fichiers / 5084 essais rc=0**, la digue 444
(`wortlaut-444-dispo-uniformitaet.test.js`) dedans et verte.

**Dérive d'arbre après la chaîne, mesurée avant d'être rendue** : 10 artefacts
dérivés, dont 8 à 1+/1− d'horodatage seul. `JOUBAR-TABELLE.json` 4+/4− = le
décalage structurel d'une passe (`kopf` et `sockel` se citent eux-mêmes ; la
mesure est identique : `4383 des 7345 gestes jouables, 59,7 %`).
`LIENS-LAUF-4.json` `sites 1708 → 1710` = **+2, et c'est juste** : les deux
fichiers de source neufs du lot ajoutent deux sites de lien. Le lot a eu
raison de ne pas commiter ces fichiers. Ce n'est pas un rouge ; je le nomme
parce qu'une lecture pressée en ferait un. Même famille après la liste
sensible : `src/diagnose/flex-zeilen.json` `gelesene 225 → 226`, un fichier lu
de plus — `PostfachWahl.jsx`. Attendu, juste, rendu à son état poussé.

---

## ③ `t9-leser-anker-dossier` — tête `ebd1e2d87` — **BON POUR TRAIN**

**Le lot répare une vraie fuite, et cette session l'a quantifiée elle-même.**
`leser-anker.mjs --tabelle` — le SEUL mode que la chaîne appelle, trois fois —
sortait par `process.exit` avant d'écrire `DATEIEN.preuves`, qui n'existait que
sous `--dossier`. Les trois dossiers de preuves étaient donc gelés au 14.10, et
rien en aval ne le disait. Mesuré en comparant le fichier poussé à ce que la
chaîne re-dérive sur la tête du lot :

| fichier | `erzeugtAm` poussé | `gesten` | `releve` | `noms` | `citations` | numstat |
|---|---|---|---|---|---|---|
| `ANKER-LECTEUR-K7-PREUVES.json` | 2026-10-14T05:21:49Z | 7281 → **7345** | 2286 → **2775** | 159 → **52** | 642 → **236** | 12871+/45191− |
| `ANKER-LECTEUR-V3-PREUVES.json` | 2026-10-14T05:41:57Z | 7281 → **7345** | 2286 → **2775** | 617 → **494** | 3677 → **2586** | 104947+/143175− |
| `ANKER-LECTEUR-KONTROLLE-PREUVES.json` | 2026-10-14T10:42:56Z | 7283 → **7345** | 2503 → **2775** | 264 → **162** | 3263 → **1395** | 40291+/71062− |

La direction est la bonne : les noms non résolus BAISSENT dans les trois. Dix
jours de travail réel sur les ancres étaient invisibles dans les preuves.

**Le point décisif, prouvé par exécution et non par lecture.** Le lot EXTRAIT
l'écrivain (`ecrireDossier`) et le fait appeler par les deux chemins. Restait à
savoir si les deux lui passent le même `d` : `--tabelle` passe celui calculé
dans `pruefeTabelle`, `--dossier` celui du niveau supérieur. Les deux viennent
de `dossier(lots)`, fonction du seul `lots`. Vérifié en jouant les deux marches
sur la même tête et en comparant les sorties : **IDENTIQUES hors `erzeugtAm`**.
Le fichier ne peut donc pas osciller selon la dernière commande jouée.

**Le banc échappe au piège K12, et ce n'était pas acquis.** Il écrit dans le
dépôt puis restaure par `git checkout --`. La clause décisive est
`Date.parse(preuves.erzeugtAm) >= avant - 1000` — la FRAÎCHEUR d'un horodatage
produit par la marche — et `restaurer()` est en `afterEach`, donc APRÈS les
assertions : un `git checkout` ne peut pas fabriquer un horodatage futur.
Vérifié par exécution sur le commit rouge `4b92bd4b2` :

    ROUGE-D'ABORD rc=1
    × --tabelle (la marche de la chaîne) écrit la table ET les preuves
    AssertionError: le dossier des preuves n'a pas été réécrit par --tabelle:
      expected 1792023400844 to be greater than or equal to 1792836565326
    Tests  1 failed | 1 passed (2)

La seconde clause (`--dossier` seul : preuves écrites, table intouchée par
mtime ET par octets) était déjà verte sur le rouge — correct, ce comportement
préexistait.

**Suite §13.1 sur `ebd1e2d87`, entièrement verte** (serrure = 1) :

| étape | résultat |
|---|---|
| a. gate-sweep | rc=0 — 38/38 |
| b. kontrollen | rc=0 — empreinte `fab90be24d…` **identique AVANT la 1re passe et après la 2e**, donc 0 réécriture : R38 ne mord pas. Les « 2 passes » sont le coût de ma boucle de comparaison, pas une passe nécessaire. |
| c. chaîne | **11/11 rc=0**, `c8`/`c9`/`c10` (`leser-anker --tabelle`) compris |
| d. deux portes | rc=0, rc=0 |
| e. banc LAUF-4 + banc neuf | rc=0 — **14 fichiers / 194 essais** |
| f. netzsperre | rc=0 — 5/5 |
| compte de clauses | `leser-anker` + `-poser` seuls : **49/49** ; avec le banc neuf : **51/51**. Le +2 est exactement le banc neuf, rien n'est déplacé. |

Rouge-d'abord exemplaire une troisième fois : `4b92bd4b2` = le banc SEUL (51
lignes, 0 source), `ebd1e2d87` = le script SEUL (15+/7−). Derrière 0 / devant
2, `merge-tree` rc=0.

**Une réserve honnête, qui n'est pas un rouge.** La première clause écrit
`expect(r.status, r.stderr).toBe(fautes ? 1 : 0)` : le code attendu est DÉRIVÉ
du stderr observé, donc l'attente s'adapte à ce que l'outil fait et cette
clause ne peut pas voir un outil qui se mettrait à échouer. L'intention — « mon
changement ne change pas le code de sortie » — est légitime ; la vraie garde du
code de sortie reste la chaîne, c'est-à-dire `c8`/`c9`/`c10` à rc=0, que je
mesure ci-dessus. Signalé pour que la coordination le sache, pas pour bloquer.

## ④ `t10-verlauf-spanne` — tête `72040ff5d` — **BON POUR TRAIN**

Un commit, un fichier, 218 lignes, **zéro source**. Derrière 0 / devant 1. Les
trois fichiers que le brief visait (`lohn/buero.js`,
`abschluss/repository.js`, `verlauf/repository.js`) n'ont pas bougé d'une
ligne entre socle et tête (numstat : 0) — l'issue prévue, « si la fenêtre
n'est PAS sûrement connue : ne le change pas, dis-le avec preuve », est tenue
à la lettre.

**Le banc prouve PAR APPELANT, et il mesure au lieu d'affirmer** :

- **ⓞ TÉMOIN** ouvre le banc en prouvant que son espion dit vrai : sans
  spanne la couche de lecture reçoit `EVENTLOG_TAG_PRAEFIX` entier et aucune
  lecture bornée ; avec spanne elle reçoit exactement
  `{von: "2026-08-31", bis: "2026-10-01"}`. Sans cette clause, les trois
  suivantes ne prouveraient rien.
- **① + ②** (`lohn/buero.js:808`, `abschluss/repository.js:267`) : le mois
  connu n'est pas le jour d'écriture — `exportMonat(ref)` = `2026-09` tandis
  que `liveTag(ts)` = `2026-10-05`, le DATEV de septembre étant cliqué le 5
  octobre, cas NORMAL et non exotique (une paie ne sort pas avant la fin du
  mois). Puis la démonstration : `glockenDateien` rend **1** en lecture
  entière et **0** sous la borne. L'amputation est montrée, pas postulée. Et
  la troisième clause épingle que les deux sites passent le mois NU :
  `verlaufListe("lohn")` sans spanne.
- **③ PREUVE A** (`verlauf/repository.js:199`) : `liveTag(undefined)` →
  `"ohne-datum"`, et `"ohne-datum"` est lexicalement hors de TOUTE spanne, y
  compris `0000-01-01…9999-12-31`. Décisif.
- **③ PREUVE B** est la meilleure page du lot parce qu'elle SE RETIENT : « CE
  QUI EST VRAI, ET JE NE LE GONFLE PAS : le recul MESURÉ (20 h) est ABSORBÉ »
  par le coussin d'un jour. Elle ne s'arrête pas là — elle montre que le
  coussin est justifié au dépôt par le décalage UTC/local et non par
  l'horloge, puis qu'un recul de trois jours dort AVANT la borne et n'est plus
  rattrapé.

Les trois citations de ligne sont exactes, vérifiées une à une sur la tête.

**Mesures** : banc seul **7/7 rc=0** ; voisinage sensible (99 fichiers
construits sur `verlaufListe|spanneWeit|liveTag|glockenDateien|lohnexport|EVENTLOG_TAG`
plus la digue 444) **99 fichiers / 1721 essais rc=0** ; **aucune dérive
d'arbre** — normal, le lot ne touche aucun script de chaîne.

**Remarque de maintenance, pas un rouge** : le banc épingle ses trois sites
par NUMÉRO DE LIGNE (`ligne(src, 808)`, `267`, `199`). C'est l'idiome établi
de la campagne, mais une simple insertion au-dessus de la ligne 808 de
`buero.js` rendra ce banc rouge sans qu'aucun défaut n'existe. Coût connu,
arguablement voulu — il force la re-vérification. Nommé pour qu'on ne s'en
étonne pas.

**Un banc sans source n'a pas de rouge-d'abord à montrer**, et c'est normal :
il n'y a rien à faire passer au vert. Son équivalent est qu'il DISCRIMINE, et
il le fait — ses clauses ①+② tomberaient si quelqu'un passait la spanne à ces
deux appels.

## ⑤a `t10-geld-meldung` — tête `8b8d40000` — **BON POUR TRAIN**

Derrière 0 / devant 2. 5 fichiers. Mesures :

| point | résultat |
|---|---|
| `src/lib/excel.js` | **+33/0**, hunk `@@ -554,3 +554,36 @@` sur un fichier de 556 lignes → posé À LA FIN, 0 ligne retirée du corps : la citation 484 d'A18 ne glisse pas d'un cran |
| `src/legacy/App.jsx` | **2+/2−**, 22593 lignes avant comme après : l'import étendu SUR PLACE (`…,geldMeldung}`) et l'avis posé en fin de la ligne existante |
| `src/i18n.auto.js` | **+5** : 1 clef × 5 blocs, union complète (fr, en, tr, pl, ro) |
| banc neuf + 93 voisins | **94 fichiers / 1829 essais rc=0**, banc du lot ET banc A18 retouché tous deux dedans |
| dérive d'arbre | aucune |

**LA RETOUCHE D'UN BANC EXISTANT — jugée, et acceptée.**
`sim5-a18-rechnungsausgang-v3-import.test.js` est retouché **1+/1−** (489
lignes avant comme après), clause ⑫ :

    −  .toContain('{leseWorkbook,parseRegister,zeitraumMeldung}=await import("../lib/excel.js")')
    +  .toMatch(/\{leseWorkbook,parseRegister,zeitraumMeldung[,}].*=await import\("\.\.\/lib\/excel\.js"\)/)

Ce qui emporte l'accord est le MESSAGE DE LA CLAUSE ELLE-MÊME : « 17257 —
l'import du lecteur, ÉTENDU SUR PLACE ». Ce qu'elle garde déclarativement est
le LIEU et l'extension en place, pas la composition de la liste de
destructuration — l'ancien `toContain` n'épinglait cette composition que par
effet de bord, en épinglant l'accolade fermante. Détendre vers `[,}]` est donc
une GÉNÉRALISATION vers ce que la clause garde vraiment ; et épingler
`geldMeldung` nommément ne ferait que reporter la même collision sur le
prochain lot qui étend cet import.

**Les deux autres gardes sont intactes — vérifié par cette session, pas cru
sur parole** : `expect(APP.split("\n").length).toBe(22594)` (= 22593 lignes +
saut final, cohérent avec le lot ①) ; la ligne 17263 n'a PAS été retouchée et
reste tenue par une regex ANCRÉE EN FIN DE LIGNE sur
`;const zm=zeitraumMeldung(rows);if(zm)toast(zm,"warn");}$` — l'insertion du
`gm` passe par son `.*` sans desserrer la queue ; et `zeitraumMeldung` reste à
EXACTEMENT 2 occurrences dans la coque.

**Réserve consignée, non bloquante** : le `.*` est plus large que nécessaire.
`[,}][^}]*\}=await import\(` aurait admis n'importe quelle composition tout en
épinglant que la destructuration se ferme IMMÉDIATEMENT avant `=await import`.
L'écart est réel mais petit — la clause ne peut matcher qu'à l'intérieur de la
seule ligne `l[17256]` — et le corriger coûte plus qu'il ne rapporte. Si la
coordination veut resserrer, la forme ci-dessus est prête.

Ce qui emporte l'accord au fond : **le lot ne l'a pas fait en silence**. Son
RENDU l'intitule « DÉCISION MAISON à rendre », explique que les deux bancs ne
pouvaient pas tenir ensemble puisque A18 épinglait l'accolade qu'A18 avait
elle-même étendue, et conclut « Aucun assouplissement silencieux ailleurs ».
Un banc existant retouché est un signal — mais un signal déclaré, raisonné et
escaladé n'est pas une faute. Le rouge aurait été la même retouche sans un mot.

---

## ⑤b `t10-lnw-grid-banc` — tête `b286f43ab` — **BON POUR TRAIN**

Derrière 0 / devant 1. **Un fichier, 88 lignes, banc seul, aucun fichier de
production touché.** `merge-tree` rc=0.

Le lot compare la GRID 4×6 écrite à la main de
`src/modules/lohn/nachweisPdf.js:75-80` (13 codes officiels + 11 cases de
temps = 24 cases, vérifié) au `FUNKTIONS_KATALOG` de `src/lib/funktionen.js`.
Les deux listes concordent : rien à réparer, c'est une GARDE.

**LA CONTRE-ÉPREUVE, REFAITE PAR CETTE SESSION.** Un banc de garde tout-vert
ne vaut que s'il discrimine ; le RENDU l'affirmait, je l'ai mesuré. Pour ne
pas toucher l'arbre de la campagne, la mutation a été posée dans un ARBRE DE
TRAVAIL ISOLÉ (`git worktree add --detach`, `node_modules` en lien), retiré
après — l'arbre de la campagne est resté propre du début à la fin, vérifié à
chaque étape.

| | résultat |
|---|---|
| vert de référence (non muté) | rc=0 — **4/4** |
| `175` du gabarit → `999` | rc=1 — **2 failed / 2 passed (4)** |
| le rouge nomme-t-il le coupable ? | oui : `expected [ '999' ] to deeply equal []`, puis `le code 999 du gabarit du PDF: expected [...] to include '999'` |
| le sens inverse rougit-il ? | **non** — `175`, code du catalogue désormais absent du gabarit, sort dans `AVERTISSEMENT (pas un rouge) — codes du catalogue absents du gabarit : 175`. L'assertion qui tombe porte sur `inconnus`, pas sur `absents`. |

Le banc n'est donc pas vert à vide, et son asymétrie délibérée (ne casser que
si la GRID cite un code INCONNU, parce que l'absence inverse est le cas normal
d'une fonction de la maison posée à l'exécution par `damierGitter`) est
réelle.

Le banc ouvre par une clause témoin — « la grille se lit bien, et elle porte
des codes (sinon ce banc ne mesure rien) » — qui épingle 4 lignes, 6 cases par
ligne, des codes présents et un catalogue non vide. Et la GRID n'est pas
exportée pour le banc : elle est lue par sa seule porte publique,
`damierGitter([])`.

**Mesures** : voisinage sensible (`nachweisPdf|damierGitter|FUNKTIONS_KATALOG|funktionen.js`
plus la digue 444) → **19 passés / 1 ignoré (20 fichiers), 454 passés / 4
ignorés rc=0**.

**L'IGNORÉ EST NOMMÉ, et c'est la bonne porte fermée.** Les deux
`_orakel-ableiten.test.js` (`vt2609/welt`, `vt10f/welt`) portent
`describe.skipIf(MODUS !== "ausgleich")` et `(MODUS !== "orakel")`, commandés
par la variable d'environnement `ORAKEL_ABLEITEN`. Ce sont les harnais de
DÉRIVATION D'ORACLE — ligne 874 : `writeFileSync(ORAKEL_PFAD, …)`, ils
ÉCRIVENT l'oracle. L'interdiction de cette session est de ne jamais régénérer
un oracle : ils doivent donc rester ignorés sous un `vitest run` nu. Le lot n'y
a pas touché (numstat 0). Ce n'est pas un rouge caché ; un vérificateur pressé
ferait l'une des deux fautes — ignorer le skip, ou le lever et régénérer
l'oracle.
