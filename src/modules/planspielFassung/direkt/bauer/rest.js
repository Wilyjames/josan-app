// D2, der große Rest der Seite: Fälle, Verlauf, neun Motoren, Stunde, Profile, Signale, Abläufe, Einstellungen. Die Form steht in form/rest.js; hier wird nur eingesammelt.
// Pflicht sind D1 (die Plätze der Dinge), KENN (Kennung → Platz) und die Stammdatei; jeder andere Teil darf fehlen und steht dann in D2.ng.
const GERN = ['BAU', 'VERLAUF', 'FAELLE', 'MOTOREN', 'STUNDEOUT', 'PROFILE', 'SIGNALE', 'ABLAEUFE', 'EINSTELLEN']
export const teil = {
  name: 'rest', braucht: ['D1', 'KENN', 'IQ'], gern: GERN, liefert: ['D2'], tabellen: [],
  async rechne(K) {
    const { restForm } = await import('../form/rest.js'), da = (n) => (K.werte.has(n) ? K.werte.get(n) : null), { STUNDEOUT: STUNDE, ...mehr } = Object.fromEntries(GERN.map((n) => [n, da(n)]))
    return { D2: restForm({ D1: K.D1, KENN: K.KENN, mitarbeiter: K.IQ.mitarbeiter || [], heute: K.heute, kw: 'KW ' + K.kw, jetzt: K.jetzt, STUNDE, ...mehr }) }
  },
}
