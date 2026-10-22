# Règle « Doppelbelegung » — LE CONSTAT AVANT TOUTE LIGNE DE CODE

**Ligne O1 (la coque), branche `sim5/korrektur-o1`, 22.10.2026.**
Chantier transmis par le coordinateur cloud (`session_01CDZeM7WKAVjr3981bFWJjz`),
règle produit de Wilfrid du 22.10 17 h 35, **marquée « à confirmer »** par la
coordination elle-même.

> La règle relayée : « on ne doit pas pouvoir planifier 2 personnes sur le même
> Schicht à la même heure — ça doit bloquer ». Deux cas à bloquer avant
> l'écriture : **(a)** deux écritures sur le même créneau d'une même Schicht →
> la seconde refusée ; **(b)** une même personne sur deux Schichten au même
> moment → refusée pareil.

L'ordre imposé était : **mesurer d'abord**, et **s'arrêter** si le code ou
l'écran racontent un autre découpage que (a)/(b). Ils en racontent un autre.
**Aucune ligne de code n'a été écrite.** La question est posée dans
`COORDINATION.md` (entrée « QUESTION À WILFRID — Doppelbelegung »).

---

## 1. Ce que la maison fait AUJOURD'HUI : trois autorités, à DEUX mailles

La règle n'est pas absente. Elle existe **deux fois**, à **deux mailles
différentes**, chacune avec sa décision écrite et son motif — et une troisième
forme vit à l'écran seul.

| # | maille | autorité, fichier:ligne | décidée le | qui la LIT | qui REFUSE sur elle |
|---|---|---|---|---|---|
| ① | **le JOUR** — même personne, deux cases le même jour, **horaires ignorés** | `schonEingeplantAmTag`, `src/modules/antraege/logic.js:670` | 05.09.2026, terrain S03 | `tauschImPlan` (l.732) · `planTuer.js:191` (assistant) | **ces deux portes, et elles seules** |
| ② | **L'HEURE** — même personne, deux Schichten dont les horaires **se chevauchent** | `ruheVerstoesse(...).ueberschneidung`, `src/lib/woche.js:1141` | correction BUGS-947 · A.2 LL635-643 | **personne** | **personne** |
| ③ | l'écran | puce ambre `Doppel: N×`, `App.jsx:10854` sur `dayCount` (l.7801) | — | l'écran | personne |

### ① La maille du JOUR est DÉCIDÉE, et elle exclut les horaires EXPRESSÉMENT

`src/modules/antraege/logic.js:636-665` porte sa propre justification, et elle
répond d'avance à la règle relayée :

> « Ce que cette porte NE fait PAS, et il faut le lire :
>  · elle ne juge que le JOUR, **jamais les horaires** — *deux Schichten qui ne
>    se chevauchent pas restent un doublon*, parce que c'est ainsi que le plan
>    le dit déjà à l'écran (`dayCount`) et qu'**une règle d'horaires inventée
>    ici contredirait la puce** ;
>  · une Schicht où PERSONNE ne va (Storniert, Ausfall) n'occupe pas l'homme —
>    même autorité que partout ailleurs, `niemandVorOrt` ;
>  · la case qu'on échange est sautée : s'y retrouver soi-même n'est pas un
>    doublon. »

Le même bloc nomme la famille de défaut qu'il fermait, et c'est **mot pour mot**
celle de mon lot X04 :

> « Le plan, lui, SAIT le dire : `App.jsx` allume depuis longtemps la puce ambre
> « Doppel: 2× · Am selben Tag mehrfach eingeplant ». C'est la famille de défaut
> du n°191 retournée : **la règle existe et s'affiche, mais AUCUNE porte ne la
> consulte au moment où le fait arrive** — l'échange s'inscrivait, et l'homme
> devenait doublé en silence. **Un avertissement qui n'arrête rien n'est pas une
> règle : c'est une décoration.** »

La porte compare les noms par `gleicherName`, pas à l'octet (correction du
16.10, BUGS-947 S091-6), et lit l'occupant d'une case comme partout ailleurs :
`abgerechnet || gemeldet`.

### ② La maille de L'HEURE existe AUSSI — et personne ne la lit

