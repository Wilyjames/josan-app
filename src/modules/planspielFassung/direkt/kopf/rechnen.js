// G11 : die vier Zahlen im Kopf der Stadt (Nettolücke, Hauptblockade, Dringendes, geplant gegen geleistet). Eine Rechnung, rein: kein Lesen, keine Uhr, kein Name einer Person.
// Jede Schicht der Woche zählt EINMAL, mit EINEM Grund: dem ersten, der sie aufhält. Jede Zahl trägt ihre Liste `l`; die Zahl ist die Summe der Liste, nie eine zweite Zählung.
// Was die App nicht weiß, steht für sich („nicht gerechnet“, „nicht eingetragen“) und wird keiner Seite zugeschlagen.
import { L, runde } from '../faelle/hilfe.js'

/** Die Gründe in der Reihenfolge, in der eine Schicht sie braucht: [Name, Profil der App, was hilft]. */
export const GRUND = {
  niemand: ['Niemand eingeteilt', 'einsatzleiter', 'Schicht besetzen'], stelle: ['Es fehlt noch jemand im Team', 'einsatzleiter', 'Offene Stelle besetzen'],
  person: ['Person fehlt oder Nachweis gilt nicht', 'verwaltung', 'Ersatz einteilen oder den Nachweis erneuern'], fahrzeug: ['Fahrzeug steht nicht bereit', 'fuhrpark', 'Anderes Fahrzeug zuteilen oder die Prüfung erledigen'],
  zusage: ['Zusage fehlt', 'einsatzleiter', 'Bei der Person nachfragen'], einweisung: ['Einweisung fehlt', 'qm', 'Einweisung eintragen'], fahrt: ['Fahrt nicht geklärt', 'fahrgemeinschaft', 'Vorschlag zur Fahrt entscheiden'],
  unterkunft: ['Unterkunft fehlt', 'unterkunft', 'Bett suchen und eintragen'], material: ['Material nicht bereit', 'material', 'Material bereitstellen'], kraftstoff: ['Tankanfrage offen', 'kraftstoff', 'Tankanfrage beantworten'],
}
const FOLGE = Object.keys(GRUND), min = (tag, uhr, plus = 0) => Date.parse(`${tag}T${uhr}:00Z`) / 6e4 + plus, summe = (l) => runde(l.reduce((n, x) => n + x.std, 0))
/** „24.12.2026, 06:00 Uhr“ → [Tag, Uhr] */
const fristVon = (t) => { const q = /(\d\d)\.(\d\d)\.(\d{4})(?:, (\d\d:\d\d))?/.exec(String(t || '')); return q ? [`${q[3]}-${q[2]}-${q[1]}`, q[4] || '23:59'] : null }

/** „07:00–15:00 Uhr“ vorn in „geplant“: im Haus ein Text, im Wochenmodell eine Liste, in LEIT schon `zeit`. Ohne Uhrzeit null. */
export const zeitVon = (o) => { const g = o.zeit || (o.fuenf || {}).geplant, q = /^\d\d:\d\d(?:–\d\d:\d\d)? Uhr/.exec(String((Array.isArray(g) ? g[0] : g) || '')); return q ? q[0] : null }
/** Die Stunden der leeren Plätze einer Schicht: verlangte Personen mal Stunden je Person, minus was schon Namen hat („verlangt: 3 Personen · Arbeitszeit: 7,5 Std. je Person“). Ohne diese Angabe 0.
 *  JUMEAU-1 24.12. : « Woche » disait 60 Std. ouvertes là où le moteur en compte 67,5 ; une place sans nom ne comptait pas. */
