export const meta = {
  name: 'v3-wochenplan-gewinner',
  description: 'Le Wochenplan gagnant v3 : pièces communes + cadres bureau (clair, sombre, Werkbank ouverte, scène repliée, 1920), tablette et téléphone, selon le LEITBILD ; œil du propriétaire et correction ; puis la porte de validation (deux validateurs, correcteur, boucle) avant Wilfrid',
  phases: [{ title: 'Bausteine', detail: 'pièces communes + Wochenplan bureau clair/sombre' }, { title: 'Weitere Rahmen', detail: 'Werkbank ouverte, scène repliée, 1920, tablette, téléphone' }, { title: 'Blick', detail: 'œil du propriétaire' }, { title: 'Nachbessern', detail: 'correction' }, { title: 'Validieren', detail: 'deux validateurs indépendants' }, { title: 'Beheben', detail: 'correction des refus' }],
}
const V3 = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/v3'
const K = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05'
const BAU = { type: 'object', properties: { dateien: { type: 'array', items: { type: 'string' } }, frames: { type: 'array', items: { type: 'string' } }, bancPropre: { type: 'boolean' }, notizen: { type: 'string' }, offen: { type: 'string' } }, required: ['dateien', 'frames', 'bancPropre', 'notizen'] }
const BLICK = { type: 'object', properties: { gesamt: { type: 'integer', minimum: 1, maximum: 10 }, wilfridWuerdeSagen: { type: 'string' }, maengel: { type: 'array', items: { type: 'object', properties: { frame: { type: 'string' }, wo: { type: 'string' }, was: { type: 'string' }, wie: { type: 'string' }, schwere: { type: 'string', enum: ['nogo', 'stoerend', 'fein'] } }, required: ['frame', 'wo', 'was', 'wie', 'schwere'] } } }, required: ['gesamt', 'wilfridWuerdeSagen', 'maengel'] }
const URTEIL = { type: 'object', properties: { validator: { type: 'string' }, freigegeben: { type: 'boolean' }, bancPropre: { type: 'boolean' }, maengel: { type: 'array', items: { type: 'object', properties: { datei: { type: 'string' }, frame: { type: 'string' }, wo: { type: 'string' }, was: { type: 'string' }, wie: { type: 'string' }, schwere: { type: 'string', enum: ['nogo', 'stoerend', 'fein'] }, wortlaut: { type: 'string' } }, required: ['datei', 'frame', 'wo', 'was', 'wie', 'schwere'] } }, begruendung: { type: 'string' } }, required: ['validator', 'freigegeben', 'bancPropre', 'maengel', 'begruendung'] }
const FIX = { type: 'object', properties: { bancPropre: { type: 'boolean' }, behoben: { type: 'integer' }, abgelehnt: { type: 'array', items: { type: 'string' } }, notizen: { type: 'string' } }, required: ['bancPropre', 'behoben', 'abgelehnt', 'notizen'] }

