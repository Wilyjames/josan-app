// C2-ANSCHLUSS-PLAN lot 3, 23.12.2026 : ce que l'app garde et que la page ne lisait jamais → des lignes sur les cartes qui existent, et des choses dans leurs pièces. PUR.
//  zeilen  : Kennung der App → [{ k, text, fehlt?, zu?, ziel? }] ; form/haeuser.js les met devant l'Auskunft du plan (même tableau D1.inf).
//  dinge   : [{ orte: [[maison, pièce], …], o }] ; la première maison lue par ce profil la reçoit. `o` a la forme des objets de l'app.
//  luecken : [{ haus, was, zu }] ; zu = le profil n'a pas le droit, sinon la lecture est tombée. Jamais un 0 à la place.
//  Privé : aucun motif d'absence, aucun texte de message, aucune note de points détaillée, aucun montant ; un texte libre passe par `bueroText`, sinon « steht in der App, öffnen ».
import { bueroText } from '../../../../lib/planAuskunft1223.js'
import { BELEGE_NAME, BELEGE_QUELLE, belegeDazu } from './belege.js'
import { IN_DER_APP, L, NICHT_FREI, O, abstand, berlinAus, isoTag, klein, link, mehr, namen, plus, tt, txt } from './hilfe.js'
import { WOCHE_NAME, WOCHE_QUELLE, bilanzDing, gruppeDinge, josanDing } from './woche.js'
import { schichtenZumPlan } from '../../../projektierung/wochenplan.js'
import { planBedarf } from '../../../projektierung/planBedarf1225.js'

export const ANSCHLUSS_NAME = Object.freeze({ vorort: 'Vor Ort', sipla_stand: 'Sicherungsplan, Stand', kontrolle: 'Prüfung der Einsatzleitung', akte: 'Akte', note: 'Notation', erledigt: 'Erledigt', geplant: 'Geplant', worum: 'Worum es geht', fall: 'Planungsfall', gelesen: 'Gelesen', geoeffnet: 'Plan geöffnet', ...BELEGE_NAME, ...WOCHE_NAME })
export { NICHT_FREI, IN_DER_APP }
const ding = (o) => ({ unter: '', kurz: '', grund: null, verantwortlich: null, frist: null, stunden: null, links: [], bedingungen: [], gesten: [], fuenf: {}, ...o })
const oeffnen = (name, view) => [{ id: 'oeffnen', name, ziel: link(view) }]
/** « seit 3 Tagen überfällig » / « noch 2 Tage » */
export const fristWort = (heute, bis) => { const n = abstand(heute, bis); return n < 0 ? `seit ${mehr(-n, 'Tag', 'Tagen')} überfällig` : n === 0 ? 'heute fällig' : `noch ${mehr(n, 'Tag', 'Tage')}` }

/** JUMEAU-1 24.12. : quand chaque personne a ouvert son plan (ma_plan_geoeffnet, lu par qui voit les Zusagen). Une ligne par personne et par semaine
 *  d'aujourd'hui ou à venir où elle a une Schicht ; pas de ligne pour une semaine passée. Lu et sans ligne = « noch nicht geöffnet », jamais deviné. */
function planGeoeffnet(e, S, dazu) {
  if (!Array.isArray(e.geoeffnet)) return   // « da » sans liste : rien n'est dit, jamais « noch nicht geöffnet » d'une lecture absente
  const je = new Map(L(e.geoeffnet).map((r) => [`${txt(r && r.tag)}|${txt(r && r.mitarbeiterId)}`, r])), tm = (t) => `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}. um ${t.uhr} Uhr`, fertig = new Set()
  for (const s of S) {
    if (!s.woche || plus(s.montag, 6) < e.heute) continue
    for (const id of s.leute.keys()) {
      const k = `${s.woche}|${id}`; if (fertig.has(k) || !L(e.mitarbeiter).some((m) => txt(m && m.id) === id)) continue; fertig.add(k)
      const r = je.get(k), a = r && berlinAus(r.erstAm), z = r && berlinAus(r.zuletztAm), wo = s.montag === e.montag ? 'Diese Woche' : `Woche ab ${s.montag.slice(8, 10)}.${s.montag.slice(5, 7)}.`
      dazu(`mitarbeiter:${id}`, { k: 'geoeffnet', text: a && z ? `${wo}: ${a.tag === z.tag && a.uhr === z.uhr ? `am ${tm(a)}` : `zuerst am ${tm(a)}, zuletzt am ${tm(z)}`}.` : `${wo}: noch nicht geöffnet.` })
    }
  }
}

