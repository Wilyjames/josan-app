// Eine Ursache = eine Zeile (COORD2, 23.12.2026, Punkt A ; ANSCHLUSS-1223.md, A8). PUR.
//  80 Kosten mit demselben Vorschlag, 1 340 Meldungen ohne Frist : dieselbe Sache steht einmal da, mit ihrer Zahl und der ganzen Liste (`mitglieder`).
//  Nur die Anzeige (die Kosten beim « Statistiker », die Meldungen in jedem Haus) : die Objekte der App (BAU) und ihre Kennungen bleiben, wie sie sind (`auch` führt jede zur Zeile).
import { L } from '../faelle/hilfe.js'

const BETRAG = /[-+]?\d[\d.]*(?:,\d+)?\s*(?:€|Euro|EUR)|Betrag fehlt/g, RANG = { blockiert: 0, offen: 1, ohne: 2, ok: 3 }
const vorn = (n) => { const i = String(n || '').lastIndexOf(' – '); return i < 0 ? String(n || '') : String(n).slice(0, i) }
const hinten = (n) => { const i = String(n || '').lastIndexOf(' – '); return i < 0 ? '' : String(n).slice(i + 3) }
const ohneBetrag = (t) => String(t || '').replace(BETRAG, '').replace(/^[\s·,;.–-]+|[\s·,;–-]+$/g, '').trim()
const iso = (d) => { const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(d || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : null }
const geste = (o) => L(o.gesten).map((g) => g.name).join('|')
/** Warum eine Meldung keine Frist hat. */
const OHNE_FRIST = 'Für diese Art Meldung ist keine Frist festgelegt', OHNE_DATUM = 'Das Eingangsdatum fehlt, darum gibt es keine Frist'
/** Ein Fahrzeug wird immer genannt, auch in einer Sammelzeile (die ersten drei). */
const wen = (l) => { const w = l.filter((o) => FZ(o)).map((o) => hinten(o.name).replace(/, (seit|bis) .*$/, '')).filter(Boolean); return w.length ? `: ${w.slice(0, 3).join(', ')}${w.length > 3 ? ` und ${w.length - 3} weitere` : ''}` : '' }
/** Unbestätigte Schichten : eine Zeile mit der Summe, nicht eine Aufgabe je Baustelle. */
const WARTEN = /^(\d+) Schicht(?:en warten| wartet) auf eine Bestätigung/
const wartenGrund = (l) => (l.every((o) => WARTEN.test(o.grund || '')) ? `${l.reduce((n, o) => n + +WARTEN.exec(o.grund)[1], 0)} Schichten warten auf eine Bestätigung` : null)
/** Anträge und Nachrichten : wie viele von welcher Art, und ein Knopf, der die Liste öffnet. */
const ANTRAG = /^Neuer Antrag/, POST = /^Neue Nachricht/, LISTE = { 'Antrag öffnen': 'Anträge öffnen', 'Mitteilung öffnen': 'Gespräche öffnen' }
const artenSatz = (l) => { const je = new Map(); for (const o of l) { const a = hinten(o.name) || 'ohne Angabe der Art'; je.set(a, (je.get(a) || 0) + 1) } return [...je].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([a, n]) => `${n} × ${a}`).join(', ') + '. ' }
/** Mehrere Fristen einer Art : der Satz nennt die früheste, nicht die erste der Liste. */
const ablaufGrund = (l) => {
  const x = l.map((o) => /^(Abgelaufen seit|Schon abgelaufen|Gilt noch bis)(?: (\d\d\.\d\d\.\d{4}))?/.exec(o.grund || '')); if (!x.every(Boolean)) return null
  const d = x.map((m) => m[2]).filter(Boolean).sort((a, b) => iso(a).localeCompare(iso(b)))[0]
  return x[0][1] === 'Gilt noch bis' ? `Die erste läuft am ${d} ab` : d ? `Abgelaufen, die älteste seit ${d}` : 'Schon abgelaufen'
}
const FZ = (o) => L(o.links).map((x) => (typeof x === 'string' ? x : (x && (x.id || x.ziel)) || '')).find((x) => x.startsWith('fahrzeug:'))
const ART = {
  statistiker: { von: (o) => /^kosten:/.test(o.id), ursache: (o) => ohneBetrag(o.grund), name: (n) => `${n} Kosten ohne Baustelle`, grund: (l) => ohneBetrag(l[0].grund), zeile: (o) => [o.name, o.grund] },
  signale: { von: (o) => /^signal:/.test(o.id), ursache: (o) => vorn(o.name), name: (n, l) => (ANTRAG.test(l[0].name) ? `${n} Anträge warten auf eine Entscheidung` : POST.test(l[0].name) ? `${n} ungelesene Nachrichten` : WARTEN.test(l[0].grund || '') ? `${n} Baustellen: ${vorn(l[0].name)}` : `${n} × ${vorn(l[0].name)}${wen(l)}`), zeile: (o) => [hinten(o.name) || o.name, o.grund],
    grund: (l) => { const ab = ablaufGrund(l) || wartenGrund(l); if (ab) return ab; const arten = ANTRAG.test(l[0].name) ? artenSatz(l) : ''; const seit = l.map((o) => +((/seit (\d+) Tag/i.exec(o.grund || '') || [])[1] || 0)), m = Math.max(...seit); return m ? `${arten}${arten ? 'Der älteste' : 'Die älteste'} ist seit ${m === 1 ? '1 Tag' : `${m} Tagen`} ${l[0].stufe === 'ueberfaellig' ? 'überfällig' : 'offen'}` : arten + l[0].grund } },
}
/** Ohne Frist : der Satz, der sagt warum. */
const mitFristGrund = (o) => (o.stufe !== 'ohne_frist' || o.frist || !/^signal:/.test(o.id) ? o : { ...o, grund: [o.grund, /Ohne Datum/.test(o.grund || '') ? OHNE_DATUM : OHNE_FRIST].filter(Boolean).join('. ') + '.' })

