// C2-ANSCHLUSS-PLAN : ce que le Wochenplan sait d'une Schicht. Tout est inventé.
import { describe, expect, it } from 'vitest'
import { namenWorte, notizText, ohneNummer, planAuskunft, KONTAKT_DARF, OEFFNEN } from '../planAuskunft1223.js'

const NAMEN = namenWorte([{ name: 'Ada Muster' }, { name: 'Ben Beispiel' }]), o = { profil: 'chefin', namen: NAMEN, ziel: '/?ort=%2Fplan' }
const kasten = (tag, mehr = {}) => ({ addr: '', ...mehr, days: [{ uhrzeit: '06:00-14:00', tp: '', ap: '', anr: '', sap: '', pnr: '', kunde: '', ...tag }] })
const von = (l, k) => l.filter((x) => x.k === k)

describe('planAuskunft', () => {
  it('der volle Tag: das Wichtigste zuerst, jede Antwort einmal', () => {
    const l = planAuskunft(kasten({ tp: 'Treffpunkt Tor 3, Bahnhofstraße', ap: 'Fr. Erfunden · 0170 5550000 · e@beispiel.invalid', anr: 'A-2026-12', sap: '45001234', pnr: 'P-7', kunde: 'Kunde Eins',
      z: { hinweise: [{ text: 'Material am Lager holen' }, { text: 'Helm und Weste mitbringen', kritisch: true }], bemerkungen: [{ text: 'Zugang nur über Bahnsteig 2' }], artDerArbeit: 'Kabelbau', betra: 'B-1', sipla: 'S-9' } }), 0, o)
    expect(l.map((x) => [x.k, x.text])).toEqual([['treffpunkt', 'Tor 3, Bahnhofstraße. Arbeitsbeginn 06:00 Uhr'], ['kontakt', 'Fr. Erfunden'], ['hinweis', 'Helm und Weste mitbringen'], ['hinweis', 'Material am Lager holen'], ['bemerkung', 'Zugang nur über Bahnsteig 2'], ['arbeit', 'Kabelbau'], ['auftrag', 'A-2026-12'], ['sap', '45001234'], ['projekt', 'P-7'], ['kunde', 'Kunde Eins'], ['betra', 'B-1'], ['sipla', 'S-9']])
    expect(JSON.stringify(l)).not.toMatch(/0170|beispiel\.invalid/)
  })
  it('was fehlt, sagt es, aber nicht mehr nach der Schicht', () => {
    expect(planAuskunft(kasten({}), 0, o)).toEqual([{ k: 'treffpunkt', text: 'nicht eingetragen', fehlt: 1 }, { k: 'kontakt', text: 'nicht eingetragen', fehlt: 1 }])
    expect(planAuskunft(kasten({}), 0, { ...o, vorbei: true })).toEqual([]); expect(planAuskunft({ days: [] }, 0, o)).toEqual([]); expect(planAuskunft(null, 3)).toEqual([])
  })
  it('eine Uhrzeit im Treffpunkt bleibt die des Treffpunkts; ein Karten-Link führt in den Plan; die Adresse des Kastens steht dabei', () => {
    expect(von(planAuskunft(kasten({ tp: '05:30 Uhr Parkplatz Süd' }), 0, o), 'treffpunkt')[0].text).toBe('05:30 Uhr Parkplatz Süd')
    expect(von(planAuskunft(kasten({ tp: 'https://maps.app.goo.gl/xyz' }), 0, o), 'treffpunkt')[0]).toEqual({ k: 'treffpunkt', text: 'Karte im Plan. Arbeitsbeginn 06:00 Uhr', ziel: o.ziel })
    expect(von(planAuskunft(kasten({ tp: 'Tor 1' }, { addr: 'Musterweg 1, Musterstadt' }), 0, o), 'treffpunkt')[0].text).toBe('Tor 1, Adresse: Musterweg 1, Musterstadt. Arbeitsbeginn 06:00 Uhr')
  })
  it('der Name des Ansprechpartners nur für die vier Profile, die ihn in der App sehen; sonst „nicht freigegeben“, nie „nicht eingetragen“', () => {
    for (const p of ['chefin', 'master', 'einsatzleiter', 'lnb', 'fuhrpark', 'qm', 'material', null]) {
      const l = planAuskunft(kasten({ ap: 'Herr Erfunden', z: { hinweise: [{ text: 'Schlüssel bei Herr Erfunden holen' }] } }), 0, { ...o, profil: p }), t = JSON.stringify(l)
      if (KONTAKT_DARF.includes(p)) expect(t).toContain('Herr Erfunden'); else { expect(t).not.toContain('Erfunden'); expect(von(l, 'kontakt')[0]).toEqual({ k: 'kontakt', text: 'für dein Profil nicht freigegeben', zu: 1 }); expect(von(l, 'hinweis')[0].text).toBe(OEFFNEN) }
    }
  })
  it('eine Notiz mit einem privaten Grund oder einem Namen erscheint nie, sie führt in den Plan', () => {
    const boese = ['Material holt ein anderer, Kollege krank', 'Baustelle: Arzttermin um 10', 'Schlüssel hat Muster', 'Posten fehlt wegen Beerdigung', 'AU liegt im Lager', 'Material 300 € bar', 'Gleis 3, Vater im Klinikum', 'kommt später', 'Urlaub ab Freitag', 'Sicherungsposten hat Polizeitermin', 'Einweisung: wohnt in der Unterkunft', '???']
    for (const t of boese) { expect(notizText(t, { namen: NAMEN, kontakt: true }), t).toBeNull(); const l = von(planAuskunft(kasten({ z: { bemerkungen: [{ text: t }] } }), 0, o), 'bemerkung'); expect(l).toEqual([{ k: 'bemerkung', text: OEFFNEN, zu: 1, ziel: o.ziel }]) }
    expect(von(planAuskunft(kasten({ z: { hinweise: boese.map((text) => ({ text })) } }), 0, { ...o, ziel: null }), 'hinweis')).toEqual([{ k: 'hinweis', text: '12 Notizen im Plan, öffnen', zu: 1 }])
  })
  it('sind die Namen der Mitarbeiter nicht gelesen, ist keine Notiz sicher', () => { expect(namenWorte(null)).toBeNull(); expect(notizText('Material am Lager holen', { namen: null })).toBeNull(); expect(notizText('Material am Lager holen', { namen: NAMEN })).toBe('Material am Lager holen') })
  it('Telefon und E-Mail gehen aus jedem Text, Datum, Uhrzeit, Kilometer und Auftrag bleiben', () => {
    for (const t of ['Tor 3, Tel. 0170 5550000', 'Tor 3 (0171/123 45 67)', 'Tor 3 +49 170 5550000', 'Tor 3 x@y.invalid', 'Tor 3 06131-555000']) expect(ohneNummer(t), t).toBe('Tor 3')
    for (const t of ['BÜ km 12,4', 'am 24.12.2026 um 05:30 Uhr', 'Auftrag 4500123456', 'A-2026-0012', 'Gleis 7, 65428 Musterstadt', '01.02.2026']) expect(ohneNummer(t), t).toBe(t)
  })
})
