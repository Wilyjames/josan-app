# Revue bestaetigung 11.11.2026 — fautes HORS périmètre (à faire corriger par la fenêtre propriétaire)

## H1 — renommage côté serveur : les retours en attente ne suivent pas (même faute que A1, chemin équipe/prod)
- `supabase/migrations/20261029110100_r33_mitarbeiter_umbenennen.sql` (l. 178 : liste des magasins recopiés) — `state:warueck` n'y est pas.
- Cas : retour WhatsApp « Ganze Woche bestätigt » de « Ana Alt » en attente → Personalakte renomme en « Ana Neu » → la Dispo valide → **0 Schichten übernommen** (`validieren` apparie `rueck.name` aux cellules par `gleicherName`). Attendu : les Schichten de « Ana Neu » confirmées.
- Correction : NOUVELLE migration qui redéfinit `mitarbeiter_umbenennen` depuis sa dernière définition (signature, SECURITY, search_path, grants, gardes identiques) et ajoute : dans `state:warueck` (tableau), pour chaque élément `st = 'offen'` dont `name` est le même homme que `alt` (même règle que `namensSchluessel`), `name := neu` et `name_vorher := ancien name`. Les retours décidés ne changent pas. Le client (repli démo/hors ligne) le fait déjà : `src/modules/bestaetigung/namenUmhaengen.js` (`offeneRueckUmhaengen`), banc `src/__tests__/rev-bestaetigung-1111/r7-*.test.js`.
- Même remarque, moins grave : `state:planungsfaelle[].name` et `state:erinner` (`<tag>_<nom>`, compteur de relance) gardent l'ancien nom ; la relance du nom neuf repart au cran 1.

## H2 — D3, part `lib/schichtSpeicher.js`
- `nachZeilenLoeschungReindexieren` (l. 82-140) ne connaît que les magasins en forme d'objet (`DUPLIKATION_SCHICHT_SPEICHER`, `ZEILE_EINSATZ_SPEICHER`) : un tableau de retours (`state:warueck`) ou de cas (`state:planungsfaelle`) passé dedans revient INTACT, sans avertissement.
- Ce qui est fait dans le périmètre : `src/modules/bestaetigung/positionen.js` renumérote ces deux magasins en RÉUTILISANT la règle de `nachZeilenLoeschungReindexieren` (rien n'est recopié de la règle).
- Correction proposée (facultative, propreté) : exporter `zeileNachLoeschung` (l. 65) de `lib/schichtSpeicher.js` pour que `positionen.js` l'appelle directement au lieu de passer par une semaine fictive. Ligne à remplacer l. 65 : `function zeileNachLoeschung(sk, bi, pi) {` → `export function zeileNachLoeschung(sk, bi, pi) {`.

## H3 — D7, part App.jsx
- `src/legacy/App.jsx:20705-20723` (`antworte`) avale l'échec (`catch(err){toast(err.message,"err");}`) et ne rend rien : la carte ne peut pas savoir si sa réponse a passé. La revue a corrigé dans la carte (le motif reste jusqu'à ce que le statut enregistré soit la réponse envoyée). Proposition, si un jour on touche cette ligne : rendre `true` après le toast de succès et `false` dans le `catch`, sans changer le nombre de lignes.

## H4 — rouge déjà présent sur la base (domaine dokumentation)
- `src/modules/dokumentation/__tests__/buecher.test.js` « le Wirtschaftsbuch 2026 rend l'oracle de la campagne au centime » : `expected '175.885,22 €' to be '130.830,00 €'` (Kosten). Rouge à l'identique sur `claude/coord-trains-27-28-pamhni` sans aucun changement de la revue (worktree détaché, joué seul, `--maxWorkers=1`). Hors périmètre bestaetigung : à la fenêtre dokumentation.
