// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · Teil « sakra » (script d'origine : ausfuhr/s7.js) — les maisons Sakra et Unterkunft.
//  Livre SAKRA = { sakra, unterkunft }, la forme de sakra.json (le Bauer `haeuser` la lit telle quelle).
//
//  LA RÈGLE DE L'UNTERKUNFT. L'intérieur de l'app ne montre que les maisons et leurs lits ; une décision « Unterkunft » sans maison
//  saisie n'y paraissait nulle part. Ici les trois sources se complètent :
//   · les maisons, lits, réservations, problèmes et contrats : le modèle de l'app, inchangé, rangé dans les six pièces ;
//   · les décisions (unterkunft_entscheidungen) et les candidats ajoutés à la main (unterkunft_kandidaten) ;
//   · le besoin de la semaine : `ukBedarf`, la règle de l'écran « Bedarf », sans seconde règle.
//  ÉCARTS VOULUS avec s7.js : une décision « fahrt » n'est pas un lit et une décision « offen » n'est pas tranchée ; un séjour à
//  venir n'est pas « vorbei » ; un séjour sans fin court encore ; « aucune maison saisie » se lit, ne se suppose pas ; l'identifiant
//  est celui de la décision, pas sa place dans la liste. Jamais un montant, une adresse, ni le nom d'une offre externe.
//  LE GRUND (C2-ANSCHLUSS-MITTEL, 23.12.) : la raison d'une décision (champ `notiz`) et celle d'un retrait sont des textes libres, fermés à tous les
//  profils : la carte dit seulement qu'un Grund est inscrit ou non. Aucune raison choisie dans une liste n'est gardée avec la décision.
// ============================================================
import { magasin } from '../schluessel.js'
import { innenLeser } from '../hilfe/innenLauf.js'
import { bettDeckt } from '../faelle/bettDeckt.js'
import { serverZu } from '../../../planspiel1215/host/serverSicht1223.js'
import { freiText } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/_hilfeW2.js'
import { wegWort } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/_weg1223.js'
import { UNTERKUNFT_SCHRITTE, SCHRITT_MIT_ANGEBOT, schrittVon } from '../../../unterkunft/entscheidung.js'

export const STUFEN = Object.freeze([['bedarf', 'Bedarf klären', 'Wer braucht für welche Nacht ein Bett?'], ['zuweisen', 'Bett zuweisen', 'Wer ein Bett braucht, und welches Bett frei ist.'], ['bewohnt', 'Bewohnt', 'Wer heute Nacht untergebracht ist.'], ['bestaetigen', 'Aufenthalt bestätigen', 'Wer wirklich da war.'], ['problem', 'Problem klären', 'Doppelt belegt, zurückgenommen oder nicht erreichbar.'], ['auszug', 'Auszug', 'Der Aufenthalt ist vorbei.']].map(([id, name, text]) => ({ id, name, text, leer: 'Hier wartet nichts.' })))
/** Les sources dont vit chaque pièce : une pièce vide dit d'abord ce qu'elle n'a pas pu lire. */
const HAUS = 'Häuser und Betten', FALL = 'Entscheidungen zur Unterkunft'
const QUELLEN = { bedarf: [HAUS, FALL, 'Kandidaten für eine Unterkunft', 'Bedarf der Woche'], zuweisen: [HAUS, FALL], bewohnt: [HAUS, FALL], bestaetigen: [HAUS], problem: [HAUS, FALL], auszug: [HAUS, FALL] }
/** Les pièces du modèle de l'app dont le nom diffère. */
const RAUM = { klaeren: 'problem' }

