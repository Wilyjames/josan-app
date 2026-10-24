# TERMINÉ

# RENDU — T11-DÉCISIONS · les quatre postes du TRAIN 11

Branche **`t11-decisions`** · base **`fonte-deux-lignees` `5ab6564b2`** (le lot teamleiter
y est déjà absorbé) · **TÊTE = le commit qui porte ce RENDU**, le quatrième.

**LES QUATRE POSTES SONT COUVERTS**, et un **CINQUIÈME** s'est ajouté en cours de route :
Wilfrid a renversé la décision Q3 par un second ordre du même jour (« on a changé de
team leader… donc maintenant, inclut le Lohn »). Quatre commits de code, poussés au fur
et à mesure :

| Poste | Commit | État |
|---|---|---|
| ① Q1 — `material` rendu au Teamleiter | `12b30f83e` | **FAIT**, mesuré |
| ② Q3 — exception « écart de paie » | `e4ca7822d` | **FAIT**, mesuré — et **une divergence trouvée**, non corrigée, portée ci-dessous |
| ③ Vocabulaire « Unterkunft-EL-Marke » | `f5bb101b5` | **FAIT**, les occurrences divergeaient |
| ④ Wortlaut #18 | ce document | **INTROUVABLE** — fouille exhaustive livrée, 4 candidats proches, oui/non attendu |
| ⑤ **Q3 RE-VISÉE** — « inclut le Lohn » | `800273a81` | **FAIT**, mesuré — un **défaut réel** trouvé rouge puis corrigé, et **deux rouges d'artefact de pose** chiffrés pour la coordination |

**BANC NOMMÉ, NEUF : `src/__tests__/sim5-t11-decisions.test.js` — 19 clauses, 19 vertes.**
Il porte les quatre chapitres ① Q1 · ② la conséquence dérivée · ③ Q3 · ④ la divergence.
Aucune suite complète jouée (interdit tenu) ; les familles touchées l'ont été.

---

## ① Q1 — `material` EST RENDU AU TEAMLEITER

**UNE LIGNE DE CODE**, et c'est la liste du socle restituée *à l'ordre près* :

```
src/lib/roles.js:930
  AVANT  MATERIAL_SCHREIBT = ["master","chefin","einsatzleiter","material"]
  APRÈS  MATERIAL_SCHREIBT = ["master","chefin","teamleiter","einsatzleiter","material"]
```

L'ordre des noms n'est pas le mien : c'est **exactement** celui de `origin/v2-socle:src/lib/roles.js:930`,
d'avant le hotfix. Trois bancs de la maison comparent cette liste par `toEqual` — une
restitution qui aurait changé l'ordre aurait été une liste neuve, pas une restitution.

**LE MOTIF, en deux Wortlaute qui se croisent sur deux Bereiche.**

* **19.07** (`roles.js:924-927`) **NOMME** le titulaire du geste : « seul le Material-Manager,
  avec l'Einsatzleiter, le Chef et **le Teamleiter**, peut changer le matériel ».
* **24.10** (hotfix) pose une **règle générale** (« tout ce qui n'est pas de son travail il
  doit lire uniquement ») et ne **nomme** qu'**un** Bereich en propre : « par exemple le
  Einsatztabelle il peut voir sans écrire ».

Un ordre **nommé** bat une règle **générale** — c'est la doctrine que le lot T10 avait
déjà appliquée le même jour à `durchfuehrung`/`zeitbefund` (clause 226) et à `antraege`
(décision S30). Donc `material` revient, et **`plan` reste retiré** : là, l'ordre nommé
joue dans l'**autre** sens. `DISPO_PLAN_SCHREIBT` (`roles.js:922`) **n'a pas bougé**.

**CE QUE CELA CHANGE DANS LA FORME DU FICHIER, et qui est dit sur la ligne :**
`MATERIAL_SCHREIBT` **cesse d'être un sur-ensemble** de `DISPO_PLAN_SCHREIBT`. Les deux
Bereiche portent désormais **deux réponses**, parce que **deux ordres nommés** les
tranchent séparément. Mesuré au banc ① (clause « les DEUX Bereiche ont désormais DEUX réponses »).

