// ============================================================
//  13.11.2026 · TRAIN 37 — DIE GNADE FÜR VORÜBERGEHENDE LESEAUSFÄLLE
//  (lib/leseFehler.js, Schalter read_from["lesen:fehler_gnade"], AUS).
//
//  Hier wird nur VERDRAHTET (leseFehler.js darf backendFlag.js nicht
//  importieren : backendFlag → storage → leseFehler wäre ein Kreis) :
//   · der Schalter : `schalterAn("lesen:fehler_gnade")` — AUS (absent oder
//     jeder andere Wert) = alles wie vorher ;
//   · die Wecker : Seite wieder sichtbar (visibilitychange, pageshow) und Netz
//     zurück (online) → die Schlüssel in Gnade werden sofort neu gelesen.
//     Ohne Schlüssel in Gnade (also immer, wenn AUS) tun sie nichts.
//   · 23.12.2026, ohne Schalter : Netz zurück → auch die Schlüssel, die schon im
//     Band stehen, werden sofort neu gelesen (leseFehlerNetzZurueck).
//  Geladen von components/OfflineLeiste.jsx (statisch in App.jsx).
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { leseFehlerGnadeFrageSetzen, leseFehlerGnadeWecken, leseFehlerNetzZurueck, GNADE_SCHALTER } from "./leseFehler.js";

export const gnadeSchalterAn = () => { try { return schalterAn(GNADE_SCHALTER); } catch { return false; } };
leseFehlerGnadeFrageSetzen(gnadeSchalterAn);

const wecken = () => { leseFehlerGnadeWecken().catch(() => { /* das Band entscheidet beim nächsten Mal */ }); };
try {
  if (typeof document !== "undefined" && typeof document.addEventListener === "function")
    document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "hidden") wecken(); });
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("online", () => { wecken(); leseFehlerNetzZurueck().catch(() => { /* das Band bleibt stehen */ }); });   // 23.12 : auch was schon im Band steht
    window.addEventListener("pageshow", wecken);
  }
} catch { /* hors navigateur */ }
