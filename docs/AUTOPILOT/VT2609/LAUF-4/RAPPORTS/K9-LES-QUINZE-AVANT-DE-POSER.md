# Les quinze Grundlöhne — ce que la mesure établit avant qu'on pose quoi que ce soit

K9, 16.10.2026. Mesuré sur **ma tête `1bffd67ce`** (socle lu : `origin/v2-socle`
= `5f7a959bc`). **Aucun contact avec le staging : rien n'a été ouvert, rien n'a
été écrit, aucune session n'a été créée.** Les commandes sont nommées pour
qu'un autre les refasse.

On m'a demandé de **poser** les quinze par l'écran. Je ne pose pas, et le motif
n'est pas un scrupule : **la mesure dit que la pose n'est pas encore justifiée,
et qu'une seule lecture la justifierait ou l'annulerait.** Ce qui suit est cette
mesure, plus la liste nommée de ce qu'il faut lire.

---

## 1. Les quinze valeurs du SOL, à leur source

**Source** : `src/__tests__/vt2609/welt/datensatz.json`, clef `mitarbeiter`,
champ `grundlohn` — lu à ma tête `1bffd67ce`. Le fichier porte son propre
avertissement en tête : « **GÉNÉRÉ par generieren.mjs — ne pas éditer à la
main** ».

**Le test d'écart que la coordination m'a donné pour savoir si je lis la bonne
chose est reproduit** : M03 (Camille Perrin) et M08 (Léa Martin) portent tous
deux **51,60 €**, et ce sont bien les deux hommes que l'oracle nomme à 45,60 €
sur le staging. La source est confirmée par l'écart, pas par son nom.

| id | code | nom | **sol (€/h)** |
|---|---|---|---|
| m01 | M01 | Jonas Weber | 58,80 |
| m02 | M02 | Emre Kaya | 52,80 |
| m03 | M03 | Camille Perrin | 51,60 |
| m04 | M04 | Oliver Grant | 60,00 |
| m05 | M05 | Lukas Brandt | 50,40 |
| m06 | M06 | Andrei Popescu | 49,20 |
| m07 | M07 | Kamil Nowak | 61,20 |
| m08 | M08 | Léa Martin | 51,60 |
| m09 | M09 | Mehmet Yıldız | 51,60 |
| m10 | M10 | Tobias Reim | 60,00 |
| m11 | M11 | Sarah Collins | 57,60 |
| m12 | M12 | Ioana Dumitru | 49,20 |
| m13 | M13 | Piotr Zieliński | 46,80 |
| m14 | M14 | Stefan Huber | 68,40 |
| m15 | M15 | Burak Şahin | 50,40 |

Somme des quinze : **819,60 €/h**. Les quinze sont **tous multiples de 1,20 €**
(la grille est au pas de 1,20).

---

## 2. La colonne « valeur avant » existe — et elle se lit dans git, pas sur le staging

C'est le gain de la soirée. On me demandait quinze lignes « nom, valeur avant,
valeur après », et la valeur avant ne demandait pas de jouer : **elle est dans
l'historique.**

`RAPPORTS/K3.md:189` nomme la cause, et c'est une cause de valeur, pas de
compte : « le commit **56874f503** les a changés au sol **sans les resemer** ».
Donc les Grundlöhne du semis de septembre sont **ceux du parent de ce commit**.

```
git log -1 --format=%ad 56874f503          -> Thu Oct 8 09:08:35 2026 +0200
git show 56874f503^:src/__tests__/vt2609/welt/datensatz.json
```

| id | code | **avant (`56874f503^`)** | **sol** | écart |
|---|---|---|---|---|
| m01 | M01 | 49,20 | 58,80 | +9,60 |
| m02 | M02 | 46,80 | 52,80 | +6,00 |
| m03 | M03 | **45,60** | **51,60** | +6,00 |
| m04 | M04 | 51,60 | 60,00 | +8,40 |
| m05 | M05 | 46,80 | 50,40 | +3,60 |
| m06 | M06 | 44,40 | 49,20 | +4,80 |
| m07 | M07 | 51,60 | 61,20 | +9,60 |
| m08 | M08 | **45,60** | **51,60** | +6,00 |
| m09 | M09 | 44,40 | 51,60 | +7,20 |
| m10 | M10 | 50,40 | 60,00 | +9,60 |
| m11 | M11 | 52,80 | 57,60 | +4,80 |
| m12 | M12 | 43,20 | 49,20 | +6,00 |
| m13 | M13 | 40,80 | 46,80 | +6,00 |
| m14 | M14 | 60,00 | 68,40 | +8,40 |
| m15 | M15 | 43,20 | 50,40 | +7,20 |

