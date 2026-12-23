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
//   . une lecture tombée sur la copie de l'appareil (frisch.js) est relue dès que l'app relit de nouveau ces clés, sans attendre le délai ;
//   . un Teil lu avec un trou (`luecke` : une maison sur trente) compte aussi : ses clés tombées repartent avec chaque passage, jusqu'à ce qu'elles se lisent ;
//   . une vieille erreur qu'aucun lecteur n'efface (frisch.js#liegenGeblieben) est relue par l'app, puis les Teile qui la nomment : sinon une maison disait « nicht gelesen » bien après le retour ;
//   . le serveur entier est tombé : une petite question toutes les 15 s (`lebt`), et tout est relu dès qu'il répond, au lieu d'attendre jusqu'à 5 min ;
//   . `gelesen` n'est jamais plus frais que ce que la page montre : maisons (D1) ou reste (D2) non relus → l'heure dite au dernier passage où ils l'étaient ;
//   . à minuit (heure de Berlin) tout est relu : le jour, la semaine et les délais changent ;
//   . un long calcul que le premier écran ne montre pas (`danach`, lauf.js) passe après : `fertig` vient d'abord sans lui (`spaet` : ce qui suit), puis avec lui.
//     Un changement arrivé entre-temps passe devant ; le calcul remis est refait au passage suivant ;
//   . un Teil qui dépend de l'heure le dit : tabellen: ['uhr'] ; l'hôte appelle alors geaendert(['uhr']) quand il veut les rafraîchir.
// ============================================================
import { betroffen, laufen, DANACH_MS } from './lauf.js'
import { mitLeseFenster } from './leseFenster.js'
import { vorn } from './vorn.js'
import { ersteTeile, ohneWarten, berichtEins, REST, WIEDER } from './oeffnen.js'
import { zeugeNeu, wiederDa, liegenGeblieben, nachlesenLassen } from './frisch.js'
import { aufLeseFehler } from '../../../lib/leseFehler.js'

export const WIEDER_MS = Object.freeze([10000, 30000, 60000, 300000]), GLEICH_MS = 1000
/** Le serveur ne répond plus (tant de clés tombées) : on lui demande tous les quarts de minute, d'une seule petite lecture, s'il est revenu. */
export const LEBT_MS = 15000, LEBT_AB = 5
/** Une grande panne se demande jusqu'à la dernière chose relue, même s'il n'en reste que deux ; mais « il répond » trois fois sans que rien ne guérisse : ce n'est plus une panne du serveur, les délais ordinaires suffisent. */
export const LEBT_JA = 3

/** Sous ce nom, dans les trous : les erreurs restées d'avant, qui ne sont à aucun Teil. */
const ALT = ''
/** À relire : tombé, ou livré avec une source tombée (gefallen.js). */
const schadhaft = (e) => e.zustand === 'fehler' || !!(e.luecken && e.luecken.length)

