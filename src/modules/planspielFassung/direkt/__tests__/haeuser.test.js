// Bauer `haeuser` : D1 dans la forme de muster/d1. L'égalité avec bauen.mjs (3 mondes inventés, à l'octet) est mesurée hors du dépôt, voir la fiche ; ici, les règles.
import { describe, expect, it } from 'vitest'
import { haeuserForm } from '../form/haeuser.js'
import { baustellenSetzen, personenSetzen } from '../form/plaetze.js'
import { HAUS_LISTE } from '../form/hausListe.js'
import { verdecktLesen } from '../rechteHaus.js'
import { ansichtenVon } from '../../../../lib/roles.js'
import { teil } from '../bauer/haeuser.js'
import { kontextNeu } from '../kontext.js'

const HEUTE = '2026-03-04', stufen = (n) => Array.from({ length: n }, (_, i) => ({ id: 's' + i, name: 'Raum ' + i, text: 'Text ' + i, leer: 'Hier wartet nichts.' }))
const haus = (h, objekte = [], mehr = {}) => ({ m: { frage: 'Frage?', antwort: 'Antwort.', kw: '2026-W10', achse: { stufen: stufen(HAUS_LISTE[h].r.length) }, objekte, inhalte: [], ...mehr } })
const schicht = (i, bs, ma, tag = '04.03.2026') => ({ id: `schicht:2026-03-02:${i}-2`, art: 'schicht', name: bs, unter: `Mittwoch, ${tag} · Frühschicht`, stufe: 's0', zustand: i ? 'ok' : 'blockiert', stunden: 8, kurz: 'Mi', weg: [{ zustand: 'ja' }, { zustand: i ? 'ja' : 'nein' }], bedingungen: [{ id: 'person', name: 'Person', zustand: i ? 'ok' : 'blockiert' }, { id: 'system', name: 'System', zustand: 'ok' }], links: ['baustelle:' + bs, ...ma] })
const PROFIL = { einsatzleitung: 'profil/einsatzleiter', projektmanager: 'profil/projektmanager', statistiker: 'profil/statistiker', chefin: 'profil/chefin', administrator: 'profil/master', teamleiter: 'profil/teamleiter' }
function welt(nBs = 3) {
  const baustellen = Array.from({ length: nBs }, (_, i) => ({ id: 'Bau ' + i, name: 'Bau ' + i })), mitarbeiter = [{ id: 'm0', name: 'Ada Muster' }, { id: 'm1', name: 'Ben Beispiel' }]
  const S = baustellen.slice(0, nBs - 1).map((b, i) => schicht(i, b.id, i ? ['person:name:Cleo Fremd'] : ['mitarbeiter:m0'])), BAU = {}
  for (const h of Object.keys(HAUS_LISTE)) if (!['sakra', 'unterkunft'].includes(h)) BAU[PROFIL[h] || h] = haus(h, h === 'einsatzleitung' ? S : [])
  BAU.mitarbeiter.m.objekte = [{ id: 'mitarbeiter:m0', art: 'person', name: 'Ada Muster', stufe: 'heute', zustand: 'ok', kurz: 'heute' }, { id: 'person:name:Cleo Fremd', art: 'person', name: 'Cleo Fremd', stufe: 's3', zustand: 'offen', grund: 'Fehlt.', links: nBs > 2 ? ['schicht:2026-03-02:1-2', 'baustelle:Bau 1'] : [] }]
  const m = (o, kwAlt) => ({ achse: { stufen: stufen(8) }, objekte: o, antwort: 'Ja.', kw: '2026-W10', ...(kwAlt ? { kwAlt } : {}) })
  const EINZEL = { bs: Object.fromEntries(baustellen.map((b, i) => [b.id, m(i < nBs - 1 ? [S[i]] : [])])), ma: { m0: m([S[0]]), m1: m([]) } }
  return { BAU, EINZEL, STAMM: { baustellen, mitarbeiter }, SAKRA: { sakra: haus('sakra').m, unterkunft: haus('unterkunft').m }, BSALT: { ['Bau ' + (nBs - 1)]: m([schicht(9, 'Bau ' + (nBs - 1), [], '25.02.2026')], '2026-W09') }, heute: HEUTE }
}

