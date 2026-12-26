// MIT DER STADT SPRECHEN (T1, zwilling:stadt_sprechen_1224) : « Zeig mir, was morgen gefährlich ist. » Monde INVENTÉ (aucun vrai nom, aucun montant).
import { describe, it, expect, vi, afterAll } from 'vitest'
const AN = { sprechen: true, eins: true, fassung: true }
vi.mock('../../../../lib/schalterKarte.js', async (o) => ({ ...(await o()), schalterAn: (k) => (k === 'zwilling:stadt_sprechen_1224' ? AN.sprechen : k === 'josan:zwilling_eins_1223' ? AN.eins : k === 'planspiel:fassung_1223' ? AN.fassung : false) }))
vi.mock('../../../planspiel1215/host/schalter.js', async (o) => ({ ...(await o()), fassungAn: () => AN.fassung }))
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { sprechenLesen, lesenMit, hinZeigen, gefahrMerken, weiterLesen, NOCHMAL } from '../frage.js'
import { gefahrAntwort, ketteVon, tagWort, tunVon, mitErsatz } from '../antwort.js'
import { stadtSprechenAn, STADT_SPRECHEN_SCHALTER } from '../schalter.js'
import { frageLesen } from '../../josan/frage.js'
import { antwortAus, mitStadtZeile } from '../../josan/antwort.js'
import { gefahrVon, gefahrZahl, summe, sonntagVon } from '../../josan/gefahr.js'
import { zwillingFragt, zwillingAntwort } from '../../josan/kopf.js'
import { zielRein, FALL_FRIST_MS } from '../../josan/post.js'
import { folgeLesen } from '../../../../lib/assistent/wissen/fragen/faden1224.js'
import { stadtAntwort } from '../../josanStadt/antworten.js'
import { unterwegs, kurzGesagt } from '../../../assistent/unterwegs.js'
import { FAHRZEUG_GEBEN, fahrzeugGeben } from '../../../assistent/handelnRessourcen.js'
import { stadt } from '../../josan/__tests__/_stadt.js'
import { werkNeu } from '../../josan/__tests__/_werk.js'

const HEUTE = '2026-12-23', MORGEN = '2026-12-24'
const O = (n, tag, z, von, bis, p, h, g = '') => ({ a: 'schicht', n, z, g, f: tag, q: [`${von}–${bis} Uhr, zwei Leute, verlangt: ${p} Personen, ${h} Std. je Person`] })
const o = [
  O('Musterbau', '22.12.2026', 'x', '07:00', '15:00', 2, '7,5', 'Niemand eingeteilt.'),            // vorbei
  O('Musterbau', '23.12.2026', 'x', '07:00', '15:00', 2, '7,5', '1 × 150 SA nicht besetzt'),        // läuft
  O('Musterbau', '24.12.2026', 'x', '07:00', '15:00', 2, '7,5', '1 × 150 SA nicht besetzt'),        // morgen
  O('Beispielheim', '23.12.2026', 'w', '22:00', '06:00', 3, '7,5'),                                // heute Nacht, nur ein Fall kostet sie
  O('Beispielheim', '25.12.2026', 'ok', '07:00', '15:00', 2, '7,5'),
  O('Nordhalle', '24.12.2026', 'w', '06:00', '14:00', 2, '8'),                                     // morgen, ein Fahrzeug fehlt
]
const f = (id, fo, mehr = {}) => ({ id, n: id, ti: id, x: '', st: null, stt: '', z: 'x', b: -1, fo, p: ['el'], pn: [], ob: [], wer: 'el', bed: [], ...mehr })
const FAELLE = [
  f('pflicht-a', [['el', 'Beispielheim, Mi 23.12.2026, 22:00–06:00 Uhr: fällt aus', 22.5, 'x', 'einsatzleitung', 3]]),
  f('posten-b', [['el', 'Der Plan verlangt 2 × 150 SA, belegt ist 1.', 7.5, 'x', 'wochenplan', -1], ['el', 'Musterbau, Do 24.12.2026, 07:00–15:00 Uhr: Team nicht vollständig', 15, 'w', 'einsatzleitung', 2], ['ln', 'Der Leistungsnachweis zeigt nur eine Person.', 7.5, 'w', 'berichte', -1], ['kr', 'Die Tankanfrage der entfernten Person bleibt zu prüfen.', null, 'w', 'kraftstoff', -1]],
    { ti: 'Musterbau: eine 150 SA fehlt', bis: '24.12.2026, 07:00 Uhr', bed: [['Person einsatzbereit', 'niemand abwesend', 'ok'], ['Material', '2 von 2 ohne Lagerartikel', 'w'], ['Fahrt', 'niemand eingeteilt', 'x']], opt: [{ n: '1 Person könnte einspringen', std: 7.5 }] }),
  f('fahrzeug-c', [['fp', 'Kein Fahrzeug im Team ist nutzbar oder kein Fahrer darf es fahren.', null, 'x', 'fuhrpark', -1], ['el', 'Nordhalle, Do 24.12.2026, 06:00–14:00 Uhr', 16, 'w', 'einsatzleitung', 5], ['fg', 'Prüft Fahrer und Mitfahrer.', null, 'w', 'fahrgemeinschaft', -1]], { ti: 'Nordhalle: kein nutzbares Fahrzeug im Team', wer: 'fp', p: ['fp', 'el'], oo: ['Kein freies Fahrzeug gefunden.'] }),
]
const welt = (mehr = {}) => ({ D1: { o, ma: [], h: {} }, D2: { f: FAELLE }, kern: { heute: HEUTE, jetzt: berlinMinuten(HEUTE, '10:00'), eo: Object.fromEntries(o.map((_, i) => ['w|0|' + i, i])), welt: { engagements: [] } }, k: 'gf', ...mehr })
const text = (r) => r.saetze.map((s) => s.text || (s.karte ? `${s.karte.name} [${s.karte.pastille}]\n${s.karte.zeile}` : '')).join('\n')
const frag = (t, b = welt(), rechne = null) => gefahrAntwort(sprechenLesen(t, HEUTE), b, rechne, { heute: HEUTE })

