// Script d'origine : ausfuhr/f/stunde.js. Le chemin de l'heure pour la page : sept gares, huit conditions, les semaines autour.
// Un seul calcul des heures dans la ville : la semaine en cours EST l'état commun (STUNDE) ; les autres semaines passent par le même standBauen.
import { standOhneAbwesende } from '../../../../lib/abwesendGedeckt1224.js'
import { nachmessen } from '../hilfe/nachmessen.js'
import { schichtenAus } from '../pruefung/zahlen.js'
import { stundenWo } from '../pruefung/stundenWo.js'
import { kwVon } from '../kontext.js'
import { schichtenSchmal } from '../kopf/rechnen.js'
const VOR = 4, NACH = 2   // semaines montrées avant et après celle de K.montag
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10)
const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const de = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : null)
/** Gare → bâtiment et profil responsable ; condition → bâtiment et profil. Ce sont les places de la page, pas des données. */
const BAHN = [['Beauftragt', 'projektmanager', 'projektmanager'], ['Geplant', 'wochenplan', 'einsatzleiter'], ['Bestätigt', 'einsatzleitung', 'einsatzleiter'], ['Durchgeführt', 'einsatzleitung', 'einsatzleiter'],
  ['Nachgewiesen', 'berichte', 'lnb'], ['Freigegeben', 'lohn', 'lohn'], ['Bilanz', 'finanzen', 'projektmanager']]
const BED = [['person_regel', 'verwaltung', 'verwaltung'], ['einweisung', 'qm', 'qm'], ['fahrzeug', 'fuhrpark', 'fuhrpark'], ['fahrt', 'fahrgemeinschaft', 'fahrgemeinschaft'],
  ['unterkunft', 'unterkunft', 'unterkunft'], ['material', 'material', 'material'], ['kraftstoff', 'kraftstoff', 'kraftstoff'], ['system', 'administrator', 'master']]
const WEG = { ja: 'erledigt', offen: 'offen', ng: 'nicht gelesen', nein: 'fehlt' }
const WORT = { ok: 'in Ordnung', offen: 'offen', fehlt: 'fehlt', kein: 'nichts eingetragen', nichtGelesen: 'nicht gelesen' }
const haeufig = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([text, zahl]) => ({ text, zahl }))
/** Les minutes sans confirmation, par Schicht (« Kasten-Tag ») : la porte de l'app, personne par personne. null : pas lue. */
export function ohneZusage(einsaetze, { stand, zaehlt }) {
  const je = new Map(); for (const e of einsaetze) if (zaehlt(e) && String(e.name || '').trim() && stand(e) === false) je.set(`${e.block}-${e.tag}`, (je.get(`${e.block}-${e.tag}`) || 0) + (Number(e.net) || 0))
  return je
}
/** Les minutes constatées, par Schicht (« Kasten-Tag »), personne par personne : { ja, nein }. `durch(e)` : true, false ou null (rien d'inscrit). */
export function getanMinuten(einsaetze, { durch, zaehlt }) {
  const je = new Map(); for (const e of einsaetze) { if (!zaehlt(e) || !String(e.name || '').trim()) continue; const d = durch(e), k = `${e.block}-${e.tag}`, x = je.get(k) || je.set(k, { ja: 0, nein: 0 }).get(k); if (d === true) x.ja += Number(e.net) || 0; else if (d === false) x.nein += Number(e.net) || 0 }
  return je
}
/**
 * « Nachgewiesen » quand la chaîne n'a pas de mesure : les LN acceptés de l'écran LN (LNGELD) ; sinon l'estimation, dite « geschätzt » ; sinon les heures qui attendent.
 * Durchgeführt et Freigegeben : lues, mais rien n'est encore saisi (`nichtErfasstStunden`), les heures attendent aussi.
 * Aucun de ces cas n'annonce un manque : ce n'est pas une perte mesurée. null : la chaîne a mesuré (ou n'a rien lu), elle parle.
 */
