// L16 « Les dates d'un même fait » (23.12.2026) : passé, signalé, inscrit, valable, pour chaque chose que la ville montre. PUR.
// Quatre lignes toujours, dans cet ordre. Une date qui manque est dite, et la raison n'est pas la même :
//   'da'   la date est là   ·  'leer' l'app a un champ pour elle, il est vide   ·  'nie' l'app ne garde pas cette date pour cette sorte de chose
// Une source pas lue ne donne aucune fiche : son nom est dans `ng`, et la page dit « nicht gelesen ».
const L = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []), TAG = /^\d{4}-\d\d-\d\d/
const de = (t) => t.slice(0, 10).split('-').reverse().join('.')
/** Un jour seul reste un jour ; un instant devient jour et heure de Berlin. */
export function datumText(v, berlinTag) {
  if (v == null || v === '') return null
  const s = String(v); if (/^\d{4}-\d\d-\d\d$/.test(s)) return de(s)
  const ms = Date.parse(s); if (!TAG.test(s) || !Number.isFinite(ms)) return null
  const b = berlinTag(ms); return `${de(b.tag)}, ${b.uhr} Uhr`
}
/** Le jour d'une Schicht tel que la demande de carburant le garde : « 07.10.26 », « 07.10.2026 » ou « 2026-10-07 ». Illisible : null, jamais un jour deviné. */
export function tagAusText(v) { const s = String(v || ''), m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/.exec(s); if (TAG.test(s)) return s.slice(0, 10); return m && +m[2] >= 1 && +m[2] <= 12 ? `${m[3].length === 2 ? 2000 + +m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null }
const NIE = { z: 'nie' }

/** quellen : une clé par source ; null = pas lue. → { d: { kennung: [passiert, gemeldet, eingetragen, gueltig, …mehr] }, ng } ; chaque ligne = { n, z, t, was }. */
export function datenAus(q, { berlinTag, heute }) {
  const d = {}, ng = [], tx = (v) => datumText(v, berlinTag)
  const f = (v, was) => { const t = tx(v); return t ? { z: 'da', t, was } : { z: 'leer', was } }
  const kommt = (v, was) => { const x = f(v, was); return x.z === 'da' && String(v).slice(0, 10) > heute ? { ...x, was: 'steht noch bevor' } : x }
  const spanne = (a, b, was) => { const x = tx(a), y = tx(b); return x || y ? { z: 'da', t: x && y ? (x === y ? x : `${x} bis ${y}`) : x ? `ab ${x}, Ende offen` : `bis ${y}`, was } : { z: 'leer', was } }
  const setz = (id, passiert, gemeldet, eingetragen, gueltig, mehr = []) => { d[id] = [['Passiert', passiert], ['Gemeldet', gemeldet], ['Eingetragen', eingetragen], ['Gültig', gueltig], ...mehr.filter(([, x]) => x)].map(([n, x]) => ({ n, ...x })) }
  const da = (v, was) => { const x = f(v, was); return x.z === 'da' ? x : null }
  const quelle = (name, k, fn) => { if (q[k] == null) ng.push(name); else fn(q[k]) }
  quelle('Abwesenheiten', 'antraege', (l) => L(l).forEach((a) => a.id != null && setz(`abwesenheit:${a.id}`, kommt(a.von, 'erster Tag'), f(a.erstellt || a.createdAt, 'Antrag gestellt'), { z: 'nie', was: 'der Antrag ist zugleich der Eintrag' }, spanne(a.von, a.bis, 'Abwesenheit'), [['Entschieden', da(a.entschiedenAm || a.bearbeitetAm)]])))
  quelle('Weitere Anträge', 'sonstige', (l) => L(l).forEach((a) => a.id != null && setz(`antrag:${a.id}`, NIE, f(a.createdAt, 'Antrag gestellt'), { z: 'nie', was: 'der Antrag ist zugleich der Eintrag' }, NIE, [['Entschieden', da(a.entschiedenAm)]])))
  quelle('Dokumente', 'verwaltung', ({ dokumente, medizinisch }) => L(dokumente).forEach((x) => { if (x.deletedAt || medizinisch(x)) return   // un document médical garde ses dates pour lui
    setz(`dokument:${x.id}`, f(x.ausgestelltAm, 'ausgestellt'), NIE, f(x.createdAt, 'in der App angelegt'), x.ablaufAm ? { z: 'da', t: `bis ${tx(x.ablaufAm)}`, was: String(x.ablaufAm).slice(0, 10) < heute ? 'abgelaufen' : '' } : { z: 'leer', was: 'kein Ablauf eingetragen' }, [['Geprüft', da(x.pruefung && x.pruefung.am)]]) }))
  quelle('Fuhrpark', 'fuhrpark', (p) => {
    L(p.fahrzeuge).forEach((x) => setz(`fahrzeug:${x.id}`, NIE, NIE, f(x.createdAt, 'Fahrzeug angelegt'), x.tuevBis ? { z: 'da', t: `bis ${tx(x.tuevBis)}`, was: String(x.tuevBis).slice(0, 10) < heute ? 'TÜV, abgelaufen' : 'TÜV' } : { z: 'leer', was: 'TÜV' }))
    L(p.ereignisse).filter((x) => x.typ === 'panne').forEach((x) => setz(`panne:${x.id}`, f(x.datum, 'Panne'), NIE, f(x.createdAt, 'in der App angelegt'), NIE))
    for (const [ma, x] of Object.entries(p.fuehrerscheine || {})) if (x && typeof x === 'object') setz(`schein:${ma}`, NIE, NIE, f(x.createdAt, 'in der App angelegt'), x.gueltigBis ? { z: 'da', t: `bis ${tx(x.gueltigBis)}`, was: String(x.gueltigBis).slice(0, 10) < heute ? 'abgelaufen' : '' } : { z: 'leer', was: 'kein Ablauf eingetragen' }, [['Geprüft', da(x.geprueftAm)]])
  })
  quelle('Tankanfragen', 'kraftstoff', (k) => { const tx1 = new Map(L(k.transaktionen).map((t) => [String(t.anfrageId), t]))
    L(k.anfragen).forEach((a) => { const t = tx1.get(String(a.id)); setz(`anfrage:${a.id}`, a.fahrt ? kommt(a.fahrt, 'Tag der Fahrt') : { z: 'leer', was: 'Tag der Fahrt' }, f(a.createdAt, 'angefragt'), { z: 'nie', was: 'die Anfrage ist zugleich der Eintrag' }, NIE, [['Gesendet', da(t && t.gesendetAm)]]) }) })
  quelle('Unterkünfte', 'unterkunft', (l) => L(l).forEach((u) => { setz(`haus:${u.id}`, NIE, NIE, NIE, spanne(u.vertragsBeginn, u.vertragsEnde, 'Vertrag'))
    const je = new Map(); L(u.belegungen).forEach((b) => { if (!b.bett || (b.bis && b.bis.slice(0, 10) < heute)) return; const w = je.get(b.bett); if (!w || String(b.von) < String(w.von)) je.set(b.bett, b) })
    for (const [bett, b] of je) setz(`bett:${u.id}:${bett}`, kommt(b.von, 'Einzug'), NIE, NIE, spanne(b.von, b.bis, 'Belegung')) }))
  quelle('Projekte', 'projekte', (l) => L(l).forEach((p) => setz(`projekt:${p.id}`, NIE, NIE, f(p.angelegt, 'Projekt angelegt'), spanne((p.zeitraum || {}).von, (p.zeitraum || {}).bis, 'Laufzeit'))))
  quelle('Material', 'rueckgaben', (l) => L(l).forEach((r) => setz(`rueckgabe:${r.id}`, NIE, f(r.createdAt, 'Rückgabe gemeldet'), { z: 'nie', was: 'die Meldung ist zugleich der Eintrag' }, NIE)))
  quelle('Abweichungen', 'abweichungen', (l) => L(l).forEach((n) => setz(`abweichung:${n.id}`, NIE, NIE, f(n.createdAt, 'in der App angelegt'), n.frist ? { z: 'da', t: `bis ${tx(n.frist)}`, was: 'Frist zur Behebung' } : NIE)))
  quelle('Rechnungen', 'rechnungen', (l) => L(l).forEach((r) => r.nr && setz(`rechnung:${r.nr}`, spanne(r.von, r.bis, 'Leistung'), NIE, r.datum ? { z: 'da', t: tx(String(r.datum).slice(0, 10)), was: 'Rechnungsdatum' } : { z: 'leer', was: 'Rechnungsdatum' }, r.faellig ? { z: 'da', t: `zahlbar bis ${tx(String(r.faellig).slice(0, 10))}`, was: 'fällig' } : { z: 'leer', was: 'fällig' })))
  // Schichten et Leistungsnachweise de la semaine : le jour vient du plan, le reste des constats
  const abW = q.seit ? ` seit ${de(q.seit)}` : ''   // der Verlauf ist erst ab diesem Tag gelesen (nachfrage.js)
  quelle('Wochenplan', 'schichten', (l) => L(l).forEach((s) => {
    const v = (k) => (q[k] ? q[k](s) : undefined), konst = v('konstat'), nachweis = v('nachweis'), zuerst = v('ersterEintrag')
    const passiert = { z: 'da', t: `${de(s.tag)}${s.uhrzeit ? `, ${s.uhrzeit} Uhr` : ''}`, was: s.ende == null ? '' : s.ende > s.jetzt ? 'steht noch bevor oder läuft' : 'vorbei' }
    const nichtDa = (n) => ({ z: 'ng', was: n })
    setz(`schicht:${s.b}-${s.d}`, passiert, konst === undefined ? nichtDa('Durchführung') : konst ? f(konst, 'Durchführung eingetragen') : { z: 'leer', was: 'Durchführung' }, zuerst === undefined ? nichtDa('Verlauf') : zuerst ? f(zuerst, 'erster Eintrag im Verlauf' + abW) : { z: 'leer', was: 'kein Eintrag im gelesenen Verlauf' + abW }, { z: 'da', t: de(s.tag), was: 'nur an diesem Tag' })
    setz(`ln:${s.montag}:${s.b}-${s.d}`, passiert, nachweis === undefined ? nichtDa('Leistungsnachweise') : f(nachweis && nachweis.ts, 'eingereicht'), { z: 'nie', was: 'die Einreichung ist zugleich der Eintrag' }, NIE, [['Geprüft', da(nachweis && nachweis.geprueftAm)]])
  }))
  return { d, ng }
}
