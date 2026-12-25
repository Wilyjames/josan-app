// Scripts d'origine : ausfuhr/f/f2.js et maquette-1222/echt/rechnen/f/f3.js : les cas 1 à 6 des Fälle, plus l'historique que f9 redonnait au cas 4.
//   1 niemand eingeteilt · 2 Stelle unbesetzt · 3 Zusage abgelehnt · 4 Zusage fehlt · 5 TÜV abgelaufen · 6 kein passendes Fahrzeug
// Les scripts nommaient un chantier, une plaque, des jours ; ici une règle les trouve (faelle/regeln.js), et prend par sorte le cas qui a le plus
// d'heures en danger, puis le plus proche. Le reste est compté dans « weitere ». Une sorte absente ne donne aucun cas : rien d'inventé.
// `rechnung` = ce que le Bauer du Rechenkern doit rejouer : ids (Schichten), ev (événements), kand (Schicht des candidats), wenn (supposition).
import { kernMerk } from '../kern/merk.js'
import { atem } from '../kern/atem.js'
import { gehtUm } from '../klareSaetze.js'
import { offeneSchichten, abwesendeSchichten, gemeldeteAbsagen, eiligZuerst, jeBaustelle, kennung, tageText, zahlwort, gross, zahl, de, plusTage, wochentag, zusagenOffen, absagen, tuevAbgelaufen, sonntagVon } from '../faelle/regeln.js'
import { berlin, kwVon } from '../kontext.js'
import { arbzgArbeitsMinuten } from '../../../../lib/pauseRegel.js'
/** Les heures d'une Schicht, Pause enlevée, comme le Rechenkern les compte (simkern/lage.js) : `eine` = une place, `ganz` = ce qui est perdu si rien n'est fait.
 *  Une place vide arrête toute l'équipe, donc `ganz` = toutes les places ; dans une Schicht partageable, seulement les places vides. Ainsi un Fall dit le même nombre que le Weg qui le règle. */
const stundenDer = (e, leer = null) => { const min = arbzgArbeitsMinuten(e.segment.bis - e.segment.von), alle = (e.posten || []).reduce((n, p) => n + Math.max(0, Math.trunc(Number(p && p.anzahl)) || 0), 0) || 1, h = (n) => Math.round((min * n) / 6) / 10; return { eine: h(1), ganz: h(e.teilbar === true && leer ? leer : alle) } }
const davon = (ganz, teil, wort) => (ganz > teil ? `${zahl(ganz)} Std. der ganzen Schicht, davon ${zahl(teil)} Std. ${wort}` : `${zahl(teil)} Std. ${wort}`)
const JE_SORTE = 1, summe = (l, f) => Math.round(l.reduce((n, x) => n + (f(x) || 0), 0) * 10) / 10
const bed = (o) => ((o && o.bedingungen) || []).map((b) => ({ titel: b.titel, text: b.text, zustand: b.zustand })), punkt = (o, art) => ((o && o.punkte) || []).find((p) => String(p.id || '').endsWith('|' + art)) || null

