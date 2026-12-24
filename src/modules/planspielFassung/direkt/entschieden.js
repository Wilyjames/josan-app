// PLANSPIEL-FASSUNG, DIRECT · K10 (23.12.2026) — les vraies réponses et les vrais choix, avec leur raison, pour la mémoire de la ville. PUR.
//  · la réponse vient de state:conf2 (ce qui vaut maintenant) ; les choix du bureau viennent du Verlauf, de la Unterkunft et des ordres du Zwilling ;
//  · la raison d'une PERSONNE ne sort jamais mot pour mot : un mot de la liste ci-dessous (la santé et la famille = « persönlicher Grund », sans plus) ;
//  · la raison d'un CHOIX du bureau sort telle quelle, sauf si elle parle de santé, de salaire ou d'un montant : alors « geschützt » ;
//  · une source non lue est nommée dans `nichtGelesen` ; sa liste vaut null, jamais [].
const txt = (v) => (v == null ? '' : String(v).replace(/\s+/g, ' ').trim()), obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
const TAG = 864e5, ms = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? t : null }
const plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * TAG).toISOString().slice(0, 10)
export const TAGE_ZURUECK = 14, WOCHEN_GRUENDE = 8, HOECHSTENS = 80

const PRIVAT = /krank|\bau\b|arzt|ärzt|zahn|kranken|klinik|\bop\b|operation|fieber|grippe|schmerz|verletz|unfall|schwanger|reha\b|therap|psych|corona|covid|quarant|familie|\bkind|tochter|\bsohn|\bfrau\b|\bmann\b|mutter|vater|eltern|beerdig|todesfall|gestorben|hochzeit|scheidung|gericht|polizei|behörde|\bamt\b|sick|doctor|hospital|hasta|doktor/i
const GELD = /€|\beuro\b|\beur\b|lohn|gehalt|bezahl|vorschuss|zuschlag|spesen|prämie|honorar/i
const WORTE = [
  ['anfahrt', 'Anfahrt', /anfahrt|fahrt|zu weit|weit weg|entfern|\bauto\b|fahrzeug|\bbus\b|\bbahn\b|\bzug\b|mitfahr|fahrgemeinschaft|führerschein|sprit|\bkm\b/i],
  ['unterkunft', 'Unterkunft', /unterkunft|übernacht|schlafplatz|hotel|zimmer|\bbett\b/i],
  ['doppelt', 'schon woanders eingeplant', /schon (eingeplant|eingeteilt|verplant)|andere[rn]? (baustelle|schicht)|doppelt|überschneid|gleichzeitig/i],
  ['ruhe', 'Ruhezeit oder zu viele Stunden', /ruhezeit|\bpause\b|zu viele? (stunden|schichten)|zu viel|überstunden|direkt nach|müde|erschöpft/i],
  ['schein', 'Nachweis oder Funktion passt nicht', /qualifikation|\bschein|nachweis|lehrgang|funktion|ausbildung|abgelaufen/i],
  ['nacht', 'keine Nachtschicht', /nachtschicht|nachts|\bnacht\b/i],
  ['frei', 'an diesem Tag nicht verfügbar', /urlaub|\bfrei\b|termin|privat|verhindert|keine zeit|verabred|nicht da|verreist/i],
]
/** La raison donnée par une personne → { k, t }. Jamais son texte. */
export function grundWort(text) {
  const s = txt(text); if (!s) return { k: 'ohne', t: 'kein Grund eingetragen' }
  if (PRIVAT.test(s) || GELD.test(s)) return { k: 'persoenlich', t: 'persönlicher Grund' }
  const w = WORTE.find((x) => x[2].test(s)); return w ? { k: w[0], t: w[1] } : { k: 'anders', t: 'anderer Grund' }
}
/** La raison d'un choix du bureau → { t } ou { t: null, zu: pourquoi } ; vide → null. */
export function grundText(text) {
  const s = txt(text); if (!s) return null
  if (PRIVAT.test(s)) return { t: null, zu: 'persönlich' }
  if (GELD.test(s) || /\d+[.,]\d{2}\b(?!\.)/.test(s)) return { t: null, zu: 'Betrag oder Lohn' }
  return { t: s.slice(0, 240) }
}

/** Le lundi d'un nom de semaine (« 21.12-27.12.26 » ou « 2026-12-21 »). Une semaine à cheval sur l'an commence dans l'année d'avant. */
export function montagAus(tag) {
  const t = txt(tag); if (/^\d{4}-\d\d-\d\d$/.test(t)) return t
  const m = /^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)$/.exec(t); return m ? `${2000 + +m[5] - (m[2] === '12' && m[4] === '01' ? 1 : 0)}-${m[2]}-${m[1]}` : null
}
const ARTEN = { bestaetigt: 'zusage', abgelehnt: 'absage', pendeln: 'unsicher' }
const WEG = { app: 'App', whatsapp: 'WhatsApp', telefon: 'Telefon', sms: 'SMS', email: 'E-Mail' }

/**
 * state:conf2 → les réponses des derniers jours, la plus récente d'abord, et les raisons des refus sur huit semaines.
 * Une semaine confirmée d'un seul geste = une ligne (`n` Schichten).
 */
