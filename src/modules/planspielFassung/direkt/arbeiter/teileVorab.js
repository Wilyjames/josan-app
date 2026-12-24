// ============================================================
//  SRV2-SCHNELL (24.12.2026) — DER KATALOG IST SCHON DA, BEVOR JEMAND DIE STADT ÖFFNET.
//  In Ruhe, auf irgendeiner Seite der App, holt das Gerät die beiden großen Listen (Vorgänge und Autonomie, 1 190 KB) in Stücken und legt sie ab
//  (lib/geraetTeile1224.js). Der Worker der Stadt nennt beim ersten Öffnen seine Fingerabdrücke und bekommt nur, was sich geändert hat (4 KB).
//  Wer die Stadt nicht öffnen darf, ruft das nicht auf (rechte.js#darfOeffnen) ; der Server entscheidet ohnehin selbst. Hier wird nichts angezeigt und kein Fehler gemeldet.
//  Fehlt die Funktion am Server (20261223667000), geschieht nichts : nie das alte, ganze Paket.
// ============================================================
import { TEILE_RUF, IN_TEILEN, ausTeilen } from './buendel.js'
import { geraetTeile } from '../../../../lib/geraetTeile1224.js'

/** Wie sich der Rechner der Stadt ausweist (klient.js#WER_FRAGT) : dieselbe Frage, dieselbe Antwort. */
export const WER = 'josan-planspiel'
/** So lange gilt eine Vorbereitung : danach fragt der nächste Ruhemoment wieder, meist für 4 KB. */
export const WIEDER_MS = 3600000
const zuletzt = new Map()

/** → die Zahl der neu abgelegten Stücke ; null : nichts getan (schon vorbereitet, kein Konto, Funktion fehlt, Netz weg). Wirft nie. */
export async function teileVorab({ sb, konto, jetzt = Date.now() }) {
  if (!konto || (zuletzt.has(konto) && jetzt - zuletzt.get(konto) < WIEDER_MS)) return null
  zuletzt.set(konto, jetzt); const G = geraetTeile(() => konto), gen = G.generation()
  try {
    const namen = [...IN_TEILEN], da = await Promise.all(namen.map((f) => G.laden(konto, f)))
    const { data, error } = await sb.rpc(TEILE_RUF, { p_rufe: namen.map((f, i) => ({ f, a: {}, h: [...da[i].keys()] })) }).setHeader('X-Client-Info', WER)
    if (error || !Array.isArray(data)) { zuletzt.delete(konto); return null }
    let neu = 0
    for (const [i, f] of namen.entries()) { const t = data[i] && data[i].ok === true ? data[i].t : null; if (!Array.isArray(t)) continue; const g = ausTeilen(t, da[i]), n = t.filter((x) => x.n != null && x.w !== undefined).length; if (g && n && await G.merken(konto, f, g.neu, gen)) neu += n }
    return neu
  } catch { zuletzt.delete(konto); return null }
}
export const _vergessen = () => zuletzt.clear()
