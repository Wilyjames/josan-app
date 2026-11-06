export const meta = {
  name: 'e09-sur-b',
  description: "e09 sur B : le banc des lecteurs rougit sur B (3c3577d6a donne à Sec un paramètre anker). Prouver homonyme ou vraie lecture, corriger sans affaiblir la règle, un commit et un patch pour 58a20d623, puis une relecture adverse",
  phases: [
    { title: 'Correctif', detail: 'rouge sur B reconstitué, cause prouvée, correctif, mutants, un commit' },
    { title: 'Relecture', detail: 'une relecture adverse (GO 04:42), en Opus 5' },
  ],
}

const S = args.scratch
const ESSAI = args.essai
const MODELE = '<modèle Opus 5>'

const REGLES = `Dépôt git /home/user/josan-app (app React/Vite). Les textes de l'app sont en ALLEMAND ; les commentaires, les bancs et les commits en français.
INTERDITS ABSOLUS (règles du propriétaire) :
- aucune requête vers une base réelle, le staging ou la prod : tout se joue en local ;
- ni deploy (npm run deploy*, wrangler, deploy-guard), ni push, ni branche, ni PR, ni stash ;
- aucune suppression de données, aucun droit changé, aucun fichier serveur, aucune migration, aucun SQL ;
- ni CSS ni aspect ; aucun fichier de src/styles/refonte/ ;
- fichiers à compte de lignes fixe, que tu ne touches PAS : src/legacy/App.jsx 22520, src/styles.js 21440, src/lib/roles.js 1901 ;
- jamais d'identifiant de modèle dans un commit ou un fichier.
Ne touche JAMAIS au worktree principal /home/user/josan-app : d'autres agents y travaillent. Tu n'y fais que des commandes git en lecture, plus \`git worktree add/remove\`, \`git sparse-checkout\` et \`git update-ref refs/serene/...\`.
Ton worktree est clairsemé, sous ${S}/e09/b-fix/<ton dossier>/W :
- \`git -C /home/user/josan-app worktree add --no-checkout --detach <dossier> <rev>\` ;
- \`git -C <dossier> sparse-checkout set --cone src scripts public\` ;
- \`git -C <dossier> checkout --detach <rev>\` ;
- puis un lien node_modules vers /home/user/josan-app/node_modules.
Si ce dossier existe déjà, c'est celui d'un agent arrêté à l'instant, sans faute de sa part : regarde ce qu'il contient (git status, git log), sauvegarde-le s'il y a quelque chose, puis retire-le et recrée le tien. Retire le lien node_modules puis le worktree à la fin.
Tests : un fichier à la fois, \`TZ=Europe/Berlin npx vitest run <fichier> --maxWorkers=1\`, avec la charge (uptime). Le verdict se lit au code de sortie nu, jamais à travers un tube.
Bancs CIBLÉS (GO 04:42 du coordinateur) : les deux bancs d'e09 et les bancs de src/modules/diagnose/ et de GateSweepTafel, pas plus large.
MODÈLE (clause 548 de Wilfrid : « Sonnet 5 et Opus 5, jamais 5.5 ») : tu tournes en Opus 5. Un commit que tu fais finit par ces deux lignes exactes :
Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg`

