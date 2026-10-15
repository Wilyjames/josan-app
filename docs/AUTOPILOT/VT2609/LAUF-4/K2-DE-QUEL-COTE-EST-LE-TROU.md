# LOT K2 · **DE QUEL CÔTÉ EST LE TROU** — le tableau complet, lu ligne par ligne

Tête `e5bdf58a6`. Ceci achève le tableau que j'avais publié incomplet il y a deux heures, en disant
alors : « `ketten`, `entscheidung`, `klaerung`, `fgProblem`, `befund` : **PAS mesurés ligne par ligne,
donc absents du tableau** ». Ils y sont maintenant, **et chacun a été lu dans le balisage de sa ligne.**

## LA RÈGLE QU'IL SERT

> **Une porte qui vise une ligne existante est jouable quand DEUX choses sont vraies à la fois : la
> ligne porte son id dans un ATTRIBUT (pas seulement dans la `key` React), ET le geste porte l'id RÉEL.
> Il en manque une, la porte est bloquée — MAIS PAS PAR LE MÊME CAMP.**

## LE TABLEAU

| domaine | la ligne porte-t-elle l'id ? | le geste porte-t-il un id réel ? | **qui répare** | fautes |
|---|---|---|---|---:|
| `funktionen` | **oui** — `data-testid={"fnl-zeile-"+maId}` et deux autres (`FunktionsListe.jsx:286,377,396`) | **oui** (`m03`) | **personne — posé** | 0 |
| `notifications`·cloche | **oui** — `data-id={n.id}` sur les trois contrôles (`NotificationCenter.jsx:80,88,123`) | **oui** | **personne — posé** | 0 |
| `bestaetigung`·zeile | **oui** — `data-kasten={bi}` + `data-zeile={pi}` (`App.jsx:10728`) | **oui** | **personne — posé** | 0 |
| `rechnung` | *sans objet* — la carte ne porte pas d'id, mais rend `baustelle` et `nr` | — | **personne — posé** | 0 |
| `befund`·anlegen | *sans objet* — la ligne rend son label (`span.wis-rang-t`) | — | **personne — posé** | 0 |
| `lehren` | **oui** — `data-lehre={l.id}` sur les DEUX listes (`ErfahrungAbschnitt.jsx:177,344`) | non, prose | **LE GESTE SEUL** | 6 |
| `entscheidung` | **oui, DEUX FOIS** — `data-anker={"entscheidung."+e.id}` **et** `data-id={e.id}` (`WirtschaftCockpit.jsx`) | non, prose | **LE GESTE SEUL** | 12 |
| `datencenter`·document | **oui** — `data-testid={"dokument-"+d.id}` (`DatencenterView.jsx:638`) | non, prose `md:<…>` | **LE GESTE SEUL** | 4 |
| `dokumentregisterZeiger` | **non** — `key={v.zeiger.id}` seulement (`DatencenterSituationen.jsx:113`) | **oui** (`dr:q:re:…`) | **L'APP SEULE** | 11 |
| `ketten` | **non** | oui mais **composite** (`abwesenheit:2026-W49_0_2_0:jonas weber`) | **L'APP SEULE** | 12 |
| `anschlaege` | **non** — `key={a.id}` seulement (`MaAnschlaege.jsx:76`) | non, prose | **LES DEUX** | 5 |
| `klaerung` | **non** — `key={k.id}` sur un `div.ln-panel` nu (`DurchfuehrungBoard.jsx:401`) | non, prose | **LES DEUX** | 9 |
| `fgProblem` | **non** — `key={p.id}` sur un `div.drow` nu (`FgProbleme.jsx:68,93`) | non, prose | **LES DEUX** | 9 |
| `befund`·les modifiantes | **non** — `key={b.id}`, et la ligne porte `data-befund-status` mais PAS l'id (`Wirtschaft.jsx:581-582`) | non, prose | **LES DEUX** | 6 |

## CE QUE LE TABLEAU DIT, ET QUI N'ÉTAIT PAS VISIBLE AVANT DE L'AVOIR FINI

**① LE PLUS GROS BLOC N'ATTEND RIEN DE L'APP : 22 fautes** (`lehren` 6 + `entscheidung` 12 +
`datencenter`·document 4) sont sur des lignes **déjà balisées** — le travail est entier chez la fabrique
de gestes. **`entscheidung` à lui seul pèse 12, et sa ligne porte l'id DEUX FOIS.** C'est le meilleur
rapport du lot : douze gestes débloqués sans toucher une ligne de `src/`.