`src/lib/woche.js:1094` `ruheVerstoesse(data, fromD, toD)` est le radar de repos
ArbZG (< 11 h entre fin de poste et début du suivant). Une correction BUGS-947
l'a **étendu au chevauchement**, et son commentaire décrit exactement le cas (b)
de la règle relayée :

> « `gap>=0` ecartait tout chevauchement : deux postes 06-14 et 10-18 le meme
> jour pour le MEME homme rendaient une liste VIDE — pas « zero heure de
> repos », mais « aucune violation ». Or **un double engagement est le cas le
> plus grave de la famille : l'homme ne peut pas etre aux deux endroits**, et
> les onze heures de l'ArbZG ne sont pas seulement rognees, elles sont
> impossibles. […] Le chevauchement se NOMME […] : `ueberschneidung` est vrai. »

**Et `ueberschneidung` n'est lu par personne.** Mesuré : le seul endroit où le
mot apparaît hors de `woche.js` et hors des autres domaines (LN, Abwesenheiten,
qui ont leurs propres `ueberschneidung*`) est `App.jsx:7849`, qui consomme
`ruheVerstoesse(data)` et ne garde que `{n, min}` tirés de `v.gap` pour peindre
la pastille `⏱ x.x h` (titre « Ruhezeit unter 11 h zwischen zwei Schichten —
Referenz ArbZG §5 »). Le drapeau est **jeté**.

C'est la famille **(ii) — une valeur que personne ne lit**, que ce même fichier
nomme trois fois. La règle d'horaires que Wilfrid demande est donc déjà
**mesurée**, et elle ne **bloque** rien.

### ③ Et la porte du plan À LA MAIN ne consulte AUCUNE des trois

`setP` (`App.jsx:9688`), la porte qui écrit un nom sur un jour — « elle fabrique
la paie », dit son propre commentaire — passe par `zellenEntscheidung` puis
`darfEingeplantWerden`. Mesuré :

* `grep schonEingeplantAmTag src/legacy/App.jsx` → **zéro occurrence** ;
* `SPERRE` (`src/modules/einsatzsteuerung/logic.js:286-302`) porte **six** codes
  — `dokument`, `abwesend`, `schulung`, `nicht_verfuegbar`, `unbekannt`,
  `kein_datum` — et **aucun** `doppelt` ;
* `darfEingeplantWerden` (l.433) reçoit `{datum, funktion, name, zweitfunktion}`
  et un contexte de Stammdaten/absences/documents : **elle ne voit jamais le
  reste du plan**. Elle ne peut pas, par construction, détecter un doublon.

→ **La prémisse du chantier est à corriger sur ce point** : `darfEingeplantWerden`
n'est pas la porte de cette règle, et ne peut pas le devenir sans lui passer le
plan entier. Les portes existantes de cette règle sont `schonEingeplantAmTag`
(maille jour) et `ruheVerstoesse`/`ueberschneidung` (maille heure).

---

## 2. Pourquoi le cas (a) ne se lit pas dans le modèle de données

« 2 personnes sur le même Schicht » **ne peut pas** se transposer tel quel : un
Kasten porte `blocks[bi].pers[]`, un **tableau de lignes de personnes**, et
`blocks[bi].days[tag]` porte **un seul** `uhrzeit` pour tout le Kasten-jour.
Plusieurs personnes sur la même Schicht au même horaire est donc le cas
**NORMAL** — c'est une **équipe sur un chantier**, et c'est tout l'objet de
l'écran. Bloquer cela fermerait la planification en entier.

Deux lectures possibles de (a), et aucune n'est « deux personnes » :

