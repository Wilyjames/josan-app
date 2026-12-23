// PLANSPIEL-FASSUNG, DIRECT : le contexte d'un passage. Une seule heure de lecture, un seul client (celui de l'app), des lectures qui disent leurs échecs.
const zwei = (n) => String(n).padStart(2, '0')
/** Date et heure de Berlin d'un instant : { tag: 'JJJJ-MM-TT', uhr: 'HH:MM' } */
export function berlin(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
  return { tag: `${p.year}-${p.month}-${p.day}`, uhr: `${p.hour}:${p.minute}` }
}
/** Le lundi de la semaine d'un jour (JJJJ-MM-TT), sans passer par le fuseau de l'appareil. */
export function montagVon(tag) {
  const [j, m, t] = tag.split('-').map(Number), d = new Date(Date.UTC(j, m - 1, t)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return `${d.getUTCFullYear()}-${zwei(d.getUTCMonth() + 1)}-${zwei(d.getUTCDate())}`
}
/** Le numéro de semaine (ISO 8601) d'un jour. */
export function kwVon(tag) {
  const [j, m, t] = tag.split('-').map(Number), d = new Date(Date.UTC(j, m - 1, t)); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
  return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7)
}
/**
 * @param {object} o  sb : le client Supabase de l'app (src/supabase.js) ; jetzt : instant de la lecture (ms) ; profil : rôle de la session ('chefin' …)
 */
export function kontextNeu({ sb = null, jetzt = Date.now(), profil = 'chefin' } = {}) {
  const { tag, uhr } = berlin(jetzt), werte = new Map(), merk = new Map()
  const K = {
    sb, jetzt, profil, heute: tag, uhr, montag: montagVon(tag), kw: kwVon(tag), werte,
    /** Un calcul partagé par plusieurs Teile, fait une seule fois par passage. */
    einmal(name, fn) { if (!merk.has(name)) merk.set(name, Promise.resolve().then(fn)); return merk.get(name) },
    /** Toutes les lignes d'une table, par pages de 1000, avec la session de l'utilisateur. Une erreur est une erreur : le Teil est alors « nicht gelesen ». */
    async alle(tabelle, spalten = '*', filter = (q) => q) {
      const aus = []
      for (let von = 0; ; von += 1000) {
        const { data, error } = await filter(sb.from(tabelle).select(spalten)).range(von, von + 999)
        if (error) throw new Error(`${tabelle}: ${error.message || error.code || 'nicht gelesen'}`)
        aus.push(...(data || [])); if (!data || data.length < 1000) return aus
      }
    },
  }
  // K.BAU au lieu de K.werte.get('BAU') ; un nom inconnu est une faute de l'auteur du Teil, dite tout de suite
  return new Proxy(K, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : werte.has(k) ? werte.get(k) : k === 'then' ? undefined : (() => { throw new Error(`K.${String(k)} ist nicht da: fehlt es in „braucht“?`) })()) })
}
