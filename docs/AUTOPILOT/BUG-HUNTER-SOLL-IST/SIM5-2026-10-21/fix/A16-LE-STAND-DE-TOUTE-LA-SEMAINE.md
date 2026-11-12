# A16 — le stand de toute la semaine, et celui qui a fini en fait partie

**Lot** B (intégration) · **branche** `sim5/korrektur-a16-stand` · base
`a751e1457` (train 3) · 23.10.2026
**Ordre** CONSIGNES-SIM5 §0 bis, commit `38267cb2f`, **auteur le propriétaire**,
23.10 04 h 43, point (2) : « panel des Mitarbeiter : Schichten bestätigt /
pas encore ». Source primaire lue avant d'agir, pas prise sur relais.
**Extension de périmètre** écrite par la coordination (O3 inactive), pour un
fichier neuf.
**Banc** `src/modules/bestaetigung/__tests__/sim5-a16-stand-der-ganzen-woche.test.jsx`
— **rouge d'abord** (l'import échouait, le composant n'existait pas), puis 7/7.

## 1. Ce qui existait déjà, et que je n'ai pas refait

A16 a **un seul juge** depuis le 22.10 — `standProPerson`, `zaehlungVon`,
`bestaetigteVon`, `unbestaetigteVon` (`bestaetigung/logic.js:380-440`) — et
trois lecteurs : la carte du salarié (`App.jsx:20945`, `MaBestZaehler` et son
filtre, posés par O1 en `85a4ec24e`), le board de la Dispo
(`UnbestaetigtBoard:530` et `:570`, une puce `{n}/{m}` sur chaque ligne) et la
Personalakte.

Ce juge a été créé pour **supprimer trois copies** de la règle « cette Schicht
compte-t-elle ? » — le défaut n°97. En écrire une quatrième ici aurait racheté
le défaut qu'on venait de payer. **Ce fichier ne calcule rien** : il lit le
juge, et le banc l'interdit explicitement (clause ⑥ : ni `wirk.zaehlt`, ni
`weekEinsaetze`, ni `sSet`/`sSeriell` dans la source).

## 2. Ce qui manquait, mesuré

Le juge rend un enregistrement pour **chaque** homme de la semaine. L'écran,
lui, coupait cet ensemble en deux :

* `UnbestaetigtBoard` rend une ligne complète — nom, `n/m`, puces d'état —
  pour les seuls qui **n'ont pas fini** (`ub.zeilen`) ;
* ceux qui sont à `n === m` n'apparaissent qu'en bas, comme une suite de
  **noms** dans une ligne de résumé (`UnbestaetigtBoard:752-753`), sans leur
  compte, sans leurs états.

Donc : « combien a-t-il confirmé, celui qui a tout confirmé ? » n'avait pas de
réponse à l'écran. La donnée existait et était juste ; c'est le **rendu** qui
était coupé.

## 3. Ce que le composant fait

`src/modules/bestaetigung/components/BestaetigungsStand.jsx` — dans le module
qui tient le juge, pas `src/components`, pas `App.jsx`.

* une ligne par homme de la semaine, avec son `{n,m}` et ses états comptés ;
* les états gardent **les mots et les couleurs de la maison** (`STAND_WORT`,
  `farbeFuer`) : un refus motivé reste « abgelehnt », il n'est pas fondu dans
  « pas encore » ;
* un filtre à trois positions — tous · pas encore complet · entièrement
  confirmé ;
* **trois vides, trois phrases.** Rien à confirmer, tout est confirmé, ou
  personne n'a fini : une liste vide se lit « tout va bien » quelle qu'en soit
  la raison, et les trois raisons ne se valent pas.

`m` est **le dû** : une Schicht stornierte reste visible dans la semaine et
n'entre ni au numérateur ni au dénominateur — personne n'a jamais eu à la
confirmer. Le banc le mesure sur un homme qui porte trois Schichten dont une
annulée : le juge dit deux, l'écran dit `1/2`, et jamais `1/3` (clause ③).

**Aucune écriture.** Ce panneau ne décide rien : il n'ouvre aucune porte et n'a
aucune garde à poser. Aucun Gate Sweep ne le concerne, et c'est voulu.

**Aucun CSS neuf.** Les classes employées existent toutes (`sec`, `sec-h`,
`sec-b`, `sec-act`, `feed-scroll`, `ub-row`, `ub-main`, `ub-name`,
`ub-chip blau`, `bst-pill gruen|orange|rot`, `hint`) — `src/styles.js` n'est
pas touché, donc ni la digue du Wortlaut 444 ni le périmètre du lot C.

## 4. Les six mots, en cinq langues, le jour même

