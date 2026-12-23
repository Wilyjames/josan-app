// C2-UEBUNG 23.12.2026 : qui s'est annoncé « vor Ort » au téléphone se lit sur la Schicht d'aujourd'hui. PUR. Seul le texte de l'étape « Einsatz » (« Durchgeführt »
// à l'Einsatzleitung) change ; aucun état : un Check-in ne remplace pas la Durchführung, que l'Einsatzleitung constate.
const L = (x) => (Array.isArray(x) ? x : []), t = (v) => (v == null ? '' : String(v)), min = (u) => Number(u.slice(0, 2)) * 60 + Number(u.slice(3, 5))
const WARTET = /^(kommt noch|heute)$/, SCHRITT = /^(Einsatz|Durchgeführt)$/
/** @param {string[]|null} da  « 11.01-17.01.27:6:1:<maId> »  @param {{heute:string,uhr?:string}} jetzt */
export function vorOrtSicht(da, { heute, uhr = '' }) {
  const [j, m, d] = heute.split('-'), tagText = `${d}.${m}.${j}`, wtag = (new Date(heute + 'T00:00:00Z').getUTCDay() + 6) % 7, mo = new Date(Date.parse(heute + 'T00:00:00Z') - wtag * 864e5).toISOString(), woche = `${mo.slice(8, 10)}.${mo.slice(5, 7)}-`
  const neu = new Map(), alle = new Set(L(da).filter((x) => x.startsWith(woche)).map((x) => x.split(':').slice(1).join(':')))
  const eine = (o) => {
    if (!o || o.art !== 'schicht' || !L(o.weg).some((w) => w && SCHRITT.test(t(w.name)) && WARTET.test(t(w.text)))) return o
    const text = [o.unter, (o.fuenf || {}).geplant, o.name, o.titel].map(t).join(' '), k = /(?:^|:)(\d+)-(\d+)$/.exec(t(o.id)); if (!text.includes(tagText) || !k || +k[2] !== wtag) return o
    const leute = [...new Set(L(o.links).map((x) => t(x && x.id ? x.id : x)).filter((x) => x.startsWith('mitarbeiter:')).map((x) => x.slice(12)))], n = leute.filter((p) => alle.has(`${k[1]}:${k[2]}:${p}`)).length
    const z = /(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)/.exec(text), laeuft = !!z && !!uhr && min(uhr) >= min(z[1]) && (min(z[2]) <= min(z[1]) || min(uhr) < min(z[2]))
    const melden = da && leute.length && (n || laeuft) ? `vor Ort gemeldet: ${n} von ${leute.length}` : '', satz = [laeuft ? 'läuft' : '', melden].filter(Boolean).join(', ')
    return satz ? { ...o, weg: o.weg.map((w) => (w && SCHRITT.test(t(w.name)) && WARTET.test(t(w.text)) ? { ...w, text: satz } : w)) } : o
  }
  const sicht = (o) => { if (!neu.has(o)) neu.set(o, eine(o)); return neu.get(o) }
  const liste = (l) => { if (!Array.isArray(l)) return l; const n = l.map(sicht); return n.some((o, i) => o !== l[i]) ? n : l }
  return { liste, haus: (h) => { const n = h && liste(h.objekte); return h && n !== h.objekte ? { ...h, objekte: n } : h } }
}
