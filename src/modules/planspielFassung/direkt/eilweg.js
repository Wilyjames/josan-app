// ============================================================
//  DER EILWEG (23.12.2026, ligne 32) — un véhicule, un lit ou un matériel change : la carte suit tout de suite, le passage complet vient après.
//
//  Le passage complet relit une quarantaine de Teile (mesuré : 36 s sur le banc) et la carte attend `bau` (12 s). Ici, à partir du dernier
//  résultat complet : RESS (huit maisons) et SAKRA si besoin ; puis seulement les personnes et chantiers touchés, dans EINZEL ; puis les
//  constructeurs qui portent les places de D1. Ceux-ci vont ensemble : D2 et le noyau désignent les choses par leur rang dans D1, une carte
//  neuve avec un D2 ancien montrerait la mauvaise chose.
//
//  Ce qui n'est pas relu garde l'heure de SA lecture (K.zeiten). Un passage complet parti avant le changement et fini après lui ne remet pas
//  l'ancienne valeur : le changement est reposé dessus avant d'être montré.
// ============================================================
import { durchatmen } from './kontext.js'
import { laufen, trifft } from './lauf.js'
import { RESSOURCEN_SCHLUESSEL, unterschied } from './ressourcen.js'

const RESSOURCE = Object.values(RESSOURCEN_SCHLUESSEL).flat().map((k) => 'app_state#state:' + k)
/** Ce changement concerne-t-il une ressource ? Un signal sans clé (« app_state ») demande le passage complet, pas l'Eilweg. */
export const eilig = (namen) => namen.some((n) => String(n).includes('#') && RESSOURCE.some((r) => trifft(r, n)))
// la maison Unterkunft de D1 vient de SAKRA : relu seulement quand un lit change
const BETT = (n) => RESSOURCEN_SCHLUESSEL.bett.some((k) => trifft('app_state#state:' + k, n))
/** Au plus tant d'intérieurs relus ici ; au-delà, c'est le passage complet qui les relit. */
export const EIL_MAX_ZIELE = 24
/** Les constructeurs qui portent les rangs de D1 (dans l'ordre de leurs besoins). */
export const EIL_BAUER = Object.freeze(['haeuser', 'kern', 'bew', 'bau-dok', 'kommt_bau', 'ged', 'rest'])

/** Les intérieurs touchés, relus un par un avec une seule lecture des sources. */
export async function einzelNach(K, u, { viele = null, quellen = null, merk = null } = {}) {
  const innenViele = viele || (await import('./innenViele.js')).innenViele, E = K.EINZEL, o = { profil: K.profil, heute: K.heute, q: K.Q, quellen: quellen || K.IQ, ...(merk ? { merk } : {}), uhr: K.uhr, jetzt: () => new Date(K.jetzt).toISOString() }
  const eins = async (domaene, feld, ids) => {
    const da = ids.filter((x) => E[feld] && Object.hasOwn(E[feld], x)); if (!da.length || ((E.luecke || {})[feld] || {}).seit === null) return E[feld]   // ce côté n'est pas lu du tout (teile/einzel.js#offenLassen) : seul un passage complet le rend
    const v = await innenViele(domaene, o), neu = { ...E[feld] }
    for (const x of da) try { const r = await v.lies(x), m = r && r.modell && r.modell.modell1222; neu[x] = m || { art: r && r.art, titel: r && r.modell && r.modell.titel } } catch (e) { neu[x] = { fehler: String(e).slice(0, 120) } }
    return neu
  }
  const [bs, ma] = await Promise.all([eins('baustelle', 'bs', u.baustellen), eins('mitarbeiter', 'ma', u.mitarbeiter)])
  return { ...E, bs, ma }
}

/** Un passage rapide sur `basis` (le dernier contexte complet). → { K, bericht, unterschied } ou null s'il n'y a rien à montrer. */
export async function eilen({ basis, teile, kontext, namen = null, melde = null, viele = null }) {
  if (!basis || !['Q', 'I', 'IQ', 'BAU', 'EINZEL', 'STAMM', 'D1'].every((w) => basis.werte.has(w))) return null
  const K = await kontext(basis); if (!K || K.heute !== basis.heute || K.profil !== basis.profil) return null   // minuit passé, autre compte : passage complet
  const von = (namen) => namen.map((n) => teile.find((t) => t.name === n)).filter(Boolean), alle = (l) => ({ nur: new Set(l.map((t) => t.name)), melde, gleichzeitig: 3 })
  const alt = basis.werte.get('BAU'), lesen = von(!namen || namen.some(BETT) ? ['ressourcen', 'sakra'] : ['ressourcen']), a = await laufen(K, lesen, alle(lesen))
  if (!K.werte.has('RESS')) return null   // pas lu : le passage complet le dira, avec sa raison
  const RESS = K.RESS, u = unterschied(Object.fromEntries(Object.keys(RESS).map((h) => [h, alt[h]])), RESS)
  K.werte.set('BAU', { ...alt, ...Object.fromEntries(Object.entries(RESS).filter(([, w]) => !w.fehler)) })
  let rest = false
  if (u.mitarbeiter.length + u.baustellen.length > EIL_MAX_ZIELE) rest = true; else if (u.mitarbeiter.length + u.baustellen.length) K.werte.set('EINZEL', await einzelNach(K, u, { viele }))
  const bauer = von(EIL_BAUER), b = await laufen(K, bauer, alle(bauer))
  return K.werte.has('D1') ? { K, bericht: [...a.bericht, ...b.bericht], unterschied: u, einzelSpaeter: rest } : null
}

