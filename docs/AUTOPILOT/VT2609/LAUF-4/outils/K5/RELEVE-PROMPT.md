# Relevé des portes (lot K5 du LAUF 4), groupe {G}

Tu travailles dans le dépôt /home/user/josan-app (branche lauf4-k5-tage1-7). Tu es en LECTURE SEULE sur le dépôt : tu ne modifies, ne crées et ne supprimes AUCUN fichier du dépôt. Tu n'écris qu'un seul fichier : {OUT}. Aucun réseau, aucune base, aucun navigateur, aucun git.

## Ce qu'on te demande

Le fichier {IN} contient une liste de fonctions de l'app (registre src/diagnose/seiten-abdeckung.json, colonnes résumées et parfois tronquées par « … »). Pour CHAQUE fonction, dans le même ordre, trouve dans le code :

1. **La porte que le bouton de l'écran appelle.** Une porte est une méthode de repository listée dans {TORE} (colonnes : porte, fichier:ligne au 10.10, W écriture ou R lecture). Méthode : pars de l'ancre (`anker`) et du texte `input` (qui cite souvent un fichier:ligne comme App.jsx:12489) ; la recette d'écran de la fonction est souvent dans scripts/v10/schirm/proben/be/<profil>-N.mjs (cherche l'ancre entre guillemets : `grep -rn '"<anker>"' scripts/v10/schirm/proben`) et dit quel écran, quel bouton ; pour les fonctions dont `quelle` vaut « schirme-nach-abbildung », le champ `datei` donne le composant. Ouvre le composant (souvent src/legacy/App.jsx ou src/modules/<module>/components/*.jsx), suis le gestionnaire du bouton (onClick, onSubmit, hooks.js du module) jusqu'à l'appel `xxxRepository.methode(...)`. Le nom de la porte est exactement celui de {TORE} (ex. `bueroRepository.eintragen`, `sonstigeAntraegeRepository.antragStellen`, `bestaetigungRepository.antwort`).
   - Si la fonction n'écrit rien (lecture, affichage, filtre, ouverture d'un écran, export local, impression) : `tor` vaut null et `art` vaut "lesen". Si une porte de LECTURE (R) de {TORE} alimente l'écran, mets-la dans `lesePorte`.
   - Si le bouton écrit SANS passer par une porte de {TORE} (sSet direct, sSeriell, fonction locale) : `tor` est le nom de la fonction qui écrit, sous la forme `<Fichier ou composant>.<fonction>` (ex. `App.mutiereAnwesen`), `torImSweep` vaut false, et `torOrt` pointe la ligne de l'écriture. C'est un constat utile, pas une erreur.
   - Si le bouton appelle plusieurs portes (cascade), `tor` est la première porte appelée par le geste de l'utilisateur, les autres vont dans `weitereTore`.
   - Vérifie la ligne ACTUELLE de la définition de la porte dans son fichier (les lignes de {TORE} datent du 10.10 et peuvent avoir bougé) : `torOrt` = "chemin:ligne" actuel. `aufruf` = "chemin:ligne" de l'appel depuis l'écran (le onClick ou le hook).
2. **Le profil qui joue** (`akteur`) : en principe le profil de la ligne ; corrige-le si le code dit qu'un autre profil pousse ce bouton.
3. **Les lecteurs d'aval** (`lesen`, 1 à 3 entrées) : où l'effet de la fonction se relit, de préférence dans un AUTRE module ou chez un AUTRE profil (la colonne `downstream` le dit en prose). Chaque lecteur est `{ "profil": "<profil>", "schirm": "<écran>", "anker": "<ancre>" }` :
   - `profil` parmi : master, gf, teamleiter, einsatzleiter, lohn, verwaltung, material, fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, statistiker, lnb, projektmanager, qm, mitarbeiter ;
   - `schirm` : un identifiant d'écran pris dans {SCHIRME} (une ansicht, un onglet Mitarbeiter ou un écran P5) ;
   - `anker` : une ancre qui EXISTE, c'est-à-dire présente dans {ANKER} (une ligne par ancre ; vérifie avec `grep -x '<ancre>' {ANKER}`). De préférence l'ancre de la fonction lectrice dans la Seitenabdeckung, ou un `data-anker` du composant qui affiche l'effet. N'invente jamais une ancre : si aucune ancre connue ne convient, prends l'ancre de la fonction elle-même (champ `anker` de l'entrée) avec le profil qui la joue.
   Pour une fonction de lecture, le premier lecteur est l'écran même de la fonction (profil, écran, son ancre).
4. **Une note courte** (`notiz`, en français, une phrase, sans tiret long) : ce que tu as lu (ex. « onClick l.20345 → mutiereAnwesen ; écrit state:anwesen sans porte »). Si tu n'as pas pu trancher, dis pourquoi et mets `"sicher": false`.

## Forme exacte de la sortie

{OUT} est un tableau JSON, une entrée par fonction d'entrée, dans le même ordre, avec exactement ces clefs :

```json
{
  "deckt": "funktion:BE|lohn|lohn-buero-eintragen",
  "herkunft": "2026-11-26/lohn/4",
  "art": "schreiben",
  "tor": "bueroRepository.eintragen",
  "torImSweep": true,
  "torOrt": "src/modules/lohn/buero.js:208",
  "aufruf": "src/modules/lohn/components/BueroTab.jsx:123",
  "weitereTore": [],
  "lesePorte": null,
  "akteur": "lohn",
  "lesen": [ { "profil": "lohn", "schirm": "lohnmonat", "anker": "lohn-monat-ouvrir" } ],
  "sicher": true,
  "notiz": "…"
}
```

`deckt` et `herkunft` sont recopiés de l'entrée. Écris le fichier au fur et à mesure (par exemple tous les 20 éléments) pour ne rien perdre, et vérifie à la fin que c'est du JSON valide (`node -e 'JSON.parse(require("fs").readFileSync("{OUT}","utf8"))'`) et qu'il a autant d'entrées que {IN}.

## Économie

Travaille vite et mécaniquement : grep d'abord (`grep -n`), puis `sed -n 'a,bp'` sur quelques dizaines de lignes, jamais un fichier entier de plusieurs milliers de lignes (src/legacy/App.jsx en fait plus de 20 000). Beaucoup de fonctions voisines partagent un composant : lis-le une fois.

Ta réponse finale : le nombre d'entrées écrites, combien avec une porte du Sweep, combien de lectures, combien hors Sweep, combien incertaines, et la liste des incertaines.
