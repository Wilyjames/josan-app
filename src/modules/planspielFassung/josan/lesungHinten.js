// JOSAN UND ZWILLING, EIN KOPF · DIE LESUNG NEBEN DER SEITE (Z2, 26.12.2026 ; Chef : « Wily und sein Motor müssen optimiert werden »).
//  Wilys Lesung der Stadt rechnet auch den besten Plan der Woche. Auf der Seite stand dabei alles still. Jetzt rechnet sie ein Worker, und die Seite bekommt nur das Ergebnis.
//  Ein Worker je Lesung : er nimmt sein Gedächtnis mit, wenn er geht ; die nächste Lesung kennt nichts Altes. null : er geht hier nicht (alter Browser, Datei fehlt, er schweigt), dann liest die Seite selbst.
import { arbeiterNeu } from '../../zwillingNeu/kern/arbeiter.js'

export const SCHWEIGT_MS = 45000
const porten = async () => {
  const [S, G, B, Q, R, K, V, L] = await Promise.all([import('../../../supabase.js'), import('../../../lib/nurNeues1224.js'), import('../../../data/backendFlag.js'), import('../../../data/queryClient.js'), import('../../../lib/rechte.js'), import('../../../lib/schalterKarte.js'), import('../../../lib/verlauf.js'), import('../host/leihe.js')]), sb = S.supabase
  return { karte: B.readFromKarte, akteur: V.verlaufAkteur, leihe: L.leiheNeu({ client: Q.queryClient, speicher: () => window.localStorage }), rechte: () => (K.schalterAn('zwilling:rechte_geliehen_1223') ? R.rechteLeihgabe() : null), gelesen: G.gelesenLeihen, huelle: window.Capacitor && window.Capacitor.getPlatform ? window.Capacitor.getPlatform() : null,
    sitzung: async () => { const { data } = await sb.auth.getSession(); return data ? data.session : null }, aufSitzung: (f) => { const { data } = sb.auth.onAuthStateChange((_e, s) => f(s)); return () => data.subscription.unsubscribe() } }
}
/** → { b : das Ergebnis } ; null : hier rechnet kein Worker, die Seite tut es selbst. `was`, `mit` : lesungArbeiter.js#ARBEIT. */
export async function hintenRechnen(profil, was, mit = null, { teile = porten, neu = arbeiterNeu, maxMs = SCHWEIGT_MS } = {}) {
  if (!profil || (typeof Worker === 'undefined' && neu === arbeiterNeu)) return null
  let W = null, uhr = null
  try {
    W = neu({ profil, nur: 'josan', ...(await teile()) }); if (!(await W.bereit)) return null
    const d = await new Promise((ok) => { uhr = setTimeout(() => ok(null), maxMs); W.nebenan.hoeren((x) => { if (x.nr === 1) ok(x) }); W.nebenan.schicken({ art: 'lies', nr: 1, was, mit }) })
    if (d && d.fehler) console.warn('[josan] Rechnung im Worker', was, d.fehler)
    return d && d.da ? { b: d.b } : null
  } catch (e) { console.warn('[josan] Rechnung im Worker', was, e); return null } finally { clearTimeout(uhr); if (W) W.weg() }
}
export const hintenLesen = async (profil, o) => { const r = await hintenRechnen(profil, 'stadt', null, o); return (r && r.b) || null }
/** Umsatz, Kosten, Gewinn (statistik/zeitraumLesen1224.js) : 1,6 s Rechnung im Büro, 6 s am Telefon, jetzt neben der Seite. Ohne Worker : dieselbe Funktion hier. */
export async function zeitraeumeHinten(profil, mit, o) { const r = await hintenRechnen(profil, 'zeitraum', mit, o); return r ? r.b : (await import('../../statistik/zeitraumLesen1224.js')).zeitraeumeLesen(mit) }
