# CONSIGNE D'AUDIT (M4, 14.11) — PRIORITÉ UNIQUE DU PROPRIÉTAIRE : « on n'avance plus sans l'audit »
HALTE en vigueur : LECTURE SEULE. Aucun commit de code, aucune fusion, aucune pose, aucun allumage, aucune lecture du staging ni de la prod. Seule écriture permise : ton fichier de résultat sur le bus.
Repères : PROD = origin/coord/train-ecrans-5 @86cba9abef. TRAIN 39 (en montage, pas en prod) = origin/a/train39b-1113 @e62014b12c.
But : dire, pour CHAQUE FONCTION portée par chaque branche de ton lot, si elle est en prod. Règle du propriétaire : « tout doit retourner en prod ; ce qui doit évoluer, on le fait évoluer ». Il n'existe PAS de verdict « laissé / dépassé / abandonné ».

## Lot de branches de code (colonnes : date, branche, app=, mig=, conflits=, hors39=)
Pour chaque branche :
1. `git fetch -q origin <branche>` ; `B=$(git merge-base origin/coord/train-ecrans-5 origin/<branche>)` ; `git log --oneline $B..origin/<branche> | head -40` ; `git diff --stat $B origin/<branche> -- src supabase public scripts | tail -40`.
2. Découpe en FONCTIONS (ce que ça change pour un utilisateur, un droit, la paie, le serveur). Les fichiers de bancs, de notes, d'outils, les artefacts générés : une ligne « pas de fonction », avec la liste.
3. Pour chaque fonction, PROUVE par le contenu de la prod @86cba9abef : `git grep -n '<nom propre de la fonction>' origin/coord/train-ecrans-5 -- src supabase`, `git show origin/coord/train-ecrans-5:<fichier>`, comparaison des lignes clés. Puis la même question pour le 39.
4. Verdict par fonction, un seul :
   - EN PROD — preuve : fichier:ligne dans la prod (et le banc s'il existe). « Sans doute refait » n'est pas une preuve.
   - AU 39 — preuve : fichier:ligne dans a/train39b-1113 (pas encore en prod).
   - À REPRENDRE — ce que ça fait (1 phrase pour le propriétaire, sans jargon) ; fichiers ; ce qui doit ÉVOLUER (le code d'aujourd'hui a changé où ?) ; taille P/M/G ; dépendances (migration, jeton App.jsx/styles.js/roles.js/src/lib, autre lot) ; interrupteur ; écran à contrôler au visuel.
   - Migration : nom du fichier ; posée en prod ? (cherche le même NOM dans `git ls-tree -r --name-only origin/coord/train-ecrans-5 supabase/migrations`) ; sinon l'objet qu'elle crée existe-t-il dans une migration de la prod (grep du nom de fonction/table/policy) ?

## Lot de branches ORPHELINES (rapports d'audit, preuves, notes)
`git fetch -q origin <branche>` ; `git ls-tree -r --name-only origin/<branche> | head -80` ; lis les rapports (`git show origin/<branche>:<fichier>`).
Pour chaque DÉFAUT constaté, DÉCISION, ORDRE du propriétaire ou lot ACCEPTÉ écrit dans ces documents : une ligne — source (branche:fichier:ligne), ce qui était demandé, puis EN PROD (preuve fichier:ligne) / AU 39 (preuve) / PAS EN PROD (branche qui porte le travail si elle existe, sinon « jamais écrit »).

## Résultat
UN fichier sur le bus : travail/M4/audit/TRI-LOT-<nn>.md, tableau : | branche | fonction | verdict | preuve ou description | taille | dépendances | écran |. En tête : nombre de branches lues / du lot, nombre de fonctions, combien EN PROD / AU 39 / À REPRENDRE.
Écris au fil de l'eau (commit + push toutes les 4 ou 5 branches : `git -c user.name=<ton adresse> -c user.email=<adr>@bus`, sans ligne Co-Authored-By ni Claude-Session ; boucle pull --rebase / push, le bus est très chargé). Aucun nom de personne, aucun montant, aucun secret. Quand le lot est fini : message bus à M4, type RENDU, lot AUDIT, sujet « TRI-LOT-<nn> fini : x fonctions, y à reprendre ». Vitesse : c'est la priorité ; mais une ligne sans preuve ne vaut rien.