**MESURE, avant → après** (`node`, lecture pure, aucune base) :

| | avant | après |
|---|---|---|
| `darfSchreiben("material","teamleiter")` | `false` | **`true`** |
| `darfSchreiben("plan","teamleiter")` | `false` | `false` |
| `ansichtenVon("teamleiter")` | 36 vues | **36 vues** (pas une touchée) |
| `SCHREIB_BEREICHE.material.standard` moins `teamleiter` | `chefin, einsatzleiter, master, material` | **identique** |
| `unentziehbar("material")` contient `teamleiter` | non | **non** (la case reste décochable — ③ du lot T10 intact) |

**PERSONNE D'AUTRE NE GAGNE NI NE PERD CE DROIT** : le banc ① le mesure profil par
profil, et les dix autres profils Dispo restent dehors.

### La conséquence dérivée — elle se RENVERSE, et la consigne la décrivait à l'envers

La consigne disait : « avec `material` seul le fil de chantier reste fermé — c'est VOULU,
ne le rouvre pas ». **La mesure dit le contraire, et je ne peux pas la faire mentir :**

```
src/modules/chat/logic.js:417   DISPO_CHAT_BEREICHE = ["plan", "material"]
src/modules/chat/logic.js:419-423
  darfDispoChatSchreiben(drole, …) → DISPO_CHAT_BEREICHE.some(b => darfSchreiben(b, drole, …))
```

C'est un **`.some`** — une **UNION**, pas une intersection. Le hotfix du 24.10 retirait au
Teamleiter **les deux** Bereiche, et c'est *pour cela* que le fil s'était fermé (le lot T10
le rapporte ainsi, § « LES CONSÉQUENCES RAPPORTÉES » ①). Q1 lui rend `material` : **un
seul des deux suffit**, donc **le fil de chantier de la Disposition SE ROUVRE**.

Mesuré : `darfDispoChatSchreiben("teamleiter")` = `false` **avant**, `true` **après**,
alors que `darfSchreiben("plan","teamleiter")` reste `false`.

**JE N'AI RIEN POSÉ POUR LE REFERMER, et le banc ② mesure pourquoi les deux façons de
le faire coûtent plus qu'elles ne rendent :**

* **passer l'union en intersection** → le profil **`material`**, qui n'a **pas** `plan`,
  **perdrait son propre fil de chantier**. Mesuré au banc : `every(...)` rend `false`
  pour `material`. Un profil perdrait un droit que personne ne lui a retiré.
* **nommer le Teamleiter en exception dans `chat/logic.js`** → c'est la **seconde autorité
  sur la même question** que ce fichier s'interdit lui-même (`logic.js:401-407`, la dette du
  n°319), et cela irait **contre le Wortlaut cité juste au-dessus**, qui nomme **les trois
  profils** du fil : « einsatzleiter, material, **teamleiter** ».

Le fil suit donc la matrice, comme `chat/logic.js` dit lui-même qu'il doit le faire
(« le jour où la maison POSE un domaine `chat` dans la matrice, il fait autorité seul »).
Et il **se referme par la matrice** : décocher les **deux** Bereiche suffit (mesuré).

> **→ POUR d2 : la prémisse « material seul ⇒ fil fermé » est inversée dans la consigne.
> Si la décision est vraiment que le fil reste fermé au Teamleiter, elle coûte soit un
> droit au profil `material`, soit une exception nommée contre un Wortlaut. Dis-moi
> lequel des deux, ou laisse l'union telle quelle — ce que j'ai livré.**

### Les cinq clauses re-visées 1:1 (toutes des clauses du hotfix du 24.10)