1. **deux écritures sur la MÊME CASE** (écrasement : le second efface le
   premier). La maison nomme déjà ce cas, et seulement côté assistant :
   `planTuer.js:65` `zeile_belegt` — « *Die Zeile ist seitdem belegt; es wurde
   nichts geschrieben* » (BUGS-947/JOSAN-V2-R07 : « la ligne a bougé entre
   l'aperçu et le oui »). Côté plan à la main, l'équivalent partiel est la
   simulation (`aktionVerdikt` → « inzwischen geändert »), qui ne couvre que
   l'affectation et la fonction, et seulement quand la simulation est active.
2. **la même personne deux fois** → c'est (b), déjà traité ci-dessus.

---

## 3. Pourquoi « à la même heure » est plus FAIBLE que la règle en vigueur

C'est le point qui impose l'arrêt, et il ne s'agit pas d'une nuance.

Aujourd'hui, pour **le même homme**, deux Schichten **06-14 et 14-22 le même
jour** sont un **doublon** : `schonEingeplantAmTag` les refuse au Tausch et à
l'assistant, et la puce ambre les compte à l'écran. Avec une règle « au même
moment », elles ne se chevauchent pas et deviendraient **permises**.

Coder (b) à la maille de l'heure n'ajouterait donc pas une garde : cela
**desserrerait** une règle décidée le 05.09, et **contredirait la puce** de
l'écran — précisément ce que le code s'est interdit par écrit.

Et une raison de sûreté s'y ajoute : `ruheVerstoesse` ne voit une Schicht que si
elle porte des horaires lisibles (`parseHM(e.von)`, `parseHM(e.bis)` ; les cases
sans horaire sortent du balayage). **Une règle qui ne juge que l'heure ne
garderait rien là où le plan n'a pas encore d'horaires** — c'est-à-dire sur une
grande partie du geste de planification, qui pose d'abord des noms.

---

## 4. Une divergence mesurée, à régler quelle que soit la réponse

L'écran et la porte ne lisent pas « qui occupe cette case » de la même façon :

* la puce ambre (`dayCount`, `App.jsx:7801`) ne compte que `e.gm`, soit la seule
  colonne **`gemeldet`** ;
* `schonEingeplantAmTag` lit **`abgerechnet || gemeldet`**, « sinon un homme
  décompté sous un autre nom passerait au travers ».

Donc un homme porté en `abgerechnet` sur une case et en `gemeldet` sur une autre
est un doublon **pour la porte** et **invisible pour la puce**. Deux autorités
pour une seule question, la famille que cette campagne poursuit. Ce n'est pas
une règle produit : c'est un défaut, et il tombe dans mon périmètre (`App.jsx`).
Je ne le corrige pas dans le même geste qu'une règle non confirmée — il est
noté ici et sera traité à part, rouge d'abord.

*Non mesuré, à ne pas supposer :* le filtre `wirk` de `weekEinsaetze` qui
alimente `dayCount` — donc si la puce compte ou non une Schicht `Storniert` /
`Ausfall`, là où `schonEingeplantAmTag` l'écarte par `niemandVorOrt`. À mesurer
avant tout geste sur la puce.

---

## 5. Ce qui serait fait, dès la réponse

Rien n'est écrit tant que la maille n'est pas confirmée. Dès qu'elle l'est :

* **rouge d'abord** : un banc qui pose le même homme deux fois (deux Kästen, le
  même jour, horaires chevauchants ET non chevauchants) et vérifie que la
  seconde écriture est **refusée AVANT `updateWeek`**, avec son motif à l'écran ;
* **par la porte existante** : `schonEingeplantAmTag` pour la maille jour,
  `ueberschneidung` pour la maille heure — **jamais une seconde liste**, et le
  motif par la phrase déjà traduite (`"Dieser Kollege ist an diesem Tag bereits
  eingeplant"` ou `"Die Person ist an diesem Tag schon eingeplant."`, les deux
  présentes dans les six langues) ;
* **toutes les portes d'écriture**, pas une : `setP` (plan à la main), l'assistant
  `planTuer` (déjà fermé), `tauschImPlan` (déjà fermé), la Wochenkopie / `dupB` /
  `dupAusfuehren`, et le volet matériel n'étant pas concerné ;
* `App.jsx` : **remplacer, jamais insérer** (loi du LAUF 4) ; voisins
  `src/modules/einsatzsteuerung`, `src/modules/antraege`, `src/lib/assistent`,
  `gate-sweep`, `--maxWorkers=1`, pas de suite complète.

`BEFUNDE-M4.jsonl` (`docs/AUTOPILOT/VT2609/LAUF-4/`) relu avant toute écriture :
six lignes, **aucune** ne touche le doublon, l'écriture du plan ni ces portes.

---

## 6. RÉTRACTATION de mon §4 — et ce qui en reste, mesuré

