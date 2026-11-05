export const meta = {
  name: 'atelier-v3-bauen',
  description: 'Construction de la maquette complète v3 : un bâtisseur par fichier (cadres disjoints), puis un regard du propriétaire et une correction par fichier',
  phases: [{ title: 'Bauen', detail: 'un fichier HTML par bâtisseur, rendu et mesuré' }, { title: 'Blick', detail: 'œil du propriétaire sur chaque fichier' }, { title: 'Nachbessern', detail: 'correction des remarques, banc propre' }],
}
const V3 = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/v3'
const GRUPPEN = args.gruppen
const BAU = { type: 'object', properties: { datei: { type: 'string' }, frames: { type: 'array', items: { type: 'string' } }, bancPropre: { type: 'boolean' }, notizen: { type: 'string' }, offen: { type: 'string' } }, required: ['datei', 'frames', 'bancPropre', 'notizen'] }
const BLICK = { type: 'object', properties: { datei: { type: 'string' }, gesamt: { type: 'integer', minimum: 1, maximum: 10 }, wilfridWuerdeSagen: { type: 'string' }, maengel: { type: 'array', items: { type: 'object', properties: { frame: { type: 'string' }, wo: { type: 'string' }, was: { type: 'string' }, wie: { type: 'string' }, schwere: { type: 'string', enum: ['nogo', 'stoerend', 'fein'] } }, required: ['frame', 'wo', 'was', 'wie', 'schwere'] } } }, required: ['datei', 'gesamt', 'wilfridWuerdeSagen', 'maengel'] }

const gemeinsam = (g) => `LIS D'ABORD, EN ENTIER : ${V3}/BRIEF.md (la source de vérité), ${V3}/LEITBILD.md (la synthèse de l'atelier : la direction retenue, ce qu'on garde de chaque proposition, les décisions tranchées), puis ${V3}/bausteine.css et ${V3}/bausteine.js (les pièces communes : barre latérale, Kopfleiste, scène, Kopfzeile, Werkzeugleiste, Reiter, Kennzahlen, cartes, tables, pastilles, boutons, Kasten, Josan, Daumenleiste, coque téléphone et tablette — à UTILISER telles quelles ; si une pièce te manque, ajoute-la dans TON fichier avec les mêmes conventions, jamais dans bausteine.*), puis le kit (${V3}/kit/tokens.css, grund.css, icons.js, ressorts.js, daten.js). Regarde ${V3}/bilder/klein/${args.musterFrame}.png (le cadre modèle de la direction retenue) et ${V3}/ref/validiert-ressort.png (ce que le propriétaire a validé), puis seulement les images de référence nommées dans ton auftrag.

TON FICHIER : ${V3}/${g.datei} — autonome : <link> vers kit/tokens.css, kit/grund.css, bausteine.css ; <script src="kit/icons.js">, kit/ressorts.js, kit/daten.js, bausteine.js ; puis ton CSS propre à ces écrans et ton JS qui compose les cadres par document.body.insertAdjacentHTML. Chaque cadre : <h2 class="lab">id</h2><div class="frame bureau|tablet|telefon" id="…" [data-theme="dark"]>. Conventions du §9 du brief (classes leiste, josan, kasten ; data-scroll ; data-emoji-erlaubt ; aucun hexadécimal ni rgb() ; Inter ; allemand ; mots du menu exacts ; Josan dernier ; tuile ouverte en or ; rien de coupé ; cibles 44 px au téléphone).

ÉCRITURE PAR MORCEAUX (obligatoire : une réponse ne peut pas dépasser 64 000 jetons, un designer de l'atelier a échoué ainsi) : n'écris JAMAIS un fichier de plus de ~20 Ko en un seul Write ; écris le squelette, puis complète par Edit ou par `cat >> fichier <<'EOF'` en Bash, morceau par morceau (≤ 20 Ko chacun) ; même règle pour tes réponses : courtes. MÉTHODE : écris, puis cd ${V3} && node kit/render.cjs ${g.datei} && node kit/messen.cjs ${g.datei} ; regarde tes rendus réduits dans ${V3}/bilder/klein/ ; corrige ; recommence jusqu'à « Tout est propre » et jusqu'à ce que chaque image soit somptueuse, alignée au pixel, cohérente avec le cadre modèle (mêmes hauteurs de pile, mêmes rayons, mêmes graisses, même or). Au moins trois tours, au plus six. Ne touche à aucun autre fichier que le tien.`

