export const meta = {
  name: 'tuto-generateur-train22',
  description: "Train 22, priorité basse : le générateur de l'inventaire du tutoriel prouve sa phrase ou s'arrête (écran tiré de la feuille chargée, bouton vérifié dans le nav, banc qui garde la phrase, basis, l.129), sur B puis A, avec relecture adverse",
  phases: [
    { title: 'Correctif', detail: 'générateur fermé en cas de doute, banc gardien, JSON régénéré, sur B (4bc7f3320) puis A (59643206f)' },
    { title: 'Relecture', detail: 'deux relectures adverses : robustesse et conformité' },
  ],
}

// BASCULE 548 (décision 9 de serene, 06.11) : les agents finis restent tels quels (cache) ;
// chaque autre agent tourne en claude-opus-5, avec la trace vraie dans ses commits.
const FAITS_548 = new Set([])
const NOTE_548 = "\n\nMODÈLE (clause 548 de Wilfrid : « Sonnet 5 et Opus 5, jamais 5.5 ») : tu tournes en Opus 5 (claude-opus-5). Tes commits finissent donc par ces deux lignes exactes, À LA PLACE de celles écrites plus haut :\nCo-Authored-By: Claude Opus 5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg"
const agent548 = (p, o = {}) => (FAITS_548.has(o.label) ? agent(p, o) : agent(p + NOTE_548, { ...o, model: 'claude-opus-5' }))

const S = args.scratch
const B = args.b
const A = args.a
const MAX_TOURS = 2

const FIXES = 'src/legacy/App.jsx 22520, src/styles.js 21440, src/lib/roles.js 1901, src/modules/lohn/components/LohnBereich.jsx 2807, src/modules/lohn/components/NachweisTab.jsx 644, src/modules/lohn/nachweis.js 1373, src/lib/lohn.js 1441, src/styles/qualitaet.js 178, src/components/MaDokument.jsx 514, src/modules/dateien/components/DokumentAnsicht.jsx 1824, src/modules/verwaltung/logic.js 1472 (wc -l), src/modules/lohn/components/BueroTab.jsx 1044, src/modules/material/components/MaterialVerfolgung.jsx 1772, src/modules/material/components/MaterialAktionSheet.jsx 388, src/modules/fahrgemeinschaft/repository.js 1845'

const REGLES = `Dépôt git /home/user/josan-app (app React/Vite ; textes de l'app en allemand ; commentaires, bancs et commits en français).
Règles du propriétaire, à tenir sans exception :
- Ne touche JAMAIS au worktree principal /home/user/josan-app : un autre agent y travaille. Tu n'y fais que des commandes git en lecture, plus \`git worktree add/remove\`, \`git sparse-checkout\` et \`git update-ref refs/serene/...\`.
- Ton worktree est clairsemé, sous ${S}/tuto-gen/ :
  - crée-le avec \`git -C /home/user/josan-app worktree add --no-checkout --detach <dossier> <rev>\` ;
  - en version LÉGÈRE (environ 150 Mo), pour tout sauf la chaîne : \`git -C <dossier> sparse-checkout set --no-cone '/*' '!/*/' '/src/' '/scripts/' '/public/' '/docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json'\` ;
  - puis \`git -C <dossier> checkout --detach <rev>\`, puis un lien symbolique node_modules vers /home/user/josan-app/node_modules ;
  - pour la chaîne LAUF 4 seulement, élargis-le : \`git -C <dossier> sparse-checkout set --cone src scripts public docs/AUTOPILOT/V10 docs/AUTOPILOT/VT2609 docs/TEST-ULTIME supabase\` (environ 1,7 Go) ; si un banc ou un outil lit un dossier absent, ajoute-le et rejoue ;
  - à la fin : retire le lien, puis \`git worktree remove --force\`. Un seul worktree à la fois par agent.
- DISQUE : vérifie \`df -h /\` avant de créer ou d'élargir un worktree. Sous 6 Go libres, attends (une minute, puis encore, 15 minutes au plus) ; si ça ne remonte pas, rends ce qui est fait, en le disant.
- PRIORITÉ BASSE : la machine est partagée avec un correctif urgent. Avant la chaîne et avant chaque mesure de temps, lis \`uptime\`. Si la moyenne sur 1 min dépasse 8, attends (une minute, puis encore, 20 minutes au plus). Un banc qui dépasse son délai se rejoue avant d'être compté, et chaque mesure de temps porte sa charge.
- GEL DU STAGING : aucune requête vers le staging, pas même un GET statique ; n'ouvre jamais son app ; ne compare pas le staging à la prod. Tout se joue en local.
- Ne pousse rien. Pas de branche, pas de PR, pas de stash, pas de deploy (ni npm run deploy*, ni wrangler, ni deploy-guard, ni deploy-zeuge).
- Aucune donnée personnelle de paie dans le dépôt. Aucun fichier serveur, aucune migration, aucune écriture en base, aucun droit, aucun accès modifié.
- Ni l'aspect ni la coque : aucun changement sous src/styles/ ni dans src/styles.js, aucune classe, aucune CSS, rien dans src/legacy/App.jsx. Le générateur LIT la feuille et le JSX ; il n'y écrit rien. Un mutant posé sur le disque est annulé tout de suite, et le dépôt revient propre (\`git status --short\` vide) après chacun.
- Ne touche pas src/lib/storage.js, src/lib/supabase.js, planung.js, ni src/modules/chat/repository.js.
- Fichiers à compte de lignes fixe, inchangés : ${FIXES}.
- Tests : un fichier à la fois, \`TZ=Europe/Berlin npx vitest run <fichier> --maxWorkers=1\`.
- Jamais d'identifiant de modèle dans un commit ou un fichier. Un commit finit par ces deux lignes exactes :
  Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg`

