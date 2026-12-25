// Z2, 25.12.2026 (« ein Euro, eine Zahl ») — die Buchhaltung Kraftstoff zählt, was freigegeben wurde. Die Statistik zählt nach dem Tankbeleg und ohne das, was zurückkam. Hier ihr Betrag für dieselbe Zeit, damit der Schirm beide nennt. PUR.
import { kostenAusKraftstoff } from "../statistik/sammler.js";

/** `lt` : leitstandAus(…) ; `von`, `bis` : JJJJ-MM-TT, leer = offen. → Euro */
export function kraftstoffNachBeleg(lt, { von = "", bis = "" } = {}) {
  const L = (x) => (Array.isArray(x) ? x : []), l = kostenAusKraftstoff({ anfragen: L(lt && lt.anfragen), transaktionen: L(lt && lt.transaktionen), belege: L(lt && lt.belege), rueckzahlungen: L(lt && lt.rueckzahlungen) });
  return l.filter((k) => { const t = String(k.datum || "").slice(0, 10); return t && (!von || t >= von) && (!bis || t <= bis); }).reduce((a, k) => a + Math.round((+k.betrag || 0) * 100), 0) / 100;
}
