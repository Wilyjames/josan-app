// Les réglages montrés dans chaque maison (script d'origine : ausfuhr/f/einst.js) : au plus six, ceux dont l'effet se calcule d'abord.
// Le Lohn n'a aucun réglage ici. Un effet pas calculable garde sa raison (wirkungHinweis).
import { berlin } from '../kontext.js'
import { OFFEN } from '../nachfrage.js'

const NAMEN = { einsatzleitung: 'Einsatzleitung', wochenplan: 'Wochenplan', baustelle: 'Baustellen', mitarbeiter: 'Mitarbeiter', sakra: 'Sakra', berichte: 'Berichte und Leistungsnachweise', projektmanager: 'Projektmanager', projekte: 'Projekte', teamleiter: 'Teamleiter', antraege: 'Anträge', fuhrpark: 'Fuhrpark', fahrgemeinschaft: 'Fahrgemeinschaft', kraftstoff: 'Kraftstoff', unterkunft: 'Unterkunft', material: 'Material', verwaltung: 'Verwaltung', qm: 'Qualitätsmanagement', kommunikation: 'Kommunikation', finanzen: 'Finanzen', statistiker: 'Statistiker', chefin: 'Geschäftsführung', signale: 'Signale', administrator: 'Administrator', zwilling: 'Zwilling', lohn: 'Lohn' }
const EINS = { Tage: 'Tag', Werktage: 'Werktag', Stunden: 'Stunde', Wochen: 'Woche', Fälle: 'Fall' }
const RANG = { soll: 0, frist: 4, netz: 5, schwelle: 6, selbst: 8, vertretung: 9, profilziel: 14, autonomie: 12 }
const GEMEIN = new Set(['frist.vorwarnung.bedingung_vorlauf', 'frist.vorwarnung.abfahrt'])   // agissent partout : elles ne passent pas devant les réglages propres à la maison

/** Un jour en TT.MM.JJJJ ; un instant est lu à l'heure de Berlin. */
export function tagText(x) { const t = String(x || ''), tag = /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : Number.isFinite(Date.parse(t)) ? berlin(Date.parse(t)).tag : ''; return tag ? tag.split('-').reverse().join('.') : null }
/** « 1 Tage » → « 1 Tag », « von 2 Fälle zu spät » → « von 2 Fällen zu spät ». */
export const sauber = (t) => String(t || '').replace(/\b1 (Tage|Werktage|Stunden)\b/g, (m, a) => '1 ' + EINS[a]).replace(/\bvon 1 Fälle\b/g, 'von 1 Fall').replace(/(\d+) von (\d+) Fälle zu spät/g, '$1 von $2 Fällen zu spät')

function wertText(G, r, v) {
  const g = r.grenzen || {}, o = (g.optionen || []).find((x) => x.wert === v), e = g.einheitText || ''
  if (o) return o.text
  if (r.form === 'stufe') return G.STUFEN_TEXT[v] || String(v)
  return `${String(v).replace('.', ',')}${e ? ' ' + (Number(v) === 1 && EINS[e] ? EINS[e] : e) : ''}`
}
function zeile(G, r, w) {
  const da = w.filter((x) => x.berechenbar), g = r.grenzen || {}, h = r.heute
  return {
    id: r.id, name: r.name, satz: r.satz, gruppe: G.GRUPPEN[r.gruppe] || r.gruppe, form: r.form, wert: h.wert, text: h.text,
    einheit: g.einheitText || null, min: g.min ?? null, max: g.max ?? null, schritt: g.schritt ?? null,
    optionen: g.optionen ? g.optionen.slice(0, 16).map((o) => ({ wert: o.wert, text: o.text, gesperrt: o.gesperrt || undefined }))
      : r.form === 'stufe' ? Object.entries(G.STUFEN_TEXT).filter(([k]) => Number(k) >= (g.min ?? 0) && Number(k) <= (g.max ?? 5)).map(([k, t]) => ({ wert: Number(k), text: t })) : null,
    herkunft: h.herkunft ? h.herkunft.text : null, seit: h.seit ? tagText(h.seit) : null,
    empfohlen: r.empfohlen ? { wert: r.empfohlen.wert, text: r.empfohlen.text, warum: r.empfohlen.warum } : null,
    darf: r.darf.ja, warumNicht: r.darf.ja ? null : r.darf.warum, zurueck: r.zurueck.text,
    wirkung: da.map((x) => ({ wert: x.wert, text: wertText(G, r, x.wert), satz: sauber(x.satz), saetze: [...(x.saetze || []), ...G.querSaetze(x.quer)].map(sauber), stunden: x.stunden ? { vorher: x.stunden.vorher, nachher: x.stunden.nachher, differenz: x.stunden.differenz, art: x.stunden.art } : null, faelle: x.faelle || null })),
    wirkungHinweis: da.length ? null : (w[0] && w[0].grund) || 'Wirkung nicht berechenbar',
  }
}

export const teil = {
  name: 'einstellen', behaelt: true, braucht: ['RKAT', 'EAUS', 'EWIRK'], liefert: ['EINSTELLEN'], tabellen: [],
  async rechne(K) {
    const G = await import('../../../planspiel1215/host/plan1222/regler/index.js'), alle = K.RKAT.regler, gebaeude = {}, offen = K.EWIRK === OFFEN, w = (r) => K.EWIRK[r.id] || (offen ? [{ berechenbar: false, grund: 'Wirkung wird gerechnet' }] : [])
    const platz = (r, i) => (w(r).some((x) => x.berechenbar) ? 0 : 20) + (RANG[r.art] ?? 15) + (GEMEIN.has(r.id) ? 6 : 0) + i / 100
    for (const [b, name] of Object.entries(NAMEN)) {
      if (b === 'lohn') { gebaeude[b] = { name, einstellungen: [], hinweis: G.TEXT.lohn, moeglich: 0 }; continue }
      const l = (K.EAUS[b] || []).filter((x) => x.art !== 'traeger' && !x.fest && x.art !== 'ablauf')
      const s = l.map((r, i) => ({ r, p: platz(r, i) })).sort((x, y) => x.p - y.p).slice(0, 6).map((x) => x.r)
      gebaeude[b] = { name, einstellungen: s.map((r) => zeile(G, r, w(r))), moeglich: l.length, hinweis: s.length ? null : 'Für dieses Gebäude hat die App keine eigene Einstellung.' }
    }
    const jeGruppe = {}; for (const x of alle) { const k = G.GRUPPEN[x.gruppe]; jeGruppe[k] = (jeGruppe[k] || 0) + 1 }
    const am = new Date(K.jetzt).toISOString()
    return { EINSTELLEN: {
      stand: am, gerechnetFuer: am, heute: K.heute, kw: 'KW ' + K.kw, quelle: 'Einstellungen der App (Regler), Wirkung vom Rechenkern der App',
      zahlen: { einstellungen: alle.length, jeGruppe, geaendert: alle.filter((x) => x.heute.seit).length, gezeigt: Object.values(gebaeude).reduce((n, g) => n + g.einstellungen.length, 0) },
      ...(offen ? { offen: 1 } : {}), nichtGelesen: K.RKAT.nichtGelesen || [], stufen: G.STUFEN_TEXT,
      texte: { uebernommen: G.TEXT.gespeichert, zurueck: G.TEXT.zurueck, grund: G.TEXT.grundFehlt, nichtBerechenbar: G.TEXT.nichtBerechenbar }, gebaeude,
    } }
  },
}
