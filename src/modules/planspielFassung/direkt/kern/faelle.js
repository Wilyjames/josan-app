// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · Z_kern.faelle — CE QUE LE MOTEUR CALCULE POUR CHAQUE FALL (C2-SIM-KERN, 23.12.2026). PUR.
//  Script d'origine : bauer/welt-bauen.py, onze Fälle choisis à la main avec leurs dates. Ici la règle, d'après la sorte du Fall :
//   . une place ou un véhicule manque dans des Schichten nommées → on cherche pour CES Schichten (`ids`) ;
//   . quelqu'un ne peut ou ne veut pas → il tombe dès sa première Schicht pas encore commencée, jusqu'au dimanche (une Absage : jusqu'à sa dernière Schicht nommée) ;
//   . TÜV, matériel, Leistungsnachweis → l'événement correspondant. Une autre sorte n'est pas calculée : elle garde ses propres options.
//  Écart voulu avec l'original : là-bas « à partir de demain » était écrit à la main ; une nuit qui commence ce soir compte donc maintenant aussi.
//  Un Teil peut donner lui-même la demande : `fall.rechnung = { ids?, ev?, kand?, wenn? }` (identifiants de l'app) ; elle passe avant la règle.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : [])
const klein = (x) => String(x == null ? '' : x).trim().toLowerCase()
const WENN = { 'Pflicht vor dem Einsatz': 'Gerechnet für den Fall, dass die Person ohne diese Pflicht nicht arbeiten darf.', 'Nachweis abgelaufen': 'Gerechnet für den Fall, dass die Person ohne gültigen Nachweis nicht arbeiten darf.' }
const PLATZ = new Set(['Niemand eingeteilt', 'Stelle unbesetzt', 'Kein passendes Fahrzeug']), PERSON = new Set(['Zusage abgelehnt', 'Zusage fehlt', 'Pflicht vor dem Einsatz', 'Nachweis abgelaufen', 'Antrag offen'])

