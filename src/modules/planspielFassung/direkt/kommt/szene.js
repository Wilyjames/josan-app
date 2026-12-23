// K1 · un événement du moteur → ce que la ville en montre (f/x4.js). Sans import.
export const std = (min) => (min == null ? null : Math.round(min / 6) / 10)
const ORTP = { einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn', mitarbeiter: 'mitarbeiter', sakra: 'sakra' }
/** Le titre comme dans la ville : les véhicules DIFFÉRENTS, et dans combien de Schichten ils changent (l'app compte les Schichten). */
export function titelVon(o) {
  const mit = (o.schritte || []).filter((x) => x.fahrzeugId), F = new Set(mit.map((x) => x.fahrzeugId)).size, n = mit.length
  return F ? o.titel.replace(/\d+ Fahrzeuge? wechsel[nt]/, () => (F === 1 ? '1 Fahrzeug wechselt' : F + ' Fahrzeuge wechseln') + (n > F ? ' (in ' + n + ' Schichten)' : '')) : o.titel
}
/** Une personne réelle prise en exemple « fällt aus » ; elle n’est jamais dite malade (le nom de l’événement « Krankmeldung » reste). */
const neutral = (t) => String(t || '').replace(/meldet sich krank/g, 'fällt aus').replace(/^krank$/, 'Ausfall')
/** x4 : un événement entier, tel que le moteur l'a joué. */
export const szeneVon = (r) => ({ id: r.id, titel: r.titel, gelesen: r.gelesen, grund: r.grund, gespielt: true, schritte: r.schritte.map((s) => {
  const e = s.ergebnis, b = e && e.optionen && e.optionen[0]
  return { t: neutral(s.t), satz: neutral(s.satz), verloren: e && e.summe ? std(e.summe.minuten) : null, offen: e && e.lage ? std(e.lage.danach.minutenOffen) : null, orte: e ? (e.profile || []).map((p) => ORTP[p.key]).filter(Boolean) : [], bester: b ? { titel: titelVon(b), satz: b.satz } : null, ohne: e && e.ohneOption ? e.ohneOption.text : null }
}) })