const CONSTAT = `LE CONSTAT (relecture adverse de 59643206f, finie le 06.11 à 03:15 UTC). Le générateur scripts/tutorial/inventar.mjs (même blob 4c93feb0c sur B ${B}, sur A ${A} et sur la prod ca85b48a4) écrit dans docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json une phrase « wo » : où se tient l'entrée « Tutorial » du menu latéral du bureau (fonction tutorialImMenue, l. 47-66 environ). La phrase d'aujourd'hui est VRAIE (rendu Chrome hors réseau : Tutorial au rang 1/5 à 1024, 1280, 1440 et 1920 px sur A), mais le générateur ne la PROUVE pas :
- BLOQUANT 1 (écran) : la partie « écran » ne teste que l'existence de src/styles/refonte/side.js (fs.existsSync, puis une regex sur ce seul fichier). Sans ce fichier, elle écrit à la main « en tête du menu latéral ». Un vrai réordonnancement par la feuille que la base charge ne change pas un octet du JSON ; à l'inverse, un side.js qu'aucun module n'importe fait mentir la phrase dans l'autre sens. Mutants du relecteur : R3, \`.side .side-nav>.tut-tor{order:1}\` ajouté au bout de src/styles/menueZentralen.js:72, met l'entrée au rang 5/5, sans changer le JSON ; R4, \`flex-direction:column-reverse\` dans la règle .side-nav de src/styles.js:234, idem.
- BLOQUANT 2 (DOM) : la partie DOM écrit « dans le <nav class="side-nav"> » sans vérifier que le bouton y est (inventar.mjs:55-56). R1 : les lignes 5267-5272 d'App.jsx déplacées avant le <nav> (5265) ; R2 : déplacées après </nav> (5383) ; dans les deux cas, la phrase dit encore « dans le <nav> ». R5 : \`{drole!=="lohn"&&<button …>…</button>}\` : la phrase dit encore « de chaque profil » et « en tête ».
- MINEUR 1 : « basis » vaut « origin/v2-socle <hash> » ; le préfixe est un littéral (inventar.mjs:177), faux sur chacune de ces bases (aucune n'est sur origin/v2-socle).
- MINEUR 2 : la seconde promesse « Der Übungsmodus lässt sich auf diesem Gerät nicht öffnen. » est notée à la ligne 113 au lieu de 129 (zeileVon prend la première occurrence ; src/modules/tutorial/TutorialHost.jsx:113 et :129).
- MINEUR 3 : aucun banc ne relit la phrase ni le JSON (lauf4-k16-tutorial-integriert ne cite le JSON qu'en commentaire, l. 4).
FAITS UTILES :
- La feuille de l'app est UNE seule balise <style id="josan-app-stil"> : l'export \`css\` de src/styles.js, posé par src/hooks/useAppStil.js (AppStil). C'est « la feuille chargée ».
- Sur B, src/styles/refonte/side.js:59-60 porte \`.side .side-nav>.tut-tor{order:1}\` et \`.side .side-nav>.side-ordnung,.side .side-nav>.mvs-grp{order:2}\` ; A n'a pas de src/styles/refonte/ (.tut-tor y est stylé dans src/styles.js, vers la l. 17104).
- Le bouton : App.jsx:5267, \`<button type="button" className="tut-tor no-print" data-anker="menue-tutorial"\`, premier enfant de \`<nav className="side-nav" id="side-nav" …>\` (l. 5265), sur A comme sur B. Le menu rendu suit (NAVS, groupes, side-ordnung…).
- Dans node_modules : @babel/parser 7.29.7, @babel/traverse 7.29.7, postcss 8.5.28 (pas de parseur de sélecteurs).
- Aucun script de la chaîne n'appelle inventar.mjs : il se lance à la main (« node scripts/tutorial/inventar.mjs »).`

