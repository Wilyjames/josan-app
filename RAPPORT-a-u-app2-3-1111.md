# RAPPORT — A.u-app2 · wagon 3 (train 32b) · S-INDEX-08

Branche : `a/u-app2-3-1111`, tirée de `origin/a/train-32b-assemblage-1111` @828a5051e5.

## La faute
S-INDEX-08 (M2.s-index → A.l-f19, bus …gqga ; INFO A.l-f19 → A.u-app2 …u96w).
`src/legacy/App.jsx:1724`, relecture `plan:index` de `refresh` (filet de 120 s,
retour au premier plan, rafales) : chaque vague lisait ses semaines une à une
(`Promise.all(welle.map(tag=>planungRepository.readWeek(tag,{basis:false})))`) —
1 RPC par semaine, et une semaine en échec rendue `null` laissait `indexStand`
avancer : elle était perdue jusqu'au prochain changement d'index.

## La correction (UNE ligne remplacée)
`const gelesen=await wochenLesen(welle,{basis:false,werfen:true});`
Tout le reste de la ligne est identique : vagues de six (`inBloecken(…,6)`),
`inTipparbeit`, `planBasisUebernehmen`, `indexStand.current=alle` APRÈS les
lectures, commentaires 05-M3 et W2 P03. `wochenLesen` rend un tableau dans
l'ordre de `welle` (même forme que `Promise.all`) ; avec `werfen` la première
erreur remonte, `indexStand` n'avance pas, le tour suivant relit la différence
(05-M3). Import déjà présent l.377. Trois `wc -l` inchangés.

Pourquoi : attendu exact de M2 (…gqga, « A.u-app2 pose une ligne à App.jsx:1724 :
`await wochenLesen(welle, { basis:false, werfen:true })` ») ; Wortlaut 531 (le
filet rattrape ce que le temps réel a manqué — une semaine perdue n'est pas rattrapée).

## L'appelant (vérifié)
L'erreur remonte de `refresh` (`einzelLauf`) : le tour en cours s'arrête, le
verrou se relâche (`p.then(weiter, weiter)`), la passe suivante repart.
Appelants : `echtzeitPlaner.ausfuehren` (temps réel / filet `versionsTout`),
`frischLesen.current` (l.1911/1938, `try{}catch`), `leseFehlerErneut`
(`try{await relesen}catch`), `maStartNeuLaden`. **Aucun toast** : au pire la
rejet non attrapé finit dans `errorLog` (écran Diagnose, `unhandledrejection`,
sans toast) — exactement comme avant quand `readWeek` levait sur ce même chemin.
Remarque (hors poste, pas une faute nouvelle) : les chemins planer/filet
n'ont pas de `.catch` propre ; c'était déjà le cas avant.

## Bancs
- `src/__tests__/u-app2-3-1111/s-index-08-filet-wochenlesen-werfen.test.js` :
  extrait la ligne d'App.jsx et la rejoue avec des doublures — rouge 3/3 avant,
  vert 3/3 après (échec → remonte, `indexStand` intact ; succès → une lecture par
  vague `{basis:false,werfen:true}`, base hors frappe, `indexStand` avance).
- `src/__tests__/l-f19-1111/s-index-08-wochenlesen-werfen.test.js` : vert.
- Banc .rouge de M2 (`m2/s-index-1111`, `fautes-js.rouge.mjs 08`) : vert, 0 rouge.
