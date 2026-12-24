// Script d'origine : ausfuhr/f/f0.js (avec kombi et wannSg de f2, kernR, startF et ohneO de f3 et f4). Les outils des Fälle (lire et calculer seulement), partagés par toutes les parties des Fälle.
// Écarts voulus : la semaine vient de K.montag ; BAU vient du passage et non d'un fichier ; les faits du Zwilling viennent de la porte de
// lecture `planspiel_fassung_fakten` (la table est fermée au navigateur, et `zwilling_fakten_lesen` écrit et ne rend que les siens).
import { radarEinmal } from '../../../zwillingZustand/radarEinmal.js'
import { wochenTag, de, iso } from '../faelle/regeln.js'
import { kwVon } from '../kontext.js'
import { zusammen } from '../klareSaetze.js'
export const ORTP = Object.freeze({ einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn', mitarbeiter: 'mitarbeiter', sakra: 'sakra' })
const T = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
const std = (min) => (min == null ? null : Math.round(min / 6) / 10)
const DANACH = { offen: 'fällt aus', gedeckt: 'gedeckt', zu_bestaetigen: 'noch zu bestätigen', faellt_weg: 'fällt weg' }

/** Les outils, à partir de ce que le passage a lu. Pur : rien n'est demandé au serveur ici. */
export function werkzeugBauen({ BAU, ST, K1216, ABL, VERLAUF, KO, WO, FUNKNAME, FAKT, MELDTYP, SK, EIN, ZT, montag }) {
  const FEHLER = []
  /** « Di 22.12.2026, 06:00–14:30 Uhr » */
  const wannSg = (sg) => { const a = ZT.berlinTeile(sg.von), b = ZT.berlinTeile(sg.bis); return `${T[new Date(a.tag + 'T12:00:00Z').getUTCDay()]} ${de(a.tag)}, ${a.uhr}–${b.uhr} Uhr` }
  const WK = wochenTag(montag), ort = ORTP, katalog = new Map(K1216.ablaeufe.map((a) => [a.id, a])), modell = new Map(ABL.modelle.map((m) => [m.id, m]))
  const objekte = (d) => (BAU[d] && BAU[d].m && BAU[d].m.objekte) || []
  const maMap = new Map((ST.mitarbeiter || []).map((m) => [String(m.id), String(m.name || m.n || '').replace(/\s+/g, ' ').trim()])), maName = (id) => maMap.get(String(id)) || null
  const obj = (d, id) => objekte(d).find((x) => x.id === id) || null, elObj = (id) => obj('profil/einsatzleiter', id), fzName = (id) => { const o = obj('fuhrpark', 'fahrzeug:' + id); return o ? o.name : null }
  const bauId = (eid) => { const m = /\|(\d+)\|(\d+)$/.exec(eid || ''); return m && String(eid).startsWith(WK) ? `schicht:${m[1]}-${m[2]}` : null }
  const stand = (nr, jetzt) => (nr < jetzt ? 'davor' : nr === jetzt ? 'jetzt' : 'offen')
  const ablaufKat = (id, nr, fr) => { const a = katalog.get(id); return a ? { id, name: a.name, art: 'Katalog', gemessen: false, schritt: nr, von: a.schritte.length, schritte: a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, profil: s.profil, ort: ort[s.profil] || null, stand: stand(s.nr, nr), frist: s.nr === nr ? fr || null : null })) } : null }
  const ablaufMod = (id, nr, fr) => { const a = modell.get(id); return a ? { id, name: a.name.replace(/ \(Ergänzung zur Kette\)/, ''), art: 'Modell', gemessen: false, schritt: nr, von: a.schritte.length, schritte: a.schritte.map((s) => ({ nr: s.nr, titel: s.titel, profil: (s.profile || [])[0] || (s.lohn ? 'lohn' : null), ort: ort[(s.profile || [])[0]] || (s.lohn ? 'lohn' : null), stand: stand(s.nr, nr), frist: s.nr === nr && fr ? fr : s.frist != null ? `${s.frist} ${s.frist === 1 ? 'Werktag' : 'Werktage'}` : null, stufe: s.niveau ? s.niveau.wert : null, ende: s.ende ? s.ende.text : null })) } : null }
  const ablaufLaeuft = (p) => ({ id: p.ablauf, name: p.name, art: 'läuft', gemessen: true, vorgang: p.id, schritt: p.schritt.position, von: p.schritt.von, seit: p.seit, zustand: p.zustand, motive: (p.motive || []).map((x) => x.text), traeger: p.traeger ? { name: p.traeger.name, text: p.traeger.text } : null, schritte: (p.schritte || []).map((s) => ({ nr: s.nr, titel: s.titel, profil: (s.profile || [])[0] || null, ort: ort[(s.profile || [])[0]] || null, funktion: s.funktionName || null, stand: s.erledigt ? 'fertig' : s.nr === p.schritt.nr ? 'jetzt' : 'offen', frist: de(s.frist), seit: de(s.seit) })) })
  const rest = (a) => (a ? a.schritte.filter((s) => s.stand === 'offen' && s.ort).map((s) => ({ ort: s.ort, was: s.titel, stunden: null, zustand: 'wartet' })) : [])
  const fakten = (r, f = () => true) => FAKT.filter((x) => x.regel === r && x.offen && f(x))
  const vl = (f) => zusammen(VERLAUF.ereignisse.filter(f), { jahr: String(montag || '').slice(0, 4) })
  /** Le meilleur plan pour ces Schichten : le Rechenkern de l'app, sur la copie du passage. */
  const kombiRoh = (umfang) => KO.besteKombination(WO.welt, {}, { ...WO.opt, umfang, anzahl: 3, funktionText: FUNKNAME })
  const kandidaten = (eid, n = 8) => {
    const o = kombiRoh([eid]), jeP = new Map(); for (const k of o.kandidaten || []) if (!jeP.has(k.personId)) jeP.set(k.personId, k)
    const l = [...jeP.values()], z = {}, gr = {}; for (const k of l) { z[k.stand] = (z[k.stand] || 0) + 1; if (k.stand === 'ausgeschlossen') for (const g of k.gruende) gr[g.text] = (gr[g.text] || 0) + 1 }
    const rang = { gewaehlt: 0, moeglich: 1, ausgeschlossen: 2 }, best = l.filter((k) => k.stand !== 'ausgeschlossen').sort((a, b) => rang[a.stand] - rang[b.stand] || a.gruende.length - b.gruende.length).slice(0, n)
    const f = (k) => ({ person: maName(k.personId) || 'Name nicht gelesen', personId: k.personId, funktion: FUNKNAME(k.funktion), stand: k.stand === 'gewaehlt' ? 'vorgeschlagen' : 'möglich', option: (k.optionen || [])[0] || null, gruende: k.gruende.map((g) => g.text) })
    return { geprueft: l.length, moeglich: (z.gewaehlt || 0) + (z.moeglich || 0), ausgeschlossen: z.ausgeschlossen || 0, warumNicht: gr, personen: best.map(f), ausgeschlossenBsp: l.filter((k) => k.stand === 'ausgeschlossen').slice(0, 3).map((k) => ({ ...f(k), stand: 'ausgeschlossen' })) }
  }
  /** Z3 (23.12.) : le début, la fin et le chantier de la Schicht d'une étape, pour que l'app sache la trouver et voir qu'elle est passée. */
  const zeitVon = new Map(((WO && WO.welt && WO.welt.engagements) || []).map((e) => [e.engagementId, { von: e.segment.von, bis: e.segment.bis, baustelle: e.baustelle }]))
  /** Z3 : jusqu'à quand le parc a été jugé (TÜV compris) ; null = Fuhrpark pas lu. */
  const fahrzeugeBis = WO && WO.welt && WO.welt.fahrzeug && WO.bis ? de(ZT.berlinTeile(WO.bis).tag) : null
  const optVon = (r) => (r.optionen || []).map((o) => ({ fahrzeugeBis, rang: o.rang, titel: o.titel, satz: o.satz, gerettet: std(o.minutenGerettet), vorherOffen: std(o.minutenVorherOffen || 0), sicher: std(o.minutenSicher), offen: std(o.minutenOffen), warum: o.warum || [], schritte: (o.schritte || []).slice(0, 12).map((s) => ({ ...zeitVon.get(s.schichtId), schichtId: s.schichtId || null, text: s.text, objekt: bauId(s.schichtId), person: s.personId ? maName(s.personId) : null, personId: s.personId || null, fahrzeug: s.fahrzeugId ? fzName(s.fahrzeugId) : null, fahrzeugId: s.fahrzeugId || null, zuBestaetigen: s.zuBestaetigen || [] })), schritteGesamt: (o.schritte || []).length, aktionen: (o.aktionen || []).map((a) => a.art), handarbeit: (o.handarbeit || []).slice(0, 12).map((h) => ({ text: h.text, ort: ort[h.profil] || null })), nebenwirkungen: (o.effekte || []).slice(0, 8).map((e) => ({ text: e.text, stunden: std(e.minuten), ort: ort[e.profil] || null })) }))
  const folgenVon = (r, start) => {
    const f = [start]
    for (const s of (r.schichten || []).slice(0, 4)) f.push({ ort: 'einsatzleitung', was: `${s.baustelle}, ${s.wann}: ${DANACH[s.danach] || s.danach}`, stunden: std(s.minutenOffen != null ? s.minutenOffen : s.minuten), zustand: s.danach, objekt: bauId(s.schichtId) })
    for (const p of r.profile || []) f.push({ ort: ort[p.key] || null, was: String(p.grund).replace(/^[^:]{3,30}: /, ''), stunden: std(p.minuten), zustand: p.rolle })
    for (const k of r.kette || []) if (k.minuten) f.push({ ort: 'g' + k.nr, was: `${k.label}: ${k.text}`, stunden: std(k.minuten), zustand: 'verloren' })
    return f
  }
  /** Le résultat du Rechenkern pour des Schichten, dans la forme de la page. */
  const kombi = (ids) => {
    const o = kombiRoh(ids), v = o.vorher || {}
    return { gefordert: std(v.minutenGefordert), verloren: std(v.minutenVerloren), optionen: (o.optionen || []).map((x) => ({ fahrzeugeBis, rang: x.rang, gerettet: std(x.minuten.entsperrt), sicher: std(x.minuten.sicher), offen: std(x.minuten.verloren), warum: x.warum.map((w) => w.text),
      schritte: x.wahl.filter((w) => w.minutenEntsperrt > 0).map((w) => ({ objekt: bauId(w.engagementId), schichtId: w.engagementId, von: w.segment.von, bis: w.segment.bis, baustelle: w.baustelle, text: `${w.baustelle}, ${wannSg(w.segment)}`, stunden: std(w.minutenEntsperrt), beginn: w.beginn > w.segment.von ? ZT.berlinTeile(w.beginn).uhr + ' Uhr' : null, personen: (w.besetzung || []).filter((p) => p.neu).map((p) => ({ person: maName(p.personId), personId: p.personId, funktion: FUNKNAME(p.funktion), sicher: p.sicher, gruende: p.gruende.map((g) => g.text), fahrt: p.fahrt ? p.fahrt.text : null, unterkunft: p.unterkunft ? p.unterkunft.text : null })), fahrzeug: w.fahrzeug ? { name: fzName(w.fahrzeug.fahrzeugId) || null, neu: w.fahrzeug.art === 'neu' || w.fahrzeug.art === 'uebergabe', text: w.fahrzeug.text || null, id: w.fahrzeug.fahrzeugId || null, art: w.fahrzeug.art || null, fahrer: w.fahrzeug.fahrerId ? maName(w.fahrzeug.fahrerId) : null, fahrerId: w.fahrzeug.fahrerId || null } : null })),
      nebenwirkungen: x.nebenwirkungen.map((n) => ({ text: n.text, stunden: std(n.minuten) })) })), kein: (o.optionen || []).length ? null : (o.offen || []).slice(0, 4).map((x) => x.text || (x.gruende || []).map((g) => g.text).join(', ')) }
  }
  /** « Et si … ? » : le SIMKERN sur la copie. Une panne du calcul se dit « nicht gelesen », elle ne vide pas les autres Fälle. */
  const kernR = (e, opt) => { try { return SK.rechnen(EIN, e, opt) } catch (x) { FEHLER.push(String(x)); return { gelesen: false, grund: String((x && x.message) || x), optionen: [] } } }
  const startF = (o, was, stunden, zustand) => ({ ort: o, was, stunden, zustand })
  /** Pourquoi aucune option. Un événement que le calcul refuse (« Der Fuhrpark ist nicht gelesen. ») donne sa raison, au lieu d'un « Kein Vorschlag » muet. */
  const ohneO = (r) => (r.ohneOption ? { text: r.ohneOption.text, gruende: r.ohneOption.gruende } : r.optionen && r.optionen.length ? null : { text: r.gelesen ? 'Kein Vorschlag' : 'nicht gelesen', gruende: [r.grund, ...(r.abgelehnt || []).map((x) => x.grund)].filter(Boolean) })
  /** « n Meldungen » d'un type : seuls le nombre et la dernière date sont lus. */
  const meldung = (typ, text) => (MELDTYP[typ] ? [{ t: iso(MELDTYP[typ].letzte), text: `${text} (${MELDTYP[typ].n} ${MELDTYP[typ].n === 1 ? 'Meldung' : 'Meldungen'} in 30 Tagen)`, wer: 'Zwilling' }] : [])
  const nachZeit = (l) => l.filter((x) => x.t).sort((a, b) => a.t.localeCompare(b.t))
  /** L'historique du cas « Zusage fehlt » (f9). */
  const zusageEreignisse = () => { const v = FAKT.find((x) => x.regel === 'schicht_unbestaetigt'); return nachZeit([...vl((x) => /plan_woche_ersetzt/.test(x.art)).slice(-2), ...(v ? [{ t: iso(v.erste_am), text: 'Vom Zwilling gemeldet: Schicht nicht bestätigt', wer: 'Zwilling' }] : []), ...meldung('bestaetigung_erinnerung', 'Letzte Erinnerung an das Team'), ...vl((x) => /schicht_bestaetigt/.test(x.art) && x.kw === 'KW ' + kwVon(montag)).slice(-4), ...(v ? [{ t: iso(v.letzte_am), text: v.offen ? 'Zuletzt geprüft, weiter offen' : 'Zuletzt geprüft, erledigt', wer: 'Zwilling' }] : [])]) }
  const ge = (o) => ((o && o.gesten) || []).map((g) => ({ name: g.name, ziel: g.ziel }))
  return { WK, ORTP: ort, FAKT, FEHLER, wannSg, kombi, meldung, nachZeit, zusageEreignisse, kernR, startF, ohneO, maMap, maName, fzName, de, iso, std, bauId, elObj, obj, ablaufKat, ablaufMod, ablaufLaeuft, rest, fakten, vl, kombiRoh, kandidaten, optVon, folgenVon, ge }
}

