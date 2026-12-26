// ============================================================
//  MIT DER STADT SPRECHEN · « BESTER WEG » → DIE FEUILLE « ÜBERNEHMEN » (FONCTIONS-1, 24.12.2026, ordre COORD). PUR, rien n'est écrit.
//  La réponse nomme le meilleur Weg d'une Schicht en danger ; le bouton donne CE Weg à la feuille de l'app, pas une nouvelle recherche.
//  La forme est celle que la page de la ville envoie elle-même (geste/vertrag.js) : mêmes Schichten, mêmes personnes, même cas, mêmes points ouverts.
//  Ce que l'app ne saurait pas placer (nom non lu, nom double, Schicht sans adresse) : null, le bouton n'est pas montré.
// ============================================================
import { ort, KANAL, VERSION, PROFILE } from '../geste/vertrag.js'
import { wegTitel } from '../josan/antwort.js'
import { alsGetan } from '../vorschlagWort.js'

const L = (x) => (Array.isArray(x) ? x : []), TAG = /^\d{4}-\d{2}-\d{2}$/
const hm = (min) => new Date(min * 60000).toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' })

/**
 * @param f le cas de la ville (D2.f[…]) ; @param o le premier Weg du moteur (rechne({ art: 'fall', id }).opt[0]) ; @param b { D1, kern }
 * @returns le message « uebernehmen », ou null
 */
export function wegUebernehmen(f, o, b, { ruf = `josan-weg-${Date.now()}` } = {}) {
  const D1 = b && b.D1, K = b && b.kern; if (!f || !f.id || !o || !D1 || !K) return null
  const ma = L(D1.ma), oft = new Map(); for (const m of ma) if (m && m.n) oft.set(m.n, (oft.get(m.n) || 0) + 1)
  const name = (p) => { const n = (ma[p] || {}).n; return n && oft.get(n) === 1 ? n : null }, wagen = (i) => (L(D1.o)[i] || {}).n || null
  const wahl = L(o.wahl), offen = [], schichten = []
  const dazu = (x) => { const da = offen.find((y) => y.profil === x.profil && y.text === x.text); if (!da) offen.push(x); else if (da.ids && x.ids) da.ids = [...new Set([...da.ids, ...x.ids])] }
  for (const s of wahl) {
    if (!s || !ort(s.id) || !s.bn) return null
    const personen = [], ids = [s.id]
    for (const q of L(s.bes)) {
      if (!(q.p >= 0)) continue
      const n = name(q.p); if (!n) return null
      personen.push({ name: n, funktion: String(q.fn || '') })
      // la disponibilité, la feuille la demande elle-même ; un rappel « nicht gesperrt » n'arrête rien (ordre du Chef, 23.12.)
      for (const t of q.sicher ? [] : L(q.gr).flatMap((g) => String(String(g).split(/noch zu bestätigen:\s*/)[1] || g).split(/;\s*/)).map((x) => x.trim())) if (t && !/Verfügbarkeit|laut App nicht gesperrt/.test(t)) dazu({ profil: 'verwaltung', name: 'Qualifikation', z: 'w', titel: `${t} (${n})`, text: `${n}: ${t}.`, ids })
      const bett = q.uk || {}; if (bett.art === 'suchen') dazu({ profil: 'unterkunft', name: 'Unterkunft', z: 'f', titel: `Bett fehlt (${n})`, text: `${n}: ${bett.text || 'Bett suchen'}.`, ids })
      const fahrt = q.fahrt || {}
      if (fahrt.art === 'nicht_gelesen') dazu({ profil: 'fahrgemeinschaft', name: 'Weg', z: 'w', titel: `Fahrzeit nicht gelesen (${n})`, text: `${n}: Ob die Person rechtzeitig ankommt, ist noch zu klären.`, ids })
      else if (fahrt.art === 'fahrgemeinschaft') dazu({ profil: 'fahrgemeinschaft', name: 'Weg', z: 'w', titel: `Mitfahrt für ${n}`, text: `Mitfahrt für ${n} (${s.bn})${fahrt.text ? `: ${fahrt.text}` : ''}.`, ids })
    }
    const z = s.fz && s.fz.art !== 'bleibt' ? s.fz : null; let fahrzeug = null
    if (z && z.f >= 0 && z.fahrer >= 0) { const w = wagen(z.f), n = name(z.fahrer); if (!w || !n) return null; fahrzeug = { name: w, fahrer: n } }
    if (s.beginn > s.von) dazu({ profil: 'einsatzleiter', name: 'Zeiten', z: 'w', titel: `Späterer Beginn: ${hm(s.beginn)} statt ${hm(s.von)} Uhr (${s.bn})`, text: 'Die Schicht kann erst später beginnen. Der Wochenplan behält seine Uhrzeit.', ids })
    if (s.mat === 'rot' || s.mat === 'achtung') dazu({ profil: 'material', name: 'Material', z: s.mat === 'rot' ? 'f' : 'w', titel: `Material ${s.mat === 'rot' ? 'fehlt' : 'noch nicht sicher'} (${s.bn})`, text: `${s.bn}: Material ${s.mat === 'rot' ? 'fehlt' : 'ist noch nicht sicher'}.`, ids })
    if (personen.length || fahrzeug) schichten.push({ id: s.id, bau: s.bn, von: s.beginn, personen, fahrzeug })
  }
  if (!schichten.length) return null
  // le reste à la main (conducteur à nommer …) ; le lit est déjà dit plus haut, personne par personne
  for (const h of L(o.hand)) { const t = String((h && h.text) || '').trim(); if (t && PROFILE.includes(h.profil) && !/^Im Wochenplan (eintragen|austauschen):/.test(t) && !(/^Unterkunft suchen/.test(t) && offen.some((x) => x.profil === 'unterkunft'))) dazu({ profil: h.profil, text: t }) }
  const faelltAus = L(((K.faelle || {})[f.id] || {}).ev).filter((e) => e && e.art === 'ausfall' && TAG.test(e.von) && TAG.test(e.bis)).map((e) => ({ name: name(L(K.p)[Number(String(e.personId).slice(1))]), von: e.von, bis: e.bis })).filter((x) => x.name)
  const weg = L(o.p).length === 1 && !L(o.f).length && name(o.p[0]) ? `${name(o.p[0])} könnte einspringen` : wegTitel(o)
  return { kanal: KANAL, v: VERSION, art: 'uebernehmen', ruf, titel: `${f.ti || 'Bester Weg'}: ${weg}`.slice(0, 120), grund: String(o.satz || ''), ...(Number.isFinite(K.jetzt) ? { stand: new Date(K.jetzt * 60000).toISOString() } : {}), fall: String(f.id).slice(0, 200), weg: alsGetan(weg).slice(0, 160), schichten, faelltAus, offen }
}
