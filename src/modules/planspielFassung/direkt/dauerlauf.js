// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — la lecture qui dure : un premier passage complet, puis seulement ce qui a changé.
//  L'hôte de la page s'en sert ainsi :
//    const d = dauerlaufNeu({ teile, kontext: (alt) => kontextNeu({ sb, profil, alt }), fertig: (stand) => …, melde: (e) => … })
//    d.start() · d.geaendert(['schichten', 'app_state#state:conf2']) · d.stand() · d.halt()
//  `stueck({ name, liefert, werte, gelesen })` : chaque résultat NOUVEAU dès qu'il est prêt, sans attendre le Teil le plus lent ; un résultat inchangé n'est
//  pas rendu une seconde fois. `fertig` vient à la fin du passage, avec tout ce qui n'est pas lu.
//  Règles tenues ici :
//   . jamais deux passages en même temps ; un changement arrivé pendant un passage en déclenche UN après lui, pas un par ligne ;
//   . une rafale ne fait qu'une relecture (`ruheMs` de calme, au plus tard après `ruheMaxMs`) ;
//   . ce qui a échoué est relu de lui-même (10 s, 30 s, 1 min, puis toutes les 5 min) ; un refus de droit n'est pas relu en boucle ;
//   . dans un passage, une même lecture ne part qu'une fois (leseFenster.js ; `fenster: false` pour mesurer sans), et la carte passe devant (vorn.js) ;
//   . à minuit (heure de Berlin) tout est relu : le jour, la semaine et les délais changent ;
//   . un Teil qui dépend de l'heure le dit : tabellen: ['uhr'] ; l'hôte appelle alors geaendert(['uhr']) quand il veut les rafraîchir.
// ============================================================
import { betroffen, laufen } from './lauf.js'
import { mitLeseFenster } from './leseFenster.js'
import { vorn } from './vorn.js'

export const WIEDER_MS = Object.freeze([10000, 30000, 60000, 300000])

/** À relire : tombé, ou livré avec une source tombée (gefallen.js). */
const schadhaft = (e) => e.zustand === 'fehler' || !!(e.luecken && e.luecken.length)

export function dauerlaufNeu({ teile: alle, kontext, fertig = null, stueck = null, melde = null, ruheMs = 400, ruheMaxMs = 2000, gleichzeitig = 3, maxMs, wiederMs = WIEDER_MS, atmen, fenster = true } = {}) {
  const teile = vorn(alle), lesend = (sb, fn) => (fenster ? mitLeseFenster(sb, fn) : fn())
  let K = null, bericht = null, reihe = new Map(), laeuft = null, ganz = false, tab = new Set(), neuLesen = false, ruhe = null, seit = 0, wieder = null, fehlschlaege = 0, steuer = null, aus = false, paesse = 0, ganzNachholen = false, nurTeil = false
  const standVon = (r, teilweise) => ({
    K, bericht: r.bericht, fehler: r.fehler, gefallen: r.gefallen, ms: r.ms, gelesen: r.gelesen, teilweise,
    // à dire sur la page : « nicht gelesen » avec sa raison, et l'heure de la dernière valeur s'il y en a une
    nichtGelesen: r.bericht.filter((e) => ['fehler', 'gesperrt', 'ausgelassen'].includes(e.zustand)).map((e) => {
      const t = teile.find((x) => x.name === e.name), z = t.liefert.map((w) => K.letzte.get(w)).filter((x) => x && x.gelesen != null).map((x) => x.gelesen)
      return { name: e.name, liefert: t.liefert, zustand: e.zustand, grund: e.grund, zuletzt: z.length ? Math.min(...z) : null }
    }),
  })
  const ansagen = (e, t, k) => {
    if (melde) melde(e, t, k)
    if (stueck && !aus && e.zustand === 'fertig' && !e.gleich) stueck({ name: e.name, liefert: t.liefert, werte: Object.fromEntries(t.liefert.map((w) => [w, k.werte.get(w)])), gelesen: k.jetzt })
  }
  async function passen() {
    let letzter = null
    while (!aus && (ganz || tab.size || neuLesen)) {
      const t = tab, g = ganz || ganzNachholen; tab = new Set(); ganz = false; ganzNachholen = false; neuLesen = false; clearTimeout(wieder); wieder = null
      steuer = new AbortController()
      try {
        const neu = await kontext(K)
        const alles = g || !K || neu.heute !== K.heute || neu.profil !== K.profil, nur = alles ? null : betroffen(teile, t), tabellen = alles ? null : [...t]
        // rien de touché et rien à rattraper : pas de passage pour rien
        if (nur && !nur.size && bericht && !bericht.some(schadhaft)) continue
        paesse++; nurTeil = !!nur; const r = await lesend(neu.sb, () => laufen(neu, teile, { tabellen, reihe, melde: ansagen, maxMs, gleichzeitig, abbruch: steuer.signal, ...(atmen ? { atmen } : {}) }))
        if (aus || r.abgebrochen) break
        K = neu; bericht = r.bericht; for (const e of bericht) if (e.zustand === 'fertig') reihe.set(e.name, e.ms)
        letzter = standVon(r, !!nur)
      } catch (e) {   // pas même un contexte (session fermée, module absent) : dit, et retenté
        if (aus) break; letzter = { K, bericht: bericht || [], fehler: [String((e && e.message) || e).slice(0, 200)], ms: 0, gelesen: K ? K.jetzt : null, teilweise: false, nichtGelesen: [], gescheitert: true }; ganzNachholen = g || !K; for (const x of t) tab.add(x)
      }
      if (fertig) try { await fertig(letzter) } catch { /* l'écran ne casse pas la lecture */ }
      const schlecht = letzter.gescheitert || letzter.bericht.some(schadhaft)
      if (!schlecht) fehlschlaege = 0
      else if (wiederMs.length) wieder = setTimeout(() => { wieder = null; neuLesen = true; los() }, wiederMs[Math.min(fehlschlaege++, wiederMs.length - 1)])
      if (letzter.gescheitert) break
    }
    return letzter
  }
  function los() { if (aus) return Promise.resolve(null); if (!laeuft) laeuft = passen().finally(() => { laeuft = null; if (!aus && (ganz || tab.size) && !ruhe && !wieder) los() }); return laeuft }
  const leeren = () => { clearTimeout(ruhe); ruhe = null; seit = 0; return los() }
  return {
    /** Un passage complet (ouverture, retour au premier plan). Un passage complet déjà en route : le même est attendu. */
    start() { if (!laeuft || nurTeil) ganz = true; clearTimeout(ruhe); ruhe = null; seit = 0; return los() },
    /** Des tables ont changé. Regroupé ; pendant un passage, attend sa fin. */
    geaendert(tabellen) {
      if (aus) return; for (const t of tabellen) tab.add(t); if (!tab.size) return
      const n = Date.now(); if (!seit) seit = n; clearTimeout(ruhe); ruhe = setTimeout(leeren, Math.max(0, Math.min(ruheMs, seit + ruheMaxMs - n)))
    },
    stand: () => ({ laeuft: !!laeuft, K, bericht, paesse }),
    /** Fin : page fermée, déconnexion, changement de profil. Plus rien n'est rendu ensuite. */
    halt() { aus = true; clearTimeout(ruhe); clearTimeout(wieder); ruhe = wieder = null; if (steuer) steuer.abort(new Error('beendet')) },
  }
}