| Fichier | Ce qui a été re-visé |
|---|---|
| `src/__tests__/sim5-teamleiter-nur-lesen.test.js` | `material` passe de `NUR_LESEN` à `EIGEN` — **5 + 27 = 32**, la somme ne bouge pas |
| `src/modules/material/__tests__/agenten-axe-r11-a13-die-spur-und-die-rechte.test.js:173` | `darfSchreiben("material","teamleiter")` → `true` ; `teamleiter` quitte la liste des « fremd » |
| `src/modules/verwaltung/__tests__/agenten-szenario-s83-…-faellt.test.js:169,288,359` | deux listes attendues (`+ "teamleiter"`) et un verdict |
| `src/modules/chat/__tests__/agenten-bauB-dispo-faden.test.jsx` | le fil **SE ROUVRE** au lieu de se fermer |
| `src/__tests__/bugs947/l06/uebersicht-ecrit-sans-garde.test.js:165` | `qm` **seul** voit `material` sans l'écrire ; **le motif de ne pas poser la garde ne bouge pas d'un mot** |

**Bancs joués pour ce poste :** `sim5-t11-decisions` (19/19) · les 4 bancs de droits
(82/82) · `src/modules/material/__tests__` + `src/modules/chat/__tests__` + 11 bancs
racine (118 fichiers / 1686 clauses) · 32 bancs de droits et d'assistant
(608 clauses) · `src/modules/chat/__tests__` seuls (21 fichiers / 259). **Zéro rouge
après re-visée.** `eslint` : 0.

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

## ⑤ Q3 RE-VISÉE — « INCLUT LE LOHN », EN LECTURE SEULE

