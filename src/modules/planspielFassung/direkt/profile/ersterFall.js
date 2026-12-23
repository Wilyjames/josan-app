// PLANSPIEL-FASSUNG, DIRECT : avec quel cas un profil commence. Une règle, plus de liste choisie à la main. PUR.
//
// La liste d'un profil = les cas ouverts où il est dans la partie (il en répond, une suite l'atteint chez lui, ou un pas de l'Ablauf est à lui), comme la page la montre.
// Son premier cas, dans l'ordre : 1. il en répond lui-même ; 2. rouge avant jaune ; 3. à faire aujourd'hui ou demain ; 4. le plus d'heures en jeu ; 5. l'échéance la plus proche ;
// 6. l'ordre des cas. La paie ne commence avec aucun cas : elle est fermée. Un profil sans cas : null (la page le dit), jamais le cas d'un autre.
const L = (x) => (Array.isArray(x) ? x : [])
/** Les codes de la page, dans l'ordre où elle montre les 17 profils ; le premier ouvre la page. */
export const CODES = Object.freeze([['chefin', 'gf'], ['teamleiter', 'tl'], ['master', 'ad'], ['einsatzleiter', 'el'], ['lohn', 'lo'], ['verwaltung', 'vw'], ['lnb', 'ln'], ['projektmanager', 'pm'], ['kraftstoff', 'kr'], ['fuhrpark', 'fp'], ['material', 'ma'], ['unterkunft', 'uk'], ['fahrgemeinschaft', 'fg'], ['qm', 'qm'], ['statistiker', 'st'], ['mitarbeiter', 'mi'], ['sakra', 'sa']])
const CODE = Object.fromEntries(CODES)
/** La maison où une suite arrive → le profil qui y travaille. */
const HAUS = { einsatzleitung: 'el', wochenplan: 'el', mitarbeiter: 'mi', sakra: 'sa', berichte: 'ln', projektmanager: 'pm', projekte: 'pm', teamleiter: 'tl', antraege: 'tl', fuhrpark: 'fp', fahrgemeinschaft: 'fg', kraftstoff: 'kr', unterkunft: 'uk', material: 'ma', verwaltung: 'vw', qm: 'qm', finanzen: 'st', statistiker: 'st', chefin: 'gf', administrator: 'ad', lohn: 'lo' }
// les deux mots rouges de la page (daten.mjs), et ceux qui veulent dire « réglé »
const ROT = new Set(['blockiert', 'nein'])
const ZU = new Set(['geschlossen', 'erledigt', 'ok', 'ja'])

/** « 22.12.2026, 06:00 Uhr » ou « 2026-12-22 » → « 2026-12-22 06:00 » ; illisible : null. */
export function fristLesen(t) {
  const s = String(t || ''), a = /(\d\d)\.(\d\d)\.(\d{4})(?:,? *(\d\d:\d\d))?/.exec(s), b = /^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d))?/.exec(s)
  return a ? `${a[3]}-${a[2]}-${a[1]} ${a[4] || '23:59'}` : b ? `${b[1]} ${b[2] || '23:59'}` : null
}
/** Les profils (codes) qui sont dans la partie ; la direction voit tout. */
export function beteiligt(f) {
  return new Set(['gf', CODE[f.zustaendig], ...L(f.folgen).map((x) => HAUS[x.ort]), ...L(f.ablauf && f.ablauf.schritte).map((x) => CODE[x.profil])].filter(Boolean))
}
/** @returns [[code, numéro du cas | null], …] : la forme de Z_profil.liste */
export function ersteFaelle(faelle, heute) {
  const morgen = new Date(Date.parse(heute + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10)
  const l = L(faelle).filter((f) => f && f.id && !ZU.has(f.zustand) && f.zustaendig !== 'lohn').map((f, i) => { const frist = fristLesen(f.frist), tag = frist && frist.slice(0, 10); return { f, i, bei: beteiligt(f), frist: frist || '9999', nah: tag === heute || tag === morgen, std: typeof f.stunden === 'number' ? f.stunden : 0 } })
  return CODES.map(([, c]) => {
    if (c === 'lo') return [c, null]
    const eigen = (x) => CODE[x.f.zustaendig] === c
    const [erster] = l.filter((x) => x.bei.has(c)).sort((a, b) => eigen(b) - eigen(a) || ROT.has(b.f.zustand) - ROT.has(a.f.zustand) || b.nah - a.nah || b.std - a.std || a.frist.localeCompare(b.frist) || a.i - b.i)
    return [c, erster ? erster.f.id : null]
  })
}
