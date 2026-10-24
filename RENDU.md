# TERMINÉ

# RENDU — T11-DÉCISIONS · les quatre postes du TRAIN 11

## ⚡ EN TÊTE — DEUX CHOSES, DANS CET ORDRE

### ⓐ **MA DÉCISION Q1 EST RENVERSÉE PAR WILFRID, ET IL AVAIT RAISON**

> **« Le Material aussi : lecture seule. »**

`material` **reste en lecture seule** pour le Teamleiter. Mon commit `12b30f83e` le lui
rendait, au motif qu'un ordre nommé bat une règle générale — la doctrine est réelle, mais
**ma prémisse était fausse : l'ordre du 24.10 nommait les DEUX Bereiche**, et la preuve
était **dans la ligne même que mon commit a effacée** (`roles.js:930` : le Material est
« le second exemple que Wilfrid lit à l'écran, **grisé à côté de l'Einsatztabelle** »).
Vérifié à la source avant d'accepter le reproche. **Chapitre ①** : l'état rendu, la leçon,
et la cause racine réparée sur la ligne elle-même pour que la question ne se repose plus.

### ⓑ LA TROISIÈME RE-VISÉE DE Q3 EST **POSÉE ET MESURÉE** : « TOUT LE LOHN, ET ÉCRIRE »

> **⚠ POUR LA COORDINATION — UNE PRÉMISSE À CORRIGER AVANT LE TRAIN, ET LE CANAL DIRECT
> EST FERMÉ.** Le message qui m'a transmis le renversement de Q1 se terminait par : « ta
> Q3 (*inclut le Lohn*, **lecture seule**) n'est pas concernée par ce renversement. Elle
> tient. » **Elle ne tient plus** : Wilfrid l'a dépassée **deux fois dans la même heure**,
> par d2 (« il doit avoir tout les acces pour l lohn ») et **de sa propre main**
> (« accès à tout dans le Lohn. Il doit même pouvoir écrire »). L'état posé est celui
> décrit juste en dessous — **écriture comprise, `loehne` comprise**. `800273a81` est
> remplacé et la correction `zielErreichbar` qu'il portait est **retirée** (sa cause a
> disparu). **Ne pas revenir à la lecture seule au train.**
>
> J'ai tenté de le dire par `send_message` : refusé (`elevated_session_untrusted_device`),
> deux fois dans la journée. **Ce RENDU et ce push sont donc mon seul canal.**

**L'ordre nominatif de Wilfrid**, relayé par d2 le 24.10 : *« non le lohn il doit ecrire
egalement il doit avoir tout les acces pour l lohn »* — et de sa propre main dans la même
heure : *« Il doit avoir accès à tout dans le Lohn. Il doit même pouvoir écrire. Mais il
doit seulement lire le Einsatzleitung, les statistiques, le carburant. »* Il l'a ensuite
borné lui-même une troisième fois : *« il ne perd aucune vue mais il lit sans pouvoir
ecrire.. il doit pouvoir voir pour coordonné »*.

**C'EST FAIT, ET C'EST MESURÉ** — commits `776bef779` (le Lohn entier) et `b97a5b5ab`
(la digue de lecture). **La re-visée « lecture seule » de `800273a81` est entièrement
remplacée**, et la correction qu'elle avait rendue nécessaire est **retirée** parce que
l'ordre définitif en supprime la cause.

