// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LE MOTEUR DANS UN WORKER (C2-PLAN-BILD, 23.12.2026). Même visage que antriebNeu (antrieb.js) : wecken, tabellen, stand, stop.
//  Le fil de l'écran ne garde que la bühne, l'écoute (horchen.js) et l'envoi à la page. L'hôte prête au Worker :
//   · la session, SANS le jeton de renouvellement, et de nouveau à chaque changement ; il la renouvelle lui-même, par le client de l'app, quand le Worker la redemande ;
//   · la carte des clés, au départ et dès qu'elle a changé ; pas encore lue : rien d'allumé ;
//   · ce que le moteur reprend d'un écran sans le relire (leihe.js) ;
//   · les sonnettes, telles quelles.
//  Un Worker qui ne démarre pas (vieux navigateur, fichier absent, erreur) : le même moteur sur le fil de l'écran, et la console le dit.
// ============================================================
import { stillZeugnis } from '../../../lib/frische.js'
import { ohneErneuern } from '../direkt/arbeiter/zugang.js'
import { Werte, auspacke } from './texte.js'

/** Au plus ce temps pour dire « bereit » (chargement compris) ; ensuite, le fil de l'écran. */
export const ANLAUF_MS = 25000
const fabrik = () => new Worker(new URL('../direkt/arbeiter/motor.worker.js', import.meta.url), { type: 'module' })

/**
 * @param o            les appels de la bühne (gib, gibAusfall, gibDran, gibWege, arbeitet, fortschritt, inZweiZeiten)
 * @param w.profil     le profil connecté
 * @param w.sitzung    () => Promise<session | null>, par le client de l'app (qui la renouvelle au besoin)
 * @param w.leihe      () => ce que le moteur reprend de l'app sans le relire, ou null si rien n'a changé (host/leihe.js)
 * @param w.netz       () => { url, key } du client de l'app : les lectures d'avance partent sans attendre le code du moteur (direkt/arbeiter/vorab.js)
 * @param w.rechte     () => les droits des profils déjà lus par l'app, ou null (host/leihe.js)
 * @param w.gelesen    () => ce que la page a déjà lu, avec les versions (supabase.js#gelesenLeihen), ou null
 * @param w.aufSitzung (f) => arrêt : f(session) à chaque changement
 * @param w.karte      () => la carte des clés
 * @param w.akteur     () => la personne de la session, comme l'app la pose (lib/verlauf.js) : les droits de lecture en dépendent
 * @param w.hier       () => antriebNeu(…) : le repli, sur le fil de l'écran
 */