const EXIGENCES = `CE QUI EST EXIGÉ DU GÉNÉRATEUR. Principe : il PROUVE chaque mot de la phrase, ou il s'ARRÊTE. Il ne doit jamais écrire une phrase qu'il n'a pas prouvée. S'arrêter, c'est un code de sortie non nul et un message qui nomme le fichier:ligne et ce qu'il faut faire, sans rien écrire.
(a) DOM. Analyse App.jsx avec @babel/parser (jsx) : trouve l'élément <nav> dont className vaut "side-nav". Le bouton Tutorial (data-anker="menue-tutorial") doit en être un enfant DIRECT ; sinon il s'arrête. Il dit s'il est le premier enfant élément (les commentaires et les blancs ne comptent pas). Le bouton est-il dans une expression (\`cond && …\`, ternaire, map, fragment, etc.) ? Alors « de chaque profil » n'est pas prouvé, et il s'arrête. Même preuve pour « juste après le bouton de recherche (menue-suche) » si la phrase le dit.
(b) ÉCRAN. La feuille est celle que l'app charge VRAIMENT : l'export css de src/styles.js, importé en node. Le générateur vérifie aussi que src/hooks/useAppStil.js l'importe toujours ; sinon il s'arrête. On n'y cherche JAMAIS l'existence d'un fichier : un side.js qu'aucun module n'importe ne change pas la phrase.
  - Analyse la feuille avec postcss, y compris dans @media, @supports et @layer.
  - Relève toute règle qui peut changer, aux largeurs du bureau, la SUITE visuelle des enfants du nav :
    - sur le nav lui-même : flex-direction (les sens inversés), flex-wrap:wrap-reverse, un display autre que flex ou inline-flex, la grille ;
    - sur un enfant : order, display:none ou contents, position:absolute ou fixed, float, le placement en grille, visibility:hidden.
  - Chaque règle relevée que son sélecteur peut atteindre (le nav ou un de ses enfants) est soit calculée, soit cause d'arrêt :
    - calculée, avec un petit modèle de sélecteurs déclaré en tête de fonction : combinateurs descendant et enfant, classes, id, balises, attributs, et !important respecté ;
    - cause d'arrêt pour un sélecteur hors du modèle, une pseudo-classe structurelle (:first-child, :nth-*, :has…) ou une valeur non littérale (var(), calc()).
  - Les conditions @media : une condition faite seulement de min-width et de max-width s'évalue aux largeurs 1024, 1280, 1440 et 1920 px ; print ne s'applique pas à l'écran ; toute autre condition est réputée pouvoir s'appliquer.
  - Les enfants rendus par une expression (NAVS.map…) sont modélisés avec les classes visibles dans leur JSX. Une classe indéterminable qu'une règle d'ordre pourrait atteindre est une cause d'arrêt.
  - La suite visuelle se calcule par (order, rang dans le DOM), à chaque largeur. « en tête » n'est écrit que si l'entrée est première à TOUTES ces largeurs. Sinon, la phrase dit la place réelle (sur B : sous les groupes, au-dessus de side-ordnung, par order:1).
  - Le fichier:ligne de chaque règle citée est celui du module source qui la contient, trouvé dans les modules que la feuille rassemble. Une source introuvable ou ambiguë est une cause d'arrêt.
(c) basis : plus aucun nom de branche (supprime le littéral « origin/v2-socle ») ; seul le commit (rev-parse --short=9 HEAD). Vérifie qu'aucun banc ne lit « basis ».
(d) Chaque promesse est notée à sa propre ligne : la n-ième entrée prend la n-ième occurrence (113 puis 129).
(e) Les fonctions pures sont EXPORTÉES (par exemple tutorialImMenue(appText, cssText, quellen), sans fs). Le comportement en ligne de commande est gardé : le main ne court que si le script est lancé lui-même.
LE BANC GARDIEN : un fichier neuf sous src/lib/tutorial/__tests__/, nommé en français (par exemple tutorial-inventar-phrase-prouvee.test.js). Il fait trois choses :
  1. Il recalcule la phrase depuis les sources du jour et la compare à l'entrée du JSON commité, numéros de ligne normalisés : un simple décalage de lignes ne rougit pas ; un changement de ce qui est affirmé rougit. Même chose pour les deux lignes du Übungsmodus.
  2. Il joue des mutants EN MÉMOIRE, sans écrire sur le disque. Chacun doit donner un arrêt ou une phrase différente et vraie, jamais l'ancienne :
     - R1 et R2 : le bouton avant ou après le nav ;
     - R3 : une règle d'ordre ajoutée à la feuille ;
     - R4 : column-reverse ;
     - R5 : le bouton sous condition ;
     - R6 : une règle dans un fichier qu'aucun module n'importe, qui ne change RIEN ;
     - R7 : order dans @media (max-width:600px), qui ne change rien au bureau, puis dans @media (min-width:1200px), qui n'est plus « en tête » partout ;
     - R8 : display:none sur le bouton ;
     - R9 : un autre bouton inséré avant lui dans le nav ;
     - R10 : order:var(--x) sur le bouton, qui arrête.
  3. Il est rapide (moins de 5 s, mesuré deux fois avec la charge), sans réseau, sans navigateur, et indépendant du fuseau.`

