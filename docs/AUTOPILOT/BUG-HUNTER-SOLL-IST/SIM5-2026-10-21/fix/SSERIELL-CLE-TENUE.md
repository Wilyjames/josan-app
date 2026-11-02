# SSERIELL-CLE-TENUE — une écriture qui ne répond jamais tenait sa clef pour toujours

**Ligne** : O2 (correction, Opus 5) · **Branche** : `sim5/korrektur`
**Candidat posé par la coordination** : CONSIGNES-SIM5.md §0 bis, entrée du
22.10 à 12 h 10 (« la cause garde est retirée ; le candidat qui monte : une
clé tenue par `sSeriell` derrière une promesse qui ne se tient jamais »).

---

## 1. Ce qui est mesuré, et ce qui ne l'est pas

Le **symptôme** est mesuré à l'écran, deux fois, sur le build servi
(`index-DDW1eYaE.js`) — `ist/diag-s010.json`, S1-bureau, 22.10 08 h 36 :

* S010 (« ＋ Typ » → Speichern) et S013 (« Dokument hinzufügen » → Speichern),
  sous `p-rolle-verwaltung` ;
* **aucun toast**, ni succès ni erreur, lu sur la bonne ancre
  (`[data-testid="toast"]`) ;
* **aucune écriture vers `state:verwaltung`** (seuls `state:notifv2`,
  `state:eventlog`, `state:eventlog_stand` passent) ;
* la ligne n'apparaît pas, **le formulaire reste ouvert**.

La **cause « la garde refuse en silence »** a été retirée le 22.10 à 12 h 10 :
`dokumentTypSpeichern` est gardé **sans** l'option `verweigert`, donc un refus
**lève** à cette porte (`src/lib/storage.js:1591`) et l'écran le toaste en
rouge pendant 9 s (`VerwaltungBereich.jsx:678-682`). Aucun toast n'a été vu :
ce n'est pas un refus.

---

## 2. La cause, fichier:ligne

### `src/lib/storage.js:674-681` — `seriellSchreiben`, la file d'écriture

```js
function seriellSchreiben(key,fn){
  const vorher=schreibSchlangen.get(key)||Promise.resolve();
  const lauf=vorher.then(fn,fn);   // un échec précédent ne bloque jamais la file
  …
  schreibSchlangen.set(key,lauf.then(()=>{},()=>{}));
  return lauf;
}
```

et la même forme au `src/lib/storage.js:1551-1559` (`sSeriell`, la file du
repository) :

```js
const lauf=vorher.then(lauf1,lauf1); // un échec précédent ne bloque jamais la file
schlangen.set(key,lauf.then(()=>{},()=>{}));
```

**Un échec ne bloque pas la file — c'est écrit, c'est voulu, et le banc S-144 ⑥
l'épingle. Mais une promesse qui ne se tient pas n'est NI un succès NI un
échec : `then` n'est jamais appelé.** Le maillon reste en cours pour toujours,
`schlangen`/`schreibSchlangen` gardent une promesse qui ne se résoudra jamais,
et **tout ce qui vise cette clef après attend en silence** : pas de réseau, pas
de toast, le formulaire reste ouvert.

### Le chemin exact du geste mesuré

1. `VerwaltungBereich.jsx:244-252` — au **montage**, l'écran lance trois
   écritures sur sa clef : `standardTypenSicherstellen()`,
   `dokumentTypenDublettenZusammenfuehren()`, `personalakteTrennen()`. Les
   trois passent par `verwaltungRepository`, construit par
   `seriellesRepository(VERWALTUNG_KEY, …)` (`verwaltung/repository.js:3547`),
   donc par `sSeriell("state:verwaltung", …)`. L'écran les ignore
   (`.catch(() => {})`) — ce qui est sans conséquence pour un **échec**, et
   sans effet aucun pour une promesse qui ne se tient pas.
2. Chacune fait `sGet(VERWALTUNG_KEY)` puis `sSet(VERWALTUNG_KEY, …)`
   (`repository.js:1374-1381`, `:539`, `:1679`).
3. `sSet` en mode équipe entre dans `seriellSchreiben(key, …)` et **attend
   l'hôte sans borne** : `src/lib/storage.js:720`,
   `await window.storage.set(key,json,versionen.get(key))`.
4. Si cette requête ne revient jamais, le maillon ne se tient jamais, la clef
   `state:verwaltung` est tenue, et **le clic sur Speichern est le maillon
   suivant**.