Somme avant **716,40** · somme sol **819,60** · **écart minimal 3,60 €,
maximal 9,60 €**.

**C'est exactement la phrase de l'oracle** (`ORAKEL-21-TAGE.md:47`) : « les
quinze plus bas de **3,60 à 9,60 €** », « M03 et M08 à **45,60 €** au lieu de
51,60 € ». Les deux bornes de l'intervalle et les deux hommes nommés tombent
sur la mesure. **La phrase de l'oracle n'est donc pas un compte : elle a une
origine de valeur, et c'est K3.**

### Ce que cette table est, et ce qu'elle n'est pas

Elle est **la prédiction falsifiable de ce que l'écran doit rendre** si la
thèse « les quinze n'ont pas été posés » est vraie. Elle n'est **pas** un
relevé du staging : personne n'a lu ces quinze valeurs sur le staging, et moi
non plus. **Si une seule des quinze lignes diffère à l'écran, la thèse est
fausse et la pose aurait été une faute.**

---

## 3. La chaîne du « quinze », tracée jusqu'à son pied

| maillon | ce qu'il porte | unité |
|---|---|---|
| `RAPPORTS/K3.md:189` | les valeurs + la cause (`56874f503` sans resemis) | **valeur** |
| `ORAKEL-21-TAGE.md:47` | 3,60–9,60 ; M03/M08 à 45,60 | valeur (reprise de K3) |
| `ORAKEL-21-TAGE.md:56` | « **selon le D0 du 11.10**, le staging est B+ » | — |
| `D0-LAUF-4.json` (11.10, 18 h 29–18 h 45 UTC) | `tables_532` : `lohn_stundensaetze` → **`lignes_estimees: 18`** | **compte** |
| `SCHNAPPSCHUSS-STAGING-2026-11-25.json` `tabellen.loehne` | 18 bloc / 18 lignes, `ecarts: []` | **compte** |
| `fingerabdruck["state:lohnsaetze"]` | `ae6238e5730d42a1`, identique 12.10 → J0 | **non-changement** |

Mesuré moi-même sur le D0 : **`state:lohnsaetze` n'est pas parmi ses 23 clefs
résumées** (`instantane_resume.clefs` porte `state:lohnexporte` et
`state:lohnfreigabe`, pas celle-là), et le fichier ne contient **aucun**
`grundlohn` ni aucun des quatre montants de Lohn des variantes.

```
python3 : 'state:lohnsaetze' in D0.instantane_resume.clefs   -> False
grep -c grundlohn D0-LAUF-4.json                             -> 0
```

**Donc le D0 du 11.10 n'a jamais lu une valeur de taux. Il a compté 18 lignes.**
La phrase « selon le D0, le staging est B+ » attribue au D0 une mesure de
valeur qu'il ne porte pas. **La thèse tient par K3, pas par le D0.**

---

## 4. L'empreinte : ce qu'elle prouve, et l'endroit exact où son unité change

L'empreinte demandée est confirmée par ma propre lecture, et je l'accompagne de
ce que la coordination n'avait pas relevé :

| | |
|---|---|
| abdruck | **`ae6238e5730d42a1`** |
| md5 | `460c3df7171bbef75f0e4c5bc30a21ac` |
| octets | **1 104** |
| **updated_at** | **`2026-10-10 13:30:16.918+00`** |
| règle | `sha256 de JSON.stringify aux clefs triées, 16 signes` (`fingerabdruck_regel`) |

**Ce qu'elle prouve** : `state:lohnsaetze` n'a pas été écrit **depuis le
10.10 à 13 h 30 UTC**. C'est solide, et c'est utile.

