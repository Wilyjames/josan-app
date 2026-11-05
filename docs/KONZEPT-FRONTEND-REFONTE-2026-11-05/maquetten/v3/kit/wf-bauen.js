export const meta = {
  name: 'v3-ganze-app-bauen',
  description: 'Toute l\'application en maquette v3 : un bâtisseur par fichier (≤ 7 cadres, un Ressort ou un groupe de modules), puis UN validateur (œil du propriétaire + mesure) et une correction ; chaque fichier libéré est montré à Wilfrid',
  phases: [{ title: 'Bauen', detail: 'un fichier par bâtisseur, rendu et mesuré' }, { title: 'Validieren', detail: 'un validateur par fichier (œil + mesure)' }, { title: 'Beheben', detail: 'correction des refus, re-validation' }],
}
const V3 = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/v3'
const K = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05'
const LOT = { type: 'object', properties: { musterFrame: { type: 'string' }, gruppen: { type: 'array', items: { type: 'object', properties: { datei: { type: 'string' }, frames: { type: 'array', items: { type: 'string' } }, ref: { type: 'string' }, auftrag: { type: 'string' } }, required: ['datei', 'frames', 'ref', 'auftrag'] } } }, required: ['gruppen'] }
const lot = args.lotPath ? await agent(`Lis le fichier JSON ${args.lotPath} (un lot de la campagne de maquette) et rends son contenu EXACT, sans rien changer ni résumer, comme objet structuré : musterFrame (chaîne) et gruppen (tableau d'objets datei, frames, ref, auftrag — chaque texte recopié mot pour mot).`, { label: 'lot:laden', phase: 'Bauen', schema: LOT, effort: 'low' }) : args
if (lot && lot.musterFrame) args.musterFrame = lot.musterFrame
const GRUPPEN = lot.gruppen
const BAU = { type: 'object', properties: { datei: { type: 'string' }, frames: { type: 'array', items: { type: 'string' } }, bancPropre: { type: 'boolean' }, notizen: { type: 'string' }, offen: { type: 'string' } }, required: ['datei', 'frames', 'bancPropre', 'notizen'] }
const URTEIL = { type: 'object', properties: { datei: { type: 'string' }, freigegeben: { type: 'boolean' }, bancPropre: { type: 'boolean' }, gesamt: { type: 'integer', minimum: 1, maximum: 10 }, wilfridWuerdeSagen: { type: 'string' }, maengel: { type: 'array', items: { type: 'object', properties: { frame: { type: 'string' }, wo: { type: 'string' }, was: { type: 'string' }, wie: { type: 'string' }, schwere: { type: 'string', enum: ['nogo', 'stoerend', 'fein'] } }, required: ['frame', 'wo', 'was', 'wie', 'schwere'] } } }, required: ['datei', 'freigegeben', 'bancPropre', 'gesamt', 'wilfridWuerdeSagen', 'maengel'] }
const FIX = { type: 'object', properties: { datei: { type: 'string' }, bancPropre: { type: 'boolean' }, behoben: { type: 'integer' }, abgelehnt: { type: 'array', items: { type: 'string' } }, notizen: { type: 'string' } }, required: ['datei', 'bancPropre', 'behoben', 'abgelehnt', 'notizen'] }

