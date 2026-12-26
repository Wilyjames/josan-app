// PLANSPIEL-FASSUNG, DIRECT : le contexte d'un passage. Une seule heure de lecture, un seul client (celui de l'app), des lectures qui disent leurs échecs.
const UHR = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }), MINUTEN = new Map()
const zwei = (n) => String(n).padStart(2, '0')
/** Date et heure de Berlin d'un instant : { tag: 'JJJJ-MM-TT', uhr: 'HH:MM' } */
export function berlin(ms) {
  // la réponse ne change qu'à la minute : un passage la demande des dizaines de milliers de fois, et bâtir l'horloge de Berlin à chaque fois coûtait des secondes
  const m = Math.floor(+new Date(ms) / 60000); let e = MINUTEN.get(m)
  if (!e) {
    const p = Object.fromEntries(UHR.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); e = { tag: `${p.year}-${p.month}-${p.day}`, uhr: `${p.hour}:${p.minute}` }
    if (MINUTEN.size >= 60000) MINUTEN.clear()   // plus qu'un Verlauf entier (20 000 entrées) : sinon chaque tour jetterait ce dont le suivant a besoin
    MINUTEN.set(m, e)
  }
  return { ...e }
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
/** Rend la main au navigateur (dessin, doigts) : scheduler.yield s'il existe, sinon un tour de boucle. */
const M0 = globalThis.__atem = globalThis.__atem || { n: 0, ms: 0 }; export const durchatmen = async () => { const a = performance.now(); await durchatmen0(); M0.n++; M0.ms += performance.now() - a }
const durchatmen0 = () => (typeof scheduler !== 'undefined' && scheduler && typeof scheduler.yield === 'function' ? scheduler.yield() : new Promise((r) => setTimeout(r, 0)))
/** Un calcul sur une longue liste, par tranches de quelques millisecondes : l'écran ne se fige pas. Même ordre, même résultat que `liste.map(fn)`. */
export async function inScheiben(liste, fn, { ms = 12, atmen = durchatmen } = {}) {
  const aus = []; let t = Date.now()
  for (let i = 0; i < liste.length; i++) { aus.push(await fn(liste[i], i)); if (Date.now() - t >= ms) { await atmen(); t = Date.now() } }
  return aus
}
const warte = (ms) => new Promise((r) => setTimeout(r, ms))
/** L'erreur d'une lecture, en clair ; `gesperrt` = le serveur refuse (droit), ce n'est pas une panne. */
function leseFehler(tabelle, error) {
  const e = new Error(`${tabelle}: ${error.message || error.code || 'nicht gelesen'}`)
  e.code = String(error.code || ''); e.gesperrt = e.code === '42501' || error.status === 401 || error.status === 403
  return e
}
const NETZ = /fetch|network|timeout|load failed|kein Netz|50[234]/i
/**
 * @param {object} o  sb : le client Supabase de l'app (src/supabase.js) ; jetzt : instant de la lecture (ms) ; profil : rôle de la session ('chefin' …) ; wer : le profil de la personne, si le moteur lit plus large (lesesicht.js)
 *                    alt : le contexte du passage d'avant ; ses résultats sont repris (copiés), chacun avec l'heure de SA lecture
 */
export function kontextNeu({ sb = null, jetzt = Date.now(), profil = 'chefin', wer = profil, alt: vorher = null } = {}) {
  const alt = vorher && vorher.profil === profil && (vorher.wer ?? vorher.profil) === wer ? vorher : null   // un autre profil ne reprend rien : ce que l'un a lu, l'autre n'a peut-être pas le droit de le voir
  const { tag, uhr } = berlin(jetzt), merk = new Map(), merkAb = new Map()
  const werte = new Map(alt ? alt.werte : []), zeiten = new Map(alt ? alt.zeiten : []), letzte = new Map(alt ? alt.letzte : []), spuren = new Map(alt ? alt.spuren : []), luecken = new Map(alt ? alt.luecken || [] : []), gehalten = new Map(alt ? alt.gehalten || [] : []), nurKopie = new Map(alt ? alt.nurKopie || [] : [])
  const K = {
    sb, jetzt, profil,
    /** La personne connectée ; `profil` est ce avec quoi le moteur lit (lesesicht.js). Les deux sont pareils, sauf « alles lesen ». */
    wer, heute: tag, uhr, montag: montagVon(tag), kw: kwVon(tag), werte,
    /** Par nom livré : l'instant de sa lecture. */
    zeiten,
    /** Ce qui n'est plus lu, avec sa dernière valeur et SON heure : { wert, gelesen }. À montrer seulement avec cette heure. */
    letzte,
    /** Par Teil : l'empreinte de ce qu'il pose dans l'app sans le livrer (voir `spur`, lauf.js). */
    spuren,
    /** Le premier temps d'une ouverture (oeffnen.js) : un Teil lent ne livre que ce qui ouvre la ville. */
    erst: false,
    /** Les noms livrés qui passent après le reste et ne sont pas encore là (`danach`, lauf.js). */
    spaet: new Set(alt ? alt.spaet || [] : []),
    /** Par nom livré : les sources tombées pendant son calcul (gefallen.js). Il sera relu. */
    luecken,
    /** Par nom livré : les mots de ce qui manque, quand sa valeur est celle d'avant (`behaelt`, lauf.js) ; son heure est dans `zeiten`. */
    gehalten,
    /** Par nom livré : les clés, quand il ne manque que parce que leur lecture n'a donné que la copie de l'appareil. */
    nurKopie: nurKopie,
    atmen: durchatmen, inScheiben,
    /** Un calcul partagé par plusieurs Teile, fait une seule fois par passage. Un échec n'est pas gardé : le suivant réessaie. */
    einmal(name, fn) { if (merk.has(name)) { if (K.ohr) K.ohr.geerbt(merkAb.get(name)) } else { merkAb.set(name, K.ohr ? K.ohr.marke() : 0); const p = Promise.resolve().then(fn); merk.set(name, p); p.catch(() => { if (merk.get(name) === p) merk.delete(name) }) } return merk.get(name) },
    /** L'écoute du passage en cours (gefallen.js) : un calcul partagé fait pendant qu'une source tombait peut porter son vide ; qui le reprend l'apprend. */
    ohr: null,
    /** Oublie les calculs partagés : ils ont pu avaler une lecture tombée. Les bonnes réponses restent dans la fenêtre de lecture (leseFenster.js). */
    einmalVergessen() { merk.clear(); merkAb.clear() },
    /**
     * Toutes les lignes d'une table, par pages de 1000, avec la session de l'utilisateur. Une erreur est une erreur : le Teil est alors « nicht gelesen ».
     * `ordnung` : la colonne unique qui range les pages (« id » par défaut). Sans ordre, deux pages peuvent se répéter ou sauter des lignes :
     * dès qu'il y a plus d'une page, tout est relu rangé. Une coupure du réseau est retentée une fois.
     */
    async alle(tabelle, spalten = '*', filter = (q) => q, { ordnung = null } = {}) {
      const seite = async (von, ord) => {
        for (let versuch = 0; ; versuch++) {
          let q = filter(sb.from(tabelle).select(spalten)); if (ord) q = q.order(ord)
          let r; try { r = await q.range(von, von + 999) } catch (e) { r = { error: e } }
          if (!r.error) return r.data || []
          if (versuch === 0 && NETZ.test(`${r.error.message || ''} ${r.status || ''}`)) { await warte(400); continue }
          throw leseFehler(tabelle, { message: r.error.message, code: r.error.code, status: r.status })
        }
      }
      const erste = await seite(0, ordnung); if (erste.length < 1000) return erste
      const ord = ordnung || 'id', aus = ordnung ? erste : await seite(0, ord)
      for (let von = 1000; ; von += 1000) { const d = await seite(von, ord); for (const z of d) aus.push(z); if (d.length < 1000) return aus }
    },
  }
  // K.BAU au lieu de K.werte.get('BAU') ; un nom inconnu est une faute de l'auteur du Teil, dite tout de suite
  return new Proxy(K, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : werte.has(k) ? werte.get(k) : k === 'then' ? undefined : (() => { throw new Error(`K.${String(k)} ist nicht da: fehlt es in „braucht“?`) })()) })
}
