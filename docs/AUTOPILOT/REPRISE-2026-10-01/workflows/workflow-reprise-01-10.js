export const meta = {
  name: 'josan-reprise-01-10',
  description: 'Reprise du 01.10.2026 depuis l autre compte : réveil de L3, I1, I2 ; puis L4 ; puis S1 à S8 (exécution des concepts version 1). Opus 5, arbres séparés, DEUX agents à la fois (RAM 7,2 Go), jamais de push.',
  phases: [
    { title: 'Vague A', detail: 'L3 (Postfach, reprise) + L4 (dossier de confiance du LN)' },
    { title: 'Vague B', detail: 'I1 (Lohn, reprise) + I2 (LN/Material/Verwaltung, reprise) — les deux dans App.jsx, régions disjointes' },
    { title: 'Vague C', detail: 'S1 (obligations et couverture) + S2 (Vorschau)' },
    { title: 'Vague D', detail: 'S3 (chaîne absence) + S4 (Kompass, Nicht erhalten)' },
    { title: 'Vague E', detail: 'S5 (Audit-Probe, Nachweis-Paket) + S6 (leçons)' },
    { title: 'Vague F', detail: 'S7 (Machbarkeit prüfen) + S8 (Faktenraum)' },
  ],
}
// Les missions vivent dans le dépôt : adapter S si le dépôt n est pas à cet endroit.
const S = 'C:/Users/wilfr/josan-app/docs/AUTOPILOT/REPRISE-2026-10-01/missions/'
const SCHEMA = {
  type: 'object',
  properties: {
    branche: { type: 'string' }, sha: { type: 'string' },
    fichiers: { type: 'array', items: { type: 'string' } },
    bancs: { type: 'string' }, api: { type: 'string' }, offen: { type: 'string' }, resume: { type: 'string' },
  },
  required: ['branche', 'sha', 'fichiers', 'bancs', 'api', 'offen', 'resume'],
}
const REGLES = `Règles communes : arbre séparé, jamais git push, commits fréquents en français, WIP nommé si une limite approche, aucune donnée personnelle (noms inventés « … Muster », « … Beispiel », chantier « Musterstadt »), gardes jamais affaiblies, x || {} interdit, null ≠ [], six langues, S38, bancs ciblés seulement (RAM courte), rapport structuré en français sans simplifier le Wortlaut. Tu ne touches PAS src/legacy/App.jsx sauf si ta mission dit que tu es intégrateur.`
const lance = (fichier, label, phase, aussi = '') => agent(
  `Lis et exécute intégralement la mission écrite dans le fichier ${S}${fichier} (lis-le en premier, en entier, puis chaque document qu'il nomme). ${aussi} ${REGLES}`,
  { label, phase, schema: SCHEMA, model: 'claude-opus-5', isolation: 'worktree' },
)
// Un agent qui tombe (plafond, réseau) rend null : on le note et on continue.
const deux = (a, b) => parallel([a, b]).then((r) => r.map((x) => x || { resume: 'TOMBÉ : relancer depuis sa branche (WIP commité ?)' }))

phase('Vague A')
const [l3, l4] = await deux(
  () => lance('mission-l3-reprise.md', 'L3 Postfach (266) — reprise', 'Vague A'),
  () => lance('mission-l4-ln-vertrauensdossier.md', 'L4 dossier de confiance du LN (263, palier 2)', 'Vague A',
    'Commence par docs/KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md (version 1, Wortlaut 274) puis fusionne origin/v2-socle dans ton arbre avant d écrire.'),
)
log(`Vague A : L3 ${l3.sha || '—'} · L4 ${l4.sha || '—'}`)

phase('Vague B')
const [i1, i2] = await deux(
  () => lance('mission-i1-reprise.md', 'I1 intégrateur Lohn E2/E4 — reprise', 'Vague B', 'Tu es intégrateur : App.jsx, région Lohn / Zeiterfassung seulement.'),
  () => lance('mission-i2-reprise.md', 'I2 intégrateur LN/Material/Verwaltung — reprise', 'Vague B', 'Tu es intégrateur : App.jsx, régions LN, Material, Verwaltung seulement.'),
)
log(`Vague B : I1 ${i1.sha || '—'} · I2 ${i2.sha || '—'}`)

phase('Vague C')
const [s1, s2] = await deux(
  () => lance('mission-s1-pflichten-und-deckung.md', 'S1 obligations et couverture (v1 §4 §5)', 'Vague C'),
  () => lance('mission-s2-vorschau-ablauf.md', 'S2 Vorschau pièce à échéance (v1 §2)', 'Vague C'),
)
log(`Vague C : S1 ${s1.sha || '—'} · S2 ${s2.sha || '—'}`)

phase('Vague D')
const [s3, s4] = await deux(
  () => lance('mission-s3-kette-abwesenheit.md', 'S3 Handlungskette absence (v1 §6)', 'Vague D'),
  () => lance('mission-s4-kompass-nicht-erhalten.md', 'S4 Kompass, Nicht erhalten (v1 §5)', 'Vague D'),
)
log(`Vague D : S3 ${s3.sha || '—'} · S4 ${s4.sha || '—'}`)

phase('Vague E')
const [s5, s6] = await deux(
  () => lance('mission-s5-audit-probe-nachweis-paket.md', 'S5 Audit-Probe et Nachweis-Paket (v1 §7, DB R13 R16)', 'Vague E'),
  () => lance('mission-s6-erfahrungsgedaechtnis.md', 'S6 Erfahrungsgedächtnis (v1 §4)', 'Vague E'),
)
log(`Vague E : S5 ${s5.sha || '—'} · S6 ${s6.sha || '—'}`)

phase('Vague F')
const [s7, s8] = await deux(
  () => lance('mission-s7-machbarkeit-pruefen.md', 'S7 Machbarkeit prüfen (v1 §1)', 'Vague F'),
  () => lance('mission-s8-faktenraum-assistent.md', 'S8 Faktenraum de l assistant (v1 §3)', 'Vague F'),
)
log(`Vague F : S7 ${s7.sha || '—'} · S8 ${s8.sha || '—'}`)

return { l3, l4, i1, i2, s1, s2, s3, s4, s5, s6, s7, s8 }