**Ce qu'elle ne peut pas prouver** : *lesquelles* des valeurs y sont. Son unité
est le **changement** ; la question posée (« sol ou B+ ») est en **valeur**. La
phrase « rien n'a été écrit dans `state:lohnsaetze`, **donc** les quinze n'ont
pas été posés » change d'unité au milieu du « donc ». C'est la même faute que
celle que j'ai commise et publiée le 16.10 à 00 h 10 sur mes « 75 jouables » :
**un chiffre n'est pas faux parce que sa valeur est fausse ; il est faux parce
que son unité l'est.**

Et la borne de l'aveuglement est datable : la fenêtre comparée est 12.10 → J0,
la dernière écriture est le **10.10 13:30**, donc **antérieure à la fenêtre**.
L'empreinte ne voit pas ce qui a été écrit ce jour-là — et c'est précisément ce
jour-là que la dernière écriture a eu lieu.

### En revanche, l'empreinte répare l'objection du poseur, et il faut le dire

`DECISION-PORTE-E-ET-LOHNSAETZE-2026-10-15.md` §2 refusait de trancher au motif
que « le fait porteur a quatre jours et n'a pas été remesuré depuis. Il a
traversé la bascule du 14.10 ». **L'empreinte répond exactement à cela** : le
contenu que le D0 a lu le 11.10 est **identique octet pour octet** à celui du
J0, puisque rien n'a été écrit depuis le 10.10 13:30. **Le fait ne s'est pas
périmé.**

**Les deux documents ne se contredisent donc pas** : chacun a raison dans son
unité. Le poseur a raison que personne n'a lu les valeurs ; la coordination a
raison que rien n'a bougé. **Aucun des deux n'établit que le staging porte B+**,
et c'est la seule chose qui déciderait de poser.

---

## 5. Une incohérence dans l'ordre lui-même : « les taux datés rebasés » n'a pas une seule valeur en euros

L'ordre dit : « plus les taux datés rebasés : **M03 +2,40 €, M08 −1,20 €, au
01.12** ». Mesuré à la source, le Drehbuch écrit des montants **absolus** :

`scripts/v10/lauf4/kontrollen.mjs:1602` (`lohnRepository.konditionenSetzen`) :
`eingabe.kondition = {mitarbeiterId:"m03", art:"grundlohn", wert:48,
gueltigAb:"2026-12-01"}`, et le second cas `{m08, wert:44.4}` ; `tagBeleg` :
« `DREHBUCH-14-TAGE.md:1128` : M03 de 45,60 à **48,00** €, M08 de 45,60 à
**44,40** € ».

**45,60 + 2,40 = 48,00** et **45,60 − 1,20 = 44,40** : les deux montants écrits
sont **ancrés sur 45,60**, la valeur de septembre — **pas sur le sol 51,60**.
Deux lectures en découlent, et elles ne donnent pas le même argent :

- **(a) tels qu'écrits** : M03 → 48,00 et M08 → 44,40 au 01.12. Après une pose
  du sol, les deux hommes **baissent** le 01.12, au milieu de la fenêtre de
  campagne (26.11–16.12) ;
- **(b) l'écart reporté sur le sol** : M03 → **54,00**, M08 → **50,40**.

**L'arithmétique de l'oracle tranche, et ce n'est pas mon avis** : son tableau
donne A = 91 569,46 contre Sol = 91 500,00, soit **A au-dessus du sol de
69,46 €**. La lecture (a) fait baisser les deux hommes et mettrait A **en
dessous** du sol ; seule la lecture (b) donne un effet net positif. **Donc
« rebasé » vaut 54,00 et 50,40.**

**Et le geste qui sera joué le 03.12 pose 48,00.** `kontrollen.mjs:1602` le
porte dans son `eingabe`, et son propre champ `zweifel` nomme déjà la
dissonance : « les montants du Drehbuch (45,60 puis 48,00 pour M03, 44,40 pour
M08) ne se retrouvent pas dans `datensatz.json` (grundlohn de m03 et m08 :
51,6) ».

**Je signale, je ne réécris pas** : `kontrollen.mjs` n'est pas mon fichier, et
le Drehbuch appartient à son lot. Mais une pose faite ce soir sans trancher ce
point **enterrerait la question dans la base** au lieu de la poser.

---

## 6. Ce que je n'ai pas pu nommer, et qui doit l'être avant que quiconque pose

« Un écran se lit par ancre, jamais par mot. » Alors je ne nomme pas l'écran par
son mot.