/** Les Schichten des semaines lues : id, jour, chantier, personnes. */
export function schichtenAus(weeks, mitarbeiter) {
  const vonName = new Map(L(mitarbeiter).map((m) => [klein(m && m.name), txt(m && m.id)])), aus = []
  for (const w of L(weeks)) {
    const b = berlinAus(w && w.monday), montag = b && b.tag; if (!montag) continue
    L(w.blocks).forEach((k, bi) => { for (let d = 0; d < 7; d++) {
      const name = txt(L(k && k.titles)[d]); if (!name) continue
      const tag = O(L(k.days)[d]), leute = new Map()
      for (const r of L(k.pers)) { const p = O(L(r && r.perDay)[d]), ab = txt(p.abgerechnet), nm = ab || txt(p.gemeldet), id = (ab ? txt(p.abMaId) : txt(p.maId)) || vonName.get(klein(nm)) || ''; if (nm || id) leute.set(id || klein(nm), nm) }
      aus.push({ id: `schicht:${montag}:${bi}-${d}`, woche: txt(w.tag), montag, bi, d, tag: plus(montag, d), name, anr: txt(tag.anr), pnr: txt(tag.pnr), leute })
    } })
  }
  return aus
}

function vorOrt(e, S, nameVon, dazu) {
  const je = new Map()
  for (const r of L(e.checkin)) { const [woche, bi, d, ...ma] = txt(r && r.ref).split(':'); const s = S.find((x) => x.woche === woche && x.bi === +bi && x.d === +d); if (!s) continue; if (!je.has(s)) je.set(s, []); je.get(s).push({ ...r, ma: txt(r.mitarbeiterId) || ma.join(':') }) }
  for (const [s, l] of je) {
    const da = l.map((r) => ({ n: nameVon(r.ma) || 'Ein Mitarbeiter', ma: r.ma, ort: berlinAus(r.vorOrtAm), weg: berlinAus(r.unterwegsAm), ende: berlinAus(r.feierabendAm) })), ort = da.filter((x) => x.ort).sort((a, b) => (a.ort.tag + a.ort.uhr).localeCompare(b.ort.tag + b.ort.uhr)), hier = ort.filter((x) => !x.ende), m = Math.max(s.leute.size, da.length), heute = s.tag === e.heute || (hier.length > 0 && s.tag === plus(e.heute, -1))
    const teile = []
    if (heute && hier.length) teile.push(hier.length === 1 ? `${hier[0].n} ist seit ${hier[0].ort.uhr} Uhr vor Ort` : `${namen(hier.map((x) => `${x.n} seit ${x.ort.uhr} Uhr`))} vor Ort`)
    if (!heute && ort.length) teile.push(ort.length === 1 ? `${ort[0].n} kam um ${ort[0].ort.uhr} Uhr` : `${namen(ort.map((x) => `${x.n} um ${x.ort.uhr} Uhr`))} angekommen`)
    const weg = da.filter((x) => x.weg && !x.ort && !x.ende); if (heute && weg.length) teile.push(`${namen(weg.map((x) => `${x.n} seit ${x.weg.uhr} Uhr`))} unterwegs`)
    const zu = da.filter((x) => x.ende); if (zu.length) teile.push(`Feierabend gemeldet: ${namen(zu.map((x) => `${x.n} um ${x.ende.uhr} Uhr`))}`)
    if (!teile.length) continue
    dazu(s.id, { k: 'vorort', text: `${teile.join('. ')}${ort.length ? `, ${ort.length} von ${m} ${heute ? 'da' : 'gemeldet'}` : ''}.` })
    for (const x of ort) if (x.ma && s.tag === e.heute) dazu(`mitarbeiter:${x.ma}`, { k: 'vorort', text: x.ende ? `${s.name}: Feierabend um ${x.ende.uhr} Uhr gemeldet.` : `Seit ${x.ort.uhr} Uhr vor Ort, ${s.name}.` })
  }
}

