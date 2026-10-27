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
//  DIE APP SETZT DAS PROFIL MITTEN IN DER SAAT NEU (Browser-Probe, Etappe 3) :
//  ihr Effekt hängt an den Dispo-Profilen (App.jsx), und die Saat schreibt
//  genau diese. Ohne Gegenwehr liefen die letzten Schritte (zwillingKette)
//  wieder unter dem Profil und wurden verweigert — je nach Takt, also nur
//  manchmal. Ein Profil, das die App während der Saat setzt, wird daher
//  GEMERKT und die System-Sitzung sofort wiederhergestellt ; am Ende gilt das
//  zuletzt gesetzte Profil. Der Preis, ausgesprochen : was die Oberfläche in
//  diesen Sekunden schreibt, schreibt sie ohne Profil — nur in der Demo.
// ============================================================
import { setVerlaufAkteur, verlaufAkteur, aufAkteur } from "../verlauf.js";

export const SAAT_AKTEUR = Object.freeze({ name: "Demo-Saat", rolle: "System" });

/** Spielt `fn` als System-Sitzung und setzt danach das aktive Profil zurück. */
export async function alsSaatSitzung(fn) {
  let nachher = verlaufAkteur();
  setVerlaufAkteur(SAAT_AKTEUR);
  // Ein Akteur mit Profil, gesetzt während der Saat : merken, Saat behalten.
  // SAAT_AKTEUR hat keinen Profil-Code — setVerlaufAkteur ruft die Hörer
  // dafür nicht, es gibt also keine Schleife.
  const weg = aufAkteur((a) => { nachher = a; setVerlaufAkteur(SAAT_AKTEUR); });
  try {
    return await fn();
  } finally {
    weg();
    setVerlaufAkteur(nachher);
  }
}
