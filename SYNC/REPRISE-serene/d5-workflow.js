export const meta = {
  name: 'd5-garde-tour2-a1af85c58',
  description: "Garde d5, 2e tour, sur a1af85c58 (option B) : fermer les 15 évasions de la contre-vérification (corps de menueSetzen, useState de React, identité de la coque, liaisons de ④) ou prouver l'appel à l'exécution ; faux rouges corrigés ; puis relecture adverse ; aussi sur ed9777fb2 si c'est sûr",
  phases: [
    { title: 'Garde', detail: 'un commit de banc sur a1af85c58 (et ed9777fb2 si sûr)' },
    { title: 'Relecture', detail: 'relecture adverse, rejeu de toutes les variantes' },
    { title: 'Déclaration', detail: 'au besoin : limites restantes déclarées exactement' },
  ],
}

// BASCULE 548 (décision 9 de serene, 06.11) : les agents finis restent tels quels (cache) ;
// chaque autre agent tourne en claude-opus-5, avec la trace vraie dans ses commits.
const FAITS_548 = new Set(["garde:d5#1"])
const NOTE_548 = "\n\nMODÈLE (clause 548 de Wilfrid : « Sonnet 5 et Opus 5, jamais 5.5 ») : tu tournes en Opus 5 (claude-opus-5). Tes commits finissent donc par ces deux lignes exactes, À LA PLACE de celles écrites plus haut :\nCo-Authored-By: Claude Opus 5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg\nSi ton worktree existe déjà, c'est celui d'un agent arrêté à l'instant pour cette bascule, sans faute de sa part : vérifie qu'il n'a rien de commité à garder (git status, git log), retire-le, puis recrée le tien."
const agent548 = (p, o = {}) => (FAITS_548.has(o.label) ? agent(p, o) : agent(p + NOTE_548, { ...o, model: 'claude-opus-5' }))

const S = args.scratch
const BASE = args.base
const RETOUR = args.retour

const REGLES = `Dépôt git /home/user/josan-app (app React/Vite ; textes de l'app en allemand ; commentaires, bancs et commits en français).
Ne touche JAMAIS au worktree principal /home/user/josan-app : un autre agent y travaille. Tu n'y lances que des commandes git en lecture, plus \`git worktree add/remove\`, \`git sparse-checkout\` et \`git update-ref refs/serene/...\`.
Worktree clairsemé et PETIT, sous ${S}/d5t2/<ton dossier>/W : \`git -C /home/user/josan-app worktree add --no-checkout --detach <dossier> <rev>\`, puis \`git -C <dossier> sparse-checkout set --cone src scripts public\`, puis \`git -C <dossier> checkout --detach <rev>\`, puis un lien symbolique node_modules vers /home/user/josan-app/node_modules. À la fin : retire le lien, puis \`git worktree remove --force\`.
Ne pousse rien ; pas de branche, de PR, de stash ni de deploy. Aucun réseau vers le staging ni la prod : vitest seulement (le staging est GELÉ). Aucune donnée de paie, aucun fichier serveur, aucune migration, aucun droit, pas d'aspect. Tu ne changes QUE src/__tests__/d5-menue-kette.test.js (et, au besoin, un fichier d'aide de banc neuf sous src/__tests__/). App.jsx garde 22520 lignes : tu n'y touches pas, sauf pour poser une variante d'épreuve, remise ensuite (empreinte vérifiée à la fin).
Tests : un fichier à la fois, \`TZ=Europe/Berlin npx vitest run <fichier> --maxWorkers=1\` ; un dépassement de délai se rejoue avant d'être compté ; donne la charge (uptime) avec chaque mesure de temps.
Jamais d'identifiant de modèle dans un commit ou un fichier.`

const CONTEXTE = `CONTEXTE. Le coordinateur veut que la garde complète de serene remplace, sur ${BASE} (base de l'option B), la garde d5 de K3 (a1af85c58 : l'esquisse de serene, avec la limite déclarée « appel rendu mort par position »).
La garde complète (tour 1) : ${S}/garde-d5/d5-menue-kette.test.js (le test « elle importe la logique du menu, la file et le journal », l.173-308), éprouvée sous ${S}/garde-d5/ (tableau.txt, outils/, ev-1b34/, mut-1b34/, leg/, ev2/).
Sa contre-vérification adverse l'a REJETÉE : verdict COMPLET dans ${S}/d5-contre-verdict.json (problemes, evasions_neuves N01-N16b, faux_rouges FR01-FR07, et sa proposition en 4 points). Ses outils et variantes : ${S}/contre-d5/ (fabrique.mjs, lancer.sh, ev3/, fr/, trans/, res-*.tsv, et le banc à doublures execution.mjs / execution.txt, qui exécute la coque avec des doublures et dit qui lit et qui écrit).
Les trois bloquants : ③ exige la FORME d'un appel à la place, pas l'appel effectif (useState non vérifié comme celui de React, peutSortir ignore await et les exceptions, rien après l'écriture) ; ④ ne lit que des citations (du code mort suffit, une mutation en place passe) ; la coque n'est reconnue que par son nom (leurre, réaffectation, place jamais atteinte). Les faux rouges inacceptables : FR02 (React.useState qualifié), FR03 (try/catch défensif autour de l'écriture), FR05 (porte stable comme menueGoStabil) — leur message accuse la mauvaise cause.
La proposition du contre-vérificateur : 1. épingler exactement le corps de menueSetzen ; 2. useState déstructuré de l'import par défaut de "react", et aucune écriture sur React.* dans le fichier ; 3. Dispo : aucune réaffectation, le montage <Dispo renvoie à cette liaison, aucune sortie avant la place ; 4. ④ par les liaisons et non par le texte, menueGeraet ni réaffecté ni muté. « Au-delà, une garde statique ne prouve pas l'exécution, et il faut l'écrire. »`