/** Auskünfte (niemand muss etwas tun) : eine einzige Zeile, zugeklappt, mit ihrer Zahl ; geöffnet steht jede Art einmal da. */
const meldungen = (o) => +((/(\d+) Meldungen dazu/.exec(o.grund || '') || [])[1] || 1)
function auskunft(l) {
  const je = new Map(); for (const o of l) { const k = vorn(o.name); if (!je.has(k)) je.set(k, []); je.get(k).push(o) }
  const zahl = (x) => x.reduce((n, o) => n + meldungen(o), 0), arten = [...je].map(([name, x]) => [name, zahl(x), x[0].id]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), n = zahl(l)
  return { ...l[0], name: n === 1 ? '1 Auskunft' : `${n} Auskünfte`, titel: null, unter: null, zustand: 'ohne', grund: 'Nur zur Kenntnis. Niemand muss etwas tun.', verantwortlich: null, frist: null, links: [], bedingungen: [], gesten: [], fuenf: null,
    auch: l.map((o) => o.id), mitglieder: arten.map(([name, z, id]) => [name, z === 1 ? '1 Meldung' : `${z} Meldungen`, null, id]) }
}

/** Was der Server heute geschlossen hat, weil der Fall gelöst ist : eine Zeile, zugeklappt ; geöffnet jede Meldung mit Uhrzeit und Grund. Zählt nicht als Auskunft. */
const vonSelbst = (l) => ({ ...l[0], name: l.length === 1 ? '1 Meldung hat sich heute von selbst erledigt' : `${l.length} Meldungen haben sich heute von selbst erledigt`, titel: null, unter: null, zustand: 'ok', grund: 'Der Fall ist gelöst. Niemand muss etwas tun.', verantwortlich: null, frist: null, links: [], bedingungen: [], gesten: [], fuenf: null,
  auch: l.map((o) => o.id), mitglieder: l.map((o) => [o.name, o.grund, null, o.id]) })

/** Die App bündelt gleiche Kosten schon selbst (statistiker.js, ab vier) : dieselbe Zeile, kein Betrag im Kopf, die Kosten einzeln in der Liste. */
const kostenGruppe = (o) => {
  if (!/^kosten-gruppe:/.test(o.id)) return o
  const eins = L(o.bedingungen).filter((b) => /^k:/.test(b.id)), kopf = (Array.isArray(o.grund) ? o.grund : String(o.grund || '').split(' · ')).filter((x) => x && !/€/.test(x)).join(' · ')
  return { ...o, grund: kopf, fuenf: { ...(o.fuenf || {}), beweise: null }, bedingungen: L(o.bedingungen).filter((b) => !eins.includes(b)), mitglieder: eins.map((b) => { const [, n, rest] = /^(.*?), ((?:-?[\d.]+(?:,\d+)?\s*€|Betrag fehlt).*)$/.exec(b.name || '') || [null, b.name || '', '']; return [n, rest, null, b.id.replace(/^k:/, 'kosten:')] }) }
}

