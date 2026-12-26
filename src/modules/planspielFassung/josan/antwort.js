// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE ANTWORT (S7-EINS, 23.12.2026). PUR (le moteur est donné par `rechne`).
//  « Was brennt heute? », « Wer kann einspringen? », « Was passiert, wenn … ausfällt? », et les questions à un chiffre.
//  Les cas, leur ordre et leurs Wege sont ceux de la page : D2.f par stadt.js#faelleVon, le calcul par le fichier de la ville (rechenwerk.js).
//  Un cas que le moteur ne calcule pas garde les Handgriffe de l'app (D2.f[…].opt), comme dans la page. Rien n'est écrit : « Gerechnet, nicht ausgeführt. »
//  null : la ville ne sait pas répondre à cela (nom inconnu, autre semaine) ; Josan répond alors comme hier. Pas lu : dit, jamais 0.
// ============================================================
import { alsVorschlag } from '../../../lib/zwilling/alsVorschlag1226.js'; import { faelleVon, fallVon, fallZurSchicht, siehtGanzes, beiDir } from './stadt.js'
import { finde, flach, imSatz, tagAus, andereWoche, plusTage, zeitIm } from './frage.js'
import { funktionsCode } from '../../../lib/funktionen.js'
import { zahlAntwort, FRAGEN } from './zahlen.js'
import { wasJetzt } from '../../../lib/assistent/wissen/fragen/folgen.js'
import { loesungFuer } from '../../../lib/assistent/wissen/fragen/loesung1224.js'
import { ersatzName, nichtGefunden, aehnliche } from '../../../lib/assistent/wissen/fragen/personFrage.js'
import { erfahrungSatz, entschiedenAntwort } from './gedaechtnis.js'

