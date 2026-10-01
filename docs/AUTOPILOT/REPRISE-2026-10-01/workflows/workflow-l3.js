export const meta = {
  name: 'josan-l3-leistungsnachweis-postfach',
  description: 'Wortlaut 266 : le Leistungsnachweis-Postfach, paliers 1 et 2 du concept (source commune, quatre tris, Zuordnung unique, contrôle du manager, file d action). Un agent Opus 5, arbre séparé, jamais de push.',
  phases: [{ title: 'L3', detail: 'Leistungsnachweis-Postfach, paliers 1 et 2' }],
}
const S = 'C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/33aff0b5-b813-476f-ac3e-8f088232a30f/scratchpad/'
const SCHEMA = {
  type: 'object',
  properties: {
    branche: { type: 'string' }, sha: { type: 'string' },
    fichiers: { type: 'array', items: { type: 'string' } },
    bancs: { type: 'string' }, api: { type: 'string' }, offen: { type: 'string' }, resume: { type: 'string' },
  },
  required: ['branche', 'sha', 'fichiers', 'bancs', 'api', 'offen', 'resume'],
}
phase('L3')
const l3 = await agent(
  `Lis et exécute intégralement la mission écrite dans le fichier ${S}mission-l3-ln-postfach.md (lis-le en premier, en entier, puis chaque document qu'il nomme, à commencer par docs/KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md). Tu ne touches PAS à src/legacy/App.jsx. Règles communes : arbre séparé, jamais git push, commits fréquents en français, WIP nommé si une limite approche, aucune donnée personnelle, gardes jamais affaiblis, x || {} interdit, null ≠ [], cinq langues, S38, cite « Wortlaut 266 », bancs ciblés seulement (RAM courte), rapport structuré en français sans simplifier le Wortlaut.`,
  { label: 'L3 Leistungsnachweis-Postfach (266)', phase: 'L3', schema: SCHEMA, model: 'claude-opus-5', isolation: 'worktree' },
)
return { l3 }
