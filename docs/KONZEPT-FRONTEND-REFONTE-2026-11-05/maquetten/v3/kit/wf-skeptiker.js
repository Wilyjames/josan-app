export const meta = {
  name: 'atelier-v3-skeptiker',
  description: 'Sceptiques sur la maquette complète v3 (six lentilles), puis correcteurs par fichier (disjoints), rendu et banc ; boucle jusqu\'à ce que rien ne reste',
  phases: [{ title: 'Zweifeln', detail: 'six lentilles sur tous les rendus' }, { title: 'Beheben', detail: 'un correcteur par fichier' }],
}
const V3 = '/home/user/josan-app/docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/v3'
const DATEIEN = args.dateien // [{datei, frames:[...]}]
const RUNDEN = args.runden || 2
const FUND = { type: 'object', properties: { linse: { type: 'string' }, funde: { type: 'array', items: { type: 'object', properties: { datei: { type: 'string' }, frame: { type: 'string' }, wo: { type: 'string' }, was: { type: 'string' }, wie: { type: 'string' }, schwere: { type: 'string', enum: ['nogo', 'stoerend', 'fein'] } }, required: ['datei', 'frame', 'wo', 'was', 'wie', 'schwere'] } }, urteil: { type: 'string' } }, required: ['linse', 'funde', 'urteil'] }
const FIX = { type: 'object', properties: { datei: { type: 'string' }, bancPropre: { type: 'boolean' }, behoben: { type: 'integer' }, abgelehnt: { type: 'array', items: { type: 'string' } }, notizen: { type: 'string' } }, required: ['datei', 'bancPropre', 'behoben', 'abgelehnt', 'notizen'] }
const alleFrames = DATEIEN.flatMap((d) => d.frames.map((f) => ({ datei: d.datei, frame: f })))
const LINSEN = [
  { id: 'regression-wortlaut', text: `RÉGRESSION ET WORTLAUT : pour chaque écran, compare avec l'app actuelle (${V3}/ref/app-heute-*.png selon l'écran) et le brief : tout geste, mot du menu, information, commande, analyse, onglet, filtre qui existe aujourd'hui doit être présent ou son déplacement doit être dit dans le LEITBILD. Mots exacts (n°60), allemand seul, « nicht gemessen » jamais 0, Josan dernier (556), carte MA rouge, cartes verticales, sept onglets MA, Früh/Spät/Nacht, onze commandes, treize analyses, Werkzeuge de semaine, les 18 Ressorts dans la barre avec Tutorial et le pied à trois lignes.`, frames: 'alle' },
  { id: 'auge-des-inhabers', text: `L'ŒIL DU PROPRIÉTAIRE : Wilfrid juge sur image : « somptueux », « haut de gamme », « une autre dimension », « travail parfait » ; il rejette le grossier, le mal aligné, le morose, le plat, le trop serré, le touffu, le trop espacé pour rien, les écritures coupées, l'éclatant. Cherche tout ce qui n'est pas au niveau de l'en-tête validé (${V3}/ref/validiert-ressort.png) ou qui est moins beau que le meilleur cadre de la maquette ; les hiérarchies molles ; l'or qui crie ou qui manque ; les sombres mal dessinés.`, frames: 'alle' },
  { id: 'kohaerenz', text: `COHÉRENCE ENTRE ÉCRANS : mêmes hauteurs de Kopfleiste (56), même anatomie de scène (tuile d'icône, sourcil, titre, phrase, chiffres, filet, tuiles ; tuile ouverte en or), mêmes rayons, mêmes graisses, même or, mêmes icônes pour le même mot (une icône = un sens partout : kit/ressorts.js), mêmes pastilles d'état, même Josan, même Daumenleiste, même MA-Kopf ; les chiffres identiques d'un écran à l'autre (12 Baustellen, 25 Schichten, 11/25, 15 unvollständig, compteurs de la barre 21 · 9 · 3 · 4 · 12 · 3 · 1 · 25 · 2 · 4 · 3 · 7) ; le sombre et le clair du même écran ont la même structure.`, frames: 'alle' },
  { id: 'telefon-tablet-ma', text: `TÉLÉPHONE, TABLETTE, MITARBEITER : à 390 px tout est pour des doigts (44 px), titre jamais coupé en milieu de mot, scène compacte lisible, grille à sept colonnes qui se lit (348), Tag-Leiste, Daumenleiste quatre cases + Mehr, J au-dessus de la barre, Josan en bas ; la tablette 1024 : rail 72 ou tiroir, scène pleine, sept colonnes ; l'app MA : Heute avec salutation puis carte rouge, « Jetzt zu tun », mini-semaine ; Plan avec « Deine Woche », cartes verticales, Notfall ; sept onglets, mots jamais tronqués ; rien de l'écran de bureau ne disparaît sans que le LEITBILD dise où il va.`, frames: 'telefon' },
  { id: 'lesbarkeit-a11y', text: `LISIBILITÉ ET ACCESSIBILITÉ : contraste (lis ${V3}/mess/*.json : kontrast, ueberlauf, ausserhalb, ziele, schrift, emoji, englisch doivent être vides), tailles ≥ 10 px pour tout ce qui se lit (9 px seulement pour une étiquette de rôle à chasse fixe), interlignes, chiffres tabulaires, focus dessiné sur au moins un élément, états survol/actif plausibles, hiérarchie en trois niveaux d'encre, rien qui dépend de la couleur seule (un mot ou un glyphe accompagne l'état), impression plausible (pas d'information portée par une ombre seule).`, frames: 'alle' },
  { id: 'haus-ingenieur', text: `INGÉNIEUR DE LA MAISON : ouvre les fichiers HTML : jetons seulement (aucun hexadécimal, aucun rgb(), aucune police autre qu'Inter, aucun emoji hors Kasten), structure CSS réalisable dans l'app réelle (grid/subgrid, sticky, pas de transform sur la grille, pas de z-index acrobatique, pas de JS de mise en page), classes et data-anker plausibles pour les bancs (leiste, josan, kasten, zentrale.<id>, zentrale.<id>.<view>), pièces communes dans bausteine.* et non recopiées, le cockpit incurvé intact et non doublé, sombre par jeton. Mesure aussi : la première case du Wochenplan visible à 1440×900 (erste Karte y ≤ 520), hauteur de la scène, largeur des colonnes de jour.`, frames: 'alle' },
]
const wahl = (l) => l.frames === 'telefon' ? alleFrames.filter((f) => /telefon|tablet|^ma-/.test(f.frame)) : alleFrames
const zweifeln = (l, runde) => agent(`Tu es SCEPTIQUE (lentille « ${l.id} », tour ${runde}) sur la maquette complète v3 de Josan Cockpit. ${l.text}

Lis ${V3}/BRIEF.md et ${V3}/LEITBILD.md. Les cadres à examiner (rendus réduits dans ${V3}/bilder/klein/<frame>.png ; fichiers dans ${V3}/<datei> ; mesures dans ${V3}/mess/) :
${wahl(l).map((f) => `- ${f.frame} (${f.datei})`).join('\n')}
Regarde chaque rendu réduit nommé (au plus ${Math.min(14, wahl(l).length)} images : si la liste est plus longue, prends d'abord les cadres clairs de bureau puis les téléphones, et dis dans urteil ceux que tu n'as pas regardés). Cherche les défauts avec rigueur ; chaque trouvaille dit le fichier, le cadre, l'élément, le défaut et la correction concrète. Ne signale rien que le brief impose déjà (par exemple la scène pleine) comme un défaut. Si tu ne trouves rien, dis-le : une liste vide est une réponse honnête.

RÉPONDS avec l'objet : linse ('${l.id}'), funde (liste), urteil (trois phrases : l'état général, ce qui est remarquable, ce qui manque).`, { label: `zweifeln:${l.id}:${runde}`, phase: 'Zweifeln', schema: FUND, effort: 'high' })
const beheben = (d, funde, runde) => agent(`Tu es le correcteur de ${V3}/${d.datei} (tour ${runde}) dans l'atelier v3 de Josan Cockpit. Les sceptiques ont trouvé ceci dans TON fichier (nogo et stoerend d'abord) :
${funde.map((f, i) => `${i + 1}. [${f.schwere}] ${f.frame} · ${f.wo} : ${f.was} → ${f.wie}`).join('\n')}

Lis ${V3}/BRIEF.md §9 (les règles) et ${V3}/LEITBILD.md. Les pièces communes sont dans ${V3}/bausteine.css / bausteine.js : si une correction les concerne, applique-la dans TON fichier par une règle plus spécifique (ne modifie pas bausteine.* : un autre correcteur pourrait le faire en même temps) et note-le dans notizen pour qu'on la remonte ensuite. Corrige, puis cd ${V3} && node kit/render.cjs ${d.datei} && node kit/messen.cjs ${d.datei} ; regarde tes rendus réduits ; jusqu'à « Tout est propre ». Refuse une correction seulement si elle contredit le brief ou le LEITBILD, et dis pourquoi.

RÉPONDS avec l'objet : datei ('${d.datei}'), bancPropre, behoben (nombre), abgelehnt (les trouvailles refusées, avec motif), notizen (ce qui a changé ; ce qui devrait remonter dans bausteine.*).`, { label: `beheben:${d.datei}:${runde}`, phase: 'Beheben', schema: FIX, effort: 'max' })