export function antwortenAus(conf2, { jetzt, montag, mitarbeiter = [], schluessel = (n) => txt(n).toLowerCase() }) {
  if (!obj(conf2)) return null
  const vonId = new Map(mitarbeiter.map((m) => [txt(m.id), m])), vonName = new Map(); for (const m of mitarbeiter) { const s = schluessel(m.name || m.n); vonName.set(s, vonName.has(s) ? null : m) }   // deux personnes du même nom : aucune n'est devinée
  const ab = jetzt - TAGE_ZURUECK * TAG, ab8 = jetzt - WOCHEN_GRUENDE * 7 * TAG, gruppen = new Map(), zaehl = new Map(); let absagen8 = 0
  for (const [k, w] of Object.entries(conf2)) {
    const i = k.indexOf('_'); if (i <= 0 || !obj(w) || !obj(w.schichten)) continue
    const woche = k.slice(0, i), rest = k.slice(i + 1), mo = montagAus(woche), m = vonId.get(txt(w.maId)) || vonId.get(rest) || vonName.get(rest) || vonName.get(schluessel(w.name)) || null, name = (m && txt(m.name || m.n)) || null, wer = (m && txt(m.id)) || rest
    for (const [sk, a] of Object.entries(w.schichten)) {
      const art = a && ARTEN[a.st], um = a ? ms(a.ts) : null, p = /^b(\d+):t(\d+)/.exec(sk); if (!art) continue
      const alt = obj(a.ablehnung_korrigiert) ? a.ablehnung_korrigiert : null
      for (const [x, t] of [[art === 'absage' ? a.grund : null, art === 'absage' ? um : null], [alt && alt.grund, alt && ms(alt.ts)]]) if (t != null && t >= ab8 && t <= jetzt) { absagen8++; const g = grundWort(x); zaehl.set(g.k, { t: g.t, n: ((zaehl.get(g.k) || {}).n || 0) + 1 }) }
      if (um == null || um < ab || um > jetzt + 6e4) continue
      const snap = obj(a.snap) ? a.snap : {}, tag = /^\d{4}-\d\d-\d\d$/.test(txt(snap.d)) ? snap.d : mo && p ? plus(mo, +p[2]) : null
      const buero = !!a.stellvertretend, g = art === 'absage' ? grundWort(a.grund) : null, vorher = alt ? { art: 'absage', um: alt.ts || null, grund: grundWort(alt.grund).t } : null
      // une réponse de groupe (même personne, même instant, même réponse) tient sur une ligne ; un refus reste seul
      const id = art === 'zusage' && !vorher ? `${wer}|${art}|${a.ts}` : `${woche}|${wer}|${sk}|${a.ts}`, da = gruppen.get(id)
      if (da) { da.n++; da.schichten.push(tag); if (da.baustelle !== (txt(snap.b) || null)) da.baustelle = null; continue }
      gruppen.set(id, { id, art, um: new Date(um).toISOString(), person: name, personId: m ? txt(m.id) : null, tag, schichten: [tag], n: 1, baustelle: txt(snap.b) || null, objekt: mo && mo === montag && p ? `schicht:${+p[1]}-${+p[2]}` : null, weg: buero ? 'vom Büro eingetragen' : WEG[txt(a.quelle).toLowerCase()] || 'App', grund: g && g.t, grundArt: g && g.k, vorher })
    }
  }
  const alle = [...gruppen.values()].map((a) => { const t = a.schichten.filter(Boolean).sort(); return { ...a, schichten: undefined, tag: t[0] || a.tag, bis: t.length > 1 && t[t.length - 1] !== t[0] ? t[t.length - 1] : null, objekt: a.n > 1 ? null : a.objekt } }).sort((x, y) => (x.um < y.um ? 1 : x.um > y.um ? -1 : x.id < y.id ? -1 : 1))
  const jeArt = { zusage: 0, absage: 0, unsicher: 0 }; for (const a of alle) jeArt[a.art] += a.n
  // trop de lignes : les refus et les doutes d'abord, la coupe est dite
  const kurz = alle.length > HOECHSTENS ? [...alle.filter((a) => a.art !== 'zusage'), ...alle.filter((a) => a.art === 'zusage')].slice(0, HOECHSTENS).sort((x, y) => (x.um < y.um ? 1 : -1)) : alle
  return { antworten: kurz.map((a) => JSON.parse(JSON.stringify(a))), weggelassen: alle.length - kurz.length, jeArt, absagen8, gruende: [...zaehl].map(([k, v]) => [k, v.t, v.n]).sort((a, b) => b[2] - a[2] || (a[1] < b[1] ? -1 : 1)) }
}