describe('planspielFassung · direkt · haeuser', () => {
  it('kein Recht auf eine Quelle eines offenen Hauses: ein Satz im Haus, nicht « nicht gelesen »', () => {
    const w = welt(); w.BAU.verwaltung.m.nichtGelesen = ['Dokumente der Mitarbeiter', 'Schulungen']; w.BAU.verwaltung.m.hinweise = ['Hinweis.']
    const { D1 } = haeuserForm({ ...w, verdeckt: (t) => /^Dokumente/.test(t) }); expect(D1.h.verwaltung.ng).toEqual(['Schulungen']); expect(D1.h.verwaltung.x).toEqual(['Dokumente der Mitarbeiter: für dein Profil nicht sichtbar.', 'Hinweis.'])
  })
  it('ein Ablauf heißt im Raum wie im Katalog, nie wie im Code (Z3, 25.12.)', () => {
    const w = welt(), roh = 'Zusatzschritt lektion_beachten aus einer Lehre mit Aktion (Schalter smart.erfahrung_verbunden)'
    w.BAU['profil/master'].m.inhalte = [{ id: 'ablauf:D5.x', art: 'ablauf', name: roh, stufe: 's0' }, { id: 'ablauf:dran:D5.netz.motorTick:3', art: 'ablauf', name: 'Weitergeben', stufe: 's0' }, { id: 'signal:y', art: 'signal', name: 'Weitergeben', stufe: 's0' }]
    const { D1 } = haeuserForm(w), [ab, si] = D1.h.administrator.r[0].i.map((l) => l.map((i) => D1.n[i]))
    expect(ab).toEqual(['Zusätzlicher Schritt aus einer Lehre', 'Schritt an die nächste Funktion weitergeben']); expect(si).toEqual(['Weitergeben'])
  })
  it('Werkstatt : was seit der Maquette läuft, steht nicht mehr unter « noch nicht gebaut »', () => {
    const w = welt(); w.BAU.zwilling.m.inhalte = ['a', 'b'].map((x) => ({ id: 'haus:element:' + x, art: 'haus', name: 'Teil ' + x, stufe: 's0', stand: 'noch nicht gebaut' }))
    expect(haeuserForm(w).D1.bauStand).toEqual([0, ['Teil a', 'Teil b']]); expect(haeuserForm({ ...w, seither: (id) => id === 'haus:element:a' }).D1.bauStand).toEqual([1, ['Teil b']])
    const wo = (id) => (id === 'haus:element:a' ? { pfad: '/ln', name: 'LN-Management', offen: true } : null)
    expect(haeuserForm({ ...w, seither: (id) => id === 'haus:element:a', seitherWo: wo }).D1.bauStand).toEqual([1, ['Teil b'], [['Teil a', '/ln', 'LN-Management', 1]]])
  })
  it('weitere Räume (PLUS) kommen hinter die eigenen, mit ihren Sachen; ohne PLUS bleibt das Haus gleich', () => {
    const w = welt(), ohne = haeuserForm(w).D1, o = { id: 'geldweg:p1', art: 'projekt', name: 'Übungsprojekt', stufe: 'geldweg', zustand: 'offen', fuenf: { geplant: 'x' }, links: ['baustelle:Bau 1'] }
    const { D1 } = haeuserForm({ ...w, PLUS: { finanzen: { stufen: [{ id: 'geldweg', name: 'Weg des Geldes', moebel: 'tresor', text: 'T', leer: 'L' }], objekte: [o] } } }), n = HAUS_LISTE.finanzen.r.length
    expect(D1.def.finanzen.r).toEqual([...ohne.def.finanzen.r, ['Weg des Geldes', 'tresor']]); expect(D1.h.finanzen.r).toHaveLength(n + 1); expect(D1.o[D1.h.finanzen.r[n].d[0]]).toMatchObject({ n: 'Übungsprojekt', l: ['bs.1'] }); expect(D1.def.statistiker).toEqual(ohne.def.statistiker)
  })
  it('hat die Form von muster/d1, und jede Verbindung zeigt auf etwas, das es gibt', () => {
    const { D1, KENN } = haeuserForm(welt())
    expect(Object.keys(D1)).toEqual(['bauStand', 'o', 'n', 'h', 'def', 'bs', 'ma', 'fz', 'achseBs', 'achseMa', 'bahn', 'bruecke']); expect(Object.keys(D1.h)).toEqual(Object.keys(HAUS_LISTE))
    for (const h in D1.def) expect(D1.h[h].r.length, h).toBe(D1.def[h].r.length)
    for (const d of D1.o) for (const l of d.l) expect(typeof l === 'number' ? D1.o[l] : D1[l.slice(0, 2)][+l.slice(3)]).toBeTruthy()
    expect(D1.bahn).toHaveLength(7); for (const r of D1.bahn) expect(r.flat()).toHaveLength(2); expect(Object.keys(D1.bruecke)).toHaveLength(8); expect(D1.bruecke.person_regel.x).toBe(1)
    expect(KENN['schicht:0-2']).toEqual(KENN['schicht:2026-03-02:0-2'])
  })
  it('G2: jede Schicht trägt ihre Kennung (Kasten und Tag); eine neue Uhrzeit ändert sie nicht, das Zusammenlegen auch nicht', () => {
    const w = welt(), kn = (x) => haeuserForm(x).D1.o.filter((o) => o.a === 'schicht').map((o) => o.kn), vor = kn(w), n = haeuserForm(w).D1.o.length; expect(vor.length).toBeGreaterThan(1); for (const k of vor) expect(k).toMatch(/^\d+-2$/)
    for (const o of w.BAU['profil/einsatzleiter'].m.objekte) o.unter = o.unter.replace('Früh', 'Spät'); expect(kn(w)).toEqual(vor); expect(haeuserForm(w).D1.o).toHaveLength(n); expect(haeuserForm(w).D1.o.filter((o) => o.a !== 'schicht' && 'kn' in o)).toEqual([])
  })
  it('was der Plan über eine Schicht sagt, liegt einmal in D1.inf, und jedes Ding dieser Schicht zeigt darauf; ohne Angaben ändert sich nichts', () => {
    const w = welt(), A = [{ k: 'treffpunkt', text: 'Tor <3>' }, { k: 'auftrag', text: 'A-2026-12' }, { k: 'hinweis', text: 'Notiz im Plan, öffnen', zu: 1, ziel: '/?ort=%2Fplan' }], S = w.BAU['profil/einsatzleiter'].m.objekte
    S[0].auskunft = A; w.BAU.wochenplan.m.objekte = [{ ...S[0], kurz: 'anders' }]; const { D1 } = haeuserForm(w), ein = D1.o.filter((d) => d.a === 'schicht' && d.i != null)
    expect(ein).toHaveLength(2); expect(ein.every((d) => d.i === 0)).toBe(true); expect(D1.inf).toEqual([[['treffpunkt', 'Tor &lt;3&gt;', ''], ['auftrag', 'A-2026-12', ''], ['hinweis', 'Notiz im Plan, öffnen', 'zu', '/?ort=%2Fplan']]]); expect(D1.infn.treffpunkt).toBe('Treffpunkt'); expect(haeuserForm(welt()).D1.inf).toBe(undefined)
  })
  it('andere Lesungen: ihre Zeilen stehen vor dem Plan, neue Dinge im ersten Haus, das gelesen ist, und was fehlt, wird gesagt', () => {
    const w = welt(), S = w.BAU['profil/einsatzleiter'].m.objekte, id = S[0].id; S[0].auskunft = [{ k: 'auftrag', text: 'A-1' }]; w.BAU.qm = { art: 'verweigert' }
    const o = { id: 'ziel:1', art: 'ziel', name: 'Ziel: Übung', zustand: 'offen', grund: 'Offen.', links: [id] }, ANSCHLUSS = { zeilen: { [id]: [{ k: 'vorort', text: 'Ada ist seit 06:00 Uhr vor Ort, 1 von 1 da.' }] }, dinge: [{ orte: [['qm', 's0'], ['chefin', 's1']], o }, { orte: [['qm', 's0']], o: { ...o, id: 'ziel:2', name: 'Nirgends' } }], luecken: [{ haus: 'chefin', was: 'Dossiers', zu: true }, { haus: 'berichte', was: 'Texte der Tagesberichte', zu: false }] }
    const { D1, KENN } = haeuserForm({ ...w, ANSCHLUSS }), d = D1.o.find((x) => x.i != null); expect(D1.inf[d.i].map((x) => x[0])).toEqual(['vorort', 'auftrag']); expect(D1.infn.vorort).toBe('Vor Ort')
    expect(KENN['ziel:1'][0].slice(0, 2)).toEqual(['chefin', 1]); expect(D1.o.some((x) => x.n === 'Nirgends')).toBe(false); expect(D1.h.chefin.x).toContain('Dossiers: für dein Profil nicht freigegeben.'); expect(D1.h.berichte.ng).toEqual(['Texte der Tagesberichte'])
    expect(haeuserForm({ ...w, ANSCHLUSS: null }).D1.o.length).toBe(D1.o.length - 1)
  })
  it('eine stornierte Schicht steht an keinem Bahnhof', () => {
    const w = welt(); w.BAU['profil/einsatzleiter'].m.objekte.push({ ...schicht(7, 'Bau 0', []), weg: [{ zustand: 'entfaellt' }] })
    for (const r of haeuserForm(w).D1.bahn) expect(r.flat()).toHaveLength(2)
  })
  it('stellt, wer heute arbeitet, auf seine Baustelle, auch wer nur im Wochenplan steht; an einem anderen Tag niemanden', () => {
    const { D1 } = haeuserForm(welt()); expect(D1.ma.map((m) => [m.n, m.h, m.b])).toEqual([['Ada Muster', 1, 0], ['Ben Beispiel', 0, undefined], ['Cleo Fremd', 1, 1]])
    expect(D1.ma[2]).toMatchObject({ np: 1, sch: 1 }); expect(D1.bs[1].p).toContain(2); expect(haeuserForm({ ...welt(), heute: '2026-03-05' }).D1.ma.some((m) => m.h)).toBe(false)
  })
  it('eine ruhende Baustelle zeigt ihre letzte Woche; ohne diese Lesung bleibt sie stehen, ohne Woche', () => {
    expect(haeuserForm(welt()).D1.bs[2]).toMatchObject({ j: 0, kw: 'KW 9', sch: 1, std: 8 }); expect(haeuserForm({ ...welt(), BSALT: null }).D1.bs[2]).toMatchObject({ j: 0, kw: '', sch: 0 })
  })
  it('ein nicht gelesenes Haus sagt „Nicht gelesen.“ in jedem Raum, nie „hier wartet nichts“', () => {
    const w = welt(); delete w.BAU.fuhrpark; w.BAU.qm = { fehler: 'x' }; w.EINZEL.ma.m1 = { fehler: 'x' }; const { D1 } = haeuserForm({ ...w, SAKRA: null })
    expect(D1.ng.map((x) => x[0])).toEqual(['sakra', 'fuhrpark', 'unterkunft', 'qm']); for (const h of ['sakra', 'fuhrpark', 'unterkunft', 'qm']) { expect(D1.h[h].a).toBe('Nicht gelesen.'); expect(D1.h[h].r).toHaveLength(D1.def[h].r.length); expect(D1.h[h].r.every((r) => r.l === 'Nicht gelesen.')).toBe(true) }
    expect(D1.ma[1].a).toBe('Nicht gelesen.'); expect(D1.fz).toEqual([])
  })
  it('ohne die Schichten der Woche stehen die Häuser trotzdem, und alles, was von ihnen lebt, sagt „nicht gelesen“', () => {
    const w = welt(); delete w.BAU['profil/einsatzleiter']; const { D1 } = haeuserForm(w)
    expect(D1.ohnePlan).toBe(1); expect(D1.ng.map((x) => x[1])).toContain('Wochenplan: nicht gelesen'); expect(D1.bahn).toHaveLength(7); expect(D1.bahn.flat(2)).toEqual([])
    expect(D1.bs.length).toBe(haeuserForm(welt()).D1.bs.length); for (const b of D1.bs) expect(b.a).toBe('Nicht gelesen.'); if (!D1.h.fahrgemeinschaft.fehlt) expect(D1.h.fahrgemeinschaft.a).not.toMatch(/\d/)
    expect(haeuserForm(welt()).D1.ohnePlan).toBeUndefined()
  })
  it('Einsatzleitung nicht gelesen, der Plan schon: Bahnhöfe und Brücken stehen, das Haus sagt es', () => {
    const voll = haeuserForm(welt()).D1, w = welt(), S = w.BAU['profil/einsatzleiter'].m.objekte; w.BAU['profil/einsatzleiter'] = { art: 'fehler', m: null, fehlt: ['Material'] }
    w.LEIT = { schichten: S.map((o) => ({ ...o, bedingungen: o.bedingungen.map((b) => (b.id === 'material' ? { ...b, zustand: 'ohne', text: 'nicht gelesen' } : b)) })) }; const { D1 } = haeuserForm(w), zahl = (b) => b.map((r) => r.map((x) => x.length))
    expect(D1.ohnePlan).toBeUndefined(); expect(zahl(D1.bahn)).toEqual(zahl(voll.bahn)); expect(D1.bruecke.material).toMatchObject({ ng: 2 }); expect(D1.bruecke.material.zu).toBeUndefined(); expect(D1.h.einsatzleitung.a).toBe('Nicht gelesen.'); expect(D1.ng).toEqual([['einsatzleitung', 'Material: nicht gelesen']])
  })
  it('Baustellen und Personen nicht einzeln gelesen: Schichten, Stunden und wer heute da ist, stehen im Plan; die Räume sagen „Nicht gelesen.“, nie „hier wartet nichts“', () => {
    const voll = haeuserForm(welt()).D1, w = welt(); for (const f of ['bs', 'ma']) { const raeume = Object.values(w.EINZEL[f])[0].achse; for (const id in w.EINZEL[f]) w.EINZEL[f][id] = { fehler: 'Nachrichten: nicht gelesen', raeume } }
    const { D1 } = haeuserForm(w), n = (b) => [b.sch, b.std, b.j, b.p, b.z, b.kw]
    expect(D1.bs.slice(0, 2).map(n)).toEqual(voll.bs.slice(0, 2).map(n)); expect(D1.ma.map((m) => [m.n, m.h, m.b, m.sch])).toEqual(voll.ma.map((m) => [m.n, m.h, m.b, m.sch]))
    for (const x of [D1.bs[0], D1.bs[1], D1.ma[0], D1.ma[1]]) { expect(x.a).toBe('Nicht gelesen.'); expect(x.r).toHaveLength(8); expect(x.r.flat()).toEqual([]) } expect([...D1.achseBs, ...D1.achseMa].every((q) => q[2] === 'Nicht gelesen.')).toBe(true); expect(D1.achseBs).toHaveLength(8)
  })
  it('aus dem Plan der Woche gelesen: eine abgesagte Schicht zählt nicht bei der Person, wie in ihrer eigenen Lesung', () => {
    const w = welt(), raeume = w.EINZEL.ma.m0.achse; for (const id in w.EINZEL.ma) w.EINZEL.ma[id] = { fehler: 'Nachrichten: nicht gelesen', raeume }
    expect(haeuserForm(w).D1.ma[0]).toMatchObject({ h: 1, sch: 1 }); for (const o of w.BAU['profil/einsatzleiter'].m.objekte) o.weg = [{ zustand: 'entfaellt' }]; expect(haeuserForm(w).D1.ma[0]).toMatchObject({ h: 0, sch: 0 })
  })
  it('hat für jede Baustelle einen eigenen Platz, auch bei 40 in einer Woche (das Skript brach bei der elften ab) und bei 250 insgesamt', () => {
    const { D1 } = haeuserForm(welt(41)); expect(new Set(D1.bs.map((b) => b.x + ',' + b.y)).size).toBe(41)
    const viele = baustellenSetzen(Array.from({ length: 250 }, (_, i) => ({ j: i < 20 ? 1 : 0, std: i, kw: '' }))); expect(viele.every((b) => Number.isFinite(b.x) && Number.isFinite(b.y))).toBe(true); expect(new Set(viele.map((b) => b.x + ',' + b.y)).size).toBe(250)
    expect(personenSetzen(Array.from({ length: 300 }, () => ({ h: 0, st: '', z: 's' })), []).every((m) => Number.isFinite(m.x))).toBe(true)
  })
  it('läuft im Kontext, mit und ohne Sakra und frühere Wochen', async () => {
    const w = welt(), K = kontextNeu({ jetzt: Date.UTC(2026, 2, 4, 9) }); for (const n of ['BAU', 'EINZEL', 'STAMM']) K.werte.set(n, w[n]); const r = await teil.rechne(K); expect(r.D1.ng.map((x) => x[0])).toEqual(['sakra', 'unterkunft']); K.werte.set('SAKRA', w.SAKRA); K.werte.set('BSALT', w.BSALT); expect((await teil.rechne(K)).D1).toEqual(haeuserForm(w).D1)
  })
  it('für ein Profil ohne Einsatzleitung: verweigert ist nicht „nicht gelesen“, Bahnhöfe und Brücken bleiben, eine Brücke ohne lesbare Quelle ist zu', () => {
    const W = welt(), S = W.BAU['profil/einsatzleiter'].m.objekte, voll = haeuserForm(welt()).D1
    for (const k of ['profil/einsatzleiter', 'profil/chefin', 'finanzen']) W.BAU[k] = { art: 'verweigert', m: null, alt: null }
    W.LEIT = { schichten: S.map((o) => ({ ...o, bedingungen: o.bedingungen.map((b) => (b.id === 'system' ? { ...b, zu: true } : b)) })) }; W.BAU.qm = { fehler: 'timeout' }
    const { D1 } = haeuserForm(W), zahl = (b) => b.map((r) => r.map((x) => x.length))
    expect(zahl(D1.bahn)).toEqual(zahl(voll.bahn)); expect(Object.keys(D1.h).filter((h) => D1.h[h].zu).sort()).toEqual(['chefin', 'einsatzleitung', 'finanzen'])
    expect(D1.h.finanzen).toMatchObject({ a: 'Für dein Profil nicht sichtbar.', zu: 1, fehlt: 1, ng: [] }); expect(D1.h.qm.a).toBe('Nicht gelesen.'); expect(D1.h.qm.zu).toBe(undefined); expect((D1.ng || []).map((x) => x[0])).toEqual(['qm'])
    expect(zahl([D1.bruecke.person_regel.r])).toEqual(zahl([voll.bruecke.person_regel.r])); expect(D1.bruecke.person_regel.x).toBe(voll.bruecke.person_regel.x); expect(D1.bruecke.system).toEqual({ r: [[], [], []], x: 0, zu: 1 })
  })
  it('Einsatzleitung zu und Wochenplan nicht gelesen: leere Bahnhöfe nur mit „nicht gelesen“ daneben', () => { const W = welt(); W.BAU['profil/einsatzleiter'] = { art: 'verweigert', m: null }; expect(haeuserForm(W).D1.ohnePlan).toBe(1) })
  it('eine Brücke ohne ihre Quelle sagt es: nicht gelesen ist nicht „nichts eingetragen“, und ohne Recht ist sie zu', () => {
    const IDS = ['person', 'einweisung', 'fahrzeug', 'fahrt', 'unterkunft', 'material', 'kraftstoff', 'system'], bruecken = (f) => { const w = welt(); w.BAU['profil/einsatzleiter'].m.objekte.forEach((o, i) => { o.bedingungen = IDS.map((id) => ({ id, ...f(id, i) })) }); return haeuserForm(w).D1.bruecke }
    const voll = (text, zustand = 'ohne') => ({ zustand, text, name: 'X: ' + text }), kurz = (b) => [b.r.map((x) => x.length), b.ng, b.zu]
    for (const b of Object.values(bruecken(() => voll('nicht gelesen')))) expect(kurz(b)).toEqual([[2, 0, 0], 2, undefined])   // alle acht, nicht nur System
    for (const b of Object.values(bruecken(() => voll('nichts eingetragen')))) expect(kurz(b)).toEqual([[2, 0, 0], undefined, undefined])   // gelesen und leer: wie bisher
    expect(kurz(bruecken((_, i) => (i ? voll('gelesen', 'ok') : voll('nicht gelesen: von Hand eingetragene Fahrten'))).fahrt)).toEqual([[1, 0, 1], 1, undefined])
    expect(kurz(bruecken(() => voll('nicht gelesen: das sehen nur Geschäftsführung und Administrator')).system)).toEqual([[2, 0, 0], undefined, 1])
    expect(kurz(bruecken(() => voll('1 wiederholter Fehler in 14 Tagen', 'offen')).system)).toEqual([[0, 2, 0], undefined, undefined])
  })
  it('System aus der Einsatzleitung der App: Fehlerliste nicht gelesen → ng ; gelesen, 0 Fehler → frei', async () => {
    const { einsatzModell } = await import('../../../planspiel1215/lesen/innen/modell1222/einsatzWoche.js'), { einsatzleitungModell } = await import('../../../planspiel1215/lesen/innen/modell1222/einsatzleitung.js')
    const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d)), week = { monday: '2026-03-02', blocks: [{ titles: tage((d) => (d < 2 ? 'Bau 0' : '')), days: tage((d) => ({ uhrzeit: d < 2 ? '07:00-15:00' : '', status: '' })), pers: [] }] }
    const system = (diagnose, profil = 'chefin') => { const w = welt(); w.BAU['profil/einsatzleiter'].m = { ...w.BAU['profil/einsatzleiter'].m, ...einsatzleitungModell(einsatzModell({ weeks: [week], mitarbeiter: [], baustellen: [], einsaetze: [], diagnose }, { profil, heute: HEUTE, rechte: ['plan'] })) }; const b = haeuserForm(w).D1.bruecke.system; return [b.r.map((x) => x.length), b.ng, b.zu] }
    expect([system(null), system(0), system(null, 'einsatzleiter')]).toEqual([[[2, 0, 0], 2, undefined], [[0, 0, 2], undefined, undefined], [[2, 0, 0], undefined, 1]])
  })
  it('eine abgesagte Schicht steht an keinem Bahnhof und auf keiner Brücke; ihr Haus behält sie', () => {
    const w = welt(); w.BAU['profil/einsatzleiter'].m.objekte.push({ ...schicht(7, 'Bau 0', []), weg: Array.from({ length: 7 }, () => ({ zustand: 'entfaellt' })) }); const { D1 } = haeuserForm(w)
    for (const r of [...D1.bahn, ...Object.values(D1.bruecke).map((b) => b.r)]) expect(r.flat()).toHaveLength(2); expect(D1.h.einsatzleitung.r[0].d).toHaveLength(3)
  })
  it('was blockiert ist und in keinem Raum liegt, wird genannt', () => {
    const w = welt(); w.BAU.qm.m.objekte = [{ id: 'mitarbeiter:m1', art: 'person', name: 'Ben Beispiel', stufe: null, zustand: 'blockiert', grund: 'Fehlt morgen' }, { id: 'mitarbeiter:m0', art: 'person', name: 'Ada Muster', stufe: null, zustand: 'ok' }]
    const { D1 } = haeuserForm(w); expect(D1.h.qm.x).toEqual(['Blockiert, aber in keinem Raum: Ben Beispiel (Fehlt morgen).']); expect(D1.h.fuhrpark.x).toEqual([])
  })
  it('ohne Recht heißt „für dein Profil nicht sichtbar“, eine gefallene Lesung bleibt „nicht gelesen“', () => {
    const w = welt(); w.BAU.verwaltung.m = { ...w.BAU.verwaltung.m, antwort: null, nichtGelesen: ['Dokumente der Mitarbeiter', 'Eintritt und Austritt'], hinweise: ['Signale: nicht gelesen.'], achse: { stufen: stufen(HAUS_LISTE.verwaltung.r.length).map((q, i) => ({ ...q, leer: i ? 'Dokumente der Mitarbeiter, Eintritt und Austritt: nicht gelesen.' : 'Eintritt und Austritt: nicht gelesen.' })) } }
    const V = haeuserForm({ ...w, verdeckt: (t, h) => h === 'verwaltung' && t === 'Dokumente der Mitarbeiter' }).D1.h.verwaltung, zu = 'Dokumente der Mitarbeiter: für dein Profil nicht sichtbar.'
    expect(V.ng).toEqual(['Eintritt und Austritt']); expect(V.x).toEqual([zu, 'Signale: nicht gelesen.']); expect(V.a).toBe(zu); expect(V.r[0].l).toBe('Eintritt und Austritt: nicht gelesen. Das heißt nicht, dass nichts da ist: Die App hat dazu keine Daten bekommen. Seite neu laden; bleibt es so, dem Administrator melden.'); expect(V.r[1].l).toBe('Eintritt und Austritt: nicht gelesen. ' + zu)
    expect(haeuserForm(w).D1.h.verwaltung.ng).toEqual(['Dokumente der Mitarbeiter', 'Eintritt und Austritt'])
  })
  it('die verdeckten Wörter folgen den Rechten der App, und ein Wort gilt nur in einem Haus, das diese Quelle liest', async () => {
    const l = await verdecktLesen('chefin'), e = await verdecktLesen('einsatzleiter'), D = 'Dokumente der Mitarbeiter'
    for (const h of Object.keys(HAUS_LISTE)) expect(l(D, h), h).toBe(false)
    expect([e(D, 'verwaltung'), e('Nachweise der Mitarbeiter', 'verwaltung'), e(D, 'fuhrpark'), e(D), e('Verlauf des Motors', 'zwilling'), e('Etwas Neues', 'verwaltung')]).toEqual([true, true, false, true, true, false])
    expect(e('Eintritt und Austritt', 'verwaltung')).toBe(ansichtenVon('einsatzleiter').every((v) => v !== 'stamm' && v !== 'dokumente'))
  })
})