const LESEN = `LIS D'ABORD, EN ENTIER ET DANS CET ORDRE : ${V3}/LEITBILD.md (la direction retenue : il tranche tout), ${K}/WORTLAUT-05-11.md (ses mots W1-W14), ${V3}/BRIEF.md (§2-§9 : ordres anciens, goût, kit, règles du banc), puis le kit (${V3}/kit/tokens.css, grund.css, icons.js, ressorts.js, daten.js). Puis les propositions de l'atelier dont la synthèse reprend les pièces : ${V3}/entwurf-typografie.html + .md (scène « module », titre 40 px, chiffres héros 300, « + Baustelle » en or dans la tête, rôle au-dessus du nom, colonne heute, téléphone), ${V3}/entwurf-instrument.html + .md (sous-grille, Belegungsleiste, Kasten à quatre zones, Werkzeugleiste en mots, sombre en dégradé), ${V3}/entwurf-licht.html + .md (lignes en cartes, air, ombres douces) — et tout autre ${V3}/entwurf-*.md présent (nacht, editorial, komposition : prends-y ce qui sert le LEITBILD). Images (au plus six) : ${V3}/ref/validiert-ressort.png (la scène validée : la tienne doit être au moins aussi grande et plus belle), ${V3}/bilder/klein/entwurf-typografie-plan.png, ${V3}/bilder/klein/entwurf-instrument-plan.png, ${V3}/bilder/klein/entwurf-licht-plan.png, puis tes propres rendus réduits.`
const REGELN = `ÉCRITURE PAR MORCEAUX (obligatoire : une réponse ne peut pas dépasser 64 000 jetons, un designer de l'atelier a échoué ainsi) : n'écris JAMAIS un fichier de plus de ~20 Ko en un seul Write ; écris le squelette, puis complète par Edit ou par `cat >> fichier <<'EOF'` en Bash, morceau par morceau (≤ 20 Ko chacun) ; même règle pour tes réponses : courtes. RÈGLES ABSOLUES (le banc et les validateurs les tiennent) : jetons seulement (aucun hexadécimal ni rgb() dans tes fichiers) ; Inter seule ; allemand seul ; aucun emoji hors [data-emoji-erlaubt] ; classes leiste / josan / kasten ; data-scroll sur un conteneur qui défile volontairement ; rien de coupé ni de tronqué, aucune ellipse sur un nom ; JAMAIS un rail d'icônes muettes (W10) ; au plus trois signaux par Kasten ; une seule rangée d'outils au repos ; la scène jamais plus petite que la validée ; la barre latérale avec TOUS ses menus, regroupée et « encore bien plus belle » (LEITBILD §2) ; Josan dernier ; onze commandes de ligne visibles ; Früh / Spät / Nacht par ligne ; les treize analyses NOMMÉES dans la Werkbank ; cibles ≥ 44 px au téléphone ; le cockpit incurvé du kit intact ; règles CSS plus spécifiques que .frame button du kit (écris .frame .ma-classe{…}) ; pas d'overflow:hidden sur l'ancêtre d'un élément collant. MÉTHODE : écris, cd ${V3} && node kit/render.cjs <fichier> && node kit/messen.cjs <fichier>, regarde tes rendus réduits (bilder/klein), corrige ; au moins trois tours, au plus six ; jusqu'à « Tout est propre » ET jusqu'à ce que chaque image soit somptueuse à tes yeux de designer exigeant. Ne touche à aucun fichier entwurf-*.`

phase('Bausteine')
const a = await agent(`Tu es le bâtisseur principal de la maquette v3 de Josan Cockpit (propriétaire : Wilfrid ; il juge sur image ; il a refusé six brouillons pour trois fautes — rail d'icônes muettes, scène rapetissée, barre inchangée — et il veut « une autre dimension », « un travail parfait »). Tu construis le WOCHENPLAN GAGNANT : la synthèse des six directions selon ${V3}/LEITBILD.md.

${LESEN}

CE QUE TU LIVRES :
1. ${V3}/bausteine.css et ${V3}/bausteine.js : les pièces communes de TOUTE la maquette complète (d'autres bâtisseurs les réutiliseront sans les modifier) : leiste({offen, gruppen}) la barre latérale regroupée et premium (LEITBILD §2), leisteRail() (tablette 72 px), kopfleiste({faden, titel, zeit, telefon}) 56 px, szene({ueber, titel, satz, zahlen, tuiles, offen, geste, eingeklappt}) la scène pleine (LEITBILD §1, bureau et compacte téléphone), kopfzeile/werkzeugleiste (48 px, une ligne), reiter (onglets soulignés d'or), kennzahlen, karte/kartenKopf, tafel (table), pastille(ton), knopf(art), kasten({…}) (LEITBILD §3), josan(text, n), daumen(an), maKopf/maTabs (app MA, repris de la v2 ../maquetten.html mais au niveau de la v3), icônes manquantes ajoutées dans bausteine.js (même style). Documente chaque fonction en une ligne (signature, ce qu'elle rend).
2. ${V3}/plan.html : <link> kit/tokens.css, kit/grund.css, bausteine.css ; <script> kit/icons.js, kit/ressorts.js, kit/daten.js, bausteine.js ; puis le CSS et le JS propres au Wochenplan ; cadres (ids exacts) : bureau-plan (1440 × 900 clair, Werkbank fermée, barre pleine, scène ouverte, une ligne survolée, un focus visible), bureau-plan-dunkel (data-theme="dark"), bureau-plan-eingeklappt (scène repliée en ligne de 56 px : cinq lignes de Kasten visibles).
Données : kit/daten.js (12 Baustellen, KW 45) ; totaux de l'image validée.

${REGELN}

RÉPONDS avec l'objet : dateien (bausteine.css, bausteine.js, plan.html), frames (les trois ids), bancPropre, notizen (15 lignes : dimensions mesurées de la pile, largeur des colonnes, y de la première case, où va chaque geste existant, la liste des fonctions de bausteine.js avec leur signature), offen.`, { label: 'bauen:bausteine+plan', phase: 'Bausteine', schema: BAU, effort: 'max' })
log(`Bausteine + plan : banc ${a && a.bancPropre ? 'propre' : 'SALE'}`)

