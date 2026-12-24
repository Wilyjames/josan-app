// ============================================================
//  S5-LAGE · 24.12.2026 — DIE KETTE LIEST, WÄHREND DIE APP SICH NOCH AUFBAUT (clé josan:zwilling_eins_1223 ; die Prüfung steht in leitstandVorab).
//  Nur wenn die Öffnung auf die Lage führt, einmal je Öffnung, für den Posten, den das Tor gerade gelesen hat (oeffnungVorab.js). Der Server urteilt über jede Lesung.
//  Wird danach ein anderer Posten gewählt, dient diese Lesung niemandem : der Bildschirm macht seine eigene. Hier wird nichts gezeigt.
// ============================================================
import { aufAkteur } from "../../../lib/verlauf.js";
import { berlinTag } from "../../../lib/dates.js";
import { startAnsicht } from "../../../lib/roles.js";
import { GLOBAL_DEMO_KEY } from "../../demo/global.js";
import { sGetStand } from "../../../lib/storage.js";
import { TOR } from "../../../lib/oeffnungVorab.js";
import { leitstandVorab } from "./laden.js";

/** Diese Öffnung führt auf die Lage : ihre Adresse, oder der Start (main.jsx führt jeden Start auf „/“) für einen Posten, dessen Startseite sie ist. */
export function fuehrtZurLage(drole, l = typeof location === "undefined" ? null : location) {
  if (!l || /[?&]ort=/.test(l.search || "")) return false;
  return /^\/lage\/?$/.test(l.pathname) || (/^\/?$/.test(l.pathname) && startAnsicht(drole) === "lage");
}
/** Wahr nur, wenn die Vorführwelt gelesen UND aus ist. */
export const echteWelt = async () => { const r = await sGetStand(GLOBAL_DEMO_KEY, null); return !!r && !r.gefallen && !(r.wert && r.wert.aktiv); };
/** `echt` : die Vorführwelt für alle wird VOR allem anderen gelesen (App.jsx) ; ist sie an oder nicht gelesen, liest nur der Bildschirm. */
export function vorabStarten({ hier = fuehrtZurLage, vorab = leitstandVorab, akteur = aufAkteur, poste = () => TOR.drole, echt = echteWelt, tag = () => berlinTag(new Date()) } = {}) {
  let von = "";
  const los = (d) => {
    if (!d || von || !hier(d)) return null; von = d;
    return Promise.resolve().then(echt).then((ja) => (ja === true ? vorab(tag(), d) : null)).catch(() => null);
  };
  los(poste());
  return akteur((a) => { los(a && a.drole); });
}
if (typeof window !== "undefined") vorabStarten();
