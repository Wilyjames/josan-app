// ============================================================
//  PLANSPIEL 1222 · K7 — LA RUE DES AUTOPILOTES : une maison par bâtiment « Autopilot · … » de la ville (ap.*). PUR.
//  Chaque maison dit ses 28 jours : exécuté, corrigé, pas réussi, en attente, et les niveaux proposés. Mêmes traces, mêmes règles que
//  le bâtiment lui-même (spuren.js, aufstieg.js) : les deux ne peuvent pas se contredire. Non lu = null, jamais 0.
// ============================================================
import { mehrzahl } from "../motor/_form.js";
import { spurenVon } from "./spuren.js";
import { aufstiegModell, seitAenderung } from "./aufstieg.js";
import { autopilotOrt } from "./schalter.js";

export const HAEUSER = Object.freeze(["ap.netz", "ap.plan", "ap.terrain", "ap.ln", "ap.geld", "ap.res", "ap.verw", "ap.komm"]);
export const FENSTER = 12;   // fenêtres d'une maison : une allumée par action exécutée, au plus douze (le nombre est écrit dessous)

/** → { haeuser: [{ id, titel, getan, korrigiert, fehler, wartet, hoch, runter, teil, zustand, satz }], ohneHaus } */
export function strasseModell(q = {}, { jetzt } = {}) {
  const seit = seitAenderung(q, { jetzt });
  const haeuser = HAEUSER.map((id) => {
    const ort = autopilotOrt(id), S = spurenVon(q, { jetzt, bereich: ort.bereich }), A = aufstiegModell(q.autonomie, { bereich: ort.bereich, seit }), titel = ort.titel.replace(/^Autopilot /, "");
    const n = (f) => (S.spuren ? S.spuren.filter(f).length : null);
    const h = { id, titel, getan: n((s) => s.art === "getan"), korrigiert: n((s) => s.art === "korrigiert"), fehler: n((s) => s.art === "fehler" || s.art === "steckt"), wartet: n((s) => s.art === "wartet" || s.art === "offen"),
      hoch: A.gelesen ? A.zahl.hoch : null, runter: A.gelesen ? A.zahl.runter : null, teil: !!S.spuren && S.nichtGelesen.length > 0 };
    const etwas = !!(h.getan || h.korrigiert || h.fehler || h.wartet); if (h.teil && !etwas) for (const k of ["getan", "korrigiert", "fehler", "wartet"]) h[k] = null;   // une source manque et rien trouvé : « nicht gelesen », jamais 0
    h.zustand = h.getan == null ? "unbekannt" : h.fehler ? "fehler" : h.korrigiert ? "korrigiert" : h.getan ? "getan" : "ruhig";
    h.zeilen = h.getan == null ? ["nicht gelesen"] : [h.teil && !h.getan ? null : `${h.teil ? "mindestens " : ""}${h.getan} ausgeführt`, h.fehler ? `${h.fehler} nicht gelungen` : null, h.korrigiert ? `${h.korrigiert} korrigiert` : null, h.wartet ? `${h.wartet} ${h.wartet === 1 ? "wartet" : "warten"}` : null, h.teil ? "nur zum Teil gelesen" : null].filter(Boolean);
    h.stufe = ort.bereich === "geld" ? "Stufen bleiben fest" : h.hoch ? `${mehrzahl(h.hoch, "Stufe höher", "Stufen höher")} möglich` : h.runter ? `${mehrzahl(h.runter, "Stufe tiefer", "Stufen tiefer")} ratsam` : null;
    h.satz = `${ort.titel}: ${[...h.zeilen, h.stufe].filter(Boolean).join(", ")}`;
    return h;
  });
  const alle = spurenVon(q, { jetzt }).spuren, eigene = new Set(HAEUSER.map((id) => autopilotOrt(id).bereich));
  return { haeuser, ohneHaus: alle ? alle.filter((s) => s.art === "getan" && !eigene.has(s.bereich)).length : null };
}
