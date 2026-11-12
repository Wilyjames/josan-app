# A15 — le plan décide, le manager cherche, la personne le sait

**Ligne :** O6 (« les moyens »), branche `sim5/korrektur-o6`.
**Ordre :** le propriétaire, 22.10 à 20 h 58 et 21 h 00 (CONSIGNES-SIM5.md l.288-292).

> « le unterkunft doit etre decider egalement ds le wochenplannung »
>
> « et quand c est fait le unterkunft manager voit qu il doit chercher le
> logement,, et la personne concerner voit sur ces info q un unterkunft a ete
> freigegeben »

---

## §0 — Ce que la source primaire me confie, et ce qu'elle ne me confie pas

Le relais du coordinateur disait « tu prends A15 **en entier** ». La source
primaire ne dit pas cela. Elle répartit, mot pour mot :

> « Construction : O7 (notifications/todo : la tache du manager et l'avis au
> MA) + O3/O6 (la decision dans le plan et le domaine Unterkunft) + O1 (ecran
> MA) »

Ma part est donc **« le domaine Unterkunft »** : les *faits*. Les cloches sont
à O7, l'écran du MA et le Kasten du Wochenplan à O1, la décision côté plan à
O3. Je n'ai pas élargi mon périmètre pour les couvrir — ce serait prendre le
travail d'autres lignes sans que le coordinateur l'ait décidé, et deux lignes
qui construisent la même chose se marchent dessus au train.

**La preuve à l'écran que l'ordre demande m'est interdite** (aucun compte
staging, aucun navigateur). Elle revient aux lignes de mesure : S1-planung
décide, le train Unterkunft voit sa tâche, S1-ma voit « freigegeben ». J'ai
mesuré par **lecture du code**, et je le dis comme tel.

---

## §1 — La thèse du lot était déjà vraie, et il faut le dire

« Une source, deux portes » : **c'est déjà le cas.** Mesuré :

| Question | Réponse mesurée |
|---|---|
| La porte du plan existe-t-elle ? | **Oui** — `App.jsx:10923`, un `JosanWahl` sur le Kasten |
| Écrit-elle dans le même magasin ? | **Oui** — `unterkunftRepository.tagSetzen` |
| Passe-t-elle par la même porte ? | **Oui** — `torWache("unterkunft")`, sans exemption (seul `mitarbeiterEntfernt` est exempté) |
| Laisse-t-elle un Verlauf ? | **Oui** — `tag_gesetzt` / `tag_entfernt` / `umgezogen` |

Donc `ABW-PLAN-UNTERKUNFT-01` **n'est pas un écran manquant** : le geste
existe. Ce lot n'avait rien à réparer de ce côté, et je ne vais pas inventer
une correction pour avoir l'air d'avoir travaillé.

---

## §2 — Le vrai défaut : le premier pas était inatteignable

La maison porte les pas d'une recherche de logement
(`entscheidung.js:1110`) :

```
bedarf_bestaetigt → angebot_gefunden → gewaehlt → gebucht → beendet
```

Le premier, « Bedarf bestätigt », veut dire : *le besoin est confirmé, l'offre
reste à chercher.* C'est **exactement** l'état que l'ordre de le propriétaire
demande — « le manager voit qu'il doit chercher le logement ».

Mais `entscheidungFehler` exigeait `angebotName`, `quelle` et `kostenEuro`
**dès** `wahl === "unterkunft"`. Il fallait donc *avoir déjà trouvé l'offre*
pour avoir le droit de dire qu'on la cherchait. Le pas n°1 ne s'atteignait
jamais.

**Le refus le disait lui-même**, et c'est la plus courte preuve du défaut :

> `Das **gewählte** Angebot ist Pflicht.`

L'offre **choisie**, exigée au pas où rien n'est choisi. Et le défaut de la
porte le confirmait : `entscheidungFesthalten` retenait `"gewaehlt"` quand
l'appelant ne disait aucun pas — la maison *supposait* l'offre déjà trouvée.

Voilà pourquoi ni la tâche du manager ni l'avis au MA n'existaient : **l'état
dont ils découlent était interdit.**

---

## §3 — La correction : le verrou est déplacé, jamais retiré

Les trois exigences partent maintenant du pas où une offre est **affirmée**
(`angebot_gefunden`). Un coût sans sa source reste refusé — à l'instant où un
coût est avancé.

Et le défaut reste **celui de la porte**. C'est le piège de ce lot, et il
avait sa clause avant d'avoir sa correction : si `entscheidungFehler` s'était
donné son propre défaut, **tout dossier existant sans offre serait devenu
valable du jour au lendemain** — un allègement silencieux du contrat, qu'aucun
banc n'aurait vu. D'où `schrittVon`, une seule autorité, exportée par
`entscheidung.js` et lue par les deux côtés ; `repository.js` l.1999-2000 a
été remplacé **à lignes égales** pour l'appeler (ce fichier porte **1751
citations LAUF-4 par ligne** — le plus cité que j'aie touché ; une insertion
les aurait toutes décalées).

---

## §4 — Les deux bouts : aucun magasin neuf, aucun mot neuf

`src/modules/unterkunft/planFreigabe.js` (171 l., neuf) **déduit** les deux
destinataires du dossier qui existe déjà. Celui-ci porte déjà tout :

- **qui** → `mitarbeiterName` / `mitarbeiterId`
- **quelles nuits** → `von`, `bis`, `naechte`
- **quel chantier** → `baustelle`
- **la réservation** → `gebucht`