describe('la phrase', () => {
  it('lit le jour et « zeig mir »', () => {
    expect(sprechenLesen('Zeig mir, was morgen gefährlich ist.', HEUTE)).toEqual({ art: 'gefahr', tag: MORGEN, zeig: true })
    expect(sprechenLesen('Was ist heute gefährlich?', HEUTE)).toEqual({ art: 'gefahr', tag: HEUTE, zeig: false })
    expect(sprechenLesen('was droht am freitag', HEUTE)).toEqual({ art: 'gefahr', tag: '2026-12-25', zeig: false })
    expect(sprechenLesen('Welche Schichten sind morgen in Gefahr?', HEUTE)).toMatchObject({ tag: MORGEN })
    expect(sprechenLesen('Zeig mir, wo es morgen eng wird', HEUTE)).toMatchObject({ tag: MORGEN, zeig: true })
    expect(sprechenLesen('Was kann morgen schiefgehen?', HEUTE)).toMatchObject({ tag: MORGEN })
    expect(sprechenLesen('Wo brennt es morgen?', HEUTE)).toMatchObject({ tag: MORGEN })
    expect(sprechenLesen('Zeig mir die Gefahren für übermorgen', HEUTE)).toMatchObject({ tag: '2026-12-25', zeig: true })
    expect(sprechenLesen('Was ist gefährlich?', HEUTE)).toEqual({ art: 'gefahr', tag: null, zeig: false })
  })
  it('« wenn ich nichts tue » : la liste de la Gefahr, aussi quand la question d’hier la lisait autrement', () => {
    const an = lesenMit(frageLesen, () => true, () => HEUTE)
    for (const [s, tag] of [['Was passiert, wenn ich nichts tue?', null], ['Was passiert, wenn wir heute nichts machen?', HEUTE], ['Was ist, wenn niemand etwas tut?', null], ['Was geschieht morgen, wenn ich gar nichts unternehme?', MORGEN]]) { expect(sprechenLesen(s, HEUTE), s).toEqual({ art: 'gefahr', tag, zeig: false }); expect(an(s), s).toMatchObject({ art: 'gefahr' }) }
    for (const s of ['Was passiert, wenn ich etwas tue?', 'Was passiert, wenn Alba nichts macht?', 'Was passiert, wenn ich krank bin?']) expect(sprechenLesen(s, HEUTE), s).toBe(null)
  })
  it('ne prend rien d’autre, ni une autre semaine', () => {
    for (const t of ['Guten Tag', 'Was brennt heute?', 'Was droht?', 'Wer arbeitet morgen?', 'Zeig mir den Fuhrpark', 'Was passiert, wenn Ali ausfällt?', 'Was ist nächste Woche gefährlich?', 'Ist Strom gefährlich?', 'Wie viele Stunden sind in Gefahr?']) expect([t, sprechenLesen(t, HEUTE)]).toEqual([t, null])
  })
  it('clé éteinte : la lecture d’hier, exactement ; allumée : une phrase déjà lue sans jour reste à hier', () => {
    const heute = () => HEUTE, alle = ['Zeig mir, was morgen gefährlich ist.', 'Was brennt heute?', 'Welche Schichten sind in Gefahr?', 'Wie viele Stunden sind in Gefahr?', 'Was passiert, wenn Ali ausfällt?', 'Guten Tag']
    for (const t of alle) expect([t, lesenMit(frageLesen, () => false, heute)(t)]).toEqual([t, frageLesen(t)])
    const an = lesenMit(frageLesen, () => true, heute)
    expect(an('Zeig mir, was morgen gefährlich ist.')).toEqual({ art: 'gefahr', tag: MORGEN, zeig: true, roh: 'Zeig mir, was morgen gefährlich ist.' })
    for (const t of ['Was brennt heute?', 'Welche Schichten sind in Gefahr?', 'Wie viele Stunden sind in Gefahr?', 'Was passiert, wenn Ali ausfällt?', 'Guten Tag']) expect([t, an(t)]).toEqual([t, frageLesen(t)])
    expect(an('Welche Schichten sind morgen in Gefahr?')).toMatchObject({ art: 'gefahr', tag: MORGEN })
    expect(lesenMit(frageLesen, () => { throw new Error('x') }, heute)('Zeig mir, was morgen gefährlich ist.')).toBe(null)
  })
  it('la clé : exactement « an »', () => {
    expect(STADT_SPRECHEN_SCHALTER).toBe('zwilling:stadt_sprechen_1224'); expect(stadtSprechenAn(() => true)).toBe(true)
    for (const v of ['an', 'ein', 1, null, undefined, false]) expect(stadtSprechenAn(() => v)).toBe(false); expect(stadtSprechenAn(() => { throw new Error('x') })).toBe(false)
  })
})