export function nachweisStand(g, lnGeld, montag, T) {
  const q = g.messung || {}; if (g.nr !== 5 ? !(q.nichtGelesen && g.nichtErfasstStunden) : !q.geschaetzt && !q.nichtGelesen) return null
  const n = g.nr === 5 && lnGeld && lnGeld.montag === montag ? lnGeld.nachgewiesen : null, warten = g.nichtErfasstStunden ?? null
  if (n && n.stundenVorbei != null) {
    const ist = n.stundenVorbei, rest = warten == null ? null : Math.max(0, r1(warten - ist))
    return { ist, unterwegs: rest, quelle: 'Leistungsnachweise', geschaetzt: false, satz: ist > 0 ? `${T(ist)} angenommen${rest ? `, ${T(rest)} warten noch` : ''}.` : warten ? `${T(warten)} warten, noch nichts angenommen.` : 'Hier ist bis jetzt nichts angenommen.' }
  }
  if (g.nr === 5 && q.geschaetzt && q.ist > 0) return { ist: q.ist, unterwegs: null, quelle: 'geschätzt', geschaetzt: true, satz: `Etwa ${T(q.ist)}, geschätzt. Noch nicht gemessen.` }
  return warten ? { ist: null, unterwegs: warten, quelle: null, geschaetzt: false, satz: `${T(warten)} warten, noch nicht erfasst.` } : null
}
const summeStd = (l) => r1(l.reduce((s, o) => s + (o.stunden || 0), 0))
const kwText = (montag) => 'KW ' + kwVon(montag)
const engpassVon = (s) => { if (!s.engpass) return null; const g = s.glieder.find((x) => x.key === s.engpass.key) || {}; return { bahnhof: 'g' + g.nr, name: s.engpass.label || g.label, stunden: r1(s.engpass.stunden) } }

/** Une semaine de la bande. Une semaine à venir n'a encore rien perdu : ce qui manque y est « unterwegs », sans Engpass. */
export function wocheZeile(montag, s, lnGeld = null) {
  const v = s.fenster.vorschau === true, z = (g) => {
    const ln = !v ? nachweisStand(g, lnGeld, montag, String) : null, q = ln ? { ...g.messung, ist: ln.ist, abstandStunden: 0, nichtGelesen: null } : g.messung || {}, ng = q.nichtGelesen || null
    return { id: 'g' + g.nr, name: g.label, soll: ng ? null : r1(q.soll), ist: ng ? null : r1(q.ist), fehlt: ng ? null : !v && q.abstandStunden > 0 ? r1(q.abstandStunden) : 0,
      unterwegs: v && !ng ? r1((g.offenStunden || 0) + (g.verlustStunden || 0)) : ln && ln.unterwegs != null ? r1(ln.unterwegs) : r1(g.offenStunden), verloren: v ? 0 : r1(g.verlustStunden), nichtGelesen: ng, ...(ln && ln.geschaetzt ? { geschaetzt: true } : {}) }
  }
  return { kw: kwText(montag), montag: de(montag), sonntag: de(plus(montag, 6)), fenster: s.fenster.text, bis: de(s.fenster.bis), geplant: true, einsaetze: s.schichten.length,
    summe: { stunden: r1(s.summe.stunden), verloren: v ? 0 : r1(s.summe.verlust), unterwegs: v ? r1((s.summe.offen || 0) + (s.summe.verlust || 0)) : r1(s.summe.offen) }, engpass: v ? null : engpassVon(s), bahnhoefe: s.glieder.map(z) }
}
const ohnePlan = (montag, text) => ({ kw: kwText(montag), montag: de(montag), sonntag: de(plus(montag, 6)), geplant: false, fenster: null, text })

import { NICHT_SICHTBAR } from '../rechte.js'
/** Les heures des personnes confirmées, toute la semaine. */
export const stundenBestaetigt = (einsaetze, opt) => schichtenAus(einsaetze, opt).flatMap((s) => s.leute).reduce((n, l) => n + (l.bestaetigt === false ? 0 : l.minuten), 0) / 60