const PLAN_STAND = { entwurf: 'Entwurf', zur_pruefung: 'wartet auf die Prüfung', geprueft: 'geprüft', exportiert: 'geprüft und ausgegeben' }
/** Was der Plan an Material verlangt und noch in keiner Schicht steht (FONCTIONS-1, 25.12.) ; seine Knöpfe : lib/zwilling/loesen/u-planbedarf.js. Steht es im Wochenplan, führt die Material-Verfolgung es weiter, Artikel für Artikel. */
function planMaterial(e, p, nr, stell) {
  if (!p.bedarf || !e.lager) return
  let b; try { b = planBedarf({ eintrag: p, weeks: e.weeks, lager: e.lager, heute: e.heute }) } catch { return }   // nicht zu rechnen: Es wird nichts behauptet
  if (!b || !b.offen.length) return
  const n = b.offen.length, erster = b.schichten.map((s) => s.datum).filter(Boolean).sort()[0]
  stell([['material', 'bedarf']], ding({ id: `planbedarf:${txt(p.id)}`, art: 'material', name: `Material laut Sicherungsplan ${nr}`, unter: b.orte.join(', '), kurz: `${n} offen`, zustand: 'offen', verantwortlich: 'Material', frist: erster ? tt(erster) : null,
    grund: n === 1 ? `Es fehlt im Wochenplan: ${b.offen[0]}.` : `Es fehlen im Wochenplan: ${namen(b.offen)}.`, links: b.schichten.map((s) => { const w = berlinAus(e.weeks[s.wi].monday); return w ? `schicht:${w.tag}:${s.bi}-${s.tag}` : '' }).filter(Boolean), gesten: oeffnen('Sicherungsplan öffnen', 'projektierung'),
    fuenf: { geplant: `Der Sicherungsplan ${nr} verlangt ${mehr(L(p.bedarf.p).length, 'Artikel', 'Artikel')}.`, getan: `${mehr(L(p.bedarf.p).length - n > 0 ? L(p.bedarf.p).length - n : 0, 'Artikel steht', 'Artikel stehen')} schon im Wochenplan.`, beweise: '', fehlt: `${n} Artikel in ${mehr(b.schichten.length, 'Schicht', 'Schichten')}.` } }))
}
function sicherungsplaene(e, S, dazu, stell) {
  for (const p of L(e.plaene)) {
    if (!p || p.beispiel || !txt(p.id)) continue
    const nr = txt(p.nummer) || 'ohne Nummer', g = O(p.geltung), von = isoTag(g.von), bis = isoTag(g.bis), um = txt(g.bisZeit), stand = PLAN_STAND[p.zustand] || 'Stand nicht eingetragen', fertig = /^(geprueft|exportiert)$/.test(p.zustand), vorbei = !!bis && bis < e.heute
    const satz = `Sicherungsplan ${nr}${txt(p.strecke) ? `, Strecke ${txt(p.strecke)}` : ''}, ${bis ? `${vorbei ? 'galt' : 'gilt'} bis ${tt(bis)}${um ? `, ${um} Uhr` : ''}` : 'Geltung nicht eingetragen'}`
    let treffer; try { treffer = p.nummer ? schichtenZumPlan(e.weeks, { nummer: p.nummer }).schichten.map((x) => { const w = berlinAus(e.weeks[x.wi].monday); return S.find((s) => w && s.montag === w.tag && s.bi === x.bi && s.d === x.tag) }).filter(Boolean) : [] } catch { treffer = [] }
    for (const s of treffer) dazu(s.id, { k: 'sipla_stand', text: `${satz}, ${stand}.${(von && s.tag < von) || (bis && s.tag > bis) ? ' Diese Schicht liegt außerhalb der Geltung.' : ''}`, ziel: link('projektierung') })
    planMaterial(e, p, nr, stell); const offen = !fertig && !vorbei
    stell([['projekte', vorbei ? 'fertig' : fertig ? 'laeuft' : 'aufsetzen'], ['einsatzleitung', 'bereitstellung']], ding({ id: `sicherungsplan:${txt(p.id)}`, art: 'dokument', name: `Sicherungsplan ${nr}`, unter: [txt(p.betriebsstelle), txt(p.strecke) && `Strecke ${txt(p.strecke)}`].filter(Boolean).join(' · '), kurz: stand, zustand: offen ? 'offen' : 'ok',
      grund: offen ? (p.zustand === 'zur_pruefung' ? 'Die Prüfung fehlt.' : 'Der Plan ist noch nicht geprüft.') : null, verantwortlich: offen ? txt(p.zustand === 'zur_pruefung' ? p.pruefer : p.planer) || 'Nicht eingetragen' : null, frist: offen && von ? tt(von) : null, links: treffer.map((s) => s.id),
      bedingungen: [{ id: 'geltung', name: bis ? `Gilt ${von ? `ab ${tt(von)}${txt(g.vonZeit) ? `, ${txt(g.vonZeit)} Uhr, ` : ' '}` : ''}bis ${tt(bis)}${um ? `, ${um} Uhr` : ''}` : 'Geltung nicht eingetragen', zustand: bis ? 'ok' : 'offen' }, { id: 'geprueft', name: 'Geprüft', zustand: fertig ? 'ok' : 'offen' }],
      gesten: oeffnen('Sicherungsplan öffnen', 'projektierung'), fuenf: { geplant: `${satz}.`, getan: `Stand: ${stand}${p.version ? `, Fassung ${txt(p.version)}` : ''}.`, beweise: txt(p.betra) ? `Betra ${txt(p.betra)}.` : 'Keine Betra eingetragen.', fehlt: treffer.length ? '' : 'Keine Schicht im Wochenplan nennt diesen Plan.' } }))
  }
}

