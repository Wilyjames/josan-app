# A14 — LE CONTRAT DE LA PORTE

> **AMENDÉ LE 22.10.2026, APRÈS AVOIR POSÉ LA PORTE.** Ce document a d'abord
> été écrit *pour O1*, avant la porte. La coordination m'a ensuite rendu A14
> en entier ; en l'implémentant, **deux choses que ce contrat affirmait se
> sont révélées fausses**, et elles sont corrigées sur place, marquées
> « CORRIGÉ ». Le reste a tenu tel quel. La porte livrée est
> `aktenRepository.punktGeprueft` ; son banc est
> `src/modules/projekte/__tests__/sim5-a14-die-pforte-zeichnet-ab.test.js`.
>
> **① LA CLÉ DE `pruefungen` N'EST PAS LE NUMÉRO.** Le contrat disait « clé =
> le numéro du point » puis, deux sections plus bas, que ranger sur le numéro
> était faux pour les `.4.x` : il se contredisait. C'est la **clé stable** qui
> range, partout, et l'écran la reçoit sur la ligne (`z.schluessel`, avec
> repli sur `nr` pour les seize points fixes, dont le numéro EST stable).
> C'est l'option (a) du §3 ①, pas la (b) : une ligne dans l'écran, et la
> clé ne quitte jamais la couche des données.
>
> **② LA FORME `_<repo>Roh` N'EST PAS CE QUE LE BALAYEUR EXIGE.** Mesuré :
> `aktenRepository` est un objet exporté nu — ni `mitWache`, ni suffixe
> `Roh` — et ses quatre méthodes sont bel et bien dans `gate-sweep.json`. Ce
> que le balayeur résout, c'est `<repoExporté>.<méthode>` ; ce qu'il perd,
> c'est une écriture **sortie** de la méthode. Mon piège ③ disait la forme là
> où la règle est le **lieu**. La leçon d'ABW-CHAT-203-01 reste entière, elle
> était juste mal énoncée.
>
> **ET UNE CHOSE QUE LE CONTRAT NE PRÉVOYAIT PAS :** le balayeur lit cette
> porte comme « décidante » (son nom porte `pruef`) et réclamait un avis
> (N1). Une cloche par case serait le bruit que le balayeur nomme lui-même.
> Le lecteur est donc **déclaré et vérifié** par le moteur :
> `@leser aktenRegisterAus src/modules/phasec/PhaseCSchirme.jsx` → N7.


*Écrit à la demande du coordinateur cloud (22.10.2026, 21 h 14 UTC) : « écris
dans fix/ le contrat exact de la porte (signature, champs, qui horodate), sans
toucher App.jsx ». **App.jsx n'est pas touché**, et aucune porte n'est écrite
ici : ce document est un contrat, pas une implémentation.*

L'écran est livré (`0c78f780f`, branche `sim5/korrektur-checkliste-a14`). Il ne
manque que l'étage qui écrit. Voici ce que l'écran consomme, au mot près, et
les trois pièges que j'ai mesurés en le construisant.

---

## 1. CE QUE L'ÉCRAN ATTEND — les deux seules entrées

```jsx
<Checkliste … pruefungen={…} onPunktGeprueft={…} />
```

### `pruefungen` — un objet, clé = LA CLÉ STABLE DU POINT

> **CORRIGÉ le 22.10 :** cette section disait « clé = le numéro du point ».
> C'est la clé stable (`z.schluessel`, repli `z.nr`). Les exemples ci-dessous
> gardent des numéros pour rester lisibles : pour les seize points des
> sections 1 à 3, la clé EST le numéro ; pour une ligne de matériel, lire
> `"a:std-sh2-scheibe"` là où l'exemple montre `"A.3.2"`.

```js
pruefungen = {
  "A.2.1": {
    geprueft:   true,                      // l'ÉTAT, et rien d'autre ne le dit
    geprueftVon: "Nom Prénom",             // la personne, telle qu'elle est nommée
    geprueftAm: "2026-10-22T19:12:04.511Z",// ISO ; la PORTE l'a posé (cf. §2)
    rolle:      "Bauleiter",               // son titre au moment du contrôle
  },
  "A.3.2": {
    geprueft:   false,                     // repris
    geprueftVon: "Nom Prénom",             // CONSERVÉS : décocher n'efface pas
    geprueftAm: "2026-10-21T08:03:00.000Z",
    zurueckVon: "Autre Nom",
    zurueckAm:  "2026-10-22T19:40:00.000Z",
  },
}
```

- **Absent = vide.** Un point sans entrée est dessiné exactement comme avant :
  `<span className="ckl-box" role="img" aria-label={tt("Nicht geprüft")} />`.
  Jamais pré-coché, par construction — l'état ne vient d'aucun défaut.
- **Les noms ne sont pas de mon invention** : `geprueftVon` / `geprueftAm` sont
  ceux que `src/modules/kraftstoff/repository.js:1712` emploie déjà pour un
  contrôle humain. Un troisième jeu de noms pour la même chose serait une
  divergence de plus.
