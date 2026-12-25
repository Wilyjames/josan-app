// JUMEAU-1 · 25.12.2026 — le direct dans le film de la ville (ZEITFILM-1225.md, « Rien d'inventé » ; clé zwilling:zeitfilm_1225).
//  Chaque ligne neuve du journal (event_log, par la porte verlauf_seite : ses droits, ses masques) part à la page en moins de 2 s ; la page joue CE geste, à l'endroit qu'il change.
//  · la porte et les filtres sont ceux de l'écran « Verlauf » : qui ne le voit pas ne reçoit rien ; l'administration reçoit ses domaines, comme dans « Stammdaten » ;
//  · une sonnette de l'app (app_state_signal, ou une écriture de cet onglet) relit tout de suite ; sinon toutes les TAKT_MS, seulement page visible et en ligne ;
//  · une lecture tombée ne perd rien : la suivante reprend du même instant. Rien n'est écrit. Z1 pourra remplacer `lesen` par son courant du serveur.
import { tabelleLesen, aufTabellenEintrag, verlaufModus } from '../../../lib/verlaufTabelle.js'
import { ansichtenVon } from '../../../lib/roles.js'
import { aktionLabel } from '../../verlauf/aktionen.js'
import { gehaltMaskieren } from '../../verlauf/lohnMaske.js'
import { ohneVerdeckteInEngerSicht } from '../../verlauf/sicht.js'
import { rolleWort, werName } from '../../verlauf/wer.js'
import { istLohn, NACH } from '../direkt/teile/verlauf.js'
import { GESCHLOSSEN, istKlartext, nurTechnik } from '../direkt/verlaufWorte.js'
import { filmAn } from '../direkt/filmSchalter.js'

export const TAKT_MS = 1500, KLINGEL_MS = 120, RAND_MS = 60000, FEHLER_MS = 8000, MEHR = 200
const EIGENE = { verwaltung: ['verwaltung', 'antraege', 'dateien', 'stammdaten'] }   // la même liste que EIGENE_VERLAUF_DOMAENEN (App.jsx) ; film-strom.test.js la compare
export const eigene = EIGENE
/** « alles », une liste de domaines, ou null : pas de journal pour ce profil */
export function rechtVon(profil) { if (!profil) return null; try { if ((ansichtenVon(profil) || []).includes('verlauf')) return 'alles' } catch { return null } return EIGENE[profil] || null }

/** Le bureau de la ville d'où part le geste, par le profil qui l'a fait */
const BUERO = { mitarbeiter: 'mitarbeiter', einsatzleiter: 'einsatzleitung', administrator: 'administrator', master: 'administrator', kraftstoff: 'kraftstoff', ln_manager: 'berichte', projektmanager: 'projektmanager', chefin: 'chefin', material: 'material', verwaltung: 'verwaltung', fuhrpark: 'fuhrpark', unterkunft: 'unterkunft', teamleiter: 'teamleiter' }
const wort = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v) : v && typeof v === 'object' && typeof v.name === 'string' ? v.name : '').trim(), klar = (v) => { const t = wort(v); return istKlartext(t) ? t : '' }, O = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
/** Une ligne du journal, déjà masquée pour ce profil → ce que la page joue. Des noms, jamais un rang : la page cherche elle-même la place. */
export function gesteVon(e) {
  const am = Date.parse(e && e.ts); if (!e || e.id == null || !Number.isFinite(am) || e.demo || /saat/i.test(e.aktion || '')) return null
  if (nurTechnik(e.aktion, e.details)) return null   // la machine pour elle-même : la ville ne le montre pas non plus dans « Verlauf »
  const d = O(e.details), r = O(e.ref), konto = werName(wort(e.akteur)), was = aktionLabel(e.aktion), lohn = istLohn(e.domaene, e.aktion), zu = lohn || GESCHLOSSEN.test(`${was} ${e.aktion} ${e.domaene}`)
  // la paie, les demandes et la santé restent fermées dans la ville : on voit qu'il s'est passé quelque chose, jamais pour qui ni quoi
  if (zu) return { id: String(e.id), am, a: lohn ? 'lohn_vorgang' : 'antrag_vorgang', was: lohn ? 'Vorgang in der Lohnbuchhaltung' : 'Vorgang im Personalbüro', wer: '', rolle: '', von: '', nach: lohn ? 'lohn' : 'verwaltung', bau: '', person: '', vorher: '', nachher: '', grund: '' }
  return { id: String(e.id), am, a: String(e.aktion || ''), was, wer: konto || 'System', rolle: e.rolle ? rolleWort(e.rolle) : '', von: BUERO[e.rolle] || (e.rolle ? '' : 'zwilling'), nach: NACH[e.domaene] || '', bau: klar(d.baustelle || d.baustelleName || r.baustelle), person: klar(d.mitarbeiter) || klar(d.name) || klar(d.person) || klar(r.name) || (e.rolle === 'mitarbeiter' ? konto : ''), vorher: klar(e.vorher), nachher: klar(e.nachher), grund: klar(e.grund) }
}

