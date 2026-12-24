// PLANSPIEL-FASSUNG, DIRECT · K5 — « Wer ist dran? », PUR. Ein Vorgang liegt immer bei genau EINEM Profil (oder bei seiner Vertretung).
// Eingabe: die laufenden Abläufe und Aufgaben, wie die App sie liest. Nicht gelesen heißt null, nie eine leere Liste und nie ein altes Profil.
import { ergebnisseVon } from '../../planspiel1215/host/plan1222/ville-passation/ergebnisse.js'
import { anlassKlar } from '../../tagesbericht/anlassName.js'
const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? '').trim(), ms = (x) => { const t = Date.parse(s(x)); return Number.isFinite(t) ? t : null }
const ZU = new Set(['erledigt', 'geprueft', 'storniert', 'verworfen'])
const iso = (t) => (t == null ? null : new Date(t).toISOString())

/** Wer für ein Profil handelt, wenn es heute fehlt: Map(profil → vertretung). null: nicht gelesen. `mich`: was der Server der Vertretung selbst sagt. */
export function vertretungHeute({ regler = null, meinZwilling = null, profil = null } = {}) {
  const mz = meinZwilling && (meinZwilling.antwort || meinZwilling), v = mz && mz.vertretung, aus = new Map(), verdeckt = new Set(); let gelesen = false
  if (regler && Array.isArray(regler.matrix)) { gelesen = true; for (const m of regler.matrix) { const p = s(m && m.profil); if (!p) continue; if (m.abwesend === true) aus.set(p, s(m.vertretung) || null); else if (m.abwesend == null) verdeckt.add(p) } }
  if (v && typeof v === 'object') { gelesen = true; for (const x of L(v.ich_vertrete)) if (s(x && x.profil) && !aus.get(s(x.profil))) aus.set(s(x.profil), s(x.durch) || s(profil) || null); for (const x of L(v.mich_vertreten)) { const p = s(x && x.profil); if (!p || typeof x.heute !== 'boolean') continue; verdeckt.delete(p); if (x.heute) aus.set(p, s(x.durch) || null) } }
  for (const p of aus.keys()) verdeckt.delete(p)
  // wessen Abwesenheit der Server diesem Profil nicht zeigt: nicht « anwesend », sondern unbekannt
  return gelesen ? Object.assign(aus, { verdeckt }) : null
}
/** { rolle: wer es zuerst trägt, dran: wer jetzt handelt, fuer: das abwesende Profil oder null }. Fehlt jemand ohne Vertretung, bleibt es bei ihm, und das wird gesagt. */
export function hand(rolle, vertretung) {
  const r = s(rolle) || null; if (!r) return { rolle: null, dran: null, fuer: null, offen: null }
  if (!vertretung) return { rolle: r, dran: r, fuer: null, offen: 'Vertretung nicht gelesen' }
  if (!vertretung.has(r)) return { rolle: r, dran: r, fuer: null, offen: vertretung.verdeckt && vertretung.verdeckt.has(r) ? 'Abwesenheit für dieses Profil nicht sichtbar' : null }
  const d = vertretung.get(r); return d && d !== r ? { rolle: r, dran: d, fuer: r, offen: null } : { rolle: r, dran: r, fuer: null, offen: 'abwesend, ohne Vertretung' }
}
/** Was an einer Aufgabe geschah, der Reihe nach. */
const verlauf = (a) => L(a && a.statusVerlauf).map((v) => ({ t: ms(v.ts), nach: s(v.nach), rolle: s(v.rolle) || null, wer: s(v.wer) || null })).filter((v) => v.t != null).sort((x, y) => x.t - y.t)

/** Ein laufender Ablauf: der Schritt, der jetzt dran ist, und jede Übergabe von Profil zu Profil, die wirklich eingetragen ist. */
export function vorgangAusAblauf(e, { heute, vertretung, namen = null }) {
  const k = e && e.kette; if (!k || k.abgebrochen) return null
  const E = ergebnisseVon(e, heute); if (!E.length) return null
  const offen = E.filter((x) => x.stand !== 'erledigt'), jetzt = offen.filter((x) => x.stand === 'offen' || x.stand === 'hakt'); if (!offen.length) return null
  const j = jetzt[0] || offen[0], i = E.indexOf(j), vor = i > 0 ? E[i - 1] : null, a = j.aufgabe || {}, h = hand(j.profil, vertretung), wechsel = []
  // die Hand geht weiter, wenn ein Schritt erledigt ist und der nächste einem anderen Profil gehört
  E.forEach((x, n) => { const y = E[n + 1], t = x.stand === 'erledigt' ? ms(x.aufgabe && x.aufgabe.erledigtAm) : null; if (!y || t == null || !x.profil || !y.profil || x.profil === y.profil) return; const l = verlauf(x.aufgabe).pop(); wechsel.push({ t: iso(t), von: x.profil, nach: y.profil, was: x.titel, wer: (l && l.wer) || null }) })
  const seit = ms(vor && vor.aufgabe && vor.aufgabe.erledigtAm) ?? ms(a.createdAt) ?? ms(k.eroeffnetAm)
  return { id: s(k.id), art: 'ablauf', name: s(k.kontext && k.kontext.folge && k.kontext.folge.modell && k.kontext.folge.modell.name).replace(/ \(Ergänzung zur Kette\)/, '') || 'Ablauf', anlass: anlassKlar(k.kontext && k.kontext.anlass, namen) || s(k.kontext && k.kontext.anlass) || null,
    titel: j.profil === 'lohn' ? 'Lohn, bleibt außen' : j.titel, schritt: j.nr, von: new Set(E.map((x) => x.nr)).size, stand: j.stand === 'hakt' ? 'blockiert' : j.stand, status: j.status, grund: j.grund || null, frist: j.frist || null, seit: iso(seit),
    ...h, daneben: [...new Set(jetzt.slice(1).map((x) => x.profil).filter((p) => p && p !== j.profil))], vorher: vor && vor.stand === 'erledigt' && vor.profil !== j.profil ? vor.profil : null, wechsel }
}
/** Eine einzelne Aufgabe, die zu keinem Ablauf gehört. */
export function vorgangAusAufgabe(a, { vertretung }) {
  if (!a || !s(a.id) || /^kette:/.test(s(a.id)) || ZU.has(s(a.status)) || a.geloescht) return null
  const l = verlauf(a), h = hand(a.besitzerRolle, vertretung); if (!h.rolle) return null
  return { id: s(a.id), art: 'aufgabe', name: 'Aufgabe', anlass: s(a.refId) || null, titel: h.rolle === 'lohn' ? 'Lohn, bleibt außen' : s(a.titel), schritt: null, von: null, stand: s(a.status) === 'blockiert' ? 'blockiert' : 'offen', status: s(a.status) || 'offen', grund: s(a.blockGrund) || null, frist: s(a.deadline).slice(0, 10) || null,
    seit: iso((l.length ? l[l.length - 1].t : null) ?? ms(a.createdAt)), ...h, daneben: [], vorher: null, wechsel: [] }
}