/** Eine Meldung über ein Fahrzeug sagt, wer es an den nächsten Tagen dieser Woche fährt (aus dem Fuhrpark-Haus ; nicht gelesen bleibt nicht gelesen). */
export function mitFahrern(objekte, fuhrpark, heute, zu = false) {
  const F = fuhrpark ? new Map(L(fuhrpark.objekte).filter((o) => /^fahrzeug:/.test(o.id)).map((o) => [o.id, o])) : null
  return L(objekte).map((o) => {
    const id = /^signal:/.test(o.id) && FZ(o); if (!id) return o
    const f = F && F.get(id), w = f && Array.isArray(f.woche) && f.woche.some((x) => x.tag === heute) ? f.woche.filter((x) => x.tag >= heute) : null
    const name = f && /^(seit|bis) |^$/.test(hinten(o.name)) ? `${vorn(o.name)} – ${[f.name, hinten(o.name)].filter(Boolean).join(', ')}` : o.name   // die Meldung nennt kein Kennzeichen : das aus dem Fuhrpark
    if (!w || w.some((x) => x.zustand == null)) return { ...o, name, grund: [o.grund, zu ? 'Wer damit fährt, ist für dein Profil nicht sichtbar' : 'Wer damit fährt, ist nicht gelesen'].filter(Boolean).join('. ') + '.' }
    const wer = [...new Set(w.filter((x) => x.zustand === 'vergeben').map((x) => x.name || 'eine Person'))]
    return { ...o, name, grund: [o.grund, wer.length ? `Bis Sonntag fährt damit: ${wer.join(', ')}` : 'Bis Sonntag fährt niemand damit'].filter(Boolean).join('. ') + '.' }
  })
}

/** Ein Notfall nennt die Schicht, in der die Person an dem Tag stand (aus dem Wochenplan der Einsatzleitung) ; ohne Treffer steht nichts da. */
export const mitSchicht = (objekte, schichten) => L(objekte).map((o) => {
  const wer = o.einsatz && /^Notfall/.test(o.name) && L(o.links).find((x) => /^mitarbeiter:/.test(x)); if (!wer) return o
  const [j, m, t] = o.einsatz.split('-'), da = L(schichten).filter((s) => s.art === 'schicht' && String(s.unter || '').includes(`${t}.${m}.${j}`) && L(s.links).includes(wer)).map((s) => s.name)
  return da.length ? { ...o, grund: `${o.grund}. Schicht an dem Tag: ${[...new Set(da)].join(', ')}.` } : o
})

/** @returns die Objekte des Hauses ; gleiche Ursache in derselben Stufe zu einer Zeile mit `auch: [id]` und `mitglieder: [[Name, Grund, Frist, Kennung]]` */
export function buendeln(objekte, haus) {
  const A = ART[haus] || ART.signale, alle = L(objekte).map(kostenGruppe)   // dieselbe Meldung steht auch bei der Geschäftsführung, beim Administrator, beim Teamleiter : auch dort eine Zeile
  const abseits = haus === 'signale' ? alle.filter((o) => o.stufe === 'auskunft') : [], wissen = abseits.filter((o) => o.zustand !== 'ok'), selbst = abseits.filter((o) => o.zustand === 'ok'), je = new Map()
  for (const o of alle) if (haus !== 'signale' || o.stufe !== 'auskunft') { const k = A.von(o) ? [o.stufe, o.zustand, A.ursache(o), geste(o)].join('||') : `id:${o.id}`; if (!je.has(k)) je.set(k, []); je.get(k).push(o) }
  return [...[...je.values()].map((l) => {
    if (l.length === 1) return mitFristGrund(l[0])
    if (POST.test(l[0].name)) l.sort((a, b) => String(b.eingang || '').localeCompare(String(a.eingang || '')))   // die neueste zuerst
    const [o] = l, wer = [...new Set(l.map((x) => x.verantwortlich).filter(Boolean))], fristen = l.map((x) => x.frist).filter(Boolean).sort((a, b) => String(iso(a)).localeCompare(String(iso(b)))), bed = new Map()
    for (const x of l) for (const b of L(x.bedingungen)) { const alt = bed.get(b.id); if (!alt || RANG[b.zustand] < RANG[alt.zustand]) bed.set(b.id, b) }
    return mitFristGrund({ ...o, name: A.name(l.length, l), titel: null, unter: null, grund: A.grund(l), verantwortlich: wer.length > 1 ? `${wer.slice(0, 2).join(', ')}${wer.length > 2 ? ` und ${wer.length - 2} weitere` : ''}` : wer[0] || null, frist: fristen[0] || null,
      links: [...new Set(l.flatMap((x) => L(x.links)))], gesten: L(o.gesten).map((g) => (LISTE[g.name] ? { ...g, name: LISTE[g.name] } : g)), bedingungen: [...bed.values()], fuenf: { ...(o.fuenf || {}), getan: null, beweise: null }, auch: l.map((x) => x.id), mitglieder: l.map((x) => [...A.zeile(x), x.frist || null, x.id]) })
  }), ...(wissen.length ? [auskunft(wissen)] : []), ...(selbst.length ? [vonSelbst(selbst)] : [])]
}
