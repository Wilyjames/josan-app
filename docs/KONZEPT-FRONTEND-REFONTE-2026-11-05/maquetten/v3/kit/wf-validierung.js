export const meta = {
  name: 'validierung-vor-wilfrid',
  description: 'Porte de validation (W12) : deux validateurs indépendants re-vérifient tout (banc, images, Wortlaut W1-W11, non-régression) avant qu\'une image soit montrée à Wilfrid ; un correcteur reprend tant que l\'un des deux refuse',
  phases: [{ title: 'Validieren', detail: 'deux validateurs indépendants, chacun cherche à refuser' }, { title: 'Beheben', detail: 'correction des refus, re-rendu, re-mesure' }],
}
const V3 = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/v3'
const K = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05'
const DATEIEN = args.dateien      // [{datei, frames:[...]}] — ce qui doit être validé
const ZEIGEN = args.zeigen        // les ids des cadres qui seront montrés à Wilfrid (regardés en pleine taille)
const KONTEXT = args.kontext || ''
const RUNDEN = args.runden || 3
const URTEIL = { type: 'object', properties: { validator: { type: 'string' }, freigegeben: { type: 'boolean' }, bancPropre: { type: 'boolean' }, maengel: { type: 'array', items: { type: 'object', properties: { datei: { type: 'string' }, frame: { type: 'string' }, wo: { type: 'string' }, was: { type: 'string' }, wie: { type: 'string' }, schwere: { type: 'string', enum: ['nogo', 'stoerend', 'fein'] }, wortlaut: { type: 'string' } }, required: ['datei', 'frame', 'wo', 'was', 'wie', 'schwere'] } }, begruendung: { type: 'string' } }, required: ['validator', 'freigegeben', 'bancPropre', 'maengel', 'begruendung'] }
const FIX = { type: 'object', properties: { datei: { type: 'string' }, bancPropre: { type: 'boolean' }, behoben: { type: 'integer' }, abgelehnt: { type: 'array', items: { type: 'string' } }, notizen: { type: 'string' } }, required: ['datei', 'bancPropre', 'behoben', 'abgelehnt', 'notizen'] }
const alleFrames = DATEIEN.flatMap((d) => d.frames.map((f) => ({ datei: d.datei, frame: f })))
const VALIDATOREN = [
  { id: 'inhaber-wortlaut', text: `Tu valides avec L'ŒIL DU PROPRIÉTAIRE et son WORTLAUT. Lis ${K}/WORTLAUT-05-11.md en entier (W1 à W11 : ses mots d'aujourd'hui, dont W10 « c'est quoi ce désordre, pourquoi tout est si touffu » devant un rail d'icônes muettes, et W11 « tu vérifies ça toi-même avant de me l'envoyer ? ») et ${V3}/BRIEF.md en entier. Puis regarde chaque image. Tu REFUSES si : quelque chose est touffu, en désordre, grossier, mal aligné, plat, morose, trop serré, trop espacé pour rien ; une écriture est coupée ou déborde ; un rail d'icônes muettes ou un menu contracté (« ⋯ ») cache un geste nommé ; Josan n'est pas en bas ; un mot du menu manque ou est changé ; une couleur ou une police étrangère ; un emoji dans la coque ; l'or crie ou manque ; la scène de tête n'est pas celle qu'il a validée en mieux ; le sombre n'est pas dessiné ; l'anglais ; un chiffre inventé (« 0 » là où rien n'est mesuré) ; la barre latérale n'a pas tous ses menus et son pied ; au téléphone un titre coupé en milieu de mot, une cible trop petite, la barre du pouce absente. Pose-toi la question : s'il voit cette image sur son téléphone en zoomant sur n'importe quel coin, dira-t-il « c'est top, je d'accordise » ? Si tu hésites, refuse et dis pourquoi.` },
  { id: 'ingenieur-messung', text: `Tu valides comme INGÉNIEUR DE LA MAISON, par la MESURE. D'abord : cd ${V3} && node kit/messen.cjs <datei> pour chaque fichier ; tout doit dire « Tout est propre » (sinon refus, avec la sortie du banc dans maengel). Puis ouvre chaque fichier HTML : aucun hexadécimal ni rgb() hors kit, Inter seule, allemand seul, aucun emoji hors [data-emoji-erlaubt], classes leiste / josan / kasten posées, le cockpit incurvé du kit intact et non doublé, pas de transform sur la grille. Puis non-régression contre ${V3}/BRIEF.md §5-§7 et ${V3}/kit/daten.js : les onze commandes de ligne visibles au bureau, Früh / Spät / Nacht par ligne, les six commandes de semaine + « + Baustelle » + « Plan an alle senden » + le Sendestand « 5/5 gesendet · 1/5 bestätigt · 92:00 h », les treize analyses avec leur NOM (Josan dernière), Übersicht / Normal / Detail, Woche / Tag, la recherche, « 15 unvollständig · Nächste », les 18 Ressorts + Tutorial + pied à trois lignes dans la barre, les sept tuiles de la Disposition dans la scène avec Wochenplan en or, les trois chiffres 12 · 25 · 11/25, la Kopfleiste 56 px avec fil, période, présence, cloche, aide, compte. Mesure sur l'image : la première ligne de Kasten visible à 1440 × 900 ; les noms entiers ; les colonnes de jour de largeur égale ; l'alignement des Spuren. Refuse à la moindre régression ou mesure manquante.` },
]
const validieren = (v, runde) => agent(`Tu es VALIDATEUR (« ${v.id} », tour ${runde}) avant que quoi que ce soit soit montré à Wilfrid, propriétaire de Josan Cockpit. Il vient de dire : « Lance un agent de validation qui re-vérifie tout avant de me le faire parvenir » (W12). Ton métier est de REFUSER tant que ce n'est pas parfait ; une validation facile serait une faute. ${v.text}

CONTEXTE : ${KONTEXT}

À VALIDER :
${alleFrames.map((f) => `- ${f.frame} (fichier ${V3}/${f.datei} ; rendu réduit ${V3}/bilder/klein/${f.frame}.png${ZEIGEN.includes(f.frame) ? ` ; rendu PLEINE TAILLE ${V3}/bilder/${f.frame}.png — c'est une image qui lui sera montrée : regarde-la aussi en pleine taille` : ''})`).join('\n')}
Budget d'images : les rendus réduits de tous les cadres, plus la pleine taille des cadres marqués (au plus ${Math.min(4, ZEIGEN.length)} pleines tailles). Aucune autre image. Les rapports du banc sont dans ${V3}/mess/<datei>.json.

RÉPONDS avec l'objet : validator ('${v.id}'), freigegeben (true SEULEMENT si tu ne trouves rien, même fein, qui ferait tiquer le propriétaire), bancPropre, maengel (chaque défaut : datei, frame, wo, was, wie [correction concrète], schwere, wortlaut [le mot W1-W11 ou la clause qu'il contredit]), begruendung (cinq phrases : ce que tu as vérifié, ce qui est remarquable, pourquoi tu libères ou refuses).`, { label: `validieren:${v.id}:${runde}`, phase: 'Validieren', schema: URTEIL, effort: 'max' })
const beheben = (d, funde, runde) => agent(`Tu es le correcteur de ${V3}/${d.datei} (tour ${runde}) avant la porte de validation de Wilfrid. Les validateurs ont REFUSÉ ; voici leurs défauts dans TON fichier (nogo et stoerend d'abord, mais TOUT doit être corrigé, les fein aussi) :
${funde.map((f, i) => `${i + 1}. [${f.schwere}] ${f.frame} · ${f.wo} : ${f.was} → ${f.wie}${f.wortlaut ? ` (${f.wortlaut})` : ''}`).join('\n')}

Lis ${V3}/BRIEF.md (§4-§9) et ${K}/WORTLAUT-05-11.md. Corrige, puis cd ${V3} && node kit/render.cjs ${d.datei} && node kit/messen.cjs ${d.datei} ; regarde CHAQUE rendu réduit et, pour les cadres qui seront montrés (${ZEIGEN.join(', ')}), le rendu pleine taille ; recommence jusqu'à « Tout est propre » et jusqu'à ce que chaque défaut soit traité. Ne touche à aucun autre fichier que ${d.datei} (si une pièce commune de bausteine.* doit changer, pose une règle plus spécifique dans ton fichier et dis-le dans notizen). Refuse une correction seulement si elle contredit le brief ou le Wortlaut, et dis pourquoi.

RÉPONDS avec l'objet : datei ('${d.datei}'), bancPropre, behoben, abgelehnt (avec motif), notizen.`, { label: `beheben:${d.datei}:${runde}`, phase: 'Beheben', schema: FIX, effort: 'max' })