export const leereStunden = (o) => { const g = (o.fuenf || {}).geplant, t = Array.isArray(g) ? g.join(' · ') : String(g || ''), v = /verlangt: (\d+) Person/.exec(t), h = /(\d+(?:,\d+)?) Std\. je Person/.exec(t); return v && h ? Math.max(0, runde(v[1] * parseFloat(h[1].replace(',', '.')) - (typeof o.stunden === 'number' ? o.stunden : 0))) : 0 }
/** Aus den Dingen der Einsatzleitung: was die Rechnung von einer Schicht braucht. `ohneJa(o)`: ihre Stunden ohne Zusage, Person für Person ; `getan(o)`: { ja, nein } Stunden mit Eintrag zur Durchführung, Person für Person, null = nicht gelesen. */
export const schichtenSchmal = (el, { tagVon, ohneJa, getan = () => null }) => el.map((o) => {
  const w = (i) => (L(o.weg)[i] || {}).zustand || null, z = /^(\d\d:\d\d)(?:–(\d\d:\d\d))? Uhr/.exec(zeitVon(o) || '')
  // eine Bedingung, deren Quelle diesem Profil zu ist oder ausfiel, ist nicht „in Ordnung“: Sie wird genannt
  const zu = L(o.bedingungen).filter((b) => GRUND[b.id] && b.zustand !== 'blockiert' && /^nicht gelesen/i.test(b.text || '')).map((b) => [b.id, b.titel || b.name || GRUND[b.id][0]])
  const leer = leereStunden(o), tat = getan(o)
  return { id: o.id, baustelle: o.name, tag: tagVon(o), von: z ? z[1] : null, bis: (z && z[2]) || null, stunden: typeof o.stunden === 'number' ? o.stunden : null, ohneJa: w(2) === 'offen' ? ohneJa(o) : 0, plan: w(1), zusage: w(2), durch: w(3), sperre: L(o.bedingungen).filter((b) => b.zustand === 'blockiert' && b.id !== 'system').map((b) => b.id), ...(leer ? { leer } : {}), ...(tat ? { getan: tat } : {}), ...(zu.length ? { ungelesen: zu } : {}) }
})

/**
 * @param schichten  schichtenSchmal(…), alle Schichten der Woche ohne die stornierten
 * @param faelle     die Fälle der App oder null (nicht gelesen)
 * @param heute, uhr Tag und Uhrzeit in Berlin, „2026-12-23“ und „14:05“
 */
