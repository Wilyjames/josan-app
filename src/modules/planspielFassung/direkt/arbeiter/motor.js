// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026) — ⑤ antrieb.js, ses Teile, et ce qu'ils attendent de l'app.
// ============================================================
import { supabase } from '../../../../supabase.js'
import { gelesenNehmen } from '../../../../lib/nurNeues1224.js'
import { _readFromFuerBank as karteSetzen, schalterAn } from '../../../../data/backendFlag.js'
import { frischEreignis } from '../../../../lib/frische.js'
import { leseFehlerListe, aufLeseFehler } from '../../../../lib/leseFehler.js'
import { setVerlaufAkteur } from '../../../../lib/verlauf.js'
import { rechteLaden, rechteLeihen } from '../../../../lib/rechte.js'
import { medizinProfilSetzen } from '../../../verwaltung/medizinUrteil.js'
import { alleTeile } from '../lauf.js'
import { kontextNeu, berlin } from '../kontext.js'
import { lesesicht, leseAkteur } from '../lesesicht.js'
import { AUS_SCHALTER } from './vorrat.js'
import { nurOffene, nurMitRecht } from './vorratTor.js'
import { RUFE } from './vorrat.gen.js'
import { antriebNeu } from '../../host/antrieb.js'
import { queryClient } from '../../../../data/queryClient.js'
import { leihen, rechteGeliehen } from '../../host/leihe.js'
import { BRAUCHT } from '../../host/protokoll.js'
import { packe } from '../../host/texte.js'
import { lebtNeu } from '../../host/lebt.js'
import { ALLES } from '../../host/horchen.js'
import { fensterNurLesend } from '../leseFenster.js'
import { istLesen, mitAusweis, unterwegsVergessen, VORRAT } from './klient.js'

/** Une copie peut partir ? Une fonction ou un Proxy ne traverse pas : la page reçoit de toute façon du JSON. */
export const klar = (x) => { try { return structuredClone(x) } catch { return x === undefined ? undefined : JSON.parse(JSON.stringify(x)) } }