export function antriebImArbeiter(o, { profil, sitzung, aufSitzung = () => () => {}, karte = () => ({}), akteur = () => null, leihe = () => null, rechte = () => null, gelesen = () => null, netz = () => null, huelle = null, hier, neu = fabrik, planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  let lebt = true, W = null, E = null, frist = null, bereit = false, ab = null, karteText = '', stand = null, tab = null, attestiert = false
  const werte = new Werte(), wach = []   // wach : les réveils d'avant « bereit », rejoués si le moteur doit tourner ici
  const schick = (x) => { if (W) W.postMessage(x) }, karteNeu = () => { const k = karte() || {}, t = JSON.stringify(k); if (t === karteText) return null; karteText = t; return k }
  const geliehen = () => { try { return leihe() } catch (e) { console.error(e); return null } }
  const schonGelesen = () => { try { return gelesen() || null } catch (e) { console.error(e); return null } }
  const weg = () => { if (frist !== null) abbrechen(frist); frist = null; if (ab) ab(); ab = null; if (W) { W.onmessage = W.onerror = W.onmessageerror = null; W.terminate(); W = null } }
  const zurueck = (grund) => {
    if (!lebt || E) return; weg(); console.warn(`[planspiel-fassung] Worker geht nicht, gerechnet wird in der Seite: ${String(grund).slice(0, 300)}`)
    E = hier(); for (const t of wach.splice(0)) E.wecken(t); if (tab) E.tabellen().then(tab.ok, tab.nein)
  }
  const ruf = (name, x) => { try { o[name] && o[name](x) } catch (e) { console.error(e) } }
  const antworten = { inZweiZeiten: async () => (o.inZweiZeiten ? o.inZweiZeiten() : false), sitzung: async () => ohneErneuern(await sitzung()) }
  const hoeren = (e) => {
    const d = e.data || {}; if (!lebt || !W) return
    if (d.art === 'gib') { for (const x of d.neu) werte.set(x.n, auspacke(x)); const p = { ...d.p, werte }; if (!p.erst) stand = p; return ruf('gib', p) }
    if (d.art === 'ruf') return ruf(d.name, d.x)
    if (d.art === 'fortschritt') { try { o.fortschritt && o.fortschritt(d.n, d.von) } catch (f) { console.error(f) } return }
    if (d.art === 'mess') { try { performance.measure(d.name, { start: Math.max(0, d.start - performance.timeOrigin), end: Math.max(0, d.ende - performance.timeOrigin) }) } catch { /* ancien navigateur */ } return }
    if (d.art === 'frage') { const w = W; Promise.resolve().then(antworten[d.was] || (() => null)).catch(() => null).then((wert) => { if (lebt && W === w) schick({ art: 'antwort', id: d.id, wert }) }); return }
    if (d.art === 'tabellen') { if (tab) { if (d.fehler) tab.nein(new Error(d.fehler)); else tab.ok(d.t); tab = null } return }
    if (d.art === 'bereit') { bereit = true; wach.length = 0; if (frist !== null) abbrechen(frist); frist = null; return }
    if (d.art === 'geht_nicht') zurueck(d.grund)
  }
  const anfang = async () => {
    try { W = neu() } catch (e) { return zurueck((e && e.message) || e) }
    W.onmessage = hoeren; W.onmessageerror = () => zurueck('Nachricht nicht lesbar')
    W.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); const g = (e && e.message) || 'Datei nicht geladen'; if (bereit) console.error('[planspiel-fassung] Worker: ' + g); else zurueck(g) }
    frist = planen(() => zurueck('keine Antwort'), ANLAUF_MS)
    let s = null; try { s = await sitzung() } catch { /* er fragt selbst noch einmal */ }
    if (!lebt || !W) return
    schick({ art: 'start', profil, sitzung: ohneErneuern(s), karte: karteNeu() || {}, akteur: akteur(), geliehen: geliehen(), rechte: rechte(), gelesen: schonGelesen(), netz: netz(), huelle })
    ab = aufSitzung((n) => schick({ art: 'sitzung', sitzung: ohneErneuern(n) }))
  }
  // le Worker (plusieurs Mo de code) ne part qu'au premier réveil : la ville gardée passe devant, seule
  let start = null; const los = () => (start = start || anfang())
  return {
    /** Le Worker démarre maintenant, sans rien lire encore. */
    vorbereiten: () => los(),
    async wecken(t) { if (E) return E.wecken(t); if (!bereit) wach.push(t); await los(); if (E || !lebt) return; const k = karteNeu(); if (k) schick({ art: 'karte', karte: k }); const l = geliehen(); if (l) schick({ art: 'geliehen', geliehen: l }); const z = stillZeugnis(); if (z || attestiert) schick({ art: 'still', zeugnis: z }); attestiert = !!z; schick({ art: 'wecken', tabellen: t ? [...t] : null }) },
    tabellen: () => {   // zwei können fragen, bevor die Antwort da ist (still gelesen, dann geöffnet) : eine Frage, beide bekommen sie
      if (E) return E.tabellen(); if (tab) return tab.p
      let ok, nein; const p = new Promise((j, n) => { ok = j; nein = n }); tab = { ok, nein, p }; los().then(() => { if (!E) schick({ art: 'tabellen' }) }); return p
    },
    stand: () => (E ? E.stand() : stand),
    /** La page fermée, il peut rester (halten.js) : dans son Worker il ne gêne personne ; sur le fil de l'écran, si. */
    kannWarten: () => lebt && !E && !!W,
    stop() { lebt = false; weg(); if (E) E.stop() },
  }
}
