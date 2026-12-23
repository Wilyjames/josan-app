// C2-UEBUNG 23.12.2026 : « Kann nicht » est arrivé, le plan ne le sait pas encore (ABSAGEMSG, teile/absage_gemeldet.js). Le cas le disait, mais la Schicht et sa
// Baustelle restaient vertes (« Ja, mit … ») à côté de lui. Ici : la Schicht touchée attend, partout où elle est dessinée. PUR ; ne dit ni qui, ni pourquoi.
// Une Schicht déjà rouge ou déjà en attente garde son motif ; une Schicht finie, une autre Baustelle ou une personne qui n'y est plus : rien ne change.
const t = (v) => (v == null ? '' : String(v)), glatt = (v) => t(v).trim().replace(/\s+/g, ' ').toLowerCase(), de = (tag) => tag.split('-').reverse().join('.')
export const ABSAGE_GRUND = 'Absage gemeldet, noch nicht im Plan.'
/** Minutes de Berlin depuis minuit ; `uhr` = « HH:MM ». */
const min = (uhr) => Number(uhr.slice(0, 2)) * 60 + Number(uhr.slice(3, 5))

/** @param {{personId:string,baustelle:string|null,tag:string}[]|null} meldungen  @param {{heute:string,uhr?:string}} jetzt */
export function absageSicht(meldungen, { heute, uhr = '' }) {
  const alle = (Array.isArray(meldungen) ? meldungen : []).filter((m) => m && m.personId && m.baustelle && m.tag >= heute), neu = new Map()
  const trifft = (o) => {
    if (!o || o.art !== 'schicht' || o.zustand !== 'ok') return null
    const links = (Array.isArray(o.links) ? o.links : []).map((x) => t(x && x.id ? x.id : x)), text = [o.unter, (o.fuenf || {}).geplant, o.name, o.titel].map(t).join(' ')
    const m = alle.find((x) => links.includes('mitarbeiter:' + x.personId) && text.includes(de(x.tag)) && (glatt(o.name) === glatt(x.baustelle) || links.some((l) => glatt(l) === 'baustelle:' + glatt(x.baustelle)))); if (!m) return null
    const z = /(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)/.exec(text), nacht = z && min(z[2]) <= min(z[1])
    return z && uhr && m.tag === heute && !nacht && min(uhr) >= min(z[2]) ? null : m
  }
  const sicht = (o) => { if (neu.has(o)) return neu.get(o); const m = trifft(o), n = m ? { ...o, zustand: 'offen', grund: ABSAGE_GRUND, verantwortlich: 'Einsatzleitung', frist: de(m.tag) } : o; neu.set(o, n); return n }
  /** Le même bâtiment, ses Schichten touchées en attente ; rien de touché = le même objet. */
  const haus = (m) => {
    if (!alle.length || !m || !Array.isArray(m.objekte)) return m
    const objekte = m.objekte.map(sicht), erste = objekte.find((o, i) => o !== m.objekte[i]); if (!erste) return m
    return { ...m, objekte, antwort: /^Ja\b/.test(t(m.antwort)) ? `Noch nicht sicher: Am ${erste.frist} ist eine Absage gemeldet, noch nicht im Plan.` : m.antwort }
  }
  return { haus, liste: (l) => (alle.length && Array.isArray(l) ? l.map(sicht) : l), leer: !alle.length }
}