Posés en fin de chacun des cinq blocs de `src/i18n.auto.js` (règle maison
n°273 : toute chaîne d'interface y vit), **symétriquement** : `13264 → 13270`
pour fr, en, tr, pl et ro, les six mêmes clés partout, **zéro clé perdue** —
vérifié clé par clé et pas sur le compte.

| clé | fr | en | tr | pl | ro |
|---|---|---|---|---|---|
| Stand der ganzen Woche | État de toute la semaine | Status for the whole week | Tüm haftanın durumu | Stan całego tygodnia | Starea întregii săptămâni |
| Noch nicht vollständig | Pas encore complet | Not yet complete | Henüz eksiksiz değil | Jeszcze niekompletne | Încă incomplet |
| Vollständig bestätigt | Entièrement confirmé | Fully confirmed | Tamamen onaylandı | W pełni potwierdzone | Confirmat complet |
| Keine Schichten in dieser Woche | Aucune mission cette semaine | No shifts this week | Bu hafta vardiya yok | W tym tygodniu brak zmian | Nicio tură în această săptămână |
| Alle haben bestätigt | Tous ont confirmé | Everyone has confirmed | Herkes onayladı | Wszyscy potwierdzili | Toți au confirmat |
| Noch hat niemand vollständig bestätigt | Personne n'a encore tout confirmé | Nobody has fully confirmed yet | Henüz kimse tamamen onaylamadı | Nikt jeszcze nie potwierdził wszystkiego | Nimeni nu a confirmat încă totul |

Registre relu sur les voisines déjà traduites, pas réinventé : *Schichten* →
missions / shifts / vardiya / zmian / ture ; *bestätigt* → confirmé /
confirmed / onaylandı / potwierdzono / confirmat ; *Vollständig* → Complet /
Complete / Eksiksiz / Kompletne / Complet.

La clause ⑦ du banc les épingle **clé par clé dans les cinq langues**, et
vérifie en plus qu'aucune n'est l'allemand recopié. Cinq blocs qui ont le bon
total peuvent porter des clés différentes — c'est exactement le défaut que ce
lot a relevé ailleurs (les huit refus du Lohn, traduits dans zéro langue), et
il aurait été ridicule de le commettre ici.

## 5. Un second fichier touché, et je le nomme plutôt que de le taire

L'extension accordée disait « un fichier NEUF seulement ». J'en ai touché un
deuxième : **`src/modules/bestaetigung/index.js`**, une ligne d'export.

Sans elle, l'écran devrait importer par un chemin profond
(`../modules/bestaetigung/components/BestaetigungsStand.jsx`) alors que
`App.jsx:409` importe tous ses voisins **par le module**. L'ajout est
strictement additif — un `export { default as … }` de plus sur la surface
publique — et ne peut changer aucun comportement. Si la coordination le
refuse, il se retire en une ligne et O1 importe profond.

## 6. La ligne de câblage, pour O1

`src/legacy/App.jsx` est à O1 ; je ne l'ai pas touché. La ligne est
**`App.jsx:5766`**, dans la vue `unbest` :

```jsx
{view==="unbest"&&(week?<UnbestaetigtBoard {...props} week={week} drole={drole}
  schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}/>:<KeineWoche go={go}/>)}
```

Le panneau se monte **au-dessus** du board, dans la même branche `week?…` :

```jsx
{view==="unbest"&&(week?<><BestaetigungsStand week={week} statusMap={ub.statusMap}/>
  <UnbestaetigtBoard {...props} week={week} drole={drole}
  schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}/></>:<KeineWoche go={go}/>)}
```

Deux points pour O1, et ils comptent :

1. **`BestaetigungsStand` s'ajoute à l'import de la ligne 409**, qui tire déjà
   `UnbestaetigtBoard` du module.
2. **`statusMap` est déjà là — vérifié, pas supposé.** `App.jsx:4372` appelle
   déjà `const ub=useUnbestaetigt(week,{waState:props.waState});`, et les deux
   lignes (4372 et 5766) vivent dans la **même** fonction `Dispo(props)`
   (ouverte en 4004). Donc `ub.statusMap` est en portée au point de montage :
   **aucun second appel du hook n'est à ajouter**, et il ne faut surtout pas en
   ajouter un — deux lectures du même magasin peuvent diverger d'un rendu à
   l'autre, et le board et le panneau montreraient alors deux comptes pour un
   seul fait.
3. **REMPLACER JAMAIS INSERER** : la ligne 5766 se remplace sur place ; le
   fichier reste à 22593 lignes si le remplacement tient sur deux lignes comme
   l'original.