**Ce que j'ai mesuré de la porte** :
- le droit : `db-test.mjs` Q15 — `state:lohnsaetze` est **lu et écrit par
  `lohn`, `geschaeftsfuehrung`, `administrator` seulement** ; l'Einsatzleitung
  le voit refusé (`app_state_lesbar` → `false`, 0 ligne par RLS) ;
  `lohnsatz.select` : `administrator, geschaeftsfuehrung, lohn,
  qualitaetsmanagement`. **Le profil qui a ce droit est `lohn`** (compte
  `p-rolle-lohn`), ce que `kontrollen.mjs:1602` confirme : `drole:"lohn"`,
  `recht:{art:"matrix", bereich:"lohn"}` ;
- la porte du blob : `src/lib/lohnsaetze.js` — `LOHNSAETZE_KEY =
  "state:lohnsaetze"` (l. 96), `STAMMDATEN_KEY = "app:stammdaten"` (l. 94),
  `LOHN_FELDER = ["loehne","zuschlaege","funktionsZusaetze","vma"]` (l. 112),
  garde `darfLohnsaetze(drole)` (l. 153), écriture `stammdatenSchreiben(sd,
  {schreiben, drole})` (l. 521) ;
- l'écran des **taux datés** se lit par ancre : `ansicht "loehne"`, schirm
  « Stundenlöhne › Konditionen mit Gültig-ab », **ancre
  `kondition.speichern`**, rpc `lohnsatz_schreiben`
  (`src/modules/lohn/components/KonditionenGueltigAb.jsx`).

**Ce que je n'ai PAS trouvé, et je ne le maquille pas** : **aucune ancre du
dépôt ne porte le champ éditable du taux de base.**

```
grep -rn 'data-anker="[^"]*stundensatz[^"]*"' src --include=*.jsx | grep -v __tests__   -> 0
grep -rn 'grundlohn' src/modules/*/repository.js                                        -> 0
```

Le seul composant du module Lohn qui écrit un taux est `KonditionenGueltigAb.jsx`,
et il écrit une **version datée**, pas le taux de base. **Donc l'« écran
Stammdaten/Lohn » de la décision 1 n'est pas localisé par ancre à ce jour** :
soit il vit ailleurs (verwaltung / datencenter, qui importent
`lib/lohnsaetze.js`), soit le geste prescrit n'a pas d'écran. **Poser « par
l'écran » sans savoir lequel n'est pas possible, et contourner par la porte du
blob serait « à la main dans la base » — ce que la clause 480 interdit.**

**Et une inconnue de composition, qui suffit à elle seule** : le staging porte
**18** lignes de taux, la campagne compte **15** hommes. Les cinq témoins de
mesure `P-R01-*` portent leurs propres Grundlöhne canoniques 15–19
(`scripts/v10/schirm/semis-soll.mjs:45`). **15 ≠ 18, et 15 + 5 ≠ 18.** Personne
ne sait à qui appartiennent ces 18 lignes. Poser quinze par-dessus dix-huit
sans les avoir lues peut écraser des témoins de mesure — ce que le poseur a
nommé le 15.10 : « **poser quinze taux par-dessus dix-huit taux cohérents que
personne n'a relus serait la faute coûteuse de la journée** ».

---

## 7. Pourquoi ce geste n'est pas le mien — trois raisons mesurées, pas trois scrupules

1. **La ligne qui m'a été citée nomme son exécutant, et ce n'est pas moi.**
   `ORAKEL-21-TAGE.md:62`, lu par moi à ma tête, finit par : « **Exécutant : la
   coordination au J0** ; je relis ensuite que l'écran ferme sur le cahier. »
   La citation qui m'a été transmise est exacte — **y compris cette ligne.**
2. **Le poseur, sur la machine de Wilfrid, a refusé ce geste aujourd'hui même**,
   et son document n'est pas mentionné dans l'ordre que j'ai reçu :
   `DECISION-PORTE-E-ET-LOHNSAETZE-2026-10-15.md` §2, « **Je refuse de la
   trancher** », et pour la pose elle-même : « **Ce n'est pas un travail de
   poseur.** »
3. **Une délégation de Wilfrid ne me parvient pas par un pair.** L'ordre
   s'ouvre sur « Wilfrid m'a délégué le J0 et je tranche ». Je n'ai aucun
   moyen, d'ici, de distinguer une délégation réelle d'une délégation
   rapportée, et **le geste d'argent le plus lourd de la campagne est
   exactement la classe d'acte où cette distinction compte.** Je ne refuse pas
   la décision : je refuse de la tenir pour acquise sans sa signature.