const ZIEL_STAND = { offen: 'offen', gemeldet: 'gemeldet, noch nicht bestätigt', unzureichend: 'reicht noch nicht', erreicht: 'erreicht', verfehlt: 'nicht erreicht' }
function ziele(e, wort, stell) {
  for (const z of L(e.ziele)) {
    const tag = isoTag(z && z.datum); if (!z || !txt(z.id) || !tag) continue
    const montag = plus(tag, -((new Date(tag + 'T12:00:00Z').getUTCDay() + 6) % 7)), bis = z.periode === 'woche' ? plus(montag, 6) : tag, zu = /^(erreicht|verfehlt)$/.test(z.status); if (zu && abstand(bis, e.heute) > 7) continue
    const titel = bueroText(z.titel, 120), stand = ZIEL_STAND[z.status] || 'offen', frist = fristWort(e.heute, bis)
    stell([['chefin', 'entscheidung'], ['kommunikation', zu ? 'erledigt' : 'aufgabe']], ding({ id: `ziel:${txt(z.id)}`, art: 'ziel', name: `Ziel: ${titel || IN_DER_APP}`, unter: z.periode === 'woche' ? `Wochenziel bis ${tt(bis)}` : `Tagesziel für ${tt(bis)}`, kurz: `Stand ${stand}`, zustand: zu ? 'ok' : 'offen', grund: zu ? null : `Stand ${stand}, ${frist}.`, verantwortlich: zu ? null : wort(z.rolle) || 'Nicht eingetragen', frist: zu ? null : tt(bis),
      bedingungen: [{ id: 'gemeldet', name: 'Ergebnis gemeldet', zustand: /^(gemeldet|erreicht|verfehlt)$/.test(z.status) ? 'ok' : 'offen' }, { id: 'bestaetigt', name: 'Von der Leitung bestätigt', zustand: zu ? 'ok' : 'offen' }], gesten: oeffnen('Ziele öffnen', 'ziele'),
      fuenf: { geplant: `Ziel: ${titel || IN_DER_APP}, Stand ${stand}${zu ? '' : `, ${frist}`}.`, ...(txt(z.beschreibung) ? { getan: `Worum es geht: ${bueroText(z.beschreibung) || IN_DER_APP}` } : {}) }, auskunft: txt(z.beschreibung) ? [zeileText('worum', z.beschreibung, 'ziele')] : [] }))
  }
}
const zeileText = (k, t, view) => { const x = bueroText(t); return x ? { k, text: x } : { k, text: IN_DER_APP, zu: 1, ziel: link(view) } }