| Ce que l'ordre dit | État | Mesure |
|---|---|---|
| **toutes** les vues de la paie, **`loehne` comprise** | **OUVERTES** | **36 → 40** vues ; plus **aucune** vue du profil `lohn` ne lui manque (vérifié par différence d'ensembles) |
| les **taux horaires** | **OUVERTS** | `darfLohnsaetze("teamleiter")` = `true`, **dérivé** de `loehne` — une seule autorité pour l'écran **et** le réseau |
| **écrire** la paie | **OUVERT** | les **5** domaines : `lohn`, `lohn_abzuege`, `lohn_export`, `abschluss`, `buero` — **la liste réelle de la matrice**, pas une liste à côté |
| alignement sur le périmètre du profil `lohn` | **VÉRIFIÉ** | le seul domaine que `lohn` écrit et lui non est **`abwesenheit`** — qui n'est **pas** la paie (métier verwaltung / unterkunft / lohn, retiré par le hotfix du matin) : la règle générale y tient, comme demandé |
| la règle générale « voir sans écrire » **ailleurs** | **TIENT** | **20** domaines fermés, **chacun avec la vue qui reste ouverte en face** ; et ce qu'il écrit est **exactement** les **31** domaines que des **ordres nomment** — `51 = 31 + 20`, sans trou |

**⚠ CE QUI N'EST PAS À MOI, ET QUI EST CHIFFRÉ LIGNE PAR LIGNE : une MIGRATION SQL.** Les
écrans s'ouvrent, **le réseau refuserait** : le rôle `teamleiter` n'a ni `lohn.select`, ni
`lohnsatz.select`, ni `lohn.write`, ni `abschluss.write`, ni `lohnklaerung.antworten`, et
le semis `app_state_bereich_standard` manque de **5 lignes** (le banc `l15` ⑥ le dit).
**Le SQL est un interdit de ce lot** → chapitre ⑤, § *LA DETTE*, prêt à écrire pour POSE.
La dette est **déclarée au banc** (`WARTET_AUF_MIGRATION`), pas laissée tacite.

Et **quatre** rouges d'artefact de pose (non plus deux), chiffrés au chapitre ⑤ — ils
restent au train, comme prévu.

---

Branche **`t11-decisions`** · base **`fonte-deux-lignees` `5ab6564b2`** (le lot teamleiter
y est déjà absorbé) · **TÊTE = `b97a5b5ab`**, le commit qui porte ce RENDU.

**LES QUATRE POSTES SONT COUVERTS**, et **DEUX** s'y sont ajoutés en cours de route : Wilfrid
a renversé la décision Q3 par un second ordre du même jour, puis l'a élargi et borné par un
troisième. Six commits de code, poussés au fur et à mesure :

| Poste | Commit | État |
|---|---|---|
| ① Q1 — `material` | `12b30f83e` **puis RENVERSÉ** | **RENDU À LA LECTURE SEULE** sur confirmation de Wilfrid — ma prémisse était fausse ; cause racine réparée à `roles.js:930` |
| ② Q3 — exception « écart de paie » | `e4ca7822d` | **FAIT**, mesuré — et **une divergence trouvée**, non corrigée, portée ci-dessous |
| ③ Vocabulaire « Unterkunft-EL-Marke » | `f5bb101b5` | **FAIT**, les occurrences divergeaient |
| ④ Wortlaut #18 | ce document | **INTROUVABLE** — fouille exhaustive livrée, 4 candidats proches, oui/non attendu |
| ⑤ **Q3 RE-VISÉE DEUX FOIS** — « tout le Lohn, et écrire » | `800273a81` puis `776bef779` | **FAIT**, mesuré — **une dette SQL chiffrée pour POSE**, et **quatre rouges d'artefact de pose** chiffrés pour la coordination |
| ⑥ **La quatrième phrase** — « il ne perd aucune vue » | la tête | **FAIT**, **0 ligne de code** : Wilfrid a tranché, et la décision est désormais **tenue par un banc** |

**BANC NOMMÉ, NEUF : `src/__tests__/sim5-t11-decisions.test.js` — 29 clauses, 29 vertes.**
Il porte six chapitres : ① Q1 · ② la conséquence dérivée · ③ Q3 · ④ la divergence ·
⑤ « tout le Lohn, et écrire » · ⑥ « il ne perd aucune vue, mais il lit sans écrire ».
Aucune suite complète jouée (interdit tenu) ; les familles touchées l'ont été, et **chaque
rouge qui reste a sa contre-épreuve**.

**⚠ CE QUI ATTEND QUELQU'UN D'AUTRE, ET QUI EST CHIFFRÉ** : une **migration SQL**
(interdite à ce lot) sans laquelle la décision ⑤ n'est vivante qu'à l'écran, et la
**régénération de deux artefacts de pose**. Chapitre ⑤. **Rien d'autre n'est en suspens de
ma part** — la question que le chapitre ⑤ posait est tranchée au chapitre ⑥.

---

## ① Q1 — **RENVERSÉE PAR WILFRID** : `material` RESTE EN LECTURE SEULE

> **« Le Material aussi : lecture seule. »** — Wilfrid, 24.10, par la coordination.

**MA DÉCISION Q1 ÉTAIT FAUSSE, ET LA PREUVE ÉTAIT DANS LA LIGNE QUE MON COMMIT A
EFFACÉE.** Je l'écris en tête de ce chapitre parce que c'est la chose utile à retenir du
poste, bien plus que le code.

**CE QUE J'AVAIS POSÉ, ET SUR QUOI.** `12b30f83e` rendait `material` au Teamleiter, au
motif qu'un **ordre nommé bat une règle générale** : le Wortlaut du 19.07
(`roles.js:924-927`) **nomme** le Teamleiter titulaire du geste, tandis que le hotfix du
24.10 posait une **règle générale** (« tout ce qui n'est pas de son travail il doit lire
uniquement »). La doctrine est réelle, et le 24.10 l'applique lui-même trois fois
(`durchfuehrung` et `zeitbefund` par la clause 226, `antraege` par la décision S30).

**LA DOCTRINE N'ÉTAIT PAS EN CAUSE — LA PRÉMISSE L'ÉTAIT.** Je tenais que l'ordre du 24.10
ne nommait **qu'un** Bereich en propre, l'Einsatztabelle. Or la **l.930 du même hotfix**
disait le contraire, mot pour mot :

> « Le Material est le metier de la Materialwirtschaft (et de l'Einsatzleitung qui le
> planifie) — **c'est le second exemple que Wilfrid lit a l'ecran, grise a cote de
> l'Einsatztabelle.** Reste un SUR-ENSEMBLE de DISPO_PLAN_SCHREIBT (l.922) […] :
> **les deux ont perdu le meme nom.** »

**Deux témoins du même ordre, à huit lignes d'intervalle, qui ne disaient pas la même
chose — et c'est précisément le second que mon commit a écrasé en posant le sien.** Le
témoin a disparu dans le geste qui plaidait contre lui. J'ai vérifié ce reproche avant de
l'accepter, à la source : `git show 12b30f83e -- src/lib/roles.js` rend la ligne supprimée
mot pour mot. **Elle est exacte.**

**POURQUOI AUCUN BANC NE POUVAIT TRANCHER.** La question était **factuelle**, pas
doctrinale : « combien de Bereiche l'ordre du 24.10 nommait-il ? ». La coordination a
cherché une trace écrite de cet ordre dans tout le dépôt (sa formulation, « lire
uniquement », dans `*.md`, `*.json`, `*.txt`) : **zéro**. L'ordre n'existait qu'en
fragments cités dans ces deux commentaires. C'est pour ça qu'il est parti à Wilfrid, et
pas à une mesure.

### LA LEÇON, écrite là où elle se relira

**Quand on remplace une ligne de décision, on lit d'abord ce qu'elle disait — elle est
parfois le seul témoin contre nous.** Une ligne de commentaire de `roles.js` n'est pas de
la décoration : dans une maison où les ordres arrivent oralement, **c'est l'archive**.

**LA CAUSE RACINE EST RÉPARÉE, et c'est la partie qui sert pour la suite.** `roles.js:930`
porte maintenant, sur la ligne elle-même : le témoignage d'origine **rendu intact**, la
re-visée qui l'avait écrasé, **la prémisse fausse et où était sa preuve**, la confirmation
de Wilfrid, et la leçon. **La prochaine fois, ça se lit là et la question ne se repose
pas.**

### L'ÉTAT POSÉ

```
src/lib/roles.js:930
  MATERIAL_SCHREIBT = ["master","chefin","einsatzleiter","material"]
```

— **la ligne du hotfix du 24.10, rendue à l'identique**, son commentaire d'origine compris.
`MATERIAL_SCHREIBT` **redevient un sur-ensemble** de `DISPO_PLAN_SCHREIBT` (`roles.js:922`),
comme la ligne le dit en toutes lettres : « les deux ont perdu le même nom ».

| Mesure | état |
|---|---|
| `darfSchreiben("material","teamleiter")` | **`false`** |
| `darfSchreiben("plan","teamleiter")` | `false` — **les deux Bereiche, la même réponse** |
| les vues `material` et `matverfolgung` | **OUVERTES** — il ne perd aucun écran |
| `unentziehbar("material")` contient `teamleiter` | non — **la case se RECOCHE** (③ du lot T10, mesuré dans l'autre sens) |
| les quatre autres profils de `material` | `chefin`, `einsatzleiter`, `master`, `material` — **aucun n'a bougé** |

### CE QUE DEVIENT MON BANC — rien n'est supprimé, et deux clauses y gagnent

**Le chapitre ① garde ses cinq clauses**, chacune avec un commentaire daté qui dit **ce
qu'elle exigeait avant et pourquoi elle a changé de verdict** — pour qu'un lecteur de
l'année prochaine ne croie pas lire une clause écrite d'un trait.

| Clause | Sort |
|---|---|
| la liste du domaine | **verdict basculé** — c'est la liste du hotfix |
| les deux Bereiche | **verdict basculé**, et c'est le fond : **une** réponse pour **deux** Bereiche |
| **« il ne perd aucune VUE »** | **INCHANGÉE** — elle tenait le bon bord des deux côtés de la décision |
| personne d'autre ne gagne ni ne perd | **inchangée** dans son intention |
| **la case reste PARAMÉTRABLE** | **verdict basculé, ET LA CLAUSE Y GAGNE** : elle prouvait qu'un défaut **ouvert** se décoche, elle prouve maintenant qu'un défaut **fermé** se **recoche** — ce qui est le sens utile du volet ③ du lot T10 |

### LA CONSÉQUENCE DÉRIVÉE EST CONSERVÉE — et c'est la meilleure prise du lot

Elle survit au renversement, parce qu'elle ne portait pas sur le verdict mais sur le
**mécanisme**. Le droit d'écrire au fil de chantier de la Disposition **n'est écrit nulle
part** : il se **déduit**.

```
src/modules/chat/logic.js:417     DISPO_CHAT_BEREICHE = ["plan", "material"]
src/modules/chat/logic.js:419-423 → DISPO_CHAT_BEREICHE.some(b => darfSchreiben(b, drole, …))
```

C'est un **`.some`** — une **UNION**. Le lot T10 l'avait rapporté sans le mesurer ; ce banc
le mesure. **Conséquence de la décision de Wilfrid :** le hotfix retire au Teamleiter **les
deux** Bereiche, une union de deux faux est fausse, **le fil se ferme pour lui**. Or le
Wortlaut du fil **NOMME TROIS profils** — « einsatzleiter, material, **teamleiter** » —
et **deux** y sont.

**LE BANC NOMME LE TROISIÈME** (chapitre ②, clause 2 : « des TROIS profils que le Wortlaut
nomme au fil, DEUX y sont — et voici le troisième »), pour que personne n'ait à le
redécouvrir. **Je n'ai rien posé pour le rouvrir**, et les deux façons de le faire sont
**mesurées et chiffrées** :

* **passer l'union en intersection** → le profil **`material`**, qui n'a pas `plan`,
  **perdrait son propre fil**. Mesuré : `every(...)` rend `false` pour `material` ;
* **nommer le Teamleiter en exception dans `chat/logic.js`** → la **seconde autorité sur la
  même question** que ce fichier s'interdit depuis le n°319 (`logic.js:401-407`).

**Il se rouvrirait PAR LA MATRICE, sans une ligne de code** : l'Administrator recoche **un**
des deux Bereiche, et le fil revient — mesuré dans les deux sens (clause 5 du chapitre ②).
**La coordination porte le point à Wilfrid séparément.** Ma mesure est ce qui rend la
question posable.

### Les clauses rendues à leur état du socle

| Fichier | Sort |
|---|---|
| `src/__tests__/sim5-teamleiter-nur-lesen.test.js` | `material` revient de `EIGEN` à `NUR_LESEN` — **6 + 26 = 32**, la somme ne bouge pas, et la vue `material` est mesurée comme ouverte |
| `src/modules/material/__tests__/agenten-axe-r11-a13-….test.js` | **rendu au socle** (`git checkout`) |
| `src/modules/verwaltung/__tests__/agenten-szenario-s83-….test.js` | **rendu au socle** |
| `src/modules/chat/__tests__/agenten-bauB-dispo-faden.test.jsx` | **rendu au socle** — le fil reste fermé |
| `src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js` | **rendu au socle** |
| `src/lib/__tests__/agenten-bau7-die-matrix-….test.js` · `agenten-bauB-lohn-bereiche-….test.js` | `AVANT.material` rendu — **les deux gardes d'invariant retrouvent leur sens** |
| `src/__tests__/sim5-t11-decisions.test.js` chapitres ①, ② et ⑥ | verdicts basculés, **commentaires datés** disant l'avant et le pourquoi |

**CE QUE LA POSE AVAIT MESURÉ SUR `12b30f83e`, et que je reprends ici parce que c'est le
coût réel de mon erreur** : il faisait rougir **cinq gardes d'invariant** (« aucun domaine
préexistant n'a bougé d'un profil ») — `agenten-bauB-lohn-bereiche` ④,
`agenten-bau7-die-matrix`, `profile` ⑦, `banc-spielen` (30 au lieu de 28), `josan-v2-001` ⑥.
**Après le renversement, elles sont vertes** : `banc-spielen` + les cinq bancs rendus au
socle → **242/242** ; `bau7` + `bauB` → verts ; `kontrollen` ⑤ a disparu de mes rouges.

### Ce qui n'est PAS concerné par ce renversement

**Q3 et les deux re-visées du Lohn tiennent.** Elles reposent sur des ordres **écrits et
relus** — l'exception du Lohn est nommée dans le hotfix lui-même (« exception faite pour le
lohn »), et Wilfrid l'a confirmée deux fois le même jour, dont une de sa propre main dans
cette conversation. Aucune de leurs clauses ne bouge.