**L'ORDRE, le second du jour sur ce profil :** « oui, mais sauf qu'on a changé de team
leader. celui qui… donc maintenant, inclut le Lohn ». Il renverse le bord **LECTURE** de
la décision Q3 du matin (« pour le Teamleiter le Lohn n'est ni écrit ni lu ») — et lui seul.

**L'ÉTENDUE a été tranchée avant d'écrire une ligne**, parce que « inclut le Lohn » a
trois lectures qui ne touchent pas les mêmes fichiers, et qu'il s'agit de données
salariales. Deux faits mesurés ont cadré le choix, et ils sont dans le RENDU parce qu'ils
resserviront :

* **l'écriture était déjà paramétrable sans code** — le lot T10 (③) a rendu la case du
  Teamleiter décochable ; **la lecture ne l'est pas** : `ansichtenVon` lit `DISPO_ALLOW`
  en dur (`roles.js:570`), sans surcharge. Cocher l'écriture sans ouvrir les vues aurait
  donné des **écrans vides** ;
* **les droits sont au PROFIL, pas à la personne.** Le changement de titulaire est le
  **motif** de l'ordre, pas sa **portée** : ce qui s'ouvre s'ouvre à tout futur Teamleiter.
  C'est mesuré au banc ⑤, pas supposé.

**CE QUI EST OUVERT, CE QUI RESTE FERMÉ — bord par bord**

| | Mesure | avant → après |
|---|---|---|
| vues de la paie, en **LECTURE** | `lohnauto`, `lohnmonat`, `lohn` entrent dans `DISPO_ALLOW.teamleiter` (`roles.js:269`) | fermées → **ouvertes** |
| les **taux horaires** | `loehne` reste **dehors** ; `darfLohnsaetze("teamleiter")` | `false` → **`false`** |
| les 5 domaines d'**écriture** (`lohn`, `lohn_abzuege`, `lohn_export`, `abschluss`, `buero`) | aucun ne le nomme | fermés → **fermés** |
| `abrechnen` / libérer une Ist-Zeit | `ABRECHNUNG_ROLLEN`, `IST_FREIGABE_ROLLEN` | refusés → **refusés** |
| nombre de vues | `DISPO_ALLOW.teamleiter` | **36 → 39**, aucune vue ne sort |
| les autres profils | `lohn` 23, `einsatzleiter` 36 | **inchangés** |

**UNE LIGNE DE CODE**, `roles.js:269`. L'ordre des trois vues est **celui du profil `lohn`
lui-même** (`roles.js:354`) — deux listes ne nomment pas les mêmes écrans dans deux ordres
différents — et elles se posent **après `durchfuehrung`**, l'écran où les trois regards du
Wortlaut 222 se retrouvaient déjà : la chaîne se lit désormais en entier, du Befund au
Lohn-Monat.

### ⚠ UN DÉFAUT RÉEL CRÉÉ PAR L'ORDRE — trouvé ROUGE, puis corrigé

Le Teamleiter est **le premier profil de la maison à lire la paie sans pouvoir la
traiter**. Le Prüfassistent lui offrait donc **deux boutons morts** : les règles
`vertrag_ueberschritten` et `zulage_falsch` (`lohn/pruefassistent.js:353` et `:362`)
mènent à `loehne`, qu'il n'a pas. Le banc `pruefassistent.erreichbar` (clause ②) l'a dit
en rouge avant toute correction :

```
morts = ["teamleiter · vertrag_ueberschritten → loehne",
         "teamleiter · zulage_falsch → loehne"]
```

**LA CORRECTION, AU PLUS ÉTROIT :** un prédicat **pur**, `zielErreichbar(ziel, drole)`
(`lohn/pruefassistent.js`), que le panneau lit pour rendre le constat **en texte** au lieu
d'un bouton. **La doctrine du fichier n'est pas touchée** — « la destination appartient à
la RÈGLE, pas à l'écran » (`pruefassistent.js:203-204`) : la règle **garde** son `ziel`, et
c'est l'écran qui n'offre rien qu'il sache refusé (la doctrine X05). Hors session le
prédicat **se tait**, comme `torWache` : aucun écran existant ne perd un clic. Trois
fichiers, trois touches (`pruefassistent.js` +1 fonction, `PruefassistentPanel.jsx` +1
prop et 2 conditions, `LohnBereich.jsx` +1 prop).

**LES DEUX AUTRES SORTIES, MESURÉES ET ÉCARTÉES — pour que personne ne les re-essaie :**

* **ouvrir `loehne`** au Teamleiter contredirait l'étendue tranchée de l'ordre ;
* **le mettre dans `NUR_SUIVI_ROLLEN`** (`lohn/rechte.js:91` — la liste écrite *pour
  exactement ce problème*, et qui porte déjà `qm` pour le même motif : « il lit la paie
  pour SIGNALER ce qui manque et non pour la traiter ») lui **retirerait le segment
  « Lohn-Monat »** (`LohnBereich.jsx:2652`), c'est-à-dire ce que l'ordre vient de lui
  donner. La liste reste donc telle quelle.

### UNE LATENCE QUI PREND FIN — et le mur tient

Le banc X05 posait un fait : « sous la matrice standard, `lohn` n'a **PAS** de mur — le
trou de `KlaerungTab` est **LATENT** ». Il l'était parce que **tout** profil voyant la vue
`lohn` écrivait aussi le domaine `lohn`. Ce n'est plus vrai : le Teamleiter est le premier
lecteur sans écriture **sous la matrice standard**, et le cas cesse d'être hypothétique.

**MESURE, sans aucune surcharge posée :** `torWache("lohn")("anlegen")` **refuse** le
Teamleiter, et le motif **nomme** le profil (`DROLE_LABEL.teamleiter`). **Le mur posé par
le lot X05 tient** — la latence finit sans rien ouvrir.

### Les douze clauses re-visées 1:1

| Fichier | Ce qui a été re-visé |
|---|---|
| `src/__tests__/sim5-teamleiter-nur-lesen.test.js` | les **39** vues, les vues de la paie (3 ouvertes / `loehne` fermée), les tailles (`teamleiter: 36 → 39`), l'en-tête ② et le titre de ⑶ |
| `src/__tests__/sim5-t11-decisions.test.js` | ①, ③ et ④ renvoient désormais au chapitre ⑤ ; **chapitre ⑤ neuf (5 clauses)** |
| `src/modules/lohn/__tests__/agenten-axe-r01-…-leben-der-akte.test.js` | `voitLohnMonat` : `+ teamleiter`, avec les deux bornes |
| `src/modules/lohn/__tests__/pruefassistent.erreichbar.test.js` | ② devient « **aucun clic MORT n'est OFFERT** » ; **② bis** nomme le cas |
| `src/modules/lohn/__tests__/sim5-x05-lohn-dateien-…test.jsx` | ⓪c : la latence est finie, et le mur est mesuré |
| `src/modules/abschluss/__tests__/agenten-szenario-s79-….test.jsx` | les deux vues du Lohn s'ouvrent ; la porte de `abschluss` reste adossée à `monat` |
| `src/lib/__tests__/qm1-das-fuenfzehnte-profil.test.js` | `teamleiter: 33 → 36` |
| `src/lib/__tests__/agenten-bau7-die-matrix-gewinnt-zwei-bereiche.test.js` | `AVANT.material` (Q1) + la liste des ajouts du Teamleiter |
| `src/lib/__tests__/agenten-bauB-lohn-bereiche-in-der-matrix.test.js` | `AVANT.material` (Q1) + l'écran du Lohn (`+ teamleiter`, avec ses deux bornes) |
| `src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js` | le **SUIVI** prend le teamleiter ; les **TAUX** ne bougent pas d'un nom |
| `src/__tests__/agenten-rollen-geerbte-rolle.test.js` | `plan`/`teamleiter` → `false` — **rouge HÉRITÉ** du hotfix du 24.10, resté ouvert sur ma base (contre-épreuve faite) |

**Bancs joués :** les **118 fichiers** qui lisent `ansichtenVon`/`DISPO_ALLOW`
(**2 540 clauses**) → **2 538 vertes** ; le module `lohn` entier (173 fichiers / **1 896
clauses**) vert ; `sim5-t11-decisions` **24/24** + `sim5-teamleiter-nur-lesen` **30/30**.
`eslint` : 0.

### ⚠ DEUX ROUGES QUI RESTENT — et ils ne tiennent qu'à des ARTEFACTS DE POSE

Ce lot n'a **pas le droit** de les commiter (« les artefacts fabriqués — tables
`LAUF-4/*.json`, `*.kontrolle.json` — naissent à la pose, chez la coordinatrice »). Le
delta est donc **chiffré ici**, prêt à régénérer :