export function kopfZahlen({ schichten, faelle = null, heute, uhr }) {
  const jetzt = min(heute, uhr), F = faelle && L(faelle).filter((f) => f.zustand !== 'geschlossen')
  const S = schichten.filter((s) => s.tag).map((s) => {
    const von = s.von ? min(s.tag, s.von) : null, bis = s.bis ? min(s.tag, s.bis, s.von && s.bis <= s.von ? 1440 : 0) : null
    const zeit = bis != null ? (bis <= jetzt ? 'vorbei' : von <= jetzt ? 'laeuft' : 'kommt') : s.tag < heute ? 'vorbei' : von != null && von <= jetzt ? 'laeuft' : 'kommt'
    const g = new Set(L(s.sperre)); if (s.plan === 'nein') { g.clear(); g.add('niemand') } else { if (s.plan === 'offen') g.add('stelle'); if (s.zusage === 'offen') g.add('zusage') }
    const gruende = [...g].filter((k) => GRUND[k]).sort((a, b) => FOLGE.indexOf(a) - FOLGE.indexOf(b)), grund = gruende[0] || null
    // Wer schon Ja gesagt hat, dessen Stunden stehen; jeder andere Grund hält das ganze Team auf, auch die Plätze ohne Namen
    const team = runde((s.stunden || 0) + (s.leer || 0))
    return { id: s.id, baustelle: s.baustelle, tag: s.tag, von: s.von, bis: s.bis, zeit, beginn: von ?? min(s.tag, '00:00'), grund, gruende, durch: s.durch, ungelesen: L(s.ungelesen), ohneDauer: s.stunden == null, ganz: s.stunden || 0, team, getan: s.getan || null, std: !grund ? 0 : gruende.length === 1 && grund === 'zusage' ? Math.min(s.ohneJa, s.stunden || 0) : team }
  })
  // Vorbei und geleistet ist nicht offen, auch wenn die Zusage nie kam ; ist ein Teil des Teams eingetragen, ist nur der Rest offen
  // JUMEAU-1 24.12. : « offen » veut dire la même chose dans toute la ville. Une équipe complète à qui il ne manque que la Zusage n'est pas « offen » : elle a son nombre à elle (`zusage`), comme « ohne Zusage » dans Jetzt et « zu bestätigen » dans les moteurs.
  const alleOffen = S.filter((s) => s.grund && !(s.zeit === 'vorbei' && s.durch === 'ja')).map((s) => (s.zeit === 'vorbei' && s.getan && s.getan.ja ? { ...s, std: runde(Math.min(s.std, Math.max(0, s.team - s.getan.ja))) } : s)).sort((a, b) => a.beginn - b.beginn || (a.id < b.id ? -1 : 1))
  const nurZusage = (s) => s.gruende.length === 1 && s.grund === 'zusage', haelt = alleOffen.filter((s) => s.zeit !== 'vorbei'), offen = alleOffen.filter((s) => !nurZusage(s)), vorbei = offen.filter((s) => s.zeit === 'vorbei' && (s.std > 0 || s.ohneDauer)), kommt = offen.filter((s) => s.zeit !== 'vorbei'), wartet = haelt.filter(nurZusage)

  // ── 1 · die Lücke, netto: was offen ist, minus was nach der Rechnung der Fälle noch möglich ist ──
  const moegl = new Map(), gerechnet = new Set()
  for (const f of F || []) {
    const o = L(f.optionen)[0], je = new Map(); if (!o && !f.ohneOption) continue
    for (const id of [f.objekt, ...L(f.objekte)]) if (id) gerechnet.add(id)
    for (const q of L(o && o.schritte)) if (q.objekt && typeof q.stunden === 'number') { je.set(q.objekt, (je.get(q.objekt) || 0) + q.stunden); gerechnet.add(q.objekt) }
    for (const [id, h] of je) moegl.set(id, Math.max(moegl.get(id) || 0, h))   // zwei Fälle zur selben Schicht retten sie nicht zweimal
  }
  const zeile = (s, std = s.std) => ({ id: s.id, std: runde(std), grund: s.grund, zeit: s.zeit }), kl = kommt.map((s) => ({ ...zeile(s), moeglich: gerechnet.has(s.id) ? runde(Math.min(s.std, moegl.get(s.id) || 0)) : null }))
  const kommtStd = summe(kl), mStd = F ? runde(kl.reduce((n, x) => n + (x.moeglich || 0), 0)) : null, ohneR = F ? kl.filter((x) => x.moeglich == null) : null
  // Was nicht gelesen ist, kann eine Schicht noch aufhalten: Die Lücke ist dann „mindestens“ so groß. Eine Schicht, die schon ganz offen ist, wird dadurch nicht größer
  const ngJe = new Map(); for (const s of S) if (s.zeit !== 'vorbei' && s.std < s.ganz) for (const [id, name] of s.ungelesen) { const x = ngJe.get(id) || ngJe.set(id, { id, name, schichten: 0, std: 0 }).get(id); x.schichten += 1; x.std += s.ganz - s.std }
  const ng = [...ngJe.values()].map((x) => ({ ...x, std: runde(x.std) })).sort((a, b) => FOLGE.indexOf(a.id) - FOLGE.indexOf(b.id))
  const luecke = { ...(ng.length ? { ng } : {}), offen: runde(kommtStd + summe(vorbei.map((s) => zeile(s)))), woche: runde(S.reduce((n, s) => n + s.team, 0)), schichten: S.length, ohneDauer: S.filter((s) => s.ohneDauer).length,
    kommt: { std: kommtStd, l: kl }, vorbei: { std: summe(vorbei.map((s) => zeile(s))), l: vorbei.map((s) => zeile(s)) }, zusage: { std: summe(wartet.map((s) => zeile(s))), l: wartet.map((s) => zeile(s)) },
    moeglich: mStd, netto: mStd == null ? null : runde(mStd - kommtStd), nichtGerechnet: ohneR ? { std: summe(ohneR), n: ohneR.length } : null }

  // ── 2 · die Hauptblockade: welcher Grund macht, wenn er weg ist, die meisten Stunden frei ──
  const alle = FOLGE.map((k) => {
    const da = haelt.filter((s) => s.gruende.includes(k)), nur = da.filter((s) => s.gruende.length === 1), [name, wer, hilft] = GRUND[k]
    return { grund: k, name, wer, hilft, frei: summe(nur), betroffen: summe(da), schichten: da.length, l: da.map((s) => ({ ...zeile(s), allein: s.gruende.length === 1 })), ab: da.length ? [da[0].tag, da[0].von] : null }
  }).filter((x) => x.schichten).sort((a, b) => b.frei - a.frei || b.betroffen - a.betroffen)

  // ── 3 · Dringendes: jede Sache einmal. Schichten, die heute beginnen oder laufen, je Baustelle und Grund; dazu die Fälle, deren Frist heute endet oder vorbei ist ──
  let dringend = null
  if (F) {
    const je = new Map(), fallVon = new Map(); for (const f of F) for (const id of [f.objekt, ...L(f.objekte)]) if (id) fallVon.set(id, [...(fallVon.get(id) || []), f])
    for (const s of haelt) if (s.tag <= heute) { const k = s.baustelle + '\n' + s.grund, x = je.get(k) || je.set(k, { art: 'schicht', baustelle: s.baustelle, grund: s.grund, name: GRUND[s.grund][0], wer: GRUND[s.grund][1], stufe: s.zeit === 'laeuft' ? 'jetzt' : 'heute', frist: [s.tag, s.von], schichten: [], faelle: [] }).get(k); x.schichten.push(zeile(s)); for (const f of fallVon.get(s.id) || []) if (!x.faelle.includes(f.id)) x.faelle.push(f.id) }
    const l = [...je.values()].map((x) => ({ ...x, std: summe(x.schichten) })), drin = new Set(l.flatMap((x) => x.schichten.map((s) => s.id))), offenId = new Set(alleOffen.map((s) => s.id))
    for (const f of F) {
      const q = fristVon(f.frist), ids = [f.objekt, ...L(f.objekte)].filter(Boolean), off = ids.filter((id) => offenId.has(id)); if (!q || q[0] > heute) continue
      if (off.some((id) => drin.has(id))) continue   // dieselbe Schicht steht schon oben: kein zweites Mal
      if (off.length && off.every((id) => (S.find((s) => s.id === id) || {}).tag > heute)) continue   // die Schicht beginnt später: Sie steht in der Lücke
      l.push({ art: 'fall', baustelle: f.baustelle || null, grund: null, name: f.titel, wer: f.zustaendig || null, stufe: min(q[0], q[1]) < jetzt ? 'ueberfaellig' : 'heute', frist: [q[0], /\d\d:\d\d/.test(f.frist) ? q[1] : null], schichten: [], faelle: [f.id], std: typeof f.stunden === 'number' ? runde(f.stunden) : null })
    }
    const R = { jetzt: 0, heute: 1, ueberfaellig: 2 }, wann = (x) => min(x.frist[0], x.frist[1] || '23:59'); l.sort((a, b) => R[a.stufe] - R[b.stufe] || (R[a.stufe] === 2 ? wann(b) - wann(a) : wann(a) - wann(b)) || (b.std || 0) - (a.std || 0))
    dringend = { n: l.length, jetzt: 0, heute: 0, ueberfaellig: 0, l }; for (const x of l) dringend[x.stufe] += 1
  }

  // ── 4 · geplant gegen geleistet, je Baustelle: nur Schichten, deren Zeit vorbei ist ──
  const bs = new Map(), leer = () => ({ plan: 0, ist: 0, ausgefallen: 0, unbekannt: 0, l: [] })
  const ganz = leer(); for (const s of S) {
    if (s.zeit !== 'vorbei') continue
    // Person für Person, wie die Kette der Lage: Zwei von drei eingetragen heißt zwei Drittel gearbeitet, der Rest ist nicht eingetragen
    const ja = s.getan ? Math.min(s.ganz, s.getan.ja) : s.durch === 'ja' ? s.ganz : 0, nein = s.getan ? Math.min(s.ganz - ja, s.getan.nein) : s.durch === 'nein' || s.grund === 'niemand' ? s.ganz : 0, rest = runde(s.ganz - ja - nein)
    const teile = [['ist', ja, null], ['ausgefallen', nein, s.grund === 'niemand' ? GRUND.niemand[0] : 'Nicht durchgeführt'], ['unbekannt', rest, s.durch === 'ng' ? 'Durchführung nicht gelesen' : 'Durchführung nicht eingetragen']].filter(([, h]) => h > 0)
    if (!teile.length) teile.push(s.durch === 'ja' ? ['ist', 0, null] : s.durch === 'nein' || s.grund === 'niemand' ? ['ausgefallen', 0, s.grund === 'niemand' ? GRUND.niemand[0] : 'Nicht durchgeführt'] : ['unbekannt', 0, s.durch === 'ng' ? 'Durchführung nicht gelesen' : 'Durchführung nicht eingetragen'])
    const b = bs.get(s.baustelle) || bs.set(s.baustelle, leer()).get(s.baustelle); for (const x of [ganz, b]) { x.plan += s.ganz; for (const [art, h, grund] of teile) { x[art] += h; x.l.push({ id: s.id, std: runde(h), art, grund }) } }
  }
  const rund = (x) => { const g = new Map(); for (const q of x.l) if (q.grund) { const y = g.get(q.grund) || g.set(q.grund, { grund: q.grund, schichten: 0, std: 0 }).get(q.grund); y.schichten += 1; y.std += q.std } return { ...x, plan: runde(x.plan), ist: runde(x.ist), ausgefallen: runde(x.ausgefallen), unbekannt: runde(x.unbekannt), schichten: new Set(x.l.map((q) => q.id)).size, gruende: [...g.values()].map((y) => ({ ...y, std: runde(y.std) })).sort((a, b) => b.std - a.std) } }
  const planIst = { ...rund(ganz), je: [...bs].map(([baustelle, x]) => ({ baustelle, ...rund(x) })).sort((a, b) => b.ausgefallen + b.unbekannt - a.ausgefallen - a.unbekannt || b.plan - a.plan) }
  return { stand: [heute, uhr], luecke, blockade: alle[0] || null, blockaden: alle, dringend, planIst, ...(F ? {} : { ng: ['Fälle nicht gelesen'] }) }
}
