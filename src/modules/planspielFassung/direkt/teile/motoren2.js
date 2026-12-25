// Moteurs 6 à 8 : Kommt, Kosten, Gelernt (script d'origine : ausfuhr/f/motoren2.js, et le nettoyage de « gelernt » de motoren3.js).
import { mitUnterkunft } from '../form/ukMass.js'
import { berlin } from '../kontext.js'
import { standSatz } from '../hilfe/luecke.js'
import { GLIED, de, gelesen, isoAus, kopfVon, liste, mehrzahl, namenVon, objekte, ohneEuro, plus, rund, schichtenDerWoche, std, wannVon, wochenStand } from '../motoren/hilfen.js'

const MAISONS = Object.freeze(['profil/einsatzleiter', 'fuhrpark', 'kraftstoff', 'antraege', 'projekte', 'berichte', 'verwaltung', 'qm', 'material', 'unterkunft', 'finanzen'])
const NICHT_SICHTBAR = 'Beträge sind für dein Profil nicht sichtbar.'
const ortVon = (d) => (d === 'profil/einsatzleiter' ? 'einsatzleitung' : d)
const tag = (t) => (t ? de(berlin(Date.parse(t)).tag) : null)
// Règles sans nom dans le Signalplan : un mot propre, jamais un code
const REGEL = Object.freeze({ frist_droht: 'Frist droht', upload_nachweis_eingegangen: 'Nachweis hochgeladen', schicht_ende: 'Schicht beendet', lohn_ist_abweichung: 'Lohn (geschlossen)' })

/** Toutes les Fristen du bâtiment : ce qui n'est pas en ordre et a une date, plus chaque TÜV à venir. */
export function fristenAus(BAU) {
  const l = []
  for (const d of MAISONS) for (const o of objekte(BAU, d)) { if (o.zustand === 'ok' || (d === 'profil/einsatzleiter' && o.art !== 'schicht')) continue; const f = isoAus(o.frist); if (f) l.push({ ort: ortVon(d), id: o.id, name: o.name, grund: o.grund, frist: f, stunden: o.stunden || null }) }
  for (const o of objekte(BAU, 'fuhrpark')) { if (o.art !== 'fahrzeug') continue; const b = liste(o.bedingungen).find((x) => /^TÜV bis/.test(x.name)), f = b && isoAus(b.name); if (f) l.push({ ort: 'fuhrpark', id: o.id, name: o.name, grund: b.name.replace('TÜV bis', 'TÜV läuft ab am'), frist: f, stunden: null }) }
  return l
}
/** Combien de fois la prévision d'un horizon a été comparée au réel, et si c'est vrai à chaque Bahnhof. `gares` null : non lu. */
export function verlaesslich(gares, key, leer = 'nicht gelesen') {
  const n = liste(gares).map((g) => liste(g.horizonte).find((x) => x.key === key)).filter((h) => h && h.wert != null).map((h) => h.geprueft), hoch = Math.max(0, ...n)
  return 'Fristen sicher, Stunden ' + (!gares ? leer : !hoch ? 'noch nie nachgerechnet' : `${hoch < 4 ? 'erst ' : ''}${hoch} Mal nachgerechnet${Math.min(...n) < hoch ? ', nicht an jedem Bahnhof so oft' : ''}`)
}
/** Ce qui manque au calcul des coûts, lu dans les lacunes de chaque projet. */
export function kostenWarum(bild) {
  const k = [...liste(bild.projekte), ...liste(bild.ohneProjekt)], l = k.flatMap((x) => liste(x.urteil && x.urteil.vollstaendigkeit && x.urteil.vollstaendigkeit.luecken)), teile = [], rest = new Set()
  const jahre = [...new Set(l.flatMap((x) => { const m = /Arbeitskosten ([\d, ]+) nicht hinterlegt/.exec(x.text || ''); return m ? m[1].split(', ') : [] }))].sort()
  if (jahre.length) teile.push(`die Arbeitskosten ${jahre.join(', ')} (nicht hinterlegt)`)
  if (l.some((x) => x.art === 'rechnung_fehlt')) teile.push('die Rechnungen')
  for (const x of l) if (x.art !== 'rechnung_fehlt' && !/Arbeitskosten [\d, ]+ nicht hinterlegt/.test(x.text || '')) rest.add(x.wort)
  teile.push(...rest)
  if (k.some((x) => liste(x.kosten && x.kosten.arten).some((a) => a.key === 'pauschal'))) teile.push('Kosten, die nur pauschal umgelegt sind')
  return teile.length ? `Es fehlen: ${teile.length > 1 ? `${teile.slice(0, -1).join(', ')} und ${teile.at(-1)}` : teile[0]}.` : 'Es fehlt nichts.'
}

