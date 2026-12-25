// PLANSPIEL-FASSUNG, DIRECT (C2-NICHT-GELESEN, 23.12.2026). Script d'origine : ausfuhr/f/signal.js. SIGNALE : les 117 signaux de l'app, qui les reçoit, où, combien de cas ouverts.
//  Les cas ouverts et les messages viennent d'une seule lecture du serveur, faite pour la direction (planspiel_signale_zahlen, 20261223010000) : le script
//  se connectait tour à tour avec chaque profil et lisait la base sans droits, ce qu'une session de l'app ne peut pas faire.
//  Écarts voulus : · pas lu → `offen`, `letzte30`, `offenGesamt` = null et `nichtGelesen` dit pourquoi (le script aurait rendu 0) ;
//                  · une règle dont le fait d'ensemble ne porte aucun nombre → null, pas 0 ; · la semaine et l'heure viennent de K.
//  La liste elle-même (noms, adresses, délais) est dans le code de l'app : elle reste, même quand les nombres manquent.
import { nichtLesbar } from '../nichtGelesen.js'
import * as STD from '../../../signale1216/signalStandard.js'
const EA = { krank: 'Abwesenheit', ausfall: 'Ausfall', nachweis_ab: 'Nachweis läuft ab', tuev_ab: 'TÜV läuft ab', panne: 'Panne', ln_abgelehnt: 'LN abgelehnt', stunden_offen: 'Stunden bleiben offen', material_fehlt: 'Material fehlt', plan_aenderung: 'Planänderung', auftrag_neu: 'Neuer Auftrag', baustelle_ende: 'Baustelle endet', unterkunft_weg: 'Unterkunft fällt weg' }
const KANAL = { sofort: 'sofort', digest: 'einmal am Tag gesammelt', still: 'still, nur in der Liste' }
const REGEL = { schicht_offen: 'Schicht offen', planaenderung: 'Planänderung', aufnahme: 'Aufnahme läuft', upload_nachweis_eingegangen: 'Nachweis hochgeladen', frist_droht: 'Frist droht', lohn_ist_abweichung: 'Lohn (geschlossen)' }
export const ORTP = Object.freeze({ einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn', mitarbeiter: 'mitarbeiter', sakra: 'sakra' })
const ORTT = (typ, an) => /^(fz_|fuehrerschein)/.test(typ) ? 'fuhrpark' : /kraftstoff|tank/.test(typ) ? 'kraftstoff' : /unterkunft/.test(typ) ? 'unterkunft' : /fahrgemeinschaft/.test(typ) ? 'fahrgemeinschaft' : /material|bestand|miete/.test(typ) ? 'material' : /^ln_|leistungsnachweis/.test(typ) ? 'berichte' : /^lohn/.test(typ) ? 'lohn' : /nachweis|dokument|rechnung/.test(typ) ? 'verwaltung' : /unterweisung|einweisung|qm|nk_/.test(typ) ? 'qm' : /^(ma_|krank|abwesenheit|urlaub)/.test(typ) ? 'mitarbeiter' : /antrag/.test(typ) ? 'antraege' : /nachricht|chat|mitteilung/.test(typ) ? 'kommunikation' : /plan|schicht|bestaetigung|zuweisung/.test(typ) ? 'wochenplan' : /lv|projekt|nachtrag/.test(typ) ? 'projektmanager' : /kette_|netz_|zwilling/.test(typ) ? 'zwilling' : /aufgabe/.test(typ) ? 'teamleiter' : ORTP[an[0]] || null
const FT = (f) => (!f ? null : f.wt === 0 || f.std === 0 ? 'am selben Tag' : f.std ? `${f.std} ${f.std === 1 ? 'Stunde' : 'Stunden'}` : f.wt ? `${f.wt} ${f.wt === 1 ? 'Werktag' : 'Werktage'}` : f.min ? `${f.min} Minuten` : f.tage ? `${f.tage} Tage` : null)
/** JUMEAU-3 (25.12.2026) — une ligne de « Alle Signale » ouvre la maison ET le problème : la cause de la ville (lib/zwilling/loesen/vertrag.js, URSACHEN) derrière chaque règle. Absente : la page prend la plus lourde de la maison. */
export const REGEL_URSACHE = Object.freeze({ abwesenheit_offen: 'abwesend', adac_laeuft_ab: 'fahrzeug', anforderung_ueberfaellig_bestaetigung: 'zusage', anforderung_ueberfaellig_kraftstoff: 'pruefen', anforderung_ueberfaellig_ln: 'ln', anforderung_ueberfaellig_verfuegbarkeit: 'zusage', aufgabe_blockiert: 'todo', aufgabe_ueberfaellig: 'todo', beleg_fehlt: 'beleg', bericht_kritisch: 'bericht', bestand_niedrig: 'bestand', bg_anzeige_frist: 'unfall', dokument_auffaelligkeit: 'pruefen', einweisung_fehlt: 'nachweis', fahrt_nach_planaenderung: 'fahrt', fahrzeug_bedarf: 'fahrzeug', fahrzeug_tuev_laeuft_ab: 'fahrzeug', fuehrerschein_laeuft_ab: 'nachweis', kette_schritt_wartet: 'ablauf', kontrolle_offen: 'pruefen', kraftstoff_offen: 'pruefen', ln_abgelehnt: 'pruefen', ln_fehlt: 'ln', ln_freigabe_ohne_empfaenger: 'pruefen', ln_korrektur_angefordert: 'pruefen', ln_ruecklauf_zu_pruefen: 'pruefen', ln_scan_ohne_zuordnung: 'pruefen', ln_unterschrift_fehlt: 'ln', ln_zeitbefund_offen: 'stunden', ln_zuordnung_abweichung: 'pruefen', lv_alarm: 'projekt', ma_nicht_planbar: 'nachweis', material_nicht_bereit: 'lager', material_rueckgabe_ueberfaellig: 'rueckgabe', miete_ende: 'rueckgabe', nachweis_laeuft_ab: 'nachweis', nk_bewertung_offen: 'abweichung', nk_frist_ueberschritten: 'abweichung', nk_wirksamkeit_offen: 'abweichung', pflicht_vor_einsatz: 'nachweis', rechnung_fehlt: 'rechnung', rechnung_ueberfaellig: 'zahlung', schicht_unbestaetigt: 'zusage', stunden_ohne_lv: 'projekt', tausch_offen: 'ja', traeger_ohne_recht: 'recht', unterkunft_fehlt: 'bett' })
const nz = (id) => String(id).replace(/[._]/g, '').toLowerCase()
/** null + quelque chose = null : une part non lue ne devient jamais un total. */
export const plus = (a, b) => (a == null || b == null ? null : a + b)

/** Die Liste aus den gelesenen Zahlen. zahlen = null → jede Zahl null, mit `grund`. PUR. */
export function signaleBauen({ zahlen, grund = null, SP, WIRKUNG, K1216, KH, heute, kw, jetzt }) {
  const da = !!(zahlen && zahlen.faelle && zahlen.meldungen), K = new Map(K1216.ablaeufe.map((a) => [a.id, a])), KHN = new Map(KH.ablaeufe.map((a, i) => [nz(a.id), i]))
  const zahl = new Map(), regeln = new Map(), ohne = [], mel = new Map()
  if (da) for (const [r, v] of Object.entries(zahlen.faelle)) {
    const n = Number.isFinite(v.anzahl) ? v.anzahl : null, y = SP.neuVon('regel:' + r)
    if (!y) { ohne.push({ regel: r, name: REGEL[r] || r.replace(/_/g, ' '), offen: n }); continue }
    zahl.set(y.typ, zahl.has(y.typ) ? plus(zahl.get(y.typ), n) : n); regeln.set(y.typ, [...(regeln.get(y.typ) || []), r])
  }
  if (da) for (const [t, v] of Object.entries(zahlen.meldungen)) {
    const y = SP.neuVon('glocke:' + t); if (!y) continue
    const e = mel.get(y.typ) || { n: 0, letzte: null }, l = v.letzte ? Date.parse(v.letzte) : null
    mel.set(y.typ, { n: e.n + v.n, letzte: l != null && (e.letzte == null || l > e.letzte) ? l : e.letzte })
  }
  const signale = SP.SIGNALE.map((s, i) => {
    const [aid, nr] = String(s.ablauf || '').split('#'), a = K.get(aid), h = KHN.get(nz(aid)), m = mel.get(s.typ), w = WIRKUNG[s.typ], an = s.an || []
    const ablauf = !aid ? null : aid === '*' ? { nummer: null, id: '*', name: 'der gerade laufende Ablauf', schritt: null, schrittTitel: null }
      : { nummer: h ?? null, id: aid, name: a ? a.name : h != null ? KH.ablaeufe[h].name : null, schritt: nr ? Number(nr) : null, schrittTitel: a && nr ? (a.schritte.find((x) => x.nr === Number(nr)) || {}).titel || null : null }
    return { nr: i + 1, typ: s.typ, name: s.name, wann: s.wann, kanal: s.kanal, kanalText: KANAL[s.kanal] || s.kanal, an: s.an, anOrte: [...new Set(an.map((p) => ORTP[p]).filter(Boolean))], ort: ORTT(s.typ, an), frist: FT(s.frist) || STD.einordnung(s.typ, s).wort, fristStandard: !s.frist, auskunft: STD.einordnung(s.typ, s).auskunft,
      familie: s.familie ? SP.FAMILIEN[s.familie] || s.familie : null, ablauf, ohneAblauf: s.ablauf ? null : 'kein Ablauf zugeordnet', offen: !da ? null : zahl.has(s.typ) ? zahl.get(s.typ) : 0, regeln: regeln.get(s.typ) || [], ursache: (regeln.get(s.typ) || (s.vorher || []).map((v) => String(v)).filter((v) => v.startsWith('regel:')).map((v) => v.slice(6))).map((r) => REGEL_URSACHE[r]).find(Boolean) || '',
      letzte30: !da ? null : m ? m.n : 0, zuletzt: m && m.letzte != null ? new Date(m.letzte).toISOString() : null, wirkung: w ? EA[w[0]] || w[0] : null, ...(/^lohn/.test(s.typ) ? { lohn: true } : {}) }
  })
  const jeOrt = {}, jeProfil = {}
  for (const x of signale) { const e = jeOrt[x.ort || 'ohne'] ||= { signale: 0, offen: 0, letzte30: 0 }; e.signale++; e.offen = plus(e.offen, x.offen); e.letzte30 = plus(e.letzte30, x.letzte30); for (const p of x.an || []) { const q = jeProfil[p] ||= { signale: 0, offen: 0 }; q.signale++; q.offen = plus(q.offen, x.offen) } }
  return { stand: new Date(jetzt).toISOString(), heute, kw: 'KW ' + kw, anzahl: signale.length, offenGesamt: signale.reduce((n, x) => plus(n, x.offen), 0), legende: { offen: 'offene Fälle dieses Signals jetzt', letzte30: 'Meldungen der letzten 30 Tage', kanal: KANAL, wirkung: 'was der Rechenkern daraus rechnet' },
    ohneSignal: ohne, jeOrt, jeProfil, signale, ...(da ? {} : { nichtGelesen: grund || 'nicht gelesen' }) }
}

import { leitungRpc } from '../nurLeitung.js'
export const teil = {
  sagtSelbst: 'rpc',   // chaque nombre non lu y vaut null, `nichtGelesen` porte la raison ; la source tombée est en plus nommée en tête de page et relue
  name: 'signale', braucht: [], liefert: ['SIGNALE'], tabellen: ['zwilling_fakten', 'notifications'],
  async rechne(K) {
    const [{ katalogLesbar }, SP, S117, K1, K7] = await Promise.all([import('../ablaufNamen.js'), import('../../../signale1216/signalPlan.js'), import('../../../planspiel1215/host/plan1222/simkern/signale117.js'), import('../../../planspiel1215/lesen/ablaeufeV2_1216.gen.json'), import('../../../planspiel1215/host/plan1222/ablaeufe/katalog700.js')])
    let zahlen = null, grund = null
    try { const { data, error } = await leitungRpc(K, 'planspiel_signale_zahlen'); if (error) grund = nichtLesbar(error); else if (data && data.faelle && data.meldungen) zahlen = data; else grund = 'nicht gelesen' } catch (e) { grund = nichtLesbar(e) }
    return { SIGNALE: signaleBauen({ zahlen, grund, SP, WIRKUNG: S117.WIRKUNG_117, K1216: katalogLesbar(K1.default || K1), KH: katalogLesbar(K7.katalogHeute()), heute: K.heute, kw: K.kw, jetzt: K.jetzt }) }
  },
}