/** @param o { faelle: FAELLE (liste, ou { faelle }), welt (identifiants de l'app), wk, heute, sonntag, jetzt (minute), tagVon(minute) } → { [fall.id]: { ids|ev, kand, wenn } } (identifiants de l'app) */
export function kernFaelle({ faelle, welt, wk, heute, sonntag, jetzt, tagVon }) {
  const E = new Map(L(welt.engagements).map((e) => [e.engagementId, e])), aus = {}
  const schichten = (f) => [...new Set([f.objekt, ...L(f.objekte)].map((o) => /^schicht:(\d+)-(\d+)$/.exec(String(o || ''))).filter(Boolean).map((m) => `${wk}|${m[1]}|${m[2]}`))].filter((id) => E.has(id)).sort((a, b) => E.get(a).segment.von - E.get(b).segment.von)
  const naechste = (l) => l.find((id) => E.get(id).segment.von > jetzt) || l[0] || null
  for (const f of Array.isArray(faelle) ? faelle : L(faelle && faelle.faelle)) {
    if (!f || !f.id) continue
    const g = f.rechnung; if (g && (L(g.ids).length || L(g.ev).length)) { const { wenn, ...r } = g; aus[f.id] = typeof wenn === 'string' && wenn ? { ...r, wenn } : r; continue }   // `wenn` est une phrase affichée telle quelle
    const s = schichten(f), kand = naechste(s)
    if (PLATZ.has(f.sorte)) { if (s.length) aus[f.id] = { ids: s, ...(f.sorte === 'Kein passendes Fahrzeug' ? {} : { kand }) }; continue }
    if (f.sorte === 'Nachweis abgelaufen' && f.zustand !== 'blockiert') continue   // 23.12. : sans Sperre activée la personne travaille, rien à calculer
    if (PERSON.has(f.sorte)) {
      const pid = f.personId == null ? '' : String(f.personId); if (!pid) continue
      const absage = f.sorte === 'Zusage abgelehnt', eigene = L(welt.personal.zuteilungen).filter((z) => String(z.ressourceId) === pid && E.has(z.engagementId)).map((z) => z.engagementId)
      const offen = (absage && s.length ? s : eigene).filter((id) => E.get(id).segment.von > jetzt && tagVon(E.get(id).segment.von) <= sonntag).sort((a, b) => E.get(a).segment.von - E.get(b).segment.von)
      const von = offen.length ? tagVon(E.get(offen[0]).segment.von) : heute, bis = absage && offen.length ? tagVon(E.get(offen[offen.length - 1]).segment.von) : sonntag
      aus[f.id] = { ev: [{ art: 'ausfall', personId: pid, von, bis }], ...(absage && offen.length ? { kand: offen[0] } : {}), ...(WENN[f.sorte] ? { wenn: WENN[f.sorte] } : {}) }; continue
    }
    const objekte = [f.objekt, ...L(f.objekte)].map((o) => String(o || ''))
    if (f.sorte === 'TÜV abgelaufen') { const w = objekte.find((o) => o.startsWith('fahrzeug:')), id = w && w.slice(9); if (id && L(welt.fahrzeug && welt.fahrzeug.fahrzeuge).some((x) => String(x.id) === id)) aus[f.id] = { ev: [{ art: 'tuev_ab', fahrzeugId: id, ab: heute }] }; continue }
    if (f.sorte === 'Material nicht bereit') {
      const b = objekte.find((o) => o.startsWith('bedarf:')), was = b ? b.slice(b.lastIndexOf('|') + 1) : '', a = L(welt.material && welt.material.artikel).find((x) => klein(x.id) === klein(was) || klein(x.name) === klein(was)); if (!a) continue
      const tage = s.filter((id) => E.get(id).segment.bis > jetzt).map((id) => tagVon(E.get(id).segment.von)), ort = f.baustelle || (s[0] && E.get(s[0]).baustelle); if (!ort) continue
      aus[f.id] = { ev: [{ art: 'material_fehlt', baustelle: ort, artikelId: a.id, name: a.name, von: tage[0] || heute, bis: tage[tage.length - 1] || heute }] }; continue
    }
    if (f.sorte === 'Leistungsnachweis fehlt') {
      const ids = [...new Set(objekte.filter((o) => o.startsWith('ln:')).map((o) => /(\d+)-(\d+)$/.exec(o)).filter(Boolean).map((m) => `${wk}|${m[1]}|${m[2]}`))].filter((id) => E.has(id)).sort()
      if (ids.length) aus[f.id] = { ev: [{ art: 'stunden_offen', glied: 5, schichtIds: ids }] }
    }
  }
  return aus
}
/** Les Fälle qui valent encore la semaine d'après : un TÜV ou un Nachweis passé. Ce qui nomme une Schicht de cette semaine (place vide, Absage, matériel) n'y va pas :
 *  « schicht:0-3 » y serait une autre Schicht. */
const DANACH = new Set(['Pflicht vor dem Einsatz', 'Nachweis abgelaufen', 'TÜV abgelaufen'])
export const faelleDanach = (faelle) => L(Array.isArray(faelle) ? faelle : faelle && faelle.faelle).filter((f) => f && DANACH.has(f.sorte)).map((f) => ({ ...f, rechnung: null, objekt: /^schicht:/.test(String(f.objekt || '')) ? null : f.objekt, objekte: L(f.objekte).filter((o) => !/^schicht:/.test(String(o))) }))
/** Les adresses des Schichten ne valent que pour la semaine en cours : la suivante n'a pas de chose dans les maisons (`eo` vide), jamais celle d'une autre Schicht. */
export const ohneSchichten = (kennung) => Object.fromEntries(Object.entries(kennung || {}).filter(([id]) => !/^schicht:/.test(id)))
/** Les mêmes demandes avec les identifiants courts de la page. */
export const faelleKurz = (faelle, k) => Object.fromEntries(Object.entries(faelle).map(([id, f]) => [id, !f.ev ? f : { ...f, ev: f.ev.map((e) => ({ ...e, ...(e.personId != null ? { personId: k.P.get(String(e.personId)) || e.personId } : {}), ...(e.fahrzeugId != null ? { fahrzeugId: k.F.get(String(e.fahrzeugId)) || e.fahrzeugId } : {}), ...(e.artikelId != null ? { artikelId: String(e.artikelId).length === 36 ? k.A.get(String(e.artikelId)) || e.artikelId : e.artikelId } : {}) })) }]))
