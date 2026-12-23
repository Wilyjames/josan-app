// C2-INFO-FAELLE lot 4 — lieu et heures d'un Vorgang retrouvés depuis sa référence hachée. Données inventées.
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { berlinMinuten, tagVon } from '../../../v2/kern/zeit.js'
import { baustelleEreignis, ficheEreignis, nachweisEreignisse, projektEreignis } from '../../../zwillingZustand/n3Emittenten1213.js'
import { lnAbgelehntEreignisse } from '../../../zwillingZustand/assistenten.js'
import { planAenderungEreignis } from '../../../zwillingZustand/planAenderung.js'
import { kurzHash } from '../../../zwillingZustand/kurzHash.js'
import { bedingungenBauen } from '../../../planspiel1215/host/plan1222/simkern/wirkung.js'
import { berufName } from '../../../planspiel1215/host/konzeptKriseModell1221.js'
import { geber, spiele } from './_motorenwelt.js'
import { md5 } from '../motoren/md5.js'
import { nachWoche, OHNE, ortFinder, vorgangOrt } from '../motoren/vorgangOrt.js'
import { seitAus, teil } from '../teile/motoren.js'

for (const [montag, W, tag] of [['2026-12-21', '21.12-27.12.26', '2026-12-23'], ['2028-02-28', '28.02-05.03.28', '2028-03-01']]) {
  const m = (t, u) => berlinMinuten(t, u), schichten = { [`${W}|0|2`]: { baustelle: 'Nord', von: m(tag, '20:00'), bis: m(tag, '23:30') }, [`${W}|1|2`]: { baustelle: 'Süd', von: m(tag, '06:00'), bis: m(tag, '08:00') } }
  const leute = { [`${W}|0|2`]: ['p1', 'p2'], [`${W}|1|2`]: ['p1'] }, jetzt = m(tag, '10:00')
  const nachweise = [{ id: 'p1|maDokument|d9', person: 'p1', schichten: [`${W}|0|2`] }]
  const finde = ortFinder({ schichten, leute, projekte: [{ id: 'PR-1', name: 'Nord' }, { id: 'PR-2', name: 'West' }], personen: ['p1', 'p2', 'p3'], fahrzeuge: ['f1'], nachweise })
  const o = { finde, schichten, leute, jetzt, tagVon }, V = (teil, typ, mehr = {}) => ({ teile: [`dossier:${teil}`.toLowerCase()], ursachen: [{ typ }], schichten: [], minuten: null, frist: m(tag, '00:00'), wo: '', ...mehr })
  const E = (e) => `${e.objektArt}:${e.objektRef}`
  describe(`Vorgang mit Ort · Woche ab ${montag}`, () => {
    it('erkennt jede gehashte Meldung der App wieder, mit den kommenden Stunden', () => {
      const da = { wo: 'Nord', minuten: 210, ids: [`${W}|0|2`], grund: null }
      expect(vorgangOrt(V(E(projektEreignis({ id: 'PR-1' })), 'anfrage'), o)).toMatchObject(da)
      expect(vorgangOrt(V(E(baustelleEreignis('Nord')), 'baustellenende'), o)).toMatchObject(da)
      expect(vorgangOrt(V(E(ficheEreignis({ id: 'p2' })), 'aufnahme'), o)).toMatchObject(da)
      expect(vorgangOrt(V(E(nachweisEreignisse({ dossiers: [{ id: 'p1|maDokument|d9', person: { maId: 'p1' }, stueck: {} }] })[0]), 'nachweis_ablauf'), o)).toMatchObject(da)
      expect(vorgangOrt(V(E(lnAbgelehntEreignisse([{ key: `${W}|0|2`, lnStatus: 'abgelehnt' }])[0]), 'ln_abgelehnt'), o)).toMatchObject(da)
      expect(vorgangOrt(V(`schicht:${W}:0:2`, 'auftrag_geaendert'), o)).toMatchObject(da)
    })
    it('der fehlende Fahrer: seine Schichten an diesem Tag, die Person und wie viele im Team sind', () => {
      const x = vorgangOrt(V('fahrzeug:fg-' + createHash('md5').update(`fahrt-fahrer-fehlt:p1:${tag}`).digest('hex').slice(0, 16), 'fahrer_fehlt'), o)
      expect(x).toMatchObject({ wo: 'Nord', minuten: 210, grund: null }); expect(x.ids).toHaveLength(2); expect(x).toMatchObject({ person: 'p1', team: 2 })
    })
    it('die Planänderung nennt die Baustellen der Woche und sagt, was die Meldung nicht weiß', () => {
      const e = planAenderungEreignis({ tag: W, monday: new Date(montag + 'T00:00:00') }, ['Erfunden A'])
      expect(vorgangOrt(V(E(e), 'schicht_verschoben', { frist: m(montag, '00:00') }), o)).toEqual({ wo: 'Nord, Süd', minuten: null, ab: null, ids: [], person: null, team: null, grund: 'Die Meldung nennt nur die Woche. Welche Schicht sich geändert hat, steht nicht darin.' })
    })
    it('nichts wird geraten: unbekannt, vorbei, ohne Schicht und ohne Recht sagen es', () => {
      expect(vorgangOrt(V('dokument:0123456789abcdef', 'nachweis_ablauf'), o)).toMatchObject({ wo: null, minuten: null, grund: OHNE })
      expect(vorgangOrt(V(`schicht:${W}:1:2`, 'x'), o)).toMatchObject({ wo: 'Süd', minuten: null, grund: 'Die Schicht ist schon vorbei.' })
      expect(vorgangOrt(V(E(projektEreignis({ id: 'PR-2' })), 'anfrage'), o)).toMatchObject({ wo: 'West', minuten: null, grund: 'Dafür steht im gelesenen Plan keine kommende Schicht.' })
      expect(vorgangOrt(V('funktion:f-1', 'x'), o).grund).toBe('Betrifft das Büro, keine Baustelle.')
      expect(vorgangOrt(V(E(baustelleEreignis('Nord')), 'baustellenende'), { ...o, plan: false }).wo).toBe(null)
    })
    it('was der Vorgang schon hat, bleibt; die laufende Woche steht vorn', () => {
      const v = V('schicht:x', 'nicht_verfuegbar', { schichten: [{ id: `${W}|0|2` }], minuten: 210, wo: 'Nord' }); expect(vorgangOrt(v, o)).toMatchObject({ wo: 'Nord', minuten: 210, grund: null, person: null, team: 2 })
      const l = [{ n: 'ohne', ort: { ab: null } }, { n: 'spät', ort: { ab: { von: 99 } } }, { n: 'jetzt', ort: { ab: { von: 5 } } }]; expect(nachWoche(l, { von: 0, bis: 10 }).map((x) => x.n)).toEqual(['jetzt', 'spät', 'ohne'])
      expect(seitAus([{ id: 'ereignis:aufnahme:person:AB', erste_am: '2027-01-04T08:00:00Z' }, { id: 'kompass:x' }])({ teile: ['dossier:person:ab'] })).toBe('2027-01-04')
    })
  })
}
it('md5 wie der Server', () => { for (const t of ['', 'a', 'fahrt-fahrer-fehlt:ma-ü:2026-12-23', 'x'.repeat(55), 'x'.repeat(56), 'y'.repeat(200)]) expect(md5(t)).toBe(createHash('md5').update(t).digest('hex')) })
it('im Motor 3 kommen Stunden, Beginn und Meldetag an, ein Schritt sagt seinen Ort', async () => {
  const id = '04.01-10.01.27|0|1', v = { ...geber().VORG.vorgaenge[0], teile: ['dossier:person:' + kurzHash('person|p1')], schichten: [], minuten: null, frist: null, wo: '' }
  const { K, schlecht } = await spiele([teil], { VORG: { vorgaenge: [v] }, ROH: { dossiers: [1], leute: { [id]: ['p1'] }, schichten: { [id]: { baustelle: 'Nord', von: berlinMinuten('2027-01-05', '20:00'), bis: berlinMinuten('2027-01-06', '04:00') } } }, FAKT: [{ id: 'ereignis:aufnahme:person:' + kurzHash('person|p1'), erste_am: '2027-01-02T08:00:00Z' }],
    ABL: { links: [], punkte: [{ name: 'A', schritt: { position: 1, von: 2, titel: 'T', profile: [] }, wo: 'Süd', stunden: { wert: null, grund: 'Mehrere Baustellen' }, seit: '2027-01-01' }] } })
  expect(schlecht).toEqual([]); const f = K.MOTTEIL.folgen.ergebnis
  expect(f.liste[0]).toMatchObject({ stunden: 8, ab: 'Di 05.01.2027, 20:00–04:00 Uhr', ohne: null, seit: '02.01.2027', person: 'Erfunden Eins', team: 1, schichten: ['schicht:0-1'] }); expect(f.wartetBeiSchritt[0]).toMatchObject({ wo: 'Süd', stunden: null, ohne: 'Mehrere Baustellen', seit: '01.01.2027' })
})
it('Beruf statt Code; ohne angelegtes Haus heißt die Unterkunft nicht „erfüllt“', () => {
  expect(berufName('275')).toBe('Monteur / Lokführer'); expect(berufName('999')).toBe('999')
  const u = (o) => bedingungenBauen([], [], o).find((b) => b.key === 'unterkunft'); expect(u({ gelesen: { unterkunft: true } }).danach).toBe('gut'); expect(u({ gelesen: {}, hinweis: { unterkunft: 'Es ist noch keine Unterkunft angelegt.' } })).toMatchObject({ danach: null, hinweis: 'Es ist noch keine Unterkunft angelegt.' })
})