export const teil = {
  name: 'faelle_werkzeug', braucht: ['BAU', 'ST', 'K1216', 'ABL', 'VERLAUF', 'KO', 'WO', 'FUNKNAME', 'SK', 'EIN'],
  // ORTP et WK seuls : motoren, profil, ablauf et signal les lisent ; tout le reste est dans FW
  liefert: ['FW', 'FAKT', 'MELDTYP', 'ORTP', 'WK'], tabellen: ['zwilling_fakten', 'notifications'],
  async rechne(K) {
    // la direction lit tous les faits ; un autre profil, les siens seulement (C2-KONZEPT-RECHTE) : la même forme
    const ZT = await import('../../../v2/kern/zeit.js'), { data, error } = await K.sb.rpc(['chefin', 'master'].includes(K.profil) ? 'planspiel_fassung_fakten' : 'planspiel_fassung_fakten_meine_1223')
    if (error) throw new Error('planspiel_fassung_fakten: ' + (error.message || error.code || 'nicht gelesen'))
    if (!data || !Array.isArray(data.fakten) || !data.meldungen) throw new Error('planspiel_fassung_fakten: nicht gelesen')
    const FAKT = radarEinmal(data.fakten).map((x) => ({ ...x, erste_am: iso(x.erste_am), letzte_am: iso(x.letzte_am), gemeldet_am: iso(x.gemeldet_am) })), FW = werkzeugBauen({ BAU: K.BAU, ST: K.ST, K1216: K.K1216, ABL: K.ABL, VERLAUF: K.VERLAUF, KO: K.KO, WO: K.WO, FUNKNAME: K.FUNKNAME, FAKT, MELDTYP: data.meldungen, SK: K.SK, EIN: K.EIN, ZT, montag: K.montag })
    return { FW, FAKT, MELDTYP: data.meldungen, ORTP, WK: FW.WK }
  },
}