const CONTEXTE = `LE CONTEXTE.
- e09 = le plugin de build e09a1ad6e (scripts/lib/register-projektion.mjs) : il sert les deux registres de la Diagnose (src/diagnose/gate-sweep.json et src/diagnose/seiten-abdeckung.json) sans les champs que l'app ne lit jamais. Ses deux bancs :
  - src/__tests__/perf-0511/diagnose-register-projektion.test.jsx (② de la projection, commit 49cd96fea) ;
  - src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx (ce que l'app lit des deux registres survit à la projection, commit 8026b4780).
  Ces bancs ont été écrits pour ne laisser AUCUNE lecture d'une clé retirée passer : listes blanches, homonymes déclarés avec leur niveau, mentions (ERWAEHNUNG) épinglées avec leur raison, et un bloc « Non couvert, à dessein » avec un it.skip « connu-limité ».
- Le coordinateur a mis la suite e09a1ad6e + 8026b4780 + 49cd96fea dans B, son train t19, en cherry-pick -x : c'est ${ESSAI} (58a20d623), poussé sur coord/train21-wip. Cette branche est au coordinateur : tu n'y pousses rien. Sur B, le banc des lecteurs ROUGIT, et il reste rouge rejoué seul (2 essais) :
  1) :1907 r.verboten = ["GateSweepTafel.jsx#Sec : {n} ⟸ Sec({ n, t, sub, children, kopf, anker }) (retirée : gate:tore.[].kontrollen.*.banc, gate:tore.[].kontrollen.*.ecran, abd:zeilen.[].banc, abd:zeilen.[].ecran, abd:zeilen.[].folgen.*.banc, abd:zeilen.[].folgen.*.ecran)"] ;
  2) :2036 ERWAEHNUNG a une mention de plus : "GateSweepTafel.jsx#Sec : undefined ⟶ (LogicalExpression) anker || undefined".
- B = 4bc7f3320 (audit/train21) + les fusions de coord/h3 (5dca52c31), coord/r355 (a9320827b), coord/juge-harmonie (e7cd1af39) et claude/epic-hamilton-bfiuy1 (3c3577d6a), puis la suite e09.
  - Une reconstitution de B, 4447d2665 (objets seulement), a reproduit les MÊMES deux échecs (:1907:166 et :2036:8) : journal ${S}/e09/b/lecteurs-B.log. Elle ne diffère de ${ESSAI} que par 13 tables de docs/, et src est identique. Tu travailles sur ${ESSAI} lui-même.
- La cause probable : 3c3577d6a (lot gate-sweep) donne à Sec, dans src/modules/diagnose/components/GateSweepTafel.jsx, un paramètre anker, rendu en \`data-anker={anker || undefined}\`. Il l'appelle \`<Sec anker="gate-sweep" n="🚪" …>\`. Avant, on avait \`function Sec({ n, t, sub, children, kopf })\`.
- Le coordinateur demande : « corrige le banc ou le lecteur pour B, sans affaiblir la règle (HOMONYME avec son niveau, épingle ERWAEHNUNG avec sa raison). Livre un patch à appliquer sur 58a20d623. »`

const FIX = {
  type: 'object',
  properties: {
    hash: { type: 'string', description: 'commit complet au-dessus de B (58a20d623), ou vide' },
    tree: { type: 'string' },
    patch: { type: 'string', description: 'chemin du patch, sha256, et le contrôle git am (même arbre)' },
    cause: { type: 'string', description: 'pourquoi chacun des deux rouges, preuve exécutée à l\'appui (fichier:ligne du banc et de l\'app)' },
    vrai_ou_homonyme: { type: 'string', description: 'HOMONYME ou VRAIE LECTURE, avec la preuve ; si vraie lecture : quel champ, lu où' },
    correctif: { type: 'string', description: 'ce qui change, fichier par fichier, avec le compte de lignes avant/après' },
    mutants: { type: 'string', description: 'chaque mutant et son rouge' },
    bancs: { type: 'string', description: 'chaque banc joué, sur quel commit, son code de sortie et ses comptes' },
    non_couvert: { type: 'string' },
    resume: { type: 'string' },
  },
  required: ['hash', 'tree', 'patch', 'cause', 'vrai_ou_homonyme', 'correctif', 'mutants', 'bancs', 'non_couvert', 'resume'],
}
const VERDICT = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['accepte', 'rejete'] },
    problemes: { type: 'array', items: { type: 'object', properties: {
      gravite: { type: 'string', enum: ['bloquant', 'mineur'] }, description: { type: 'string' }, preuve: { type: 'string' } }, required: ['gravite', 'description', 'preuve'] } },
    resume: { type: 'string' },
  },
  required: ['verdict', 'problemes', 'resume'],
}