Une seule source, deux lectures. Pas de seconde liste : elle divergerait du
dossier dès le premier jour.

**La tâche du manager** (`sucheAufgabe`) est **nommée** — qui, quelles nuits,
quel chantier. C'est ce que l'ordre demande, et c'est ce qui manquait : la
cloche voisine `bedarfGlocken` donne un **compte par chantier** (« 2 ohne
Unterkunft ») qui ne dit ni qui ni quelles nuits.

**Elle ne disparaît que quand le logement est réservé** — `gebucht === true`,
ou le pas atteint `gebucht`, et rien d'autre. `gebucht === null` veut dire
« non dit », pas « refusé » (`repository.js` le dit en propres termes) : la
tâche **reste**. Une tâche qui partirait sur un inconnu serait un travail
perdu sans que personne l'ait décidé.

**L'avis au MA** (`freigabeHinweis`) tient dès la décision et ne meurt qu'avec
elle. Il ne disparaît pas à la réservation : **il se complète**, la maison se
nomme. C'est l'autre moitié de l'ordre — « et ensuite le logement réservé
quand le manager l'a trouvé ».

**Les nuits viennent de l'autorité de la maison**, `naechteRechnen`
(jours − 1, ou le compte plein en Nachtschicht), jamais d'une soustraction à
moi ; et un `naechte` déjà porté par le dossier **gagne**, parce que c'est
l'écran qui l'a calculé avec ses hypothèses (Anreise la veille, Abreise le
lendemain).

**L'identité porte le dossier, jamais les nuits** (n°453) : une identité qui
bougerait avec les dates se réécrirait à chaque correction, et
`meldungUnveraendert` répondrait « changé » pour toujours.

### Aucun mot surchargé

`wahl: "offen"` veut **déjà** dire « pas encore tranché entre logement et
route » (`WAHL_TEXT`, `UnterkunftEntscheidung.jsx:154`). S'en servir pour
« logement accordé, offre à trouver » mettrait deux faits sur un mot (n°326).
Le logement accordé est `wahl: "unterkunft"` au pas `bedarf_bestaetigt`, et
rien d'autre. Et `PLAN_FREIGABE_SCHRITT` **est** `UNTERKUNFT_SCHRITTE[0]`, pas
une constante parallèle qui pourrait dériver.

---

## §5 — Verdict

- Banc cible `sim5-a15-le-plan-decide-le-manager-cherche.test.js` : **17/17**.
- **Rouge d'abord, et sur le bon motif** : 3 rouges / 14 verts au premier
  tour — ④ et ⑦ sur `Das gewählte Angebot ist Pflicht.` (le défaut), ⑰ sur
  les cinq langues.
- **Dit net :** les clauses ⑧ à ⑯ mesurent la déduction, qui est du code
  **neuf** — elles n'ont jamais été rouges. Seules ④, ⑦ et ⑰ l'ont été.
- Module Unterkunft : **81 fichiers, 1109 clauses, 0 rouge.**
- Gate Sweep : 677 portes, 4213 gruen, **0 rot**, 3234 ohne, ohneTor 68 —
  inchangé, ce lot n'ajoute aucune porte.
- `repository.js` **2271 lignes inchangé** ; `i18n.js` **3650 inchangé**, ses
  six citations relues, 0 écart.
- Quatre sondes de mutation, chacune avec son assertion d'applicabilité. **La
  troisième n'a pas mordu du premier coup** : j'avais ajouté à `ukSucheId` un
  paramètre que l'appelant ne passe pas, donc l'identité valait `…:undefined`
  des deux côtés — la sonde était mauvaise, pas la clause. Refaite en faisant
  réellement dépendre l'identité des nuits (`uk-suche:e1:4` contre
  `uk-suche:e1:7`, imprimés), elle mord.

**Réserve, la même qu'au lot précédent :** je réponds du français et de
l'anglais ; le turc, le polonais et le roumain suivent le registre du
dictionnaire mais méritent l'œil de quelqu'un qui les parle. La clause mesure
**qu'elles sont traduites**, jamais leur libellé — et elle passe par `ttFor`,
la porte de la maison, pour qu'une clef présente mais inatteignable ne donne
pas un faux vert.

---

## §6 — Un second défaut trouvé en mesurant, et NON corrigé ici

La porte du plan (`tagSetzen`) **ne consulte pas le verrou du mois clos.**
Tous les autres gestes du magasin qui déplacent des nuits comptées le font :
`belegungAendern` (l.460), l'`Auszug` (l.687), son retour (l.731), les
Zahlungen. La maison y a même écrit sa règle :

> « LE ✎ FAIT LA MÊME ÉCRITURE QUE LA PORTE DE SORTIE, IL PASSE PAR LE MÊME
> VERROU. »

Le verrou n'existe qu'**à l'écran** (`App.jsx:10920`, `if(monatSperrt(d))
return;`) — et il y est **incomplet** : il teste le mois du *jour affiché*,
alors que `tagSetzen` raccourcit un séjour à `tagVorher(datum)` et peut donc
effacer des nuits d'un mois **postérieur** (un séjour septembre→novembre, un
logement posé le 15 octobre : les nuits de novembre partent sans que novembre
soit consulté).

**Pourquoi ce n'est pas dans ce lot :** ce n'est pas ce que A15 demande, et
élargir un lot sur ma seule initiative est exactement ce que je reproche au
relais. C'est inscrit dans `etat/O6.json` comme défaut mesuré et non construit,
pour le lot suivant ou pour qui le prendra. Il est dans mon périmètre.