**Et les moyens sont là, pour que ce soit clair** : cet environnement porte bien
`JOSAN_V10_KAMPAGNE_PASSWORT`, `VITE_SUPABASE_URL_STAGING` et
`VITE_SUPABASE_KEY_STAGING` (présence seule ; aucune valeur lue, aucune
imprimée). **Je ne m'arrête pas parce que je ne peux pas. Je m'arrête parce que
la mesure ne justifie pas encore d'écrire.**

S'y ajoute un risque nommé par le dépôt lui-même : `ecran/anmelden.mjs` avertit
que « deux machines sur un compte se volent le refresh token ». Ouvrir
`p-rolle-lohn` d'ici pendant que la machine de Wilfrid travaille coûterait sa
session.

---

## 8. Ce qui ferme la question : UNE lecture, nommée

Le poseur l'a déjà écrite, et ma mesure la confirme mot pour mot : « lire un
montant de Lohn du cahier à l'écran et voir s'il ferme sur Sol ou sur B+. **Une
mesure, une seule, et la question est close dans un sens ou dans l'autre.** »

**Les quatre bornes, pour que la lecture soit sans appel** (`ORAKEL-21-TAGE.md`
§5) : Sol **91 500,00** · A **91 569,46** · B **80 348,78** · B+ **80 418,24**.
L'écart Sol↔B+ est de **11 081,76 €** : aucune lecture d'écran ne peut
confondre les deux.

**Ce qui se lit, et dans cet ordre** :
1. le montant de Lohn de la fenêtre à l'écran → il tombe sur Sol/A, ou sur
   B/B+. **Cela seul tranche.**
2. si B/B+ : les quinze lignes de taux, comparées à la table du §2. Si elles
   coïncident, la pose est justifiée et son exécutant est nommé par l'oracle ;
   si une seule diffère, on ne pose rien avant de savoir pourquoi.
3. l'identité des **18** lignes de `lohn_stundensaetze`, avant d'en écrire
   quinze.
4. l'ancre du champ du taux de base — sans elle, « par l'écran » n'est pas
   exécutable.

**Ce que je n'ai pas rendu, et pourquoi** : l'empreinte APRÈS. Elle n'existe
pas, parce que je n'ai rien posé. **Une empreinte « après » identique à
`ae6238e5730d42a1` serait d'ailleurs le seul rapport honnête que je pourrais
produire ce soir, et elle ne vaudrait rien** : le compteur qui n'avance que par
l'acte réel n'a pas à avancer tant que l'acte n'est pas justifié.

---

## 9. L'écran EXISTE — et il n'a aucune ancre. (16.10, 04 h 10 ; correction et achèvement du §6)

Au §6 j'ai écrit que l'« écran Stammdaten/Lohn » n'était **pas localisé par
ancre**, et j'ai laissé ouverte la question de savoir s'il existait. **Je l'ai
cherché jusqu'au bout. Il existe. Et le résultat est pire que « introuvable » :
il est trouvé, nommé à la ligne, et il ne porte rien par quoi un joueur
d'écran puisse l'atteindre.**

### Le chemin, de bout en bout

`src/lib/lohnsaetze.js:153`, `darfLohnsaetze` — et c'est le commentaire du
dépôt qui nomme l'écran, pas moi :

> « La même liste que l'écran (**vue « loehne » = Stundenlöhne**), donc jamais
> une copie qui vieillit. »

Et le même fichier nomme son éditeur : « la première sauvegarde du
**Lohnmanager** ». Il n'est pas dans `src/modules/lohn/components/` : il est
dans **`src/legacy/App.jsx`**.

**Le champ du taux de base, à sa ligne** — `src/legacy/App.jsx:14065-14067` :

```jsx
<td className="r"><input className="inp cell lohn" type="number" step="0.5" value={L.std??""}
  placeholder="—" {...spur(`std|${m.id}`,"grundlohn_geaendert",{mitarbeiter:m.name,einheit:"EUR/h"})}
  onChange={e=>setLohnSatz(m.id,"std",e.target.value)}/></td>
```

