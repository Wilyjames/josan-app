// SMART-3 · 26.12.2026 — die Werkstatt der Stadt : ihre Liste « noch nicht gebaut » stammt aus der Maquette vom 15.12. (lesen/fiche.gen.json) und kannte nicht, was seither läuft.
// Hier stehen nur Teile, deren Programm nachgesehen ist, mit dem Schlüssel, der sie einschaltet : Schlüssel aus = das Teil steht wieder unter « noch nicht gebaut ».
import { schalterAn } from '../../../lib/schalterKarte.js'
export const SEITHER_GEBAUT = Object.freeze({
  'ap.ln': 'vernetzung:ln_anfordern_1225',   // « Autopilot · LN » : lib/vernetzung/wirkung/lnFehlt1225.js fragt fehlende Nachweise an, nach der gewählten Stufe
  'kreuz.ersatz': 'zwilling:folgen_vor_geste_1224',   // « Querwirkung einer Aktion » : modules/zwillingFolgen zeigt vor dem Ja, was sich an anderer Stelle ändert
  'ww.30': 'erfahrung:lehre_wirkt_1224',   // « Erfahrung → Machbarkeit » : lib/erfahrung/lehreWirkt1224.js, eine Lehre verändert den nächsten Vorschlag
  'ww.1303': 'zwilling:lohn_pruefung_1213',   // « Lohn Prüfung (geschützt) » : modules/zwillingZustand/lohnPruefung.js meldet nur Art und Rolle, nie einen Betrag
})
/** Kennung eines Inhalts (« haus:element:ap.ln ») → läuft dieses Teil inzwischen ? */
export const seitherGebaut = (id, an = schalterAn) => { const k = SEITHER_GEBAUT[String(id || '').replace(/^(?:haus:)?(?:element:)?/u, '')]; try { return !!k && an(k) === true } catch { return false } }
