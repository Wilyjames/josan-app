# Audit du domaine zeitbefund (11.11.2026) — fautes HORS périmètre et décisions

Lot `a/mod-zeitbefund-1111`. Ce fichier ne corrige rien : il décrit ce que la fenêtre
propriétaire de chaque fichier doit corriger, et ce que le propriétaire doit trancher.

## Hors périmètre

### H1 · `src/legacy/App.jsx:2573` — une tolérance réglée à 0 devient 15 (compas du Lohn)
- Ligne : `return istAbweichungFuerLohn(befunde,{toleranz:(data&&data.stammdaten&&data.stammdaten.istToleranz)||15});`
- Cas : Stammdaten `istToleranz = 0` (« aucune tolérance, tout écart se voit », `lib/lohn.js:1001`).
  Ist libéré 07:00–15:10 pour un plan 07:00–15:00 → obtenu : aucun « écart réel à examiner »
  (0 `||` 15 = 15) → attendu : l'écart de +10 min apparaît.
- Correction (une ligne pour une ligne), même lecture que `App.jsx:20515` :
  `…{toleranz:(()=>{const t=data&&data.stammdaten&&data.stammdaten.istToleranz;return(t===""||t==null||isNaN(+t))?15:+t;})()});`

### H2 · `src/legacy/App.jsx:20647-20657` (`sakraHeute`) — après minuit, le Sakra d'une nuit perd son écran
- Cas : Schicht 22:00–06:00 du sa. 24.10, le Sakra ouvre « mein Team » le di. 25.10 à 01:00 →
  obtenu : `sakraHeute = null` (aucun Einsatz dont le jour = aujourd'hui), la carte
  `ma-sakra-zeit` disparaît en plein poste → attendu : la Schicht commencée la veille et pas
  encore finie (`bis <= von` et heure courante < `bis`) reste « la sienne, le jour même ».
- Correction proposée, dans la boucle : accepter aussi `dd` = hier quand l'Einsatz passe minuit
  et que l'heure courante est avant `e.bis` ; rendre alors `tag: isoDay(dd)` (le jour de la
  Schicht). La porte (`logic.js#sakraFehler`) compare `tag` à ce `heute` validé : elle n'a pas à
  changer.

## Décisions à prendre (rien n'est changé)

### D1 · `logic.js:187-195` (`sakraFehler`) compare l'équipe au caractère près, l'écran par `namensSchluessel`
- `zeilenAus` montre au Sakra les lignes dont le chantier est le sien SANS regarder la casse ;
  la porte refuse « Nur für das eigene Team » si « Köln Hbf » ≠ « köln hbf ».
- Aligner la porte sur l'écran élargirait (d'une casse) une garde de droits : non fait sans décision.

### D2 · Ist-Zeit dont le début égale la fin (07:00–07:00)
- La porte l'accepte ; libérée (« ok »), elle vaut 0 minute et la paie retombe sur le PLAN
  (`istEinsatz`, `n>0`), alors que le toast dit « der Leistungsnachweis nimmt jetzt die Ist-Zeit ».
- La règle « deux bornes égales = zéro, jamais 24 h » est voulue (durchfuehrung/differenz.js).
  À trancher : refuser `von === bis` à la porte `istSetzen` ?

### D3 · `repository.js#melden` — le Sakra qui choisit « noch offen » efface la qualification de l'Einsatzleitung
- abwesend · « krank » (Einsatzleitung) → le Sakra repose « noch offen » → la case est retirée,
  motif compris (une ligne de Verlauf le dit). Le motif ne survit que tant que l'homme reste
  « abwesend » (KONF2 ④). À trancher : le Sakra peut-il rouvrir une absence déjà qualifiée ?