const FIX = {
  type: 'object',
  properties: {
    hash: { type: 'string', description: 'commit complet sur ' + BASE + ', ou vide' },
    tree: { type: 'string' },
    patch: { type: 'string' },
    hash_retour: { type: 'string', description: 'commit sur ' + RETOUR + ' si sûr, sinon vide' },
    retour: { type: 'string', description: "sur ed9777fb2 : pourquoi d5 y est rouge, et ce que la garde y fait" },
    methode: { type: 'string', description: 'statique fermée, exécution à doublures, ou les deux ; pourquoi' },
    tableau: { type: 'string', description: 'chemin du tableau : variante, attendu, K3 a1af85c58, garde tour 2' },
    non_prouve: { type: 'string', description: "le bloc « CE QU'ELLE NE PROUVE PAS », recopié exactement" },
    preuves: { type: 'string' },
    resume: { type: 'string' },
  },
  required: ['hash', 'tree', 'patch', 'hash_retour', 'retour', 'methode', 'tableau', 'non_prouve', 'preuves', 'resume'],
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

TA MISSION (tour ${t}) : la garde d5, en UN commit sur ${BASE}, dans ton worktree ${S}/d5t2/garde-t${t}/W.${precedent ? `
REPRISE : ton commit précédent ${precedent} a été REJETÉ par la relecture adverse. Pars de lui, corrige chacun de ces problèmes ou réfute-le par une preuve exécutée, et refais UN commit sur ${BASE} :
${rejet}

TRACE (décision de serene, 06:25 Berlin, dans la ligne de celle du coordinateur pour le hotfix, 06:11) : si un bloquant ci-dessus reproche au commit précédent sa ligne « Co-Authored-By: Claude Opus 5.5 », ce n'en est pas un. Le tour 1 a tourné en Opus 5.5, avant la bascule 548 : sa ligne était la trace vraie. La clause 548 interdit de FAIRE TOURNER un modèle 5.5, pas d'écrire qu'il a tourné. Ton commit refait porte du code des deux : il garde « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> » juste AVANT les deux lignes finales que fixe la note sur le modèle, plus bas. Même chose pour le commit sur ${RETOUR}.` : ''}
1. Pars du fichier de ${BASE}. Remplace le SEUL test « elle importe la logique du menu, la file et le journal » ; le reste du fichier ne change pas.
2. Ferme les trois bloquants. Choisis la méthode, et dis pourquoi :
   (A) les 4 fermetures statiques proposées, exactes ; ou
   (B) l'APPEL prouvé à l'EXÉCUTION : la coque rendue avec des doublures de lokalesMenue et lokalesMenueSchreiben (vi.mock de ../lib/ui-schrift.js, ou le banc à doublures de ${S}/contre-d5/execution.mjs). La vraie lecture est appelée au montage et sa valeur est montrée ; un changement du menu par l'interface appelle la vraie écriture avec la valeur montrée ; aucune copie ne lit ni n'écrit à la place. Garde ① et ② statiques.
   (B) est préférable s'il tient sous 20 s par test et ne dépend pas du réseau. Sinon (A).
3. Faux rouges : FR02, FR03 et FR05 ne doivent plus accuser la mauvaise cause. Ils deviennent verts, ou leur message dit la vraie cause. Les faux rouges restants sont annoncés dans le commentaire.
4. Le bloc « CE QU'ELLE NE PROUVE PAS » dit exactement ce que la garde ne vérifie pas, ni plus ni moins. La phrase fausse sur peutSortir disparaît.
5. PREUVES sur ${BASE}, avec un tableau dans ${S}/d5t2/tableau-t${t}.txt (variante, attendu, K3 a1af85c58, ta garde) :
   - le fichier entier vert (30/30 attendu), deux mesures ;
   - TOUTES les variantes rejouées : la campagne de ${S}/garde-d5/, et les ev3/, fr/ et trans/ de ${S}/contre-d5/. Rebâtis-les sur l'App.jsx de ${BASE} si fabrique.mjs ou les outils le permettent ; sinon joue-les telles quelles et dis-le.
   - Attendus : chaque R ROUGIT ; chaque T et chaque V reste VERT, ou est annoncé comme faux rouge acceptable avec un message exact ;
   - les voisins d5 (voisin-d5-*.log de ${S}/garde-d5/), un par un.
6. Sur ${RETOUR} (l'option A, l'ancien front), d5-menue-kette est rouge et l'était déjà. Dis pourquoi (assertion, fichier:ligne). Si ta garde, en remplaçant le même seul test, le rend vert sans rien changer d'autre et sans faux vert (rejoue au moins 20 variantes R dessus), fais AUSSI un commit sur ${RETOUR} (ref refs/serene/d5-garde-ed97), sinon explique pourquoi.
7. Commit, message en français : la cause (garde de K3 et limites du tour 1), la preuve (le tableau), ce qui change, et le bloc « ne prouve pas » exact. Il finit par ces deux lignes exactes :
   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg
   Ref : \`git -C /home/user/josan-app update-ref refs/serene/d5-garde-a1af <hash>\`. Patch : \`git format-patch -1 <hash> -o ${S}/d5t2/\`. Vérifie qu'un git am du patch sur ${BASE} redonne le même arbre ; rends le hash, l'arbre et le patch.
8. Si une R reste verte hors de ce que tu déclares, ou si une V rougit sans annonce, ne commite rien : hash vide, avec ton diagnostic.
Retire tes worktrees à la fin (les refs gardent les commits).`

const relecture = (g, t) => agent548(`${REGLES}

${CONTEXTE}

TA MISSION : relecture ADVERSE de la garde d5, tour ${t}. Commit ${g.hash} (parent ${BASE}, ref refs/serene/d5-garde-a1af ; arbre ${g.tree}) ; méthode : ${g.methode} ; tableau de l'auteur : ${g.tableau}. Dans le doute, conclus « rejete », avec la preuve.${t > 1 ? `
TRACE : le tour 1 a tourné en Opus 5.5, avant la bascule 548. À partir du tour 2, le commit porte « Co-Authored-By: Claude Opus 5.5 », puis « Co-Authored-By: Claude Opus 5 », puis Claude-Session. C'est la trace vraie et attendue, pas un défaut : la clause 548 interdit de faire tourner un modèle 5.5, pas d'écrire qu'il a tourné. Les deux lignes FINALES doivent être exactement celles de la note sur le modèle (Opus 5, puis Claude-Session).` : ''}
Le bloc « ne prouve pas » annoncé : ${g.non_prouve}
Travaille dans ton worktree ${S}/d5t2/relecture-t${t}/W.
1. \`git show ${g.hash}\` : seul le test gardé change-t-il ?
2. Rejoue toi-même, sous ${g.hash} : toutes les évasions de ${S}/contre-d5/ev3/ (N01-N16b), les faux rouges fr/ (FR01-FR07), 20 variantes de ${S}/garde-d5/, et au moins 10 ÉVASIONS NEUVES de ton cru, hors des limites annoncées. La lecture ou l'écriture vraie ne doit plus être appelée, ou une copie doit lire ou écrire à la place, et le test doit rester vert. Cherche aussi 4 refactors légitimes neufs (faux rouges).
3. Le bloc « ne prouve pas » est-il exact ? Les messages accusent-ils la bonne cause ?
4. Le fichier entier vert, sous le délai (donne la charge) ; les voisins verts ; les deux lignes finales exactes ; git am du patch sur ${BASE} donne le même arbre.
${g.hash_retour ? `5. Le commit ${g.hash_retour} sur ${RETOUR} : même test ; vert ; 10 variantes R rejouées dessus, toutes rouges ?` : ''}
Rends ton verdict avec les preuves. Retire ton worktree à la fin.`, { label: `relecture:d5#${t}`, phase: 'Relecture', schema: VERDICT }).catch(() => null)

phase('Garde')
let g = null, v = null, t = 1, rejet = ''
for (; t <= 2; t++) {
  g = await agent548(consigne(t, g && g.hash, rejet), { label: `garde:d5#${t}`, phase: 'Garde', schema: FIX }).catch(() => null)
  if (!g || !g.hash) return { etat: 'sans-commit', tour: t, garde: g, verdict: v }
  v = await relecture(g, t)
  const bl = v ? (v.problemes || []).filter((p) => p.gravite === 'bloquant') : [{ description: 'relecture absente', preuve: '-' }]
  if (v && v.verdict === 'accepte' && !bl.length) return { etat: 'accepte', tour: t, garde: g, verdict: v }
  rejet = bl.map((p, i) => `${i + 1}. ${p.description}\n   preuve : ${p.preuve}`).join('\n')
}

phase('Déclaration')
const decl = await agent548(`${consigne(3, g.hash, rejet)}

DERNIER TOUR, DÉCLARATION : ferme ce qui est sûr. Ce qui reste, DÉCLARE-le exactement, cas par cas, dans le bloc « CE QU'ELLE NE PROUVE PAS » et dans le message de commit. Si le reste est grand, un it.skip(« connu-limité : … ») nommé, avec sa raison. Rien ne doit promettre plus que ce qui est vérifié.`, { label: 'garde:d5#declaration', phase: 'Déclaration', schema: FIX }).catch(() => null)
const conf = decl && decl.hash ? await relecture(decl, 3) : null
return { etat: conf && conf.verdict === 'accepte' ? 'declare-accepte' : 'declare-a-revoir', garde: decl, verdict: conf, precedent: { garde: g, verdict: v } }