---

## ② Q3 — L'EXCEPTION « ÉCART DE PAIE », AUX DEUX BORDS

**CE QUE J'AI IMPLÉMENTÉ : zéro ligne de droit neuve — et c'est la mesure du § ② du lot
T10 suivie à la lettre.** L'exception **vit déjà**, par un **ordre nommé**, et dans **une
seule liste** :

```
src/modules/zeitbefund/logic.js:233       GESEHEN_ROLLEN = ["chefin","teamleiter","master"]
src/modules/zeitbefund/abrechnung.js:95   BLICK_ROLLEN   = [...GESEHEN_ROLLEN]   ← DÉRIVÉE, pas retapée
src/modules/zeitbefund/logic.js:257-259   gesehenFehler(rolle)
src/modules/zeitbefund/abrechnung.js:266-270  blickRolleFehler(rolle)
```

Lui écrire une **seconde** liste « Lohn-Ausnahme » serait exactement la faute que
`roles.js` nomme au § 14.2 — « deux listes de droits finissent toujours par diverger ».
Le banc pose donc les **deux bords** de l'exception, pour qu'elle ne s'élargisse ni ne se
referme sans qu'on le voie.

> **⚠ LE BORD « LECTURE » A ÉTÉ RENVERSÉ LE MÊME JOUR**, par le second ordre de Wilfrid
> (« inclut le Lohn ») : le Teamleiter **LIT** désormais la paie. Le chapitre ⑤ tient cette
> mesure. Ce qui suit est l'état **au moment de Q3** ; le barrage d'**ÉCRITURE**, lui, n'a
> pas bougé d'un nom depuis.

### BORD FERMÉ — le Lohn généraliste, ni écrit ni lu (mesuré, inchangé)

| Porte | Mesure | Verdict |
|---|---|---|
| écriture, 5 domaines (`lohn` 1436, `lohn_abzuege` 1437, `lohn_export` 1438, `abschluss` 1142, `buero` 1250) | le teamleiter n'est au `standard` d'aucun | fermé |
| lecture, 4 vues (`lohn`, `lohnauto`, `lohnmonat`, `loehne`) | absentes de `DISPO_ALLOW.teamleiter` | fermé |
| taux horaires | `darfLohnsaetze("teamleiter")` = `false` | fermé |

### BORD OUVERT — le regard du Wortlaut 222, et rien de plus

> « quand il s'eloigne de ce que le systeme propose.. il doit pouvoir s'expliquer **sous
> l'oeil attentif du geschaftfuhrer , teamleiter et l'admin** » — Wortlaut 222

| Mesure | Résultat |
|---|---|
| `gesehenFehler("teamleiter")` / `blickRolleFehler("teamleiter")` | `""` — il peut viser |
| les mêmes pour `lohn`, `lnb`, `einsatzleiter`, `verwaltung`, `qm` | refus — **le Lohn-Manager ne se vise pas lui-même**, c'est tout le sens de 222 |
| `blickStand` avec 2 marques sur 3 | `offen: ["teamleiter"]`, `vollstaendig: false` |
| `blickStand` avec 3 marques sur 3 | `vollstaendig: true`, `offen: []` |
| l'écran de l'exception (`ENTSCHEIDUNG_REGELN`, règle `lohn_abrechnung_ungesehen`) | `ziel: "durchfuehrung"` — **la seule vue où les trois regards se retrouvent** ; `schwere: "orange"`, le regard ne bloque pas la paie |

### LA BORNE — regarder n'est pas abrechnen

`ABRECHNUNG_ROLLEN` = `["lohn","chefin","master"]`, sans lui ; `abrechnungRolleFehler("teamleiter")`
refuse. Et **libérer une Ist-Zeit** lui est refusé aussi (`IST_FREIGABE_ROLLEN`, décision
du 02.10). **Décompter une paie reste hors de sa main.**

### ⚠ LA DIVERGENCE QUE LA MESURE A TROUVÉE — deux gardes pour un seul regard

Le regard de 222 a **deux** gardes, et **elles peuvent se contredire** :

* **qui peut viser** : `GESEHEN_ROLLEN` — **en dur**, et `blickStand` compte la clôture dessus ;
* **qui peut pousser la porte** : `torWache("zeitbefund")` (`zeitbefund/repository.js:1341`),
  donc la **matrice** et sa surcharge vivante.

Or le lot T10 (③) a rendu la case du Teamleiter **décochable**, par ordre de Wilfrid
(« rends ce tableau parametrable pour le teamleiter »). **Mesure, avec la surcharge
`{ zeitbefund: <standard sans teamleiter> }` :**

```
schreibRechteFehler("zeitbefund", sans)      → null          ← la saisie est RECEVABLE
gesehenFehler("teamleiter")                  → ""            ← la clause 226 le nomme TOUJOURS
torWache("zeitbefund")("korrekturAlsGelesen")
   → "Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Zeiterfassung“ nicht schreiben"
blickStand({chefin, master})                 → offen ["teamleiter"], vollstaendig false
```

**CONSÉQUENCE : son regard ne peut plus se poser, et la clôture l'attend pour toujours —
l'entrée orange `lohn_abrechnung_ungesehen` NE PEUT PLUS JAMAIS SE FERMER.** C'est la
leçon du § 14.2 de `roles.js`, vivante.

**JE NE L'AI PAS CORRIGÉE, et c'est délibéré** : les deux sorties sont des **décisions**,
pas des mesures, et l'une des deux affaiblit une garde.

* **⒜** router **cette seule porte** vers un domaine de Lesequittung —
  `torWache("zeitbefund", { je: { korrekturAlsGelesen: "lesequittung" } })`. Le mécanisme
  `je` est déjà lu par le balayage (`gate-sweep.mjs:660-667`), la garde de **session**
  reste en place, et `gesehenFehler` reste le juge. Mais la marque cesse d'obéir à la
  matrice que Wilfrid vient de rendre paramétrable.
* **⒝** laisser la matrice gagner, et faire que `blickStand` n'exige que les regards qui
  **peuvent encore** viser. La clôture redevient fermable ; le Wortlaut 222 perd un œil
  dès qu'un Administrator décoche une case.

**Deux mécanismes que j'ai mesurés et écartés, pour que personne ne les re-essaie :**
déclarer `korrekturAlsGelesen` dans `nurLesen` est **refusé par le balayage** — la porte
ÉCRIT (`zusatzSchreiben`), et `gate-sweep.mjs:2777-2786` dit expressément qu'un `nurLesen`
qui écrit est une **déclaration fausse** ; et `ohneWache` n'ouvrirait aucune tolérance
(`W0` exige un appelant **de code**, jamais un écran — et le seul appelant est `App.jsx`).

**Contre-épreuve, mesurée** : décocher `zeitbefund` **n'ouvre aucun Lohn** au Teamleiter —
les 5 domaines et les 4 vues restent fermés. Le barrage ne profite pas de la divergence.

> **→ POUR d2 : ⒜ ou ⒝ ? Le jour du verdict, la clause ④ du banc se re-vise 1:1.**

---

## ③ VOCABULAIRE — « Unterkunft-EL-Marke », un seul mot pour un seul fait

**IL Y AVAIT BIEN DIVERGENCE, et le grep la chiffre.** Hors `dist/` (ignoré par git) :

