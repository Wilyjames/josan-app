export const meta = {
  name: 'josan-l4-ln-vertrauensdossier',
  description: 'Concept LN digital, palier 2 : libération explicite, version distribuée conservée, contrat de complétude par modèle, preuves serveur et idempotence, demandes de correction, responsable de collecte, événements de circulation, dimensions. Un agent Opus 5, arbre séparé, jamais de push.',
  phases: [{ title: 'L4', detail: 'Le dossier de confiance du LN (portes et Dispo)' }],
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
phase('L4')
const l4 = await agent(
  `Lis et exécute intégralement la mission écrite dans le fichier ${S}mission-l4-ln-vertrauensdossier.md (lis-le en premier, en entier, puis chaque document qu'il nomme, à commencer par docs/KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md). Tu ne touches PAS à src/legacy/App.jsx. Règles communes : arbre séparé, jamais git push, commits fréquents en français, WIP nommé si une limite approche, aucune donnée personnelle, gardes jamais affaiblis, x || {} interdit, null ≠ [], six langues, S38, cite « Wortlaut 263 » et « Wortlaut 260 », bancs ciblés seulement (RAM courte), rapport structuré en français sans simplifier le Wortlaut.`,
  { label: 'L4 dossier de confiance du LN (263, palier 2)', phase: 'L4', schema: SCHEMA, model: 'claude-opus-5', isolation: 'worktree' },
)
return { l4 }