**Que cela arrive n'est pas une supposition.** La maison l'a déjà écrit noir
sur blanc, `storage.js:1201-1205` (S10/KONF2) : « une requête lancée pendant
`pagehide` meurt avec le document … **la promesse n'est jamais reprise**, et le
`catch` qui met en file n'est pas atteint non plus ». Au staging,
`plan_woche_schreiben` culmine à 7,46 s pour un budget serveur de 8 s et la
policy d'écriture d'`app_state` dépasse son budget « during startup » ; la
fenêtre « Problème CPU » a vu la même clef bloquée dans un essai à deux
navigateurs et a nommé le défaut « l'ancien défaut sSeriell », hors de son lot.

---

## 3. Le correctif : une seule borne, à la cause

La borne est posée **dans la file d'écriture elle-même**
(`src/lib/storage.js:674-681`), et non à chaque appelant. C'est le plus petit
endroit qui tient les quatre exigences à la fois :

| exigence | comment elle est tenue |
|---|---|
| **une écriture en file reçoit une borne** | chaque maillon de `schreibSchlangen` est lancé par `mitSchreibFrist(fn(), key)` |
| **à l'expiration, l'écriture échoue avec un message que l'écran sait montrer** | l'erreur porte `status: 408` et le texte `SCHREIB_FRIST_TEXT` ; elle retombe dans le `catch` déjà écrit de `sSet` (l.727-796) |
| **la clef est LIBÉRÉE** | le maillon se tient enfin : `schreibSchlangen` avance, donc `sSet` se tient, donc le maillon de `sSeriell` se tient, donc `state:verwaltung` repart |
| **la saisie n'est jamais perdue (doctrine B)** | `status: 408` n'est ni une collision, ni une session morte, ni un refus — `istVerweigert` (l.13-16) **exclut nommément 408** — donc le chemin « hors ligne » déjà écrit s'applique : `ausstandMerken(key,json,"netz")`, `spiegel(key,json)`, l'entrée attend dans `ausstand:*` et repart seule au retour du réseau |

**Pourquoi pas une borne dans `sSeriell`.** Elle aurait tenu trois exigences
sur quatre : à ce niveau on ne connaît ni la clef ni la valeur écrite, donc la
doctrine B ne peut pas s'y appliquer — la saisie serait perdue. Et elle
n'aurait pas libéré `schreibSchlangen`, qui a sa propre file.

**Pourquoi la borne couvre aussi `ausstandSenden` (l.1366).** Ce renvoi passe
par la MÊME file (`seriellSchreiben`) : un renvoi qui ne répond jamais tenait
la clef pour les saisies de l'écran. Son `catch` existant traite la borne comme
une coupure réseau (`/* toujours hors ligne : on garde, on réessaiera */`,
l.1421-1424) : l'entrée reste en file avec son motif, **rien n'est envoyé deux
fois, rien n'est perdu**, et aucune sémantique de collision ne bouge.

### Le chiffre, et sa raison

`SCHREIB_FRIST_MS = 30_000`.

Le budget du serveur est de **8 s** (`plan_woche_schreiben` mesuré à 7,46 s au
staging pour ce budget). La borne est donc à **~4× le budget serveur** : une
écriture lente mais réelle (7,46 s mesurée) n'est jamais coupée, et une
écriture qui n'a pas répondu après 30 s n'arrivera plus. C'est aussi l'ordre de
grandeur que la fenêtre « Problème CPU » a posé sur les écritures de son lot
(5 s et 30 s). Le chiffre est écrit dans le code avec cette raison.

---

## 4. La loi du LAUF 4 : REMPLACER, JAMAIS INSÉRER

`src/lib/storage.js` est cité **par numéro de ligne** par 68 artefacts du
LAUF 4 (`HERITAGE-LAUF-4.json`, `HERITAGE-INVARIANTS-LAUF-4.json`,
`LIENS-PLAN.json`, les `drehbuch/*.kontrolle.json`, `outils/K5/torkarte/*`,
les rapports K2/K4/K7/K11/K12/M4), et par
`scripts/v10/lauf4/kontrollen.mjs:76`
(`KOLLISION_REPRISE = "src/lib/storage.js:1538"` — `mitWiederholung`).

**Lignes remplacées, aucune insérée dans le corps** :

| ligne | avant | après |
|---|---|---|
| 676 | `  const lauf=vorher.then(fn,fn);   // un échec précédent ne bloque jamais la file` | `  const starten=()=>mitSchreibFrist(fn(),key),lauf=vorher.then(starten,starten);   // un échec précédent ne bloque jamais la file ; la BORNE est en fin de fichier` |