const AUF_STAND = { offen: 'offen', zugewiesen: 'zugewiesen', in_arbeit: 'in Arbeit', blockiert: 'kommt nicht weiter', erledigt: 'erledigt', unzureichend: 'reicht noch nicht', geprueft: 'geprüft' }
function aufgaben(e, wort, stell) {
  const alle = L(e.todos).filter((t) => t && txt(t.id) && AUF_STAND[t.status || 'offen'] && (e.alleAufgaben || t.besitzerRolle === e.profil)), view = e.alleAufgaben ? 'todosall' : 'todos'
  for (const t of alle) {
    const zu = /^(erledigt|geprueft)$/.test(t.status), bis = isoTag(t.deadline), spaet = !zu && !!bis && bis < e.heute, titel = bueroText(t.titel, 120), stand = AUF_STAND[t.status || 'offen'], wer = txt(t.besitzerName) && !/@/.test(t.besitzerName) ? txt(t.besitzerName) : wort(t.besitzerRolle)
    // das Haus Teamleiter hatte für jeden anderen Leser vier leere Räume: seine eigenen Aufgaben stehen dort ; ist es zu, bleiben sie in der Kommunikation
    const eigen = t.besitzerRolle !== 'teamleiter' ? [] : zu ? (isoTag(t.updatedAt) >= e.montag ? [['teamleiter', 'fertig']] : []) : [['teamleiter', bis && bis > plus(e.montag, 6) ? 'kommt' : 'dran']]
    stell([...eigen, ['kommunikation', zu ? 'erledigt' : 'aufgabe']], ding({ id: `aufgabe:${txt(t.id)}`, art: 'aufgabe', name: `Aufgabe: ${titel || IN_DER_APP}`, unter: [t.prioritaet === 'kritisch' ? 'Sehr wichtig' : t.prioritaet === 'wichtig' ? 'Wichtig' : '', bis && `bis ${tt(bis)}`].filter(Boolean).join(' · '), kurz: stand, zustand: zu ? 'ok' : t.status === 'blockiert' || spaet ? 'blockiert' : 'offen',
      grund: zu ? null : [stand.charAt(0).toUpperCase() + stand.slice(1), bis && fristWort(e.heute, bis)].filter(Boolean).join(', ') + '.', verantwortlich: zu ? null : wer || 'Noch niemand', frist: zu || !bis ? null : tt(bis), bedingungen: [{ id: 'wer', name: wer ? `Dran ist ${wer}` : 'Noch niemand zugewiesen', zustand: wer ? 'ok' : 'offen' }, { id: 'erledigt', name: 'Erledigt', zustand: zu ? 'ok' : 'offen' }],
      gesten: oeffnen('Aufgabe öffnen', view), fuenf: {}, auskunft: txt(t.beschreibung) ? [zeileText('worum', t.beschreibung, view)] : [{ k: 'worum', text: 'nicht eingetragen', fehlt: 1 }] }))
  }
}

