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
    { title: 'Vague G', detail: 'L5 (mode client) + L3b (paliers suivants du Postfach)' },
    { title: 'Vague H', detail: 'K1 (Datencenter propriétaire) + G1 (déclaration DB du 13.10, phase G)' },
    { title: 'Vague I', detail: 'L6 (LN hors ligne) + S9 (temps réel, résilience)' },
    { title: 'Vague J', detail: 'S10 (savoir, langues, soin) + S11 (clients, argent)' },
    { title: 'Vague K', detail: 'S12 (hygiène, connexions, durabilité) — seule' },
  ],
}
// Wortlaut 276 (01.10) : TOUS les concepts donnés le 30.09 s'exécutent ; les vagues G à K
// couvrent le reste des concepts LN digital (L5, L6), Postfach (L3b), Datencenter (K1),
// DB (G1) et les dimensions 8 à 17 du concept smart (S9 à S12).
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

phase('Vague G')
const [l5, l3b] = await deux(
  () => lance('mission-l5-kundenmodus.md', 'L5 mode client (LN digital §3.5)', 'Vague G'),
  () => lance('mission-l3b-postfach-folgepaliers.md', 'L3b Postfach, paliers §7 à §13', 'Vague G'),
)
log(`Vague G : L5 ${l5.sha || '—'} · L3b ${l3b.sha || '—'}`)

phase('Vague H')
const [k1, g1] = await deux(
  () => lance('mission-k1-datencenter.md', 'K1 Datencenter propriétaire (267, v3)', 'Vague H'),
  () => lance('mission-g1-db-erklaerung.md', 'G1 déclaration DB du 13.10 (phase G)', 'Vague H'),
)
log(`Vague H : K1 ${k1.sha || '—'} · G1 ${g1.sha || '—'}`)

phase('Vague I')
const [l6, s9] = await deux(
  () => lance('mission-l6-offline-ln.md', 'L6 LN hors ligne (palier 4)', 'Vague I'),
  () => lance('mission-s9-echtzeit-resilienz.md', 'S9 temps réel et résilience (dim. 8, 14)', 'Vague I'),
)
log(`Vague I : L6 ${l6.sha || '—'} · S9 ${s9.sha || '—'}`)

phase('Vague J')
const [s10, s11] = await deux(
  () => lance('mission-s10-wissen-sprache-fuersorge.md', 'S10 savoir, langues, soin (dim. 9, 10, 12)', 'Vague J'),
  () => lance('mission-s11-kunden-finanz.md', 'S11 clients et argent (dim. 11, 13)', 'Vague J'),
)
log(`Vague J : S10 ${s10.sha || '—'} · S11 ${s11.sha || '—'}`)

phase('Vague K')
const s12 = (await lance('mission-s12-hygiene-vernetzung-nachhaltigkeit.md', 'S12 hygiène, connexions, durabilité (dim. 15 à 17)', 'Vague K')) || { resume: 'TOMBÉ' }
log(`Vague K : S12 ${s12.sha || '—'}`)

return { l3, l4, i1, i2, s1, s2, s3, s4, s5, s6, s7, s8, l5, l3b, k1, g1, l6, s9, s10, s11, s12 }