Les lignes 673-675 et 677-681 ne bougent pas d'un caractère ; les commentaires
677-678 (« même doctrine que sSeriell ») sont conservés mot pour mot. **Le
corps du fichier garde exactement le même nombre de lignes** : aucune citation
ne glisse. Tout le surplus (`SCHREIB_FRIST_MS`, `SCHREIB_FRIST_TEXT`,
`mitSchreibFrist`) est écrit **en fin de fichier**, après
`spiegelVergessen()`, appelé depuis la seule ligne remplacée — même geste que
`spiegelVergessen` elle-même (l.1676-1679 dit pourquoi).

**L'ACTE de chaque citation est vérifié, pas seulement le compte** : le banc
`src/__tests__/lauf4/heritage.test.js` juge règle 4 (« le chemin de code qu'une
ligne garde existe encore aujourd'hui — le fichier, **et le symbole relevé à la
pose** »), et il est rejoué.

---

## 5. Pour l'intégration avec la fenêtre « Problème CPU »

La fenêtre `cpu/nichts-wartet-auf-ok` corrige `storage.js` sur SA branche
(bornes du Verlauf et du renvoi, fusion des clefs à lignes). **Rien de son
arbre n'est touché ici.** Les lignes que ce lot remplace, pour que
l'intégration compose les deux sans deviner :

* **une seule ligne du corps : `src/lib/storage.js:676`** (texte exact
  ci-dessus, tableau §4) ;
* **ajout en fin de fichier**, après la dernière ligne de `spiegelVergessen()`
  (l.1695) — aucun conflit possible avec une correction posée dans le corps.

Si la fenêtre CPU a elle aussi borné `seriellSchreiben`, **une seule des deux
bornes doit rester** : la plus large, avec sa raison écrite. Si elle a borné
ailleurs (Verlauf, renvoi), les deux cohabitent sans se toucher.

**Ce lot ne change aucune sémantique de collision ni de fusion** : `istKollision`,
`mitWiederholung`, `KOLLISION_VERSUCHE`, `nachKollision`, `versionen` et les
chemins `kollision`/`sitzung`/`verweigert` sont inchangés, à la lettre.

---

## 6. Le banc

`src/__tests__/sim5-s010-eine-schreibung-die-nie-antwortet-haelt-den-schluessel.test.js`

Six cas. Le monde du banc sert un magasin qui applique la règle du serveur, et
un robinet qui fait **taire** une clef (`window.storage.set` rend
`new Promise(() => {})` : ni résolue, ni rejetée) — la forme exacte d'un client
double dont la requête reste pendante.

1. **① le geste mesuré** — le montage écrit par `sSeriell`, l'hôte ne répond
   pas, puis Speichern : le maillon suivant doit partir, et la promesse doit se
   tenir dans un sens ou dans l'autre.
2. **② `sSet` seul** — deux écritures de la même clef, la première pendante :
   la seconde ne reste pas muette.
3. **③ la clef est libérée** — après le retour du réseau, ce qui suit passe
   pour de bon.
4. **④ doctrine B** — la saisie qu'une écriture bornée n'a pas pu envoyer
   attend dans `ausstand:*`.
5. **⑤ témoin** — une écriture qui répond n'est ni bornée ni retardée, une
   seule requête, rien en file.
6. **⑥ témoin** — une clef qui pend ne gèle pas les autres.

**Aucun délai de test n'est relevé** : la montre est truquée
(`vi.useFakeTimers` + `advanceTimersByTimeAsync`), le banc n'attend jamais une
seconde réelle.

---

## 7. Sorties

* rouge : `../evidence/SSERIELL-CLE-TENUE/fix/rouge.txt`
* vert : `../evidence/SSERIELL-CLE-TENUE/fix/vert.txt`
* voisins : `../evidence/SSERIELL-CLE-TENUE/fix/voisins.txt`
* Gate Sweep avant/après : `../evidence/SSERIELL-CLE-TENUE/fix/sweep-avant.txt`,
  `../evidence/SSERIELL-CLE-TENUE/fix/sweep-apres.txt`

---

## 8. Ce que ce lot ne corrige PAS, et qui reste ouvert

Une **lecture** qui ne répond jamais (`window.storage.get`, `sGet` l.408 ;
`sGetPraefix` l.498) tient elle aussi la clef de `sSeriell`, puisque le corps
d'un repository lit avant d'écrire. La consigne de ce lot nomme l'**écriture**
(« une écriture en file reçoit une BORNE »), et borner toutes les lectures de
l'application est une surface de comportement bien plus large qu'un correctif
minimal. **Ce n'est pas écarté : c'est nommé, non traité, et porté au
`ROUTAGE.jsonl`.**
