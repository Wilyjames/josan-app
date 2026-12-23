// Petits outils et comptes (scripts d'origine : ausfuhr/f/kurz.js, f/kurz2.js).
//  TRAEGER : les comptes du bureau { id, name, d (profil principal), droles, aktiv } ; ZPT : qui a été choisi pour un profil { profil, konto } ;
//  NAMEN : les mots des noms, du plus long au plus court ; kurz(o) : un extrait lisible (journal) ; leise(o) : une copie, SANS rien masquer.
// Écarts voulus avec les scripts : le Planspiel n'anonymise rien (ordre du Chef, 23.12.), donc `leise` ne remplace plus de nom ; et l'historique
// entier (event_log) n'est pas relu pour trouver des noms à masquer. Les comptes viennent de la lecture de l'app (zwilling_traeger_lesen),
// pas de la table `profiles`, que chaque compte ne lit que pour soi.
export const kurz = (o, t = 0, tief = 4, breit = 2) => o == null ? o : o instanceof Map ? { __Map: o.size, bsp: kurz([...o.entries()].slice(0, 1), t + 1, tief, breit) } : o instanceof Set ? { __Set: o.size, bsp: [...o].slice(0, 2) }
  : Array.isArray(o) ? [...o.slice(0, breit).map((x) => kurz(x, t + 1, tief, breit)), ...(o.length > breit ? ['…' + o.length] : [])]
    : typeof o === 'object' ? (t > tief ? '{…}' : Object.fromEntries(Object.entries(o).slice(0, 24).map(([k, v]) => [k, kurz(v, t + 1, tief, breit)]))) : typeof o === 'function' ? 'fn' : typeof o === 'string' ? o.slice(0, 160) : o
export const leise = (o) => { const s = JSON.stringify(o); return s === undefined ? null : JSON.parse(s) }
const worte = (n, trenner) => String(n || '').split(trenner).filter((x) => x.length > 3)
export const namenAus = (mitarbeiter, traeger) => [...new Set([...(mitarbeiter || []).flatMap((m) => worte(m.name || m.n, /[ ,]+/)), ...(traeger || []).flatMap((t) => worte(t.name, /[ ,._@-]+/))])].sort((a, b) => b.length - a.length)
export const teil = {
  name: 'kurz', braucht: ['ST'], liefert: ['kurz', 'leise', 'NAMEN', 'TRAEGER', 'ZPT'],
  nurWert: true,   // ne lit que ST : une réponse à une Schicht ne le concerne pas
  tabellen: ['profiles', 'zwilling_profil_traeger', 'app_state#app:stammdaten'],
  async rechne(K) {
    const { data, error } = await K.sb.rpc('zwilling_traeger_lesen', {})
    if (error) { const e = new Error('Konten des Büros: ' + (error.message || 'nicht gelesen')); e.gesperrt = error.code === '42501'; throw e }
    // un compte sans nom porte son adresse à la place : ce n'est pas un nom, il reste « ohne Namen »
    const TRAEGER = (data.konten || []).map((k) => ({ id: k.id, name: k.name && !/@/.test(k.name) ? k.name : null, d: k.drole || null, droles: Array.isArray(k.profile) ? k.profile : k.drole ? [k.drole] : [], aktiv: true }))
    const ZPT = (data.profile || []).flatMap((p) => (p.gewaehlt || []).map((g) => ({ profil: p.profil, konto: g.konto })))
    return { kurz, leise, NAMEN: namenAus(K.ST.mitarbeiter, TRAEGER), TRAEGER, ZPT }
  },
}