const gemeinsam = (g) => `LIS D'ABORD, EN ENTIER : ${V3}/LEITBILD.md (la direction retenue : scène, barre, pièces, téléphone — il tranche tout), ${K}/WORTLAUT-05-11.md (les mots de Wilfrid, W1-W15), ${V3}/BRIEF.md §2-§9 (ordres anciens, goût, kit, règles du banc), puis ${V3}/bausteine.css et ${V3}/bausteine.js (les pièces communes : barre latérale, Kopfleiste, scène, Werkzeugleiste, Reiter, Kennzahlen, cartes, tables, pastilles, boutons, Kasten, Josan, Daumenleiste, coque téléphone et tablette — à UTILISER telles quelles ; une pièce manquante s'ajoute dans TON fichier avec les mêmes conventions, jamais dans bausteine.*), puis le kit (${V3}/kit/tokens.css, grund.css, icons.js, ressorts.js, daten.js). SI bausteine.css / bausteine.js N'EXISTENT PAS ENCORE (le bâtisseur du Wochenplan gagnant les écrit) : fais d'abord toutes tes lectures (rapport Arbeitsfluss, captures, code), puis vérifie toutes les deux minutes avec ls (attends avec node -e "setTimeout(()=>process.exit(0),120000)"), au plus 30 minutes ; passé ce délai, construis les pièces dont tu as besoin dans TON fichier d'après le LEITBILD §1-§2 et ${V3}/entwurf-typografie.html (scène, Kasten) et dis-le dans notizen. Regarde ${V3}/bilder/klein/${args.musterFrame}.png s'il existe (le cadre modèle) et ${V3}/ref/validiert-ressort.png (ce que le propriétaire a validé : chaque scène doit être au moins aussi grande et plus belle), puis seulement les images nommées dans ton auftrag.

TON FICHIER : ${V3}/${g.datei} — autonome : <link> vers kit/tokens.css, kit/grund.css, bausteine.css ; <script src="kit/icons.js">, kit/ressorts.js, kit/daten.js, bausteine.js ; puis ton CSS propre et ton JS qui compose les cadres par document.body.insertAdjacentHTML. Chaque cadre : <h2 class="lab">id</h2><div class="frame bureau|tablet|telefon" id="…" [data-theme="dark"]>. Conventions : classes leiste / josan / kasten ; data-scroll ; data-emoji-erlaubt ; aucun hexadécimal ni rgb() ; Inter ; allemand ; mots du menu exacts ; Josan dernier ; tuile ouverte en or ; rien de coupé ; cibles 44 px au téléphone ; règles plus spécifiques que .frame button du kit ; pas d'overflow:hidden sur l'ancêtre d'un collant ; JAMAIS un rail d'icônes muettes ; au plus trois signaux par Kasten ; une seule rangée d'outils au repos ; scène jamais plus petite que la validée.

ÉCRITURE PAR MORCEAUX (obligatoire : une réponse ne peut pas dépasser 64 000 jetons) : n'écris JAMAIS plus de ~20 Ko en un seul Write ; squelette d'abord, puis Edit ou cat >> fichier <<'EOF' morceau par morceau ; réponses courtes. MÉTHODE : écris, puis cd ${V3} && node kit/render.cjs ${g.datei} && node kit/messen.cjs ${g.datei} ; regarde tes rendus réduits dans ${V3}/bilder/klein/ ; corrige ; jusqu'à « Tout est propre » et jusqu'à ce que chaque image soit somptueuse, alignée, cohérente avec le modèle (mêmes hauteurs, rayons, graisses, or). Au moins deux tours, au plus cinq. Ne touche à aucun autre fichier que le tien. BORNE DE TEMPS : le propriétaire attend dans 30 minutes ; vise 20 minutes de travail : lectures ciblées (le rapport Arbeitsfluss de ton Ressort, ses sections seulement ; une capture par écran ; bausteine.* si présents, sinon copie dans ton fichier les fonctions leiste / kopfleiste / szene / kasten / josan de ${V3}/plan.html, le Wochenplan gagnant, et adapte-les), deux tours de rendu au plus, et LIVRE : un cadre propre au banc vaut mieux qu'un cadre parfait jamais rendu.`

const bauen = (g) => agent(`Tu es bâtisseur d'interface de très haut niveau dans l'atelier v3 de Josan Cockpit (propriétaire : Wilfrid, qui juge sur image et veut « toute l'application redessinée », « chaque module avec son entête haut de gamme », « les menus repositionnés par rapport à la tâche de l'usager », « tout responsive », « un travail parfait »).

${gemeinsam(g)}

AUFTRAG : ${g.auftrag}
RÉFÉRENCES (images) : ${g.ref}
CADRES À LIVRER (ids exacts, tous dans ${g.datei}) : ${g.frames.join(' · ')}.

RÉPONDS avec l'objet : datei, frames, bancPropre (true seulement si la dernière mesure dit « Tout est propre »), notizen (12 lignes : ce que tu as construit, l'ordre pris pour les tuiles / Bereiche / sections et pourquoi (la tâche), où va chaque geste existant, ce qui est inventé *), offen.`, { label: `bauen:${g.datei}`, phase: 'Bauen', schema: BAU, effort: 'high' })

