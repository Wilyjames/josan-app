// ============================================================
//  PLANSPIEL-FASSUNG · DIE STADT IM VORAUS (Z1, 24.12.2026) — clé planspiel:vorbereiten_1224.
//  Gemessen in der Produktion: ein Konto ohne aufgehobene Lesung wartet 12 bis 13 s, danach 2,9 s. Hier liest der Motor (host/, unverändert, in seinem Worker) einmal,
//  während die App ruht, und die Lesung wird aufgehoben wie beim Öffnen: dieselbe Bühne (ohne Seite), derselbe Filter für das Profil, dieselbe Ablage, dieselben Rechte.
//  Öffnet jemand die Stadt mitten darin, übernimmt sie den laufenden Motor (host/halten.js); dann hebt sie selbst auf und hier geschieht nichts mehr.
// ============================================================
import { listeDa, nurEiner } from '../../../lib/einRechner.js'
import { supabase } from '../../../supabase.js'
import { PORTEN } from '../host/porten.js'
import { buehneNeu, sitzungDa } from '../host/buehne.js'
import { letzteNeu, codeHolen } from '../host/letzte.js'
import { ichVon } from '../direkt/ich.js'
import { darfAbgelegte } from '../direkt/rechte.js'
import { planspielRechte } from '../rechte/planspielRechte.js'

/** Wann dieses Konto zuletzt etwas aufgehoben hat; nur die Uhrzeit, nicht der Inhalt. null: noch nie, undefined: nicht gelesen. */
export async function aufgehobenAm({ sb = supabase, code = codeHolen } = {}) {
  try {
    const f = await code(); if (!f) return undefined
    const { data, error } = await sb.from('planspiel_fassung').select('teil,hinterlegt_am').like('fassung', `${f}.*`)
    if (error || !Array.isArray(data)) return undefined
    return data.length ? Math.min(...data.map((z) => Date.parse(z.hinterlegt_am))) : null
  } catch { return undefined }
}
const nichts = () => {}, STUMM = { wecken: nichts, tabellen: async () => [], stand: () => null, stop: nichts }
/** Ein ganzer Durchgang, ohne Seite: durch dieselbe Bühne wie beim Öffnen, sie filtert, merkt ihn für diese Sitzung und hebt ihn auf. */
function aufheben(p, { profil, konto, porten, ablage }) {
  let ziel = null
  const X = buehneNeu({ antrieb: (o) => { ziel = o; return STUMM }, horcher: () => STUMM, letzte: ablage, wer: konto, werJetzt: porten.wer, ich: ichVon(profil), rechte: () => planspielRechte(profil), mensch: porten.mensch(profil), ursprung: '', zeige: nichts })
  try { ziel.gib(p) } finally { X.stop() }
}
/** true: der Motor ist losgelaufen. `gelesen`: Uhrzeit der aufgehobenen Lesung; jünger als `alt`: nichts zu tun. */
export async function stadtVorbereiten({ profil, gelesen = null, alt = 300000, porten = PORTEN, ablage = null, jetzt = Date.now() }) {
  const konto = porten.wer(); if (!konto || !darfAbgelegte(profil) || (gelesen && jetzt - gelesen < alt) || porten.wartet() || sitzungDa(konto) || (nurEiner() && listeDa())) return false
  const wohin = ablage || letzteNeu(supabase)
  const antrieb = (o) => porten.antrieb({ ...o, gib: (p) => { o.gib(p); if (p.erst || p.halb || p.gelesen == null || porten.wer() !== konto || sitzungDa(konto)) return; try { aufheben(p, { profil, konto, porten, ablage: wohin }) } catch (e) { console.warn('[planspiel-fassung] nicht aufgehoben', e) } } }, profil)
  const M = porten.halten({ schluessel: `${konto}|${profil}`, antrieb, horcher: porten.horcher, still: true })
  const A = M.antrieb({ gib: nichts, gibAusfall: nichts, gibDran: nichts, gibWege: nichts, arbeitet: nichts, fortschritt: nichts })
  // erst zuhören, dann loslassen: der Durchgang läuft allein zu Ende (halten.js), wer öffnet, übernimmt ihn
  Promise.resolve(A.wecken()).catch(nichts); try { M.horcher({ tabellen: await A.tabellen(), wecken: (s) => A.wecken(s), zustand: nichts }) } catch (e) { console.warn('[planspiel-fassung] ohne Horcher', e) } finally { A.stop() }
  return true
}
/** SRV2 24.12 : wartet, bis der Durchgang fertig ist (host/halten.js#mitlesen) ; true: fertig, false: länger als `maxMs`, oder kein Motor. */
export async function stadtAbwarten({ profil, maxMs, porten = PORTEN }) { return !!(await porten.mitlesen({ schluessel: `${porten.wer()}|${profil}`, maxMs })) }