const FIX = {
  type: 'object',
  properties: {
    hash: { type: 'string', description: 'le commit complet, ou vide' },
    ref: { type: 'string' },
    patch: { type: 'string', description: 'chemin du fichier format-patch' },
    phrase: { type: 'string', description: "la phrase « wo » régénérée sur la base" },
    diff_stat: { type: 'string' },
    preuves: { type: 'string', description: 'bancs, mutants (en mémoire et sur le disque), chaîne LAUF 4, portes, comptes de lignes, mesures avec charge' },
    resume: { type: 'string' },
  },
  required: ['hash', 'ref', 'patch', 'phrase', 'diff_stat', 'preuves', 'resume'],
}
const FIX2 = {
  type: 'object',
  properties: {
    hash_b: { type: 'string' }, patch_b: { type: 'string' }, phrase_b: { type: 'string' },
    hash_a: { type: 'string' }, patch_a: { type: 'string' }, phrase_a: { type: 'string' },
    diff_stat: { type: 'string' }, preuves: { type: 'string' }, resume: { type: 'string' },
  },
  required: ['hash_b', 'patch_b', 'phrase_b', 'hash_a', 'patch_a', 'phrase_a', 'diff_stat', 'preuves', 'resume'],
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

const PREUVES = (base, nom) => `PREUVES sur ${nom} :
   - les bancs du tutoriel, un par un : chaque fichier de test qui lit scripts/tutorial/ ou TUTORIAL-INVENTAR.json, les fichiers de src/lib/tutorial/__tests__/ et le banc neuf. Tous verts ;
   - les mutants R1 à R5 du constat, posés SUR LE DISQUE puis annulés, générateur lancé à chaque fois : un arrêt ou une phrase différente et vraie pour chacun ; dépôt propre après chacun ;
   - la chaîne LAUF 4 rejouée avec ton commit (trouve ses scripts : echtzeit-karte, leser-anker-poser, liens, liens --plan, wortlaut-abdeckung, kontrollen, jusqu'au point fixe). Rien ne doit changer au fond, sauf les horodatages ; si la chaîne recense le banc neuf dans un registre, ce registre régénéré va dans le commit, et tu dis lequel. Puis les deux portes, \`liens.mjs --plan --controle\` et \`refus-motif-leer.mjs\` (trouve leurs chemins), à 0 ;
   - wc -l des fichiers à compte fixe, inchangés ;
   - la différence complète du JSON contre ${base} : seul change ce que le générateur relit (lignes, lecteurs, basis, la phrase, la l. 129).`

phase('Correctif')
const fixB = await agent548(`${REGLES}

${CONSTAT}

${EXIGENCES}

TA MISSION : un commit sur B = ${B} (audit/train21 : le train 20 avec la refonte, plus l'inventaire K3), HEAD détachée, dans ton worktree ${S}/tuto-gen/B.
1. Lis inventar.mjs en entier, puis écris le générateur exigé ci-dessus et le banc gardien. Garde le reste du générateur tel quel (chapitres, textes, lecteurs, bancs nommés).
2. Régénère le JSON sur B avec \`node scripts/tutorial/inventar.mjs\`. Dis la phrase obtenue, et pourquoi elle est vraie : où est le bouton (App.jsx:ligne), et quelle règle (fichier:ligne) le place.
3. ${PREUVES(B, 'B')}
4. Commit : message en français (la cause, la preuve, ce qui change, et ce que le générateur ne couvre pas, sans rien promettre de plus que ce qui est vérifié). Protège-le : \`git -C /home/user/josan-app update-ref refs/serene/tuto-gen-B <hash>\`. Écris le patch avec \`git format-patch -1 <hash> -o ${S}/tuto-gen/patch-B/\` et rends son chemin.
5. Si un banc rougit, ou si la chaîne change autre chose que les horodatages et le registre du banc neuf, ne commite rien : rends un hash vide, avec ton diagnostic.
Retire ton worktree à la fin (le ref garde le commit).`, { label: 'tuto-gen:B', phase: 'Correctif', schema: FIX }).catch(() => null)

if (!fixB || !fixB.hash) return { etat: 'sans-correctif-B', fixB }

const fixA = await agent548(`${REGLES}

${CONSTAT}

${EXIGENCES}

TA MISSION : porter sur A = ${A} (ed9777fb2, l'ancien front sans la refonte, plus le correctif du tutoriel 59643206f) le commit ${fixB.hash} (ref refs/serene/tuto-gen-B), fait sur B. HEAD détachée, dans ton worktree ${S}/tuto-gen/A.
Rendu de l'auteur sur B : phrase « ${fixB.phrase} » ; ${fixB.diff_stat} ; preuves : ${fixB.preuves}
1. \`git cherry-pick -n ${fixB.hash}\`. Garde inventar.mjs et le banc tels quels (même blob que sur B). Pour le JSON et pour tout registre de la chaîne, remets d'abord la version de A, puis RÉGÉNÈRE avec les outils du dépôt. Un conflit sur inventar.mjs, qui ne devrait pas arriver (même blob 4c93feb0c), arrête tout : rends un hash vide.
2. Sur A, il n'y a aucune règle d'ordre : la phrase doit sortir « en tête… » PAR PREUVE. Vérifie-le, et dis pourquoi elle est vraie (App.jsx:ligne, et l'absence de règle dans la feuille chargée).
3. ${PREUVES(A, 'A')}
4. Commit : même message, adapté à A. \`git -C /home/user/josan-app update-ref refs/serene/tuto-gen-A <hash>\` ; \`git format-patch -1 <hash> -o ${S}/tuto-gen/patch-A/\`.
5. Mêmes conditions d'arrêt. Retire ton worktree à la fin.`, { label: 'tuto-gen:A', phase: 'Correctif', schema: FIX }).catch(() => null)

if (!fixA || !fixA.hash) return { etat: 'sans-correctif-A', fixB, fixA }

let cB = { hash: fixB.hash, phrase: fixB.phrase, patch: fixB.patch }
let cA = { hash: fixA.hash, phrase: fixA.phrase, patch: fixA.patch }
let rendu = `B : ${fixB.diff_stat} ; preuves : ${fixB.preuves}\nA : ${fixA.diff_stat} ; preuves : ${fixA.preuves}`
const historique = []

const LENTILLES = [
  { key: 'robustesse', texte: `TON ANGLE : la ROBUSTESSE. Le générateur prouve-t-il chaque mot, ou s'arrête-t-il ?
1. Lis le générateur et le banc. Le modèle de sélecteurs et la liste des propriétés relevées sont-ils déclarés, et tenus ?
2. Invente AU MOINS 8 mutants de ton cru, en plus de ceux du constat, posés sur le disque puis annulés, générateur lancé à chaque fois. Couvre aussi bien la CSS que le JSX. Pistes :
   - un order passé par un autre sélecteur (\`.side nav>button:first-child{order:9}\`, \`#side-nav>*\`, \`[data-anker=menue-tutorial]\`) ;
   - !important, @layer, @supports, order:var(--x) ;
   - le bouton dans un fragment <>…</> ;
   - un élément inséré avant lui ;
   - data-anker déplacé sur un autre élément ;
   - className du nav calculé ;
   - un side.js qu'aucun module n'importe.
   Chacun doit donner un arrêt ou une phrase différente et VRAIE. Une phrase fausse écrite sans arrêt est un BLOQUANT.
3. Le banc gardien rougit-il quand ce qui est affirmé change ? Reste-t-il vert sur un simple décalage de lignes (une ligne vide ajoutée en tête d'App.jsx, puis annulée) ?` },
  { key: 'conformite', texte: `TON ANGLE : la CONFORMITÉ.
1. \`git show --stat\` de chaque commit : seulement le générateur, le banc, le JSON et, s'il y en a, des registres de la chaîne ? Le patch-id d'inventar.mjs et celui du banc sont-ils les mêmes dans les deux commits ?
2. Régénère toi-même le JSON sur chaque commit : obtiens-tu le même, octet pour octet, champ erzeugt mis à part ? Chaque phrase est-elle vraie pour l'écran de sa base (rends l'entrée hors réseau si tu veux, avec la vraie feuille) ?
3. Joue les bancs du tutoriel un par un, puis la chaîne LAUF 4 et les deux portes, sur chaque commit. Joue le banc neuf deux fois, avec la charge.
4. Les messages de commit et les commentaires promettent-ils plus que ce qui est vérifié ? Les règles du propriétaire sont-elles tenues (rien sous src/styles/, aucune donnée de paie, aucun identifiant de modèle, comptes fixes, les deux lignes finales exactes) ?` },
]

for (let tour = 1; tour <= MAX_TOURS; tour++) {
  phase('Relecture')
  const prompt = (l) => `${REGLES}

${CONSTAT}

${EXIGENCES}

TA MISSION : relecture ADVERSE de deux commits du même correctif. Dans le doute, conclus « rejete », avec la preuve.
- sur B (${B}) : ${cB.hash} (refs/serene/tuto-gen-B), phrase « ${cB.phrase} » ;
- sur A (${A}) : ${cA.hash} (refs/serene/tuto-gen-A), phrase « ${cA.phrase} ».
Rendu des auteurs : ${rendu}
Travaille dans ton propre worktree, sous ${S}/tuto-gen/relecture-${l.key}/ (mêmes règles, un seul à la fois : B, puis A).
${l.texte}
Rends ton verdict avec les preuves. Retire ton worktree à la fin.`
  const vs = await parallel(LENTILLES.map((l) => () => agent548(prompt(l), { label: `relecture:${l.key}#${tour}`, phase: 'Relecture', schema: VERDICT })
    .catch(() => null)
    .then((v) => v || agent548(prompt(l), { label: `relecture:${l.key}#${tour}-relance`, phase: 'Relecture', schema: VERDICT }).catch(() => null))
    .then((v) => (v ? { ...v, lentille: l.key } : null))))
  const absents = LENTILLES.filter((l, i) => !vs[i]).map((l) => l.key)
  const presents = vs.filter(Boolean)
  const bloquants = presents.flatMap((v) => v.problemes.filter((p) => p.gravite === 'bloquant').map((p) => ({ ...p, lentille: v.lentille })))
  const mineurs = presents.flatMap((v) => v.problemes.filter((p) => p.gravite === 'mineur').map((p) => ({ ...p, lentille: v.lentille })))
  historique.push({ tour, verdicts: presents.map((v) => ({ lentille: v.lentille, verdict: v.verdict, resume: v.resume })), bloquants, mineurs, absents })
  log(`tour ${tour} : ${bloquants.length} bloquant(s), ${mineurs.length} mineur(s)${absents.length ? ', absents : ' + absents.join(', ') : ''}`)
  if (!bloquants.length && absents.length) return { etat: 'verification-incomplete', absents, cB, cA, historique }
  if (!bloquants.length) return { etat: 'accepte', cB, cA, historique }
  if (tour === MAX_TOURS) return { etat: 'bloquants-restants', cB, cA, bloquants, mineurs, historique }
  phase('Correctif')
  const neu = await agent548(`${REGLES}

${CONSTAT}

${EXIGENCES}

TA MISSION : reprendre le correctif après relecture.
- Commits actuels : sur B (${B}), ${cB.hash} (refs/serene/tuto-gen-B) ; sur A (${A}), ${cA.hash} (refs/serene/tuto-gen-A).
- Rendu précédent : ${rendu}
- Les relecteurs ont trouvé ces BLOQUANTS, à corriger tous :
${bloquants.map((p, i) => `${i + 1}. [${p.lentille}] ${p.description}\n   PREUVE : ${p.preuve}`).join('\n')}
- Et ces mineurs, à corriger s'ils sont sûrs, sinon à déclarer dans le message :
${mineurs.map((p, i) => `${i + 1}. [${p.lentille}] ${p.description}`).join('\n')}
Refais le commit sur B (worktree ${S}/tuto-gen/B, depuis ${B} : \`git cherry-pick -n ${cB.hash}\`, puis tes corrections), avec toutes les preuves. Puis porte-le sur A comme avant (worktree ${S}/tuto-gen/A, depuis ${A} ; JSON et registres régénérés, jamais recopiés). Un seul worktree à la fois.
${PREUVES('chaque base', 'chaque commit')}
Mets à jour les refs refs/serene/tuto-gen-B et refs/serene/tuto-gen-A sur les NOUVEAUX commits ; patchs dans ${S}/tuto-gen/patch-B2/ et ${S}/tuto-gen/patch-A2/. Si un bloquant ne peut pas être corrigé sans sortir des règles, ne force rien : dis-le, avec la preuve, et rends les hash vides.`, { label: `tuto-gen:reprise#${tour}`, phase: 'Correctif', schema: FIX2 }).catch(() => null)
  if (!neu || !neu.hash_b || !neu.hash_a) return { etat: 'echec-reprise', cB, cA, neu, bloquants, historique }
  cB = { hash: neu.hash_b, phrase: neu.phrase_b, patch: neu.patch_b }
  cA = { hash: neu.hash_a, phrase: neu.phrase_a, patch: neu.patch_a }
  rendu = `${neu.diff_stat} ; preuves : ${neu.preuves}`
}
return { etat: 'fin', cB, cA, historique }