/** Les reprises d'une confirmation (Verlauf) : la raison y est obligatoire. */
const ZURUECK = { bestaetigung_zurueckgenommen: 'Bestätigung der Woche zurückgenommen', whatsapp_rueckmeldung_zurueckgenommen: 'Eingetragene Antwort zurückgenommen', whatsapp_rueckmeldung_verworfen: 'Gemeldete Antwort nicht übernommen' }
export const VERLAUF_AKTIONEN = Object.freeze(Object.keys(ZURUECK))
/** @param lesen { tagebuchAus, TAGEBUCH_AKTIONEN, messung } de plan1222/hand/tagebuch.js */
export function stadtWahlen(eintraege, { tagebuchAus, messung = null }, { jetzt }) {
  if (!Array.isArray(eintraege)) return null
  const ab = jetzt - TAGE_ZURUECK * TAG, roh = new Map(eintraege.map((e) => [e.id, e])), aus = []
  const weg = new Map(eintraege.filter((e) => /zurueck$|zurueckgenommen$/.test(e.aktion) && e.nachher === 'zurueck').map((e) => [e.ref, e]))
  const halb = new Set(eintraege.filter((e) => /zurueck$|zurueckgenommen$/.test(e.aktion) && e.nachher === 'teilweise').map((e) => e.ref))   // un pas repris, d'autres restent (un plan envoyé reste envoyé) : ce n'est plus « übernommen »
  for (const t of tagebuchAus(eintraege, messung) || []) {
    const e = roh.get(t.id); if (!e || (ms(e.ts) || 0) < ab || /zurueck/.test(e.aktion)) continue
    const d = obj(e.details) ? e.details : {}, r = weg.get(e.ref)
    aus.push({ id: String(e.id), art: 'stadt', titel: txt(d.weg) || t.titel, um: e.ts, von: txt(e.rolle) || null, grund: grundText(e.grund || d.grund), stand: !r && halb.has(e.ref) ? 'zum Teil zurückgenommen' : t.wort, schritte: t.schritte || (d.weg ? t.titel : null), offen: t.offen || null, wirkung: t.wirkung ? t.wirkung.satz : null, zurueck: r ? { um: r.ts, grund: grundText(r.grund) } : null })
  }
  for (const e of eintraege) { if (!ZURUECK[e.aktion] || (ms(e.ts) || 0) < ab) continue; const r = obj(e.ref) ? e.ref : {}; aus.push({ id: String(e.id), art: 'antwort', titel: ZURUECK[e.aktion], um: e.ts, von: txt(e.rolle) || null, person: txt(r.name) || null, grund: grundText(e.grund), stand: 'gilt', zurueck: null }) }
  return aus
}
const UNTERKUNFT = { unterkunft: 'Unterkunft gewählt', fahrt: 'Fahrt statt Unterkunft gewählt', offen: 'Unterkunft oder Fahrt noch offen gelassen' }
export function unterkunftWahlen(liste, { jetzt }) {
  if (!Array.isArray(liste)) return null
  const ab = jetzt - TAGE_ZURUECK * TAG
  return liste.filter((e) => e && Math.max(ms(e.ts) || 0, ms(e.ruecknahmeAm) || 0) >= ab).map((e) => ({ id: 'uk:' + e.id, art: 'unterkunft', titel: UNTERKUNFT[e.wahl] || 'Unterkunft entschieden', um: e.ts, von: null, person: txt(e.mitarbeiterName) || null, baustelle: txt(e.baustelle) || null, tag: txt(e.von).slice(0, 10) || null, grund: grundText(e.notiz), stand: e.zurueckgenommen ? 'zurückgenommen' : 'gilt', zurueck: e.zurueckgenommen ? { um: e.ruecknahmeAm || null, grund: grundText(e.ruecknahmeGrund) } : null }))
}
const AUFTRAG = { faellig: 'Ja gesagt', ausgefuehrt: 'Ja gesagt, ausgeführt', fehler: 'Ja gesagt, Ausführung ging nicht', abgelehnt: 'Nein gesagt', einspruch: 'Einspruch', verworfen: 'Vorschlag verworfen', rueckgaengig: 'zurückgenommen' }
/** Seulement ce qu'une personne a tranché : un ordre dont le délai est passé tout seul n'a pas de `entschieden_am`. */
export function zwillingWahlen(auftraege, { jetzt, nameVon = () => null }) {
  if (!Array.isArray(auftraege)) return null
  const ab = jetzt - TAGE_ZURUECK * TAG
  return auftraege.filter((a) => a && AUFTRAG[a.status] && (ms(a.entschieden_am) || 0) >= ab).map((a) => ({ id: 'zw:' + a.id, art: 'zwilling', titel: `Vorschlag des Zwillings: ${nameVon(a) || 'ohne lesbaren Namen'}`, um: a.entschieden_am, von: null, grund: a.status === 'rueckgaengig' ? null : grundText(a.grund), stand: AUFTRAG[a.status], zurueck: a.status === 'rueckgaengig' ? { um: a.rueckgaengig_am || null, grund: grundText(a.grund) } : null }))
}
/** Tout ensemble, le plus récent d'abord ; null seulement si aucune source n'a été lue. */
export function wahlenZusammen(...listen) {
  const da = listen.filter(Array.isArray); if (!da.length) return null
  return da.flat().sort((a, b) => ((a.um || '') < (b.um || '') ? 1 : (a.um || '') > (b.um || '') ? -1 : a.id < b.id ? -1 : 1)).slice(0, HOECHSTENS)
}
