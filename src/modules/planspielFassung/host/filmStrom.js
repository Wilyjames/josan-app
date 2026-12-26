// JUMEAU-1 · 25.12.2026 — le direct dans le film de la ville (ZEITFILM-1225.md, « Rien d'inventé » ; clé zwilling:zeitfilm_1225).
//  Chaque ligne neuve du journal (event_log, par la porte verlauf_seite : ses droits, ses masques) part à la page dès que le journal sonne ; la page joue CE geste, à l'endroit qu'il change.
//  · la porte, les droits et les masques sont ceux de la bande « Live » (zwillingNeu/live/quelle.js) : qui ne voit pas une ligne là-bas ne la reçoit pas ici ;
//  · pas de minuterie rapide : on lit quand ça sonne (live/klingel.js). Le signal du serveur (migration 20261224022400, clé zwilling:live_1225) sonne en moins d'une seconde ;
//    tant qu'il n'a jamais sonné, les autres sonnettes ne font lire qu'une fois toutes les OHNE_SIGNAL_MS au plus ;
//  · à l'ouverture, une lecture des 5 dernières heures par la même porte (« Letzte 5 Stunden », ordre du Chef vers 22:30), après le premier dessin : ces lignes se rangent à leur heure, elles ne jouent pas comme neuves ;
//  · ville cachée ou hors ligne : aucune lecture ; au retour, une seule. Une lecture tombée ne perd rien : la suivante reprend du même instant. Rien n'est écrit.
import { aktionLabel } from '../../verlauf/aktionen.js'
import { rolleWort, werName } from '../../verlauf/wer.js'
import { VERLAUF } from '../../zwillingNeu/live/quelle.js'
import { klingel, THEMA } from '../../zwillingNeu/live/klingel.js'
import { subscribeBroadcast } from '../../../data/broadcast.js'
import { kanalZustand } from '../../../lib/kanalstatus.js'
import { schalterAn } from '../../../lib/schalterKarte.js'
import { IST_STATUS, istLohn, nachVon, serverZahl, statusWort } from '../direkt/teile/verlauf.js'
import { GESCHLOSSEN, istKlartext, nurTechnik } from '../direkt/verlaufWorte.js'
import { filmAn } from '../direkt/filmSchalter.js'

export const OHNE_SIGNAL_MS = 15000, RAND_MS = 60000, RUECK_MS = 5 * 3600000, ERST_MS = 400

/** Le bureau de la ville d'où part le geste, par le profil qui l'a fait */
const BUERO = { mitarbeiter: 'mitarbeiter', einsatzleiter: 'einsatzleitung', administrator: 'administrator', master: 'administrator', kraftstoff: 'kraftstoff', ln_manager: 'berichte', projektmanager: 'projektmanager', chefin: 'chefin', material: 'material', verwaltung: 'verwaltung', fuhrpark: 'fuhrpark', unterkunft: 'unterkunft', teamleiter: 'teamleiter', system: 'zwilling' }
const wort = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v) : v && typeof v === 'object' && typeof v.name === 'string' ? v.name : '').trim(), klar = (v) => { const t = wort(v); return istKlartext(t) ? t : '' }, O = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
/** Une ligne du journal, déjà masquée pour ce profil → ce que la page joue. Des noms, jamais un rang : la page cherche elle-même la place. */
export function gesteVon(e) {
  const am = Date.parse(e && e.ts); if (!e || e.id == null || !Number.isFinite(am) || e.demo || /saat/i.test(e.aktion || '')) return null
  if (nurTechnik(e.aktion, e.details)) return null   // la machine pour elle-même : la ville ne le montre pas non plus dans « Verlauf »
  const d = O(e.details), r = O(e.ref), konto = werName(wort(e.akteur)), status = IST_STATUS.test(e.aktion || ''), was = (status && statusWort(e.nachher)) || [aktionLabel(e.aktion), serverZahl(e.aktion, d)].filter(Boolean).join(': '), lohn = istLohn(e.domaene, e.aktion), zu = lohn || GESCHLOSSEN.test(`${was} ${e.aktion} ${e.domaene}`)
  // la paie, les demandes et la santé restent fermées dans la ville : on voit qu'il s'est passé quelque chose, jamais pour qui ni quoi
  if (zu) return { id: String(e.id), am, a: lohn ? 'lohn_vorgang' : 'antrag_vorgang', was: lohn ? 'Vorgang in der Lohnbuchhaltung' : 'Vorgang im Personalbüro', wer: '', rolle: '', von: '', nach: lohn ? 'lohn' : 'verwaltung', bau: '', person: '', vorher: '', nachher: '', grund: '' }
  return { id: String(e.id), am, a: String(e.aktion || ''), was, wer: konto || 'System', rolle: e.rolle && e.rolle !== 'system' ? rolleWort(e.rolle) : '', von: BUERO[e.rolle] || (e.rolle ? '' : 'zwilling'), nach: status ? 'baustelle' : nachVon(e.domaene, e.aktion), bau: klar(d.baustelle || d.baustelleName || r.baustelle), person: klar(d.mitarbeiter) || klar(d.name) || klar(d.person) || klar(r.name) || (e.rolle === 'mitarbeiter' ? konto : ''), vorher: klar(e.vorher), nachher: status || /^server_/.test(e.aktion || '') ? '' : klar(e.nachher), grund: klar(e.grund) }
}