const L = (x) => (Array.isArray(x) ? x : [])
const txt = (x) => String(x ?? '').trim()
const D = (x) => { if (typeof x !== 'string') return x || {}; try { return JSON.parse(x) || {} } catch { return {} } }
const iso = (x) => (/^\d{4}-\d\d-\d\d/.exec(txt(x)) || [''])[0]
const tt = (d) => { const [j, m, t] = iso(d).split('-'); return t ? `${t}.${m}.${j}` : '' }
const norm = (x) => txt(x).toLowerCase().replace(/\s+/g, ' ')
/** « von Name », sans e-mail ni téléphone ; rien si personne n'est inscrit. */
const von_ = (x) => { const n = freiText(x, 60); return n && !/Kontakt ausgelassen/.test(n) ? ' von ' + n : '' }
const mehr = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`
const jetzt = (von, bis, tag) => !!von && von <= tag && (!bis || bis >= tag)

/** Une ligne de table (décision ou candidat) en clair ; la colonne d'abord, l'entrée ensuite. */
function zeile(x) {
  const d = D(x.daten)
  return { id: txt(x.id || d.id), d, ma: txt(x.mitarbeiter_id || d.mitarbeiterId), name: txt(d.mitarbeiterName), baustelle: txt(x.baustelle || d.baustelle), von: iso(x.von || d.von), bis: iso(x.bis || d.bis), wahl: txt(x.wahl || d.wahl), zurueck: x.zurueckgenommen === true || d.zurueckgenommen === true, entfernt: x.entfernt === true || d.entfernt === true }
}
const selbe = (a, b) => (!!a.ma && a.ma === b.ma) || (!!a.name && norm(a.name) === norm(b.name))
const trifft = (a, b) => selbe(a, b) && norm(a.baustelle) === norm(b.baustelle) && a.von <= (b.bis || '9999') && b.von <= (a.bis || '9999')

/**
 * La maison Unterkunft, PURE. Une source `null` n'a pas pu être lue : elle est nommée, jamais comptée zéro.
 * @param {object} o  heute ; entscheidungen, kandidaten : lignes des tables ; haus : modell1222 de l'app ; haeuser : liste des Unterkünfte ;
 *                    bedarf : ukBedarf(…) de la semaine ; wege : distances par personne (innenWege1223.js) ; verdeckt : ce profil n'a pas le droit d'ouvrir la maison Unterkunft
 */
export function unterkunftHaus({ heute, entscheidungen = null, kandidaten = null, haus = null, haeuser = null, bedarf = null, wege = null, verdeckt = false }) {
  const nichtGelesen = [], hinweise = [], objekte = []
  const fehlt = (x, name) => { if (x == null) nichtGelesen.push(`${name}: nicht gelesen`) }
  fehlt(entscheidungen, 'Entscheidungen zur Unterkunft'); fehlt(kandidaten, 'Kandidaten für eine Unterkunft'); fehlt(haeuser, 'Unterkünfte'); fehlt(bedarf, 'Bedarf der Woche')
  if (!haus) nichtGelesen.push(verdeckt ? `${HAUS}: für dein Profil nicht sichtbar` : `${HAUS}: nicht gelesen`)
  for (const x of L(haus && haus.nichtGelesen)) nichtGelesen.push(typeof x === 'string' ? x : txt(x && (x.text || x.name)))

  // JUMEAU-2 25.12 : ein Aufenthalt, der erst beginnt, hat sein Bett schon, wenn eine Belegung alle seine Tage deckt (vorher « kein Bett dafür eingetragen »)
  const deckt = (e) => bettDeckt(haeuser, e)
  const keinHaus = Array.isArray(haeuser) && haeuser.length === 0
  const imBett = L(haeuser).flatMap((u) => L(u && u.belegungen).filter((b) => b && !/storn/i.test(txt(b.status)) && jetzt(iso(b.von), iso(b.bis), heute)).map((b) => ({ ma: txt(b.maId), name: txt(b.name) })))
  // l'écran « Bedarf » juge chaque personne avec son adresse : sa réponse remplace les suppositions du modèle, sinon la même personne compte deux fois
  const vermutet = (o) => bedarf != null && /^ohne(bett|haus):/.test(txt(o.id))
  if (haus) for (const o of L(haus.objekte)) if (!vermutet(o)) objekte.push(RAUM[o.stufe] ? { ...o, stufe: RAUM[o.stufe] } : o)

  // 1 · les décisions, la plus récente d'abord
  const E = L(entscheidungen).map(zeile).filter((e) => e.von).sort((a, b) => b.von.localeCompare(a.von) || a.id.localeCompare(b.id)), leben = E.filter((e) => !e.zurueck)
  const gilt = leben.filter((e) => e.wahl === 'unterkunft' || e.wahl === 'fahrt'), untergebracht = []
  let fahrt = 0, offenVorbei = 0, schonBett = 0
  const ZU = 'für dein Profil nicht freigegeben', ohneKarte = []   // les décisions sans carte à elles gardent leur raison dans une seule carte
  const hatGrund = (x) => txt(x) !== '', nenne = (e, was) => { if (!verdeckt && hatGrund(e.d.notiz)) ohneKarte.push({ id: 'g:' + e.id, name: `${e.name || 'Name nicht eingetragen'}, ${e.baustelle || 'Baustelle nicht eingetragen'} ab ${tt(e.von)}: ${was}, Grund eingetragen`, zustand: 'ohne' }) }
  for (const e of E) {
    const { d, von, bis } = e, vorbei = !!bis && bis < heute, schritt = schrittVon(d), nun = !e.zurueck && jetzt(von, bis, heute) && schritt !== 'beendet', ende = !e.zurueck && (vorbei || schritt === 'beendet')
    if (e.wahl === 'fahrt') { if (!e.zurueck && !vorbei) fahrt++; nenne(e, e.zurueck ? 'Fahrt zurückgenommen' : 'Fahrt statt Bett'); continue }
    const offen = e.wahl === 'offen'
    if (offen && (vorbei || e.zurueck)) { if (!e.zurueck) offenVorbei++; nenne(e, e.zurueck ? 'zurückgenommen' : 'nicht entschieden'); continue }
    if (!offen && !ende && !e.zurueck && ((nun && imBett.some((b) => selbe(b, e))) || (!nun && deckt(e)))) { schonBett++; nenne(e, 'Bett eingetragen'); continue }   // son lit est déjà dans la pièce : une personne, une seule fois
    const ohneAngebot = !offen && UNTERKUNFT_SCHRITTE.indexOf(schritt) < UNTERKUNFT_SCHRITTE.indexOf(SCHRITT_MIT_ANGEBOT)
    const stufe = e.zurueck ? 'problem' : ende ? 'auszug' : offen ? 'bedarf' : nun && !ohneAngebot ? 'bewohnt' : 'zuweisen'
    const zustand = e.zurueck ? 'ohne' : ende ? 'ok' : nun && ohneAngebot ? 'blockiert' : 'offen'
    if (stufe === 'bewohnt') untergebracht.push(e)
    const bett = d.unterkunftId ? 'Ein Haus ist gewählt, das Bett ist noch nicht eingetragen.' : keinHaus ? 'In der App ist kein Haus und kein Bett dafür erfasst.' : 'In der App ist kein Bett dafür eingetragen.'
    const grund = e.zurueck ? 'Die Entscheidung wurde zurückgenommen.' : ende ? 'Der Aufenthalt ist vorbei.' : offen ? 'Ob ein Bett gebraucht wird, ist noch nicht entschieden.'
      : ohneAngebot ? `Der Bedarf ist bestätigt, eine Unterkunft ist noch nicht gefunden.${nun ? '' : ` Der Aufenthalt beginnt am ${tt(von)}.`}` : nun ? `Unterkunft ist entschieden. ${bett}` : `Der Aufenthalt beginnt am ${tt(von)}. ${bett}`
    const wach = !e.zurueck && !ende, zeit = `${tt(von)} bis ${tt(bis) || 'offen'}`
    objekte.push({
      id: 'unterkunft:' + e.id, art: 'person', name: e.name || 'Name nicht eingetragen', unter: `${e.baustelle} · ${zeit}`, stufe, zustand, grund, verantwortlich: 'Unterkunft',
      frist: wach ? (nun && !ohneAngebot ? tt(bis) || null : tt(nun ? heute : von)) : null, stunden: null,
      bedingungen: [{ id: 'e', name: offen ? 'Entscheidung: noch offen' : 'Entscheidung: Unterkunft', zustand: e.zurueck ? 'ohne' : offen ? 'offen' : 'ok' }, { id: 'n', name: 'Nachtschicht: ' + (d.nachtSchicht == null ? 'nicht eingetragen' : d.nachtSchicht ? 'ja' : 'nein'), zustand: 'ohne' }, { id: 'b', name: 'Haus und Bett erfasst: nein', zustand: wach ? 'offen' : 'ohne' },
        { id: 'w', name: verdeckt ? `Grund für das Bett: ${ZU}` : hatGrund(d.notiz) ? 'Grund für das Bett eingetragen, zu lesen im Modul Unterkunft' : 'Grund für das Bett nicht eingetragen', zustand: 'ohne' },
        ...(verdeckt ? [] : [d.signalStark === true && { id: 's', name: 'Die App hat hier ein Bett empfohlen', zustand: 'ohne' }, !offen && { id: 'g', name: d.gebucht == null ? 'Buchung nicht eingetragen' : d.gebucht ? 'Gebucht: ja' : 'Gebucht: nein', zustand: 'ohne' }, Number(d.naechte) > 0 && { id: 'z', name: mehr(Number(d.naechte), 'Nacht', 'Nächte'), zustand: 'ohne' }].filter(Boolean)),
        ...(e.zurueck ? [{ id: 'r', name: verdeckt ? `Grund der Rücknahme: ${ZU}` : `Zurückgenommen${tt(d.ruecknahmeAm) ? ' am ' + tt(d.ruecknahmeAm) : ''}${von_(d.ruecknahmeVon)}, ${hatGrund(d.ruecknahmeGrund) ? 'Grund eingetragen' : 'Grund nicht eingetragen'}`, zustand: 'ohne' }] : [])],
      fuenf: { geplant: `${zeit}, ${e.baustelle}`, getan: offen ? 'Der Fall ist angelegt.' : d.entschiedenAm ? 'Entschieden am ' + tt(d.entschiedenAm) + von_(d.entschiedenVon) : 'Entschieden.', beweise: 'Eintrag in der App.', fehlt: !wach ? 'Nichts.' : offen ? 'Die Entscheidung.' : 'Haus und Bett.', geste: !wach ? 'Nichts zu tun.' : offen ? 'Unterkunft entscheiden' : 'Bett zuweisen' },
      links: [e.baustelle && 'baustelle:' + e.baustelle, e.ma && 'mitarbeiter:' + e.ma].filter(Boolean), gesten: !wach ? [] : offen ? [{ name: 'Unterkunft entscheiden' }] : [{ name: 'Bett zuweisen' }, { name: 'Belegung ändern' }],
    })
  }

  // aucune maison dans l'app : ce qu'il faut saisir, où, et ce que cela change
  if (keinHaus && !verdeckt) objekte.push({
    id: 'erfassen:haus', art: 'bett', name: 'Noch kein Haus und kein Bett eingetragen', stufe: 'zuweisen', zustand: 'ohne', grund: untergebracht.length ? `${mehr(untergebracht.length, 'Person ist', 'Personen sind')} heute untergebracht, das Haus dazu fehlt in der App.` : 'In der App ist noch keine Unterkunft angelegt.', verantwortlich: 'Unterkunft', frist: null, stunden: null,
    bedingungen: [{ id: 'was', name: 'Im Bildschirm Unterkunft Haus, Zahl der Betten, Preis und Vertragszeit eintragen', zustand: 'ohne' }, { id: 'danach', name: 'Danach kannst du jeder Person ein Bett zuweisen und siehst, welche Nacht noch frei ist', zustand: 'ohne' }],
    fuenf: { geplant: 'Jede Person hat für jede Nacht ein Bett.', getan: 'Noch kein Haus angelegt.', beweise: 'Kein Eintrag in der App.', fehlt: 'Das erste Haus mit seinen Betten.', geste: 'Neue Unterkunft anlegen (mit Vertrag)' }, links: [], gesten: [{ name: 'Neue Unterkunft anlegen (mit Vertrag)' }],
  })
  if (ohneKarte.length) objekte.push({
    id: 'bestand:unterkunftgrund', art: 'dokument', name: `${mehr(ohneKarte.length, 'weitere Entscheidung', 'weitere Entscheidungen')} mit Grund`, stufe: 'auszug', zustand: 'ohne', grund: 'Entscheidungen zur Unterkunft, für die kein Bett mehr zu suchen ist.', verantwortlich: 'Unterkunft', frist: null, stunden: null,
    bedingungen: ohneKarte, fuenf: { geplant: 'Jede Entscheidung hat einen Grund.', getan: 'Der Grund ist eingetragen.', beweise: 'Eintrag in der App.', fehlt: 'Nichts.', geste: 'Nichts zu tun.' }, links: [], gesten: [],
  })

  // 2 · le besoin de la semaine : les personnes de l'écran « Bedarf » pour qui rien n'est encore tranché
  const W = L(bedarf && bedarf.personen).filter((p) => p.status === 'offen' || p.status === 'pruefen').map((p) => ({ p, ma: txt(p.maId), name: txt(p.name), baustelle: txt(p.baustelle), tage: L(p.tage).filter((t) => t >= heute), von: iso(p.von), bis: iso(p.bis) }))
  const amEnde = W.filter((w) => !w.tage.length), kuenftig = W.filter((w) => w.tage.length), wartet = kuenftig.filter((w) => !gilt.some((e) => trifft(w, e))), offenE = leben.filter((e) => e.wahl === 'offen')
  const weg = (w) => { const z = Array.isArray(wege) ? wege.find((x) => x && txt(x.ma) === w.ma) : null; return Array.isArray(wege) ? `Weg zur Baustelle: ${wegWort(z && z.wege, w.baustelle)}` : 'Weg zur Baustelle nicht gelesen' }
  for (const w of wartet) {
    if (offenE.some((e) => trifft(w, e))) continue
    const { p } = w, pruefen = p.status === 'pruefen', naechte = mehr(w.tage.length, 'Nacht', 'Nächte')
    objekte.push({
      id: `bedarf:${w.ma || norm(w.name)}:${w.baustelle}`, art: 'person', name: w.name, unter: `${w.baustelle} · ${txt(p.tageText)}`, stufe: 'bedarf', zustand: !pruefen && w.tage[0] === heute ? 'blockiert' : 'offen',
      grund: pruefen ? `Ob ein Bett nötig ist, lässt sich nicht sagen. Es fehlt: ${L(p.fehlt).join(', ') || 'eine Adresse'}.` : `Die Baustelle ist weit weg, und für ${naechte} ist kein Bett eingetragen.`, verantwortlich: 'Unterkunft', frist: tt(w.tage[0]), stunden: null,
      bedingungen: [{ id: 'schicht', name: 'Schicht eingeplant', zustand: 'ok' }, { id: 'adresse', name: pruefen ? 'Adresse fehlt' : 'Adressen bekannt', zustand: pruefen ? 'offen' : 'ok' }, { id: 'b', name: 'Bett eingetragen: nein', zustand: 'offen' }, ...(verdeckt ? [] : [{ id: 'weg', name: weg(w), zustand: 'ohne' }])],
      fuenf: { geplant: `${mehr(L(p.tage).length, 'Schichttag', 'Schichttage')} auf ${w.baustelle}: ${txt(p.tageText)}`, getan: 'Noch nichts entschieden.', beweise: 'Der Wochenplan.', fehlt: pruefen ? L(p.fehlt).join(', ') || 'Eine Adresse.' : 'Die Entscheidung und ein Bett.', geste: pruefen ? 'Adresse ergänzen' : 'Unterkunft entscheiden' },
      links: ['baustelle:' + w.baustelle, w.ma && 'mitarbeiter:' + w.ma].filter(Boolean), gesten: pruefen ? [{ name: 'Adresse ergänzen' }] : [{ name: 'Unterkunft entscheiden' }, { name: 'Bett zuweisen' }],
    })
  }

  // d'où vient le candidat : l'examen automatique (sa raison est calculée par une règle, elle se dit ; un montant n'en sort pas) ou une personne (son Grund est un texte libre)
  const herkunft = (d) => {
    const auto = d.quelle === 'automatisch', am = tt(d.angelegtAm), warum = auto ? txt(d.grund).split(' · ').filter((x) => x && !/€|EUR/.test(x)).map((x) => freiText(x.replace(/≥/g, 'über'))).filter(Boolean).join(', ') : ''
    return [{ id: 'q', name: auto ? `Von der App vorgeschlagen${am ? ' am ' + am : ''}` : `Von Hand eingetragen${am ? ' am ' + am : ''}${von_(d.angelegtVon)}`, zustand: 'ohne' }, { id: 'w', name: auto ? (warum ? 'Warum: ' + warum : 'Grund nicht eingetragen') : hatGrund(d.grund) ? 'Grund eingetragen, zu lesen im Modul Unterkunft' : 'Grund nicht eingetragen', zustand: 'ohne' }]
  }
  // 3 · les candidats ajoutés à la main, encore à venir, sans décision et pas déjà nommés par le plan
  for (const k of L(kandidaten).map(zeile).filter((x) => x.von && !x.entfernt && (x.bis || x.von) >= heute).sort((a, b) => a.von.localeCompare(b.von) || a.id.localeCompare(b.id))) {
    if (leben.some((e) => trifft(k, e)) || wartet.some((w) => trifft(k, w))) continue
    objekte.push({
      id: 'kandidat:' + k.id, art: 'person', name: k.name || 'Name nicht eingetragen', unter: `${k.baustelle} · ${tt(k.von)} bis ${tt(k.bis) || 'offen'}`, stufe: 'bedarf', zustand: 'offen', grund: 'Als Kandidat eingetragen, noch nicht entschieden.', verantwortlich: 'Unterkunft', frist: tt(k.von > heute ? k.von : heute), stunden: null,
      bedingungen: [{ id: 'e', name: 'Entscheidung: noch offen', zustand: 'offen' }, ...(verdeckt ? [] : herkunft(k.d))], fuenf: { geplant: `${tt(k.von)} bis ${tt(k.bis) || 'offen'}, ${k.baustelle}`, getan: 'Als Kandidat eingetragen.', beweise: 'Eintrag in der App.', fehlt: 'Die Entscheidung.', geste: 'Unterkunft entscheiden' },
      links: [k.baustelle && 'baustelle:' + k.baustelle, k.ma && 'mitarbeiter:' + k.ma].filter(Boolean), gesten: [{ name: 'Unterkunft entscheiden' }],
    })
  }

  // la réponse : des têtes, chacune une fois ; ce qui n'a pas été lu ne devient pas un zéro
  const koepfe = []; for (const p of [...imBett, ...untergebracht]) if (!koepfe.some((q) => selbe(p, q))) koepfe.push(p)
  const n = koepfe.length, m = new Set(objekte.filter((o) => o.stufe === 'bedarf' && o.art === 'person').map((o) => L(o.links).find((x) => /^mitarbeiter:/.test(x)) || norm(o.name))).size
  const antwort = !haus ? (verdeckt ? 'Wer heute untergebracht ist, ist für dein Profil nicht sichtbar.' : 'Wer heute untergebracht ist, wurde nicht vollständig gelesen.') : entscheidungen == null || haeuser == null ? 'Wer heute untergebracht ist, wurde nicht vollständig gelesen.'
    : `${n === 0 ? 'Heute ist niemand' : n === 1 ? '1 Person ist heute' : `${n} Personen sind heute`} untergebracht.${m ? ` Bei ${mehr(m, 'Person', 'Personen')} ist der Bedarf zu klären.` : ''}${keinHaus ? ' Häuser und Betten sind in der App noch nicht erfasst.' : ''}`
  if (keinHaus) hinweise.push('In der App ist noch kein Haus, kein Zimmer und kein Bett angelegt.')
  if (W.length && bedarf.summe) { const s = bedarf.summe, schon = kuenftig.length - wartet.length; hinweise.push(`Der Bildschirm „Bedarf“ zählt diese Woche ${s.offen} offen und ${s.pruefen} mit fehlender Adresse${schon || amEnde.length ? `; davon sind ${[schon && `${schon} schon entschieden`, amEnde.length && `${amEnde.length} schon vorbei`].filter(Boolean).join(' und ')}` : ''}.`) }
  if (schonBett) hinweise.push(`${mehr(schonBett, 'Entscheidung hat', 'Entscheidungen haben')} schon ein eingetragenes Bett.`)
  if (fahrt) hinweise.push(`${mehr(fahrt, 'Entscheidung lautet', 'Entscheidungen lauten')} „täglich fahren“, dort wird kein Bett gebraucht.`)
  if (offenVorbei) hinweise.push(`${mehr(offenVorbei, 'Fall ist', 'Fälle sind')} ohne Entscheidung abgelaufen.`)
  const offen = { [HAUS]: !haus, [FALL]: entscheidungen == null, 'Kandidaten für eine Unterkunft': kandidaten == null, 'Bedarf der Woche': bedarf == null }
  const vomHaus = new Map(L(haus && haus.achse && haus.achse.stufen).filter((x) => x && /nicht gelesen/.test(txt(x.leer))).map((x) => [RAUM[x.id] || x.id, txt(x.leer)]))
  const leerVon = (id) => {
    if (objekte.some((o) => o.stufe === id)) return null
    const zu = verdeckt && !haus && QUELLEN[id].includes(HAUS), nicht = QUELLEN[id].filter((n) => offen[n] && !(zu && n === HAUS))
    return [zu && `${HAUS}: für dein Profil nicht sichtbar.`, nicht.length && `${nicht.join(', ')}: nicht gelesen.`].filter(Boolean).join(' ') || vomHaus.get(id) || null
  }
  return { frage: 'Hat jede Nacht ein Bett?', antwort, achse: { stufen: STUFEN.map((x) => ({ ...x, leer: leerVon(x.id) || x.leer })) }, objekte, inhalte: [], hinweise, ...(nichtGelesen.length ? { nichtGelesen: [...new Set(nichtGelesen.filter(Boolean))] } : {}) }
}

/** Une source : sa valeur, ou null si la lecture est tombée. L'app rend une liste vide quand le serveur ne répond pas : on demande donc l'échec. */
const sicher = async (fn) => { try { return await fn() } catch { return null } }
async function register(schluessel, fn) {
  const [st, lf] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/leseFehler.js')])
  return sicher(async () => { const v = await fn(); return lf.leseFehlerFuer(schluessel) || !st.frischGelesen(schluessel) ? null : v })
}

export const teil = {
  name: 'sakra', behaelt: true, braucht: ['Q', 'I', 'IQ'], liefert: ['SAKRA'],
  tabellen: ['uhr', ...magasin(['app:stammdaten', 'state:antraege', 'state:conf', 'state:conf2', 'state:durchfuehrung', 'state:ln', 'state:unterkunft', 'state:unterkunft_probleme', 'state:unterkunft_regeln', 'state:unterkunft_vertraege', 'state:unterkunft_zuordnungen', 'state:wa', 'state:wa_ohne', 'state:distanzmatrix', 'state:fuelreq']), 'unterkunft_entscheidungen', 'unterkunft_kandidaten'],
  kopieSelbst: ['state:fuelreq'],   // seulement pour les distances : tombée, `wegeLesen` rend null et la carte dit « nicht gelesen »
  async rechne(K) {
    const [uk, storage, { ukBedarf }, { REGELN_STANDARD }, { baustellenPersonal }, { STAMMDATEN_SCHLUESSEL }, { kwVon }] = await Promise.all([import('../../../unterkunft/repository.js'), import('../../../../lib/storage.js'), import('../../../unterkunft/ukBedarf.js'), import('../../../unterkunft/logic.js'), import('../../../../lib/einsatzbereich.js'), import('../../../planspiel1215/host/baustellenQuelle.js'), import('../../../gemeinsam/modulNavigation.js')])
    const lies = await innenLeser(K)
    const [s, h, entscheidungen, kandidaten, haeuser, sd, regeln] = await Promise.all([
      lies('prof.sakra'), sicher(() => lies({ domaene: 'unterkunft', ziel: null })), sicher(() => K.alle('unterkunft_entscheidungen')), sicher(() => K.alle('unterkunft_kandidaten')),
      register(uk.UNTERKUNFT_KEY, () => uk.unterkunftRepository.liste()), register(STAMMDATEN_SCHLUESSEL, () => storage.sGet(STAMMDATEN_SCHLUESSEL, null)), sicher(() => uk.unterkunftRegelnRepository.lesen()),
    ])
    const sakra = s && s.modell && s.modell.modell1222
    if (!sakra) throw new Error('Sakra: nicht gelesen')
    const weeks = K.Q.leitstand && K.Q.leitstand.weeks
    const bedarf = !Array.isArray(weeks) || !haeuser || !sd ? null : await sicher(() => ukBedarf({ kw: kwVon(K.montag), weeks, unterkuenfte: haeuser, mitarbeiter: baustellenPersonal(sd.mitarbeiter || []), baustellenAdr: sd.baustellenAdr || {}, regeln: regeln || REGELN_STANDARD }))
    const zu = ['unterkunft_entscheidungen', 'unterkunft_kandidaten'].map((t) => serverZu(K.IQ, t))   // fermée, une table rend zéro ligne : pas « keine Entscheidung »
    const verdeckt = zu[0] || (!!h && (h.art === 'verweigert' || !!(h.modell && h.modell.verweigert)))
    const wege = verdeckt || !Array.isArray(weeks) || !sd || !L(bedarf && bedarf.personen).length ? null : await sicher(async () => (await import('../../../planspiel1215/host/innenWege1223.js')).wegeLesen({ weeks, mitarbeiter: sd.mitarbeiter || [], serverSicht: K.IQ.serverSicht }, ['unterkunft']))
    return { SAKRA: { sakra, unterkunft: unterkunftHaus({ heute: K.heute, entscheidungen: zu[0] ? null : entscheidungen, kandidaten: zu[1] ? null : kandidaten, haus: (h && h.modell && h.modell.modell1222) || null, haeuser, bedarf, wege, verdeckt }) } }
  },
}
