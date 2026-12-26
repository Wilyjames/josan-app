// K1 · un événement du moteur → ce que la ville en montre (f/x4.js). Sans import.
export const std = (min) => (min == null ? null : Math.round(min / 6) / 10)
const ORTP = { einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn', mitarbeiter: 'mitarbeiter', sakra: 'sakra' }
/** Le titre comme dans la ville : les véhicules DIFFÉRENTS, et dans combien de Schichten ils changent (l'app compte les Schichten). */
export function titelVon(o) {
  if (/\(in \d+ Schichten\)/.test(o.titel)) return o.titel   // le moteur le dit déjà lui-même
  const mit = (o.schritte || []).filter((x) => x.fahrzeugId), F = new Set(mit.map((x) => x.fahrzeugId)).size, n = mit.length
  return F ? o.titel.replace(/\d+ Fahrzeuge? (?:wechsel[nt]|würden? wechseln)/, () => (F === 1 ? '1 Fahrzeug würde wechseln' : F + ' Fahrzeuge würden wechseln') + (n > F ? ' (in ' + n + ' Schichten)' : '')) : o.titel
}
/** Une personne réelle prise en exemple « fällt aus » ; elle n’est jamais dite malade (le nom de l’événement « Krankmeldung » reste). */
const neutral = (t) => String(t || '').replace(/meldet sich krank/g, 'fällt aus').replace(/^krank$/, 'Ausfall')
/** La Schicht dont parle un résultat : la première touchée ; { id, baustelle, von } | null. */
const schichtVon = (e) => { const x = e && Array.isArray(e.schichten) ? e.schichten.find((y) => y && y.schichtId && y.segment) : null; return x ? { id: x.schichtId, baustelle: x.baustelle, von: x.segment.von } : null }
/** x4 : un événement entier, tel que le moteur l'a joué. */
export const szeneVon = (r) => { const wer = (r.schritte || []).map((s) => schichtVon(s.ergebnis)); return { id: r.id, titel: r.titel, gelesen: r.gelesen, grund: r.grund, gespielt: true, schritte: r.schritte.map((s, i) => {
  const e = s.ergebnis, b = e && e.optionen && e.optionen[0]
  return { t: neutral(s.t), satz: neutral(s.satz), verloren: e && e.summe ? std(e.summe.minuten) : null, offen: e && e.lage ? std(e.lage.danach.minutenOffen) : null, orte: e ? (e.profile || []).map((p) => ORTP[p.key]).filter(Boolean) : [], bester: b ? { titel: titelVon(b), satz: b.satz } : null, ohne: e && e.ohneOption ? e.ohneOption.text : null,
    schicht: wer[i] || (e ? null : wer.slice(i + 1).find(Boolean)) || null }   // un pas raconté avant le calcul parle de la même Schicht
}) } }