- `rolle`, `zurueckVon`, `zurueckAm` sont **facultatifs** : l'écran les montre
  s'ils sont là, il ne les réclame pas.

### `onPunktGeprueft(nr, geprueft)` — le geste

```js
onPunktGeprueft: (nr, geprueft) => { /* …passe la porte… */ }
```

- `nr` : le numéro du point tel que l'écran l'affiche (`"A.2.1"`, `"B.4.3"`).
- `geprueft` : **l'état voulu**, déjà inversé par l'écran (`!geprueft`). Ce
  n'est pas un « bascule » : la porte reçoit la cible, pas l'ordre de basculer.
  Deux clics qui se croisent écrivent donc deux fois la même valeur au lieu de
  s'annuler — c'est voulu (Gate Sweep, DOUBLE CLICK / IDEMPOTENCE).
- Il est appelé **dans le `geste()` de l'écran** :
  ```js
  try { fn(); } catch (e) { setFehler(tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  ```
  **Conséquence à ne pas manquer : le `message` de toute erreur jetée par la
  porte part dans `tt()`.** Il doit donc être une clé du dictionnaire, posée
  dans les cinq langues, sinon le refus s'affiche en allemand nu. C'est le
  même piège que `n356-waechter-und-gruende-sprachen-deutsch` garde ailleurs.
