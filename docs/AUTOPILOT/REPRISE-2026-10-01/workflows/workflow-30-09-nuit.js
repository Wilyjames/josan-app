export const meta = {
  name: 'josan-30-09-nuit-w5-m1-puis-i1-i2',
  description: 'Après la livraison de L2 : W5 (reprise 4, planification) et M1 (la Sakra signe depuis sa Mappe, avec la porte de retour de L2) ; puis I1 (Lohn E2/E4) et I2 (LN/Material/Verwaltung E3/F1/W7). Opus 5, arbres séparés, deux à la fois (RAM), jamais de push.',
  phases: [
    { title: 'Vague A', detail: 'W5 reprise 4 + M1 Sakra-Mappe signe' },
    { title: 'Vague B', detail: 'I1 Lohn E2/E4 + I2 LN/Material/Verwaltung' },
  ],
}

const S = 'C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/33aff0b5-b813-476f-ac3e-8f088232a30f/scratchpad/'
const SCHEMA = {
  type: 'object',
  properties: {
    branche: { type: 'string', description: 'la branche git de ton arbre (git branch --show-current)' },
    sha: { type: 'string', description: 'le sha complet de ton dernier commit' },
    fichiers: { type: 'array', items: { type: 'string' }, description: 'chemins relatifs des fichiers créés ou modifiés' },
    bancs: { type: 'string', description: 'les bancs joués, leurs comptes, ce qu ils prouvent, ce qu ils ne prouvent pas (un banc n est pas un navigateur)' },
    api: { type: 'string', description: 'chaque porte, composant et props ; chaque ligne d App.jsx changée ou à changer, numérotée, avant/après' },
    offen: { type: 'string', description: 'ce qui n est pas fait et pourquoi ; les décisions pour Wilfrid' },
    resume: { type: 'string', description: 'le résumé pour l intégrateur, en français, sans simplifier le Wortlaut' },
  },
  required: ['branche', 'sha', 'fichiers', 'bancs', 'api', 'offen', 'resume'],
}
const REGLES = `\n\nRÈGLES COMMUNES (elles priment) : tu travailles dans TON arbre git séparé et sur ta branche ; jamais \`git push\` ; commits fréquents avec des messages en français qui disent ce qui a changé et pourquoi, et si tu approches d'une limite (plafond, contexte, réseau), un commit « WIP <mission> — à reprendre, pas à refaire » ; aucune donnée personnelle réelle dans le code ni les bancs (noms inventés « … Muster », « … Beispiel ») ; les gardes existants ne s'affaiblissent jamais, ils s'étendent ; \`x || {}\` interdit, \`null ≠ []\` (un inconnu se dit « nicht gemessen », il ne se montre pas comme un fait) ; chaque mot neuf d'interface en cinq langues (src/i18n.auto.js) ; un bouton grisé porte son motif (S38) ; cite le numéro de Wortlaut dans tes bancs ; la RAM de la machine est courte : joue tes bancs CIBLÉS (dossiers concernés + gardes nommés), jamais la suite complète ; rends ton rapport dans la structure demandée, en français, sans simplifier le Wortlaut de Wilfrid.`
const lance = (label, phase, datei, appJsx) => agent(
  `Lis et exécute intégralement la mission écrite dans le fichier ${S}${datei} (lis-le en premier, en entier, puis chaque document qu'il nomme). ${appJsx ? 'Tu es INTÉGRATEUR : src/legacy/App.jsx est à toi dans les régions que la mission nomme.' : 'Tu ne touches PAS à src/legacy/App.jsx : tu nommes dans ton rapport les lignes à y poser.'}${REGLES}`,
  { label, phase, schema: SCHEMA, model: 'claude-opus-5', isolation: 'worktree' },
)

log('Vague A : W5 (reprise 4) et M1 (la Sakra signe depuis sa Mappe, porte de retour de L2 disponible).')
phase('Vague A')
const A = await parallel([
  () => lance('W5 reprise planification (241–262) — reprise 4', 'Vague A', 'mission-w5-reprise-3.md', true),
  () => lance('M1 Sakra-Mappe signe (260/263)', 'Vague A', 'mission-m1-sakra-mappe-unterschrift.md', false),
])
log('Vague B : I1 (intégrateur Lohn E2/E4) et I2 (intégrateur LN/Material/Verwaltung E3/F1/W7).')
phase('Vague B')
const B = await parallel([
  () => lance('I1 intégrateur Lohn E2/E4', 'Vague B', 'mission-i1-lohn-e2-e4.md', true),
  () => lance('I2 intégrateur LN/Material/Verwaltung E3/F1/W7', 'Vague B', 'mission-i2-ln-material-verwaltung-e3-f1-w7.md', true),
])
return { w5: A[0], m1: A[1], i1: B[0], i2: B[1] }