**22.10, 18 h 30.** Le coordinateur cloud m'a renvoyé à mon propre §4 (« la puce
ne compte que `gemeldet`, la porte lit `abgerechnet || gemeldet` »), jugé dans
mon périmètre et indépendant de la règle non confirmée. J'ai mesuré avant de
coder. **Mon §4 était faux comme écart : la divergence est une DÉCISION, nommée,
de Wilfrid, et deux bancs l'épinglent.**

### Ce que j'avais manqué

`src/__tests__/abgerechnet-traegt-die-zahlen-09-10.test.js` s'ouvre sur les mots
mêmes de Wilfrid, **09.10.2026** :

> « c'est le nom **abgerechnet als** qui va tatsächlich au chantier, c'est lui
> qui est payé… **tout sauf la Doppelschicht** se calcule avec abgerechnet als,
> il n'y a pas d'alternative ».

La Doppelschicht est donc l'**exception nommée** de la règle « tout se fonde sur
*abgerechnet als* ». Le banc `src/lib/__tests__/wortlaut-435-436-zeile-loeschen-
und-abgerechnet-als.test.js` porte ce titre en toutes lettres — « *Wortlaut 436 ·
tout se fonde sur « abgerechnet als », **sauf la Doppelschicht*** » — et l'écran
le rend visible : sous la colonne *Abgerechnet* vivent tous les autres chips
(charge, repos, note, absence, Scheine, ArbZG, remplacement) ; sous *Gemeldet*,
il ne reste **que** le Doppel.