function notation(e, dazu) {
  const n = O(e.notation), st = L(n.stellungnahmen).filter((s) => s && txt(s.id)), noten = new Map(L(e.noten)), hat = (s, ma) => !!txt(O(O(s.antworten)[ma]).text), ids = new Set([...noten.keys(), ...st.filter((s) => s.status === 'offen').flatMap((s) => L(s.verursacher).map(txt))])
  for (const ma of ids) {
    const meine = st.filter((s) => L(s.verursacher).map(txt).includes(ma)), offen = meine.filter((s) => s.status === 'offen'), note = noten.get(ma)
    dazu(`mitarbeiter:${ma}`, { k: 'note', text: `${note == null ? 'Noch keine Note' : `Note ${String(note).replace('.', ',')} von 100`}, Stellungnahme ${offen.length ? (offen.every((s) => hat(s, ma)) ? 'liegt vor' : 'fehlt') : meine.length ? 'abgeschlossen' : 'nicht verlangt'}.`, ziel: link('notation') })
  }
  // les Stellungnahmen elles-mêmes sont dans la maison QM (C2-ANSCHLUSS-MITTEL, domaenen/qm.js)
}

function kontrolle(e, S, dazu) {
  const K = O(e.kontrolle)
  for (const s of S) {
    const k = K[`${s.woche}|${s.bi}|${s.d}`]; if (!k && !(s.tag < e.heute && s.montag === e.montag)) continue
    if (!k) { dazu(s.id, { k: 'kontrolle', text: 'noch nicht geprüft', fehlt: 1 }); continue }
    const am = berlinAus(k.ts), wer = txt(k.wer), bem = txt(k.bemerkung) && bueroText(k.bemerkung)
    dazu(s.id, { k: 'kontrolle', text: `${k.status === 'abgeschlossen' ? 'Abgeschlossen' : 'Bestätigt'}${wer && !/@/.test(wer) ? ` von ${wer}` : ''}${am ? ` am ${tt(am.tag)}, ${am.uhr} Uhr` : ''}.${bem ? ` ${bem}` : ''}` })
  }
}

function planungsfaelle(e, S, dazu, stell) {
  for (const f of L(e.faelle)) {
    if (!f || !txt(f.id) || (f.status || 'offen') !== 'offen') continue
    const m = /^b(\d+):t(\d+)/.exec(txt(f.schichtKey)), s = m && S.find((x) => x.woche === txt(f.tag) && x.bi === +m[1] && x.d === +m[2]), am = berlinAus(f.created_at || f.createdAt), wer = txt(f.name)
    // la Beschreibung peut dire pourquoi quelqu'un manque : elle reste à son écran
    if (s) dazu(s.id, { k: 'fall', text: `Offen${wer ? ` für ${wer}` : ''}${am ? ` seit ${tt(am.tag)}` : ''}. Die Beschreibung ${IN_DER_APP}.`, ziel: link('unbest') })
    stell([['wochenplan', 'besetzung'], ['einsatzleitung', 'besetzung']], ding({ id: `planungsfall:${txt(f.id)}`, art: 'fall', name: `Planungsfall${wer ? `: ${wer}` : ''}`, unter: s ? `${s.name}, ${tt(s.tag)}` : txt(f.day), kurz: 'offen', zustand: 'offen', grund: `Noch nicht entschieden${am ? `, offen seit ${tt(am.tag)}` : ''}.`, verantwortlich: 'Einsatzleitung', links: s ? [s.id] : [], gesten: oeffnen('Offene Bestätigungen öffnen', 'unbest'), fuenf: { getan: 'Der Fall ist eingetragen, entschieden ist er noch nicht.' } }))
  }
}