const protokoll = []
for (let runde = 1; runde <= RUNDEN; runde++) {
  const funde = (await parallel(LINSEN.map((l) => () => zweifeln(l, runde)))).filter(Boolean)
  const alle = funde.flatMap((f) => f.funde.map((x) => ({ ...x, linse: f.linse })))
  log(`Tour ${runde} : ${alle.length} trouvailles (${alle.filter((x) => x.schwere === 'nogo').length} nogo, ${alle.filter((x) => x.schwere === 'stoerend').length} stoerend)`)
  protokoll.push({ runde, urteile: funde.map((f) => `[${f.linse}] ${f.urteil}`), anzahl: alle.length })
  if (!alle.length) break
  const proDatei = DATEIEN.map((d) => ({ d, f: alle.filter((x) => x.datei === d.datei || d.frames.includes(x.frame)) })).filter((x) => x.f.length)
  const fixes = (await parallel(proDatei.map(({ d, f }) => () => beheben(d, f, runde)))).filter(Boolean)
  protokoll[protokoll.length - 1].fixes = fixes.map((x) => `${x.datei}: ${x.behoben} behoben, ${x.abgelehnt.length} abgelehnt, banc ${x.bancPropre ? 'propre' : 'SALE'} — ${x.notizen}`)
  protokoll[protokoll.length - 1].bausteineHinweise = fixes.map((x) => x.notizen).filter((n) => /bausteine/i.test(n))
}
return protokoll