const validieren = (g, runde) => agent(`Tu es VALIDATEUR (tour ${runde}) de ${V3}/${g.datei} avant qu'il soit montré à Wilfrid (W12 : « un agent de validation qui re-vérifie tout avant de me le faire parvenir »). Tu cumules deux regards et tu REFUSES au moindre défaut : (1) L'ŒIL DU PROPRIÉTAIRE : lis ${K}/WORTLAUT-05-11.md et ${V3}/LEITBILD.md ; il rejette le touffu, le désordre, le grossier, le mal aligné, le plat, le trop serré, le trop espacé pour rien, les écritures coupées, un rail d'icônes muettes, un menu contracté, Josan en haut, un emoji dans la coque, l'éclatant, une scène plus petite que la sienne (${V3}/ref/validiert-ressort.png), une barre pas « encore bien plus belle », un sombre inversé, de l'anglais, un chiffre inventé sans *, au téléphone un titre coupé ou une cible trop petite ; (2) LA MESURE : cd ${V3} && node kit/messen.cjs ${g.datei} → « Tout est propre » obligatoire ; ouvre le fichier : jetons seulement, Inter, allemand, emoji hors Kasten, classes leiste / josan / kasten ; non-régression : compare chaque écran à sa capture (${g.ref}) : tout onglet, section, bouton, bannière, filtre de l'écran actuel doit être présent ou déplacé avec sa place dite dans les notes du bâtisseur ; mots du menu exacts (kit/ressorts.js) ; tuiles de la scène = tous les modules du Ressort (ou tous les Bereiche), l'ouvert en or ; cohérence avec le cadre modèle ${V3}/bilder/klein/${args.musterFrame}.png (hauteurs, rayons, or, icônes).

Notes du bâtisseur : ${g.notizen || '(aucune)'}
Cadres (rendus réduits ${V3}/bilder/klein/<frame>.png ; pleine taille ${V3}/bilder/<frame>.png pour le premier cadre) : ${g.frames.join(' · ')}. Budget : les rendus réduits du fichier + une pleine taille + les captures nommées.

RÉPONDS avec l'objet : datei ('${g.datei}'), freigegeben (true seulement si rien, même fein, ne ferait tiquer Wilfrid), bancPropre, gesamt (1-10), wilfridWuerdeSagen, maengel (frame, wo, was, wie, schwere).`, { label: `validieren:${g.datei}:${runde}`, phase: 'Validieren', schema: URTEIL, effort: 'high' })

const beheben = (g, u, runde) => agent(`Tu es le correcteur de ${V3}/${g.datei} (tour ${runde}). Le validateur a REFUSÉ (${u.gesamt}/10 ; « ${u.wilfridWuerdeSagen} »). Corrige TOUT (nogo et stoerend d'abord, les fein aussi) :
${u.maengel.map((m, i) => `${i + 1}. [${m.schwere}] ${m.frame} · ${m.wo} : ${m.was} → ${m.wie}`).join('\n')}

${gemeinsam(g)}
Ne touche qu'à ${g.datei} (si une pièce commune doit changer, pose une règle plus spécifique dans ton fichier et dis-le). Refuse une correction seulement si elle contredit le LEITBILD ou le Wortlaut, et dis pourquoi. RÉPONDS avec l'objet : datei, bancPropre, behoben, abgelehnt (avec motif), notizen.`, { label: `beheben:${g.datei}:${runde}`, phase: 'Beheben', schema: FIX, effort: 'high' })

const ergebnisse = await pipeline(GRUPPEN,
  (g) => bauen(g),
  async (b, g) => {
    if (!b) return null
    if (args.nurBauen) return { datei: g.datei, frames: g.frames, bancPropre: b.bancPropre, freigegeben: false, gesamt: null, wilfrid: null, offeneMaengel: [], notizen: b.notizen, fix: null }
    const gg = { ...g, notizen: b.notizen }
    let u = await validieren(gg, 1)
    let fix = null
    if (u && !u.freigegeben && u.maengel.length) {
      fix = await beheben(gg, u, 1)
      u = await validieren({ ...gg, notizen: (b.notizen || '') + ' | correction : ' + (fix ? fix.notizen : '') }, 2)
    }
    return { datei: g.datei, frames: g.frames, bancPropre: b.bancPropre, freigegeben: !!(u && u.freigegeben && u.bancPropre), gesamt: u ? u.gesamt : null, wilfrid: u ? u.wilfridWuerdeSagen : null, offeneMaengel: u ? u.maengel.map((m) => `[${m.schwere}] ${m.frame} · ${m.wo} : ${m.was}`) : [], notizen: b.notizen, fix: fix ? `${fix.behoben} corrigées, ${fix.abgelehnt.length} refusées` : null }
  })
const aus = ergebnisse.filter(Boolean)
log(`Bâti : ${aus.map((a) => `${a.datei} ${a.freigegeben ? 'FREIGEGEBEN' : 'refusé'} (${a.gesamt}/10)`).join(' · ')}`)
return aus
