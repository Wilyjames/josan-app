// D2, der große Rest der Seite: Fälle, Verlauf, neun Motoren, Stunde, Profile, Signale, Abläufe, Einstellungen. Die Form steht in form/rest.js; hier wird nur eingesammelt.
// KOMMTBAU und SZENBAU (kommt-neu, szen-neu) legen sich, wenn sie da sind, über die Horizonte in m.kommt und die Szenarien in m.halt.
// Pflicht sind D1 (die Plätze der Dinge), KENN (Kennung → Platz) und die Stammdatei; jeder andere Teil darf fehlen: Dann steht hier sein letzter Wert von heute
// (die Liste „Nicht gelesen“ nennt ihn mit seiner Uhrzeit, host/sagen.js), und ohne einen solchen steht er in D2.ng. Nach Mitternacht gilt kein Wert von gestern.
import { FOLGE_SCHALTER } from '../wegeFolge.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
import { berlin } from '../kontext.js'
import { darf as lohnDarf } from '../teile/lohn.js'
const GERN = ['LOHN', 'BAU', 'VERLAUF', 'FAELLE', 'MOTOREN', 'STUNDEOUT', 'PROFILE', 'SIGNALE', 'ABLAEUFE', 'EINSTELLEN', 'KOMMTBAU', 'SZENBAU', 'DRAN', 'FRISTWERK', 'QM', 'QM2', 'SAKRA']   // SAKRA : die Fristen der Unterkunft (form/ukMass.js)
export const teil = {
  name: 'rest', braucht: ['D1', 'KENN', 'IQ'], gern: GERN, liefert: ['D2'], tabellen: ['uhr'],   // Tag und Woche; alles andere kommt durch die Teile
 
  async rechne(K) {
    const [{ restForm }, { d2Fuer }] = await Promise.all([import('../form/rest.js'), import('../form/ohneRecht.js')]), alt = (n) => { const x = K.letzte && K.letzte.get(n); return x && x.gelesen != null && berlin(x.gelesen).tag === K.heute ? x.wert : null }, da = (n) => (K.werte.has(n) ? K.werte.get(n) : alt(n)), { STUNDEOUT: STUNDE, KOMMTBAU: kommtH, SZENBAU: haltS, ...mehr } = Object.fromEntries(GERN.map((n) => [n, da(n)]))
    /* Die ganzen Ereignisse kommen nach allem anderen (teile/szenen.js): bis dahin sagt eine Zeile, dass sie laufen ; eine leere Liste kennt die Seite nicht */
    const folgen = haltS == null && !!(K.spaet && K.spaet.has('SZERG')), haltJetzt = folgen ? { s: [['Ganze Ereignisse', [['jetzt', 'Sie werden gerade durchgespielt. Gleich stehen sie hier.', null, null, [], '', '']]]] } : haltS
    const D2 = restForm({ D1: K.D1, KENN: K.KENN, mitarbeiter: K.IQ.mitarbeiter || [], heute: K.heute, kw: 'KW ' + K.kw, jetzt: K.jetzt, STUNDE, kommtH, haltS: haltJetzt, ...mehr })
    /* Ohne K1 stehen die Horizonte und Szenarien der Häuser da: Das wird gesagt */
    for (const [n, wo] of [['KOMMTBAU', 'motor kommt'], ['SZENBAU', 'motor halt']]) if (da(n) == null) (D2.ng ||= []).push([wo, n === 'SZENBAU' && folgen ? 'wird gerade gerechnet' : 'von jetzt an nicht neu gerechnet'])
    /* Das Leitwerk des Quality Managers (teile/qm.js). Ohne die Liste steht dort der Grund ; ein Profil, das sie nicht sehen darf, bekommt keinen Block */
    const QM = da('QM'); if (QM && !/sichtbar/.test(QM.ng || '')) { const [{ qmForm }, { finder }, { s }, { schirmName, pfad }, { menueVon }] = await Promise.all([import('../form/qm.js'), import('../form/rest.js'), import('../form/worte.js'), import('../gesten/tabelle.js'), import('../gesten/menue.js')]), m = menueVon(K.wer ?? K.profil); D2.qm = qmForm(QM, { s, ...finder(K.D1, K.IQ.mitarbeiter || []), schirm: schirmName, weg: pfad, offen: (v) => m.has(v), zwei: da('QM2') }) }
    if (da('DRAN') == null) (D2.ng ||= []).push(['wer ist dran', 'nicht gelesen: es steht das zuständige Profil da'])
    if (schalterAn(FOLGE_SCHALTER) === true) D2.wf = 1   // die Seite empfiehlt dann wie App und Josan: zuerst der Weg ohne Hindernis (wegeFolge.js)
    if (K.erst || folgen) D2.wird = 1   // auch ohne die Ereignisse ist die Öffnung nicht zu Ende: sonst meldete die Seite ihr Kommen als Änderung ; erster Schritt einer Öffnung (oeffnen.js): die Seite sagt „wird gelesen“ statt „nicht gelesen“
    const aus = d2Fuer(D2, K.profil)
    /* Der Lohn-Monat (teile/lohn.js), nach dem Verdecken der Beträge: Sein Recht hat er schon geprüft, und nur er selbst nennt Beträge je Person */
    const LOHN = da('LOHN'); if (LOHN) { const [{ lohnForm }, { finder }, { s }, { schirmName, pfad }, { menueVon }] = await Promise.all([import('../form/lohn.js'), import('../form/rest.js'), import('../form/worte.js'), import('../gesten/tabelle.js'), import('../gesten/menue.js')]), m = menueVon(K.wer ?? K.profil); aus.lohn = lohnForm(LOHN, { s, ...finder(K.D1, K.IQ.mitarbeiter || []), schirm: schirmName, weg: pfad, offen: (v) => m.has(v) }) }
    else if (K.spaet && K.spaet.has('LOHN') && lohnDarf(K)) aus.lohn = { ng: 'wird gelesen' }
    return { D2: aus }   // Beträge nur mit dem Recht der App darauf (ich.js)
  },
}
