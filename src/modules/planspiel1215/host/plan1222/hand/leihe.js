// ============================================================
//  24.12.2026 · T5, lot 6c (COORD, 20:15) — LE PLAN PRÊTÉ DEPUIS LA COQUE. « N'importe quel écran du bureau ouvert suffit. »
//  fenster.js ne reçoit le plan que dans « Mein digitaler Zwilling ». Ici la coque du bureau dépose ce qu'elle tient déjà, à chaque dessin et dans
//  toute vue : les semaines, la Stammdatei, updateWeek, les demandes, le jugement « darf eingeplant werden ». Des références, aucune copie, aucune lecture.
//  Seul un ordre que personne n'a sous les yeux s'en sert (zwillingNacht/ersatzTun.js). `leiheFuer(tag)` rend la fenêtre de SA semaine : l'écran de la
//  personne ne change pas de semaine (pas de `ziel` ici), et le jugement est celui de cette semaine-là (`darf.fuer`).
//  Clé zwilling:ersatz_stufe_1224 et zwilling:loest_alles_1224 éteintes : rien n'est gardé.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

const SCHALTER = "zwilling:ersatz_stufe_1224", LOEST = "zwilling:loest_alles_1224";   // LOEST (SMART-2) : les boutons « … einsetzen » du Zwilling, de Wily et de la Lage écrivent aussi depuis tout écran
let LEIHE = null, gestartet = false;
const anJa = (an) => { try { return an(SCHALTER) === true; } catch { return false; } };
const anLoest = (an) => { try { return an(LOEST) === true; } catch { return false; } };
/** Appelé par la coque à chaque dessin ; `null` quand elle s'en va (Abmelden). */
export function handFensterLeihen(f, an = schalterAn) {
  LEIHE = (anJa(an) || anLoest(an)) && f && typeof f === "object" ? f : null;
  if (LEIHE && anJa(an) && !gestartet && typeof window !== "undefined") { gestartet = true; import("../../../../zwillingNacht/glockeWeg.js").then((m) => m.raeumenStarten(() => { if (!LEIHE) gestartet = false; return LEIHE && LEIHE.weeks; })).catch(() => { gestartet = false; }); }   // lot 6d : la cloche « Ersatz jetzt entscheiden » se retire seule
}
const leute = (sd) => !!(sd && Array.isArray(sd.mitarbeiter) && sd.mitarbeiter.length);
/** La fenêtre pour la semaine `weekTag`, ou null : pas de coque, pas tout lu, semaine pas chargée. */
export function leiheFuer(weekTag, f = LEIHE) {
  if (!f || !leute(f.stammdaten) || !Array.isArray(f.weeks) || !Array.isArray(f.antraege) || typeof f.updateWeek !== "function" || typeof f.darf !== "function" || typeof f.darf.fuer !== "function") return null;
  const week = f.weeks.find((w) => w && w.tag === weekTag);
  return week ? { ...f, week, darf: f.week === week ? f.darf : f.darf.fuer(week), ziel: null } : null;
}
export const handLeihe = () => LEIHE;
