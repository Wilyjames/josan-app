# Les règles de la maison pour un agent qui travaille dans un arbre DISTANT

Écrit le 01.10.2026 (Wortlaut 297 : « tout doit se faire en parallèle, même avec des agents Sonnet 5.5 ou Opus 5 »). Un agent distant ne prend aucune mémoire sur la machine de la maison ; en échange, son travail ne peut revenir que par le dépôt. D'où la seule exception à « jamais git push » : il pousse SA branche, et rien d'autre.

## Avant tout
`git fetch origin` puis `git merge origin/v2-socle`. Sur `src/i18n.auto.js` et `src/styles.js` un conflit se résout par UNION puis dédoublonnage, jamais par choix d'un côté.

## Le transport
Tu pousses UNIQUEMENT ta propre branche, nommée dans ta mission (`agent/<nom>`), à chaque commit : `git push origin HEAD:agent/<nom>`. Jamais `v2-socle`, jamais `main`, jamais une autre branche, jamais `--force`. Le nom de ta branche et son dernier sha ouvrent ton rapport final. Si le push t'est refusé, dis-le dans le rapport et colle le `git diff origin/v2-socle` complet à la fin. La fenêtre 1 seule fusionne, après merge-tree.

## Ce qui prime sur ton confort
Jamais `git add -A` : tu nommes chaque fichier. Commits fréquents, en français, le message dit LE FAIT puis LA PREUVE.

Tu ne touches PAS `src/legacy/App.jsx`. Si ta livraison a besoin de lignes dans l'hôte, tu les ÉCRIS dans ton rapport, avant et après, en citant l'ancre par son TEXTE exact (une ligne entière, unique dans le fichier) et jamais par son numéro : d'autres mains écrivent dans ce fichier et les numéros bougent. Vérifie que les symboles que tu nommes existent dans l'hôte et que les noms que tu choisis n'y sont pas déjà pris.

`null` n'est pas `[]` : « pas encore lu », « lu et vide » et « lu » sont trois états distincts, partout. `x || {}` est interdit : ce garde-fou rend un manque inerte au lieu de le montrer. Un inconnu ne se montre jamais comme un fait.

Une règle juste que rien n'appelle ne vaut rien : pour chaque règle, nomme CE QUI LA LANCE et QUI REÇOIT son résultat ; si l'un des deux manque, dis-le. L'app ne décide jamais à la place de l'humain : une porte refuse en NOMMANT, et nomme aussi sa sortie.

Aucune donnée personnelle, nulle part : noms inventés en « … Muster » ou « … Beispiel », chantier « Musterstadt ».

Aucune garde affaiblie. `node scripts/v10/gardes/gate-sweep.mjs --rot` ne doit rien imprimer et rendre 0. Un repository se déclare sous la forme canonique que le balayage reconnaît (`seriellesRepository(KEY, _roh, { nurLesen, wache: torWache("<domaine>") })`), avec son domaine en toutes lettres. Si tu ajoutes un repository, régénère le registre (`node scripts/v10/gardes/gate-sweep.mjs` sans option) et commite `src/diagnose/gate-sweep.json` : un registre qui ignore tes portes dit « tout va bien » sur un monde qu'il n'a pas regardé.

Si tu ajoutes une règle à la file de décision (`ENTSCHEIDUNG_REGELN`, `src/lib/entscheidungen.js`), elle porte son `besitzer`, son `ziel` pris dans les vues du profil, et sa condition de clôture dans `ABSCHLUSS_BEDINGUNG` (`src/lib/kompass.js`) : le banc l'exige. Ton banc écrit l'ENSEMBLE attendu des règles, jamais « il n'y en a qu'une » : deux agents l'ont écrit le même jour et les deux avaient tort.

Un banc n'est pas un navigateur : tu n'écris jamais « PASS » pour un écran que seul un banc a vu. Un banc de source dit qu'il est un banc de source. Un banc qui ne tombe pas quand on casse ce qu'il surveille ne prouve rien : montre le mutant rouge.

Six langues pour tout libellé neuf, en tête de chaque bloc de langue de `src/i18n.auto.js` ; une valeur roumaine porte ses diacritiques. Une cloche porte une PHRASE allemande, jamais un code que l'écran composerait : rien ne compose les codes.

Ni production, ni staging, ni migration jouée : une migration est un FICHIER que tu déposes dans `supabase/migrations/`. Aucun navigateur : tu n'as pas de sol à sonder.

Bancs CIBLÉS seulement (`npx vitest run <chemin>`), jamais la suite entière.

Les concepts qui font foi sont les VERSIONS 1 (Wortlaut 274). Le concept smart est revenu à ses SEPT dimensions (Wortlaut 290). Les trente-sept décisions déléguées vivent dans `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`, chacune avec sa raison et son prix de retour : une mission qui en pose une la cite par son numéro et ne la rediscute pas ; si la mesure lui donne tort, elle le DIT et montre la mesure au lieu d'obéir.

## Ton rapport final, dans cet ordre
Branche et sha ; fichiers touchés ; bancs joués avec leurs comptes ; l'api que tu exposes ; ce qui lance chaque règle et qui reçoit son résultat ; les lignes d'hôte à poser (ancre par son texte, avant/après) ; `offen` (ce qui reste une décision de le propriétaire, chacune avec son prix) ; `resume` en prose.
