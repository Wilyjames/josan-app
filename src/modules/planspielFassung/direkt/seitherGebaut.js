// SMART-3 · 26.12.2026 — die Werkstatt der Stadt : ihre Liste « noch nicht gebaut » stammt aus der Maquette vom 15.12. (lesen/fiche.gen.json) und kannte nicht, was seither läuft.
// Hier stehen nur Teile, deren Programm nachgesehen ist, mit dem Schlüssel, der sie einschaltet : Schlüssel aus = das Teil steht wieder unter « noch nicht gebaut ».
import { schalterAn } from '../../../lib/schalterKarte.js'
export const SEITHER_GEBAUT = Object.freeze({
  'ap.ln': 'vernetzung:ln_anfordern_1225',   // « Autopilot · LN » : lib/vernetzung/wirkung/lnFehlt1225.js fragt fehlende Nachweise an, nach der gewählten Stufe
  'kreuz.ersatz': 'zwilling:folgen_vor_geste_1224',   // « Querwirkung einer Aktion » : modules/zwillingFolgen zeigt vor dem Ja, was sich an anderer Stelle ändert
  'ww.30': 'erfahrung:lehre_wirkt_1224',   // « Erfahrung → Machbarkeit » : lib/erfahrung/lehreWirkt1224.js, eine Lehre verändert den nächsten Vorschlag
  'ww.1303': 'zwilling:lohn_pruefung_1213',   // « Lohn Prüfung (geschützt) » : modules/zwillingZustand/lohnPruefung.js meldet nur Art und Rolle, nie einen Betrag
  // SMART-1 · 26.12.2026, die übrigen fünf nachgesehen : vier liefen, die fünfte (« zeit.quer ») ist jetzt gebaut
  'ww.33': 'zwilling:alle_sinne_1213',   // « Befunde → Bedingungen » : zwillingZustand/assistenten.js schreibt die Befunde in die gemeinsame Liste, stundenKette.js#BEDINGUNGEN liest sie (Fahrt, Unterkunft, Material, Kraftstoff) ; planAenderung.js nach jedem « Plan senden »
  'ww.1160': 'zwilling:loest_alles_1224',   // Signal « Abwesenheit ungeklärt » : öffnet Abwesenheiten (lib/entscheidungen.js, abwesenheit_offen) und hat seine Lösung (loesen/u-verwaltung.js)
  'ww.1241': 'zwilling:loest_alles_1224',   // Stunden, Abwesenheit → Lohn : die Regel lohn_ist_abweichung meldet geänderte Stunden dem Lohn, loesen/u-lohn.js klärt sie ; geschützt, nie von allein
  'kette.audit_probe.4': 'audit:meldung_1226',   // « Audit-Probe · Schritt » 4 : projekte/components/AuditMeldung.jsx schreibt die Meldung in der Akte (Schlüssel aus : fehlt noch)
  'zeit.quer': 'zwilling:quer_wirkung_1226',   // « Querwirkung auf die anderen Glieder » : host/plan1222/regler/quer1226.js rechnet vor dem Übernehmen die Stunden an den nächsten Bahnhöfen (Schlüssel aus : fehlt noch)
  'verteilung.geldschritte': 'netz:schritt_profil_1207',   // jede Trägerin sieht ihre eigenen Schritte (netz_schritt_ende_meine, 20261208034000) ; Lohn-Schritte nur, wer darf (netz_teile_lohn_darf, 20261207210500)
})
/** Kennung eines Inhalts (« haus:element:ap.ln ») → läuft dieses Teil inzwischen ? */
export const seitherGebaut = (id, an = schalterAn) => { const k = SEITHER_GEBAUT[String(id || '').replace(/^(?:haus:)?(?:element:)?/u, '')]; try { return !!k && an(k) === true } catch { return false } }
// SMART-1 · 26.12.2026, auf Wunsch von SMART-3 : wo dieses Teil in der App steht. `view` wie im Menü ; `reiter` und `anker` nur, wo es sie gibt (zuSchirm(view, anker), suche/ziel.js).
export const SEITHER_ORT = Object.freeze({
  'ap.ln': { view: 'ln' },
  'kreuz.ersatz': { view: 'antr' },   // vor « Genehmigen » ; dieselbe Zeile steht auch in Bestätigungen, Wochenplan, Fuhrpark und Material
  'ww.30': { view: 'plan' },
  'ww.1303': { view: 'lohnauto' },
  'ww.33': { view: 'lage' },
  'ww.1160': { view: 'abwesenheiten' },
  'ww.1241': { view: 'lohnmonat' },
  'kette.audit_probe.4': { view: 'postfach', anker: 'akte.audit-meldung-vorbereiten' },   // in der Akte der Baustelle, unter « Audit-Probe »
  'zeit.quer': { view: 'zwilling_regler', reiter: 'einstellungen', anker: 'zwilling.einstellungen' },   // Wert ändern : die anderen Bahnhöfe stehen unter der Wirkung
  'verteilung.geldschritte': { view: 'tagesbericht', anker: 'tagesbericht.ablauf.meine' },
})
/** → { view, reiter?, anker? } oder null ; nur für ein Teil, das läuft. */
export const seitherOrt = (id, an = schalterAn) => (seitherGebaut(id, an) ? SEITHER_ORT[String(id).replace(/^(?:haus:)?(?:element:)?/u, '')] || null : null)