const leihe = (l) => leihen(l, { client: queryClient, speicher: localStorage })
const VORAB_ROLLEN = ['chefin', 'master']
/** Die Rechte-Tabelle und ihr Katalog : geliehen vom Server der Seite, dann fragt sie hier niemand noch einmal. */
export const ohneRechte = (rufe) => rufe.filter(([, pfad]) => !/^\/rest\/v1\/(role_permissions|rechte_katalog)\?/.test(pfad))
export async function motorStarten({ profil, karte, akteur, geliehen, rechte: schonGelesen, gelesen = null, fragen, senden }) {
  // le profil de la session, comme la racine de l'app (useRechteStand) : sans lui, un Nachweis que le serveur ne montre pas à ce profil passerait pour « en ordre »
  fensterNurLesend(istLesen); karteSetzen(karte); setVerlaufAkteur(leseAkteur(akteur, profil)); medizinProfilSetzen(profil, { serverFragen: () => lesesicht(profil) !== profil }); leihe(geliehen)
  // ce que le moteur demande toujours part maintenant, d'un coup ; les Teile le trouvent en route ou déjà là (vorrat.js)
  VORRAT.an = () => !schalterAn(AUS_SCHALTER); const V = VORRAT.dieser, basis = String(supabase.rest.url).replace(/\/rest\/v1\/?$/, '')
  if (gelesenNehmen(gelesen) && V) V.leihen(gelesen)   // Z1 24.12 : was die Seite kennt, wird nur noch auf Änderung gefragt
  // K7 : hat die Seite die ganze Rechte-Tabelle eben vom Server, gilt sie hier : auch lib/rechte.js (starteRechte) liest sie dann bei der Anmeldung nicht noch einmal
  const ganz = !!(schonGelesen && schonGelesen.vomServer) && rechteLeihen(schonGelesen)
  // nur für die Rollen, bei denen die Liste aufgenommen wurde: eine andere fragt, was sie braucht, der Reihe nach wie bisher
  if (V && VORAB_ROLLEN.includes(lesesicht(profil))) V.vorholen({ rufe: nurMitRecht(nurOffene(ganz ? ohneRechte(RUFE) : RUFE, schalterAn), VORAB_ROLLEN.includes(profil)), heute: berlin(Date.now()).tag, profil: lesesicht(profil), schicken: (pfad, init) => supabase.rest.fetch(basis + pfad, mitAusweis(init)) }).catch((e) => console.error(e))
  // les écouteurs de l'app (mémoires d'un écran) entendent ce que l'hôte transmet, comme sur le fil de l'écran
  const hoerer = new Set(); if (globalThis.window && window.storage) window.storage.subscribe = (f) => { hoerer.add(f); return () => hoerer.delete(f) }
  // les droits des profils : prêtés par l'app au départ, sinon lus ici ; relus à chaque réveil complet et quand ils changent. Pas lus : les Teile le disent, comme à l'écran
  const rechte = () => rechteLaden(supabase).catch((e) => console.warn('[planspiel-fassung] Worker: Rechte nicht gelesen', e)); let rechteDa = ganz || rechteGeliehen(schonGelesen) ? null : rechte()
  const schicken = (x) => { try { senden(x) } catch { senden(klar(x)) } }, ruf = (name) => (x) => schicken({ art: 'ruf', name, x })
  let gerufen = 0; const da = new Map()   // nom → la dernière valeur envoyée et son texte : une valeur inchangée ne traverse pas deux fois
  const gib = (p) => { const neu = []; for (const [n, w] of p.werte) if (BRAUCHT(n)) { const v = da.get(n); if (v && v.w === w) continue; const x = packe(n, w); da.set(n, { w, t: x.t }); if (!v || v.t !== x.t) neu.push(x) } schicken({ art: 'gib', neu, p: { ...p, werte: null } }) }
  const A = antriebNeu({
    teile: alleTeile, leseFehler: { liste: leseFehlerListe, auf: aufLeseFehler }, lebt: lebtNeu(supabase), inZweiZeiten: () => fragen('inZweiZeiten'),
    // ce que l'app garde 15 s est effacé chez elle par la sonnette ; ici, avant chaque passage
    kontext: (alt) => { V.beginn(); frischEreignis(null); setVerlaufAkteur(leseAkteur(akteur, profil)); return kontextNeu({ sb: supabase, profil: lesesicht(profil), wer: profil, alt }) },
    gib, gibAusfall: ruf('gibAusfall'), gibDran: ruf('gibDran'), gibWege: ruf('gibWege'), arbeitet: (an) => { if (!an) V.ende(); ruf('arbeitet')(an) }, fortschritt: (n, von) => senden({ art: 'fortschritt', n, von }),
    messung: (name, start, ende) => senden({ art: 'mess', name, start: performance.timeOrigin + start, ende: performance.timeOrigin + ende }),
  })
  return {
    async nachricht(d) {
      if (d.art === 'karte') return karteSetzen(d.karte)
      if (d.art === 'geliehen') return leihe(d.geliehen)
      if (d.art === 'tabellen') return A.tabellen().then((t) => senden({ art: 'tabellen', t }), (e) => senden({ art: 'tabellen', fehler: String((e && e.message) || e).slice(0, 300) }))
      if (d.art === 'wecken') { unterwegsVergessen(); const t = d.tabellen ? new Set(d.tabellen) : undefined; for (const n of t || []) if (n.startsWith('app_state#')) for (const f of [...hoerer]) { try { f({ key: n.slice(10) }) } catch (e) { console.error(e) } } const erst = !gerufen++; if (t && t.has('role_permissions') || (!erst && (!t || t.has(ALLES)))) rechteDa = rechte(); await rechteDa; return A.wecken(t) }
    },
  }
}