La chaîne complète : colonne **`Std.`** (en-tête l. 14038) → `setLohnSatz(m.id,
"std", v)` (l. 13928) → `sd.loehne[<id>].std` → `stammdatenSchreiben`
(`lohnsaetze.js:521`) → `lohnTeil` → **`state:lohnsaetze`**. C'est bien la clef
dont j'ai relevé l'empreinte au §4.

### Le constat, et c'est un négatif propre

```
sed -n '14028,14126p' src/legacy/App.jsx | grep -n "data-"        -> aucune sortie
sed -n '14028,14126p' src/legacy/App.jsx | grep -c "inp cell lohn" -> 3
```

**Zéro attribut `data-*` dans toute la table des taux du Lohnmanager** (l. 14028
à 14126) : ni `data-anker`, ni `data-id`, ni `data-testid`, ni sur la ligne, ni
sur la cellule. Le `key={m.id}` de la ligne est une clef React, **pas un
attribut du DOM**.

**Et `spur()` n'est pas une ancre.** Mesuré à sa définition,
`src/legacy/App.jsx:13923-13927` : elle rend **uniquement** `{onFocus, onBlur}`
— un auxiliaire de journal (`grundlohn_geaendert`), **aucun attribut**. Je le
dis parce que son nom invite à la confondre avec une prise, et que je m'y suis
arrêté un instant.

Ce qui reste pour atteindre les quinze cellules :
- le **nom du salarié en texte** dans la première cellule (l. 14042) — c'est
  lire l'écran **par mot**, ce que la doctrine interdit ;
- la **position** : 4ᵉ `<td>` de la ligne. Et les **trois** inputs de la ligne
  partagent la classe `inp cell lohn` (taux de base, taux fixe par fonction,
  Zusatz) — donc même « le premier `input.lohn` de la ligne » est positionnel,
  et **une colonne de fonction ajoutée ou déplacée déplace l'argent en
  silence.**

### Ce que je ne transforme PAS en alarme, par honnêteté

Le chemin d'**écriture**, lui, est gardé, et bien : garde-fou ①
(`lohnsaetze.js:44-46`) — sans le droit, « la clé n'**EST PAS TOUCHÉE**. On ne
peut pas abîmer ce qu'on n'écrit pas » ; garde-fou ② (l. 48-52) — les taux
d'abord, et si leur écriture casse, `app:stammdaten` n'est pas écrit du tout,
« sans cet ordre … la disparition silencieuse d'un salaire » ; et ⑦ (l. 570-580,
F3 du 01.10) — on n'écrit que les lignes qui changent, et une page qui n'a pas
lu rend `alleZeilen`, « **et surtout pas par une liste vide** ».

**Donc le risque de la pose n'est pas la perte d'un salaire : c'est l'adresse.**
Le geste est sûr quand il atteint la bonne cellule ; rien dans le dépôt ne
garantit aujourd'hui qu'un joueur l'atteigne.

### La demande, précise, pour le lot qui tient le jeton `App.jsx`

Une seule ancre suffit à rendre la décision 1 exécutable par l'écran, et elle
doit porter l'identité, pas le mot :

```
data-anker="lohn-satz-grundlohn"  data-id={m.id}     sur l'input de src/legacy/App.jsx:14065
```

(La forme suit la mesure du §13 de `K9-PORTIQUE-AVANT-LE-JEU.md` : l'ancre
nomme le rôle, `data-id` porte l'identité — jamais l'identité cuite dans
l'ancre.) Deux ancres de plus feraient du bien au même geste sans rien coûter :
`lohn-satz-fest` et `lohn-satz-zusatz` sur les l. 14110 et 14119, qui
partagent aujourd'hui la classe du premier.

**Je signale, je ne pose pas** : `src/legacy/App.jsx` n'est pas mon fichier, et
le jeton est à un autre lot.

### Ce que cela change pour la décision 1

La clause 480 dit : **par l'écran, jamais par script, jamais à la main dans la
base.** Mesuré, les trois chemins sont aujourd'hui fermés pour les quinze :
l'écran n'a pas de prise, le script est interdit, la base est interdite. **Ce
n'est pas une objection à la décision : c'est le défaut d'app que ce geste
devait trouver, et il l'a trouvé avant d'être joué.** Une ancre le rouvre.
