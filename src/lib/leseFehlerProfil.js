// ============================================================
//  HOTFIX 10.11.2026 (le propriétaire, Prod, Telefon) — DAS BAND « QUELLE FEHLT »
//  URTEILT ERST MIT EINEM PROFIL.
//
//  Gemessen an der Aufnahme (10.11, ~13:12, Prod a75f260c66) : auf « Profil
//  wählen » nannte das Band genau die ersten zwölf Schlüssel der Startwelle
//  (ladeplan.js#BOOT_ZUSTAND : Anträge … Nachweise & Qualifikationen) — zwei
//  Durchgänge der Einzel-Lesefile (storage.js#sGetViele, EINZELN_PARALLEL = 6),
//  nachdem die gebündelte Lesung gefallen war. Diese Lesungen laufen VOR der
//  Profilwahl (die Profilwahl wartet auf ihre Daten), und auf der Profilwahl
//  liest nichts sie neu : der Ausfall blieb stehen, als wäre er eine Panne.
//
//  Hier wird nur VERDRAHTET (leseFehler.js darf verlauf.js nicht importieren :
//  verlauf → storage → leseFehler wäre ein Kreis) :
//   · `ohneProfil` : die App erwartet ein Profil (verlauf.js#akteurErwarten,
//     App.jsx beim Start) und der Akteur trägt noch keines ;
//   · ein Akteur mit Profil → leseFehler.js#leseFehlerProfilDa : die vorher
//     gefallenen Schlüssel werden neu gelesen ; was dann noch fällt, sagt das
//     Band — mit Profil wird jeder Ausfall gemeldet, wie vorher.
//  Geladen von components/OfflineLeiste.jsx (statisch in App.jsx, also vor
//  dem ersten Effekt der App).
// ============================================================
import { akteurWirdErwartet, verlaufAkteur, aufAkteur } from "./verlauf.js";
import { leseFehlerProfilFrageSetzen, leseFehlerProfilDa } from "./leseFehler.js";

/** true : die App wartet auf ein Profil, und es ist noch keines gewählt. */
export function ohneProfil() {
  try { return akteurWirdErwartet() && !((verlaufAkteur() || {}).drole); } catch { return false; }
}

leseFehlerProfilFrageSetzen(ohneProfil);
aufAkteur(() => { leseFehlerProfilDa().catch(() => { /* das Band bleibt, wie es ist */ }); });