export function dauerlaufNeu({ teile: alle, kontext, fertig = null, stueck = null, melde = null, ruheMs = 400, ruheMaxMs = 2000, gleichzeitig = 3, maxMs, wiederMs = WIEDER_MS, atmen, danachMs = DANACH_MS, fenster = true, zeuge = zeugeNeu, auf = aufLeseFehler, wieder: daWieder = wiederDa, inZweiZeiten = () => false, liegen = liegenGeblieben, nachlesen = nachlesenLassen, lebt = null, lebtMs = LEBT_MS } = {}) {
  const teile = vorn(alle), lesend = (sb, fn) => (fenster ? mitLeseFenster(sb, fn) : fn())
  let K = null, bericht = null, reihe = new Map(), laeuft = null, ganz = false, tab = new Set(), neuLesen = false, ruhe = null, seit = 0, wieder = null, fehlschlaege = 0, steuer = null, aus = false, paesse = 0, ganzNachholen = false, nurTeil = false, nachholen = new Set(), kopie = [], warKaputt = false, frageT = null, gross = false, ja = 0
  const fragen = () => { clearTimeout(frageT); frageT = setTimeout(async () => {
    const da = () => !aus && !laeuft && wieder; if (!da()) return; let ok = false; try { ok = (await lebt()) === true } catch { /* encore parti */ }
    if (!da()) return; if (ok) { ja++; clearTimeout(wieder); wieder = null; nochmal() } else { ja = 0; fragen() }
  }, lebtMs) }
  const luecken = new Map()   // Teil → les clés tombées qu'il a dites lui-même : sa valeur reste, avec son trou, jusqu'à ce qu'elles se lisent de nouveau
  const loch = new Set()   // les Teile retenus sur une heure passée : leurs clés repartent avec CHAQUE passage
  const halb = new Set()      // Teile qui rendent une réponse avec des sources à redemander (leur `nochmal(…)`)
  const nochmal = () => { for (const l of luecken.values()) for (const k of l) tab.add('app_state#' + k); for (const n of halb) tab.add('nochmal:' + n); neuLesen = true; los() }
  /**
   * L'heure que la page peut dire. D1 ou D2 non relus : la ville reste celle du dernier passage où les deux étaient là, avec l'heure dite alors
   * (pas celle de leur calcul : un D1 inchangé depuis dix minutes a été confirmé à chaque passage). null : jamais lus.
   */
  let gesagt = null
  const stundeVon = (r) => { if (['D1', 'D2'].every((w) => K.werte.has(w) || !teile.some((t) => t.liefert.includes(w)))) gesagt = r.gelesen; return gesagt }
  const standVon = (r, teilweise) => ({
    ...(r.spaet && r.spaet.length ? { spaet: r.spaet } : {}), K, bericht: r.bericht, fehler: r.fehler, gefallen: r.gefallen, ms: r.ms, gelesen: stundeVon(r), teilweise,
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
      const t = new Set([...tab, ...[...loch].flatMap((n) => luecken.get(n) || []).map((k) => 'app_state#' + k)]), g = ganz || ganzNachholen; for (const n of nachholen) t.add('nochmal:' + n); tab = new Set(); ganz = false; ganzNachholen = false; neuLesen = false; clearTimeout(wieder); wieder = null
      steuer = new AbortController(); let schon = false   // le même état n'est pas dit deux fois
      try {
        if (luecken.has(ALT)) { await nachlesen(luecken.get(ALT)); if (aus) break }
        const von = Date.now(), neu = await kontext(K)
        const alles = g || !K || neu.heute !== K.heute || neu.profil !== K.profil || neu.wer !== K.wer, nur = alles ? null : betroffen(teile, t), tabellen = alles ? null : [...t]
        // rien de touché et rien à rattraper : pas de passage pour rien
        if (nur && !nur.size && bericht && !bericht.some(schadhaft)) continue
        paesse++; nurTeil = !!nur; const o = { reihe, melde: ansagen, maxMs, gleichzeitig, zeuge, spaeter: !!fertig, danachMs, abbruch: steuer.signal, ...(atmen ? { atmen } : {}) }
        const erst = async () => {
          const wie = !K && fertig ? await inZweiZeiten() : false, erste = wie ? ersteTeile(teile, wie, neu.wer ?? neu.profil) : []; if (!erste.length) return laufen(neu, teile, { ...o, tabellen })
          neu.erst = wie; const a = await laufen(neu, ohneWarten(erste, teile, wie), o); neu.erst = false; if (aus || a.abgebrochen) return a
          // la ville peut s'ouvrir ; ce premier état n'est ni un compte rendu ni une « dernière lecture » : le passage continue
          if ((wie === WIEDER ? ['D1'] : ['D1', 'D2', 'Z_kern']).every((w) => neu.werte.has(w))) try { await fertig({ wie, K: neu, bericht: a.bericht, fehler: a.fehler, gefallen: a.gefallen, ms: a.ms, gelesen: a.gelesen, teilweise: true, nichtGelesen: [], erst: erste.filter((t) => !a.bericht.some((e) => e.name === t.name && e.zustand === 'spaeter')) }) } catch { /* l'écran ne casse pas la lecture */ }
          const b = await laufen(neu, teile, { ...o, tabellen: [REST], vorher: a.gefallen }); return { ...b, ms: a.ms + b.ms, bericht: berichtEins(a.bericht, b.bericht) }
        }
        const r = await lesend(neu.sb, async () => {
          const a = await erst(); if (aus || a.abgebrochen || !a.spaet.length) { if (!aus && !a.abgebrochen) nachholen.clear(); return a }
          // tout est là, sauf le long calcul : la page le reçoit, puis il est fait ; un changement passe devant
          nachholen = new Set(a.spaet); K = neu; try { await fertig(standVon(a, !!nur)) } catch { /* l'écran ne casse pas la lecture */ }
          if (aus || ganz || tab.size || neuLesen) return { ...a, gesagt: true }
          const b = await laufen(neu, teile, { ...o, spaeter: false, tabellen: a.spaet.map((n) => 'nochmal:' + n), vorher: a.gefallen }); if (!b.abgebrochen) nachholen.clear(); return { ...b, ms: a.ms + b.ms, bericht: berichtEins(a.bericht, b.bericht) }
        })
        if (aus || r.abgebrochen) break
        K = neu; bericht = r.bericht; for (const e of bericht) if (e.zustand === 'fertig') reihe.set(e.name, e.ms)
        for (const e of bericht) { const l = [...(e.luecke || []), ...(e.gehalten ? e.kopie : [])]; if (l.length) luecken.set(e.name, l); else if (e.zustand !== 'behalten') luecken.delete(e.name); if (e.gehalten) loch.add(e.name); else if (e.zustand !== 'behalten') loch.delete(e.name) }
        for (const e of bericht) if (e.nochmal) halb.add(e.name); else if (e.zustand !== 'behalten') halb.delete(e.name)
        if (zeuge) { const l = liegen(teile.filter((x) => bericht.some((e) => e.name === x.name && e.zustand === 'fertig')), von); if (l.length) luecken.set(ALT, l); else luecken.delete(ALT) }
        kopie = [...new Set([...bericht.flatMap((e) => e.kopie || []), ...[...luecken.values()].flat()])]
        letzter = standVon(r, !!nur); schon = !!r.gesagt
      } catch (e) {   // pas même un contexte (session fermée, module absent) : dit, et retenté
        if (aus) break; letzter = { K, bericht: bericht || [], fehler: [String((e && e.message) || e).slice(0, 200)], ms: 0, gelesen: K ? K.jetzt : null, teilweise: false, nichtGelesen: [], gescheitert: true }; ganzNachholen = g || !K; for (const x of t) tab.add(x)
      }
      if (fertig && !schon) try { await fertig(letzter) } catch { /* l'écran ne casse pas la lecture */ }
      const kaputt = letzter.gescheitert || letzter.bericht.some((e) => e.zustand === 'fehler'), schlecht = kaputt || letzter.bericht.some(schadhaft) || luecken.size > 0 || halb.size > 0
      if (!kaputt && warKaputt) fehlschlaege = 0   // le serveur répond de nouveau : le reste se redemande vite, pas au rythme de la longue panne
      warKaputt = kaputt
      if (kopie.length + letzter.bericht.filter((e) => e.zustand === 'fehler').length >= LEBT_AB) gross = true
      if (!schlecht) { fehlschlaege = 0; gross = false; ja = 0 }
      else if (wiederMs.length) {
        // la clé se lit déjà de nouveau (un accroc, peut-être la lecture d'un autre écran) : une relecture tout de suite, une seule fois ; ensuite les délais ordinaires
        const ms = wiederMs[Math.min(fehlschlaege, wiederMs.length - 1)], gleich = !fehlschlaege && kopie.length && kopie[0] !== '*' && daWieder(kopie); fehlschlaege++
        wieder = setTimeout(() => { wieder = null; nochmal() }, gleich ? Math.min(ms, GLEICH_MS) : ms)
        if (lebt && !gleich && ms > lebtMs && gross && ja < LEBT_JA && kopie[0] !== '*') fragen()
      }
      if (letzter.gescheitert) break
    }
    return letzter
  }
  function los() { if (aus) return Promise.resolve(null); if (!laeuft) laeuft = passen().finally(() => { laeuft = null; if (!aus && (ganz || tab.size) && !ruhe && !wieder) los() }); return laeuft }
  // l'app relit elle-même une clé tombée (15 s, 1 min, 3 min) et l'annonce : c'est le retour. Une session finie (« * ») attend le délai ordinaire.
  const ab = auf(() => { if (aus || laeuft || !kopie.length || kopie[0] === '*' || !daWieder(kopie)) return; kopie = []; clearTimeout(wieder); wieder = null; nochmal() })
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
    halt() { aus = true; clearTimeout(ruhe); clearTimeout(wieder); clearTimeout(frageT); ruhe = wieder = null; if (typeof ab === 'function') ab(); if (steuer) steuer.abort(new Error('beendet')) },
  }
}
