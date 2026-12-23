// Eine Korrektur behält beide Werte (Punkt 25 der Liste des Chefs, 887-I3.1): was vorher stand, was jetzt steht. Wer und wann stehen schon am Eintrag.
// Der Verlauf der App hält beides fest (`vorher`, `nachher`); hier steht nur, was davon in die Stadt darf. Alles andere bleibt weg: Lohn, Anträge, Personendaten, freie Texte, Gründe (dort kann eine Krankheit stehen).
const STATUS = { offen: 'noch offen', durchgefuehrt: 'durchgeführt', nicht_durchgefuehrt: 'nicht durchgeführt', geplant: 'geplant', bestaetigt: 'bestätigt', erfolgreich: 'erfolgreich', problem: 'Problem', fehler: 'Fehler', storniert: 'storniert', abgesagt: 'abgesagt', verschoben: 'verschoben' }
const UHR = /^\d{1,2}:\d{2}(\s*[–-]\s*\d{1,2}:\d{2})?$/
const uhr = (v) => { const t = String(v == null ? '' : v).trim(); return UHR.test(t) ? t.replace(/\s*-\s*/, '–') : null }
const status = (v) => STATUS[String(v == null ? '' : v).trim().toLowerCase()] || null

/** z: ein Eintrag des Verlaufs ; tag: der Tag der Schicht (ISO) oder null ; am: der Berliner Tag des Eintrags (ISO).
 *  → { was, alt, neu, spaet } oder null. `spaet`: Tage nach dem Tag der Schicht, 0 = nicht nachträglich. */
export function korrekturAus(z, { tag = null, am = null } = {}) {
  const dom = z.domaene, akt = String(z.aktion || ''), feld = z.details && typeof z.details === 'object' ? z.details.feld : null
  let was, lies
  if (dom === 'planung' && akt === 'schicht_geaendert' && feld === 'uhrzeit') { was = 'Uhrzeit'; lies = uhr }
  else if (dom === 'planung' && akt === 'schicht_status_geaendert') { was = 'Stand der Schicht'; lies = status }
  else if (dom === 'durchfuehrung' && /^(korrektur_|durchfuehrung_)/.test(akt)) { was = 'Vor Ort'; lies = status }
  else return null
  const alt = lies(z.vorher), neu = lies(z.nachher)
  if (!alt || !neu || alt === neu) return null
  /* Der erste Eintrag „offen → durchgeführt“ ist keine Korrektur, nur die erste Meldung */
  if (dom === 'durchfuehrung' && alt === STATUS.offen && !/^korrektur_/.test(akt)) return null
  const spaet = tag && am ? Math.max(0, Math.round((Date.parse(am) - Date.parse(tag)) / 864e5)) : 0
  return { was, alt, neu, spaet }
}
