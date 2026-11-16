// ============================================================
//  r33 · Etappe 3 (Koordination, Entscheid a) — DIE ZUGANGSLISTE, NUR LESEND.
//
//  Inhaber 3.2 : QM sieht alle Menüs nur lesend. Im Staging bekam QM von
//  `admin-accounts` 403, weil die Edge-Funktion die Liste nur Administrator /
//  Geschäftsführung (und der Verwaltung für ihre Einladungen) gab.
//  Entscheid : die LESENDE Aktion `list` öffnet sich über das bestehende Recht
//  `ansicht.diagnose` (System-Health liest dieselbe Liste ; Administrator und
//  QM tragen es) — NICHT über `ansicht.konto`, das jedes Dispo-Profil trägt.
//  Kein neues Recht. Alle schreibenden Aktionen bleiben 403 (Edge-Funktion),
//  und der Schirm zeigt dafür keine Knöpfe.
// ============================================================
import { hatRecht } from "../../lib/rechte.js";

/** Liest dieses Profil die Zugangsliste (ohne sie zu verwalten) ? */
export function darfZugaengeLesen(drole) {
  const d = String(drole || "").trim();
  return !!d && hatRecht("ansicht.diagnose", d, ["master"]);
}
