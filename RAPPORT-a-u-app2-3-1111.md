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

## Trois lecteurs transposés (tranché par la fenêtre)
Le rejeu a montré que trois bancs FIGEAIENT le texte de la ligne remplacée :
`w2-datenschicht.test.js` (regex `…const gelesen=await Promise.all`),
`k3-plan-woche/index-differenz.test.js` (bloc rejoué verbatim, sans `wochenLesen`
dans ses doublures → ReferenceError), `u-app2-1111/s-index-07-11-lectures-groupees.test.js`
(« 08 reste telle quelle », mon wagon précédent). Tranché : transposés au minimum
dans un commit à part (5201b44544, écartable seul), car l'ordre remplace
précisément cette ligne et un lecteur rouge par construction bloquerait le train.
Aucune borne montée : w2 vérifie la nouvelle forme (vagues + wochenLesen) ; k3
reçoit une doublure `wochenLesen` = le chemin `einzeln` réel (readWeek par tag,
première erreur relancée si `werfen`) — ① 1 lecture au lieu de 41 et ⑥ « readWeek
lève → indexStand n'avance pas, le tour suivant relit » restent tels quels et verts.

## Merge-tree et rejeu
- `git merge-tree --write-tree` HEAD × origin/a/train-32b-assemblage-1111 @e97843ebd5 : PROPRE (3b3a62b9e2).
- Exceptions App.jsx : a/hotfix-dispo-standard-1111, a/hotfix-dispo-vollbild-1111,
  a/hotfix-nav-2-1111, m1/c-kraft-1111 : merge-tree PROPRE chacune.
- Rejeu des lecteurs d'App.jsx (`git grep -lE …` = 1170 fichiers) sur l'arbre fusionné,
  16:54:03Z–17:01:26Z, après 5201b44544 : 1161 verts / 9 rouges ; 12798 / 13 tests (3 sautés).
  Les 9 rouges (13 tests) sont IDENTIQUES sur la tête du 32b seule (e97843ebd5) — préexistants :
  audit-gesten-und-gardes (1), audit-schirm-rendu (2), wortlaut-459 (1), wortlaut-477 (1),
  r3638/pult-antwort-empfaenger (2), u-prep1-1111/p026-1.rouge (3), u-prep1-1111/p037-f3.rouge (1),
  diagnose/praefixliste (1), verwaltung/sim5-t6u-cascade-16 (1).
- Ce commit ne touche que ce rapport (.md) : arbre de test inchangé.
- wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. co-authored-by = 0.

POINT D'ARRÊT : fini (file rendue, boîte vide).