const L = (x) => (Array.isArray(x) ? x : []), ein = (l) => [...new Set(l.filter(Boolean))], T = (iso) => { const [j, m, t] = iso.split('-'); return `${t}.${m}.${j}` }
export const std = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE') + ' Std.'
const stdM = (m) => std(m / 60), ABC = 'ABC', zahl = (n, e, v) => `${n.toLocaleString('de-DE')} ${n === 1 ? e : v}`
const WTAG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], TT = (iso) => `${WTAG[new Date(iso + 'T12:00:00Z').getUTCDay()]}, ${T(iso)}`
/** « am Freitag, 25.12.2026 » · « von Freitag, 25.12.2026 bis Sonntag, 27.12.2026 » ; `echt` : heute heißt heute. */
const wannWort = (z, echt) => (z.von !== z.bis ? `von ${z.von === echt ? 'heute' : TT(z.von)} bis ${TT(z.bis)}` : z.von === echt ? `heute, ${T(z.von)}` : `am ${TT(z.von)}`)
/** Was der Satz außer Tag und Ort noch eingrenzt : Nachtschicht, Funktion. null : nichts · false : eine Funktion, die der Katalog nicht kennt. */
export function engIm(text, ohne = '') {
  const t = ohne ? String(text).replace(new RegExp(ohne.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ' ') : String(text), n = ` ${flach(t)} `, w = t.split(/[^\p{L}\d]+/u).filter((x) => x.length > 2), nacht = / (nachts?|nachtschicht(?:en)?|nachtdienst) /.test(n), fn = ein(w.map((x) => funktionsCode(x)))
  const als = /(?:^|\s)als (?:(?:ein|eine|einen|der|die|den) )?([\p{L}\d]+)/iu.exec(t); if (als && !funktionsCode(als[1])) return false
  return nacht || fn.length ? { nacht, fn } : null
}
const satz = (text, block) => ({ text, ...(block ? { block } : { kopf: true }) }), grenze = (text) => ({ text, grenze: true })
const ende = (t) => String(t || '').trim().replace(/[.\s]+$/, '') + '.'
const viele = (l, n = 3) => (l.length > n ? `${l.slice(0, n).join(', ')} und ${l.length - n} weitere` : l.join(', '))
const MAT = { achtung: 'noch nicht sicher', rot: 'fehlt' }
export const NUR_GERECHNET = 'Gerechnet, nicht ausgeführt. Du entscheidest.'

const offnen = (ziel, text) => ({ id: 'zwilling', art: 'zwilling', ziel, text })
const fallKnopf = (f) => offnen({ fall: f.id }, `Im Digitalen Zwilling öffnen: ${f.ti}`)
const fertig = (saetze, gesten = [], mehr = {}) => ({ sprache: 'de', art: 'antwort', saetze, gesten, ...mehr })

/** Le nom d'un Weg, comme la page l'écrit (seite/teile/a2-szene.js#titelO) : des personnes et des véhicules différents. */
export function wegTitel(o) {
  const nf = L(o.wahl).filter((s) => s.fz && s.fz.art !== 'bleibt').length, p = L(o.p).length, f = L(o.f).length
  return [p ? (p === 1 ? '1 Person könnte einspringen' : p + ' Personen könnten einspringen') : '', f ? (f === 1 ? '1 Fahrzeug würde wechseln' : f + ' Fahrzeuge würden wechseln') + (nf > f ? ` (in ${nf} Schichten)` : '') : ''].filter(Boolean).join(', ') || o.titel
}
/** « für 200 zulässig, noch zu bestätigen: kein Nachweis … » se contredit : la raison seule, jamais « zulässig » (COORD4, 23.12 ; la même règle que wochenVorschlag.js). */
const ohneUrteil = (t) => String(t || '').replace(/^für [^,;]+ zulässig, noch zu bestätigen: /u, '').replace(/^(für [^,;]+) zulässig, /u, '$1 ').replace(/^zulässig, aber die Schicht/u, 'Die Schicht')
/** Un Weg du moteur en une carte : heures, personne, véhicule, trajet, lit, Nachweis, matériel. */
export function wegKarte(o, i, { D1, ged = null }) {
  const W = L(o.wahl), bes = W.flatMap((w) => L(w.bes)), NM = (p) => (L(D1.ma)[p] || {}).n || 'Name nicht gelesen', FZ = (f) => (L(D1.o)[f] || {}).n || 'Fahrzeug', fz = W.filter((w) => w.fz && w.fz.art !== 'bleibt')
  const p = ein(bes.map((b) => (b.p >= 0 ? `${NM(b.p)} (${b.fn})` : ''))), gr0 = ein(bes.flatMap((b) => L(b.gr)).map(ohneUrteil)), ohneN = gr0.filter((t) => /kein Nachweis für|Nachweis für .* abgelaufen/.test(t)), gr = [...ohneN, ...gr0.filter((t) => !ohneN.includes(t))], mat = ein(W.map((w) => MAT[w.mat])), erf = ein(W.flatMap((w) => L(w.bes).map((b) => { const t = b.p >= 0 ? erfahrungSatz(ged, b.p, w.b) : null; return t && `${NM(b.p)} ${t}` }))), ohneWort = (t) => String(t || '').replace(/^Fahrt nicht/, 'nicht')
  return { name: `Weg ${ABC[i]}: ${alsVorschlag(wegTitel(o))}`, pastille: stdM(o.ger), zeile: [
    ende(o.satz),
    p.length ? `Wer: ${viele(p)}.` : '',
    fz.length ? `Fahrzeug: ${viele(ein(fz.map((w) => (w.fz.f >= 0 ? `${FZ(w.fz.f)}, ${w.fz.text}` : w.fz.text))))}.` : 'Fahrzeug: kein Wechsel nötig.',
    bes.length ? `Fahrt: ${viele(ein(bes.map((b) => ohneWort(b.fahrt && b.fahrt.text)))) || 'nicht gelesen'}.` : '',
    bes.length ? `Bett: ${viele(ein(bes.map((b) => b.uk && b.uk.text))) || 'nicht gelesen'}.` : '',
    gr.length ? `${ohneN.length ? 'Nachweis fehlt' : 'Nachweis'}: ${ende(gr.slice(0, 2).join(' · '))}` : bes.length ? 'Nachweis: nichts offen.' : '',
    mat.length ? `Material: ${mat.join(', ')}.` : '',
    gr.some((t) => /noch nicht geprüft/.test(t)) ? 'Vor dem Einteilen prüfen: Ein gültiger Nachweis ist nicht gelesen.' : '',
    erf.length ? `Erfahrung: ${viele(erf, 2)}.` : '',
  ].filter(Boolean).join('\n') }
}
/** Un Weg que l'app nomme sans le calculer. */
const handgriff = (o, i) => ({ name: `Weg ${ABC[i]}: ${o.n}`, pastille: o.std ? std(o.std) : '', zeile: [o.t ? ende(o.t) : '', L(o.p).length ? `Wer: ${viele(o.p)}.` : '', L(o.f).length ? `Fahrzeug: ${viele(o.f)}.` : ''].filter(Boolean).join('\n') })
const karten = (l, block) => l.map((k) => ({ text: '', block, karte: k }))
/** Ce qui manque au cas (D2.f[…].bed) : véhicule, trajet, lit, Nachweis. */
const fehlt = (f) => L(f.bed).filter((b) => b[2] === 'x' || b[2] === 'w').map((b) => (b[1] ? `${b[0]}: ${b[1]}` : b[0]))

/** Les Wege d'un cas : { wege: [carte], grund } ; le moteur quand il sait, sinon ceux de l'app. */
async function wegeVon(f, b, rechne, max) {
  if (b.kern && b.kern.faelle && b.kern.faelle[f.id]) {
    const r = await rechne({ art: 'fall', id: f.id }); if (!r.gelesen) return { wege: [], grund: `Die Wege sind gerade nicht gerechnet: ${r.grund}` }
    return { wege: r.opt.slice(0, max).map((o, i) => wegKarte(o, i, b)), grund: r.opt.length ? '' : (r.ohne && r.ohne.text) || 'Kein Weg gefunden.' }
  }
  const l = L(f.opt).slice(0, max); return { wege: l.map(handgriff), grund: l.length ? '' : L(f.oo).join(' ') || 'Für diesen Fall ist kein Weg gerechnet.' }
}
/** Un cas en une carte ; `mit` : son premier Weg dans la même carte. */
function fallKarte(f, w, mit) {
  const m = fehlt(f), k = mit && w.wege[0]
  return { name: f.ti, pastille: f.z === 'x' ? 'blockiert' : 'wartet', zeile: [ende(f.x), f.st ? `Es geht um ${std(f.st)}` : '', f.bis ? `Frist: ${f.bis}.` : '', m.length ? `Es fehlt: ${m.join('; ')}.` : '', k ? `${k.name}\n${k.zeile}` : '', w.grund ? ende(w.grund) : ''].filter(Boolean).join('\n') }
}

async function brennt(b, rechne) {
  const l = faelleVon(b); if (!l) return { ...fertig([satz('Die Fälle sind gerade nicht gelesen. Ich kann nicht sagen, was heute brennt.')]), ohneFaelle: true }   // S1 24.12 : kopf.js antwortet dann aus der Liste der Lage, die die App schon hat
  if (!l.length) return fertig([satz('Bei dir ist heute kein Fall offen.')])
  const zeig = l.slice(0, 3), s = []   // les trois premiers de « Das brennt », dans l'ordre de la page (reihenfolge.js), pas seulement les rouges
  for (const f of zeig) s.push(fallKarte(f, await wegeVon(f, b, rechne, 1), true))
  const rest = l.length - zeig.length
  // qui voit tout l'établissement entend deux comptes : le sien et l'ensemble (COORD4, 23.12) ; les autres, le leur
  // une seule liste de nombres après un seul titre : l'écran en fait des tuiles (antwortPremium/zahlen.js)
  const ganz = siehtGanzes(b.k), dir = ganz ? beiDir(l, b.k) : l, n = (q, wo) => { const r = q.filter((f) => f.z === 'x').length; return `${q.length} ${wo}, ${r ? `${r} davon blockiert` : 'keiner davon blockiert'}` }
  return fertig([satz(`Offene Fälle: ${[ganz && dir.length === l.length ? '' : n(dir, 'bei dir'), ganz ? n(l, 'im ganzen Betrieb') : ''].filter(Boolean).join(', ')}. Zuerst: ${ende(zeig[0].ti)}`), ...karten(s, 'zwilling_faelle'), ...(rest > 0 ? [grenze(`${zahl(rest, 'weiterer Fall steht', 'weitere Fälle stehen')} im Digitalen Zwilling.`)] : []), grenze(NUR_GERECHNET)], zeig.map(fallKnopf))
}

/** Ce qui reste à faire chez plusieurs personnes de la liste, dit une seule fois dessous avec leurs noms (CSS-BUERO, puis MA-TELEFON, 24.12. : la même longue phrase deux fois) ; sous un nom, seulement ce qui n'est qu'à elle. */
function einmalDarunter(personen) {
  const wer = (p, t) => personen.filter((q) => !!q.tun === !!p.tun && q.offen.includes(t)), m = new Map()
  for (const p of personen) for (const t of p.offen) { const l = wer(p, t); if (l.length < 2) continue; const k = `${!!p.tun}|${l.map((q) => personen.indexOf(q)).join()}`; if (!m.has(k)) m.set(k, { l, t: [] }); if (!m.get(k).t.includes(t)) m.get(k).t.push(t) }
  const namen = (l) => (l.length === personen.length ? 'jeder Person' : `${l.slice(0, -1).map((p) => p.name).join(', ')} und ${l[l.length - 1].name}`)
  return { unten: [...m.values()].sort((a, b) => b.l.length - a.l.length).map(({ l, t }) => `${OFFEN_WORT(l[0])}, bei ${namen(l)}: ${t.join(' · ')}`), je: personen.map((p) => p.offen.filter((t) => wer(p, t).length < 2)) }
}
const OFFEN_WORT = (p) => (p.tun ? 'Noch zu tun' : 'Noch zu bestätigen')
/** Une place et la liste du Planungsassistent (assistent/handelnErsatz.js) : mêmes personnes, même ordre, ce qui manque dit sous chaque nom. */
const ersatzKarte = (s, mitWem, E = einmalDarunter(s.personen)) => ({ name: `${s.baustelle || 'ohne Titel'} · ${s.funktion}`, pastille: `${new Date(s.iso + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'short', timeZone: 'UTC' })} ${T(s.iso)}`, zeile: [
  s.zeit ? `${s.zeit} Uhr.` : '',
  mitWem && s.ersetzt ? `Eingeteilt ist ${s.ersetzt}.` : '',
  ...s.personen.map((p, i) => `${i + 1}. ${p.name}${p.gut.length ? `: ${p.gut.join(' · ')}` : ''}${E.je[i].length ? `\n${OFFEN_WORT(p)}: ${E.je[i].join(' · ')}` : ''}`),
  ...E.unten,
  s.personen.length ? '' : ende(s.keiner || 'Niemand kommt in Frage'),
].filter(Boolean).join('\n') })
const ersatzZahl = (l) => { const n = l.filter((s) => s.personen.length).length, k = l.filter((s) => s.personen.length && s.personen[0].offen.length).length
  return `${n === l.length ? (n === 1 ? 'Dafür gibt es einen Vorschlag' : `Für ${n === 2 ? 'beide' : `alle ${n}`} Schichten gibt es einen Vorschlag`) : n ? `Für ${n} von ${l.length} Schichten gibt es einen Vorschlag` : 'Dafür kommt niemand in Frage'}${!k ? '' : n === 1 ? '; vorher ist noch etwas zu klären' : k === n ? '; vorher ist jeweils noch etwas zu klären' : `; bei ${k} ist vorher noch etwas zu klären`}.` }
const LISTE = 'zwilling_ersatz'
export const LISTE_UNGELESEN = 'Diese Wege rechnet der Digitale Zwilling. Die Liste des Planungsassistenten ist gerade nicht gelesen, dort können andere Namen stehen.'
/** « Wer kann am … die 325 in … übernehmen? » : null = aucune telle place au plan, Josan répond comme hier. `liste` : (question) => handelnErsatz.js#ersatzLesen */
export async function postenAntwort(q, liste, { heute }) {
  const tag = tagAus(q.text, heute); if (!tag || tag < heute) return null
  const r = await liste({ von: tag, bis: tag, posten: { tag, funktion: (/(?:^|[^\d.])(\d{3})(?![\d.])/.exec(q.text) || [])[1] || '', text: q.text } }).catch(() => null)
  if (!r || !r.gelesen || !r.stellen.length) return null
  return fertig([satz(`${r.stellen.some((s) => !s.ersetzt) ? `${zahl(r.stellen.length, 'Platz ist', 'Plätze sind')} noch offen` : 'Der Platz ist besetzt; fällt die Person aus, geht es so'}. ${ersatzZahl(r.stellen)}`), ...karten(r.stellen.map((s) => ersatzKarte(s, true)), LISTE), grenze(NUR_GERECHNET)])
}

const WEGE = 'zwilling_wege'
const EINSATZ = /^(Niemand eingeteilt|Stelle unbesetzt|Zusage abgelehnt|Zusage fehlt|Pflicht vor dem Einsatz|Nachweis abgelaufen)$/
/** Un lieu ou un véhicule de la ville porte tous ces mots : ce n'est pas une personne inconnue. */
const istOrtOderWagen = (name, b) => { const m = flach(name).split(' '); return [...L(b.D1.bs).map((x) => x.n), ...L(b.D1.o).filter((x) => x && x.a !== 'person').map((x) => x.n)].some((n) => { const t = flach(n).split(' '); return m.every((w) => t.includes(w)) }) }
/** Un nom que la ville ne connaît pas : dit, avec les noms possibles à toucher ; jamais la réponse d'une autre Schicht. */
function nichtDa(name, b) {
  const da = aehnliche(name, L(b.D1.ma).map((m) => m.n))
  return { sprache: 'de', art: 'praezisierung', saetze: [satz(nichtGefunden(name)), ...(da.length ? [{ text: 'Meinst du eine dieser Personen?' }] : [])], gesten: [], vorschlaege: da.map((n) => ({ text: n, frage: `Was passiert, wenn ${n} ausfällt?` })) }
}
async function einspringen(q, b, rechne, { heute, fallOffen, liste }) {
  const leute = b.D1 && b.kern ? L(b.D1.ma).map((m) => m.n) : [], wen = leute.length ? ersatzName(q.text, { roh: true }) : null, form = wen && ersatzName(q.text)
  const da = wen && (finde(wen, leute) || (form ? null : flach(wen).split(' ').filter((w) => w.length > 2).map((w) => finde(w, leute)).find((g) => g && g.i >= 0))); if (da) return wenn({ wer: da.i >= 0 ? b.D1.ma[da.i].n : flach(wen), satz: q.text }, b, rechne, { heute, liste })
  if (form && !istOrtOderWagen(form, b)) return nichtDa(form, b)   // « Wer kann für Joris einspringen? » : ses Schichten à lui, jamais le cas d'un autre
  if (q.nurOffen) return null   // « Wer kann … übernehmen? » : Josan juge les Nachweise plus strictement que la ville ; il répond, le bouton mène à la ville
  if (andereWoche(q.text)) return null
  if (!b.D1 || !b.D2 || !b.kern) return fertig([satz('Der Wochenplan der Stadt ist gerade nicht gelesen. Ich kann keinen Ersatz rechnen.')])
  const zeit = zeitIm(q.text, heute); if (zeit === false) return null   // le moteur joue d'aujourd'hui à dimanche
  const sonntag = plusTage(heute, (7 - new Date(heute + 'T12:00:00Z').getUTCDay()) % 7), l = faelleVon(b) || [], o = b.D1.o, bi = imSatz(q.text, L(b.D1.bs).map((x) => x.n)), bn = bi < 0 ? '' : b.D1.bs[bi].n, tage = zeit && Array.from({ length: 7 }, (_, i) => plusTage(zeit.von, i)).filter((t) => t <= zeit.bis).map(T), passt = (i) => { const x = o[i]; return !!x && x.a === 'schicht' && (!bn || x.n === bn) && (!tage || tage.includes(x.f)) }
  const eng = engIm(q.text, bn); if (eng === false) return null
  const wo = [bn ? `auf ${bn}` : '', !zeit ? '' : zeit.von === zeit.bis ? `am ${T(zeit.von)}` : `von ${T(zeit.von)} bis ${T(zeit.bis)}`].filter(Boolean).join(' ')
  let f = null
  if (!bn && !zeit && !eng) f = (fallOffen && b.kern.faelle[fallOffen.id] && fallVon(b.D2, fallOffen.id)) || l.find((x) => b.kern.faelle[x.id] && EINSATZ.test(x.n)) || null
  const offen = L(L(b.D1.bahn)[1])[1], ids = Object.keys(b.kern.eo || {}).filter((id) => L(offen).includes(b.kern.eo[id]) && passt(b.kern.eo[id]))
  if (!f && ids.length && !eng) f = fallZurSchicht(l, b.kern, ids[0])
  if (!f && (bn || zeit) && !eng) f = l.find((x) => b.kern.faelle[x.id] && EINSATZ.test(x.n) && L(x.ob).some(passt)) || null
  // des places ouvertes : la liste du Planungsassistent ; une absence, un Nachweis ou un véhicule restent aux Wege de la ville
  const eIds = f && b.kern.faelle[f.id] && Array.isArray(b.kern.faelle[f.id].ids) ? b.kern.faelle[f.id].ids : ids, plan = liste && eIds.length ? await liste({ von: zeit ? zeit.von : heute, bis: zeit ? zeit.bis : sonntag, ids: eIds }).catch(() => null) : null
  if (eng && ids.length) {   // Nacht und Funktion trägt nur die Liste des Planungsassistenten ; ohne sie antwortet Wily, statt die anderen Plätze mitzuzählen
    if (!plan || !plan.gelesen) return null
    const nachtVon = eng.nacht ? (await import('../../../lib/planung/planLeser1225.js')).istNachtEinsatz : null
    plan.stellen = plan.stellen.filter((s) => (!eng.fn.length || eng.fn.includes(funktionsCode(s.funktion))) && (!nachtVon || (() => { const [von, bis] = String(s.zeit || '').split(/\s*[-–]\s*/), tag = (new Date(s.iso + 'T12:00:00Z').getUTCDay() + 6) % 7; return nachtVon({ von, bis, tag, monday: plusTage(s.iso, -tag) }) })()))
    if (!plan.stellen.length) return fertig([satz(`${wo ? wo[0].toUpperCase() + wo.slice(1) + ' ist' : 'Diese Woche ist'} ${eng.nacht ? 'nachts ' : ''}kein Platz${eng.fn.length ? ` für ${eng.fn.join(' oder ')}` : ''} ohne Person.`), grenze('Fällt jemand aus, frag mich: Was passiert, wenn … ausfällt?')])
  }
  if (plan && plan.gelesen && plan.stellen.length) return fertig([satz(`${f ? `${f.ti}: ` : ''}${zahl(plan.stellen.length, 'Platz ist', 'Plätze sind')} offen${f ? '' : ` ${wo}`}. ${ersatzZahl(plan.stellen)}`), ...karten(plan.stellen.slice(0, 6).map((s) => ersatzKarte(s)), LISTE), ...(plan.stellen.length > 6 ? [grenze(`${zahl(plan.stellen.length - 6, 'weiterer Platz steht', 'weitere Plätze stehen')} im Wochenplan.`)] : []), grenze(NUR_GERECHNET)], [f ? fallKnopf(f) : offnen({ haus: 'g2', raum: 'Hier hakt es' }, 'Im Digitalen Zwilling öffnen: Besetzt')])
  if (f) {
    const w = await wegeVon(f, b, rechne, 3)
    return fertig([satz(`${f.ti}: ${w.wege.length ? `Es gibt ${zahl(w.wege.length, 'Weg', 'Wege')}.` : ende(w.grund)}`), ...karten(w.wege, WEGE), ...karten([fallKarte(f, { wege: [], grund: '' })], 'zwilling_fall'), grenze(NUR_GERECHNET)], [fallKnopf(f)])
  }
  if (!ids.length) return fertig([satz(`${wo ? wo[0].toUpperCase() + wo.slice(1) + ' ist' : 'Diese Woche ist'} keine Schicht ohne Person.`), grenze('Fällt jemand aus, frag mich: Was passiert, wenn … ausfällt?')])
  const r = await rechne({ art: 'fall', id: 'josan-schicht', ids }); if (!r.gelesen) return fertig([satz(`Den Ersatz ${wo} kann ich gerade nicht rechnen: ${ende(r.grund)}`)])
  return fertig([satz(r.opt.length ? `Für ${zahl(ids.length, 'offene Schicht', 'offene Schichten')} ${wo} gibt es diese Wege.` : `Für ${zahl(ids.length, 'offene Schicht', 'offene Schichten')} ${wo} gibt es keinen Ersatz: ${ende((r.ohne && r.ohne.text) || 'kein Weg gefunden')}`), ...karten(r.opt.slice(0, 3).map((x, i) => wegKarte(x, i, b)), WEGE), grenze(NUR_GERECHNET)], [offnen({ haus: 'g2', raum: 'Hier hakt es' }, 'Im Digitalen Zwilling öffnen: Besetzt')])
}

/** Sans la ville : la réponse du Wochenplan (wissen/szenario.js, la même durée), suivie de la même liste. null : l'appelant garde la réponse du Wochenplan. */
/**
 * La réponse rapide (le Wochenplan) est à l'écran, celle de la ville arrive : la première reste, mot pour mot, et la ville s'ajoute dessous (COORD, 24.12. : « une seule réponse, une fois »).
 * Avant, « 7,5 Std. fallen aus » devenait « 1 schon offene Schicht … » sous les yeux. Rien de la rapide à l'écran : la réponse de la ville, seule.
 */
export function mitStadtZeile(erst, stadt) {
  if (!erst) return stadt
  if (!stadt || !stadt.ersatzFuer) return stadt && stadt.art === 'antwort' && L(stadt.gesten).length ? { ...erst, gesten: [...L(erst.gesten), ...stadt.gesten] } : erst
  const da = new Set(L(erst.saetze).map((x) => x.text)), dazu = L(stadt.saetze).filter((x) => x.grenze && !da.has(x.text) && !/^Der Digitale Zwilling zählt/.test(x.text)), offen = L(stadt.saetze).some((x) => /^Der Digitale Zwilling zählt/.test(x.text || ''))
  const zeile = stadt.stadtZeile || (offen ? 'Im Digitalen Zwilling zählt das schon jetzt als offen.' : ''), i = L(erst.saetze).findIndex((x) => x.grenze), S = L(erst.saetze), k = i < 0 ? S.length : i
  return { ...erst, saetze: [...S.slice(0, k), ...(zeile ? [{ text: zeile, block: 'zwilling_team' }] : []), ...S.slice(k), ...dazu], gesten: [...L(erst.gesten), ...L(stadt.gesten).filter((g) => !L(erst.gesten).some((h) => h.id === g.id && h.text === g.text))] }
}
export async function wennOhneStadt(q, liste, alt, { heute, namen }) {
  if (andereWoche(`${q.wer} ${q.roh || ""}`)) return null
  const g = finde(q.wer, namen), Z = zeitIm(q.roh || q.satz, heute); if (!g || g.mehrere || Z === false) return null
  const sonntag = plusTage(heute, (7 - new Date(heute + 'T12:00:00Z').getUTCDay()) % 7), r = await liste({ person: namen[g.i], von: Z ? Z.von : heute, bis: Z ? Z.bis : sonntag }); if (!r || !r.gelesen || !r.stellen.length) return null
  const ersatzFuer = { wer: namen[g.i], stellen: r.stellen }, f = Z ? null : alt(); if (!f || f.art !== 'antwort') return fertig([satz(`Fällt ${namen[g.i]} aus (${Z ? wannWort(Z, heute) : heute === sonntag ? `heute, ${T(heute)}` : `von heute bis Sonntag, ${T(sonntag)}`}), ${r.stellen.length === 1 ? 'wird eine Schicht' : `werden ${r.stellen.length} Schichten`} offen. ${ersatzZahl(r.stellen)}`), ...karten(r.stellen.map((s) => ersatzKarte(s)), LISTE), grenze(NUR_GERECHNET)], [], { ersatzFuer }); return { ...f, ersatzFuer, saetze: [...L(f.saetze).filter((s) => !/Planungsassistent/.test(s.text || '')).map((s) => (s.kopf ? { ...s, text: `${s.text} ${ersatzZahl(r.stellen)}` } : s)), ...karten(r.stellen.map((s) => ersatzKarte(s)), LISTE), grenze(NUR_GERECHNET)] }
}

async function wenn(q, b, rechne, { heute, echt = heute, liste }) {
  if (andereWoche(`${q.wer} ${q.roh || q.satz || ""}`)) return null
  const Z = zeitIm(q.roh || q.satz, heute); if (Z === false) return null   // « am Freitag », « ab Donnerstag », « am Wochenende » : nur diese Tage, nie die ganze Woche an ihrer Stelle
  if (!b.D1 || !b.kern) return fertig([satz('Der Wochenplan der Stadt ist gerade nicht gelesen. Ich kann den Ausfall nicht spielen.')])
  const wagen = b.D1.o.flatMap((x, i) => (x && x.a === 'wagen' && L(b.kern.f).includes(i) ? [i] : [])), p = finde(q.wer, b.D1.ma.map((m) => m.n)), w = p ? null : finde(q.wer, wagen.map((i) => b.D1.o[i].n)), g = p || w; if (!g) { const n = q.roh ? ersatzName(q.roh) : null; return n && !istOrtOderWagen(n, b) ? nichtDa(n, b) : null }
  const name = (i) => (p ? b.D1.ma[i].n : b.D1.o[wagen[i]].n)
  if (g.mehrere) return { sprache: 'de', art: 'praezisierung', saetze: [satz(`${g.mehrere.length} ${p ? 'Personen' : 'Fahrzeuge'} passen zu „${q.wer}“.`), { text: 'Wen meinst du?' }], gesten: [], vorschlaege: ein(g.mehrere.map(name)).slice(0, 6).map((n) => ({ text: n, frage: `Was passiert, wenn ${n} ausfällt?` })) }
  const wie = p ? 'person' : 'fahrzeug', i = p ? g.i : wagen[g.i], n = name(g.i), sonntag = plusTage(heute, (7 - new Date(heute + 'T12:00:00Z').getUTCDay()) % 7), r0 = await rechne({ art: 'punkt', wie, i }), r = r0 && { ...r0 }
  if (!r.gelesen) return fertig([satz(`Den Ausfall von ${n} kann ich gerade nicht rechnen: ${ende(r.grund)}`)])
  const zeit = Z ? wannWort(Z, echt) : heute !== echt ? (heute === sonntag ? `am ${T(heute)}` : `vom ${T(heute)} bis Sonntag, ${T(sonntag)}`) : heute === sonntag ? `heute, ${T(heute)}` : `von heute bis Sonntag, ${T(sonntag)}`, knopf = [offnen({ ausfall: { wie, name: n } }, `Im Digitalen Zwilling öffnen: ${n} fällt aus`)], S0 = L(r.schichten), S = Z ? S0.filter((s) => { for (let t = Z.von; t <= Z.bis; t = plusTage(t, 1)) if (String(s.wann).includes(T(t))) return true; return false }) : S0, o = r.opt[0]
  if (Z && r.summe > 0) { if (S0.reduce((m, s) => m + (s.min || 0), 0) !== r.summe) return null; r.summe = S.reduce((m, s) => m + (s.min || 0), 0) }
  // une Schicht déjà ouverte n'ouvre aucune heure de plus, elle perd encore quelqu'un : dit comme la carte avant le geste (zwillingFolgen/sicht.js), jamais « 0 Std. » (vu dans l'app montée, 24.12.)
  const auf = r.summe > 0 ? `reißt das ${stdM(r.summe)} auf, in ${zahl(S.length, 'Schicht', 'Schichten')}` : `${S.length === 1 ? 'verliert 1 schon offene Schicht' : `verlieren ${zahl(S.length, '', 'schon offene Schichten')}`} noch ${p ? (S.length === 1 ? 'eine Person' : 'je eine Person') : 'das Fahrzeug'}`
  // la même chose en une ligne, pour la réponse rapide déjà à l'écran (mitStadtZeile) : son mot (« fallen aus »), et « im ganzen Team » dit pourquoi le nombre est plus grand
  const stadtZeile = !p || !S.length ? '' : r.summe > 0 ? `Im ganzen Team fallen damit ${stdM(r.summe)} aus: Fehlt einer, kann das Team nicht arbeiten.` : S.length === 1 ? 'Diese Schicht war im Team schon offen. Es fehlt dort dann eine Person mehr.' : 'Diese Schichten waren im Team schon offen. Es fehlt dort dann je eine Person mehr.'
  // une personne : qui la remplace vient du Planungsassistent, le même calcul et le même ordre que « Such einen Ersatz » (ABNAHME-2, 325 BÜP)
  const plan = p && liste ? await liste({ person: n, von: Z ? Z.von : heute, bis: Z ? Z.bis : sonntag }).catch(() => null) : null
  if (!S.length) {   // le moteur ne nomme que les Schichten qui CHANGENT : celles d'une personne au Nachweis périmé sont déjà ouvertes chez lui. « Keine Schicht » serait faux, elle en a.
    if (!p) return fertig([satz(`Fällt ${n} aus (${zeit}), wird dadurch keine Schicht offen.`), grenze(NUR_GERECHNET)], knopf)
    if (!plan || !plan.gelesen) return fertig([satz(`Fällt ${n} aus (${zeit}), kommt im Digitalen Zwilling keine neue offene Schicht dazu.`), grenze('Ob diese Person in der Zeit eingeteilt ist, konnte ich gerade nicht lesen.'), grenze(NUR_GERECHNET)], knopf)
    if (!plan.stellen.length) return fertig([satz(`${n} hat in dieser Zeit (${zeit}) keine Schicht. Fällt die Person aus, wird nichts offen.`), grenze(NUR_GERECHNET)], knopf)
    const f = (faelleVon(b) || []).find((x) => String(x.ti || '').includes(n))
    return fertig([satz(`Fällt ${n} aus (${zeit}), ${plan.stellen.length === 1 ? 'fehlt die Person in 1 Schicht' : `fehlt die Person in ${plan.stellen.length} Schichten`}. ${ersatzZahl(plan.stellen)}`), ...karten(plan.stellen.map((s) => ersatzKarte(s)), LISTE),
      grenze(`Der Digitale Zwilling zählt ${plan.stellen.length === 1 ? 'diese Schicht' : 'diese Schichten'} schon jetzt als offen${f ? `: ${ende(f.ti)}` : '.'} Es kommen also keine neuen Stunden dazu.`), grenze(NUR_GERECHNET)], [...knopf, ...(f ? [fallKnopf(f)] : [])], { ersatzFuer: { wer: n, stellen: plan.stellen }, stadtZeile })
  }
  if (plan && plan.gelesen && plan.stellen.length) return fertig([
    satz(`Fällt ${n} aus (${zeit}), ${auf}. ${ersatzZahl(plan.stellen)}`),
    { text: '', block: r.summe > 0 ? 'zwilling_schichten' : 'zwilling_schichten_schon', liste: S.map((s) => `${s.bn}, ${s.wann}`) },
    ...karten(plan.stellen.map((s) => ersatzKarte(s)), LISTE),
    ...(L(r.ng).length ? [grenze(`Nicht gelesen: ${r.ng.join(', ')}.`)] : []), grenze(NUR_GERECHNET)], knopf, { ersatzFuer: { wer: n, stellen: plan.stellen }, stadtZeile })
  // die Wege des Motors gelten für den ganzen Ausfall bis Sonntag : zu einzelnen Tagen wären sie ein anderer Vorschlag
  if (Z) return fertig([satz(`Fällt ${n} aus (${zeit}), ${auf}.`), { text: '', block: r.summe > 0 ? 'zwilling_schichten' : 'zwilling_schichten_schon', liste: S.map((s) => `${s.bn}, ${s.wann}`) }, ...(p && liste ? [grenze(LISTE_UNGELESEN)] : [grenze('Den Ersatz rechnet der Digitale Zwilling für die ganze Zeit bis Sonntag.')]), ...(L(r.ng).length ? [grenze(`Nicht gelesen: ${r.ng.join(', ')}.`)] : []), grenze(NUR_GERECHNET)], knopf)
  // le moteur rend ce qui reste ouvert dans TOUTE la semaine : ce n'est ni l'heure « in Gefahr » (tuile de la ville) ni cet Ausfall. On ne dit donc que la part de CET Ausfall, la semaine d'avant ôtée (ABNAHME-2 : trois nombres pour une semaine)
  const w0 = await rechne({ art: 'woche' }), vorher = w0 && w0.gelesen !== false && Array.isArray(w0.woche) ? w0.woche.reduce((m, s) => m + s.off, 0) : null
  const rest = (off) => { if (vorher == null) return 'Wie viel davon offen bleibt, ist gerade nicht gelesen.'; const m = Math.max(0, off - vorher); return m ? `Davon bleiben ${stdM(m)} offen.` : 'Davon bleibt nichts offen.' }
  const rueck = o && o.p.length ? r.rueck : o && o.f.length ? r.rueckFz : null
  return fertig([
    satz(`Fällt ${n} aus (${zeit}), ${auf}. ${o ? `Mit dem besten Ersatz: ${rest(o.off)}` : `Dafür gibt es keinen Ersatz: ${ende((r.ohne && r.ohne.text) || 'kein Weg gefunden')}`}`),
    { text: '', block: r.summe > 0 ? 'zwilling_schichten' : 'zwilling_schichten_schon', liste: S.map((s) => `${s.bn}, ${s.wann}`) },
    ...karten(r.opt.slice(0, 3).map((x, k) => wegKarte(x, k, b)), WEGE),
    ...(rueck ? [grenze(rueck.opt ? `Sagt auch der Ersatz ab: ${wegTitel(rueck.opt)}. ${rest(rueck.opt.off)}` : `Sagt auch der Ersatz ab, gibt es keinen zweiten. ${rest(rueck.off)}`)] : []),
    ...(p && liste ? [grenze(LISTE_UNGELESEN)] : []), ...(L(r.ng).length ? [grenze(`Nicht gelesen: ${r.ng.join(', ')}.`)] : []), grenze(NUR_GERECHNET)], knopf)
}

function entschieden(b) {
  const r = entschiedenAntwort(b.entschieden)
  return fertig([satz(r.kopf), ...karten(r.karten, 'zwilling_entschieden'), ...r.nichtGelesen.map((q) => grenze(`${q.was}: ${ende(q.weil)}`))], [offnen({ haus: 'zwilling', raum: 'Gedächtnis' }, 'Im Digitalen Zwilling öffnen: Gedächtnis')])
}
function zahlF(q, b, heute, echt) {
  const Z = q.zeit ? zeitIm(q.zeit, heute, { zurueck: !!(FRAGEN[q.id] || {}).zurueck }) : null; if (Z === false || (q.zeit && !Z)) return null
  const ww = Z && wannWort(Z, echt), r = zahlAntwort(q.id, b, Z ? { zeit: { ...Z, wort: ww[0].toUpperCase() + ww.slice(1) } } : {}); if (!r) return null
  const knopf = r.motor != null ? [offnen({ motor: r.motor }, 'Im Digitalen Zwilling öffnen')] : r.fall ? [offnen({ fall: r.fall }, 'Im Digitalen Zwilling öffnen')] : r.haus ? [offnen({ haus: r.haus, ...(r.raum ? { raum: r.raum } : {}) }, 'Im Digitalen Zwilling öffnen')] : []
  if (r.zahl == null) return fertig([satz(`Diese Zahl ist gerade ${/^(nicht|für)/.test(r.grund) ? r.grund : 'nicht gelesen'}.`)], knopf)
  const jetzt = r.zahl ? wasJetzt(q.id, { gemessen: true, zeilen: [r.zahl] }, b.k === 'ad' ? 'master' : b.k === 'gf' ? 'chefin' : null) : []
  const h0 = b.kern && b.kern.heute, tun = jetzt.length && b.k === 'gf' && h0 ? loesungFuer(q.id, { gemessen: true, zeilen: [r.zahl], stelle: (r.dinge[0] || L(r.karten)[0] || {}).n || (L(r.karten)[0] || {}).name || "" }, { kontext: { drole: 'chefin' }, morgen: T(plusTage(h0, 1)), tag: T(h0) }) : null   // josan:loesung_knopf_1224 : der Knopf, der es löst
  return fertig([satz(r.satz), ...L(r.zusatz).map((t) => satz(t)), ...L(r.luecken).map(grenze), ...karten(jetzt, 'was_jetzt'), ...r.dinge.map((d) => ({ text: '', block: 'fakten', karte: { name: d.n, pastille: '', zeile: d.k } })), ...L(r.karten).map((k) => ({ text: '', block: 'fakten', karte: { name: k.name, pastille: k.pastille, zeile: k.zeile } })), ...(r.regel ? [grenze(r.regel)] : []), ...(r.mehr ? [grenze(`${zahl(r.mehr, 'weiterer Eintrag steht', 'weitere Einträge stehen')} im Digitalen Zwilling.`)] : []), ...(r.fehlt ? [grenze(`Nicht gelesen: ${r.fehlt.join(', ')}. Die Zahl kann höher sein.`)] : []), ...(tun ? [{ text: tun.frage, block: 'loesung' }] : [])], knopf, tun ? { kurz: true, ohneWort: true, vorschlaege: [{ text: tun.text, frage: tun.satz, ...(tun.ziel ? { ziel: tun.ziel, worte: tun.worte } : {}) }] } : {})
}

/**
 * @param q ce que frage.js#frageLesen a lu ; `b` : lesung.js#bloeckeAus ; `rechne` : (question) => Promise<résultat du moteur>
 * @param o.heute « JJJJ-MM-TT » (Berlin), le jour de la lecture ; `o.echt` : aujourd'hui (une lecture gardée d'hier ne dit pas « heute ») ; `o.fallOffen` : { id, titel } apporté par la page, ou null
 * @param o.liste (question) => la liste du Planungsassistent (assistent/handelnErsatz.js), ou null : les Wege de la ville seuls
 * @returns la forme que l'assistant affiche ({ art, saetze, gesten }), ou null (Josan répond comme hier)
 */
export async function antwortAus(q, b, rechne, { heute, echt = heute, fallOffen = null, liste = null }) {
  const f = q.art === 'brennt' ? await brennt(b, rechne) : q.art === 'entschieden' ? entschieden(b) : q.art === 'einspringen' ? await einspringen(q, b, rechne, { heute, fallOffen, liste }) : q.art === 'wenn' ? await wenn(q, b, rechne, { heute, echt, liste }) : zahlF(q, b, heute, echt)
  return f && L(b.nichtGelesen).length && !b.D1 ? { ...f, saetze: [...f.saetze, grenze('Die Stadt ist gerade nicht vollständig gelesen.')] } : f
}
/** Le cas ouvert dans la ville, à la fin d'une réponse : Josan en parle, et un doigt y ramène. Déjà dit par la réponse : rien de plus. */
export async function mitFall(f, fallOffen, b, rechne) {
  if (!f || !fallOffen || L(f.gesten).some((g) => g.ziel && g.ziel.fall === fallOffen.id)) return f
  const c = fallVon(b.D2, fallOffen.id), knopf = fallKnopf(c || { id: fallOffen.id, ti: fallOffen.titel || 'der offene Fall' }), sicht = c && (faelleVon(b) || []).includes(c)
  const s = sicht ? karten([fallKarte(c, await wegeVon(c, b, rechne, 1), true)], 'zwilling_offen') : [satz(b.D2 ? `„${fallOffen.titel || 'Der offene Fall'}“ steht nicht mehr in der Liste der offenen Fälle.` : 'Der offene Fall ist gerade nicht gelesen.', 'zwilling_offen')]
  return { ...f, saetze: [...f.saetze, ...s], gesten: [...L(f.gesten), ...(sicht ? [knopf] : [])] }
}
/** L'heure de la lecture, toujours dite : une ancienne se nomme ancienne. */
export function mitStand(f, b) {
  if (!f || !b.gelesen) return f
  const t = new Date(b.gelesen).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '')
  return { ...f, saetze: [...f.saetze, grenze(b.quelle === 'letzte' ? `Stand ${t} Uhr. Ich lese gerade neu.` : `Gelesen ${t} Uhr.`)] }
}