const consigne = (t, precedent, rejet) => `${REGLES}

${CONTEXTE}

TA MISSION (tour ${t}) : rendre le banc des lecteurs VERT sur B, et JUSTE, en UN commit au-dessus de ${ESSAI}, dans ton worktree ${S}/e09/b-fix/fix-t${t}/W.${precedent ? `
REPRISE : le commit précédent ${precedent} a été REJETÉ par la relecture adverse. Pars de lui. Corrige chacun de ces problèmes, ou réfute-le par une preuve exécutée, et refais UN commit au-dessus de ${ESSAI} :
${rejet}` : ''}
1. ROUGE D'ABORD : rejoue le banc des lecteurs sur ${ESSAI} ; les deux mêmes échecs doivent apparaître. Joue-le aussi sur 49cd96fea (la branche de serene, sans les lots de B) et sur beb033160 (4bc7f3320 + la suite e09, sans les lots) : il doit y être vert. Donne les comptes de chacun.
2. LA CAUSE, PROUVÉE. Lis le banc là où il construit r.verboten et ERWAEHNUNG, et GateSweepTafel.jsx sur ${ESSAI}. Pour chacun des deux rouges, établis par une preuve exécutée (une sortie du banc instrumentée sur une copie, pas sur le fichier du commit) :
   - pourquoi le banc lie \`n\` de Sec à une clé retirée ;
   - pourquoi l'ajout de anker change le verdict ;
   - ce que l'app lit VRAIMENT par Sec : y a-t-il, sur ${ESSAI}, un appel de Sec qui lui passe une valeur tirée d'une clé retirée (banc, ecran, aux niveaux listés), pour n, pour anker ou pour un autre paramètre ?
   Conclus HOMONYME ou VRAIE LECTURE.
3. SI C'EST UN HOMONYME : corrige le banc (le lecteur du banc), au plus petit, SANS affaiblir la règle :
   - l'homonyme est déclaré avec son NIVEAU exact (pas de liste blanche globale de n ou de anker), et avec sa raison ;
   - la mention neuve « anker || undefined » est épinglée dans ERWAEHNUNG, avec sa raison (un attribut data- tiré d'une chaîne littérale à l'appel, jamais d'un registre) ;
   - rien d'autre n'est assoupli : pas de regex plus large, pas de seuil, pas de skip ;
   - le bloc « Non couvert, à dessein » et les commentaires du banc disent exactement ce qui change, sans rien promettre de plus que ce qui est vérifié.
   SI C'EST UNE VRAIE LECTURE : ne touche pas à la règle. La projection (scripts/lib/register-projektion.mjs) doit alors garder le champ que B lit. Fais le changement minimal, rouge d'abord, et dis-le en tête de ton rendu : c'est un défaut d'e09 sur B, pas du banc.
4. MUTANTS, sur le disque, sur une copie du commit, puis remis (empreinte vérifiée). Au moins 8, chacun doit faire ROUGIR le banc corrigé :
   - un vrai passage d'une clé retirée à Sec (par exemple n={…kontrollen[i].banc}, ou anker={…ecran}) ;
   - la même chose par un alias, par un étalement ({...k}) et par une valeur calculée ;
   - une mention neuve non épinglée ailleurs dans GateSweepTafel ;
   - l'homonyme déclaré au mauvais niveau ;
   - l'épingle sans sa raison ;
   - anker tiré d'un registre au lieu d'une chaîne littérale.
   Joue aussi au moins 3 refactors légitimes, qui doivent rester VERTS (par exemple anker en variable locale littérale, Sec renommé, l'ordre des paramètres changé). Pour chaque mutant et chaque refactor : la commande et le résultat.
5. BANCS, sur ton commit : les deux bancs d'e09 (le lecteurs vert ; le projection vert), puis les bancs de src/modules/diagnose/ et ceux qui citent GateSweepTafel, un par un. Joue aussi le banc des lecteurs corrigé sur beb033160 + ton commit, s'il s'y pose : dis s'il y reste vert. S'il ne peut y être vert parce que la mention n'existe pas sans 3c3577d6a, explique-le : ce correctif est pour B seulement.
6. UN commit au-dessus de ${ESSAI}, HEAD détachée. Le message, en français, dit : la cause (3c3577d6a et anker), la preuve (rouge avant, vert après, mutants), ce qui change, et ce qui reste non couvert. Il finit par les deux lignes exactes du MODÈLE.
   - Ref : \`git -C /home/user/josan-app update-ref refs/serene/e09-b-fix <hash>\`.
   - Patch : \`git format-patch -1 <hash> -o ${S}/e09/b-fix/\`.
   - Vérifie qu'un git am du patch sur ${ESSAI}, dans un worktree jetable retiré ensuite, redonne le même arbre.
7. Si tu n'arrives pas à un correctif sûr, ne commite rien : hash vide, avec ton diagnostic.
Retire tes worktrees à la fin (la ref garde le commit).`

