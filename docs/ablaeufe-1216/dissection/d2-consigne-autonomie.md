# DISSECTION-2bis · complément de consigne : un jumeau autonome (Chefin, 16.12)

Ce complément s'ajoute à `d2-consigne-lot.md`, qui reste valable en entier : lecture intégrale, appels, droit, Abläufe, contrôleur.
Le but : « Le jumeau détecte un ÉVÉNEMENT, et le signal lance tout seul l'Ablauf qui correspond. Il se COMPORTE ensuite selon le niveau d'autonomie 1–5 réglé. Tout est paramétrable, et un réglage doit agir pour de vrai. » Seule la paie reste en dehors.

Référence commune des niveaux, des réglages et des plafonds : `d2-stufen-referenz.json`. Lis-la avant de commencer.
Paie : ne lis JAMAIS un fichier de paie. Si un geste débouche sur la paie, note seulement l'événement et l'appel tel qu'il est fait depuis le code non-paie, avec `"auto": { "klasse": "Lohn — à disséquer après décision de la Chefin" }`.
Lexoffice se traite comme le reste : « automatisierbar », avec sa règle.

## Champs EN PLUS, pour chaque geste (`gestes[]`)

```json
"ereignis": { "art": "db|frist|signal|eingabe", "was": "table.colonne insert/update · KV state:x · Frist · endSignal de D2.x · clic", "erkannt": "fichier:ligne (fonction, trigger, cron qui le détecte aujourd'hui) | null", "brancher": "ce qu'il faut brancher si erkannt est null" },
"signal_aus": "le signal qui part (cloche, Verlauf, KV, statut) avec fichier:ligne, ou « aucun »",
"auto": {
  "klasse": "automatisch | automatisierbar | Lohn — à disséquer après décision de la Chefin",
  "beleg": "automatisch : fichier:ligne de la fonction, du cron ou du trigger qui le fait seul",
  "regel": { "akteur": "autopilot|Regler|cron", "liest": ["fichier:ligne des données lues"], "schwelle": "seuil ou condition", "sichtbar": "ce que l'humain voit (signal)", "zurueck": "comment revenir en arrière", "brancher": "ce qu'il faut brancher" }
},
"stufen": {
  "ref": "clé de d2-stufen-referenz.json › domaenen (ln, projekte, netz, terrain, keiner)",
  "regler": "où le niveau se règle pour CE geste (selbststaendigkeit_bereich « … », zeile, netz_funktion, aucun) et la granularité : domaine, Ablauf ou pas",
  "1": { "tut": "ce que fait le jumeau", "pfad": "fichier:ligne qui l'exécute | Regler ohne Wirkung (cas : nicht gelesen | gelesen ohne Wirkung | nur Schirm)" },
  "2": {}, "3": {}, "4": {}, "5": {}
}
```

- Une décision humaine n'est plus une fin. Pour chaque pas que tu aurais classé « Entscheidung », écris la RÈGLE qui peut le prendre seule : l'acteur, les données lues (code cité), le seuil, ce qui reste visible à l'humain et le retour arrière. Classe-le alors « automatisierbar ».
- Les niveaux 1–5 : écris `tut` et `pfad` pour chacun. Si un niveau ne fait rien en vrai, mets `"pfad": "Regler ohne Wirkung (<cas>)"` et ajoute une entrée à `regler_ohne_wirkung` (voir plus bas). Si le geste suit exactement la référence de son domaine, `ref` suffit avec `"1"`, et tu ne recopies pas les niveaux.

## Champs EN PLUS, pour chaque Ablauf (`ablaeufe[]`)

```json
"ereignis": { "art": "…", "was": "…", "erkannt": "fichier:ligne | null", "brancher": "…" },
"endSignal": { "was": "l'état ou le signal qui dit « fini »", "beleg": "fichier:ligne | null", "soll": "le signal à poser s'il manque" },
"weiter_ausloesung": [{ "ablauf": "D2.x", "wie": "automatisch fichier:ligne | rien", "brancher": "ce qu'il faut brancher" }],
"stufe_kette": { "regler": "le curseur qui règle cette chaîne", "granularitaet": "domaine|Ablauf|pas|aucune", "erbt": "le niveau de l'Ablauf suivant : hérité, propre, ou chaîne entière sous un seul curseur (cite le code)" },
"trous": ["Ablauf isolé, suite que rien ne déclenche, endSignal absent… avec le branchement proposé"]
```

Chaque Ablauf a au moins un `weiter` OU un `endSignal` qui lance la suite. Sinon c'est un trou : écris-le dans `trous` avec le branchement proposé.

## Racine du lot (en plus)

```json
"regler_ohne_wirkung": [{ "wo": "fichier:ligne du réglage", "fall": "nicht gelesen | gelesen ohne Wirkung | nur Schirm", "betrifft": ["geste ou Ablauf"], "brancher": "le branchement nécessaire" }],
"schutz": [{ "was": "plafond ou garde-fou", "beleg": "fichier:ligne" }],
"stufen_befunde": ["ce que tu as appris du code sur les niveaux de ton domaine, qui corrige ou complète d2-stufen-referenz.json (lignes citées)"]
```

## Lecture

Toujours ligne par ligne, avec Read, en tranches de 300 lignes au plus, et un constat réel pour chaque tranche. Une tranche faite par grep, par échantillon ou par script est refusée. Les constats parlent aussi des événements, des crons, des signaux et des lectures de niveau que tu vois dans la tranche.
Contrôle : `node docs/ablaeufe-1216/dissection/d2-lot-pruefen.mjs <lot>` jusqu'à « LOT CONFORME ». Le contrôleur vérifie aussi les champs ci-dessus.