const bauen = (g) => agent(`Tu es bâtisseur d'interface de très haut niveau dans l'atelier v3 de Josan Cockpit (propriétaire : Wilfrid, qui juge sur image et veut « une maquette complète extrêmement plus somptueuse », « tout responsive », « le téléphone redessiné », « un travail parfait »).

${gemeinsam(g)}

AUFTRAG : ${g.auftrag}

CADRES À LIVRER (ids exacts, tous dans ${g.datei}) : ${g.frames.join(' · ')}.

RÉPONDS avec l'objet : datei, frames, bancPropre (true seulement si la dernière mesure dit « Tout est propre »), notizen (10 lignes : ce que tu as construit, les dimensions mesurées de la pile, où va chaque geste existant de ces écrans, ce qui a demandé une pièce nouvelle), offen (ce qui reste discutable).`, { label: `bauen:${g.datei}`, phase: 'Bauen', schema: BAU, effort: 'max' })

const blick = (b, g) => agent(`Tu es l'ŒIL DU PROPRIÉTAIRE (Wilfrid) sur la maquette v3 de Josan Cockpit. Il juge sur image, veut « somptueux », « haut de gamme », « une autre dimension », « un travail parfait » ; il rejette le grossier, le mal aligné, le plat, le trop serré, le trop touffu, le trop espacé pour rien, les écritures coupées, Josan en haut, les menus contractés, l'éclatant (halos, rails d'or). Lis ${V3}/BRIEF.md §1-§4 et ${V3}/LEITBILD.md. Regarde ${V3}/bilder/klein/${args.musterFrame}.png (le modèle de cohérence) puis chacun des rendus réduits de ce fichier : ${g.frames.map((f) => `${V3}/bilder/klein/${f}.png`).join(', ')}. Lis aussi ${V3}/mess/${g.datei.replace('.html', '')}.json.

Pour chaque cadre, cherche : ce qui est moins beau que le modèle ; les incohérences avec lui (hauteurs, rayons, or, graisses, icônes) ; tout texte coupé, serré, chevauché, mal aligné ; les gestes ou mots de l'écran actuel qui manquent (compare au besoin avec ${V3}/ref/ selon l'auftrag : ${g.ref || 'aucune référence supplémentaire'}) ; le sombre mal dessiné ; au téléphone les cibles trop petites, le titre coupé, la Daumenleiste ; la bande Josan ailleurs qu'en dernier. Note sévèrement.

Notes du bâtisseur : ${b.notizen}

RÉPONDS avec l'objet : datei ('${g.datei}'), gesamt (1-10), wilfridWuerdeSagen (ses mots devant ces images), maengel (liste précise : frame, wo [l'élément], was [le défaut], wie [la correction concrète en CSS/HTML], schwere : nogo / stoerend / fein).`, { label: `blick:${g.datei}`, phase: 'Blick', schema: BLICK, effort: 'high' })

const nachbessern = (bl, g) => agent(`Tu es le bâtisseur de ${V3}/${g.datei} dans l'atelier v3 de Josan Cockpit, et l'œil du propriétaire vient de passer. Il a dit : « ${bl.wilfridWuerdeSagen} » (note ${bl.gesamt}/10). Voici ses remarques, toutes à corriger (les nogo et stoerend d'abord, puis les fein) :
${bl.maengel.map((m, i) => `${i + 1}. [${m.schwere}] ${m.frame} · ${m.wo} : ${m.was} → ${m.wie}`).join('\n')}

${gemeinsam(g)}

Corrige TON fichier seulement (${g.datei}), rends, mesure, regarde, jusqu'à « Tout est propre » et jusqu'à ce que chaque remarque soit traitée (ou motivée si elle contredit le brief : dis-le dans notizen). RÉPONDS avec l'objet : datei, frames (${g.frames.join(' · ')}), bancPropre, notizen (ce qui a été corrigé, point par point ; ce qui a été refusé et pourquoi), offen.`, { label: `nachbessern:${g.datei}`, phase: 'Nachbessern', schema: BAU, effort: 'max' })

const ergebnisse = await pipeline(GRUPPEN,
  (g) => bauen(g),
  (b, g) => b && blick(b, g).then((bl) => ({ bau: b, blick: bl })),
  (x, g) => x && x.blick && (x.blick.maengel.length ? nachbessern(x.blick, g).then((n) => ({ ...x, nach: n })) : x))
const aus = ergebnisse.filter(Boolean).map((x) => ({ datei: x.bau.datei, frames: x.bau.frames, blick: x.blick ? x.blick.gesamt : null, wilfrid: x.blick ? x.blick.wilfridWuerdeSagen : null, maengel: x.blick ? x.blick.maengel.length : null, bancPropre: x.nach ? x.nach.bancPropre : x.bau.bancPropre, notizen: x.nach ? x.nach.notizen : x.bau.notizen, offen: (x.nach && x.nach.offen) || x.bau.offen }))
log(`Bâti : ${aus.map((a) => `${a.datei} (${a.blick}/10 → banc ${a.bancPropre ? 'propre' : 'SALE'})`).join(' · ')}`)
return aus
