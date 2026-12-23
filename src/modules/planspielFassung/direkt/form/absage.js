// C2-UEBUNG 23.12.2026 : « Kann nicht » est arrivé, le plan ne le sait pas encore (ABSAGEMSG, teile/absage_gemeldet.js). Le cas le disait, mais la Schicht et sa
// Baustelle restaient vertes (« Ja, mit … ») à côté de lui. Ici : la Schicht touchée attend, partout où elle est dessinée. PUR ; ne dit ni qui, ni pourquoi.
// Une Schicht déjà rouge ou déjà en attente garde son motif ; une Schicht finie, une autre Baustelle ou une personne qui n'y est plus : rien ne change.
const t = (v) => (v == null ? '' : String(v)), glatt = (v) => t(v).trim().replace(/\s+/g, ' ').toLowerCase(), de = (tag) => tag.split('-').reverse().join('.')
export const ABSAGE_GRUND = 'Absage gemeldet, noch nicht im Plan.'
/** Minutes de Berlin depuis minuit ; `uhr` = « HH:MM ». */
const min = (uhr) => Number(uhr.slice(0, 2)) * 60 + Number(uhr.slice(3, 5))

const vorbei = (text, tag, heute, uhr) => { const z = /(\d\d:\d\d)\s*[–-]\s*(\d\d:\d\d)/.exec(text); return !!z && !!uhr && tag === heute && min(z[2]) > min(z[1]) && min(uhr) >= min(z[2]) }
/** Les Schichten d'aujourd'hui (pas finies) et des jours suivants qui sont rouges : [{ name, grund, tag }], la plus proche d'abord. */
export function roteSchichten(objekte, { heute, uhr = '' }) {
  return (Array.isArray(objekte) ? objekte : []).filter((o) => o && o.art === 'schicht' && o.zustand === 'blockiert' && o.grund).map((o) => {
    const text = [o.unter, (o.fuenf || {}).geplant, o.titel].map(t).join(' '), d = /(\d\d)\.(\d\d)\.(\d{4})/.exec(text), iso = d && `${d[3]}-${d[2]}-${d[1]}`
    return iso && iso >= heute && !vorbei(text, iso, heute, uhr) ? { name: o.name, grund: o.grund, tag: d[0], iso } : null
  }).filter(Boolean).sort((a, b) => a.iso.localeCompare(b.iso))
}

/** Le jour d'une Schicht : celui de sa ligne « unter », sinon le premier jour écrit. Son texte peut en citer d'autres (la prochaine frist, le lendemain). */
const tagVon = (o) => { for (const x of [o.unter, (o.fuenf || {}).geplant, o.name, o.titel]) { const d = /\d\d\.\d\d\.\d{4}/.exec(t(x)); if (d) return d[0] } return null }
/** Les maisons : une Baustelle dont une Schicht à venir est rouge l'est aussi, avec le même motif ; [] ou null : la même liste. */
export function baustellenRot(liste, rote) {
  if (!Array.isArray(liste) || !rote.length) return liste
  const n = liste.map((o) => { const r = o && o.art === 'baustelle' && ['ok', 'offen'].includes(o.zustand) ? rote.find((x) => glatt(x.name) === glatt(o.name)) : null; return r ? { ...o, zustand: 'blockiert', grund: r.grund, verantwortlich: 'Einsatzleitung', frist: r.tag, kurz: 'blockiert' } : o })
  return n.some((o, i) => o !== liste[i]) ? n : liste
}

/** @param {{personId:string,baustelle:string|null,tag:string}[]|null} meldungen  @param {{heute:string,uhr?:string,schichten?:object[]}} jetzt  `schichten` : toutes, pour dire quelle Baustelle attend. */
export function absageSicht(meldungen, { heute, uhr = '', schichten = [] }) {
  const alle = (Array.isArray(meldungen) ? meldungen : []).filter((m) => m && m.personId && m.baustelle && m.tag >= heute), neu = new Map()
  const trifft = (o) => {
    if (!o || o.art !== 'schicht' || o.zustand !== 'ok') return null
    const links = (Array.isArray(o.links) ? o.links : []).map((x) => t(x && x.id ? x.id : x)), text = [o.unter, (o.fuenf || {}).geplant, o.name, o.titel].map(t).join(' ')
    const tag = tagVon(o), m = alle.find((x) => links.includes('mitarbeiter:' + x.personId) && tag === de(x.tag) && (glatt(o.name) === glatt(x.baustelle) || links.some((l) => glatt(l) === 'baustelle:' + glatt(x.baustelle)))); if (!m) return null
    return vorbei(text, m.tag, heute, uhr) ? null : m
  }
  const wartet = new Map(); if (alle.length) for (const o of schichten) { const m = trifft(o); const k = m && glatt(m.baustelle); if (m && !(wartet.has(k) && wartet.get(k).tag <= m.tag)) wartet.set(k, m) }
  const bau = (o) => (o && o.art === 'baustelle' && o.zustand === 'ok' && wartet.get(glatt(o.name))) || null
  const sicht = (o) => { if (neu.has(o)) return neu.get(o); const b = bau(o), m = b || trifft(o), n = b ? { ...o, zustand: 'offen', grund: ABSAGE_GRUND, verantwortlich: 'Einsatzleitung', frist: de(b.tag), kurz: 'Absage gemeldet' } : m ? { ...o, zustand: 'offen', grund: ABSAGE_GRUND, verantwortlich: 'Einsatzleitung', frist: de(m.tag) } : o; neu.set(o, n); return n }
  /** Le même bâtiment, ses Schichten touchées en attente ; rien de touché = le même objet. */
  const haus = (m) => {
    if (!alle.length || !m || !Array.isArray(m.objekte)) return m
    const objekte = m.objekte.map(sicht), erste = objekte.find((o, i) => o !== m.objekte[i]); if (!erste) return m
    return { ...m, objekte, antwort: /^Ja\b/.test(t(m.antwort)) ? `Noch nicht sicher: Am ${erste.frist} ist eine Absage gemeldet, noch nicht im Plan.` : m.antwort }
  }
  return { haus, liste: (l) => (alle.length && Array.isArray(l) ? l.map(sicht) : l) }
}