**② 23 fautes n'attendent rien des gestes** (`dokumentregisterZeiger` 11 + `ketten` 12) : les ids sont
réels, **c'est l'app qui ne les pose pas.** Pour `dokumentregisterZeiger`, c'est **une ligne de JSX** —
`data-zeiger={v.zeiger.id}` sur un `li` qui porte déjà `key={v.zeiger.id}` : la valeur est là, elle
n'est simplement pas dans le DOM. Pour `ketten`, c'est plus profond : l'id est composite et la chaîne
s'ouvre depuis une cellule du plan.

**③ 29 fautes attendent les deux camps** (`anschlaege` 5 + `klaerung` 9 + `fgProblem` 9 + `befund` 6).
Ce sont celles à traiter en dernier : **deux réparations pour un gain, et aucune ne suffit seule.**

**④ ET LA PRATIQUE QUI SÉPARE LES DEUX MOITIÉS DU TABLEAU TIENT EN UN GESTE D'ÉCRITURE** : les lignes
qui passent écrivent `data-<chose>={x.id}` **à côté** de `key={x.id}` ; celles qui bloquent écrivent
`key={x.id}` **seule**. La valeur est dans les deux cas déjà calculée, sur la même ligne de code.
**Ce n'est pas une fonctionnalité manquante, c'est un attribut qu'on n'a pas écrit.**

## CE QUE JE NE DIS PAS

Que ces 74 fautes soient toutes celles de mon lot — il en reste, et d'autres causes (portes sans
appelant : 17 ; mécanisme sans branche : 4). Et que ce tableau vaille pour les autres lots : **il est
lu sur MES quatorze domaines**, pas sur les leurs. La méthode, elle, se recopie : **ouvrir le composant
qui rend la ligne, et regarder si l'id est dans un attribut ou seulement dans la `key`.** Deux minutes
par porte, et aucune recherche automatique ne le remplace — j'en ai jeté deux aujourd'hui qui
prétendaient le faire.

---

# ⚠ CORRECTION DU 15.10 (même jour, en fin de session) — LA LIGNE `ketten` DE CE TABLEAU EST FAUSSE

Ce tableau classe `ketten` (12 fautes) en **« L'APP SEULE »**. **C'est faux :
elles attendent LES DEUX CAMPS.** La preuve, la mesure et les deux remèdes sont
dans `K2-CORRECTION-KETTEN-NEST-PAS-DU-SEUL-COTE-DE-LAPP.md`, écrit au même
commit. En deux lignes :

- **côté app** — le bouton qui OUVRE la chaîne (`kette.oeffnen`,
  `App.jsx:10741`) ne porte ni `bi`, ni `pi`, ni `d` : deux absents dans la
  semaine donnent deux boutons identiques. Remède d'une ligne, avec le modèle à
  copier treize lignes plus haut (`kasten.person-loeschen` + `data-kasten` +
  `data-zeile`) ;
- **côté geste, et c'est ce que ce tableau a manqué** — le `ketteId` des cinq
  portes (`abwesenheit:2026-W49_0_2_0:jonas weber`) emploie un vocabulaire de
  semaine ISO que le plan ne produit pas : `ketteId()` compose depuis
  `kontext.weekTag` = `week.tag` = `30.11-06.12.26`. Le geste se jouerait
  jusqu'au bout et c'est l'ORACLE qui trancherait faux.

**Pourquoi ce tableau s'est trompé, et ce que ça dit de son test.** Il
interroge « l'id est-il dans un ATTRIBUT ou seulement dans la `key` ? ». Un
dossier de chaîne n'est pas une ligne de liste : son identité est CALCULÉE par
une fonction (`lib/ketten/repository.js:185`). Le test ne pose aucune question
à une identité calculée — il a rendu une réponse sur la moitié du problème, et
je l'ai prise pour le tout.

**Le reste du tableau n'est pas remis en cause, et je dis où s'arrête ma
confiance** : les treize autres domaines portent sur des lignes de liste, où le
test est exact. Mais l'autre domaine classé « l'app seule »
(`dokumentregisterZeiger`, 11 fautes) n'a pas subi l'épreuve qui a attrapé
celui-ci — **essayer d'écrire le gabarit**. Je ne le reclasse pas ; je dis
qu'il n'est pas vérifié au même titre.