function dossiers(e, wort, stell) {
  for (const d of L(e.dossiers)) {
    if (!d || !txt(d.id) || d.stand === 'erledigt') continue
    const f = O(d.fakt), t = bueroText(f.text, 160), spaeter = d.stand === 'aufgeschoben', bis = isoTag(O(d.aufschub).bis)
    stell([['chefin', 'entscheidung'], ['qm', 'abweichungen'], ['kommunikation', 'aufgabe']], ding({ id: `dossier:${txt(d.id)}`, art: 'fall', name: `Dossier: ${t || IN_DER_APP}`, unter: txt(f.baustelle), kurz: spaeter ? `aufgeschoben${bis ? ` bis ${tt(bis)}` : ''}` : 'offen', zustand: f.schwere === 'rot' && !spaeter ? 'blockiert' : 'offen', grund: d.faktDa === false ? 'Der Grund ist weg, das Dossier ist noch offen.' : spaeter ? `Die Entscheidung ist aufgeschoben${bis ? ` bis ${tt(bis)}` : ''}.` : 'Die Entscheidung fehlt.', verantwortlich: wort(f.besitzer) || 'Geschäftsführung', frist: bis ? tt(bis) : null, gesten: oeffnen('Entscheidungen öffnen', 'entscheidungen'), fuenf: {} }))
  }
}

function akten(e, S, dazu) {
  const zu = new Map(); for (const a of L(O(e.akten).eintraege)) for (const k of L(a && a.schluessel)) if (txt(a.nummer)) zu.set(klein(k), txt(a.nummer))
  if (!zu.size) return
  for (const s of S) { const n = [...new Set([s.anr && `a:${s.anr}`, s.pnr && `p:${s.pnr}`, `n:${s.name}`].map((k) => k && zu.get(klein(k))).filter(Boolean))]; if (n.length === 1) dazu(s.id, { k: 'akte', text: n[0] }) }   // deux Akten possibles : rien n'est choisi
}

/** Le dernier jour écrit avant aujourd'hui, et le plan d'aujourd'hui, sur la carte « Tagesberichte {Name} ». */
function tagesberichte(e, dazu) {
  for (const p of L(O(e.berichte).personen)) {
    const id = `tagesbericht:${txt(p && p.profil_id)}`, tage = L(p && p.tage).slice().sort((a, b) => txt(b.datum).localeCompare(txt(a.datum)))
    const wann = (d) => (d === e.heute ? 'heute' : d === plus(e.heute, -1) ? 'gestern' : `am ${tt(d)}`), zeig = (k, d, l) => { for (const x of L(l).slice(0, 6)) { const t = bueroText(x && x.text), th = bueroText(x && x.thema, 60); dazu(id, t ? { k, text: `${wann(d)}: ${th ? `${th}: ` : ''}${t}` } : { k, text: `${wann(d)}: ${IN_DER_APP}`, zu: 1, ziel: link('tagesbericht_stand') }) } if (L(l).length > 6) dazu(id, { k, text: `${wann(d)}: und ${L(l).length - 6} weitere`, ziel: link('tagesbericht_stand') }) }
    const alt = tage.find((t) => txt(t.datum) < e.heute && L(t.erledigt).length), neu = tage.find((t) => L(t.geplant).length)
    if (alt) zeig('erledigt', txt(alt.datum), alt.erledigt); if (neu) zeig('geplant', txt(neu.datum), neu.geplant)
  }
}

/** Jamais le texte. Le serveur donne le nombre de lecteurs, et seulement pour mes propres messages ; il ne dit pas qui. */
function dringend(e, stell) {
  const a = O(e.team), z = O(a.zaehler), alle = (Number(z.dispo) || 0) + (Number(z.baustelle) || 0)
  for (const n of L(a.nachrichten)) {
    if (!n || !n.dringend || n.zurueckgezogen) continue
    const am = berlinAus(n.ts), offen = n.mein && typeof n.leser === 'number' && alle ? Math.max(0, alle - 1 - n.leser) : null, fehlt = n.mein ? offen : n.gelesen ? 0 : 1; if (!fehlt) continue
    stell([['kommunikation', 'ungelesen']], ding({ id: `dringend:${txt(n.id)}`, art: 'nachricht', name: n.mein ? 'Deine dringende Nachricht an alle' : 'Dringende Nachricht an alle', unter: am ? `Gesendet am ${tt(am.tag)}, ${am.uhr} Uhr` : '', kurz: n.mein ? `${offen} noch nicht gelesen` : 'von dir nicht gelesen', zustand: 'offen', grund: n.mein ? `${n.leser} von ${alle - 1} haben sie gelesen, ${mehr(offen, 'Person', 'Personen')} noch nicht.` : 'Du hast sie noch nicht gelesen.', verantwortlich: n.mein ? 'Alle, die sie noch nicht gelesen haben' : 'Du', bedingungen: [{ id: 'gelesen', name: 'Gelesen', zustand: 'offen' }], gesten: oeffnen('Nachricht lesen', 'showroom'), fuenf: { geplant: 'Jeder liest eine dringende Nachricht.' } }))
  }
}