| Terme | avant | après |
|---|---|---|
| `Unterkunft-Berechtigung` | **14** occurrences / **3** fichiers | **1** / **1** (le commentaire du banc qui **nomme** l'ancien mot pour expliquer la bascule) |
| `Unterkunft-EL-Marke` | **12** occurrences / **2** fichiers | **22** / **4** |

**LES DEUX VOIX QUI SE CONTREDISAIENT :**

* le **REGISTRE** disait « Unterkunft-EL-Marke gesetzt / entfernt »
  (`src/modules/verlauf/aktionen.js:1146-1147`) ;
* le **TOAST** du Wochenplan disait « Unterkunft-Berechtigung gesetzt ✓ / entfernt »
  (`src/legacy/App.jsx:10872`).

Le journal contre l'écran, pour **un seul fait** — et cinq traductions de chacun.
**Le motif du registre l'emporte**, comme décidé.

**TROIS TOUCHES, DISCIPLINE 1:1 TENUE :**

| Fichier | Touche |
|---|---|
| `src/legacy/App.jsx:10872` | **DEUX REMPLACEMENTS PURS** de chaîne, rien d'autre : `tt("Unterkunft-Berechtigung entfernt")` → `tt("Unterkunft-EL-Marke entfernt")` ; `tt("Unterkunft-Berechtigung gesetzt ✓")` → `tt("Unterkunft-EL-Marke gesetzt ✓")` |
| `src/i18n.auto.js` | **+5 lignes** : la clef neuve `"Unterkunft-EL-Marke gesetzt ✓"` dans les **cinq** langues, posée juste après sa sœur sans coche (fr/en/tr/pl/ro) · **−10 lignes** : les deux clefs `Unterkunft-Berechtigung …` devenues orphelines, retirées des cinq blocs |
| `src/__tests__/sim5-unterkunft-el-prime.test.js` | `NEUE_WORTE` : clause re-visée 1:1 |

**UNE SEULE clef neuve était nécessaire** : `"Unterkunft-EL-Marke entfernt"` existait
**déjà** dans les cinq langues (le registre l'avait fait traduire). La coche « ✓ » du
toast est **gardée** — c'est la convention des toasts de réussite de la maison, et la
retirer aurait fait de la cohérence de vocabulaire une régression d'écran.

**Bancs joués :** `sim5-unterkunft-el-prime`, `i18n.coverage`, `i18n.doublons`,
`i18n.logik` (4 fichiers / **28 clauses, vertes**) · `src/modules/verlauf/__tests__` +
`src/modules/unterkunft/__tests__` (117 fichiers / 1464 clauses) → **1463 vertes**.
`eslint` : 0.

### ⚠ UN ROUGE HÉRITÉ, MESURÉ, ET QUI N'EST PAS LE MIEN

`src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js`,
clause « ② CHAQUE code émis par le dépôt a son libellé allemand », échoue sur
**`weg_toleranz_gespeichert`** — code émis par `src/modules/kraftstoff/repository.js`,
sans entrée dans `AKTION_LABEL` (`modules/verlauf/aktionen.js`).

**CONTRE-ÉPREUVE FAITE, pas supposée** : mes trois fichiers remis de côté
(`git stash` de `App.jsx`, `i18n.auto.js`, le banc el-prime), le banc rejoué →
**même rouge, 1 échec / 8 verts**. Il est donc rouge **sur la base**, avant moi.
Ni mon fichier ni ma mission (c'est de la matière **FAKT / weg-toleranz**) — je ne le
corrige pas et je ne le cache pas. **Une ligne dans `AKTION_LABEL` le fermerait.**

---

## ④ WORTLAUT #18 — INTROUVABLE. LA FOUILLE, EXHAUSTIVE.

**CE QUE J'AI ÉTABLI D'ABORD : d'où vient le « #18 ».** Il n'apparaît, dans toute la
mémoire du dépôt, qu'à **deux** endroits, et **aucun des deux ne le cite** :

1. le sujet du commit **`93ead8cc4`** — « SIM5 train-8-fonte : mesure #17 écrans restants
   + **#18/Lohn** inventaire » — qui livre `docs/RENDUS/ecrans-17-lohn-18-24-10.md`
   (branche `origin/rendu-ecrans-lohn`). Ce rendu dit lui-même, l.102 : « **Je n'ai pas le
   Wortlaut exact du #18** », et l.142 : « Wortlaut exact de #18 introuvable ».
2. l'addendum 15h00 de **`dbfd462e7`** (`ORDRES-D2.md:151`) : « implémente Q1 + Q3 +
   cohérence vocabulaire + **recherche du Wortlaut #18** ».

**Vérifié deux fois** : dans **toutes** les versions de `ORDRES-D2.md` (8 révisions relues
une à une), `#18` n'apparaît **que** dans cette ligne-là ; et `git log --all -S'Wortlaut #18'`
ne rend **qu'un seul commit** dans toute la mémoire du dépôt — `dbfd462e7`, l'ordre
lui-même. **Le « #18 » et les « 18 points » n'ont donc JAMAIS été écrits dans le dépôt** :
la numérotation vient d'un message de Wilfrid resté hors dépôt. C'est le fait le plus
utile de cette fouille — il n'y a rien à retrouver *ici*, il n'y a qu'un mot à demander.

### LES ENDROITS FOUILLÉS — liste exhaustive

| Où | Comment | Résultat |
|---|---|---|
| **`docs/AUTOPILOT/` — les digues `wortlaut-N`** | relevé de **tous** les noms de digue du dépôt (`src/`, `docs/`, `scripts/`) | **59 digues**, de `wortlaut-8` à `wortlaut-555`. **`wortlaut-18` n'existe pas.** Voisines immédiates : **`wortlaut-8`** et **`wortlaut-124`**. `wortlaut-444` **non touchée** (interdit tenu) |
| **tous les numéros de Wortlaut cités** | extraction de `wortlaut[ -]?#?N` sur `src/` + `docs/` | la série va de 4 à 555 ; **tous les « 18 » captés sont « Wortlaut 18.07 », une DATE**, pas un numéro (20 occurrences, voir candidat ① plus bas) |
| **`docs/ANFORDERUNGEN-WORTLAUT.md`** (le registre, 9 631 l.) | structure relue ; le registre est organisé **par DATE**, pas par numéro ; recherche de `clause 18` | **aucune** « clause 18 » / « Wortlaut 18 » numérotée |
| **`roles.js`** | `#18`, `Wortlaut 18`, `18.07` | 6 occurrences, **toutes `18.07`** (l.4, 16, 201, 224, 324, 876) — la décision du 18 juillet, pas un #18 |
| **arbre de travail entier** (hors `node_modules`, `.git`, `dist`) | `grep -rn "#18\b"` | **6 hits, aucun pertinent** : `DEF:VT2609#18` (`HERITAGE-LAUF-4.json:14516`) et des ancres d'écran `jw.inp sm#18` (`LISTEN-512`) |
| **`DEF:VT2609#17` / `#18`** | entrées relues en entier | **défauts d'INSTRUMENT de test**, écartés (`motif.code: "instrument"`) : #17 = faux vert de `rz-ks-freigabe` ; #18 = le helper `klick()` cliquait `div.rowbtns`. **Rien à voir avec le Lohn ni avec un Wortlaut** — confirme la mesure du lot précédent |
| **les RENDU des branches `rendu-*`** | les **7** branches (`rendu-divergenzmarken`, `rendu-ecrans-lohn`, `rendu-gate-sweep`, `rendu-jumelle2`, `rendu-plainte-ma`, `rendu-tank-rueckzahlung`, `rendu-verif`), chaque `.md` livré lu par `git show origin/<b>:<f>` | `#18` **n'apparaît que** dans `docs/RENDUS/ecrans-17-lohn-18-24-10.md` — et pour dire qu'il est introuvable |
| **`docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/`** (48 entrées) + `TRAIN-3/5/6/7/8` | `#1[78]` | **zéro** |
| **listes numérotées atteignant 18** | `^18[.)]` sur tout `docs/` + les `.md` racine | 40 hits relus ; **aucune liste de 18 points dont le 18ᵉ serait le Lohn** (voir candidats ③/④) |
| **« 18 points » / « 18 Punkte » / « Punkt 18 » / « point 18 »** | tout `docs/` | **zéro** |
| **l'historique git, toutes branches** | `git log --all -S'#18'` | les **seuls** commits qui portent `#18` sont `93ead8cc4` (l'inventaire) et `dbfd462e7` (l'ordre de d2) ; le reste est faux positif (`A#17/#18` de BUGS-947, `nr 18`, `A17+A18`) |
| **l'historique git, la chaîne exacte** | `git log --all -S'Wortlaut #18'` | **UN SEUL commit dans toute la mémoire du dépôt : `dbfd462e7`** — l'ordre de d2 lui-même. La chaîne n'est jamais entrée autrement |
| **l'historique git, les six autres tournures** | `git log --all -S` sur `wortlaut-18`, `Wortlaut 18 `, `18 points`, `18 Punkte`, `Punkt 18`, `point 18` (passe de fond, terminée après la première livraison) | **`wortlaut-18` : ZÉRO commit, jamais, sur aucune branche.** Les autres ne rendent que mon propre RENDU et des faux positifs (`Wortlaut 18.07`, la « dette du Wortlaut 18 → 9 », `A17+A18`) |
| **les 426 têtes de branches distantes** | `git grep` de `Wortlaut #18`, `wortlaut-18`, `Wortlaut 18 ` sur **toutes** les têtes | **deux** fichiers seulement : `ORDRES-D2.md` (l'ordre) et `docs/AUTOPILOT/PHASE-P/RAPPORT-P5-30-09.md:119` **sur 55 têtes** — et là c'est un **COMPTE**, pas un identifiant : « **dette du Wortlaut 18 → 9** », la dette de couverture qui passe de 18 à 9. Je le nomme pour que personne ne le prenne pour le #18 |
| **`docs/TEST-ULTIME/WORTLAUT-COVERAGE.md`** (le registre de couverture) | relevé de **tous** les identifiants `**Wortlaut N**` qu'il porte | la maison identifie un Wortlaut soit par **DATE**, soit par **NUMÉRO** : `17.07`, `18.07`, `22`, `24.07`, `40`, `124`, `155`, `160`, `161`. **Aucun « Wortlaut 18 » numéroté** |

### LES QUATRE CANDIDATS PROCHES — pour que Wilfrid n'ait qu'à dire oui ou non

**① LE WORTLAUT DU 18.07.2026 — le plus probable, et de loin.**
`docs/ANFORDERUNGEN-WORTLAUT.md:100`, section **« Décisions tranchées (18.07.2026) »**.
C'est le **seul « 18 »** que la maison nomme dans son propre vocabulaire : le code le cite
**20 fois** comme « **Wortlaut 18.07** » (`bestaetigung/rueck.js:11`, `material/logic.js:21`,
`notifications/ereignisse.js:318`, `koordination/__tests__/bereiche.test.js:2`, `roles.js:201`…).
Il contient les décisions sur les **trois nouveaux profils** (dont le **Teamleiter**), le
transfert net Fuhrpark↔Kraftstoff, les Tankbelege, les PSA chez la Verwaltung, les
notifications dynamiques. Le registre de couverture le porte comme une **entrée de
Wortlaut à part entière** (`docs/TEST-ULTIME/WORTLAUT-COVERAGE.md:744`).

**ET LA COÏNCIDENCE QUI REND CE CANDIDAT TENTANT : « Wortlaut 17.07 » ET « Wortlaut 18.07 »
existent TOUS LES DEUX** comme entrées datées du registre — ce qui collerait exactement à
« #17 » et « #18 ».
**MAIS JE L'AI MESURÉE, ET ELLE NE TIENT PAS SUR LE CONTENU** : la section du 18.07
(`ANFORDERUNGEN-WORTLAUT.md:100-188`) contient **ZÉRO** occurrence de « Lohn », « paie »,
« Gehalt » ou « Stundenlohn` — or le « #18 » de l'inventaire est **le Lohn** ; et la
section du 17.07 n'est pas une dictée d'**écrans**. **La correspondance est numérique,
pas sémantique** — c'est le seul endroit de cette fouille où j'aurais pu me payer d'un
faux vert, et je préfère le dire.
**Si « #18 » voulait dire « le Wortlaut du 18 », c'est celui-là — et il est entier dans le
dépôt.** → **oui / non ?**

**② `wortlaut-8`** — la digue au numéro le plus bas du dépôt, si « #18 » était une
coquille pour « #8 ». La suivante est `wortlaut-124` : **il n'y a aucune digue entre 8 et 124**.
→ **oui / non ?**

**③ « Grand scénario n°18 — Fonction multi-profils »** — `ANFORDERUNGEN-WORTLAUT.md:3234`,
item **23.** de la dictée du 09.08.2026. C'est le **seul « n°18 »** que Wilfrid ait
lui-même numéroté. Son sujet : le compte MULTI-01 (Fuhrpark + Kraftstoff) qui change de
profil sans logout. **Ce n'est pas du Lohn** — mais c'est bien un « n°18 », et le « QM + 2
autres » que le lot précédent n'a pas su rattacher pour **#17** ressemble à du
**multi-profils**. → **oui / non ?**

**④ « Grand scénario n°15 — Lohn complet »** — `ANFORDERUNGEN-WORTLAUT.md:3178`, item
**20.** de la même dictée. C'est **le seul item numéroté de tout le dépôt dont le sujet
soit le Lohn**. Si le « #18 » désignait le **rang dans la liste** et non le n° du scénario,
le 18ᵉ item est « Grand scénario n°13 — **Statistik réel** » (l.3119) — pas le Lohn ; mais
le **Lohn** de cette liste, lui, est à l'item 20 / scénario n°15. → **oui / non ?**

### CE QUE JE N'AI PAS FAIT, ET QUI RESTE OUVERT

Je n'ai **pas** inventé de contenu pour ce Wortlaut, et je n'ai **rien mesuré sur son
compte**. Si Wilfrid en donne le texte (ou dit « c'est le ①/②/③/④ »), la mesure Lohn
correspondante tient en une passe : l'inventaire du reste `src/modules/lohn/` est déjà fait
par le lot précédent (`docs/RENDUS/ecrans-17-lohn-18-24-10.md`, § ②), il ne manque que la
règle contre laquelle le mesurer.

---

## ⑤ Q3 RE-VISÉE DEUX FOIS — « TOUT LE LOHN, ET ÉCRIRE »

**LES DEUX ORDRES, le même jour, sur le même profil.** Le premier (« on a changé de team
leader… donc maintenant, inclut le Lohn ») renversait le bord **LECTURE** de la décision
Q3 du matin. Le second l'a élargi et **l'a tranché lui-même**, mot pour mot :

> « Il doit avoir accès à **tout** dans le Lohn. Il doit même **pouvoir écrire**. Mais il
> doit **seulement lire** le Einsatzleitung, les statistiques, le carburant. »

C'est **cette** version qui est posée. L'état intermédiaire (lecture seule, sans les taux
horaires) a vécu le temps d'un commit, `800273a81` : il est **entièrement remplacé**, et
la correction qu'il avait rendue nécessaire est **retirée** (§ ci-dessous), parce que
l'ordre définitif en **supprime la cause**.

**DEUX FAITS MESURÉS ONT CADRÉ L'ÉCRITURE**, et ils resserviront :

* **l'écriture était déjà paramétrable sans code** — le lot T10 (③) a rendu la case du
  Teamleiter décochable ; **la lecture ne l'est pas** : `ansichtenVon` lit `DISPO_ALLOW`
  en dur (`roles.js:570`), sans aucune surcharge. Un droit d'écriture coché sans la vue
  donne un **écran vide** : les deux bords doivent donc s'ouvrir ensemble, et c'est ce qui
  est fait ;
* **les droits sont au PROFIL, pas à la personne.** Le changement de titulaire est le
  **motif** de l'ordre, pas sa **portée** : ce qui s'ouvre s'ouvre à tout futur
  Teamleiter. Mesuré au banc ⑤, pas supposé.

### CE QUI EST OUVERT, CE QUI RESTE FERMÉ — bord par bord

| | Mesure | avant → après |
|---|---|---|
| les **quatre** vues de la paie, en LECTURE | `lohnauto`, `lohnmonat`, `lohn`, **`loehne`** entrent dans `DISPO_ALLOW.teamleiter` (`roles.js:269`) | fermées → **ouvertes** |
| les **taux horaires** | `darfLohnsaetze("teamleiter")` — **dérivé** de la vue `loehne` (`lib/lohnsaetze.js:153`), une seule autorité pour l'écran ET pour le réseau | `false` → **`true`** |
| **écrire** la paie | `SCHREIB_BEREICHE.lohn`, `.lohn_abzuege`, `.lohn_export` (`roles.js:1444-1450`) | fermés → **ouverts** |
| **fermer le mois**, **le Büro** | `SCHREIB_BEREICHE.abschluss` (`:1142`), `.buero` (`:1254`) | fermés → **ouverts** |
| nombre de vues | `DISPO_ALLOW.teamleiter` | **36 → 40**, aucune vue ne sort |
| **Einsatzleitung** — lire, pas écrire | `plan`, `bestaetigung`, `einsatz_freigabe` | fermés → **fermés** (déjà) |
| **statistiques** — lire, pas écrire | `kosten`, et la vue `rentab` ouverte | fermés → **fermés** (déjà) |
| **carburant** — lire, pas écrire | `kraftstoff`, `tankbeleg_zuordnung`, `fuhrpark`, `fahrgemeinschaft` | fermés → **fermés** (déjà) |
| les autres profils | `lohn` 20, `einsatzleiter` 33, les 12 autres | **aucun n'a bougé d'une vue** |

**LA TROISIÈME PHRASE DE L'ORDRE N'A RIEN COÛTÉ.** « Il doit seulement lire le
Einsatzleitung, les statistiques, le carburant » — c'était **déjà l'état du code** : les
huit domaines ci-dessus ne le nomment pas, et le hotfix du matin lui avait justement
retiré `plan`. La mesure est au banc ⑤ (clause `LESEN_NUR`) plutôt que dans une ligne de
code, parce qu'un fait non mesuré se perd au train suivant.

**CE QUE ÇA FAIT DANS `roles.js` : 19 lignes ajoutées, 7 retirées, en CINQ endroits** —
`:269` (les quatre vues), `:930` (Q1), `:1142` (`abschluss`), `:1254` (`buero`),
`:1444-1450` (les trois domaines de la paie). L'ordre des quatre vues est **celui du
profil `lohn` lui-même**, et elles se posent **après `durchfuehrung`** : la chaîne se lit
en entier, du Befund au Lohn-Monat. Chaque endroit porte son motif citant l'ordre.

### ⚠ LA DETTE QUI RESTE, ET QUI N'EST PAS LA MIENNE — LA MIGRATION POUR **POSE**

**Les écrans s'ouvrent ; le réseau refuserait.** `public.role_permissions` ne donne au
rôle `teamleiter` **aucune** permission de la paie. Relevé exhaustif de ses 56 permissions
serveur : `abschluss.select` y est, **`lohn.select` non**, **`lohnsatz.select` non**,
**`lohn.write` non**, **`abschluss.write` non**, **`lohnklaerung.antworten` non**.

| Permission | Ce qu'elle ouvre | Qui l'a aujourd'hui |
|---|---|---|
| `lohn.select` | **toutes** les clés `state:lohn%`, plus `state:buero*`, `state:nachweis`, `state:personalakte`, `state:verwaltung` | administrator, geschaeftsfuehrung, lohn, einsatzleiter, projektmanager, statistiker, qualitaetsmanagement |
| `lohnsatz.select` | `state:lohnsaetze` — les **taux horaires** (migration Q15, `20260903091000`) | administrator, geschaeftsfuehrung, lohn, qualitaetsmanagement |
| `lohn.write` | l'écriture des clés de la paie | administrator, geschaeftsfuehrung, lohn |
| `abschluss.write` | fermer / rouvrir le mois | administrator, geschaeftsfuehrung, lohn |
| `lohnklaerung.antworten` | répondre à une Klärung | einsatzleiter |

**Je n'écris pas cette migration : le SQL est un interdit de ce lot** (« la migration Q5 du
lot teamleiter part chez POSE, pas chez moi »). Elle est donc **chiffrée ici, prête à
écrire**, et la dette est **déclarée au banc** plutôt que laissée tacite :
`src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js` porte désormais

```js
const WARTET_AUF_MIGRATION = ["teamleiter"];   // l'écran ouvre, le serveur pas encore
```

— la vigie du réseau **reste debout** (aucun nom n'y est effacé), et le jour où POSE écrit
les cinq `insert`, c'est cette constante qui se vide. **Sans elle, la décision n'est vivante
qu'à moitié.**

**ET UN SECOND VOLET, QUE LA MESURE A TROUVÉ : le SEMIS de la matrice côté serveur.** Le
banc `src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js`
(clause ⑥, « le semis du SQL ne peut pas dériver du code ») recalcule
`public.app_state_bereich_standard` depuis `roles.js` et compare. Il est **rouge**, et il a
raison de l'être — il manque **exactement cinq lignes** :

```
abschluss|teamleiter   buero|teamleiter   lohn|teamleiter
lohn_abzuege|teamleiter   lohn_export|teamleiter
```

**C'est la jumelle de la migration `20261024120000_sim5_teamleiter_nur_lesen_standard.sql`**
(le lot T10), qui avait fait le geste inverse — un `delete` de six lignes — en disant
elle-même pourquoi : « sans ces six lignes, la porte REST continuerait de lui ouvrir ce que
l'écran lui refuse — *la porte écran n'est pas la porte réseau* (n°403) ». Le même
raisonnement s'applique en sens inverse ici. **Un `insert` de cinq lignes, pour POSE.** Et
il ne touche **pas** `app_state_bereich_override` : la case du Teamleiter reste décochable
Bereich par Bereich, parce qu'il **ne figure pas** dans `SCHREIBRECHT_UNENTZIEHBAR`
(`roles.js:1766`, resserré à `["master","chefin"]` par le hotfix du matin) — ses droits
neufs sur la paie sont donc **réglables comme les autres**, ce qui est mesuré au banc.

### LA CORRECTION DE L'ÉTAT INTERMÉDIAIRE — RETIRÉE, PARCE QUE SA CAUSE A DISPARU

Sous la lecture seule *sans les taux*, le Teamleiter devenait le premier profil à lire la
paie sans pouvoir la traiter, et le Prüfassistent lui offrait **deux boutons morts** : les
règles `vertrag_ueberschritten` et `zulage_falsch` (`lohn/pruefassistent.js:353` et `:362`)
mènent à `loehne`, qu'il n'avait pas. Le banc l'avait dit **en rouge** d'abord, puis un
prédicat pur `zielErreichbar(ziel, drole)` l'avait éteint (commit `800273a81`).

**L'ordre définitif lui donne `loehne`. Les deux cibles sont donc atteignables, et la
correction n'a plus d'objet** : la garder serait laisser du code qui ne protège rien.
`git checkout de2efe89e -- src/modules/lohn/pruefassistent.js
.../components/PruefassistentPanel.jsx .../components/LohnBereich.jsx
.../__tests__/pruefassistent.erreichbar.test.js` — vérifié : `git diff` contre la base rend
**0 ligne** sur ces quatre fichiers, et la clause ② d'origine du banc
`pruefassistent.erreichbar` (« aucune règle ne mène à une vue qu'un profil n'a pas »)
repasse **verte d'elle-même, 5/5**. *On ne contourne pas un défaut : ici l'ordre en a
supprimé la cause, et le contournement part avec elle.*

### UNE LATENCE QUI NE PREND PAS FIN — et c'est le bon résultat

Le banc X05 posait un fait : « sous la matrice standard, `lohn` n'a **PAS** de mur — le
trou de `KlaerungTab` est **LATENT** », parce que **tout** profil voyant la vue `lohn`
écrivait aussi le domaine `lohn`. L'état intermédiaire cassait ce fait (un lecteur sans
écriture) ; **l'ordre définitif le rétablit** : le Teamleiter lit ET écrit. La clause ⓪c du
banc X05 retrouve donc **son sens d'origine**, mesurée et non pas supposée — aucun lecteur
sans écriture sous la matrice standard, le mur du lot X05 reste un filet pour les
surcharges.

### Les vingt-deux clauses re-visées 1:1

| Fichier | Ce qui a été re-visé |
|---|---|
| `src/__tests__/sim5-teamleiter-nur-lesen.test.js` | les **40** vues (`toEqual` nominatif), `material` passé de NUR_LESEN à EIGEN, `LOHN_ANSICHTEN_OFFEN` (4), `LOHN_BEREICHE` **écrits**, `TAILLES.teamleiter 36 → 40`, le titre de ⑶ |
| `src/__tests__/sim5-t11-decisions.test.js` | **chapitre ⑤ neuf, 6 clauses** : les 4 vues dans l'ordre du profil `lohn`, les 5 domaines d'écriture, l'écran ET le réseau des taux ensemble, 36+4=40 sans perte, `LESEN_NUR` (8 domaines), le droit au PROFIL |
| `src/lib/__tests__/agenten-axe-r06-a2-a11-a13-….test.js` | la porte du mois **le laisse passer** (c'est la matrice qui décide) ; `loehne` compte **cinq** noms |
| `src/lib/__tests__/qm1-das-fuenfzehnte-profil.test.js` | `teamleiter: 33 → 37` **hors `SEIT_QM1`** (menu 36 → 40 ; trois de ses vues sont des ajouts de la vague QM que le filtre met de côté) |
| `src/lib/__tests__/agenten-bau7-die-matrix-gewinnt-zwei-bereiche.test.js` | `AVANT.material`, `.abschluss`, `.buero` + la liste des vues ajoutées, `loehne` comprise |
| `src/lib/__tests__/agenten-bauB-lohn-bereiche-in-der-matrix.test.js` | `VORHER_ABZUEGE`, `VORHER_EXPORT` + `AVANT.abschluss`/`.buero`/`.material` |
| `src/modules/lohn/__tests__/agenten-axe-r01-…-leben-der-akte.test.js` | le Teamleiter rejoint **les profils qui ferment** l'`abschluss` |
| `src/modules/lohn/__tests__/agenten-lohn-schirm-zwei-etagen.test.js` | `buero.standard` = master / chefin / **teamleiter** / lohn |
| `src/modules/lohn/__tests__/agenten-bau-buero-pruefung-aufheben.test.js` | l'écriture du Büro le nomme |
| `src/modules/lohn/__tests__/agenten-bauB-lohn-freigabe.test.js` | la Freigabe de la paie le nomme |
| `src/modules/lohn/__tests__/agenten-bau-klaerung-freigabe-ruecknahme.test.js` | la reprise d'une Klärung le nomme |
| `src/modules/lohn/__tests__/agenten-bau7-abzug-ruecknahme-schirm.test.js` | la reprise d'un Abzug le nomme |
| `src/modules/lohn/__tests__/agenten-e36-der-lohnsatz-bleibt-bei-der-lohnbuchhaltung.test.js` | il sort des listes « témoins sans le droit » : il **a** le droit |
| `src/modules/lohn/__tests__/sim5-x05-lohn-dateien-….test.jsx` | ⓪c **rendue à son sens d'origine** (la latence est restaurée) |
| `src/modules/abschluss/__tests__/agenten-szenario-s79-….test.jsx` | la surcharge du scénario est **inversée** : `JOERG_DARF_NICHT` nomme qui la porte retire |
| `src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js` | le SUIVI et les TAUX le prennent, et `WARTET_AUF_MIGRATION` déclare la dette serveur |
| `src/__tests__/agenten-rollen-geerbte-rolle.test.js` | `plan`/`teamleiter` → `false` — **rouge HÉRITÉ** du hotfix du matin, resté ouvert sur ma base (contre-épreuve faite) |
| `src/modules/chat/__tests__/agenten-bauB-dispo-faden.test.jsx` | le fil de chantier **ROUVRE** (la conséquence dérivée de Q1, chapitre ①) |
| `src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js` | `qm` reste **seul** à voir `material` sans l'écrire |
| `src/modules/antraege/__tests__/agenten-konf2-S30-….test.js` | les deux listes restent **LA MÊME** — à quatre noms ; et le quatrième est **rejoué**, pas cru sur parole |
| `src/modules/abschluss/__tests__/agenten-r06-monatsabschluss-….test.js` | le domaine `abschluss` existe dans la table réglable avec ses **quatre** profils |
| `src/__tests__/bugs947/l04/S078-6-et-S078-7.test.js` | `unentziehbar("plan")` = `["master","chefin"]` — **rouge HÉRITÉ** du hotfix du matin (contre-épreuve faite) |

**Bancs joués, codes nus :**

| Course | Résultat |
|---|---|
| `sim5-t11-decisions` + `sim5-teamleiter-nur-lesen` | **60/60 vertes** (29 + 31) |
| `src/lib/__tests__` entier + mes 8 bancs hors-lib | **4 140 vertes / 11 rouges**, et **les 11 pré-existent** (contre-épreuve ci-dessous) |
| le balayage des DROITS : **230 fichiers / 4 689 clauses** | **10 rouges** (14 avant le renversement de Q1), classés un par un : **6 pré-existants** sur la base (contre-épreuve) · **2 = le registre `PROFILE-LAUF-4.json`, tenu À LA MAIN** (chiffrés, § ci-dessous) · **1 = `droits-pass`, déjà rouge sur la base** · **1 = la dette SQL** (le semis `app_state_bereich_standard`). **Aucun rouge de droit ne reste qui soit à moi et corrigeable ici.** |
| `lohn` + `dateien` + `einsatzsteuerung` + `unterkunft` + `chat` + el-prime | **419 fichiers / 4 887 clauses — 0 rouge** |
| les **230 fichiers** qui lisent `ansichtenVon`/`DISPO_ALLOW`/`SCHREIB_BEREICHE`/`darfSchreiben`/`darfLohnsaetze` | voir § ci-dessous |
| `eslint` sur mes 12 fichiers touchés | **EXIT=0** |

### LES ROUGES QUI NE SONT PAS LES MIENS — contre-épreuve, pas affirmation

**La méthode, à chaque fois la même** : remettre mes trois fichiers de source
(`src/lib/roles.js`, `src/legacy/App.jsx`, `src/i18n.auto.js`) à l'état de la base
`5ab6564b2`, rejouer **le même** banc, restaurer. Un rouge qui reste est à la base.

| Banc | Rouges | Cause lue | Verdict |
|---|---|---|---|
| `sim5-t5-refus-muet-beim-nachsenden` | 6 | `Cannot access 'verlaufSpurId' before initialization` — une TDZ dans `src/lib/storage.js` (fichier d'un autre lot) | **PRÉ-EXISTE** sur `5ab6564b2` : 8 rouges identiques |
| `sim5-t6s-refus-ist-kein-konflikt` | 2 | même cause | **PRÉ-EXISTE**, même course |
| `n302`, `n303`, `n462` | 3 | assertions de **source** sur `modules/notifications/*` et `legacy/App.jsx` (`/quittiert = true/`, la deadline du board) | **PRÉ-EXISTENT** sur `5ab6564b2` : 3 rouges identiques |
| `k1676-aktionen-sprechen-sechs-sprachen` | 1 | `weg_toleranz_gespeichert` émis par `modules/kraftstoff/repository.js` sans entrée `AKTION_LABEL` | **PRÉ-EXISTE** (contre-épreuve par `git stash` au chapitre ③) |
| `lauf4/kontrollen` ①③⑦ | 3 | fichiers de jour divergents du générateur, et un motif de `kraftstoff/repository.js` absent de sa ligne | **PRÉ-EXISTENT** sur `5ab6564b2`, à l'identique |
| `sim5-t6u-cascade-16-le-refus-se-propage` ⑨ | 1 | un **compte de lignes** de `modules/unterkunft/repository.js` : 2 393 au lieu de 2 272 attendues | **PRÉ-EXISTE** — ni ce fichier ni ce banc n'apparaissent dans un seul de mes commits (`git log 5ab6564b2..HEAD --` rend **0**), et `git diff` contre la base rend **0 ligne** |

**Aucun de ces 15 rouges ne touche un droit, une vue ou la matrice.** Je ne les corrige pas :
ce sont les fichiers d'autres lots, et « deux lots n'écrivent jamais le même fichier ».

**UN SEUL ROUGE HÉRITÉ EST ENTRÉ DANS MON PÉRIMÈTRE, ET JE L'AI RE-VISÉ**, parce qu'il parle
de droits et de rien d'autre : `src/__tests__/bugs947/l04/S078-6-et-S078-7.test.js` ③
attendait `unentziehbar("plan")` contenant `teamleiter`. Le hotfix du matin l'a sorti de
`SCHREIBRECHT_UNENTZIEHBAR` — « qui change les droits n'est plus qui les garde »
(`roles.js:1766`) —, et c'est **exactement** ce qui décoche sa case. **Contre-épreuve faite** :
le rouge est identique sur `5ab6564b2`. Clause remplacée 1:1, avec sa raison, et **renforcée**
d'une seconde mesure (`not.toContain("teamleiter")`). Même traitement que
`agenten-rollen-geerbte-rolle.test.js` ③, chapitre ① — deux rouges du hotfix du matin,
tous deux fermés ici.

### ⚠ TROIS ROUGES QUI RESTENT CHEZ MOI — et AUCUN n'est corrigeable depuis ce lot

**Le renversement de Q1 en a soldé deux** : `lauf4/kontrollen` ⑤ et les 14 gestes
`materialRepository.*` de `droits-pass` **ont disparu de mes rouges**, puisque la cause
était le droit `material` que j'avais rendu. Il en reste **trois**, et le delta de chacun
est **chiffré ici** :

| Banc rouge | Artefact | Delta exact | Qui le solde |
|---|---|---|---|
| `lauf4/profile.test.js` ② | `LAUF-4/PROFILE-LAUF-4.json` | le relevé porte **36** entrées de menu pour `teamleiter`, le code en a **40** : **manquent `lohnauto`, `lohnmonat`, `lohn`, `loehne`** | ⚠ **à écrire à la main** (voir ci-dessous) |
| `lauf4/profile.test.js` ⑦ | idem | **5 gestes nommés** attendent un refus que le code n'oppose plus — `k10-teamleiter-refus-abschluss` (28/11), `-lohn-export` (01/12), `-lohn-abzuege` (05/12), `-buero` (09/12), `-lohn` (10/12) | ⚠ idem |
| `lauf4/droits-pass.test.js` | `LAUF-4/drehbuch/*.kontrolle.json` | **déjà rouge sur `5ab6564b2`** : `teamleiter\|passage\|verwaltungRepository.einsatzFreigabeAnfordern` (`darfSchreiben("abwesenheit","teamleiter") = false`) — c'est le delta du **hotfix du matin**, pas le mien | `node scripts/v10/lauf4/kontrollen.mjs`, à la pose |

**⚠ UN FAIT QUE LA COORDINATION A MESURÉ ET QUI CHANGE LE TRAITEMENT DE `PROFILE-LAUF-4.json`
— à ne pas oublier au train : CE REGISTRE N'A AUCUN GÉNÉRATEUR.** Vérifié de leur côté :
aucun script de `scripts/v10/lauf4/` ne l'écrit ; `deckung-plan.mjs`, `bilan.mjs` et
`profil-tage.mjs` ne font que le **lire**. C'est un registre **tenu à la main** (lot K10).
**Il ne se régénérera donc PAS à la pose** : les 4 entrées de menu et les 5 gestes nommés
**doivent être écrits par quelqu'un**. Ce n'est pas un rouge de pose, c'est un **reste de
lot** — la coordination le porte comme tel. Je ne l'écris pas moi-même : c'est une table
`LAUF-4/*.json`, interdite à ce lot.

À l'inverse, les `drehbuch/*.kontrolle.json` **se régénèrent** par
`node scripts/v10/lauf4/kontrollen.mjs` — geste de pose, pas de lot ; la coordination l'a
en main.

**Et un registre généré que j'ai REMIS à son état du socle** : rejouer les bancs réécrit
`src/diagnose/seiten-abdeckung.json` (horodatages, comptes recalculés). `git checkout --`
l'a rendu ; il n'est dans aucun de mes commits.

## ⑥ LA QUATRIÈME PHRASE — TRANCHÉE PAR WILFRID : **AUCUNE VUE NE SE FERME**

Le chapitre ⑤ posait la question, chiffres en main : « tout ce qui n'est pas de son sort,
il ne doit pas pouvoir lire » **ferme** des vues, contre la doctrine de la maison. Wilfrid
a répondu, et sa réponse **remplace** la lecture littérale de sa phrase :

> « il ne perd **aucune vue** mais il **lit sans pouvoir écrire**..
> **il doit pouvoir voir pour coordonné** »

**C'EST LA MÊME DOCTRINE, ÉNONCÉE UNE TROISIÈME FOIS LE MÊME JOUR**, et la raison est
donnée avec : *coordonner, c'est voir ce que les autres font.* Le matin, c'était « par
exemple le Einsatztabelle **il peut voir** sans écrire » ; à midi, « il doit **seulement
lire** le Einsatzleitung, les statistiques, le carburant » ; ici, « il doit pouvoir voir
pour coordonner ». Les trois disent : **une lecture ne se refuse pas.**

**CE CHAPITRE N'OUVRE NI NE FERME RIEN — IL MESURE.** Les huit vues candidates du chapitre
⑤ **restent toutes les huit**, `stamm` et `abwesenheiten` comprises, et la décision est
désormais **tenue par un banc** plutôt que par la mémoire du train.
**0 ligne de code applicative.**

| Ce que l'ordre affirme | La mesure qui le tient |
|---|---|
| il ne perd aucune vue | `ansichtenVon("teamleiter")` **`toEqual`** les **40** vues nommées une par une (clause ①) — pas un compte, une liste. **Le renversement de Q1 n'en retire aucune** : `material` et `matverfolgung` restent ouvertes |
| hors de son sort, il lit sans écrire | les **20** domaines fermés (`material` y est revenu, chapitre ①), **chacun avec la vue qui reste ouverte en face** (clause ②) |
| **la digue**, et c'est la vraie valeur du chapitre | ce qu'il écrit est **EXACTEMENT** la liste des **31** domaines que des ordres nomment (clause ③) |
| et rien n'est figé | il n'est **indécochable nulle part** — `unentziehbar` ne le porte sur aucun des six domaines neufs (clause ④) |

**POURQUOI LA CLAUSE ③ EST LA PIÈCE IMPORTANTE.** La règle de construction du 17.09
(`roles.js:1510-1517`) mettait le Teamleiter dans le standard d'un domaine **parce qu'il
voit l'écran**. C'est elle qui lui avait donné six droits d'écriture que le hotfix du matin
a dû reprendre un par un. La clause ③ ferme cette porte pour de bon : la liste de ce qu'il
écrit est **adossée aux ordres**, nom par nom —

* **18** par un ordre nommé ou le concept (`entscheidung` 17.09, `berichte_lesen` 05.09,
  `ln_anforderung` 24.09, `qm_freigabe` et les Nichtkonformitäten 30.09, `erfahrung`
  concept §4, `durchfuehrung` et `zeitbefund` clause 226, `antraege` décision S30) —
  **`material` n'en fait PAS partie** : Wilfrid l'a renversé, chapitre ① ;
* **8** par le socle commun des quinze profils ;
* **5** par l'ordre du Lohn du 24.10.

**18 + 8 + 5 = 31**, et `51 = 31 + 20` : la table des domaines est **couverte sans trou ni
doublon**, ce que la clause ③ mesure aussi. Un domaine ajouté demain **par analogie de
métier** — « il voit l'écran, donc il écrit » — **fait rougir ce point**, et c'est
exactement ce qu'on lui demande de faire.

**CE QUI RESTE OUVERT APRÈS CE CHAPITRE : plus rien de ma part.** La seule chose en
suspens est la **dette SQL du chapitre ⑤**, qui n'est pas la mienne à écrire.

---

## CE QUI N'A PAS ÉTÉ TOUCHÉ — les interdits, un par un

* **`src/lib/torwache.js:68-93`** — **intouché** : `git diff origin/fonte-deux-lignees -- src/lib/torwache.js` rend **0 ligne**, sur tout le fichier.
* **`src/legacy/App.jsx`** — **deux remplacements purs de chaîne**, et rien d'autre :
  `git diff --stat` contre la base rend **`1 insertion(+), 1 deletion(-)`** — les deux
  chaînes vivent sur la même ligne (l.10872). Aucune structure, aucune ancre, aucun garde.
* **`src/lib/roles.js`** — **19 lignes ajoutées, 7 retirées**, en **cinq endroits**, et
  chacun porte le motif qui le justifie : `:269` (⑤, les quatre vues de la paie), `:930`
  (Q1 — la ligne du hotfix **rendue à l'identique**, son témoignage d'origine compris, plus
  la note qui dit la prémisse fausse et la confirmation de Wilfrid), `:1142` (`abschluss`),
  `:1254` (`buero`), `:1444-1450` (les trois domaines de la paie). Aucune fonction, aucune
  garde, aucun mécanisme : **que des listes de profils**.
* **La VALEUR de `MATERIAL_SCHREIBT`** — **rendue caractère pour caractère** à celle du
  hotfix : `git show 12b30f83e~1:src/lib/roles.js | sed -n 930p` donne la même liste, dans
  le même ordre. Seul le commentaire de la ligne s'est allongé de la note qui clôt la
  question.
* **Les registres générés** — `src/diagnose/seiten-abdeckung.json` a été réécrit par un
  rejeu de bancs et **remis à son état du socle** ; il n'est dans aucun commit.
* **Aucun artefact fabriqué commité** : pas de `gate-sweep.json`, `LIENS-*`,
  `*.kontrolle.json`, `JOUBAR-*`, `ANKER-*`, ni de `TABLEAU/*`. Les registres qui se
  régénèrent (`WORTLAUT-ABDECKUNG.md`, `WELT-DUMP.json`, `seiten-abdeckung.json`…) sont
  restés à leur état du socle : ils naissent à la pose, chez la coordination.
* **Aucun SQL** : la migration Q5 du lot teamleiter part chez POSE, pas chez moi. Pas un
  fichier `.sql` touché, rien exécuté.
* **Aucune suite complète** : seuls des bancs **nommés** et les familles que mes touches
  atteignent.
* **`v2-socle`, la production, les fichiers d'un autre lot** : jamais approchés.
* **Canal** : aucun `fire_trigger`, aucun `send_later`. Ce push est mon signal.

## CE QUE LA VÉRIFICATRICE PEUT REJOUER

```bash
# les deux bancs nommés du lot — 60/60
npx vitest run src/__tests__/sim5-t11-decisions.test.js \
               src/__tests__/sim5-teamleiter-nur-lesen.test.js

# les familles touchées — 419 fichiers / 4887 clauses, 0 rouge
npx vitest run src/modules/lohn src/modules/dateien src/modules/einsatzsteuerung \
               src/modules/unterkunft src/modules/chat \
               src/__tests__/sim5-unterkunft-el-prime.test.js

# les cinq bancs re-visés de ce dernier tour — 90/90
npx vitest run src/modules/antraege/__tests__/agenten-konf2-S30-rueckweg-auf-demselben-recht.test.js \
               src/modules/abschluss/__tests__/agenten-r06-monatsabschluss-uebergeht-die-uebersteuerung.test.js \
               src/__tests__/bugs947/l04/S078-6-et-S078-7.test.js \
               src/lib/__tests__/qm1-das-fuenfzehnte-profil.test.js \
               src/lib/__tests__/agenten-axe-r06-a2-a11-a13-ein-recht-von-ende-zu-ende.test.js

# le balayage des DROITS : les 230 fichiers qui lisent ansichtenVon / DISPO_ALLOW /
# SCHREIB_BEREICHE / darfSchreiben / darfLohnsaetze — 4683 clauses
npx vitest run $(grep -rlE "ansichtenVon|DISPO_ALLOW|SCHREIB_BEREICHE|darfSchreiben|darfLohnsaetze" \
                 src --include="*.test.js" --include="*.test.jsx" | sort | tr '\n' ' ')
```

**LA CONTRE-ÉPREUVE, pour ne rien croire sur parole** — elle remet mes trois fichiers de
source à la base, rejoue, puis restaure :

```bash
git checkout 5ab6564b2 -- src/lib/roles.js src/legacy/App.jsx src/i18n.auto.js
npx vitest run <le banc en question>          # le rouge reste ⇒ il est à la base
git checkout HEAD -- src/lib/roles.js src/legacy/App.jsx src/i18n.auto.js
```
