// D2.lohn : der Lohn-Monat für die Seite. Nur Texte (durch s()) und Plätze ; g = Gründe, bl = worauf er wartet, nach = welche Schritte vorher fertig sein müssen, v = Adresse des Bildschirms (null: für dieses Profil nicht offen).
// Ohne Stundensatz ist der Betrag nicht bekannt: Dann steht keiner da, nie 0,00.
// p : [Platz der Person in D1 | -1, Name, was, Cent | null]. Der Betrag steht als Zahl in der Zeile: Das Recht darauf ist das des Lohn-Monats (jePerson), nicht das der Wirtschaftszahlen (ohneBetraege.js).
import { SCHRITTE } from '../../../lohn/kette1223/kette.js'
import { ROLLE } from './rest.js'
export function lohnForm(L, { s, maI, schirm, offen, weg }) {
  if (!L) return null; const k = L.kette; if (L.ng || !k) return { ng: s(L.ng || 'nicht gelesen') }
  const nach = new Map(SCHRITTE.map((x) => [x.id, [...x.nach]]))
  return { m: s(k.name), mo: k.monat, am: L.am, lf: k.laeuft ? 1 : 0, zu: k.geschlossen ? 1 : 0, bis: k.bis, n: k.offen, ak: k.aktuell ? k.aktuell.id : null, s: k.schritte.map((x) => ({
    id: x.id, n: s(x.name), st: x.stand, w: s(x.wort), z: x.zahl, d: ROLLE[x.dran] || 'zw', me: x.beiMir ? 1 : 0, g: x.grund.map(s), bl: x.blockiert.map(s), nach: nach.get(x.id) || [],
    ge: x.geste ? { t: s(x.geste.text), v: offen(x.geste.view) ? weg(x.geste.view) : null, vn: s(schirm(x.geste.view)), seg: x.geste.lohnSeg || null, an: x.geste.anker || null } : null,
    p: x.personen.map((y) => [maI(y.name), s(y.name), s(y.text), y.betrag == null || /^ohne Stundensatz/.test(y.text) ? null : Math.round(y.betrag * 100)]) })) }
}
