// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LE MOTEUR ATTEND (C2-PLAN-BILD, 23.12.2026). Quitter le Planspiel pour un autre onglet de l'app, puis revenir : ni relecture ni recalcul.
//  Fermer la bühne ne ferme plus le moteur : il reste HALTE_MS dans son Worker, avec son écoute. Pendant ce temps :
//   · un passage déjà parti va jusqu'au bout, sa lecture attend ; aucun NOUVEAU passage ne part d'une sonnette : elles sont notées ;
//   · au retour, la bühne reçoit le dernier état (`weiter`), puis seulement ce qui a sonné entre-temps est relu.
//  Un seul moteur à la fois. Un autre compte, un autre profil, une déconnexion : arrêté tout de suite. Un moteur retombé sur le fil de l'écran n'attend pas :
//  il gênerait les autres écrans (arbeiter.js#kannWarten). Au téléphone il n'attend pas non plus : un seul calculateur à la fois (lib/einRechner.js).
// ============================================================
import { nurEiner, stadtLiestVor } from '../../../lib/einRechner.js'
import { ALLES } from './horchen.js'
import { WIRD, GRUND_NEU } from '../direkt/oeffnen.js'

export const HALTE_MS = 300000
/** So lange wartet ein Mitleser (Josan) auf einen Durchgang, der schon läuft ; danach liest er selbst. */
export const MIT_MS = 8000
/** Ein ganzer Stand: nicht die erste Hälfte einer Öffnung, keine erste Welle, nichts, was noch nachkommt. */
const ganz = (p) => !!p && !p.erst && !p.halb && !p.weg && p.gelesen != null && !(p.nichtGelesen || []).some((x) => x.grund === WIRD || x.grund === GRUND_NEU)
const RUFE = ['gib', 'gibAusfall', 'gibDran', 'gibWege', 'arbeitet', 'fortschritt']