phase('Weitere Rahmen')
const b = await agent(`Tu es le second bâtisseur du Wochenplan gagnant v3 de Josan Cockpit. Le bâtisseur principal vient de livrer ${V3}/bausteine.css, ${V3}/bausteine.js et ${V3}/plan.html (cadres bureau-plan, bureau-plan-dunkel, bureau-plan-eingeklappt). Ses notes : ${a ? a.notizen : '(aucune)'}.

${LESEN} Regarde aussi ${V3}/bilder/klein/bureau-plan.png et bureau-plan-dunkel.png (ton modèle de cohérence : mêmes pièces, mêmes hauteurs, même or).

CE QUE TU LIVRES : ${V3}/plan-weitere.html (mêmes <link>/<script> que plan.html, réutilise bausteine.* et le CSS du Wochenplan — copie dans ton fichier la partie CSS/JS propre au plan depuis plan.html si elle n'est pas dans bausteine.*, sans modifier plan.html ni bausteine.*), cadres (ids exacts) : bureau-plan-werkbank (1440 × 900 clair, Werkbank OUVERTE en panneau nommé de 300 px avec ses treize analyses nommées, Planungsassistent dépliée, Josan dernière ; la grille resserrée, noms sur deux lignes sans coupure), bureau-plan-breit (classe frame bureau breit, 1920 × 1080, Werkbank ouverte ancrée, jours larges), tablet-plan (1024 × 768, rail 72 px, scène pleine, sept colonnes, Werkbank en volet fermé), telefon-plan (390 × 844 clair, LEITBILD §4 : Kopfleiste une ligne, scène compacte, Werkzeugleiste défilante, Tag-Leiste, grille sept colonnes à colonne collante, Daumenleiste, J au-dessus de la barre sans recouvrir un Kasten, Josan dans le DOM en dernier), telefon-plan-dunkel. Si une pièce manque dans bausteine.*, ajoute-la dans TON fichier avec les mêmes conventions et dis-le dans notizen.

${REGELN}

RÉPONDS avec l'objet : dateien, frames (les cinq ids), bancPropre, notizen, offen.`, { label: 'bauen:weitere-rahmen', phase: 'Weitere Rahmen', schema: BAU, effort: 'max' })
log(`Weitere Rahmen : banc ${b && b.bancPropre ? 'propre' : 'SALE'}`)

const FRAMES_A = ['bureau-plan', 'bureau-plan-dunkel', 'bureau-plan-eingeklappt']
const FRAMES_B = ['bureau-plan-werkbank', 'bureau-plan-breit', 'tablet-plan', 'telefon-plan', 'telefon-plan-dunkel']
const ALLE = [...FRAMES_A, ...FRAMES_B]

phase('Blick')
const blick = await agent(`Tu es L'ŒIL DU PROPRIÉTAIRE (Wilfrid) sur le Wochenplan gagnant v3 de Josan Cockpit, avant la porte de validation. Lis ${K}/WORTLAUT-05-11.md (W1-W14) et ${V3}/LEITBILD.md. Regarde ${V3}/ref/validiert-ressort.png puis chacun des rendus réduits : ${ALLE.map((f) => `${V3}/bilder/klein/${f}.png`).join(', ')} ; et en pleine taille ${V3}/bilder/bureau-plan.png. Lis ${V3}/mess/plan.json et ${V3}/mess/plan-weitere.json.

Juge comme lui : « somptueux », « une autre dimension », « travail parfait » ; refuse le touffu, le désordre, le plat, le serré, le trop espacé pour rien, les écritures coupées, un rail d'icônes muettes, une scène plus petite que la sienne, une barre pas plus belle, Josan en haut, un emoji dans la coque, l'éclatant. Cherche aussi les incohérences entre cadres (hauteurs, rayons, or, icônes) et tout ce qui manque de l'écran actuel (onze commandes, commandes de semaine, treize analyses nommées, Sendestand, Übersicht/Normal/Detail, Woche/Tag, recherche, Nächste, sommaire). Note sévèrement.

RÉPONDS avec l'objet : gesamt (1-10), wilfridWuerdeSagen, maengel (frame, wo, was, wie [correction concrète], schwere nogo/stoerend/fein).`, { label: 'blick:inhaber', phase: 'Blick', schema: BLICK, effort: 'high' })
log(`Blick : ${blick ? blick.gesamt + '/10, ' + blick.maengel.length + ' remarques' : 'aucun'}`)