describe('la réponse : le lieu, la chaîne, qui est dran, le meilleur Weg', () => {
  it('morgen : deux Schichten, la prochaine d’abord, avec la chaîne dans les mots de la ville', async () => {
    const r = await frag('Zeig mir, was morgen gefährlich ist.'), t = text(r)
    expect(r.saetze[0]).toEqual({ kopf: true, text: 'Morgen, Donnerstag, 24.12.2026: 31 Std. Arbeit in Gefahr, 2 Schichten. Zuerst: Nordhalle, 06:00 Uhr.' })
    const k = r.saetze.filter((s) => s.karte).map((s) => s.karte)
    expect(k[0]).toEqual({ name: 'Nordhalle · 06:00–14:00 Uhr', pastille: '16 Std.', zeile: 'Fahrzeug oder Fahrer fehlt.\nKein freies Fahrzeug gefunden.\nDaran hängt: Fuhrpark, Fahrgemeinschaft.\nDran: Fuhrpark.' })
    expect(k[1]).toEqual({ name: 'Musterbau · 07:00–15:00 Uhr', pastille: '15 Std.', zeile: '1 × Sakra nicht besetzt.\nBester Weg: 1 Person könnte einspringen (7,5 Std.).\nDaran hängt: Einsatzleitung, LN-Management, Kraftstoff.\nEs fehlt: Material, Fahrt.\nDran: Einsatzleitung · Frist 24.12.2026, 07:00 Uhr.' })
    for (const c of k) expect(c.zeile.split('\n').length).toBeLessThanOrEqual(5)   // calme : cinq lignes courtes au plus
    expect(t).toMatch(/Gerechnet, nicht ausgeführt/); expect(t).not.toMatch(/Beispielheim|23\.12\./)
    expect(r.gesten.map((g) => g.ziel)).toEqual([{ fall: 'fahrzeug-c' }, { fall: 'posten-b' }]); expect(r.gesten[0].text).toBe('Im Digitalen Zwilling öffnen: Nordhalle: kein nutzbares Fahrzeug im Team')
    expect(r.zeig).toEqual({ fall: 'fahrzeug-c' }); expect(r.vorschlaege).toEqual([{ text: 'Wer kann einspringen?', frage: 'Wer kann am 24.12.2026 auf Nordhalle einspringen?' }, { text: 'Weiter: nächste Schicht', frage: 'Mach weiter' }])
  })
  it('sans « zeig mir » : la même réponse, la ville ne bouge pas seule', async () => { expect((await frag('Was ist morgen gefährlich?')).zeig).toBe(null) })
  it('heute : ce qui est déjà fini ne compte plus ; la nuit qui commence aujourd’hui compte', async () => {
    const r = await frag('Was ist heute gefährlich?')
    expect(r.saetze[0].text).toBe('Heute, Mittwoch, 23.12.2026: 37,5 Std. Arbeit in Gefahr, 2 Schichten. Zuerst: Musterbau, 07:00 Uhr.'); expect(text(r)).toMatch(/Beispielheim · 22:00–06:00 Uhr \[22,5 Std\.\]/)
  })
  it('un jour sans danger : dit, jamais une liste vide ; un jour passé ou hors de la semaine : null', async () => {
    const r = await frag('Was ist am Samstag gefährlich?'); expect(r.saetze[0].text).toBe('Am Samstag, 26.12.2026 ist keine Schicht in Gefahr.'); expect(r.gesten[0].ziel).toEqual({ haus: 'wochenplan' })
    expect(await gefahrAntwort({ art: 'gefahr', tag: '2026-12-22' }, welt(), null, { heute: HEUTE })).toBe(null); expect(await gefahrAntwort({ art: 'gefahr', tag: '2026-12-28' }, welt(), null, { heute: HEUTE })).toBe(null)
  })
  it('pas lu : dit, jamais 0 ; cas non lus : « mindestens »', async () => {
    const a = await gefahrAntwort({ art: 'gefahr', tag: MORGEN, roh: 'Was ist morgen gefährlich?' }, { D1: null, D2: null, kern: null }, null, { heute: HEUTE })
    expect(a.saetze[0].text).toMatch(/nicht gelesen/); expect(a.vorschlaege).toEqual([{ text: 'Noch einmal lesen', frage: 'Was ist morgen gefährlich?' }])
    const r = await frag('Was ist morgen gefährlich?', welt({ D2: null })); expect(r.saetze[0].text).toBe('Morgen, Donnerstag, 24.12.2026: 15 Std. Arbeit mindestens in Gefahr, 1 Schicht. Zuerst: Musterbau, 07:00 Uhr.'); expect(text(r)).toMatch(/Die Fälle sind gerade nicht gelesen\. Es kann mehr sein\./)
    const r2 = await gefahrAntwort({ art: 'gefahr', tag: MORGEN, roh: 'Was ist morgen gefährlich?' }, welt({ D2: null }), null, { heute: HEUTE }); expect(r2.vorschlaege[0]).toEqual({ text: 'Noch einmal lesen', frage: 'Was ist morgen gefährlich?' })
  })
  it('un cas que ce profil ne voit pas : la Schicht se dit, ni la chaîne ni le cas', async () => {
    const r = await frag('Was ist morgen gefährlich?', welt({ k: 'uk' })), t = text(r)
    expect(t).toMatch(/Nordhalle · 06:00–14:00 Uhr/); expect(t).not.toMatch(/Daran hängt|Dran:/); expect(r.gesten.map((g) => g.ziel)).toEqual([{ haus: 'g2', raum: 'Hier hakt es' }])
  })
  it('le moteur de la ville donne le meilleur Weg quand il sait jouer le cas ; il se tait : dit', async () => {
    const b = welt(); b.kern.faelle = { 'posten-b': { ids: ['w|0|2'] } }
    const ja = await frag('Was ist morgen gefährlich?', b, async (q) => (q.art === 'fall' && q.id === 'posten-b' ? { gelesen: true, opt: [{ titel: 'x', p: [1], f: [], wahl: [], ger: 450 }] } : { gelesen: false, grund: 'Probe' }))
    expect(text(ja)).toMatch(/Bester Weg: 1 Person könnte einspringen \(7,5 Std\. gerettet\)\./)
    const nein = await frag('Was ist morgen gefährlich?', b, async () => ({ gelesen: false, grund: 'Probe' })); expect(text(nein)).toMatch(/Der Weg ist gerade nicht gerechnet: Probe\./)
  })
  it('« Mach das » : le meilleur Weg devient une phrase d’ordre que Josan sait exécuter, et la première proposition commence par « Ja »', async () => {
    const b = welt(); b.D1.ma = [{ n: 'Ida Beispiel' }, { n: 'Marco Muster' }]; b.kern.faelle = { 'posten-b': { ids: ['w|0|2'] } }
    const weg = (wahl) => async (q) => (q.id === 'posten-b' ? { gelesen: true, opt: [{ titel: 'x', p: [1], f: [], ger: 450, wahl }] } : { gelesen: false, grund: 'Probe' })
    const m = { art: 'gefahr', tag: MORGEN, zeig: false, roh: 'x' }, nur = (f) => ({ ...b, D2: { f: [FAELLE[1]] }, ...f })
    const r = await gefahrAntwort(m, nur(), weg([{ bes: [{ p: 1, fn: '150 SA' }] }]), { heute: HEUTE })
    expect(r.kurz).toBe(true); expect(r.vorschlaege[0]).toEqual({ text: 'Ja, Marco Muster einplanen', frage: 'Plane Marco Muster am 24.12.2026 in Musterbau als 150 SA' }); expect(text(r)).toContain('Soll ich Marco Muster dort einplanen?')
    // à voix haute : l'essentiel puis la question, rien après elle (le micro se rouvre sur une phrase qui finit par « ? »)
    const wort = kurzGesagt({ f: r }); expect(wort).toMatch(/in Gefahr.*Zuerst: Musterbau.*Soll ich Marco Muster dort einplanen\?$/); expect(wort.length).toBeLessThanOrEqual(240)
    // deux personnes, ou une place qui n'est pas libre : le Planungsassistent cherche, avec sa Vorschau
    const zwei = await gefahrAntwort(m, nur(), weg([{ bes: [{ p: 0, fn: '150 SA' }, { p: 1, fn: '100 SI' }] }]), { heute: HEUTE }); expect(zwei.vorschlaege[0]).toEqual({ text: 'Ja, Ersatz suchen', frage: 'Such einen Ersatz am 24.12.2026 in Musterbau' })
    expect(tunVon({ tag: MORGEN, bn: 'Musterbau' }, { id: 'abwesend-x' }, { o: { wahl: [{ bes: [{ p: 1, fn: '150 SA' }] }] } }, b.D1).frage).toBe('Such einen Ersatz am 24.12.2026 in Musterbau')
    // un véhicule seul, aucun Weg, nom non lu : rien n'est proposé, et la réponse n'attend pas de « Ja »
    expect(tunVon({ tag: MORGEN, bn: 'Musterbau', grund: `${b.D1.ma[1].n} ist abwesend` }, { id: 'abwesend-x' }, { o: { wahl: [{ bes: [{ p: 0, fn: '150 SA' }] }] } }, b.D1)).toMatchObject({ text: `Ja, Ersatz für ${b.D1.ma[1].n} suchen`, frage: `Such einen Ersatz für ${b.D1.ma[1].n} am 24.12.2026 in Musterbau`, dort: `Soll ich dort einen Ersatz für ${b.D1.ma[1].n} suchen?` })
    expect(tunVon({ tag: MORGEN, bn: 'Musterbau', grund: 'Gibt Es Nicht ist abwesend' }, { id: 'abwesend-x' }, { o: { wahl: [{ bes: [{ p: 0, fn: '150 SA' }] }] } }, b.D1).frage).toBe('Such einen Ersatz am 24.12.2026 in Musterbau')
    expect(tunVon({ tag: MORGEN, bn: 'Musterbau' }, { id: 'fahrzeug-c' }, { o: { wahl: [{ bes: [], fz: { f: 3 } }] } }, b.D1)).toBe(null); expect(tunVon({ tag: MORGEN, bn: 'M' }, { id: 'posten-b' }, { text: '', grund: 'x' }, b.D1)).toBe(null)
    const ohne = await frag('Was ist morgen gefährlich?'); expect('kurz' in ohne).toBe(false); expect(ohne.vorschlaege[0].text).toBe('Wer kann einspringen?')
    expect(tunVon({ tag: MORGEN, bn: 'Musterbau' }, { id: 'posten-b' }, { o: { wahl: [{ bes: [{ p: 7, fn: '150 SA' }] }] } }, b.D1).frage).toBe('Such einen Ersatz am 24.12.2026 in Musterbau')
  })
  it('« Mach das », « Ja », « ok » après la réponse : le vrai lecteur de l’assistant (unterwegs.js) rend la phrase d’ordre ; sans proposition, rien', async () => {
    const b = welt(); b.D1.ma = [{ n: 'Ida Beispiel' }, { n: 'Marco Muster' }]; b.kern.faelle = { 'posten-b': { ids: ['w|0|2'] } }
    const f = await gefahrAntwort({ art: 'gefahr', tag: MORGEN, zeig: false, roh: 'x' }, { ...b, D2: { f: [FAELLE[1]] } }, async () => ({ gelesen: true, opt: [{ titel: 'x', p: [1], f: [], ger: 450, wahl: [{ bes: [{ p: 1, fn: '150 SA' }] }] }] }), { heute: HEUTE })
    const o = { kontext: { drole: 'chefin' }, welt: null, faden: [{ id: 'a1', f }] }
    for (const t of ['Mach das', 'mach das bitte', 'Ja', 'ok', 'Ja mach das', 'Ja, mach das.', 'Ja bitte', 'mach', 'ok mach das', 'Ok, mach es bitte!']) expect([t, unterwegs(t, o)]).toEqual([t, { satz: 'Plane Marco Muster am 24.12.2026 in Musterbau als 150 SA' }])
    const ohne = await frag('Was ist morgen gefährlich?'); expect((unterwegs('Mach das', { ...o, faden: [{ id: 'a1', f: ohne }] }) || {}).satz).toBe(undefined)
  })
  it('« Besten Weg übernehmen » : premier bouton, seulement pour qui écrit au plan ; « Mach das » et « zeig mir » restent', async () => {
    const b = { ...welt(), D2: { f: [FAELLE[1]] } }; b.D1.ma = [{ n: 'Ida Beispiel' }, { n: 'Marco Muster' }]; b.kern.faelle = { 'posten-b': { ids: ['w|0|2'] } }
    const re = async () => ({ gelesen: true, opt: [{ titel: 'x', p: [1], f: [], ger: 450, wahl: [{ id: '21.12-27.12.26|0|3', bn: 'Musterbau', von: 5, beginn: 5, bes: [{ p: 1, fn: '150 SA' }] }] }] }), q = { art: 'gefahr', tag: MORGEN, zeig: true, roh: 'x' }
    const mit = await gefahrAntwort(q, b, re, { heute: HEUTE, uebernehmen: true }), ohne = await gefahrAntwort(q, b, re, { heute: HEUTE })
    expect(mit.gesten[0]).toMatchObject({ id: 'weg_uebernehmen', art: 'zwilling', ziel: { uebernehmen: { fall: 'posten-b', schichten: [{ bau: 'Musterbau', personen: [{ name: 'Marco Muster', funktion: '150 SA' }] }] } } })
    expect(mit.gesten.slice(1)).toEqual(ohne.gesten); expect(mit.zeig).toEqual(ohne.zeig); expect(mit.vorschlaege).toEqual(ohne.vorschlaege); expect(ohne.gesten.some((g) => g.id === 'weg_uebernehmen')).toBe(false)
  })
  it('la chaîne et ce qui manque, seuls', () => {
    expect(ketteVon(FAELLE[1]).map((q) => [q.wer, q.std, q.z, q.haus])).toEqual([['Einsatzleitung', 7.5, 'x', 'wochenplan'], ['LN-Management', 7.5, 'w', 'berichte'], ['Kraftstoff', null, 'w', 'kraftstoff']])
    expect(ketteVon(null)).toEqual([])
    expect([tagWort(HEUTE, HEUTE), tagWort(MORGEN, HEUTE), tagWort('2026-12-27', HEUTE)]).toEqual(['heute, Mittwoch, 23.12.2026', 'morgen, Donnerstag, 24.12.2026', 'am Sonntag, 27.12.2026'])
  })
})

