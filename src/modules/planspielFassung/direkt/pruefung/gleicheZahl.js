// PLANSPIEL-FASSUNG, DIRECT : un même chiffre est le même partout. PUR : lit ce que les Teile ont livré, n'écrit rien.
//  Une ligne par chiffre dit à plusieurs endroits : { id, name, stimmen: [[qui, nombre ou null]], stand }.
//  stand : « gleich », « verschieden », « nicht gelesen » (moins de deux voix). Une voix absente vaut null, jamais 0.
const L = (x) => (Array.isArray(x) ? x : [])
const zahl = (x) => { if (typeof x === 'number') return Number.isFinite(x) ? x : null; const m = typeof x === 'string' && x.match(/-?\d[\d.]*(?:,\d+)?/); return m ? Number(m[0].replace(/\./g, '').replace(',', '.')) : null }
const n = (x, f) => (Array.isArray(x) ? x.filter(f).length : null)
const summe = (x, f) => (Array.isArray(x) ? x.reduce((s, y) => s + (f(y) || 0), 0) : null)
const tag = (min) => new Date(min * 60000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
const uhr = (x) => (typeof x === 'number' ? x : null)

/** `W` : lecteur des résultats (nom → valeur ou undefined) ; `naechste` : Schichten du Wochenplan de la semaine suivante, null = pas lu. */
export function gleicheZahlen(W, { jetzt, naechste = null } = {}) {
  const B = W('BAU') || {}, m = (d) => L(((B[d] || {}).m || {}).objekte), da = (d) => (B[d] && B[d].m ? m(d) : null), D1 = W('D1') || {}, D2 = W('D2') || {}, Z = (W('ZAHLEN') || {}).werte || {}, G = W('LNGELD') || {}, V = W('VORSCHLAG'), so = W('STUNDEOUT') || {}
  const gelesen = (d, quelle) => (L(((B[d] || {}).m || {}).nichtGelesen).some((x) => String((x && x.name) || x) === quelle) ? null : da(d))   // une maison dont la source manque n'a pas « 0 »
  const vorbei = new Set(L(V && V.woche).filter((x) => uhr(x.segment && x.segment.bis) != null && x.segment.bis <= Math.floor(jetzt / 60000)).map((x) => String(x.schichtId).split('|').slice(1).join('-')))
  const min = Math.floor(jetzt / 60000), el = da('profil/einsatzleiter') && m('profil/einsatzleiter').filter((o) => o.art === 'schicht'), lebt = (o) => !(L(o.weg)[0] && o.weg[0].zustand === 'entfaellt'), kommt = V && L(V.woche).filter((s) => uhr(s.segment && s.segment.bis) > min)
  // une nuit commencée hier est déjà partie : la Fahrgemeinschaft compte par jour, à partir d'aujourd'hui
  const kommende = V && new Set(L(V.woche).filter((s) => uhr(s.segment && s.segment.von) != null && tag(s.segment.von) >= tag(min)).map((s) => String(s.schichtId).split('|').slice(1).join('-'))), wartet = (o, b) => L(o.bedingungen).some((x) => x.id === b && (typeof x.ohne === 'number' ? x.ohne > 0 : x.zustand !== 'ok'))   // « Baustelle prüfen » n'est pas « ohne Fahrt »
  const M = D2.m || {}, geht = (M.geht && M.geht.g) || {}, ziel = L(M.ziel && M.ziel.z)[0], woche = (k, wort, i) => { const b = L((D2.sh || {}).b)[k]; if (!b || !Array.isArray(b.wo)) return null; const z = b.wo.find((x) => x[0] === wort); return z ? z[i] : 0 }, bahn = (k) => (L(D1.bahn)[k] ? L(D1.bahn[k][2]).length : null)
  const haus = (h) => ((D1.h || {})[h] || {}).a, kachel = (p, wort) => { const z = L((((D2.pr || {}).l || {})[p] || {}).z).find((x) => x[0] === wort); return z ? zahl(z[1]) : null }, elZiel = L(((((D2.pr || {}).l || {}).el || {}).rk || {}).zi).find((x) => x[0] === '0 unbesetzte Schichten')
  const zeilen = [
    ['woche.schichten', 'Schichten dieser Woche', ['Wochenplan', Z['woche.schichten']], ['Einsatzleitung', n(el, lebt)], ['Stunde', (so.woche52 || {}).schichten], ['Motor „Geht das?“', geht.sch], ['Lage', V && V.lage && V.lage.vorher.schichten]],
    ['woche.stunden', 'Stunden dieser Woche', ['Wochenplan', Z['woche.stunden']], ['Stunde', (so.woche52 || {}).stunden]],
    ['bestaetigt.schichten', 'Schichten bestätigt', ['Wochenplan', Z['bahnhof.3']], ['Bahnhof', bahn(2)], ['Stunde', woche(2, 'erledigt', 1)]],
    ['bestaetigt.stunden', 'Stunden bestätigt', ['Wochenplan', Z['bestaetigt.stunden']], ['Stunde', woche(2, 'erledigt', 2)]],
    ['durchgefuehrt.schichten', 'Schichten durchgeführt', ['Wochenplan', Z['bahnhof.4']], ['Bahnhof', bahn(3)], ['Stunde', woche(3, 'erledigt', 1)]],
    ['nachgewiesen.schichten', 'Schichten nachgewiesen', ['Wochenplan', Z['bahnhof.5']], ['Bahnhof', bahn(4)], ['Stunde', woche(4, 'erledigt', 1)], ['LN und Geld', (G.nachgewiesen || {}).schichten], ['Haus Berichte', zahl(haus('berichte'))]],
    ['nachgewiesen.stunden', 'Stunden nachgewiesen, bis jetzt', ['LN und Geld', (G.nachgewiesen || {}).stundenVorbei], ['Bahnhof der Stunde', L((L((D2.sh || {}).b)[4] || {}).j)[1]]],
    ['offen.stunden', 'Offene Stunden, ganze Woche', ['Lage', Z['lage.offen']], ['Motor „Geht das?“', zahl((geht.st || {}).offen)]],
    ['gefaehrdet.schichten', 'Schichten, die so nicht gehen, ab jetzt', ['Lage', n(kommt, (s) => s.minutenOffen > 0)], ['Einsatzleitung', n(el, (o) => o.zustand === 'blockiert' && !vorbei.has(String(o.id).slice(8)))], ['Wochenplan', n(da('wochenplan'), (o) => o.art === 'schicht' && o.zustand === 'blockiert' && o.stufe !== 'nachweis')]],
    ['gefaehrdet.stunden', 'Stunden in Gefahr, ab jetzt', ['Lage', Z['lage.gefaehrdet']], ['Motor „Vom Ziel zum Plan“', ziel && ziel.st && ziel.st.offen], ['Wochenplan', zahl(((haus('wochenplan') || '').match(/\(([\d.,]+) Std/) || [])[1])]],
    ['unbesetzt.schichten', 'Schichten nicht besetzt', ['Stunde', woche(1, 'offen', 1)], ['Profil Einsatzleitung', elZiel ? zahl(elZiel[1]) ?? (elZiel[2] === 'erreicht' ? 0 : null) : null]],
    ['fahrt.fehlt', 'Kommende Schichten ohne Fahrt', ['Haus Fahrgemeinschaft', n(da('fahrgemeinschaft'), (o) => /^ohnefahrt:/.test(o.id))], ['Profil Fahrgemeinschaft', kachel('fg', 'Schichten ohne eingetragene Fahrt')], ['Einsatzleitung', kommende && n(el, (o) => lebt(o) && kommende.has(String(o.id).slice(8)) && wartet(o, 'fahrt'))]],
    ['naechste.schichten', 'Schichten der nächsten Woche', ['Wochenplan', naechste], ['Motor „Geht das?“', zahl(L(L(geht.we)[0])[3])]],
    ['fahrzeuge', 'Fahrzeuge', ['Haus Fuhrpark', n(da('fuhrpark'), (o) => o.art === 'fahrzeug')], ['Karte', Array.isArray(D1.fz) ? D1.fz.length : null], ['Reaktion', (W('Z_bew') || {}).fzGesamt]],
    ['rechnungen.offen', 'Rechnungen offen, mit den überfälligen', ['LN und Geld', G.rechnungen && G.rechnungen.offen + G.rechnungen.ueberfaellig], ['Haus Finanzen', n(gelesen('finanzen', 'Rechnungsausgang'), (o) => /^rechnung:/.test(o.id) && ['offen', 'blockiert'].includes(o.zustand))]],
    ['betten.belegt', 'Heute untergebracht', ['Haus Unterkunft', zahl(haus('unterkunft'))], ['Karte, je Haus', summe(L(D1.o).some((o) => /Betten belegt/.test(o.k || '')) ? D1.o : null, (o) => (/^\d+ von \d+ Betten belegt/.test(o.k || '') ? zahl(o.k) : 0))]],
  ]
  return zeilen.map(([id, name, ...stimmen]) => {
    const s = stimmen.map(([wer, x]) => [wer, typeof x === 'number' && Number.isFinite(x) ? x : null]), w = s.filter((x) => x[1] != null).map((x) => x[1])
    return { id, name, stimmen: s, stand: w.length < 2 ? 'nicht gelesen' : Math.max(...w) - Math.min(...w) <= 0.051 ? 'gleich' : 'verschieden' }
  })
}