export const teil = {
  name: 'stunde', behaelt: true, braucht: ['Q', 'STUNDE', 'CONF2', 'WA', 'BAU', 'FILES'], gern: ['PROFIL15', 'MOTTEIL2', 'LNGELD', 'LEIT', 'ABL'], liefert: ['STUNDEOUT'],
  tabellen: ['uhr'],   // le jour et la semaine ; plan, confirmations, Durchführung, LN passent par Q, STUNDE et BAU
  // `welle` (wellen.js, première vague) : la semaine en cours ; les autres semaines gardent leurs nombres jusqu'au passage entier, et la page le dit
  async rechne(K, { alt = null, welle = false } = {}) {
    const [B, EF, D, W, LO, { DROLE_LABEL }, { FUNKTION_ABTEILUNG }] = await Promise.all([import('../../../planspiel1215/host/plan1222/stunde/stand.js'), import('../../../../lib/einFenster1222.js'), import('../../../planspiel1215/host/plan1222/profile/daten.js'),
      import('../../../../lib/woche.js'), import('../../../../lib/schichtKern.js'), import('../../../../lib/roles.js'), import('../../../tagesbericht/zwillingLernenKomplett.js')])
    const { STUNDE, BAU, Q } = K, S = STUNDE, jetzt = new Date(K.jetzt), fp = K.FILES[K.profil] ? K.profil : 'chefin', f = (await nachmessen(K))(K.FILES[fp] || {}, fp)
    if (!S || !S.fenster) throw new Error(((S && S.nichtGelesen && S.nichtGelesen[0]) || {}).text || 'Wochenplan nicht gelesen')
    // l'app n'ouvre pas l'Einsatzleitung à ce profil : les Schichten de la semaine, lues avec ses droits, viennent de LEIT (C2-KONZEPT-RECHTE)
    const elHaus = BAU['profil/einsatzleiter'], nurPlan = !!elHaus && elHaus.art === 'verweigert', LEIT = (nurPlan || !(elHaus && elHaus.m)) && K.werte.has('LEIT') ? K.werte.get('LEIT') : null, haus = nurPlan || (LEIT && LEIT.schichten) ? { m: { objekte: LEIT && LEIT.schichten } } : elHaus, el = haus && haus.m && Array.isArray(haus.m.objekte) ? haus.m.objekte.filter((o) => o.art === 'schicht' && ((o.weg || [])[0] || {}).zustand !== 'entfaellt') : null   // une Schicht annulée n'est pas à faire : elle ne compte et n'attend nulle part
    if (!el) throw new Error((nurPlan ? 'Wochenplan' : 'Einsatzleitung') + ' nicht gelesen')
    const T = (x) => (x == null ? 'nicht gelesen' : D.stdText(r1(x))), da0 = (n) => (K.werte.has(n) ? K.werte.get(n) : null), PN = new Map((da0('PROFIL15') || []).map((p) => [p.id, p]))
    const wer = (p) => ({ profil: p, name: (PN.get(p) || {}).name || DROLE_LABEL[p] || p, personen: ((PN.get(p) || {}).personen || {}).traeger || [] })

    // ── les semaines : celles d'avant, celle-ci, les suivantes ──
    const da = new Set(((Q.leitstand || {}).weeks || []).map((w) => EF.montagDer(w))), gefallen = new Set((Q.leitstand || {}).wochenGefallen || [])
    // les positions que le Leitstand sait rejouer ; une semaine rendue pour une autre est refusée, jamais montrée
    const lage = (montag, i) => (i === 0 ? 'woche' : i > 0 ? 'naechste' : i === -1 ? 'vorwoche' : 'woche:' + montag)
    // le Leitstand ne connaît que la prochaine semaine : la suivante est la « prochaine » d'un jour plus tard (un plan à venir ne dépend pas du jour)
    // les mesures qui ne dépendent pas de la semaine montrée sont faites une fois par jour de calcul (stand.js, `gemerkt`), et oubliées avec ce passage
    const merk = new Map(), gemerktAm = (tag) => (name, fn) => { const k = tag + '|' + name; if (!merk.has(k)) merk.set(k, fn()); return merk.get(k) }
    const stand = (montag, i) => { const heute = i > 1 ? plus(K.heute, 7 * (i - 1)) : K.heute; EF._uhrSetzen(() => jetzt)
      try { const s = B.standBauen({ daten: Q.leitstand, faelle: f.faelle, faelleAm: f.am, regelStand: f.regelStand, bestaetigungen: true, wirdGelesen: [], heute, gemerkt: gemerktAm(heute), jetzt, zeitraum: lage(montag, i), conf2: K.CONF2, wa: K.WA }); return s && s.fenster && s.fenster.montag === montag ? s : null } finally { EF._uhrSetzen(null) } }
    // lu, et il n'y a pas de feuille : un vrai 0, jamais « nicht gelesen »
    const ohneBlatt = !!Q.leitstand && !da.has(S.fenster.montag) && !gefallen.has(S.fenster.montag) && !S.schichten.length, KEIN_BLATT = `Für ${kwText(S.fenster.montag)} ist noch kein Wochenplan angelegt.`
    const wochen = [], vorher = welle && alt && alt.STUNDEOUT && Array.isArray(alt.STUNDEOUT.wochen) ? alt.STUNDEOUT.wochen : null
    for (let i = -VOR; i <= NACH; i += 1) {
      const m = plus(K.montag, 7 * i)
      if (i === 0 && S.fenster.montag === m) { wochen.push(ohneBlatt ? ohnePlan(m, KEIN_BLATT) : wocheZeile(m, S, da0('LNGELD'))); continue }
      const w0 = vorher && vorher.find((w) => w.montag === de(m)); if (w0) { wochen.push(w0); continue }
      if (gefallen.has(m)) { wochen.push(ohnePlan(m, 'Wochenplan nicht gelesen.')); continue }
      if (!da.has(m)) { wochen.push(ohnePlan(m, i > 0 ? 'Noch kein Wochenplan in der App.' : 'Kein Wochenplan in der App.')); continue }
      await new Promise((ok) => setTimeout(ok, 0)); const s = stand(m, i)   // l'écran respire entre deux semaines
      wochen.push(!s ? ohnePlan(m, i > 0 ? 'Plan da, Stunden noch nicht gerechnet.' : 'Stunden nicht gelesen.') : s.schichten.length ? wocheZeile(m, s) : ohnePlan(m, i > 0 ? 'Noch kein Wochenplan in der App.' : 'Kein Wochenplan in der App.'))
    }

    // ── toute la semaine en cours, Schicht par Schicht ──
    const tagVon = (o) => { const m = /-(\d+)$/.exec(o.id); return m ? plus(K.montag, Number(m[1])) : null }
    const bisHeute = (o) => { const t = tagVon(o); return !!t && t <= K.heute }, zahl = (l, std) => ({ schichten: l.length, stunden: r1(l.reduce((s, o) => s + std(o), 0)), objekte: l.map((o) => o.id) })
    // « Bestätigt » compte par personne : 1 sur 2 a dit oui, la moitié des heures est sûre
    const woche = ((Q.leitstand || {}).weeks || []).find((w) => EF.montagDer(w) === K.montag), offenMin = woche && W.bestaetigungsTorLesen()
      ? ohneZusage(W.weekEinsaetze(woche), { stand: (e) => standOhneAbwesende(e, () => W.bestaetigungsStand({ ...e, monday: woche.monday })), zaehlt: (e) => LO.statusWirkung(e.status).zaehlt === true }) : null
    const ganz = (o) => o.stunden || 0, ohneJa = (o) => { const k = (/(\d+-\d+)$/.exec(o.id) || [])[1]; return offenMin && offenMin.has(k) ? Math.min(ganz(o), offenMin.get(k) / 60) : ganz(o) }
    // geleistet, personne par personne, par LA règle de la Lage (schichtWeg, maillon 4) : le constat, sinon l'Ist-Zeit, la présence ou le LN. Registre pas lu → null, la Schicht garde son état entier
    const wahr = (Q.leitstand || {}).wahr || null, WEGE = woche && wahr && wahr.durch ? await import('../../../zwillingRegler/kettePremium/wahrheit.js') : null
    const wegQ = WEGE && { durch: wahr.durch, ist: wahr.ist || null, anwesen: wahr.anwesen || null, ln: Object.keys(Q.leitstand.lnState || {}).length ? Q.leitstand.lnState : null }   // comme leitstand/kette.js
    const tatMin = WEGE ? getanMinuten(W.weekEinsaetze(woche), { zaehlt: (e) => LO.statusWirkung(e.status).zaehlt === true, durch: (e) => ({ ja: true, nein: false })[WEGE.schichtWeg(e, woche.tag, wegQ)[4]] ?? null }) : null
    const getan = (o) => { const x = tatMin && tatMin.get((/(\d+-\d+)$/.exec(o.id) || [])[1]); return x ? { ja: x.ja / 60, nein: x.nein / 60 } : null }
    const M2 = da0('MOTTEIL2'), horizont = (M2 && M2.kommt.ergebnis.horizonte.find((h) => h.key === '7')) || {}, PRG = new Map((horizont.prognose || []).map((p) => [p.bahnhof, p]))
    // le lundi, l'état commun montre la semaine d'avant, entière : chaque gare le dit
    const andere = S.fenster.montag !== K.montag, fenster = andere ? `${kwText(S.fenster.montag)}, ganze Woche` : 'Montag bis jetzt', vor = andere ? `${kwText(S.fenster.montag)}: ` : ''
    const bahnhoefe = BAHN.map(([n, ort, profil], i) => {
      const nr = i + 1, g = S.glieder[i], q0 = g.messung || {}, lnS = !ohneBlatt ? nachweisStand(g, da0('LNGELD'), S.fenster.montag, T) : null, q = ohneBlatt ? { soll: 0, ist: 0 } : lnS ? { ...q0, ist: lnS.ist, istQuelle: lnS.quelle, abstandStunden: 0, nichtGelesen: null } : q0, ng0 = q.nichtGelesen || null, fehlt = q.abstandStunden > 0, je = {}, gruende = {}, wartet = []
      for (const o of el) {
        const w = (o.weg || [])[i] || {}, std = nr === 3 && w.zustand === 'offen' ? ohneJa(o) : ganz(o), in_ = (n) => (je[n] ||= { schichten: 0, stunden: 0 }), e = in_(WEG[w.zustand] || w.zustand || 'nicht gelesen')
        e.schichten += 1; e.stunden += std; if (std < ganz(o)) in_('erledigt').stunden += ganz(o) - std
        if (w.zustand === 'offen' || w.zustand === 'nein') { wartet.push(o); gruende[w.text] = (gruende[w.text] || 0) + 1 }
      }
      for (const e of Object.values(je)) e.stunden = r1(e.stunden)
      // JUMEAU-1, 24.12. (N8) : chaque Schicht de la semaine a son état à cette gare et dit pourquoi elle attend. La gare est donc lue : elle n'a pas encore d'heure.
      // « nicht gelesen » reste quand une seule Schicht est sans état, ou sans Schicht du tout.
      const wegDa = !!ng0 && el.length > 0 && !je['nicht gelesen'] && wartet.length > 0, ng = wegDa ? null : ng0
      const warumT = Object.entries(gruende).filter(([t]) => t && t !== 'undefined').sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, z]) => `${z} ${z === 1 ? 'Schicht' : 'Schichten'}: ${t}`).join(' ; ')
      const satz = ohneBlatt ? KEIN_BLATT : vor + (lnS ? lnS.satz : wegDa ? `${n}: noch keine Stunde angekommen.${warumT ? ` ${warumT}.` : ''}` : ng ? `${n}: nicht gelesen (${ng}).` : nr === 1 ? `${T(q.ist)} sind beauftragt, ein Soll gibt es hier nicht.` : fehlt ? `${D.zahlText(r1(q.ist))} von ${T(q.soll)} erreicht, ${T(q.abstandStunden)} fehlen.` : q.soll === 0 ? 'Hier ist bis jetzt nichts fällig.' : `${D.zahlText(r1(q.ist))} von ${T(q.soll)} erreicht.`)
      const p = PRG.get('g' + nr), t = g.totzeit
      return { id: 'g' + nr, nr, name: n, ort, verantwortlich: wer(profil), satz, engpass: (S.engpass && g.key === S.engpass.key) || undefined,
        jetzt: { fenster, soll: ng0 ? null : r1(q.soll), sollHerkunft: q.sollHerkunft ? q.sollHerkunft.text : null, ist: ng0 ? null : r1(q.ist), istQuelle: q.istQuelle || null, fehlt: ng0 ? null : fehlt ? r1(q.abstandStunden) : 0, unterwegs: ohneBlatt ? 0 : lnS && lnS.unterwegs != null ? r1(lnS.unterwegs) : r1(g.offenStunden), verloren: ohneBlatt ? 0 : r1(g.verlustStunden), nichtGelesen: ng, ...(lnS && lnS.geschaetzt ? { geschaetzt: true } : {}) },
        wartezeit: t ? { text: t.text || null, medianTage: t.medianStunden != null ? r1(t.medianStunden / 24) : null, wartend: t.wartend ?? null } : null,
        woche: je, wartetFaellig: zahl(wartet.filter(bisHeute), nr === 3 ? ohneJa : ganz), wartetWoche: zahl(wartet, nr === 3 ? ohneJa : ganz), gruende: haeufig(gruende), prognose7: p ? { wert: p.wert, spanne: p.spanne, satz: p.satz } : null }
    })
    const bedingungen = BED.map(([k, ort, profil]) => {
      const s = S.bedingungen.find((x) => x.key === k) || {}, q = s.messung || {}, inStd = !q.einheit || q.einheit === 'h', je = { ok: 0, offen: 0, fehlt: 0, kein: 0, nichtGelesen: 0 }, betroffen = [], texte = {}
      if (nurPlan && el.length && el.every((o) => ((o.bedingungen || []).find((x) => x.id === (k === 'person_regel' ? 'person' : k)) || { zu: true }).zu)) return { id: 'bed.' + k, name: s.label || k, ort, verantwortlich: wer(profil), satz: `${s.label || k}: ${NICHT_SICHTBAR}.`, faelle: null, stundenBetroffen: null, nichtGelesen: null, zu: 1, woche: je, wocheText: '', betroffen, texte: haeufig(texte) }
      for (const o of el) {
        const b = (o.bedingungen || []).find((x) => x.id === (k === 'person_regel' ? 'person' : k)); if (!b) { je.nichtGelesen += 1; continue }
        const a = b.zustand === 'ok' ? 'ok' : b.zustand === 'offen' ? 'offen' : b.zustand === 'blockiert' ? 'fehlt' : /nicht gelesen/i.test(b.text || '') ? 'nichtGelesen' : 'kein'
        je[a] += 1; texte[b.text] = (texte[b.text] || 0) + 1
        if (a === 'offen' || a === 'fehlt') betroffen.push({ objekt: o.id, baustelle: o.name, tag: de(tagVon(o)), stunden: o.stunden, stand: a, text: b.text })
      }
      return { id: 'bed.' + k, name: s.label || k, ort, verantwortlich: wer(profil),
        satz: q.nichtGelesen ? (/^noch nicht geprüft/.test(q.nichtGelesen) ? `${s.label}: noch nicht geprüft.` : `${s.label}: nicht gelesen (${q.nichtGelesen}).`) : s.faelle ? `${s.faelle} ${s.faelle === 1 ? 'Fall' : 'Fälle'} offen${inStd ? `, ${T(q.ist)} betroffen` : ''}.` : 'Kein offener Fall.',
        faelle: s.faelle ?? null, stundenBetroffen: !q.nichtGelesen && inStd ? r1(q.ist) : null, nichtGelesen: q.nichtGelesen || null, woche: je,
        wocheText: Object.entries(je).filter(([, n]) => n).map(([a, n]) => `${n} ${WORT[a]}`).join(', '), betroffen, texte: haeufig(texte) }
    })
    // les heures confirmées de toute la semaine, personne par personne, comme le Wochenplan de l'app (une Schicht à moitié confirmée compte pour ses confirmés) ; pas lues → null
    const plan = ((Q.leitstand || {}).weeks || []).find((w) => EF.montagDer(w) === K.montag)
    const bestaetigt = plan && W.bestaetigungsTorLesen() ? stundenBestaetigt(W.weekEinsaetze(plan), { zaehlt: (e) => LO.statusWirkung(e.status).zaehlt === true, bestaetigt: (e) => standOhneAbwesende(e, () => W.bestaetigungsStand({ ...e, monday: plan.monday })) }) : null
    return { STUNDEOUT: { stand: jetzt.toISOString(), gerechnetFuer: jetzt.toISOString(), heute: K.heute, kw: 'KW ' + K.kw,
      legende: { soll: 'was bis jetzt fertig sein sollte, aus bekannten Fristen', ist: 'was die App wirklich gelesen hat', unterwegs: 'noch nicht abgeschlossen, aber noch nicht verloren', fenster: andere ? fenster : 'Montag bis jetzt, nur Schichten, deren Zeit vorbei ist' },
      engpass: engpassVon(S), summe: ohneBlatt ? { stunden: 0, verloren: 0, unterwegs: 0 } : { stunden: S.summe.stunden, verloren: S.summe.verlust, unterwegs: S.summe.offen },
      verlorenWo: ohneBlatt ? [] : stundenWo(S, { abl: da0('ABL'), funktionen: FUNKTION_ABTEILUNG, namen: DROLE_LABEL }), verlorenZeit: fenster,
      woche52: { schichten: el.filter((o) => ((o.weg || [])[0] || {}).zustand !== 'entfaellt').length, stunden: summeStd(el), einsaetze: S.schichten.length, bestaetigt: r1(bestaetigt) },   // le nom vient de la page (rest.mjs) ; c'est la semaine de K.montag
      schichten: schichtenSchmal(el, { tagVon, ohneJa, getan }),   // G11 : jede Schicht der Woche einmal, für die Zahlen im Kopf (kopf/rechnen.js)
      wochen, bahnhoefe, bedingungen, nichtGelesen: (S.nichtGelesen || []).map((x) => x.text).filter((t) => !(ohneBlatt && /^„/.test(t)) && !(/^„Nachgewiesen“/.test(t) && bahnhoefe[4].jetzt.istQuelle === 'Leistungsnachweise')) } }
  },
}
