# FAMILLE-FUHRPARK-01 · O3 — la liste déjà ouverte, après une écriture réussie

Ligne **O3** (le planning et la présence), branche `sim5/korrektur-o3`.
Périmètre : `src/modules/{einsatzsteuerung, bestaetigung, durchfuehrung, zeitbefund,
abwesenheit, antraege, abschluss, phasec}`, `src/data/repositories/planung.js`.

## L'écart d'origine, et ce que cette page cherche

`ABW-FUHRPARK-01` (ligne O6, correctif `536eb7bf8`) est **prouvé à l'écran du
staging**, trois fois sur trois écrans, par le train Fuhrpark. Cause lue dans
`src/modules/fuhrpark/hooks.js:24-33` : l'emballage d'action d'un hook de module
rendait la main dès que l'ÉCRITURE était passée, en ayant seulement **demandé**
une relecture (`invalidateQueries` part et ne s'attend pas) ; l'écran enchaînait
au retour (fermer le formulaire, réinitialiser) et se repeignait sur l'état
d'AVANT. Une écriture réussie qui ne se voit pas, et que l'utilisateur retente.

Cette page cherche **la famille de cet écart dans mes modules**, et rien d'autre.
Le critère est double, et les deux moitiés comptent :

1. un geste d'écriture qui **rend la main avant que la relecture de la liste
   affichée soit faite** ;
2. **un écran qui enchaîne sur ce retour** (ferme un formulaire, réinitialise un
   champ, repose un `busy`) et se repeint sur la file de données.

Un candidat qui ne satisfait pas les deux n'est pas un écart, et ne reçoit pas de
correctif : il reçoit un verdict motivé **au source**.

**Aucun écran n'a été relu ici.** Aucun compte staging, aucun navigateur, aucun
déploiement. La relecture d'écran qui FERME revient aux lignes de mesure après
intégration, sur les chemins nommés plus bas.

## Les candidats, et leur verdict

`git grep invalidateQueries / refetch` sur le périmètre rend **neuf** sites
d'emballage. Les voici tous, avec ce que la lecture du source établit.

| | candidat | les deux moitiés du critère | verdict |
|---|---|---|---|
| **C1** | `antraege/hooks.js:27-33` | emballage `aktion` identique mot pour mot ; trois écrans enchaînent | **ÉCART — corrigé** |
| C2 | `bestaetigung/hooks.js:76-100` | `refresh()` non attendu ; l'écran qui enchaîne est `src/legacy/App.jsx:20785` | **ÉCART NOMMÉ — hors geste**, voir ci-dessous |
| C3 | `abschluss/components/MonatsAbschluss.jsx:129` | `laden()` non attendu, puis `setBusy(false)` | **ÉCART NOMMÉ — non prouvable par un banc de cette maison** |
| C4 | `abwesenheit/components/AbwesenheitenView.jsx:144,172` | invalidation non attendue, puis `setBusy(null)` | **ÉCART NOMMÉ — idem** |
| C5 | `phasec/PhaseCSchirme.jsx:246` (+9 sites), `:746` | `frisch()` non attendu, puis `setZeichnen(null)` chez l'appelant | **ÉCART NOMMÉ — idem** |
| C6 | `durchfuehrung/repository.js:141-146` | `invalidate()` non attendu ; `DurchfuehrungBoard.ausfallSpeichern` enchaîne | **ÉCART NOMMÉ — la cause est dans une PORTE** |
| C7 | `zeitbefund/repository.js:129-135` | `invalidiere()` non attendu ; `Zeiterfassung.jsx:1386` enchaîne | **ÉCART NOMMÉ — la cause est dans une PORTE** |
| C8 | `einsatzsteuerung/repository.js:37-48` | invalidation non attendue, mais l'écran qui enchaîne est `src/legacy/App.jsx` | **PAS MON ÉCRAN — routé** |
| C9 | `durchfuehrung/kontrolle.js:211` | invalidation non attendue, **mais la liste se relit autrement** | **PAS UN ÉCART** |

### C9 — pas un écart, et pourquoi

`PraesenzKontrolle.jsx` ne dépend pas de `KONTROLLE_QK` pour la liste qu'elle
montre. Après `await kontrolleRepository.setzen(...)` elle fait
`setNachladen((x) => x + 1)` (l.254), et ce compteur est une dépendance de son
propre `useEffect` (l.105) qui relit `kontrolleRepository.liste(wochenTag)` et
pose `elk`. C'est exactement l'exception que nomme O6 : **la liste se relit
autrement**. Un correctif posé sur l'invalidation ne changerait rien à ce que cet
écran montre. Aucun rouge n'est demandé, aucun correctif n'est posé.

### C8 — l'écran qui enchaîne n'est pas dans mon périmètre

Les huit sites `invalidiere()` de `einsatzsteuerung/repository.js` ne sont pas
attendus, mais le geste qui les déclenche est appelé depuis `src/legacy/App.jsx`
(`baremRepository.wechseln`, l.7731 et l.11418), et il n'y est **même pas
attendu** : l'appel part sans `await`. La seconde moitié du critère — un écran
qui enchaîne au retour — ne se juge donc pas chez moi. `src/legacy/App.jsx` est à
O1 seul, et la règle « remplacer, jamais insérer » y vaut en entier. **Routé.**

### C2 à C7 — écarts nommés, et pourquoi ce geste ne les corrige pas

Les six portent la même signature que C1, et je ne les appelle pas « pas un
écart » : ce serait faux. Ce qui les sépare de C1 est **la possibilité d'un rouge
pour la bonne raison**, qui est la condition d'un correctif (CONSIGNES §9, point
3 : « un correctif sans rouge préalable n'en est pas un »).

- **C3, C4, C5** : le geste fautif est un **gestionnaire local d'un composant**
  (`const schliessen = async …`, `const los = async …`, `const freigabeGeste =
  async …`). Cette maison ne rend ses composants qu'en statique
  (`renderToStaticMarkup`) : **aucun banc du dépôt n'importe
  `@testing-library/react`** (vérifié : 0 fichier sur toute la suite). Un
  gestionnaire local n'est ni exporté ni capturable : il n'existe aucun moyen de
  le faire jouer, donc aucun moyen de le faire rougir. Transcrire sa séquence
  dans le banc donnerait une copie qui dérive — un banc qui se compare à
  lui-même, pas à l'écran.
- **C6, C7** : le geste fautif est l'invalidation d'un **repository**, c'est à
  dire d'une PORTE que le Gate Sweep mesure. Un banc posé au retour de la porte
  resterait rouge après un correctif posé à l'écran, et un correctif posé dans la
  porte ferait dépendre une écriture de la relecture d'une couche d'affichage —
  un geste plus gros, qui touche le moteur des portes, et qui ne se fait pas sans
  qu'un écran l'ait demandé.

Les six sont donc **nommés** dans `BLANCS.jsonl` avec leur cause exacte et le
chemin d'écran qui les trancherait. C'est un résultat, pas une absence de
résultat : laissé muet, chacun se relirait plus tard comme un vert.

## C1 — l'écart corrigé

### La cause, lue et non devinée

`src/modules/antraege/hooks.js:27-33` (`useSonstigeAntraege`), un seul endroit
pour trois écrans :

```js
const refresh = () => queryClient.invalidateQueries({ queryKey: ["sonstige_antraege"] });
const aktion = (fn) => async (...args) => {
  const r = await fn(...args);
  refresh();
  queryClient.invalidateQueries({ queryKey: ["notation"] }); // check-in → note
  return r;
};
```

Quinze gestes d'écriture du module passent par cet emballage, et les trois écrans
lisent la même file, `["sonstige_antraege","uebersicht"]`. Les trois enchaînent
**au retour de l'action**, chacun cité par son acte :

1. `MaSonstigeAntraege.jsx` — `check()` : `await sa.checkinBuchen(...)` puis le
   toast « Check-in gespeichert — du bist vor Ort », pendant que la ligne lit
   `schonEingecheckt(sa.checkins, s.ref)` à chaque rendu (l.53-54). Le toast dit
   « enregistré » et la ligne montre encore le bouton d'avant.
2. `SonstigeAntraegeBereich.jsx` — `los()` : `await sa.checkinKorrigieren(...)`
   puis `setOffen(false); setAm(""); setGrund("")` (l.405). Le formulaire se
   FERME sur la liste des check-ins (l.451), qui porte l'ancienne heure.
3. `MaSonstigeAntraege.jsx` — `stellen()` : `await sa.antragStellen(...)` puis
   `setF({ ...LEER })` (l.182). Le formulaire se vide sur une liste
   (`antraegeVon(sa.antraege, …)`, l.283) où la demande n'est pas encore.

### Ce que la cause n'est pas

- **une liste mémorisée qui ne relirait pas** : non. Les trois `useMemo` de
  l'écran dépendent de `sa.checkins` / `sa.antraege` (l.444, 451, 283) — ils
  recalculent dès que la file change. Ce qui manque, c'est que la file ait changé
  **au moment où l'écran se repeint**.
- **une clef de cache non couverte** : non. `["sonstige_antraege"]` couvre bien
  `["sonstige_antraege","uebersicht"]`, et un abonné vivant de cette clef est
  rafraîchi. Le banc le prouve en vert.
- **le temps réel** : non. `antraege/hooks.js` n'importe ni `supabase.js` ni
  `broadcast.js` ; `refresh` est une invalidation **locale**, dans l'onglet qui
  vient d'écrire. Le correctif tient avec le client d'aujourd'hui comme avec
  celui de `b3f6f5af6`.

### Le correctif

`src/modules/antraege/hooks.js`, **7 lignes remplacées, 7 lignes rendues**, même
compte de lignes avant comme après. La relecture est **attendue** :

```js
const refresh = () => Promise.all([["sonstige_antraege"], ["notation"]]
  .map((queryKey) => queryClient.invalidateQueries({ queryKey })))
  .then(() => {}, (e) => console.warn("[antraege] Auffrischung", e));
const aktion = (fn) => async (...args) => { const r = await fn(...args); await refresh(); return r; };
```

C'est le correctif d'O6, mot pour mot, et ses trois propriétés tiennent ici :

- **l'attente** ferme les trois écrans d'un seul geste : quand l'action rend la
  main, la liste déjà ouverte porte le nouvel état ;
- **le refus de relecture ne remonte pas** : une écriture passée ne peut pas se
  dire en échec parce que la relecture qui la suit a échoué (clause ④) ;
- **un vrai refus d'écriture traverse** comme avant (clause ⑤), et l'action rend
  toujours ce que le magasin a écrit (clause ⑥).

La clef `["notation"]`, qui n'était invalidée que dans `aktion`, entre dans
`refresh` : le `refresh` exposé par le hook n'a aucun appelant dans le dépôt
(vérifié), et les deux clefs sont désormais attendues ensemble.

### Le banc

`src/modules/antraege/__tests__/sim5-famille-fuhrpark-01-die-offene-liste-nach-der-schreibung.test.jsx`,
six clauses, sur le modèle exact du banc d'O6.

Il monte le monde par les **portes réelles** du module (magasin double avec le
compare-and-swap de la maison), capture les actions **véritables** du hook en le
rendant (`renderToStaticMarkup`, l'outil de la maison, aucune dépendance
ajoutée), ouvre « la liste déjà ouverte » comme un abonné vivant de la même clef
(`QueryObserver`, ce dont `useQuery` est fait) et pose la question **à l'instant
précis où l'écran se repeint : au retour de l'action**.

**Les deux pièges d'O6 sont tenus**, parce que son banc a verdi deux fois sur le
code fautif avant de rougir :

- le magasin double répond en un aller-retour de 15 ms, **pas dans le tour de
  boucle de son appelant** — sans ce fait, le banc mesurerait une course de
  micro-tâches et non ce que l'homme voit ;
- la liste est un **abonné vivant** (`subscribe`) — une clef sans abonné n'est
  pas relue par `invalidateQueries`, et le banc verdirait pour une raison qui
  n'est pas celle de l'écran.

| | clause | rouge | vert |
|---|---|---|---|
| ① | le check-in du Mitarbeiter, dans la ligne déjà ouverte | `expected false to be true` | ✔ |
| ② | le check-in corrigé, quand le formulaire se ferme | `expected '…T08:00…' to be '…T06:00…'` | ✔ |
| ③ | la demande déposée, quand le formulaire se vide | `expected false to be true` | ✔ |
| ④ | une relecture qui échoue ne change pas une écriture réussie en échec | ✔ | ✔ |
| ⑤ | une écriture refusée se dit toujours refusée | ✔ | ✔ |
| ⑥ | l'action rend ce que le magasin a écrit | ✔ | ✔ |

Chaque clause rouge prouve d'abord, par une relecture **à froid** du magasin, que
l'écriture a bien eu lieu : **le rouge porte sur la vue, jamais sur la donnée.**

- rouge : `evidence/FAMILLE-FUHRPARK-01-O3/fix/rouge.txt` — **3 échecs sur 6**,
  et les trois sont ①②③ ; ④⑤⑥ passent déjà. Le rouge porte en plus une
  **Unhandled Rejection « Netz weg »** venue de `hooks.js:27` : sur le code
  d'avant, la promesse de relecture refusée n'était rattrapée par personne. Le
  correctif la rattrape, et cette erreur disparaît avec le rouge.
- vert : `evidence/FAMILLE-FUHRPARK-01-O3/fix/vert.txt` — **6 sur 6**, zéro erreur.

### Aucun vert perdu

| ce qui a été rejoué | résultat | fichier de preuve |
|---|---|---|
| voisins `antraege` | **53 fichiers, 642 verts, 0 rouge** | `fix/voisins-antraege.txt` |
| LAUF 4, citations de ligne (`heritage`, `liens`, `d2`) | **27 verts** après rejeu de `d2` seul, voir ci-dessous | `fix/lauf4-citations.txt` |
| lint | **0** (eslint sur les deux fichiers touchés) | |

**Portes touchées : aucune.** Le correctif ne sort d'aucun repository :
`hooks.js` est l'appelant des portes, pas l'une d'elles, et `src/diagnose/*.json`
n'a pas été touché. Le Gate Sweep n'a donc pas de porte à rejouer pour ce geste.

**LAUF 4, remplacer jamais insérer :** `src/modules/antraege/hooks.js` est cité
par numéro de ligne à six endroits — `:16`, `:44`, `:45`, `:58`, `:66`, `:68`.
Le bloc remplacé est `:27-33`, donc **au-dessus** de cinq d'entre elles : le
compte de lignes est tenu à l'identique, et les six lignes citées ont été relues
une par une après la pose (voir `etat/O3.json`). Non supposé depuis la
position : lu.

**BEFUNDE-M4.jsonl relu avant de corriger.** Son seul constat qui touche
`antraege` (ligne 3, `antragStellen` / `antragBearbeiten` /
`vorschussAbziehen`, `repository.js:263`) est classé **`pas-un-defaut`** : il
parle d'une ligne semée directement dans `state:sonstige_antraege`, qui ne produit
ni acte ni avis parce que le journal est tenu par la porte. Il ne touche ni cette
famille, ni `hooks.js`, et mon correctif ne va pas dans `repository.js`.

## Ce qui reste nommé

- **L'ÉCRAN N'A PAS ÉTÉ RELU, et ce geste ne le prétend pas.** La relecture qui
  FERME appartient à la ligne de mesure, après intégration, sur les trois chemins
  cités : pointer un check-in et lire la ligne sans recharger ; corriger l'heure
  d'un check-in et relire la liste sans recharger ; déposer une demande et la
  relire dans « meine » sans recharger.
- **Le bouton attend désormais la relecture**, un aller-retour de plus sur la
  même clef. C'est voulu : le geste n'est annoncé fini que lorsque l'écran dit
  vrai. Si une mesure d'écran trouvait l'attente trop longue, la suite serait de
  **fusionner** ce que la porte a déjà rendu (clause ⑥) plutôt que de relire —
  geste plus gros, qui ne se fait pas sans qu'un écran l'ait demandé.
- **C2 à C7 restent ouverts et nommés** dans `BLANCS.jsonl`, avec leur cause et
  le chemin d'écran qui les trancherait. **C8** est routé à O1 dans
  `ROUTAGE.jsonl`. **C9** est tranché : pas un écart.

## Le rouge du LAUF 4 qui n'en est pas un — rejoué SEUL, et expliqué

La course à trois fichiers (`heritage`, `liens`, `d2`) rend **1 échec sur 27** :
`d2-waisenzeile-nichts-angehakt.test.js` ① « la phrase orpheline n'a aucun
lecteur dans les sources ». **Rejoué SEUL : 4 sur 4, vert.**

Ce n'est pas un délai relevé, et ce n'est pas mon correctif :

- ce banc **parcourt l'arbre entier** — `readdirSync` + `readFileSync` sur
  `src`, `scripts`, `supabase` et `public`, fichier par fichier. `vite.config.js`
  documente déjà cette famille : une lecture d'arbre « une opération d'E/S pure,
  46 ms machine au repos » passe à « 20 956 ms sous le pool ». La course où il
  rougit annonce **334 s de tests** pour trois fichiers, pendant qu'une suite
  complète tourne dans la fenêtre voisine ;
- le fichier que j'ai touché **ne peut pas** porter cette phrase : `hooks.js` ne
  contient aucun texte d'écran allemand, et mon diff est de 7 lignes remplacées
  dans un emballage d'action.

C'est la dette déjà nommée dans cette campagne (« d2 sous charge, même
famille »). Elle est rappelée ici, pas masquée.