/** @param o.profil  le profil connecté · o.schicken ([geste]) → la page · o.speicher window.storage (sonnette) */
export function filmStromNeu({ profil, schicken, speicher = null, an = filmAn, da = () => verlaufModus() === 'tables', lesen = tabelleLesen, horchen = aufTabellenEintrag, sichtbar = () => typeof document === 'undefined' || !document.hidden, netz = () => typeof navigator === 'undefined' || navigator.onLine !== false, jetzt = () => Date.now(), planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  let lebt = false, t = null, liest = false, wieder = false, bis = 0; const gesehen = new Set(), ab = []
  const bald = (ms) => { if (!lebt) return; if (liest) { if (ms < TAKT_MS) wieder = true; return } if (t !== null) abbrechen(t); t = planen(lauf, ms) }
  async function lauf() {
    t = null; if (!lebt) return; const recht = rechtVon(profil); if (!an() || !recht || !da() || !sichtbar() || !netz()) return bald(TAKT_MS * 2)
    liest = true; wieder = false; let ms = TAKT_MS
    try {
      const r = await lesen({ von: new Date(bis - RAND_MS).toISOString(), max: MEHR }); if (!lebt) return
      const l = (recht === 'alles' ? r.eintraege : ohneVerdeckteInEngerSicht(r.eintraege.filter((e) => recht.includes(String(e.domaene || ''))))).filter((e) => !gesehen.has(String(e.id))); for (const e of l) gesehen.add(String(e.id))
      const g = l.map((e) => gesteVon(gehaltMaskieren(e, profil))).filter((x) => x && x.am >= anfang).sort((a, b) => a.am - b.am); if (g.length) { bis = Math.max(bis, Math.min(jetzt(), g[g.length - 1].am)); schicken(g) }
    } catch (e) { ms = FEHLER_MS; console.warn('[planspiel-fassung] Film: Verlauf nicht gelesen', String((e && e.message) || e).slice(0, 120)) }
    liest = false; bald(wieder ? KLINGEL_MS : ms)
  }
  let anfang = 0
  return {
    los() { if (lebt) return; lebt = true; anfang = jetzt(); bis = Math.max(bis, anfang); try { const f = horchen(() => bald(KLINGEL_MS)); if (typeof f === 'function') ab.push(f) } catch { /* sans sonnette : la minuterie */ } if (speicher && typeof speicher.subscribe === 'function') try { const f = speicher.subscribe(() => bald(KLINGEL_MS)); if (typeof f === 'function') ab.push(f) } catch { /* idem */ } bald(0) },
    stop() { lebt = false; if (t !== null) abbrechen(t); t = null; for (const f of ab.splice(0)) try { f() } catch { /* déjà parti */ } },
  }
}