/** Quelle → [ce qu'on dit d'elle, la maison qui le dit]. */
export const QUELLE = Object.freeze({ checkin: ['Meldungen vor Ort', 'einsatzleitung'], plaene: ['Sicherungspläne', 'projekte'], koordination: ['Ziele und Aufgaben', 'kommunikation'], notation: ['Notation', 'qm'], kontrolle: ['Prüfung der Einsatzleitung', 'einsatzleitung'], faelle: ['Planungsfälle', 'wochenplan'], dossiers: ['Dossiers', 'chefin'], akten: ['Aktennummern', 'projekte'], berichte: ['Texte der Tagesberichte', 'berichte'], team: ['Dringende Nachrichten', 'kommunikation'], geoeffnet: ['Wann der Plan geöffnet wurde', 'mitarbeiter'], ...BELEGE_QUELLE, ...WOCHE_QUELLE })

/**
 * @param {object} e  weeks, mitarbeiter, heute, montag, profil ; stand: { [Quelle]: 'da' | 'zu' | 'nicht' } ; puis chaque lecture sous son nom
 * @param {(rolle: string) => string} wort  le nom d'un profil
 */
export function anschlussBauen(e, wort = () => '') {
  const S = schichtenAus(e.weeks, e.mitarbeiter), MA = new Map(L(e.mitarbeiter).map((m) => [txt(m && m.id), txt(m && m.name)])), zeilen = {}, dinge = [], luecken = [], da = (q) => O(e.stand)[q] === 'da'
  const dazu = (id, z) => { (zeilen[id] = zeilen[id] || []).push(z) }, stell = (orte, o) => dinge.push({ orte, o })
  if (da('checkin')) vorOrt(e, S, (id) => MA.get(id), dazu)
  if (da('geoeffnet')) planGeoeffnet(e, S, dazu)
  if (da('plaene')) sicherungsplaene(e, S, dazu, stell)
  if (da('kontrolle')) kontrolle(e, S, dazu)
  if (da('faelle')) planungsfaelle(e, S, dazu, stell)
  if (da('akten')) akten(e, S, dazu)
  if (da('koordination')) { if (e.zieleSehen) ziele(e, wort, stell); aufgaben(e, wort, stell) }
  if (da('notation')) notation(e, dazu)
  if (da('dossiers')) dossiers(e, wort, stell)
  if (da('berichte')) tagesberichte(e, dazu)
  if (da('team')) dringend(e, stell)
  if (da('bilanz')) { const o = bilanzDing(e.bilanz, e.montag); if (o) stell([['wochenplan', 'ablage'], ['statistiker', 'vollstaendig']], ding(o)) }
  if (da('gruppe')) for (const x of gruppeDinge(e.gruppe, e.ich, wort)) stell([['kommunikation', x.stufe]], ding(x.o))
  if (da('josan')) { const o = josanDing(e.josan); if (o) stell([['kommunikation', 'frage']], ding(o)) }
  belegeDazu(e, S, dazu, wort, da)
  for (const [q, [was, haus]] of Object.entries(QUELLE)) if (!da(q) && O(e.stand)[q] !== 'aus') luecken.push({ haus, was, zu: O(e.stand)[q] === 'zu' })
  if (da('koordination') && !e.zieleSehen) luecken.push({ haus: 'kommunikation', was: 'Ziele der Leitung', zu: true })
  return { zeilen, dinge, luecken }
}