Et `src/__tests__/bugs947/l03/L05-doppelte-schicht-kein-ueberlapp.test.js:185-198`
avait **déjà mesuré et documenté** l'écart exact que je croyais découvrir, avec
ses deux cas (A · doublon franc, la puce crie ; B · remplacement, la puce se
tait alors que la mesure du repos voit l'homme deux fois), et avait écrit ce
qu'il ne faisait **pas**, volontairement.

**Deux bancs l'épinglent par regex de source**, donc toute « correction » part
rouge :

| banc | assertion |
|---|---|
| `wortlaut-435-436…:83` | `/const dbl=pd\.gemeldet&&dayCount\[pd\.gemeldet\+"\|"\+d\]>1/` |
| `wortlaut-435-436…:84` | `/doppelt:!!\(pd\.gemeldet&&dayCount\[pd\.gemeldet\+"\|"\+d\]>1\)/` |
| `abgerechnet-traegt-die-zahlen…:49` | `/dayCount\[pd\.gemeldet\+"\|"\+d\]/` |

**C'est la deuxième fois dans ce lot** qu'un candidat que j'avais *déduit* se
révèle décidé (la première : la rétractation `LagerAbgleich`, geste F). La leçon
est la même et elle est à moi : **un candidat déduit n'est pas un écart.** La
divergence est réelle, mais elle est voulue, et la changer serait un changement
de **règle produit** — pas une correction. Aucune ligne n'a été écrite.

### Ce qui RESTE, et qui ne touche pas la décision de Wilfrid

La décision du 09.10 porte sur **quelle colonne** compte (`gemeldet`, pas
`abgerechnet`). Elle ne dit rien de deux autres points, que j'ai mesurés :

**① LA CLEF N'EST NORMALISÉE QUE D'UN CÔTÉ — et la maison a déjà corrigé ce
défaut exact deux fois.**

* côté ÉCRITURE, `weekEinsaetze` (`src/lib/woche.js:792`) pose
  `gm = clean(pd.gemeldet)` → les espaces sont **réduits et coupés** (`clean`,
  `format.js:20`), la casse est **gardée** ;
* côté LECTURE, `App.jsx:10131`, `10773` et `10854` redemandent la carte avec
  **`pd.gemeldet` BRUT** ;
* le quatrième lecteur, `App.jsx:10183` (le filtre des candidats), demande
  `clean(m.name)` — **lui seul** est d'accord avec la clef.

Donc une cellule portant `"Adel  Mansour"` (deux espaces) ou `"Adel Mansour "`
range son Einsatz sous `"Adel Mansour|3"` et le relit sous une autre clef : **la
puce se tait sur un doublon réel.** La casse non repliée laisse passer le même
défaut entre `"adel mansour"` et `"Adel Mansour"`.

Ce n'est pas une hypothèse de ma part : **c'est le n°321, et le n°393 l'a déjà
fermé pour la carte voisine**, mot pour mot (`format.js:106-113`) — « `arbzgMap`
posait ses avertissements sous `namensSchluessel(nom)|jour` […] et quatre
lecteurs la redemandaient chacun avec sa propre concaténation […] « Alain Pierre
Nguemnang|5 » ne trouvait jamais « alain pierre nguemnang|5 » : **mesuré à
l'écran** ». Dans la **même fonction** d'`App.jsx`, les trois cartes voisines
(`monthH` l.7805, `weekH` l.7814, `ruheJeTag` l.7852) passent **toutes** par
`namensSchluessel`, avec la loi écrite à côté : « clé de personne des deux côtés
— l'avertissement de repos ne peut pas dépendre d'une espace ». `dayCount` est
**le cinquième lecteur**, et le seul resté à la concaténation brute.

**L'OBSTACLE, et pourquoi je ne le code pas seul :** `namensSchluessel(pd.gemeldet)`
garde la décision de Wilfrid intacte (c'est toujours `gemeldet`, jamais
`abgerechnet`) mais **casse les trois regex ci-dessus**, qui épinglent la
concaténation littérale et non la propriété qu'elles énoncent. Ces deux bancs ne
sont **pas les miens**. Je ne réécris pas l'assertion d'un autre lot pour faire
passer mon correctif — c'est le précédent que je me suis donné le même jour sur
`agenten-bau7` (j'ai réparé mon code, laissé le banc, et documenté la
recommandation sans l'appliquer). **Question posée, geste non fait.**

**② LA SCHICHT ANNULÉE COMPTE COMME UNE OCCUPATION — le point que j'avais
marqué « non mesuré ». Il est mesuré.**

`weekEinsaetze` n'applique **aucun** filtre `wirk` : il attache `wirk` et
`status` et laisse trier le lecteur (`woche.js:1046` : « c'est au LECTEUR de
trier »). Et `dayCount` (`App.jsx:7801`) ne trie **rien** — son seul filtre est
`if(!e.gm)return;`. Donc une Schicht `Storniert` ou `Ausfallschicht` **compte**
pour la puce, là où la porte l'écarte (`niemandVorOrt`, `woche.js:1088`) et là où
la maison a tranché par écrit (n°185, `woche.js:1069` : « personne n'est allé sur
place »). Les voisines trient, elles : `monthH` ne compte que `x.wirk.zaehlt`,
`ruheVerstoesse` ne garde que `geplanteSchicht(e)`.

**L'OBSTACLE :** la puce dit « *Am selben Tag mehrfach **eingeplant*** ». Un
homme posé sur une Schicht annulée est-il encore « eingeplant » ? La porte dit
non, le mot de la puce dit peut-être oui. **Deux lots ont déjà légiféré sur la
sémantique de cette puce** (Wortlaut 436, L05) : je ne la change pas d'autorité.

### Conclusion de ce chantier, côté O1

| point | verdict |
|---|---|
| la règle (a)/(b) de 17 h 35 | **question posée**, plus faible que la règle en vigueur — rien écrit |
| mon §4 « gemeldet vs abgerechnet » | **RÉTRACTÉ** — décision de Wilfrid du 09.10, deux bancs l'épinglent |
| ① clef non normalisée (n°321 / n°393, cinquième lecteur) | **écart réel**, correctif connu, **bloqué par trois regex de bancs qui ne sont pas les miens** |
| ② Schicht annulée comptée (n°185 / `niemandVorOrt`) | **candidat réel**, sémantique de la puce déjà légiférée deux fois — à trancher, pas à deviner |

Trois questions, zéro ligne de code, et deux d'entre elles ne demandent qu'un
oui : ① « normaliser la clef des deux côtés par `namensSchluessel`, en gardant
`gemeldet` — et reformuler les trois regex sur la PROPRIÉTÉ (« le Doppel se
compte sur *gemeldet* ») plutôt que sur la concaténation » ; ② « une Schicht
annulée n'occupe personne, ici comme à la porte ».
