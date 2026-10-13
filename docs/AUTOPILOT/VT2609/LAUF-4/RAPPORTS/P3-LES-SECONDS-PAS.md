# Les seconds pas, nommés — de quoi poser au registre

Lot commandé après le rejeu du train 15 : j'avais mesuré que cinq ancres de
preuve valent encore **zéro après l'ouverture de la case**, donc qu'il manquait
un pas de plus. Voici lequel, pour chacun. **C'est une lecture de code, pas une
passe** : aucun navigateur n'a été dépensé, et M3 n'a qu'à écrire.

Arbre lu : `beee16b74` (socle `c0029a2b4`, train 15).

## D'abord, un cadrage qui réduit le lot de cinq à trois

Deux des cinq ancres que la commande nomme **sont déjà prouvées**, et il serait
faux de les compter comme bloquées :

- **`schicht-detail` est PROUVÉ** (forme `OUVERT_PAR_LE_PAS`) : il naît de
  `wochenplan.zelle.zusatz.detail`, qui est bien atteignable après le préalable.
  Mon relevé « 0 après le préalable » portait sur l'état **avant** de jouer ce
  maillon, pas sur un blocage.
- **`wochenplan.zelle.zusatz.leer` est PROUVÉ** aussi, et c'est le gain du
  préalable.

Restent donc **trois** familles, et aucune ne demande le même genre de pas.

---

## ① `wochenplan-material` — ce n'est pas un pas, c'est une DONNÉE

**Ce qui manque n'est pas un geste.** Le détail du Kasten rend **un bloc par
jour planifié** (`b.days.map((D,d)=>{const on=tagGeplant(D);if(!on)return null;`),
et dans chaque jour la section Material n'est rendue **que si ce jour porte au
moins une position** :

```js
{(()=>{const rows=b.mat.map((m,mi)=>({m,mi})).filter(({m})=>(+(m.tag??0))===d);
  return rows.length?(<div className="k2-teamwrap" data-anker="wochenplan.material">…
```

- **nature de l'ancre** : `<div>` — un **constat**, pas un geste.
- **condition** : `rows.length` > 0, c'est-à-dire `b.mat` contient une position
  dont le `tag` est le jour rendu.
- **a-t-il une ancre ?** sans objet : il n'y a pas de second geste à ancrer.

**Ce qu'il faut écrire au registre** : pas un maillon de chaîne, mais une
**condition de base** — « la case ouverte doit porter une position de matériel
sur un jour planifié ». Et pour une passe : ouvrir une case **qui a du
matériel**. Un échec sur une case sans matériel est une fausse absente, de la
même famille que les quatre écrans conditionnés aux données.

> Nuance utile : le détail porte aussi un filtre « Nur dieser Tag »
> (`data-anker="kasten.nur-tag"`), qui restreint l'affichage à un jour. Si une
> passe tombe sur un jour filtré sans matériel, l'ancre manque **sans que la
> base soit vide**. Le réglage se voit, lui, à cette ancre.

## ② `nachweis-panel` — un préalable EN DEUX TEMPS, et le second existe déjà

`sd-nachweis` ne vit pas dans la case : il vit **dans le panneau Schicht-Detail**
(`SchichtDetail.jsx`), derrière une condition explicite :

```jsx
{personen !== null && (
  <div className="sd-sek sd-nachweis" data-anker="sd-nachweis">
```

- **nature de l'ancre** : `<div>` — un **constat**. Le registre la donne comme
  maillon de chaîne, et c'est la même erreur que pour `assistent.faden` : elle
  **nomme le panneau, pas le geste**.
- **le second pas est connu et déjà joué ailleurs** :
  `wochenplan.zelle.zusatz.detail`, le bouton qui ouvre le Schicht-Detail —
  exactement celui qui prouve `schicht-detail`.
- **condition** : `personen !== null`, et le code explique la distinction, qui
  n'est pas un détail — « `null` n'est pas `[]`. Une liste VIDE veut dire
  “personne n'est inscrit ce jour-là”, et le panneau le dit ; `null` veut dire
  “on ne m'a rien donné à lire”, et alors le panneau se tait ». Donc l'ancre
  manque quand l'intégrateur ne câble pas `personen`, pas quand l'équipe est
  vide.
- **ses deux ancres de preuve**, une fois le panneau là : `nw` est rendue
  **sans condition** (`<section className="nw" data-anker="nw">`, dans
  `NachweisPanel.jsx`), et `nw-kasten` est posée par un composant
  (`<Sektion anker="nw-kasten" … offen>`), donc présente et dépliée d'office.

**À écrire au registre** : la chaîne de `nachweis-panel` est
`wochenplan.karte` → `wochenplan.zelle.zusatz.detail` → puis `sd-nachweis` se
**constate**. Les deux premiers sont des gestes, le troisième non.