/** Le chemin de l'app vers le Kasten d'une Schicht : /plan/kw52-2026/kasten-17 (l'année est celle de la semaine ISO). */
export function kastenPfad(tag, eid) { const d = new Date(tag + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return `/plan/kw${kwVon(tag)}-${d.getUTCFullYear()}/kasten-${String(eid).split('|')[1]}` }

/** Les cas, une sorte par étape (un générateur, `yield` = ici l'écran peut répondre) : `schritte` dans l'ordre, puis `ergebnis` est complet. L'ordre et les calculs ne dépendent pas des pauses entre deux étapes. */
export function faelleSchritte({ FW, WO, SP, FUNKNAME, BAU, VORSCHLAG, HEUTEROT, LAGE, ZT, VERLAUF, ABSAGEMSG = null, heute, jetzt }) {
  const { WK, elObj, bauId, ablaufKat, kandidaten, vl, ge, kombi, wannSg: wann } = FW, min = jetzt / 60000, eng = new Map(WO.welt.engagements.map((e) => [e.engagementId, e]))
  const offen = offeneSchichten(WO.welt, WK, heute, ZT.tagVon, min), aus = [], sig = (SP.signalVon('team_posten_ohne_loesung') || {}).name || null
  const dauer = (id) => stundenDer(eng.get(id)).eine, ganz = (id, leer) => stundenDer(eng.get(id), leer).ganz, beginn = (x) => { const b = ZT.berlinTeile(x.von); return { text: `${de(b.tag)}, ${b.uhr} Uhr`, iso: `${b.tag}T${b.uhr}` } }
  const naechste = (g) => g.find((x) => x.von > min) || g[0], weitere = (alle, i) => (i === 0 && alle.length > 1 ? `${alle.length - 1} weitere ${alle.length === 2 ? 'Baustelle' : 'Baustellen'} dieser Art` : null)
  const nichtGelesen = [], schritte = [], fall = (sorte, fn) => schritte.push(function* () { try { const g = fn(); if (g && g.next) yield* g } catch (x) { nichtGelesen.push({ sorte, grund: String((x && x.message) || x) }) } })   // une sorte illisible se dit, elle n'emporte pas les autres
  // 1 · niemand eingeteilt
  // une personne retirée un jour, puis « Änderung übertragen » sur les autres jours du même bloc : la cause vaut pour ces jours aussi, l'historique ne la note qu'au premier
  const uebertragen = (x, name, objekte) => /schicht_entfernt/.test(x.art || '') && x.baustelle === name && objekte.some((o) => String(o).split('-')[0] === String(x.objekt || '').split('-')[0]) && VERLAUF.ereignisse.some((y) => /aenderung_uebertragen/.test(y.art || '') && y.baustelle === name && y.kw === x.kw && y.t >= x.t)
  const gn = jeBaustelle(offen.niemand)
  fall('Niemand eingeteilt', () => gn.slice(0, JE_SORTE).forEach((g, i) => {
    const ids = g.map((x) => x.id), objekte = ids.map(bauId), o = elObj(objekte[0]), p = punkt(o, 'luecke'), je = ids.map((id) => ganz(id)), st = summe(je, (x) => x)
    const k = kombi(ids), name = g[0].baustelle, e = vl((x) => objekte.some((o) => gehtUm(x, o)) || uebertragen(x, name, objekte)), b = beginn(g[0]), tage = tageText(g.map((x) => x.tag)), gleich = je.every((x) => x === je[0])
    aus.push({ id: 'niemand-' + kennung(name), sorteId: 'niemand', sorte: 'Niemand eingeteilt', titel: `${name}: niemand eingeteilt`, was: g.length === 1 ? `Die Schicht am ${tage} hat keine Person.` : `${gross(zahlwort(g.length))} Schichten ${/ bis /.test(tage) ? 'von' : 'am'} ${tage} haben keine Person.`,
      ursache: p ? p.ursache : 'Im Wochenplan steht für diesen Tag keine Person.', ort: 'einsatzleitung', objekt: objekte[0], objekte, baustelle: name, person: null, stunden: st, stundenText: g.length === 1 ? null : gleich ? `${g.length} Schichten zu ${zahl(je[0])} Std.` : `${g.length} Schichten, zusammen ${zahl(st)} Std.`,
      frist: b.text, fristIso: b.iso, zustaendig: 'einsatzleiter', seit: e.length ? e[e.length - 1].t : null, zustand: 'blockiert', signal: sig, weitere: weitere(gn, i),
      ablauf: ablaufKat('d1_app_ersatz_kette', 1, 'sofort'), bedingungen: bed(o),
      folgen: [{ ort: 'wochenplan', was: g.length === 1 ? 'Im Wochenplan steht für diesen Tag keine Person.' : 'Im Wochenplan steht für diese Tage keine Person.', stunden: st, zustand: 'blockiert' }, ...ids.map((id, j) => ({ ort: 'einsatzleitung', was: `${name}, ${wann(eng.get(id).segment)}: findet so nicht statt`, stunden: je[j], zustand: eng.get(id).segment.von <= min ? 'verloren' : 'offen', objekt: objekte[j] })), { ort: 'berichte', was: 'Ohne Schicht kein Leistungsnachweis.', stunden: st, zustand: 'betroffen' }, { ort: 'projektmanager', was: 'Prüft Auftrag, Menge und Termin.', stunden: st, zustand: 'betroffen' }, { ort: 'finanzen', was: 'Ohne Nachweis keine Rechnung für diese Stunden.', stunden: st, zustand: 'betroffen' }],
      ersatz: kandidaten(naechste(g).id), optionen: k.optionen, ohneOption: k.kein, gesten: ge(o), ereignisse: e.slice(-8), rechnung: { ids, kand: naechste(g).id } })
  }))
  // 2a · une personne eingeteilt est abwesend : un cas à part, il ne prend la place d'aucun autre. Un refus déjà montré plus bas (3) n'est pas dit deux fois.
  fall('Stelle unbesetzt', () => {
    const nein = new Set(); try { const h = absagen(BAU.mitarbeiter.m.objekte, WK, eng, ZT.tagVon, min).find((x) => FW.maMap.has(String(x.o.id).replace(/^mitarbeiter:/, ''))); if (h) h.ids.forEach((i) => nein.add(i)) } catch { /* la maison Mitarbeiter n'est pas lue : le cas 3 le dit */ }
    const ga = jeBaustelle(abwesendeSchichten(WO.welt, WK, min, ZT.tagVon).filter((x) => !nein.has(x.id))).sort(eiligZuerst(min, (g) => g.map((x) => x.von)))
    ga.slice(0, JE_SORTE).forEach((g, i) => {
      const x = naechste(g), id = x.id, oid = bauId(id), o = elObj(oid), n = x.fehlt.reduce((s, f) => s + f.soll - f.ist, 0), je = o && o.stunden != null ? Math.round((o.stunden / x.da) * 10) / 10 : dauer(id), st = Math.round(je * n * 10) / 10, voll = Math.max(ganz(id, n), st), k = kombi([id]), e = vl((q) => gehtUm(q, oid)), b = beginn(x), name = x.baustelle, f1 = x.fehlt[0], fn = FUNKNAME(f1.funktion), wo = x.tag === heute ? 'heute' : 'am ' + de(x.tag), eine = n === 1
      aus.push({ id: 'abwesend-' + kennung(name), sorteId: 'abwesend', sorte: 'Stelle unbesetzt', titel: x.fehlt.length === 1 ? `${name}: ${eine ? 'eine' : zahlwort(n)} ${fn} ${eine ? 'fällt' : 'fallen'} ${wo} aus` : `${name}: ${zahlwort(n)} Stellen fallen ${wo} aus`,
        was: x.fehlt.length === 1 ? `Verlangt ${f1.soll === 1 ? 'ist eine' : 'sind ' + zahlwort(f1.soll)} ${fn}, ${eine ? (f1.soll === 1 ? 'die eingeteilte Person ist' : 'eine eingeteilte Person ist') : zahlwort(n) + ' eingeteilte Personen sind'} abwesend.` : `Abwesend: ${x.fehlt.map((f) => `${f.soll - f.ist} × ${FUNKNAME(f.funktion)}`).join(', ')}.`,
        ursache: eine ? 'Die eingeteilte Person ist an diesem Tag als abwesend eingetragen.' : 'Die eingeteilten Personen sind an diesem Tag als abwesend eingetragen.', ort: 'einsatzleitung', objekt: oid, objekte: [oid], baustelle: name, person: null,
        stunden: voll, stundenText: davon(voll, st, eine ? 'dieser Stelle' : 'dieser Stellen'), frist: b.text, fristIso: b.iso, zustaendig: 'einsatzleiter', seit: e.length ? e[e.length - 1].t : null, zustand: 'blockiert', signal: sig, weitere: weitere(ga, i),
        ablauf: ablaufKat('d1_app_ersatz_kette', 1, 'sofort'), bedingungen: bed(o),
        folgen: [{ ort: 'wochenplan', was: `Im Wochenplan ${eine ? 'steht eine Person, die abwesend ist' : 'stehen Personen, die abwesend sind'}.`, stunden: st, zustand: 'blockiert' }, { ort: 'einsatzleitung', was: `${name}, ${wann(eng.get(id).segment)}: Team nicht vollständig`, stunden: voll, zustand: 'offen', objekt: oid }, { ort: 'berichte', was: `Ohne Ersatz fehlen ${zahl(st)} Std. im Leistungsnachweis.`, stunden: st, zustand: 'betroffen' }],
        ersatz: kandidaten(id), optionen: k.optionen, ohneOption: k.kein, gesten: [{ name: 'Schicht besetzen', ziel: '/?ort=' + encodeURIComponent(kastenPfad(x.tag, id)) }], ereignisse: e.slice(-9), rechnung: { ids: [id], kand: id } })
    })
  })
  // 3a · « Kann nicht » est arrivé, le plan dit encore « bestätigt » : le cas attend. Il ne dit ni que la personne est absente, ni pourquoi (K8, 23.12.).
  fall('Absage gemeldet', () => {
    if (!ABSAGEMSG || !ABSAGEMSG.meldungen) throw new Error(`Nachrichten: ${(ABSAGEMSG && ABSAGEMSG.grund) || 'nicht gelesen'}`)
    if (ABSAGEMSG.ohneTag) nichtGelesen.push({ sorte: 'Absage gemeldet', grund: `${ABSAGEMSG.ohneTag === 1 ? 'Eine Absage-Nachricht' : ABSAGEMSG.ohneTag + ' Absage-Nachrichten'} ohne lesbaren Tag` })
    if (ABSAGEMSG.zusagenOffen) nichtGelesen.push({ sorte: 'Absage gemeldet', grund: 'Bestätigungen nach der Nachricht: nicht gelesen' })
    const leute = (BAU.mitarbeiter && BAU.mitarbeiter.m && BAU.mitarbeiter.m.objekte) || [], nein = (p, tag) => leute.some((o) => o.id === 'mitarbeiter:' + p && (o.bedingungen || []).some((q) => q.id === 'bestaetigt' && /abgelehnt am/.test(q.name) && q.name.includes(de(tag))))
    const l = gemeldeteAbsagen(WO.welt, WK, min, ZT.tagVon, ABSAGEMSG.meldungen, nein), x = l[0]; if (!x) return
    const id = x.id, oid = bauId(id), o = elObj(oid), da = WO.welt.personal.zuteilungen.filter((z) => z.engagementId === id).length, st = o && o.stunden != null && da ? Math.round((o.stunden / da) * 10) / 10 : dauer(id), voll = Math.max(ganz(id, 1), st), b = beginn(x), name = x.baustelle, wo = x.tag === heute ? 'heute' : 'am ' + de(x.tag), wenn = `Gerechnet für den Fall, dass die Person ${wo} nicht kommt.`
    const ev = [{ art: 'ausfall', personId: x.p, von: x.tag, bis: x.tag }], r = FW.kernR(ev), abl = FW.ablaufKat('d1_app_ersatz_kette', 1, 'vor Schichtbeginn'), am = x.ts && berlin(Date.parse(x.ts))
    aus.push({ id: 'absage-gemeldet-' + kennung(name), sorteId: 'absage_gemeldet', sorte: 'Absage gemeldet', titel: `${name}: Absage gemeldet, noch nicht im Plan`, was: `Für die Schicht ${wo} hat eine eingeteilte Person „Kann nicht“ gemeldet. Im Wochenplan steht sie weiter.`,
      ursache: 'Die Meldung kam als Nachricht an die Einsatzleitung. Der Plan ändert sich erst, wenn die Einsatzleitung handelt.', ort: 'einsatzleitung', objekt: oid, objekte: [oid], personObjekt: 'mitarbeiter:' + x.p, baustelle: name, person: FW.maName(x.p) || null, personId: x.p, stunden: voll, stundenText: davon(voll, st, 'dieser Person'),
      frist: b.text, fristIso: b.iso, zustaendig: 'einsatzleiter', seit: x.ts, zustand: 'offen', signal: 'Absage gemeldet, noch nicht im Plan', weitere: l.length > 1 ? `${l.length - 1} weitere ${l.length === 2 ? 'Absage ist' : 'Absagen sind'} gemeldet` : null,
      ablauf: abl && { ...abl, name: 'Absage: Ersatz und Folgen' }, bedingungen: bed(o), folgen: FW.folgenVon(r, FW.startF('wochenplan', 'Der Plan ist noch der alte. Die Einsatzleitung entscheidet.', null, 'wartet')), wennKeineAntwort: wenn, ersatz: kandidaten(id), optionen: FW.optVon(r), ohneOption: FW.ohneO(r),
      gesten: [{ name: 'Schicht öffnen', ziel: '/?ort=' + encodeURIComponent(kastenPfad(x.tag, id)) }], ereignisse: [...vl((q) => gehtUm(q, oid)).slice(-8), ...(am ? [{ t: x.ts, text: 'Absage gemeldet, als Nachricht', wer: null }] : [])].sort((p, q) => String(p.t).localeCompare(String(q.t))), rechnung: { ev, kand: id, wenn } })
  })
  // 2 · une place n'est pas occupée (une Schicht par chantier : la plus proche)
  const gp = jeBaustelle(offen.posten)
  fall('Stelle unbesetzt', () => gp.slice(0, JE_SORTE).forEach((g, i) => {
    const x = naechste(g), id = x.id, oid = bauId(id), o = elObj(oid), p = punkt(o, 'unterbesetzt'), n = x.fehlt.reduce((s, f) => s + f.soll - f.ist, 0), je = p && p.stunden != null ? p.stunden / n : o && o.stunden != null && x.da ? Math.round((o.stunden / x.da) * 10) / 10 : dauer(id), st = Math.round(je * n * 10) / 10, voll = Math.max(ganz(id, n), st)
    const k = kombi([id]), e = vl((q) => gehtUm(q, oid)), b = beginn(x), name = x.baustelle, f1 = x.fehlt[0], fn = FUNKNAME(f1.funktion), wo = x.tag === heute ? 'heute' : 'am ' + de(x.tag)
    const weg = VERLAUF.ereignisse.filter((q) => gehtUm(q, oid) && /schicht_entfernt/.test(q.art || '') && !/ neu besetzt mit /.test(q.platz || '')).slice(-1)[0] || null, wb = weg && berlin(Date.parse(weg.t))
    aus.push({ id: 'posten-' + kennung(name), sorteId: 'posten', sorte: 'Stelle unbesetzt', titel: x.fehlt.length === 1 ? `${name}: ${n === 1 ? 'eine' : zahlwort(n)} ${fn} ${n === 1 ? 'fehlt' : 'fehlen'} ${wo}` : `${name}: ${zahlwort(n)} Stellen fehlen ${wo}`,
      was: x.fehlt.length === 1 ? `Verlangt ${f1.soll === 1 ? 'ist' : 'sind'} ${zahlwort(f1.soll)} ${fn}, eingeteilt ${f1.ist === 0 ? 'ist niemand' : f1.ist === 1 ? 'ist eine Person' : `sind ${zahlwort(f1.ist)} Personen`}.` : `Es fehlen: ${x.fehlt.map((f) => `${f.soll - f.ist} × ${FUNKNAME(f.funktion)}`).join(', ')}.`,
      ursache: weg ? `Eine Person wurde ${wb.tag === heute ? 'heute' : 'am ' + de(wb.tag)} um ${wb.uhr} Uhr aus der Schicht entfernt.` : p ? p.ursache : 'Im Wochenplan steht für diese Stelle keine Person.', ort: 'einsatzleitung', objekt: oid, objekte: [oid], baustelle: name, person: null,
      offeneStellen: n, stunden: voll, stundenText: davon(voll, st, n === 1 ? 'dieser Stelle' : 'dieser Stellen'), frist: b.text, fristIso: b.iso, zustaendig: 'einsatzleiter', seit: weg ? weg.t : e.length ? e[e.length - 1].t : null, zustand: 'blockiert', signal: sig, weitere: weitere(gp, i),
      ablauf: ablaufKat('d1_app_ersatz_kette', 1, 'sofort'), bedingungen: bed(o),
      folgen: [{ ort: 'wochenplan', was: `Der Plan verlangt ${x.fehlt.map((f) => `${f.soll} × ${FUNKNAME(f.funktion)}, belegt ${f.ist === 1 ? 'ist' : 'sind'} ${f.ist}`).join('; ')}.`, stunden: st, zustand: 'blockiert' }, { ort: 'einsatzleitung', was: `${name}, ${wann(eng.get(id).segment)}: Team nicht vollständig`, stunden: voll, zustand: 'offen', objekt: oid }, ...(weg ? [{ ort: 'kraftstoff', was: 'Eine Tankanfrage der entfernten Person ist zu prüfen, falls es eine gibt.', stunden: null, zustand: 'prüfen' }] : []), { ort: 'berichte', was: `Der Leistungsnachweis zeigt nur ${x.da === 1 ? 'eine Person' : zahlwort(x.da) + ' Personen'}.`, stunden: st, zustand: 'betroffen' }],
      ersatz: kandidaten(id), optionen: k.optionen, ohneOption: k.kein, gesten: [{ name: 'Schicht besetzen', ziel: '/?ort=' + encodeURIComponent(kastenPfad(x.tag, id)) }], ereignisse: e.slice(-9), rechnung: { ids: [id], kand: id } })
  }))
  ausDrei({ aus, fall, FW, WO, BAU, VORSCHLAG, HEUTEROT, LAGE, ZT, heute, min, eng, beginn })
  return { schritte, ergebnis: { faelle: aus, nichtGelesen } }
}
/** Tout d'un trait. */
export function faelleA(o) { const s = faelleSchritte(o); for (const f of s.schritte) { const g = f(); while (!g.next().done); } return s.ergebnis }

/** Pourquoi CE véhicule ne roule pas, avec les mêmes faits que simkern/lage.js#fahrzeugAus. */
function wagenAus(F, id, sg) {
  const f = F.fahrzeuge.find((x) => x.id === id), g = (f && f.eigenschaften) || {}
  if (!f) return 'steht nicht mehr im Fuhrpark'
  if (g.status === 'werkstatt') return 'steht in der Werkstatt'
  if (g.status === 'stillgelegt') return 'ist stillgelegt'
  if (g.sperre) return /TÜV/.test(String(g.sperre)) ? 'hat keinen gültigen TÜV' : 'ist für Fahrten gesperrt'
  return F.belegt.some((b) => b.rolle === 'ausfall' && b.ressourceId === id && b.segment.von < sg.bis && sg.von < b.segment.bis) ? 'fällt in dieser Zeit aus' : 'ist nicht nutzbar'
}

/** Le véhicule ou le conducteur ? Dit seulement quand le monde du calcul le montre ; sinon null, et la phrase du calcul reste. */
export function fahrzeugGrund({ welt, e, team, LAGE }) {
  const F = welt && welt.fahrzeug; if (!F || !Array.isArray(F.belegt) || !Array.isArray(F.fahrzeuge) || !team.size) return null
  const w = LAGE.wagenVon(welt, e, team); if (!w.length) return 'Dem Team ist für diese Zeit kein Fahrzeug zugeordnet.'
  if (LAGE.fahrzeugAus && w.every((id) => LAGE.fahrzeugAus(F, id, e.segment))) {
    const g = [...new Set(w.map((id) => wagenAus(F, id, e.segment)))], eins = w.length === 1
    return eins ? `Das Fahrzeug des Teams ${g[0]}.` : g.length === 1 ? `Kein Fahrzeug des Teams kann fahren. Jedes davon ${g[0]}.` : `Kein Fahrzeug des Teams kann fahren: Eines ${g.join(', eines ')}.`
  }
  const f = (e.fahrzeug && e.fahrzeug.fahrer) || []; return f.length && f.every((x) => x.fuehrerschein === 'ungueltig') ? 'Ein Fahrzeug ist da. Im Team hat niemand einen gültigen Führerschein.' : null
}

const zustandTuev = (o) => (o.bedingungen || []).map((b) => ({ titel: b.name, zustand: b.zustand })), nurWort = (n, e, m) => (n === 1 ? e : `${zahlwort(n)} ${m}`)
/** Cas 3 à 6 (f3.js) : Zusage abgelehnt, Zusage fehlt, TÜV abgelaufen, kein passendes Fahrzeug. Un cas par sorte, le plus lourd ; sorte absente = aucun cas. */
function ausDrei({ aus, fall, FW, WO, BAU, VORSCHLAG, HEUTEROT, LAGE, ZT, heute, min, eng, beginn }) {
  const { WK, bauId, ablaufKat, ablaufMod, kandidaten, vl, ge, std, kombi, wannSg: wann, kernR, startF: start, ohneO, optVon, folgenVon, fakten, maMap } = FW
  const pid = (id) => { const x = String(id).replace(/^mitarbeiter:/, ''); return maMap.has(x) ? x : null }, eid = (oid) => WK + '|' + oid.replace('schicht:', '').replace('-', '|'), morgen = plusTage(heute, 1), sonntag = sonntagVon(morgen)
  const haus = (d, name) => { const o = BAU[d] && BAU[d].m && BAU[d].m.objekte; if (!o) throw new Error(`${name}: ${BAU[d] && BAU[d].art === 'verweigert' ? 'für dein Profil nicht sichtbar' : 'nicht gelesen'}`); return o }, L = () => haus('mitarbeiter', 'Mitarbeiter')
  // 3 · Zusage abgelehnt
  fall('Zusage abgelehnt', function* () {
  const alleAb = absagen(L(), WK, eng, ZT.tagVon, min).filter((x) => pid(x.o.id)), ab = alleAb[0]
  if (ab) {
    const { o, ids, tage } = ab, p = pid(o.id), name = [...new Set(ids.map((i) => eng.get(i).baustelle))].join(' und '), n = ids.length
    const ev = ab.laeufe.map(([von, bis]) => ({ art: 'ausfall', personId: p, von, bis })), r = kernR(ev); yield; const e = vl((x) => (x.personId === p && ['bestaetigung', 'plan'].includes(String(x.art).split('.')[0])) || (x.wer === o.name && /bestaetigung/.test(x.art))), wort = tage.map(de)
    const abl = ablaufKat('d1_app_ersatz_kette', 1, 'vor Schichtbeginn')   // der Schritt von jetzt ist der Ersatz, nicht die Krankmeldung
    aus.push({ id: 'abgesagt-' + kennung(name), sorteId: 'abgesagt', sorte: 'Zusage abgelehnt', titel: `${name}: ${nurWort(n, 'eine Schicht', 'Schichten')} abgelehnt`, was: `${n === 1 ? 'Eine Schicht' : gross(zahlwort(n)) + ' Schichten'} am ${wort.length > 1 ? wort.slice(0, -1).join(', ') + ' und ' + wort[wort.length - 1] : wort[0]} ${n === 1 ? 'ist' : 'sind'} abgelehnt. Ein Ersatz fehlt.`, ursache: 'Die eingeteilte Person hat in der App abgelehnt.',
      ort: 'einsatzleitung', objekt: bauId(ids[0]), objekte: ids.map(bauId), personObjekt: o.id, baustelle: name, person: o.name, personId: p, stunden: std((r.summe || {}).minuten) || ab.stunden, frist: de(tage[0]), fristIso: tage[0], zustaendig: 'einsatzleiter', seit: (e.find((x) => /abgelehnt/.test(x.text)) || {}).t || null, zustand: 'blockiert', signal: 'Schicht abgelehnt, ohne Ersatz', ...(alleAb.length > 1 ? { weitere: alleAb.length === 2 ? '1 weitere Person hat abgelehnt' : `${alleAb.length - 1} weitere Personen haben abgelehnt` } : {}),
      ablauf: abl && { ...abl, name: 'Absage: Ersatz und Folgen' }, folgen: folgenVon(r, start('mitarbeiter', `Die Person sagt für ${tage.length === 1 ? 'einen Tag' : zahlwort(tage.length) + ' Tage'} ab.`, null, 'abgelehnt')), ersatz: kandidaten(ids[0]), optionen: optVon(r), ohneOption: ohneO(r), gesten: ge(o), ereignisse: e.slice(-8), rechnung: { ev, kand: ids[0] } })
  }
  })
  // 4 · Zusage fehlt : toutes les personnes sans réponse ; le calcul suit celle qui a le plus de Stunden
  fall('Zusage fehlt', function* () {
  const l = zusagenOffen(L()), o4 = l.find((x) => pid(x.id))
  if (o4) {
    const p = pid(o4.id), alle = haus('profil/einsatzleiter', 'Einsatzleitung').filter((x) => x.art === 'schicht' && (x.punkte || []).some((q) => /Zusage/.test(q.titel))), ev = [{ art: 'ausfall', personId: p, von: morgen, bis: sonntag }], r = kernR(ev); yield; const f = fakten('schicht_unbestaetigt')[0]
    const sch = (o4.links || []).filter((x) => /^schicht:/.test(x)).map((x) => 'schicht:' + x.split(':').pop()), kommt = sch.map(eid).filter((x) => eng.has(x) && ZT.tagVon(eng.get(x).segment.von) >= morgen).sort((a, b) => eng.get(a).segment.von - eng.get(b).segment.von)
    const offen = [...new Set(alle.length ? alle.map((x) => eid(x.id)) : l.flatMap((x) => (x.links || []).filter((y) => /^schicht:/.test(y)).map((y) => eid('schicht:' + y.split(':').pop()))))].map((x) => eng.get(x)).filter((x) => x && x.segment.von > min).sort((a, b) => a.segment.von - b.segment.von), b = offen[0] ? beginn(offen[0].segment) : { text: null, iso: null }
    const m = /(\d+) von (\d+)/.exec(o4.grund || ''), nMax = o4.antwortFehlt ? o4.antwortFehlt.length : m ? m[2] - m[1] : sch.length, np = l.length
    // C2 O5 : l'app compte des Zusagen (une par personne et Schicht), la ville des Schichten ; le cas dit les deux, seulement si les Schichten sont les mêmes
    const w = l.flatMap((x) => x.antwortFehlt || []), nZ = new Set(w).size === alle.length ? w.length : 0
    aus.push({ id: 'zusage-fehlt', sorteId: 'zusage', sorte: 'Zusage fehlt', titel: alle.length ? `${alle.length === 1 ? '1 Schicht' : alle.length + ' Schichten'} ohne Zusage` : `${np === 1 ? '1 Person' : np + ' Personen'} ohne Zusage`, was: `${np === 1 ? '1 Person hat' : np + ' Personen haben'} auf den Wochenplan noch nicht geantwortet${nZ > alle.length ? `: ${nZ} Zusagen fehlen in ${alle.length === 1 ? '1 Schicht' : alle.length + ' Schichten'}` : ''}. Am meisten offen: ${nMax === 1 ? '1 Schicht' : nMax + ' Schichten'} einer Person.`, ursache: (f && f.daten && f.daten.ursache) || null,
      ort: 'einsatzleitung', objekt: sch[0] || null, objekte: (alle.length ? alle.map((x) => x.id) : offen.map((x) => bauId(x.engagementId))), eintraege: (alle.length ? alle : l).map((x) => ({ name: x.name, neben: [alle.length ? x.frist : null, x.grund].filter(Boolean).join(' · ') || null, zustand: x.zustand, objekt: x.id })), personObjekt: o4.id, baustelle: null, person: o4.name, personId: p, personen: l.map((x) => ({ name: x.name, objekt: x.id, stand: x.grund, stunden: x.stunden })), stunden: Math.round((alle.length ? alle : l).reduce((n, x) => n + (x.stunden || 0), 0) * 10) / 10, frist: b.text, fristIso: b.iso,
      zustaendig: 'einsatzleiter', seit: f ? f.erste_am : null, zustand: 'offen', signal: 'Bestätigung noch offen', ablauf: ablaufMod('wochenplan_bestaetigung', 1, '1 Werktag'), folgen: folgenVon(r, start('wochenplan', 'Der Plan ist gesendet, die Antwort fehlt.', null, 'wartet')), wennKeineAntwort: `So wirkt es, wenn diese Person ab ${wochentag(morgen)} nicht kommt.`,
      ersatz: kommt[0] ? kandidaten(kommt[0]) : null, optionen: optVon(r), ohneOption: ohneO(r), gesten: ge(o4), ereignisse: FW.zusageEreignisse(), rechnung: { ev, kand: kommt[0] || null, wenn: true } })
  }
  })
  // 5 · TÜV abgelaufen : les Schichten à venir dont le seul véhicule est celui-ci
  const teamVon = new Map(); for (const z of WO.welt.personal.zuteilungen) { if (!teamVon.has(z.engagementId)) teamVon.set(z.engagementId, new Set()); teamVon.get(z.engagementId).add(z.ressourceId) }
  const mit = (fz) => WO.welt.engagements.filter((e) => String(e.engagementId).startsWith(WK + '|') && e.segment.bis > min && ((w) => w.length && w.every((x) => String(x) === fz))(LAGE.wagenVon(WO.welt, e, teamVon.get(e.engagementId) || new Set()))).sort((a, b) => a.segment.von - b.segment.von)
  fall('TÜV abgelaufen', function* () {
  const tu = tuevAbgelaufen(haus('fuhrpark', 'Fuhrpark')).map((x) => { const s = mit(x.fz); return { ...x, s, st: Math.round(s.reduce((n, e) => n + stundenDer(e).ganz, 0) * 10) / 10 } }).sort((a, b) => b.st - a.st || a.bis.localeCompare(b.bis) || a.fz.localeCompare(b.fz))[0]
  if (tu) {
    const { o, fz, s, st, bis } = tu, kz = String(o.name).split(' · ')[0], alle = fakten('fahrzeug_tuev_laeuft_ab'), f = alle.find((x) => x.id.includes(fz)), ev = [{ art: 'tuev_ab', fahrzeugId: fz, ab: heute }], r = kernR(ev); yield; const tage = (o.woche || []).filter((x) => x.zustand === 'vergeben').length, b = s[0] ? beginn(s[0].segment) : { text: de(bis), iso: bis }
    aus.push({ id: 'tuev-' + kennung(kz), sorteId: 'tuev', sorte: 'TÜV abgelaufen', titel: `${kz}: der TÜV ist abgelaufen`, was: `Der TÜV galt bis ${de(bis)}.${tage ? ` Das Fahrzeug ist diese Woche trotzdem an ${tage === 1 ? 'einem Tag' : zahlwort(tage) + ' Tagen'} vergeben.` : ''}`, ursache: o.grund, ort: 'fuhrpark', objekt: o.id, objekte: [o.id, ...s.map((e) => bauId(e.engagementId))], baustelle: s[0] ? s[0].baustelle : null, person: (o.fuenf || {}).getan && /^Zugeordnet an /.test(o.fuenf.getan) ? String(o.fuenf.getan).replace(/^Zugeordnet an /, '').replace(/\.$/, '') : null,
      stunden: s.length ? st : null, stundenText: s.length ? `${s.length === 1 ? '1 Schicht' : s.length + ' Schichten, zuerst'}: ${s[0].baustelle}, ${wann(s[0].segment)}` : 'Keine Schicht dieser Woche hängt nur an diesem Fahrzeug.', frist: b.text, fristIso: b.iso, zustaendig: 'fuhrpark', seit: f ? f.erste_am : null, zustand: 'blockiert', signal: 'TÜV wird fällig', weitere: alle.length ? `${alle.length === 1 ? '1 Fahrzeug' : alle.length + ' Fahrzeuge'} mit ablaufendem oder abgelaufenem TÜV` : null, ablauf: ablaufMod('fahrzeug', 1, `überfällig seit ${de(bis)}`), bedingungen: zustandTuev(o),
      folgen: folgenVon(r, start('fuhrpark', 'Ohne gültigen TÜV darf das Fahrzeug nicht fahren.', null, 'blockiert')), optionen: optVon(r), ohneOption: ohneO(r), gesten: ge(o), ereignisse: [{ t: new Date(ZT.berlinMinuten(plusTage(bis, 1), '00:00') * 60000).toISOString().replace('.000Z', 'Z'), text: 'TÜV abgelaufen', wer: null }, ...(f ? [{ t: f.erste_am, text: 'Vom Zwilling gemeldet: ' + (f.titel || 'TÜV'), wer: 'Zwilling' }, { t: f.letzte_am, text: 'Zuletzt geprüft, weiter offen', wer: 'Zwilling' }] : [])], rechnung: { ev } })
  }
  })
  // 6 · kein nutzbares Fahrzeug : d'abord ce qui devient rouge aujourd'hui, sinon la première Schicht à venir à qui le Vorschlag donne un autre véhicule
  fall('Kein passendes Fahrzeug', () => {
  const schritte = (((VORSCHLAG || {}).optionen || [])[0] || { schritte: [] }).schritte.filter((s) => s.fahrzeugId), rot = ((HEUTEROT || {}).punkte || []).filter((x) => /^SCHICHT\|/.test(x.id) && (x.gruende || []).some((g) => /^FAHRZEUG/.test(g.code || '')) && eng.has(x.id.slice(8)))
  const h = rot.sort((a, b) => (b.minuten || 0) - (a.minuten || 0) || a.id.localeCompare(b.id))[0] || null, id6 = h ? h.id.slice(8) : schritte.map((s) => s.schichtId).filter((x) => eng.has(x)).sort((a, b) => eng.get(a).segment.von - eng.get(b).segment.von)[0]
  if (id6) {
    const e = eng.get(id6), oid = bauId(id6), offenH = !h || (h.gruende || []).some((g) => g.code === 'FAHRZEUG_OFFEN'), welches = offenH && fahrzeugGrund({ welt: WO.welt, e, team: teamVon.get(id6) || new Set(), LAGE }), k = kombi([id6]), wagenOpt = k.optionen.filter((q) => q.schritte.some((y) => (y.fahrzeug && y.fahrzeug.neu !== false) || (y.personen || []).length)), st = stundenDer(e).ganz, b = beginn(e.segment)
    aus.push({ id: 'fahrzeug-' + kennung(e.baustelle), sorteId: 'fahrzeug', sorte: 'Kein passendes Fahrzeug', titel: `${e.baustelle}: kein nutzbares Fahrzeug im Team`, was: h && !(welches && / oder /.test(h.text)) ? h.text : welches || ('Kein nutzbares Fahrzeug oder kein zulässiger Fahrer im Team.'), ursache: welches || (h ? h.gruende.map((g) => g.text).join(', ') : 'Kein nutzbares Fahrzeug oder kein zulässiger Fahrer im Team'), ort: 'fuhrpark', objekt: oid, objekte: [oid], baustelle: e.baustelle, person: null, stunden: st, frist: b.text, fristIso: b.iso, zustaendig: 'fuhrpark', seit: null, seitText: 'nicht gelesen (berechnet aus Plan und Fuhrpark)', zustand: 'blockiert', signal: 'Fahrzeug fehlt im Wochenplan',
      weitere: schritte.length ? `${schritte.length === 1 ? '1 Schicht' : schritte.length + ' Schichten'} der Woche ${schritte.length === 1 ? 'braucht' : 'brauchen'} dafür ein anderes Fahrzeug` : null, ablauf: ablaufMod('fahrzeug_nehmen', 1, 'sofort'), folgen: [start('fuhrpark', 'Kein Fahrzeug im Team ist nutzbar oder kein Fahrer darf es fahren.', null, 'blockiert'), { ort: 'einsatzleitung', was: `${e.baustelle}, ${wann(e.segment)}`, stunden: st, zustand: 'offen', objekt: oid }, { ort: 'fahrgemeinschaft', was: 'Prüft Fahrer und Mitfahrer.', stunden: null, zustand: 'betroffen' }, { ort: 'berichte', was: 'Ohne Schicht kein Leistungsnachweis.', stunden: st, zustand: 'betroffen' }],
      optionen: wagenOpt, ohneOption: wagenOpt.length ? null : k.kein || ['Kein anderes Fahrzeug passt für diese Zeit.'], gesten: [{ name: 'Fahrzeug zuordnen', ziel: '/?ort=%2Ffzzuord' }], ereignisse: vl((x) => gehtUm(x, oid)).slice(-6), rechnung: { ids: [id6] } })
  }
  })
}

export const teil = {
  name: 'faelle_a', braucht: ['FW', 'BAU', 'WO', 'SP', 'FUNKNAME', 'VERLAUF', 'VORSCHLAG', 'HEUTEROT'], gern: ['ABSAGEMSG', 'EIN', 'OZ'], liefert: ['FAELLE_A'], tabellen: [],   // tout vient des Teile nommés dans `braucht`
  async rechne(K) {
    const [merk, ZT, LAGE] = await Promise.all([kernMerk(K), import('../../../v2/kern/zeit.js'), import('../../../planspiel1215/host/plan1222/simkern/lage.js')])
    const luft = atem(); await luft();
    // la semaine d'abord, dans la mémoire du passage : `eingang` ne l'y met plus quand il cherche dans le Worker
    const E = K.werte.get('EIN'), OZ = K.werte.get('OZ'); if (merk && E && E.stand && OZ && OZ.wocheHolen) { OZ.wocheHolen(E, merk); await luft() }
    const s = faelleSchritte({ FW: { ...K.FW, kernR: (e, o) => K.FW.kernR(e, { ...o, merk }) }, BAU: K.BAU, WO: K.WO, SP: K.SP, FUNKNAME: K.FUNKNAME, VERLAUF: K.VERLAUF, VORSCHLAG: K.VORSCHLAG, HEUTEROT: K.HEUTEROT, ABSAGEMSG: K.werte.get('ABSAGEMSG') || null, LAGE, ZT, heute: K.heute, jetzt: K.jetzt })
    for (const f of s.schritte) { await luft(); const g = f(); while (!g.next().done) await luft() }   // l'écran répond entre deux sortes, et entre le moteur et la recherche des remplaçants
    return { FAELLE_A: s.ergebnis }
  },
}