- L'écran n'attend rien en retour (il n'est pas `async`) : c'est l'appelant qui
  relit et repasse `pruefungen`.

---

## 2. QUI HORODATE : LA PORTE, et elle seule

**L'écran ne peut pas le faire, et le banc le lui interdit** :
`u3-checkliste-charte-und-sprachen`, bloc ⑥ ② — `expect(JSX).not.toMatch(/new
Date\(/)`, avec ce motif : « une vue qui s'horodate elle-même fabrique une
attestation ».

Donc : **si la porte ne pose pas l'heure, l'heure n'existe nulle part.** Ce
n'est pas un détail d'implémentation, c'est la condition que la note 29 amendée
nomme (« avec son nom et l'heure »). Une case cochée sans heure ne satisfait
pas l'amendement.

De même pour le nom et le rôle : ils viennent de la **session**
(`verlaufAkteur()` / `akteurPerson(akteur)` de `src/lib/verlauf.js`), **jamais
d'un argument de l'écran**. L'écran ne les connaît pas et ne les passe pas —
exprès : un nom passé par la vue serait un nom qu'un appelant peut choisir.

L'affichage, lui, est déjà fait : `tsLabel` de `src/lib/format.js` (fuseau de
Berlin, année portée, heure seule le jour même). La porte écrit l'ISO, l'écran
le lit avec le lecteur de la maison.

---

## 3. LES TROIS PIÈGES MESURÉS

### ① LE PIÈGE SÉRIEUX : `A.4.x` est un numéro de POSITION, pas une identité

`src/lib/checkliste.js:922-928` fabrique les lignes de matériel ainsi :

```js
[...gruppen.values()]
  .sort((a, b) => (SORTEN_REIHE.indexOf(a.sorte) - SORTEN_REIHE.indexOf(b.sorte))
    || a.name.localeCompare(b.name))
  .map((g, i) => ({ nr: `${prefix}.4.${i + 1}`, material: g.name, … }))
```

L'indice `i` vient du **plan**, après regroupement et tri. **Si un matériel est
ajouté, retiré ou renommé, `A.4.3` ne désigne plus le même matériel.** Une
coche rangée sous la seule clé `"A.4.3"` migrerait donc **silencieusement** sur
un autre article — une attestation de contrôle sur une chose que personne n'a
contrôlée. C'est exactement le genre de faux qu'A14 existe pour empêcher.

Les seize points des sections 1 à 3 (`A.1.x`, `A.2.x`, `A.3.x`, `B.1.x`…) ne
courent pas ce risque : leurs `nr` viennent de tables de libellés fixes
(`A_LABEL`, `B_LABEL`). **Le piège ne concerne que `.4.x`.**

L'identité stable existe déjà, juste au-dessus, l. 917 :

```js
const k = norm(m.artikelId) ? "a:" + norm(m.artikelId) : "n:" + norm(name);
```

**Ce que je propose** — et c'est à trancher, pas pour moi :

- **(b), sans toucher l'écran :** la porte range sous la clé stable
  (`"a:…"` / `"n:…"`), et le lecteur qui construit `pruefungen` **remappe vers
  le `nr` du jour**. Une clé qui ne correspond plus à aucune ligne
  d'aujourd'hui **n'entre pas** dans `pruefungen` : le point redevient vide,
  ce qui est la bonne réponse — le matériel qu'on avait contrôlé n'est plus au
  plan. Rien à changer chez moi.
- **(a), plus propre à terme :** l'`Entwurf` expose `schluessel` sur chaque
  ligne, et l'écran lit `pruefungen[z.schluessel || z.nr]`. **C'est une ligne
  dans mon écran et je la fais sur demande** ; mais cela touche
  `lib/checkliste.js`, qui n'est ni mon lot ni le tien seul.

Je n'ai pas tranché à ta place. Ce que je dis avec certitude : **ranger sur
`nr` seul est faux pour `.4.x`**, et le défaut serait muet.

### ② La ligne `A.4` sans indice n'est pas un point

`materialOhneInhalt` (l. 940) rend **une** ligne `nr: "A.4"`, `material:
"Material"`, parfois `entfaellt: true` — un bouchon qui dit « l'autre section
porte le matériel » ou « l'Auftrag n'est pas tranché ». Elle reçoit pourtant
une case (`okKaestenAnzahl` la compte). **La porte devrait refuser une coche
sur une ligne `entfaellt`** : cocher une position qui ne s'applique pas ne veut
rien dire. Refus parlant, et traduit (cf. §1).

### ③ GATE SWEEP NE VOIT QUE CE QUI RESTE DANS LA MÉTHODE D'UN REPOSITORY EXPORTÉ

> **CORRIGÉ le 22.10 :** le titre disait `_<repo>Roh.<méthode>`. Faux :
> `aktenRepository` n'a ni `mitWache` ni suffixe `Roh`, et ses méthodes sont
> balayées. Le lieu compte, pas la forme du nom.

Mesuré à mes dépens sur ABW-CHAT-203-01 : j'avais extrait l'écriture dans une
fonction de module, et **sept contrôles sont passés `gruen → ohne`** avec le
motif « Nur Lesen: dieses Tor schreibt nichts in den Speicher ». Le balayeur
résout les appels `_chatRepositoryRoh.<méthode>`, pas une fonction de module.

**Donc : écris la coche DANS la méthode de la porte.** Si tu factorises, que
l'appel reste `_projekteRepositoryRoh.<méthode>(…)`. Et n'ajuste pas
l'instrument : `src/diagnose/gate-sweep.json` se réécrit **par l'outil seul**.

---

## 4. LA FORME QUE JE SUGGÈRE, dans l'idiome de la maison

Rien d'inventé : c'est la forme de `aktenRepository.setzen`
(`src/modules/projekte/repository.js:136`) et de `varianteAnnehmen` (l. 414).

```js
// dans _projekteRepositoryRoh (ou _aktenRepositoryRoh), pas dans une fonction
// de module — cf. piège ③.
async punktGeprueft(akteNr, punkt, geprueft,
  { drole = null, schreibRechte = undefined, akteur = null, grund = "" } = {}) {
  const wer = akteurPerson(akteur) || verlaufAkteur();
  const rechte = schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte;
  if (!darfSchreiben("projekte", wer, rechte)) throw …;   // WRONG ACTOR
  // …monatSperrePruefen si la Checkliste tombe dans un mois clos (CLOSED MONTH)
  const jetzt = new Date().toISOString();                 // ICI, et nulle part ailleurs
  // geprueft  : { geprueft:true,  geprueftVon:wer, geprueftAm:jetzt, rolle:… }
  // décochage : { geprueft:false, geprueftVon:<conservé>, geprueftAm:<conservé>,
  //               zurueckVon:wer, zurueckAm:jetzt }
  await logEreignis({ aktion: "checkliste.punkt-geprueft", domaene: "projekte",
    akteur, ref: akteNr, details: { punkt, geprueft },
    vorher: <l'état d'avant>, nachher: <l'état d'après>, grund });
  return …;
}
```

Et la porte sortira par `mitWache(_…Roh, torWache("projekte"), …)` comme ses
sœurs (l. 605).

**Les onze contrôles que le balayeur lui posera** (ses propres `kriterien`) :
GOOD ACTOR · WRONG ACTOR · LIVE RIGHT REMOVED · CLOSED MONTH · MISSING REASON ·
STALE VERSION/CAS · DOUBLE CLICK · IDEMPOTENCE · AUDIT · NOTIFICATION ·
RÜCKWEG. Le RÜCKWEG est déjà écrit dans le contrat : c'est `zurueckVon` /
`zurueckAm`, et il **n'efface pas** l'aller.

---

## 5. CE QUI N'EST PAS DANS CE CONTRAT, et qui reste une décision

- **Le papier.** Le PDF imprime toujours le carré vide, et
  `CHECKLISTE_KASTEN_HINWEIS` (« Ein leeres Kästchen ist kein OK ») reste vrai
  mot pour mot. Que le document **porte** les coches est une décision de plus,
  que personne n'a prise.
- **Le branchement.** `App.jsx` est à O1 et je n'y touche pas. Tant qu'il ne
  passe ni `pruefungen` ni `onPunktGeprueft`, `darf` est faux et l'écran est
  **exactement celui d'avant** — la livraison est inerte à la fusion.
- **Le mot français.** La maison dit déjà « Vérifié » pour `Geprüft` et « Non
  contrôlé » pour `Nicht geprüft`. Les deux ne font pas la paire dans une même
  colonne ; je ne les ai pas harmonisés, parce que toucher le second toucherait
  `NkRegister` et `DiagnoseView`. À la coordination de trancher.