/** Les sonnettes de la bande « Live », et le savoir si celle du serveur marche : signal(true) à chacun de ses coups */
const sonnettes = (ruf, signal) => klingel(ruf, { thema: (f) => subscribeBroadcast(THEMA, [[THEMA]], { debounceMs: 0, beiNachricht: (m) => { signal(); f(m) } }) })

/** Une ligne neuve sonnera-t-elle vraiment ici ? Sinon la ville ne dit pas « nichts Neues ». */
const signalDa = () => { try { const k = kanalZustand(THEMA); return schalterAn('zwilling:live_1225') === true && !!k && k.status === 'SUBSCRIBED' } catch { return false } }

/** @param o.profil  le profil connecté · o.schicken ([geste], { still, strom }) → la page ; still : ces lignes étaient là avant ; strom : { gelesen, signal, von, zeilen, gesten, stumm, abgeschnitten } */
export function filmStromNeu({ profil, schicken, an = filmAn, quelle = VERLAUF, klingeln = sonnettes, dok = typeof document === 'undefined' ? null : document, netz = () => typeof navigator === 'undefined' || navigator.onLine !== false, signal = signalDa, jetzt = () => Date.now(), planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  let lebt = false, t = null, liest = false, offen = false, echt = false, bis = 0, anfang = 0, erst = true, rueck = null, zuletzt = -Infinity; const gesehen = new Set(), ab = []
  const sichtbar = () => !dok || !dok.hidden, darf = () => an() && quelle.da() && sichtbar() && netz()
  // offen : quelque chose a sonné et n'est pas encore lu (ville cachée, lecture en route) ; rien n'est oublié
  const ruf = () => { if (!lebt) return; offen = true; if (liest || t !== null || !darf()) return; t = planen(lauf, echt ? 0 : Math.max(0, zuletzt + OHNE_SIGNAL_MS - jetzt())) }
  async function lauf() {
    t = null; if (!lebt || !darf()) return; liest = true; offen = false; zuletzt = jetzt()
    try {
      const ab5 = jetzt() - RUECK_MS, r = await quelle.lesen({ von: new Date(erst ? ab5 : bis - RAND_MS).toISOString(), profil }); if (!lebt) return
      if (erst) {   // les 5 dernières heures : chaque ligne est comptée, jouable ou non
        const da = r.eintraege.filter((e) => Date.parse(e.ts) >= ab5), alt = da.filter((e) => Date.parse(e.ts) < anfang), g = alt.map((e) => { gesehen.add(String(e.id)); return gesteVon(e) }).filter(Boolean).sort((a, b) => a.am - b.am)
        erst = false; rueck = { von: ab5, zeilen: alt.length, gesten: g.length, stumm: alt.length - g.length, abgeschnitten: !!r.abgeschnitten }; schicken(g, { still: true, strom: { gelesen: true, signal: signal(), ...rueck } })
      }
      const g = r.eintraege.filter((e) => !gesehen.has(String(e.id))).map((e) => { gesehen.add(String(e.id)); return gesteVon(e) }).filter((x) => x && x.am >= anfang).sort((a, b) => a.am - b.am)
      if (g.length) { bis = Math.max(bis, Math.min(jetzt(), g[g.length - 1].am)); schicken(g, { strom: { gelesen: true, signal: signal(), ...rueck } }) } else schicken([], { strom: { gelesen: true, signal: signal(), ...rueck } })
    } catch (e) { offen = true; echt = false; if (lebt) schicken([], { strom: { gelesen: false } }); console.warn('[planspiel-fassung] Film: Verlauf nicht gelesen', String((e && e.message) || e).slice(0, 120)) }
    liest = false; if (offen) ruf()
  }
  return {
    los() {
      if (lebt) return; lebt = true; anfang = jetzt(); bis = Math.max(bis, anfang); if (!an()) { lebt = false; return }   // clé éteinte : aucune sonnette, aucun canal
      try { const f = klingeln(ruf, () => { echt = true }); if (typeof f === 'function') ab.push(f) } catch (e) { console.warn('[planspiel-fassung] Film: keine Klingel', String(e).slice(0, 80)) }
      ab.push(((n) => () => abbrechen(n))(planen(ruf, ERST_MS)))
      if (dok && dok.addEventListener) { const f = () => { if (offen && sichtbar()) ruf() }; dok.addEventListener('visibilitychange', f); ab.push(() => dok.removeEventListener('visibilitychange', f)) }
    },
    stop() { lebt = false; if (t !== null) abbrechen(t); t = null; for (const f of ab.splice(0)) try { f() } catch { /* déjà parti */ } },
  }
}
