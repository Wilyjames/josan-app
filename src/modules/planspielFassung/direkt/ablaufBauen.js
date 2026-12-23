// PLANSPIEL-FASSUNG, DIRECT · Abläufe — ce que la page montre des Abläufe : le catalogue (700 ou 705), les 53 modèles, les dossiers en cours,
// leurs liens et les 437 suites. PUR : aucune lecture, aucune horloge (script d'origine : ausfuhr/f/ablauf.js, plus trois outils de f/f0.js).
/** Le bâtiment de la ville où travaille un profil. */
export const PROFIL_ORT = Object.freeze({ einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn', mitarbeiter: 'mitarbeiter', sakra: 'sakra' })
export const datumDe = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : null)
export const normId = (id) => String(id).replace(/[._]/g, '').toLowerCase()
const L = (x) => (Array.isArray(x) ? x : []), ohneZusatz = (n) => n.replace(/ \(Ergänzung zur Kette\)/, '')
const ortVon = (f) => (f === 'system' ? 'zwilling' : f === 'jedes' ? null : PROFIL_ORT[f] || null)
const erstesProfil = (s) => L(s.profile)[0] || null

/** Un dossier en cours, avec ses pas. */
export function laufendVon(p, objekt = { objekt: null, name: null }) {
  const f = p.frist, s = p.schritt, profil = erstesProfil(s)
  return { id: p.ablauf, name: objekt.name, art: 'läuft', gemessen: true, vorgang: p.id, schritt: s.position, von: s.von, seit: p.seit, zustand: p.zustand, motive: L(p.motive).map((x) => x.text),
    traeger: p.traeger ? { profil: p.traeger.key, text: p.traeger.text } : null,
    schritte: L(p.schritte).map((x) => ({ nr: x.nr, titel: x.titel, profil: erstesProfil(x), ort: PROFIL_ORT[erstesProfil(x)] || null, funktion: x.funktionName || null, stand: x.erledigt ? 'fertig' : x.nr === s.nr ? 'jetzt' : 'offen', frist: datumDe(x.frist), seit: datumDe(x.seit) })),
    objekt: objekt.objekt, seitDe: datumDe(p.seit), fristText: f ? f.text : null, frist: f ? datumDe(f.tag) : null, verzugWerktage: f && f.rest < 0 ? -f.rest : 0, ort: PROFIL_ORT[profil] || null, profil, jetzt: s.titel, endet: s.ende ? s.ende.text : null }
}

/** L'identifiant d'un dossier porte le début de l'uuid de ce qui l'a ouvert (« _xxxxxxxx_xxxx ») : le véhicule qui le contient, sinon rien. */
export const uuidTeil = (id) => { const m = /_([0-9a-f]{8})_([0-9a-f]{4})$/.exec(String(id)); return m ? `${m[1]}-${m[2]}` : null }
export function fahrzeugZu(id, fahrzeuge) {
  const k = uuidTeil(id), o = k && L(fahrzeuge).find((f) => L(f.enthaelt).some((x) => String(x).includes(k)))
  return o ? { objekt: o.id, name: o.name } : { objekt: null, name: null }
}

/** Les suites du catalogue (von → nach) avec leur domaine de trou, leur cercle, la paie et le mot de fin. */
export function folgenListe({ FOLGEN_ROH, FOLGEN_V8 }, { signale, lohn }) {
  const aus = new Map(), geld = new Set(lohn), paie = (a, b) => geld.has(a) || geld.has(b)
  for (const [von, l] of Object.entries(FOLGEN_ROH)) for (const [nach, , , kreis] of l) aus.set(`${von}|${nach}`, { von, nach, paie: paie(von, nach), kreis: !!kreis, luecke: null, signal: signale[von] || null })
  for (const [von, l] of Object.entries(FOLGEN_V8)) for (const [nach, , luecke] of l) { const k = `${von}|${nach}`; aus.set(k, { paie: paie(von, nach), kreis: false, signal: signale[von] || null, ...aus.get(k), von, nach, luecke }) }
  return [...aus.values()]
}

/** `stufen` / `deckel` : { id: nombre } ; null = pas lu (dit dans `nichtGelesen`, aucune Stufe affichée). `wort` : un nom du catalogue → sa phrase lisible (heute/worte.js). */
export function ablaeufeBauen({ KH, ABL, stufen, deckel, folgen, fahrzeuge, profilName, jetzt, heute, kw, nichtGelesen = [], wort = (t) => t }) {
  const A = KH.ablaeufe, ix = new Map(A.map((a, i) => [a.id, i])), bereiche = {}
  for (const a of A) (bereiche[a.bereich] ||= { name: a.bereichName, zahl: 0 }).zahl++
  const katalog = A.map((a, i) => {
    const o = { i, id: a.id, n: wort(a.name), b: a.bereich, s: a.schritte.map((s) => (s.macht && s.macht !== s.funktion ? [wort(s.titel), s.funktion, s.macht] : [wort(s.titel), s.funktion])) }, f = L(a.folgt).map((x) => ix.get(x)).filter((x) => x != null)
    if (f.length) o.f = f; if (a.lohn) o.l = 1; if (stufen && stufen[a.id] != null) o.st = stufen[a.id]; if (deckel && deckel[a.id] != null) o.dk = deckel[a.id]
    return o
  })
  const modelle = ABL.modelle.map((m) => ({ id: m.id, name: wort(ohneZusatz(m.name)), platz: m.ort ? { zeile: m.ort.zeileLabel, bahnhof: m.ort.glied ? 'g' + m.ort.glied : null, bruecke: m.ort.bedingung ? 'bed.' + m.ort.bedingung : null } : null,
    schritte: m.schritte.map((s) => ({ nr: s.nr, titel: wort(s.titel), profil: erstesProfil(s), ort: s.lohn ? 'lohn' : PROFIL_ORT[erstesProfil(s)] || null, funktion: s.funktionName || null, frist: s.frist == null ? null : s.frist === 0 ? 'am selben Tag' : `${s.frist} ${s.frist === 1 ? 'Werktag' : 'Werktage'}`, endet: s.ende ? s.ende.text : null,
      stufe: s.niveau ? s.niveau.wert : null, grenze: s.niveau ? s.niveau.max : null, stufeText: s.niveau ? s.niveau.text : null, lohn: s.lohn || undefined })), laufend: L(ABL.punkte).filter((p) => p.ablauf === m.id).length }))
  // « nicht gelesen » : pas de dossiers lus = null, jamais une liste vide
  const laufend = ABL.punkte ? ABL.punkte.map((p) => { const o = laufendVon(p, fahrzeugZu(p.id, fahrzeuge)); return { ...o, jetzt: wort(o.jetzt), schritte: o.schritte.map((x) => ({ ...x, titel: wort(x.titel) })) } }) : null
  const mName = new Map(modelle.map((m) => [m.id, m.name])), ART = { startet: 'startet einen Ablauf', meldet: 'meldet an einen Ablauf', ergaenzt: 'ergänzt eine Kette' }
  const links = ABL.links.map((x) => { const s = String(x.von || ''), i = s.indexOf(':'), nach = String(x.nach || '').split(':').pop(); return { id: x.id, art: x.art, artText: ART[x.art] || x.art, vonArt: i < 0 ? 'ablauf' : s.slice(0, i), von: x.text, vonAblauf: x.vonAblauf || null, nach, nachName: mName.get(nach) || null, wenn: x.wenn, stand: x.stand } })
  const kant = new Map(), einzeln = []
  for (const x of folgen) {
    const von = ix.get(x.von), nach = ix.get(x.nach); if (von == null || nach == null) continue
    const v = ortVon((A[von].schritte.at(-1) || {}).funktion) || 'alle', n = ortVon((A[nach].schritte[0] || {}).funktion) || 'alle', k = `${v}→${n}`, e = kant.get(k) || { von: v, nach: n, zahl: 0, luecke: 0, kreis: 0, lohn: 0, bsp: [] }
    e.zahl++; if (x.luecke) e.luecke++; if (x.kreis) e.kreis++; if (x.paie) e.lohn++; if (e.bsp.length < 5) e.bsp.push([von, nach])
    kant.set(k, e); einzeln.push([von, nach, x.signal, x.luecke ? 1 : 0])
  }
  const ABLAEUFE = { stand: new Date(jetzt).toISOString(), heute, kw: `KW ${kw}`,
    zahlen: { katalog: A.length, bereiche: Object.keys(bereiche).length, schritte: A.reduce((n, a) => n + a.schritte.length, 0), modelle: modelle.length, laufend: laufend ? laufend.length : null, links: links.length, folgen: folgen.length },
    felder: { katalog: { i: 'Nummer', id: 'Schlüssel der App', n: 'Name', b: 'Bereich', s: 'Schritte [Titel, Profil, wer es macht, wenn dort System oder Jedes Profil steht]', f: 'löst aus (Nummern)', l: 'Lohn, geschlossen', st: 'eingestellte Stufe', dk: 'Obergrenze der Stufe' }, folgen: '[von, nach, Text des Signals, Lücke]' },
    profilOrt: Object.fromEntries([...Object.keys(PROFIL_ORT), 'system', 'jedes'].map((f) => [f, { name: f === 'system' ? 'Zwilling / System' : f === 'jedes' ? 'Jedes Profil' : f === 'mitarbeiter' ? 'Mitarbeiter' : profilName(f), ort: ortVon(f) }])),
    bereiche, laufend, modelle, links, folgenJeWeg: [...kant.values()].sort((a, b) => b.zahl - a.zahl), folgen: einzeln, katalog, ...(nichtGelesen.length ? { nichtGelesen } : {}) }
  return { ABLAEUFE, KHN: new Map(A.map((a, i) => [normId(a.id), i])) }
}