/** Alles, was gerade bei jemandem liegt. `ketten` oder `aufgaben` null: nicht gelesen, und so gesagt. */
export function dranBauen({ ketten = null, aufgaben = null, regler = null, meinZwilling = null, profil = null, heute, gelesen = null, namen = null }) {
  const vertretung = vertretungHeute({ regler, meinZwilling, profil }), o = { heute, vertretung, namen }, nicht = []
  if (!Array.isArray(ketten)) nicht.push('Laufende Abläufe'); if (!Array.isArray(aufgaben)) nicht.push('Aufgaben'); if (!vertretung) nicht.push('Vertretung')
  const v = [...L(ketten).map((e) => vorgangAusAblauf(e, o)), ...L(aufgaben).map((a) => vorgangAusAufgabe(a, o))].filter(Boolean).sort((a, b) => a.id.localeCompare(b.id))
  const je = Array.isArray(ketten) && Array.isArray(aufgaben) ? {} : null
  if (je) for (const x of v) if (x.dran) { const z = (je[x.dran] ||= { offen: 0, blockiert: 0, vertretung: 0 }); z.offen += 1; if (x.stand === 'blockiert') z.blockiert += 1; if (x.fuer) z.vertretung += 1 }
  return { vorgaenge: v, jeProfil: je, wechsel: v.flatMap((x) => x.wechsel.map((w) => ({ ...w, id: x.id }))).sort((a, b) => a.t.localeCompare(b.t)), vertretung: vertretung ? Object.fromEntries(vertretung) : null, verdeckt: vertretung ? [...(vertretung.verdeckt || [])].sort() : [], nichtGelesen: nicht, gelesen }
}

/** Was sich zwischen zwei Lesungen geändert hat: jede Übergabe einmal. Ohne erste Lesung oder nach einer Lücke wird nichts behauptet. */
export function uebergaben(alt, neu) {
  if (!alt || !neu || L(alt.nichtGelesen).length || L(neu.nichtGelesen).length) return []
  const A = new Map(L(alt.vorgaenge).map((x) => [x.id, x])), N = new Set(L(neu.vorgaenge).map((x) => x.id)), aus = []
  for (const n of L(neu.vorgaenge)) {
    const a = A.get(n.id)
    if (!a) { aus.push({ id: n.id, art: 'neu', von: null, nach: n.dran, titel: n.titel }); continue }
    if (a.dran === n.dran) continue
    aus.push({ id: n.id, art: n.rolle === a.rolle ? (n.fuer ? 'vertretung' : 'zurueck') : 'weiter', von: a.dran, nach: n.dran, titel: n.titel })
  }
  for (const a of A.values()) if (!N.has(a.id)) aus.push({ id: a.id, art: 'fertig', von: a.dran, nach: null, titel: a.titel })
  return aus
}

/** Das Profil, bei dem ein Fall der Stadt jetzt liegt. Nur über eine echte Kennung verbunden (laufender Vorgang, Aufgabe), nie über ähnliche Wörter. */
export function dranFuerFall(fall, dran) {
  if (!fall || !dran) return null
  const id = s(fall.ablauf && fall.ablauf.vorgang), auf = new Set(L(fall.aufgaben).map((a) => s(a && a.id)).filter(Boolean)), x = L(dran.vorgaenge).find((v) => v.id === id) || L(dran.vorgaenge).find((v) => auf.has(v.id))
  if (x) return { profil: x.dran, fuer: x.fuer, rolle: x.rolle, seit: x.seit, titel: x.titel, vorgang: x.id, gemessen: true, offen: x.offen }
  const h = hand(fall.zustaendig, dran.vertretung ? Object.assign(new Map(Object.entries(dran.vertretung)), { verdeckt: new Set(L(dran.verdeckt)) }) : null)
  return { profil: h.dran, fuer: h.fuer, rolle: h.rolle, seit: null, titel: null, vorgang: null, gemessen: false, offen: h.offen }
}