/**
 * Entre l'hôte et le Dauerlauf. `dauer(optionen)` construit le Dauerlauf (dauerlaufNeu) ; `fertig` reçoit ses états et ceux de l'Eilweg ({ …, eil: true }).
 *   const d = mitEilweg({ teile, kontext, fertig }, dauerlaufNeu)
 * `melde` gehört dem ganzen Durchgang allein. Ein Zustand mit `eil: true` ist aus s.K zu lesen (s.K.werte, s.K.zeiten), nicht aus dem, was `melde` gesammelt hat.
 * `eil`, `istEilig` : eine andere schnelle Runde an derselben Stelle (wellen.js) ; sonst die der Ressourcen.
 * `bildMs` : so lange nach einer schnellen Runde wartet der ganze Durchgang noch, damit die Seite zeichnen kann.
 * `kontextEil` : falls `kontext` beim Aufrufer etwas festhält (« der laufende Durchgang »), hier derselbe Kontext ohne diese Nebenwirkung.
 */
export function mitEilweg({ teile, kontext, kontextEil = kontext, fertig, melde = null, ruheMs = 250, viele = null, atmen = durchatmen, eil = eilen, istEilig = eilig, bildMs = 0, ...mehr }, dauer) {
  let offen = new Set(), uhr = null, letzter = null, voll = null, aus = false, kette = Promise.resolve(), fehlt = null, vorrang = null, gesagt = new Set()   // gesagt : was seit dem letzten ganzen Durchgang gemeldet wurde
  // la base : le plus récent des deux
  const basis = () => (letzter && (!voll || letzter.K.jetzt >= voll.jetzt) ? letzter.K : voll)
  const zeigen = async (s) => { if (!aus && fertig) try { await fertig(s) } catch { /* l'écran ne casse pas la lecture */ } }
  const zustand = (r) => ({ K: r.K, bericht: r.bericht, fehler: [], gelesen: r.K.jetzt, teilweise: true, nichtGelesen: [], eil: true, unterschied: r.unterschied, einzelSpaeter: r.einzelSpaeter, ...(r.offen ? { offen: r.offen } : {}) })
  // solange der Eilweg rechnet, beginnt der ganze Durchgang keinen neuen Teil (was schon rechnet, rechnet zu Ende)
  const lauf = (von, namen) => { const p = eil({ basis: von, teile, kontext: kontextEil, namen, viele, gesagt: [...gesagt] }).catch((e) => { fehlt = String((e && e.message) || e).slice(0, 200); return null }); 
    // et le temps de dessiner ce qui vient d'arriver (`bildMs`) : la page et le passage entier partagent le même fil
    const frei = p.then((r) => (r && bildMs ? new Promise((ok) => setTimeout(ok, bildMs)) : null)); vorrang = frei; frei.then(() => { if (vorrang === frei) vorrang = null }); return p }
  const warten = async () => { if (atmen) await atmen(); while (vorrang) await vorrang }
  const d = dauer({ teile, kontext, melde, ruheMs, ...mehr, atmen: warten, fertig: (s) => {
    // parti avant le dernier changement : ce changement est reposé sur lui avant d'être montré
    kette = kette.then(async () => {
      if (aus) return; if (s && s.erst) return zeigen(s)   // la première moitié d'une ouverture : son contexte se remplit encore, jamais une base
      const k = s && s.K
      if (k && !s.gescheitert && letzter && k.jetzt < letzter.K.jetzt) { const r = await lauf(k, null); if (r) { letzter = r; voll = k; return zeigen({ ...s, K: r.K, eil: true, ...(r.offen ? { offen: r.offen } : {}) }) } }
      if (k && !s.gescheitert) { voll = k; gesagt = new Set() } return zeigen(s)
    }); return kette } })
  // le passage entier ne part qu'une fois l'image dessinée : ses premiers Teile n'attendent pas `atmen`
  const danach = async (namen) => { while (vorrang) await vorrang; if (!aus) d.geaendert(namen) }
  const eile = () => { uhr = null; const namen = [...offen]; offen = new Set(); for (const n of namen) gesagt.add(n); kette = kette.then(async () => { if (aus) return; const b = basis(), r = b && await lauf(b, namen); if (r) { letzter = r; await zeigen(zustand(r)) } danach(namen) }) }
  return {
    ...d,
    geaendert(namen) {
      if (aus) return; const n = [...namen]; if (!offen.size && (!istEilig(n) || !basis())) return d.geaendert(n)
      for (const x of n) offen.add(x); if (!uhr) uhr = setTimeout(eile, ruheMs)
    },
    stand: () => ({ ...d.stand(), K: basis(), eilFehler: fehlt }),
    halt() { aus = true; clearTimeout(uhr); uhr = null; d.halt() },
  }
}
