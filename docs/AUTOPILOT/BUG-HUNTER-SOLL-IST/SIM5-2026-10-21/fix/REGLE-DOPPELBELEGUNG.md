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