| Banc rouge | Artefact | Delta exact |
|---|---|---|
| `src/__tests__/lauf4/profile.test.js` ② | `docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json` | le relevé porte **36** entrées de menu pour `teamleiter` ; **manquent `lohnauto`, `lohnmonat`, `lohn`** |
| `src/__tests__/lauf4/droits-pass.test.js` | `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json` | **14 gestes** `teamleiter\|falscher-akteur\|materialRepository.*` attendent « refus » depuis **Q1** et rendent « ok » (2026-11-26 : 5 ; 2026-11-30 : 6 ; et 3 autres) |

**Et un registre généré que j'ai REMIS à son état du socle** : rejouer les bancs réécrit
`src/diagnose/seiten-abdeckung.json` (horodatages, comptes recalculés). `git checkout --`
l'a rendu ; il n'est pas dans mes commits.

## CE QUI N'A PAS ÉTÉ TOUCHÉ — les interdits, un par un

* **`src/lib/torwache.js:68-93`** — **intouché** : `git diff origin/fonte-deux-lignees -- src/lib/torwache.js` rend **0 ligne**, sur tout le fichier.
* **`src/legacy/App.jsx`** — **deux remplacements purs de chaîne**, et rien d'autre :
  `git diff --stat` contre la base rend **`1 insertion(+), 1 deletion(-)`** — les deux
  chaînes vivent sur la même ligne (l.10872). Aucune structure, aucune ancre, aucun garde.
* **`src/lib/roles.js`** — **deux lignes en tout** sur tout le lot : la l.930 (Q1,
  `material`) et la l.269 (⑤, les trois vues de la paie). Une ligne par décision.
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
npx vitest run src/__tests__/sim5-t11-decisions.test.js            # 24/24 — les 5 chapitres
npx vitest run src/modules/lohn/__tests__                          # 1896/1896 — le Lohn entier
npx vitest run src/__tests__/sim5-teamleiter-nur-lesen.test.js     # 30/30 — le tableau du lot T10
npx vitest run src/modules/chat/__tests__                          # 259/259 — le fil dérivé
npx vitest run src/__tests__/sim5-unterkunft-el-prime.test.js \
               src/__tests__/i18n.coverage.test.js \
               src/__tests__/i18n.doublons.test.js                 # 28/28 — le vocabulaire
```