## ③ `baustellen-checkliste` — le registre nomme un pas qui n'existe QUE dans le cas ambigu

```js
const anrWaehlbar = anrAuswahl.anrs.length > 1;
…
{anrWaehlbar && (
  <div className="phc-anr" role="group" … data-anker="phasec.anr-wahl">
```

- **`phasec.anr-wahl` n'existe que si la Baustelle porte PLUS D'UNE A-Nummer.**
  Avec une seule, la Checkliste s'ouvre **sans ce pas** ; avec zéro, elle
  refuse, et le texte le dit : « Diese Baustelle trägt keine A-Nummer — eine
  Checkliste entsteht nur für eine Baustelle mit eindeutiger A-Nummer ».
- **nature** : `phasec.anr-wahl` est un `<div role="group">` — un **constat** ;
  `phasec.anr-waehlen` est bien un `<button>`, le geste de désambiguïsation.
- **le vrai pas d'ouverture est ailleurs** : la Checkliste s'ouvre par
  `phaseCOeffnen({schirm: CHECKLISTE, …})`, atteint depuis l'écran de l'AKTE
  (`akte.checkliste-oeffnen`) ou depuis le plan — **pas depuis la case**.

**À écrire au registre** : la chaîne doit nommer le geste d'ouverture
(`akte.checkliste-oeffnen`), et ranger `phasec.anr-wahl` / `.anr-waehlen` comme
un **pas conditionnel**, joué seulement quand la Baustelle porte plusieurs
A-Nummern. Tel quel, la chaîne est injouable sur une Baustelle sans ambiguïté —
c'est-à-dire sur le cas normal.

---

# Deux autres portes mal décrites, trouvées en chemin

Elles n'étaient pas dans la commande, mais elles expliquent deux échecs de plus
et elles sont de la **même famille** que `assistent-befehl` : le registre nomme
un panneau, un conteneur ou un état, là où la porte est autre chose.

**`nav-tasten` : la porte est une TOUCHE DU CLAVIER.** Le registre donne
`schale-schirm-titel`, qui est un `<div>` — ma passe l'a constaté présent et n'a
donc rien cliqué, à juste titre. Le panneau s'ouvre par le gestionnaire de
touches : `else if(r.aktion==="blatt")setTastenBlatt(true);`. Aucun geste
cliquable ne l'ouvre. **C'est une porte qui se dit en touche**, comme celle de
`assistent-befehl` se dit en phrase.

**`dokument-ansicht` : la porte est un appel, pas une ancre.** Le registre donne
`phasec.voile` puis `phasec.panel` — or `phasec.voile` **est** le voile
lui-même (`<div className="phc-voile" role="dialog" aria-modal="true">`), monté
par `phaseCOeffnen({schirm: DOKUMENT, dokumentId})`. Les gestes réels sont ceux
qui appellent cette fonction : `ln-postfach.oeffnen`,
`datencenter.fiche.oeffnen`, `akte.dokument-oeffnen`. La chaîne nomme donc
l'arrivée, pas le chemin.

---

# Ce qui revient à K16, et ce qui revient au registre

**Rien de ce lot ne demande une ancre nouvelle.** C'est le point utile pour
K16 : contrairement au premier préalable — le geste qui ouvre une case, qui
n'avait aucune ancre et que j'ai dû viser par sa classe — **tous les seconds pas
identifiés ici ont déjà leur ancre** (`wochenplan.zelle.zusatz.detail`,
`akte.checkliste-oeffnen`, `phasec.anr-waehlen`). Deux cas n'ont pas de geste du
tout, et aucune ancre n'y changerait rien : une **donnée** pour le matériel, une
**touche** pour le clavier.

Donc le blocage n'est pas un manque d'ancres, **c'est un manque d'exactitude des
chaînes** — et cela se répare au registre, pas dans l'app. Quatre formes
d'inexactitude, toutes mesurées :

1. la chaîne **commence à l'intérieur** de quelque chose de fermé (le préalable,
   déjà corrigé au train 15) ;
2. la chaîne nomme un **conteneur ou un panneau** au lieu du geste
   (`sd-nachweis`, `phasec.voile`, `assistent.faden`, `schale-schirm-titel`) ;
3. la chaîne nomme un **pas conditionnel** qui n'existe que dans un cas
   particulier (`phasec.anr-wahl`, qui exige deux A-Nummern) ;
4. il n'y a **pas de geste du tout** : une donnée (`wochenplan.material`), une
   touche (`nav.tasten`), une phrase (`assistent.befehl`).

La quatrième est la plus intéressante pour la doctrine : **une porte n'est pas
toujours un clic.** Tant que la chaîne suppose qu'elle l'est, ces écrans
resteront injouables sans être cassés.
