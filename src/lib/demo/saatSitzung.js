// ============================================================
//  R33 · 27.10.2026 — DIE DEMO-SAAT IST KEINE SITZUNG.
//
//  « Demo laden » lief unter dem aktiven Profil : die Torwache (torwache.js)
//  las dessen Profil-Code, und unter QM, Lohn & Co. verweigerten die Tore der
//  Module die Saat (Unterkunft-Prüfung, Zwillingskette, Projekte). Die
//  Koordination hat entschieden : die Saat läuft als System-Sitzung — ein
//  Akteur OHNE Profil-Code, den die Torwache als « hors session » liest. Nur
//  Demo, keine Rechteänderung : die Matrix bleibt, wie sie ist.
//
//  Danach kehrt das aktive Profil zurück — aber nur, wenn die App es in der
//  Zwischenzeit nicht selbst neu gesetzt hat (Profilwechsel während der
//  Saat) : dann gilt das neue, und die Saat überschreibt es nicht.
// ============================================================
import { setVerlaufAkteur, verlaufAkteur } from "../verlauf.js";

export const SAAT_AKTEUR = Object.freeze({ name: "Demo-Saat", rolle: "System" });

/** Spielt `fn` als System-Sitzung und setzt danach das aktive Profil zurück. */
export async function alsSaatSitzung(fn) {
  const vorher = verlaufAkteur();
  setVerlaufAkteur(SAAT_AKTEUR);
  const saat = verlaufAkteur();
  try {
    return await fn();
  } finally {
    if (verlaufAkteur() === saat) setVerlaufAkteur(vorher);
  }
}