export function halterNeu({ planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t), ms = HALTE_MS, einer = nurEiner } = {}) {
  let M = null   // le moteur gardé, ou en service
  const weg = (m = M) => { if (!m || m.tot) return; m.tot = true; m.ziel = null; if (m.vor) m.vor(); m.vor = null; for (const f of [...m.mit]) f(null); if (m.uhr !== null) abbrechen(m.uhr); m.uhr = null; if (m.H) m.H.stop(); m.A.stop(); if (M === m) M = null }
  const neu = (schluessel, antrieb) => {
    const m = { schluessel, ziel: null, A: null, H: null, hoert: null, tot: false, uhr: null, gestartet: false, offen: new Set(), still: false, erst: null, ausfall: null, dran: null, liest: false, anteil: null, mit: new Set(), vor: null }
    const merken = {
      gib: ([p]) => { if (p.erst) m.erst = p; else { m.erst = null; m.ausfall = null } },
      gibAusfall: ([x]) => { m.ausfall = x },
      gibDran: ([x]) => { m.dran = m.ziel && !m.still ? null : x },   // montrée une seule fois : retenue seulement si personne ne regardait
      arbeitet: ([an]) => { m.liest = an },
      fortschritt: (a) => { m.anteil = a },
    }
    const o = { inZweiZeiten: () => (m.ziel && m.ziel.inZweiZeiten ? m.ziel.inZweiZeiten() : true) }
    for (const n of RUFE) o[n] = (...a) => { if (m.tot) return; if (merken[n]) merken[n](a); if (m.ziel && m.ziel[n]) m.ziel[n](...a); if (n === 'gib' && ganz(a[0])) { for (const f of [...m.mit]) f(a[0]); if (m.vor) planen(() => { if (m.vor) weg(m) }, 0) } }   // m.vor : am Telefon ist nach der Lesung im Voraus Schluss
    m.A = antrieb(o); return m
  }
  return {
    /** Déconnexion, autre compte : plus rien n'attend. */
    weg: () => weg(),
    wartet: () => !!M && !M.ziel,
    laeuft: () => !!M && !!M.ziel,
    /**
     * Josan fragt (josan/lesung.js, Schlüssel josan:stadt_bereit_1224): der Stand des Motors, der schon da ist. Niemandem wird er weggenommen, keiner wird gestartet.
     * Hat es inzwischen geklingelt, liest er zuerst genau das nach. null: kein Motor für dieses Konto, die Klingel ist nicht verbunden, oder es dauert länger als `maxMs`.
     */
    mitlesen({ schluessel, maxMs = MIT_MS }) {
      const m = M, Z = m && m.H && m.H.zustand(); if (!m || !schluessel || m.schluessel !== schluessel || !m.gestartet || !Z || Z.netz !== 'live') return Promise.resolve(null)
      const s = m.A.stand(); if (ganz(s) && !m.liest && !m.offen.size) return Promise.resolve(s)
      return new Promise((ok) => {
        const fertig = (p) => { abbrechen(uhr); m.mit.delete(fertig); ok(p) }, uhr = planen(() => fertig(null), maxMs); m.mit.add(fertig)
        if (!m.liest && m.offen.size) { const t = m.offen.has(ALLES) ? new Set([ALLES]) : new Set(m.offen); m.offen.clear(); Promise.resolve(m.A.wecken(t)).catch(() => fertig(null)) }
      })
    },
    /** → { antrieb, horcher } pour une bühne. schluessel : compte et profil ; null : rien n'est gardé.
     *  still : personne ne regarde, on lit d'avance (vorlesen.js, vorbereiten/stadt.js). K7 25.12 : qui ouvre pendant que ce moteur démarre encore le REPREND ; avant, il était arrêté et tout se lisait une deuxième fois. */
    nehmen({ schluessel, antrieb, horcher, still = false }) {
      let m = null, meins = null, dran = false, warm = false
      return {
        antrieb(ziel) {
          if (M && ((M.ziel && !M.still) || !schluessel || M.schluessel !== schluessel)) weg()
          warm = !!M; if (M) { if (M.uhr !== null) abbrechen(M.uhr); M.uhr = null } else M = neu(schluessel, antrieb)
          m = M; m.ziel = meins = ziel; m.still = still; if (m.vor) m.vor(); m.vor = null; dran = true; const mein = () => dran && m.ziel === ziel
          return {
            /** Ce qui s'est lu avant, ou sans personne : redit à la bühne neuve. true : le moteur était là. */
            weiter() {
              if (!warm || !mein()) return false; const s = m.A.stand(); if (s) ziel.gib(s); else if (m.erst) ziel.gib(m.erst)
              if (m.ausfall) ziel.gibAusfall(m.ausfall); if (m.dran) { const d = m.dran; m.dran = null; ziel.gibDran(d) }
              if (m.anteil && !s) ziel.fortschritt(...m.anteil); if (m.liest) ziel.arbeitet(true); return true
            },
            wecken(t) {
              if (!mein()) return Promise.resolve(); if (!warm || !m.gestartet) { warm = false; m.gestartet = true; m.offen.clear(); return m.A.wecken(t) }
              warm = false; const s = new Set(m.offen); m.offen.clear(); if (t && !t.has(ALLES)) for (const x of t) s.add(x)   // l'ouverture demande « tout » : il est déjà là
              return s.size ? m.A.wecken(s.has(ALLES) ? new Set([ALLES]) : s) : Promise.resolve()
            },
            tabellen: () => m.A.tabellen(), stand: () => m.A.stand(),
            stop() {
              if (!mein()) return; dran = false; m.ziel = null; m.still = false; m.hoert = null
              if (!schluessel || !(m.A.kannWarten && m.A.kannWarten())) return weg(m)
              if (einer()) { if (!still || ganz(m.A.stand())) return weg(m); m.vor = stadtLiestVor() }   // im Voraus gelesen: dieser eine Durchgang geht zu Ende, dann Schluss
              m.uhr = planen(() => { m.uhr = null; weg(m) }, ms)
            },
          }
        },
        horcher({ tabellen, wecken, zustand }) {
          if (!dran || m.tot || m.ziel !== meins) return { zustand: () => null, stop() {} }
          const ich = m.hoert = { wecken, zustand }
          if (!m.H) m.H = horcher({ tabellen, wecken: (s) => { if (m.hoert) m.hoert.wecken(s); else for (const t of s) m.offen.add(t) }, zustand: (z) => { if (m.hoert) m.hoert.zustand(z) } }); else { zustand(m.H.zustand()); if (m.offen.size) wecken(new Set()) }   // sonné entre le retour et l'écoute
          return { zustand: () => m.H.zustand(), stop() { if (m.hoert === ich) m.hoert = null } }
        },
      }
    },
  }
}