const protokoll = []
let frei = false
for (let runde = 1; runde <= RUNDEN; runde++) {
  const urteile = (await parallel(VALIDATOREN.map((v) => () => validieren(v, runde)))).filter(Boolean)
  const alle = urteile.flatMap((u) => u.maengel.map((m) => ({ ...m, validator: u.validator })))
  frei = urteile.length === VALIDATOREN.length && urteile.every((u) => u.freigegeben && u.bancPropre)
  protokoll.push({ runde, frei, urteile: urteile.map((u) => `[${u.validator}] ${u.freigegeben ? 'FREIGEGEBEN' : 'REFUSÉ'} (banc ${u.bancPropre ? 'propre' : 'SALE'}, ${u.maengel.length} défauts) — ${u.begruendung}`), maengel: alle.map((m) => `[${m.schwere}/${m.validator}] ${m.frame} · ${m.wo} : ${m.was} → ${m.wie}`) })
  log(`Tour ${runde} : ${frei ? 'FREIGEGEBEN par les deux validateurs' : `refusé — ${alle.length} défaut(s)`}`)
  if (frei) break
  if (!alle.length) { protokoll[protokoll.length - 1].hinweis = 'refus sans défaut listé : relire la begruendung'; break }
  const proDatei = DATEIEN.map((d) => ({ d, f: alle.filter((x) => x.datei === d.datei || x.datei === d.datei.replace('.html', '') || d.frames.includes(x.frame)) })).filter((x) => x.f.length)
  const fixes = (await parallel(proDatei.map(({ d, f }) => () => beheben(d, f, runde)))).filter(Boolean)
  protokoll[protokoll.length - 1].fixes = fixes.map((x) => `${x.datei}: ${x.behoben} behoben, ${x.abgelehnt.length} abgelehnt (${x.abgelehnt.join(' | ')}), banc ${x.bancPropre ? 'propre' : 'SALE'} — ${x.notizen}`)
}
return { freigegeben: frei, protokoll }