const relecture = (fx, t) => agent(`${REGLES}

${CONTEXTE}

TA MISSION : relecture ADVERSE du correctif ${fx.hash} (parent ${ESSAI}), tour ${t}. Dans le doute, conclus « rejete », avec la preuve.
Le rendu de l'auteur :
- cause : ${fx.cause}
- conclusion : ${fx.vrai_ou_homonyme}
- correctif : ${fx.correctif}
- mutants : ${fx.mutants}
- bancs : ${fx.bancs}
- non couvert : ${fx.non_couvert}
Travaille dans ton worktree ${S}/e09/b-fix/relecture-t${t}/W.
1. \`git show ${fx.hash}\` : quels fichiers changent ? Seulement ce qui est nécessaire ?
2. La conclusion (homonyme ou vraie lecture) est-elle PROUVÉE ? Rejoue la preuve. Cherche toi-même, sur ${ESSAI}, tout appel de Sec et tout chemin par lequel une clé retirée (banc, ecran, aux niveaux listés) atteindrait ce que GateSweepTafel affiche.
3. La règle n'est-elle pas affaiblie ? Écris au moins 8 mutants ou cas neufs de ton cru, hors de ceux de l'auteur, qui font passer une VRAIE lecture d'une clé retirée par Sec ou à côté (alias, étalement, défaut de paramètre, valeur calculée, autre composant, autre niveau), et vérifie que chacun ROUGIT. Cherche aussi 3 refactors légitimes, qui doivent rester verts.
4. Rouge sur ${ESSAI} sans le correctif, vert avec. Les deux bancs d'e09 et les bancs de la Diagnose verts, un par un, avec la charge.
5. Le message et les commentaires ne promettent rien de plus que ce qui est vérifié ; les deux lignes finales sont exactes ; aucun identifiant de modèle ; git am du patch sur ${ESSAI} donne le même arbre.
Rends ton verdict avec les preuves. Retire ton worktree à la fin.`, { label: `relecture:e09b#${t}`, phase: 'Relecture', schema: VERDICT, model: MODELE }).catch(() => null)

phase('Correctif')
let fx = null, v = null, rejet = ''
for (let t = 1; t <= 2; t++) {
  fx = await agent(consigne(t, fx && fx.hash, rejet), { label: `fix:e09b#${t}`, phase: 'Correctif', schema: FIX, model: MODELE }).catch(() => null)
  if (!fx || !fx.hash) return { etat: 'sans-commit', tour: t, fix: fx, verdict: v }
  phase('Relecture')
  v = await relecture(fx, t)
  const bl = v ? (v.problemes || []).filter((p) => p.gravite === 'bloquant') : [{ description: 'relecture absente', preuve: '-' }]
  if (v && v.verdict === 'accepte' && !bl.length) return { etat: 'accepte', tour: t, fix: fx, verdict: v }
  rejet = bl.map((p, i) => `${i + 1}. ${p.description}\n   preuve : ${p.preuve}`).join('\n')
  log(`tour ${t} rejeté : ${bl.length} bloquant(s)`)
}
return { etat: 'rejete', fix: fx, verdict: v }