const nachbessern = (maengel, runde, label) => agent(`Tu es le correcteur du Wochenplan gagnant v3 de Josan Cockpit (tour ${runde}). Fichiers : ${V3}/bausteine.css, ${V3}/bausteine.js, ${V3}/plan.html, ${V3}/plan-weitere.html (tu peux modifier les quatre : tu es seul à écrire). Voici les remarques, TOUTES à corriger (nogo et stoerend d'abord) :
${maengel.map((m, i) => `${i + 1}. [${m.schwere}] ${m.frame} · ${m.wo} : ${m.was} → ${m.wie}${m.wortlaut ? ` (${m.wortlaut})` : ''}`).join('\n')}

${LESEN}
${REGELN}
Après correction : cd ${V3} && node kit/render.cjs plan.html plan-weitere.html && node kit/messen.cjs plan.html plan-weitere.html ; regarde chaque rendu réduit et, en pleine taille, bureau-plan.png ; jusqu'à « Tout est propre ». Refuse une correction seulement si elle contredit le LEITBILD ou le Wortlaut, et dis pourquoi.

RÉPONDS avec l'objet : bancPropre, behoben, abgelehnt (avec motif), notizen.`, { label, phase: 'Nachbessern', schema: FIX, effort: 'max' })

if (blick && blick.maengel.length) {
  phase('Nachbessern')
  const n = await nachbessern(blick.maengel, 0, 'nachbessern:blick')
  log(`Nachbessern : ${n ? n.behoben + ' corrigées, banc ' + (n.bancPropre ? 'propre' : 'SALE') : 'aucun'}`)
}