describe('UN SEUL CALCUL : jour par jour, la même liste et la même somme que « In Gefahr »', () => {
  const tage = (heute) => { const l = []; for (let t = heute; t <= sonntagVon(heute); t = new Date(Date.parse(t + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10)) l.push(t); return l }
  const std = (t) => parseFloat((/: ([\d.,]+) Std\. Arbeit/.exec(t) || [])[1].replace('.', '').replace(',', '.'))
  for (const [name, b] of [['à 10 h', welt()], ['à 16 h, la Schicht du jour est finie', welt({ kern: { ...welt().kern, jetzt: berlinMinuten(HEUTE, '16:00') } })], ['sans les cas', welt({ D2: null })]]) it(name, async () => {
    const heute = b.kern.heute, g = gefahrZahl(b), alle = gefahrVon(b).filter((s) => s.tag <= sonntagVon(heute)); let h = 0, n = 0
    for (const t of tage(heute)) {
      const r = await gefahrAntwort({ art: 'gefahr', tag: t }, b, null, { heute }), l = alle.filter((s) => s.tag === t)
      if (!l.length) { expect(r.saetze[0].text).toMatch(/ist keine Schicht in Gefahr\.$/); continue }
      expect(std(r.saetze[0].text)).toBe(summe(l)); expect(r.saetze[0].text).toContain(`, ${l.length} Schicht`); h += summe(l); n += l.length
    }
    expect(n).toBe(alle.length); expect(Math.round(h * 10) / 10).toBe(g.zahl)   // la somme des jours = le nombre de « Wie viele Stunden sind in Gefahr? »
    const woche = await gefahrAntwort({ art: 'gefahr', tag: null }, b, null, { heute }); expect(std(woche.saetze[0].text)).toBe(g.zahl)
    expect((await antwortAus(frageLesen('Wie viele Stunden sind in Gefahr?'), b, null, { heute })).saetze[0].text).toContain(`${g.zahl.toLocaleString('de-DE')} Std. Arbeit`)
  })
})

describe('« Was wäre, wenn … fehlt? » dans la ville : elle joue la panne elle-même', () => {
  const B = stadt(), W = werkNeu(), rechne = (q) => W.frage(B, q); afterAll(() => W.halt())
  it('allumée : la réponse porte le but de la panne ; éteinte : le bouton d’hier seulement', async () => {
    let p = null; for (const i of B.kern.p) { if (i < 0) continue; const n = B.D1.ma[i].n; if (B.D1.ma.filter((m) => m.n === n).length === 1) { p = n; break } }
    const b = { ...B, gelesen: B.gelesen, quelle: 'direkt', nichtGelesen: [] }, frage = { text: `Was wäre, wenn ${p} fehlt?` }
    const an = await stadtAntwort(frage, b, rechne); expect(an.knoepfe[0].ziel).toEqual({ ausfall: { wie: 'person', name: p } }); expect('zeig' in an).toBe(false)   /* Chef 25.12 : auf eine Frage geht die Stadt nirgends von selbst hin */
    AN.sprechen = false; const aus = await stadtAntwort(frage, b, rechne); expect(aus.titel).toBe(an.titel); expect('zeig' in aus).toBe(false); AN.sprechen = true
  }, 120000)
})

describe('« Mach weiter » : la Schicht en danger suivante, sans rien répéter', () => {
  const b = () => ({ ...welt(), gelesen: { D1: true, D2: true }, quelle: 'direkt', nichtGelesen: [] }), rechne = async () => null, lies = lesenMit(frageLesen, () => true, () => HEUTE)
  it('sans réponse « gefährlich » avant : personne ne lit « Mach weiter » ; l’assistant d’hier non plus', () => {
    gefahrMerken(null); for (const t of ['Mach weiter', 'Weiter', 'Und dann?', 'Die nächste Schicht']) expect([t, lies(t)]).toEqual([t, t === 'Mach weiter' ? { art: 'liegt' } : null])   // S1 (b766fbf51b9) : sans danger dit avant, « Mach weiter » ouvre ce qui attend
    expect(unterwegs('Mach weiter', { kontext: { drole: 'chefin' }, welt: null, faden: [] })).toBe(null)
  })
  it('après la réponse : une carte par « weiter », la suivante, puis « Das waren alle … » ; dix minutes plus tard, oublié', async () => {
    gefahrMerken(null); const r0 = await gefahrAntwort({ art: 'gefahr', tag: null, zeig: true }, b(), rechne, { heute: HEUTE }), karten = (r) => r.saetze.filter((x) => x.karte)
    const n = +/, (\d+) Schicht/.exec(r0.saetze[0].text)[1]; expect(n).toBeGreaterThan(1); expect(r0.vorschlaege.at(-1)).toEqual({ text: 'Weiter: nächste Schicht', frage: 'Mach weiter' })
    const namen = [karten(r0)[0].karte.name]
    for (let i = 1; i < n; i++) {
      const q = lies(i % 2 ? 'Mach weiter.' : 'weiter bitte'); expect(q).toMatchObject({ art: 'gefahr', tag: null, zeig: true, ab: i, weiter: true })
      const r = await gefahrAntwort(q, b(), rechne, { heute: HEUTE }); expect(karten(r)).toHaveLength(1); expect(r.saetze[0].text).toMatch(/^Die nächste Schicht in Gefahr: /); expect(text(r)).toContain(`Das ist Schicht ${i + 1} von ${n}.`)
      expect(r.zeig).toEqual(r.gesten[0].ziel); namen.push(karten(r)[0].karte.name + '|' + r.saetze[0].text); expect(r.vorschlaege.some((v) => v.frage === 'Mach weiter')).toBe(i + 1 < n)
    }
    expect(new Set(namen).size).toBe(n)
    const ende = await gefahrAntwort(lies('Und dann?'), b(), rechne, { heute: HEUTE }); expect(ende.saetze[0].text).toMatch(new RegExp(`^Das waren alle ${n} Schichten in Gefahr`)); expect(karten(ende)).toHaveLength(0); expect(ende.zeig).toBe(null)
    expect((await gefahrAntwort(lies('weiter'), b(), rechne, { heute: HEUTE })).saetze[0].text).toMatch(/^Das waren alle/)
    expect(weiterLesen('Mach weiter', Date.now() + FALL_FRIST_MS + 1)).toBe(null); expect(lies('Mach weiter')).toEqual({ art: 'liegt' })
  })
  it('une phrase que Josan lisait déjà reste à lui, même après une réponse « gefährlich »', async () => {
    await gefahrAntwort({ art: 'gefahr', tag: null, zeig: false }, b(), rechne, { heute: HEUTE }); expect(lies('Was brennt heute?')).toEqual({ art: 'brennt' }); expect(lies('Zeig mir, was morgen gefährlich ist.')).toMatchObject({ art: 'gefahr', zeig: true }); expect(lies('Zeig mir, was morgen gefährlich ist.').ab).toBeUndefined(); gefahrMerken(null)
  })
})

describe('la ville arrive sans ses cas : Wily relit tout seul et complète, sans bouton', () => {
  const OFFEN = { drole: 'chefin' }, alt = () => ({ saetze: [{ text: 'wie gestern' }] }), ganz = () => ({ ...welt(), gelesen: { D1: true, D2: true }, quelle: 'direkt', nichtGelesen: [] }), ohne = () => ({ ...ganz(), D2: null, nichtGelesen: ['faelle'] })
  it('la deuxième lecture a les cas : d’abord « Ich lese die Fälle noch. » sans bouton, puis la réponse entière, et la ville ne s’ouvre qu’alors', async () => {
    let mal = 0; const bilder = [], auf = vi.fn(() => true), lesung = { holen: async () => (mal++ ? ganz() : ohne()) }
    const f = await zwillingAntwort({ q: { art: 'gefahr', tag: null, zeig: true, roh: 'Zeig mir, was diese Woche gefährlich ist.' }, fall: null }, OFFEN, { alt, lesung, werk: { frage: async () => null }, oeffne: auf, pauseMs: 1, zeig: (x) => bilder.push(x) })
    expect(mal).toBe(2); expect(bilder).toHaveLength(1); const t0 = bilder[0].saetze.map((x) => x.text).join(' '); expect(t0).toContain('Ich lese die Fälle noch.'); expect(t0).toContain('mindestens'); expect(bilder[0].vorschlaege.some((v) => v.text === 'Noch einmal lesen')).toBe(false)
    const t = f.saetze.map((x) => x.text).join(' '); expect(t).not.toMatch(/mindestens|nicht gelesen|lese die Fälle/); expect(f.gesten[0].ziel.fall).toBeTruthy(); expect(auf).toHaveBeenCalledTimes(1); expect(auf).toHaveBeenCalledWith({ fall: f.gesten[0].ziel.fall, zeig: true })
  })
  it('les cas ne viennent jamais : trois relectures, puis la vérité et « Noch einmal lesen »', async () => {
    let mal = 0; const bilder = [], f = await zwillingAntwort({ q: { art: 'gefahr', tag: null, zeig: false, roh: 'Was ist diese Woche gefährlich?' }, fall: null }, OFFEN, { alt, lesung: { holen: async () => { mal++; return ohne() } }, werk: { frage: async () => null }, pauseMs: 1, zeig: (x) => bilder.push(x) })
    expect(mal).toBe(1 + NOCHMAL); expect(bilder).toHaveLength(NOCHMAL); expect(f.saetze.map((x) => x.text).join(' ')).toContain('Die Fälle sind gerade nicht gelesen. Es kann mehr sein.'); expect(f.vorschlaege.some((v) => v.text === 'Noch einmal lesen')).toBe(true)
  })
})

describe('« Mach das » n’est plus pris pour « ouvre-le » par la conversation (faden1224.js)', () => {
  it('« Mach das » : la conversation le laisse au oui ; « Mach das auf », « Zeig mir das » ouvrent toujours', () => {
    const G = { geste: { id: 'x', art: 'navigation' }, kopf: 'k', satz: 's' }
    for (const t of ['Mach das', 'mach das bitte', 'Mach es', 'Ja, mach das.']) expect([t, folgeLesen(t, G, {})]).toEqual([t, null])
    for (const t of ['Mach das auf', 'Zeig mir das', 'Öffne das', 'mach es bitte auf']) expect([t, folgeLesen(t, G, {})]).toEqual([t, { geste: G.geste }])
  })
})

describe('le meilleur Weg n’est qu’un véhicule : l’ordre du Fuhrpark, avec la personne qui conduit', () => {
  const B = stadt(), W = werkNeu(); afterAll(() => W.halt())
  it('le vrai moteur sur le cas TÜV : la phrase nomme la personne et le Kennzeichen, et le geste « Fahrzeug zuweisen » la lit', async () => {
    const r = await W.frage(B, { art: 'fall', id: 'tuev-qq-am-4097' }), o = r.opt[0], z = o.wahl[0].fz, wer = B.D1.ma[z.fahrer].n, fz = B.D1.o[z.f].n, t = tunVon({ tag: '2026-12-23', bn: 'Musterbau' }, { id: 'tuev-qq-am-4097' }, { o }, B.D1)
    expect(t).toEqual({ text: `Ja, ${fz} zuweisen`, frage: `Weise ${wer} das Fahrzeug ${fz} am 23.12.2026 zu`, satz: `Soll ich ${wer} am 23.12.2026 in Musterbau das Fahrzeug ${fz} zuweisen?`, dort: `Soll ich ${wer} dort das Fahrzeug ${fz} zuweisen?` })
    expect(FAHRZEUG_GEBEN.test(t.frage)).toBe(true); expect(fahrzeugGeben(t.frage, null, { drole: 'chefin' })).toBe(true)
  }, 120000)
  it('le véhicule reste, deux Schichten, ou un nom en double : rien n’est proposé', () => {
    const D1 = { ma: [{ n: 'Marco Muster' }, { n: 'Eva Probe' }, { n: 'Eva Probe' }], o: [{ n: 'XX-UE 101' }] }, s = { tag: MORGEN, bn: 'M' }, f = { id: 'tuev-x' }, w = (fahrer, art = 'neu') => ({ bes: [], fz: { f: 0, fahrer, art } }), t = (wahl) => tunVon(s, f, { o: { wahl } }, D1)
    expect(t([w(0)]).frage).toBe('Weise Marco Muster das Fahrzeug XX-UE 101 am 24.12.2026 zu'); expect(t([w(0, 'bleibt')])).toBe(null); expect(t([w(0), w(0)])).toBe(null); expect(t([w(1)])).toBe(null); expect(t([w(9)])).toBe(null)
  })
})

describe('« Mach das » après chaque proposition de Wily : une réponse qui propose UN ordre', () => {
  const o = (f, mehr = {}) => ({ kontext: { drole: 'chefin' }, welt: null, faden: [{ id: 'a1', f, ...mehr }] }), g = (n) => ({ id: 'auftrag_' + n, art: 'auftrag', label: 'Urlaub genehmigen', auftrag: n })
  it('un seul bouton d’ordre : « Mach das », « Ja », « Ja, mach das. » le posent ; il attend ensuite son propre Ja', () => {
    const f = { sprache: 'de', art: 'antwort', saetze: [{ text: 'Ein Urlaubsantrag wartet.', kopf: true }], gesten: [{ id: 'nav', art: 'navigation' }, g('urlaub')] }
    for (const t of ['Mach das', 'Ja', 'Ja, mach das.', 'ok mach das']) { const r = unterwegs(t, o(f)); expect([t, r && r.geste]).toEqual([t, f.gesten[1]]); expect(r.von.id).toBe('a1') }
  })
  it('deux boutons d’ordre, aucun bouton, un refus, ou autre chose que oui : rien de neuf', () => {
    const zwei = { sprache: 'de', art: 'antwort', saetze: [{ text: 'x', kopf: true }], gesten: [g('a'), g('b')] }, ohne = { ...zwei, gesten: [{ id: 'nav', art: 'navigation' }] }
    const sagt = (f) => { const r = unterwegs('Mach das', o(f)); expect([r.satz, r.geste, r.ja]).toEqual([undefined, undefined, undefined]); return r.f.saetze.map((x) => x.text).join(' ') }
    expect(sagt(zwei)).toMatch(/^Ich habe dir 2 Wege vorgeschlagen\. Tippe oben auf den, den du willst\./); expect(sagt(ohne)).toBe('Hier wartet nichts, was ich ausführen kann. Sag mir, was ich tun soll.')
    expect(sagt({ sprache: 'de', art: 'antwort', saetze: [{ text: 'Ich schaue in den Zwilling …', kopf: true }], gesten: [] })).toBe('Ich rechne noch. Warte bitte, bis meine Antwort da ist.')
    expect(unterwegs('Ja', o(ohne))).toBe(null)
    expect(unterwegs('Wer arbeitet morgen?', o({ ...zwei, gesten: [g('a')] }))).toBe(null)
    expect((unterwegs('Mach das', o({ ...zwei, art: 'refus', gesten: [g('a')] })) || {}).geste).toBeUndefined()
  })
})

describe('« zeig mir » dit dans l’assistant : la ville s’ouvre d’elle-même, une fois, quand la réponse est là', () => {
  const OFFEN = { drole: 'chefin' }, alt = () => ({ saetze: [{ text: 'wie gestern' }] })
  it('avec « zeig mir » : le cas et sa chaîne ; sans : rien ne s’ouvre, le bouton reste', async () => {
    const b = { ...welt(), gelesen: { D1: true, D2: true }, quelle: 'direkt', nichtGelesen: [] }, lesung = { holen: async () => b }
    const auf = vi.fn(() => true), f = await zwillingAntwort({ q: { art: 'gefahr', tag: null, zeig: true }, fall: null }, OFFEN, { alt, lesung, werk: { frage: async () => null }, oeffne: auf })
    expect(f.gesten[0].ziel.fall).toBeTruthy(); expect(auf).toHaveBeenCalledTimes(1); expect(auf).toHaveBeenCalledWith({ fall: f.gesten[0].ziel.fall, zeig: true })
    const zu = vi.fn(() => true); await zwillingAntwort({ q: { art: 'gefahr', tag: null, zeig: false }, fall: null }, OFFEN, { alt, lesung, werk: { frage: async () => null }, oeffne: zu }); expect(zu).not.toHaveBeenCalled()
    const andere = vi.fn(() => true); await zwillingAntwort({ q: { art: 'brennt' }, fall: null }, OFFEN, { alt, lesung, werk: { frage: async () => null }, oeffne: andere, sofort: async () => alt() }); expect(andere).not.toHaveBeenCalled()
  })
  it('la poste ne laisse passer que { fall, zeig: true } ; hinZeigen ne casse jamais la réponse', () => {
    expect(zielRein({ fall: 'niemand-1', zeig: true })).toEqual({ fall: 'niemand-1', zeig: true }); expect(zielRein({ fall: 'niemand-1', zeig: 'ja' })).toEqual({ fall: 'niemand-1' }); expect(zielRein({ fall: 'niemand-1' })).toEqual({ fall: 'niemand-1' })
    expect(hinZeigen({ art: 'gefahr', zeig: true }, { zeig: { fall: 'x' } }, () => { throw new Error('zu') })).toBe(false); expect(hinZeigen({ art: 'gefahr', zeig: true }, { zeig: { haus: 'g2', raum: 'Hier hakt es' } }, (z) => z.haus === 'g2')).toBe(true); expect(hinZeigen({ art: 'wenn' }, { zeig: { fall: 'x' } }, () => true)).toBe(false)
  })
})

describe('branché : l’assistant et la ville lisent la même phrase', () => {
  const CHEFIN = { drole: 'chefin' }
  it('l’assistant : allumée, la phrase va au jumeau ; éteinte, la réponse d’hier', () => {
    AN.sprechen = true; expect(zwillingFragt('Zeig mir, was morgen gefährlich ist.', CHEFIN).q).toMatchObject({ art: 'gefahr', zeig: true }); expect(zwillingFragt('Was brennt heute?', CHEFIN).q).toEqual({ art: 'brennt' })
    AN.sprechen = false; expect(zwillingFragt('Zeig mir, was morgen gefährlich ist.', CHEFIN)).toBe(null); expect(zwillingFragt('Was brennt heute?', CHEFIN).q).toEqual({ art: 'brennt' }); AN.sprechen = true
  })
  it('dans la ville (josan-hier) : la réponse a son titre, ses cartes et le bouton du cas', async () => {
    const a = await stadtAntwort({ text: 'Zeig mir, was morgen gefährlich ist.' }, { ...welt(), gelesen: Date.parse('2026-12-23T09:00:00Z'), quelle: 'direkt', nichtGelesen: [] }, null, { jetzt: () => Date.parse('2026-12-23T09:00:00Z') })
    expect(a.titel).toMatch(/^Morgen, Donnerstag, 24\.12\.2026: 31 Std\. Arbeit in Gefahr, 2 Schichten\./); expect(a.karten.map((k) => k.name)).toEqual(['Nordhalle · 06:00–14:00 Uhr', 'Musterbau · 07:00–15:00 Uhr']); expect(a.karten[1].zeilen).toContain('Dran: Einsatzleitung · Frist 24.12.2026, 07:00 Uhr.')
    expect(a.knoepfe.map((k) => k.ziel)).toEqual([{ fall: 'fahrzeug-c' }, { fall: 'posten-b' }]); expect(a.quelle).toEqual({ art: 'gefahr' }); expect(a.zeig).toEqual({ fall: 'fahrzeug-c' })   // « zeig mir » : la page va au cas elle-même (seite/stadt-sprechen.js)
    const ohne = await stadtAntwort({ text: 'Was ist morgen gefährlich?' }, { ...welt(), gelesen: 0, quelle: 'direkt', nichtGelesen: [] }, null, { jetzt: () => Date.parse('2026-12-23T09:00:00Z') }); expect('zeig' in ohne).toBe(false)
    AN.sprechen = false; expect(await stadtAntwort({ text: 'Zeig mir, was morgen gefährlich ist.' }, { ...welt(), gelesen: 0, quelle: 'direkt', nichtGelesen: [] }, null)).toBe(null); AN.sprechen = true
  })
})

describe('« Was wäre, wenn X ausfällt? » puis « Mach das »', () => {
  const platz = { iso: '2026-12-25', zeit: '06:00-14:00', baustelle: 'Testdorf BÜ', funktion: '325 BÜP', ersetzt: 'Joris Fernbach', keiner: '', personen: [{ name: 'Kira Vorlage', gut: [], offen: ['kein Nachweis für 325 erfasst'], tun: false }] }, leer = { ...platz, iso: '2026-12-24', personen: [] }
  const b = { D1: { ma: [{ n: 'Joris Fernbach' }], o: [], bs: [] }, kern: { f: [], jetzt: 0 } }, q = { art: 'wenn', wer: 'joris fernbach' }
  const r = (summe, n = 1) => async () => ({ gelesen: true, schichten: Array.from({ length: n }, () => ({ bn: 'Testdorf BÜ', wann: 'Fr' })), summe, opt: [], ng: [] }), frag = (summe, stellen, n) => antwortAus(q, b, r(summe, n), { heute: HEUTE, liste: async () => ({ gelesen: true, stellen }) })
  it('Wily demande s’il cherche l’Ersatz ; « Mach das » rend la phrase d’ordre, la première Schicht qui a quelqu’un', async () => {
    const f = mitErsatz(await frag(480, [leer, platz])), satz = 'Such einen Ersatz für Joris Fernbach am 25.12.2026 in Testdorf BÜ'
    expect(f.saetze.filter((x) => !x.grenze).at(-1).text).toBe('Soll ich für Joris Fernbach am 25.12.2026 in Testdorf BÜ einen Ersatz suchen?')
    for (const t of ['Mach das', 'Ja', 'ok']) expect([t, (unterwegs(t, { kontext: { drole: 'chefin' }, welt: null, faden: [{ id: 'a1', f }] }) || {}).satz]).toEqual([t, satz])
  })
  it('personne ne peut entrer, ou aucune liste : rien n’est proposé, la réponse reste la même', async () => {
    const ohne = await frag(480, [leer]); expect(mitErsatz(ohne)).toBe(ohne); expect(mitErsatz(null)).toBe(null); const x = { saetze: [] }; expect(mitErsatz(x)).toBe(x)
  })
  it('une Schicht déjà ouverte : jamais « 0 Std. », les mots de la carte avant le geste', async () => {
    const eins = (await frag(0, [platz])).saetze[0].text, zwei = (await frag(0, [platz, platz], 2)).saetze[0].text
    expect(eins).toContain('verliert 1 schon offene Schicht noch eine Person.'); expect(zwei).toContain('verlieren 2 schon offene Schichten noch je eine Person.'); expect(eins + zwei).not.toMatch(/0 Std/); expect((await frag(0, [platz])).saetze[1].block).toBe('zwilling_schichten_schon'); expect((await frag(480, [platz])).saetze[1].block).toBe('zwilling_schichten')
    expect((await frag(480, [platz])).saetze[0].text).toContain('reißt das 8 Std. auf, in 1 Schicht.')
  })
})

describe('« Was wäre, wenn X ausfällt? » : une seule réponse, une fois (COORD, 24.12.)', () => {
  const platz = { iso: '2026-12-25', zeit: '06:00-14:00', baustelle: 'Testdorf BÜ', funktion: '325 BÜP', ersetzt: 'Joris Fernbach', keiner: '', personen: [{ name: 'Kira Vorlage', gut: [], offen: [], tun: false }] }
  const b = { D1: { ma: [{ n: 'Joris Fernbach' }], o: [], bs: [] }, kern: { f: [], jetzt: 0, heute: HEUTE } }, alt = () => ({ sprache: 'de', art: 'antwort', saetze: [{ text: 'Ausfall Joris Fernbach: 7,5 Std. fallen aus.', kopf: true }], gesten: [] })
  const plan = () => ({ ctxFuer: () => ({}), data: { weeks: [{ tag: 'KW52', monday: '2026-12-21', blocks: [] }], stammdaten: { mitarbeiter: [{ id: 'm', name: 'Joris Fernbach' }] } } }), warte = (ms) => new Promise((r) => setTimeout(r, ms))
  const spiel = async (stadtMs, summe, schnellMs = 40) => {
    const gezeigt = [], E = await import('../../../assistent/handelnErsatz.js'), spy = vi.spyOn(E, 'ersatzLesen').mockResolvedValue({ gelesen: true, stellen: [platz] })
    try { const f = await zwillingAntwort({ q: { art: 'wenn', wer: 'joris fernbach', roh: 'x' }, fall: null }, { drole: 'chefin' }, { alt, plan, schnellMs, zeig: (x) => gezeigt.push(x), sofort: async () => null, werk: { frage: async () => ({ gelesen: true, schichten: [{ bn: 'Testdorf BÜ', wann: 'Fr' }], summe, opt: [], ng: [] }) }, lesung: { holen: async () => { await warte(stadtMs); return b } } }); return { f, gezeigt } } finally { spy.mockRestore() }
  }
  const t = (f) => f.saetze.map((x) => x.text).filter(Boolean)
  it('la ville répond vite : rien d’autre ne s’est montré avant', async () => { const { f, gezeigt } = await spiel(5, 1350, 1500); expect(gezeigt).toEqual([]); expect(t(f)[0]).toContain('reißt das 22,5 Std. auf') })
  it('la ville tarde : la réponse rapide reste mot pour mot, la ville ajoute une ligne avec le même mot', async () => {
    const { f, gezeigt } = await spiel(600, 1350); expect(gezeigt).toHaveLength(1); expect(t(f)[0]).toBe(t(gezeigt[0])[0]); expect(t(f)[0]).toContain('7,5 Std. fallen aus')
    for (const x of t(gezeigt[0])) expect(t(f)).toContain(x); expect(t(f)).toContain('Im ganzen Team fallen damit 22,5 Std. aus: Fehlt einer, kann das Team nicht arbeiten.'); expect(t(f).join(' ')).not.toMatch(/reißt das/)
    expect(new Set(t(f)).size).toBe(t(f).length); expect(f.vorschlaege[0].text).toBe('Ja, Ersatz für Joris Fernbach suchen'); expect(f.vorschlaege).toHaveLength(1); expect(f.gesten.some((g) => g.art === 'zwilling')).toBe(true)
  })
  it('déjà ouverte : aucune heure ne change, la ville dit seulement ce qui s’ajoute', async () => { const { f } = await spiel(600, 0); expect(t(f)[0]).toContain('7,5 Std. fallen aus'); expect(t(f)).toContain('Diese Schicht war im Team schon offen. Es fehlt dort dann eine Person mehr.'); expect(t(f).join(' ')).not.toMatch(/0 Std/ ) })
  it('sans réponse rapide, ou sans réponse de la ville', () => { const s = { art: 'antwort', saetze: [], gesten: [] }; expect(mitStadtZeile(null, s)).toBe(s); expect(mitStadtZeile(s, null)).toBe(s) })
})
