# Revue bestaetigung 11.11.2026 — fautes HORS périmètre (à faire corriger par la fenêtre propriétaire)

## H1 (= F30) — renommage côté serveur : les retours en attente ne suivaient pas — LIVRÉ : migration 20261111310000 (non posée)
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

## H5 — autres rouges déjà présents sur la base (joués seuls, `--maxWorkers=1`, identiques sur `claude/coord-trains-27-28-pamhni` sans la revue)
- `src/__tests__/w2-datenschicht.test.js` « la carte générée est identique au relevé du code d'aujourd'hui » : `src/lib/echtzeitKarte.js` (artefact fabriqué) n'est plus à jour avec `node scripts/echtzeit-karte.mjs`. À régénérer au train (fichier interdit de commit pour une fenêtre de lot).
- `src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js` (b), (d), (d') : la cloche « Dokument läuft ab » du serveur ne se pose pas (`expected 0 to be greater than 0`, `expected [] to deeply equal [ 'dok-ablauf:dok-kv-d3:2026-11-18:7' ]`) — dépend de la date du jour (11.11.2026) ; domaine dokumente/pflichten.
- `src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js` « AVEC : non envoyée → 42501 … » et « datée après l'envoi : pendeln et ablehnen passent » : la garde serveur de confirmation ne rejette plus (`promise resolved instead of rejecting`). Touche la porte de confirmation côté SQL (domaine einsatzsteuerung/serveur) ; non lié au code client de la revue. À la fenêtre einsatzsteuerung.

## F30 — état (11.11, sur consigne du coordinateur)
- Migration NEUVE `supabase/migrations/20261111310000_f30_umbenennen_rueckmeldungen_faelle_erinner.sql` (non posée) : `mitarbeiter_umbenennen` recopie aussi `state:erinner` (clef `<tag>_<nom>`) et renomme les entrées OUVERTES de `state:warueck` et `state:planungsfaelle` (`name_vorher` gardé). Signature, SECURITY DEFINER, search_path, garde `schreiben.verwaltung`, grants : inchangés.
- **POUR LE PROPRIÉTAIRE** : la garde des parts (`app_state_teilrecht_garde`) refuse `state:warueck` à la Verwaltung (pas de part « bestaetigung »). La migration n'élargit rien : ce magasin reste alors tel quel, le renommage aboutit comme hier et le résultat porte `verweigert: ["state:warueck"]`. Pour que la Verwaltung emporte aussi les retours, il faudrait qu'elle reçoive cette part (ou que la garde laisse passer cette fonction) : c'est élargir un droit, donc ta décision.
- Banc : `src/__tests__/rev-bestaetigung-1111/r8-f30-umbenennen-server-pglite.test.js` (rouge d'avant mesuré dans le banc, vert après).