/** Les Schichten autour d'aujourd'hui : la semaine d'avant (une nuit qui finit lundi), celle-ci et la suivante en entier. Une semaine annoncée mais pas lue : null, jamais moins de Schichten. */
async function einsaetze(K, { Q, EIN, WO, index }) {
  const LS = (Q && Q.leitstand) || {}, aus = [], je = [-7, 0, 7].map((n) => plus(K.montag, n))
  for (const [i, montag] of je.entries()) {
    const l = await schichtenDerWoche(K, montag, { Q, EIN })
    if (l) { aus.push(...l); continue }
    if (!i || wochenStand({ montag, wochen: LS.weeks, gefallen: LS.wochenGefallen, index }) === 'fehlt') continue
    if (i === 2) return Object.assign(aus, { ohneNaechste: true })
    // sans le Leitstand : la fenêtre du Rechenkern, qui couvre la semaine en cours
    return !Array.isArray(LS.weeks) && WO && WO.welt ? Object.assign([...liste(WO.welt.engagements)], { ohneNaechste: true }) : null
  }
  return aus
}

export const teil = {
  name: 'motoren2', braucht: ['WERTE', 'MOTORENZ'], gern: ['ST', 'BAU', 'WO', 'HEUTEROT', 'MOTM', 'WIRT', 'MOTLES', 'Q', 'EIN', 'SAKRA'], liefert: ['MOTTEIL2'], tabellen: ['uhr'],
  async rechne(K) {
    const [{ berlinTeile, berlinMinuten }, PR, SP, LERN, { betraegeSicht }] = await Promise.all([import('../../../v2/kern/zeit.js'), import('../../../planspiel1215/host/plan1222/optimum/prognose.js'), import('../../../signale1216/signalPlan.js'), import('../../../planspiel1215/lesen/lernen1221.js'), import('../../../planspiel1215/host/wirtschaftGeld1222.js')])
    const [ST, BAU0, WO, HEUTEROT, MOTM, WIRT, MOTLES0, Q, EIN, SAKRA] = teil.gern.map((n) => (K.werte.has(n) ? K.werte.get(n) : null)), BAU = mitUnterkunft(BAU0, SAKRA), MOTLES = MOTLES0 || {}, SO = MOTM && MOTM.stoerungen, { heute } = K, kopf = kopfVon(K), wann = wannVon(berlinTeile), { bauId } = namenVon({ BAU, ST, montag: K.montag })

    // 6 · Was kommt auf uns zu?
    const F = fristenAus(BAU), jm = Math.floor(K.jetzt / 60000), E = await einsaetze(K, { Q, EIN, WO, index: MOTLES0 && MOTLES0.index }), tagEnde = berlinMinuten(plus(heute, 1), '00:00')
    const sch = (a, b) => { if (!E) return null; const l = E.filter((e) => e.segment.von < b && e.segment.bis > a); return { anzahl: l.length, personen: l.reduce((n, e) => n + e.posten.reduce((m, p) => m + p.anzahl, 0), 0) } }
    const keine = !MAISONS.some((d) => gelesen(BAU, d)), fehlt = MAISONS.filter((d) => !gelesen(BAU, d)).map((d) => `Fristen in „${ortVon(d)}“: nicht gelesen`).concat(MAISONS.filter((d) => gelesen(BAU, d) && BAU[d].seit != null).map((d) => `Fristen in „${ortVon(d)}“: ${standSatz(BAU[d].seit)}`))
    const horiz = (key, titel, bis, mehr) => {
      const l = F.filter((x) => x.frist >= heute && x.frist <= bis).sort((a, b) => a.frist.localeCompare(b.frist) || (b.stunden || 0) - (a.stunden || 0)), jeOrt = {}
      for (const x of l) jeOrt[x.ort] = (jeOrt[x.ort] || 0) + 1
      return { key, titel, von: de(heute), bis: de(bis), fristen: keine ? null : l.length, jeOrt, liste: l.slice(0, 14).map((x) => ({ ort: x.ort, objekt: x.id, name: x.name, grund: x.grund, frist: de(x.frist), stunden: x.stunden })), ...mehr }
    }
    const pg = PR.prognoseJeGare(MOTLES.kette || null, { heute })
    const prog = (k) => pg.gares.map((g) => { const h = g.horizonte.find((x) => x.key === k); return h ? { bahnhof: 'g' + g.nr, name: GLIED[g.nr - 1], wert: h.wert, basis: h.basis, spanne: h.spanne, satz: h.satz, geprueft: h.geprueft, fehler: h.fehler, ersterVergleich: h.ersterVergleich || null } : null }).filter(Boolean)
    const stunden = pg.gelesen ? `Stunden aus ${mehrzahl(pg.wochen, 'gemessenen Woche', 'gemessenen Wochen')}` : `Stunden: ${pg.grund}`, vor = (k) => ({ prognose: prog(k), verlaesslich: verlaesslich(pg.gelesen ? pg.gares : null, k, MOTLES.kette ? 'noch nie gemessen: keine abgeschlossene Woche' : 'nicht gelesen') })
    const rot = liste(HEUTEROT && HEUTEROT.punkte).map((p) => ({ titel: p.titel, text: p.text, ab: p.rotText, handeln: p.handelnText, objekt: bauId(p.engagementIds[0]), stunden: std(p.minuten), geste: p.geste ? p.geste.text : null, schonRot: p.schonRot }))
    const satz = (e) => ({ objekt: bauId(e.engagementId), text: `${e.baustelle}, ${wann(e.segment)}` }), in1h = (m) => m >= jm && m < jm + 60, sicher = { verlaesslich: 'gerechnet, nicht geschätzt' }
    const h1 = { key: '1h', titel: 'die nächste Stunde', von: new Date(jm * 60000).toISOString(), bis: new Date((jm + 60) * 60000).toISOString(), schichten: sch(jm, jm + 60), beginnt: (E || []).filter((e) => in1h(e.segment.von)).map(satz), endet: (E || []).filter((e) => in1h(e.segment.bis)).map(satz), rot, grundlage: 'Wochenplan und Uhrzeit', ...sicher }
    const offen = [...fehlt, !E && 'Wochenplan: nicht gelesen', E && E.ohneNaechste && 'Wochenplan der nächsten Woche: nicht gelesen', !HEUTEROT && 'Was heute rot wird: nicht gelesen', !(SO && Array.isArray(SO.voraus)) && 'Störungen: nicht gelesen'].filter(Boolean)
    const kommt = kopf('kommt', { satzStoerungen: SO ? SO.satz : 'Störungen: nicht gelesen.', regel: PR.PROGNOSE_REGEL.text, gemessenSeit: de(pg.seit), wochen: pg.wochen,
      horizonte: [h1, horiz('heute', 'heute', heute, { schichten: sch(jm, tagEnde), rot: HEUTEROT ? rot.length : null, grundlage: 'Wochenplan und Fristen', ...sicher }), horiz('7', '7 Tage', plus(heute, 7), { schichten: E && E.ohneNaechste && plus(heute, 7) > plus(K.montag, 6) ? null : sch(jm, jm + 7 * 1440), grundlage: `Fristen bis ${de(plus(heute, 7))}; ${stunden}`, ...vor('7t') }),
        horiz('30', '30 Tage', plus(heute, 30), { grundlage: `Fristen; ${stunden}`, ...vor('30t') }), horiz('90', '90 Tage', plus(heute, 90), { grundlage: `Fristen; ${stunden}`, ...vor('90t') })],
      ueberfaellig: keine ? null : F.filter((x) => x.frist < heute).length, letzteWoche: pg.gares.map((g) => ({ bahnhof: 'g' + g.nr, satz: g.satz, prognose: g.letzte ? g.letzte.prognose : null, ist: g.letzte ? g.letzte.ist : null })),
      voraus: liste(SO && SO.voraus).map((v) => ({ titel: v.titel || v.name || v.text, frist: de(v.frist || v.tag), ort: v.ort || null, text: v.text || v.satz || null })).slice(0, 18), ...(offen.length ? { nichtGelesen: offen } : {}) })

    // 7 · Was es kostet
    const lohn = 'Lohn bleibt geschlossen: kein Betrag, keine Person.', G = WIRT && WIRT.bild, darf = betraegeSicht(K.profil).darf, geld = (x) => (darf ? x ?? null : null), RE = MOTLES.rechnungen
    const karte = (k) => ({ id: k.id, titel: k.titel, art: k.art, baustellen: k.projektBaustellen, zeitraum: k.zeitraum ? { von: de(k.zeitraum.von), bis: de(k.zeitraum.bis) } : null,
      vertrag: k.vertrag ? { summe: geld(k.vertrag.lv), verbraucht: geld(k.vertrag.verbraucht), quote: geld(k.vertrag.quote), stundenSoll: k.vertrag.stundenSoll, stundenIst: k.vertrag.stundenIst, positionen: k.vertrag.positionen } : null, nachtraege: k.nachtraege ? { offen: k.nachtraege.nOffen, genehmigt: k.nachtraege.nGenehmigt } : null,
      kostenBekannt: k.kosten ? geld(k.kosten.bekannt) : null, kostenArten: darf && k.kosten ? k.kosten.arten.map((a) => ({ name: a.wort, betrag: a.betrag })) : [], erloes: k.erloes ? geld(k.erloes.betrag) : null, ergebnis: geld(k.ergebnis), urteil: geld(k.urteil && k.urteil.wort), satz: darf ? k.urteil && k.urteil.satz : NICHT_SICHTBAR,
      vollstaendig: k.urteil && k.urteil.vollstaendigkeit ? k.urteil.vollstaendigkeit.prozent : null, warumUnvollstaendig: k.urteil && k.urteil.vollstaendigkeit ? k.urteil.vollstaendigkeit.grund : null, prognose: geld(k.prognose), prognoseGrund: geld(k.prognoseGrund) })
    const kosten = kopf('kosten', G ? { gesamt: { vertraege: geld(G.gesamt.lv), kostenBekannt: geld(G.gesamt.kostenBekannt), kosten: geld(G.gesamt.kosten), unvollstaendig: G.gesamt.kostenUnvollstaendig, erloes: geld(G.gesamt.erloes), ergebnis: geld(G.gesamt.ergebnis), defizitVermutet: geld(G.gesamt.vermutet), unbekannt: G.gesamt.unbekannt },
      satz: `Von ${G.projekte.length + G.ohneProjekt.length} Projekten und Baustellen sind ${G.gesamt.unbekannt} unvollständig. ${!darf ? NICHT_SICHTBAR : RE == null ? 'Die Ausgangsrechnungen sind nicht gelesen.' : RE ? `Erfasst ${RE === 1 ? 'ist' : 'sind'} ${mehrzahl(RE, 'Ausgangsrechnung', 'Ausgangsrechnungen')}.` : 'Erfasst ist noch keine Ausgangsrechnung.'}`,
      warum: kostenWarum(G), lohn, quellen: G.quellen, regeln: { margeGruen: WIRT.regeln ? WIRT.regeln.margeGruen : null, margeOrange: WIRT.regeln ? WIRT.regeln.margeOrange : null }, projekte: G.projekte.map(karte), baustellen: G.ohneProjekt.map(karte) }
      : { gesamt: {}, satz: 'Die Kosten sind nicht gelesen.', warum: 'Nicht gelesen.', lohn, quellen: null, regeln: null, projekte: [], baustellen: [], nichtGelesen: ['Kosten und Rechnungen: nicht gelesen'] })

    // 8 · Was wir gelernt haben
    const { auftraege: A, regler: R, geloest: X, entscheidungen: N = null } = MOTLES, summe = (k) => (A ? A.reduce((n, x) => n + x[k], 0) : null), aus = summe('ausgefuehrt'), wort = (r) => { const s = r && SP.neuVon('regel:' + r); return REGEL[r] || String(s ? s.name : r || 'ohne Regel').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()) }
    const ng = [!A && 'Vorschläge des Zwillings: nicht gelesen', !R && 'Geänderte Einstellungen: nicht gelesen', !X && 'Gelöste Fälle: nicht gelesen', !MOTLES.kette && 'Gemessene Wochen: nicht gelesen'].filter(Boolean)
    const gelernt = kopf('gelernt', { satz: aus == null ? 'Was der Zwilling ausgeführt hat, ist nicht gelesen.' : aus ? `${mehrzahl(aus, 'Vorschlag ist', 'Vorschläge sind')} ausgeführt. Was danach geschah, ist eine Zeitfolge, noch keine Wirkung.` : 'Der Zwilling hat noch keine eigene Ausführung gemessen, also noch nichts daraus gelernt.',
      vorschlaege: summe('n'), entschieden: summe('entschieden'), ausgefuehrt: aus, arten: (A || []).map((x) => ({ status: x.status, stufe: x.stufe, zahl: x.n, seit: tag(x.von), bis: tag(x.bis) })), wochenGemessen: pg.wochen, vergleich: pg.gares.map((g) => ({ bahnhof: 'g' + g.nr, satz: g.satz })),
      geloest: { zahl: X ? X.zahl : null, mitteTage: X ? rund(X.mitte_tage) : null, jeArt: liste(X && X.je_regel).map((x) => ({ name: wort(x.regel), zahl: x.n })) }, einstellungenGeaendert: (R || []).map((x) => ({ art: x.art, zahl: x.n, zuletzt: tag(x.zuletzt) })),
      entscheidungenGespeichert: N, entscheidungenText: N == null ? 'Gemeinsame Entscheidungen: nicht gelesen.' : N ? `${mehrzahl(N, 'gemeinsame Entscheidung ist', 'gemeinsame Entscheidungen sind')} gespeichert.` : 'Keine gemeinsame Entscheidung ist gespeichert (Geschichte einer Entscheidung: leer).', stufen: LERN.beweisStufen(null).stufen.map((s, i) => ({ nr: i, wort: s.wort, weiss: s.weiss })), ...(ng.length ? { nichtGelesen: ng } : {}) })
    const drei = { kommt, kosten, gelernt }
    return { MOTTEIL2: darf ? drei : ohneEuro(drei) }
  },
}