const VALIDATOREN = [
  { id: 'inhaber-wortlaut', text: `Tu valides avec L'ŒIL DU PROPRIÉTAIRE et son WORTLAUT. Lis ${K}/WORTLAUT-05-11.md en entier (W1 à W14) et ${V3}/LEITBILD.md. Tu REFUSES si : touffu, désordre, grossier, mal aligné, plat, morose, trop serré, trop espacé pour rien ; une écriture coupée ou qui déborde ; un rail d'icônes muettes ou un menu contracté ; Josan pas en bas ; un mot du menu manquant ou changé ; une couleur ou une police étrangère ; un emoji dans la coque ; l'or qui crie ou qui manque ; la scène moins belle ou plus petite que la validée ; la barre pas « encore bien plus belle » ; le sombre pas dessiné ; de l'anglais ; un chiffre inventé ; au téléphone un titre coupé, une cible trop petite, le J sur un Kasten. S'il voit cette image sur son téléphone en zoomant sur n'importe quel coin, dira-t-il « c'est top, je d'accordise » ? Si tu hésites, refuse.` },
  { id: 'ingenieur-messung', text: `Tu valides comme INGÉNIEUR DE LA MAISON, par la MESURE. D'abord : cd ${V3} && node kit/messen.cjs plan.html plan-weitere.html → tout doit dire « Tout est propre » (sinon refus, avec la sortie du banc). Puis ouvre les fichiers (bausteine.css/js, plan.html, plan-weitere.html) : aucun hexadécimal ni rgb() hors kit, Inter seule, allemand seul, aucun emoji hors [data-emoji-erlaubt], classes leiste / josan / kasten, cockpit incurvé intact et non doublé, pas de transform sur la grille, pas d'overflow:hidden sur l'ancêtre d'un collant, règles plus spécifiques que .frame button. Non-régression (BRIEF §5-§7, kit/daten.js) : onze commandes de ligne visibles au bureau ; Früh / Spät / Nacht par ligne ; Woche kopieren → +7 Tage · Drucken · Plan als PDF · Excel (Baukasten) · Datum wählen · + Woche · Plan an alle senden · « + Baustelle » ; Sendestand « 5/5 gesendet · 1/5 bestätigt · 92:00 h » ; Übersicht / Normal / Detail ; Woche / Tag ; recherche « / » ; « 15 unvollständig · Nächste ↓ » ; sommaire « Baustellen ▾ » ; les treize analyses NOMMÉES dans le cadre bureau-plan-werkbank, Josan dernière ; les 18 Ressorts + Tutorial + pied à trois lignes dans la barre (regroupée, rien de retiré) ; les sept tuiles de la Disposition avec Wochenplan en or ; 12 · 25 · 11/25 ; Kopfleiste 56 avec fil, période, présence, cloche, aide, compte. Mesure sur l'image : scène ≥ 300 px de haut ; première ligne de Kasten visible à 1440 × 900 ; noms entiers ; colonnes de jour égales ; Spuren alignées ; au téléphone cibles ≥ 44, J au-dessus de la barre sans recouvrir un Kasten. Refuse à la moindre régression.` },
]
const validieren = (v, runde) => agent(`Tu es VALIDATEUR (« ${v.id} », tour ${runde}) avant que le Wochenplan gagnant v3 soit montré à Wilfrid (W12 : « lance un agent de validation qui re-vérifie tout avant de me le faire parvenir »). Ton métier est de REFUSER tant que ce n'est pas parfait. ${v.text}

À VALIDER (rendus réduits ${V3}/bilder/klein/<frame>.png ; pleine taille pour bureau-plan, bureau-plan-dunkel et telefon-plan dans ${V3}/bilder/<frame>.png) : ${ALLE.join(' · ')}. Fichiers : ${V3}/plan.html (cadres ${FRAMES_A.join(', ')}), ${V3}/plan-weitere.html (cadres ${FRAMES_B.join(', ')}), ${V3}/bausteine.css, ${V3}/bausteine.js. Rapports : ${V3}/mess/plan.json, ${V3}/mess/plan-weitere.json. Budget : les huit rendus réduits + trois pleines tailles.

RÉPONDS avec l'objet : validator ('${v.id}'), freigegeben (true SEULEMENT si rien, même fein, ne ferait tiquer le propriétaire), bancPropre, maengel (datei, frame, wo, was, wie, schwere, wortlaut), begruendung (cinq phrases).`, { label: `validieren:${v.id}:${runde}`, phase: 'Validieren', schema: URTEIL, effort: 'max' })

const protokoll = []
let frei = false
for (let runde = 1; runde <= 3; runde++) {
  phase('Validieren')
  const urteile = (await parallel(VALIDATOREN.map((v) => () => validieren(v, runde)))).filter(Boolean)
  const alle = urteile.flatMap((u) => u.maengel.map((m) => ({ ...m, validator: u.validator })))
  frei = urteile.length === VALIDATOREN.length && urteile.every((u) => u.freigegeben && u.bancPropre)
  protokoll.push({ runde, frei, urteile: urteile.map((u) => `[${u.validator}] ${u.freigegeben ? 'FREIGEGEBEN' : 'REFUSÉ'} (banc ${u.bancPropre ? 'propre' : 'SALE'}, ${u.maengel.length} défauts) — ${u.begruendung}`), maengel: alle.map((m) => `[${m.schwere}/${m.validator}] ${m.frame} · ${m.wo} : ${m.was} → ${m.wie}`) })
  log(`Validation tour ${runde} : ${frei ? 'FREIGEGEBEN par les deux' : 'refusé — ' + alle.length + ' défaut(s)'}`)
  if (frei || !alle.length) break
  phase('Beheben')
  const n = await nachbessern(alle, runde, `beheben:${runde}`)
  protokoll[protokoll.length - 1].fix = n ? `${n.behoben} corrigées, ${n.abgelehnt.length} refusées (${n.abgelehnt.join(' | ')}), banc ${n.bancPropre ? 'propre' : 'SALE'} — ${n.notizen}` : 'aucun correcteur'
}
return { freigegeben: frei, bausteine: a ? a.notizen : null, weitere: b ? b.notizen : null, blick: blick ? { gesamt: blick.gesamt, wilfrid: blick.wilfridWuerdeSagen, remarques: blick.maengel.length } : null, protokoll }
