// ============================================================
//  JOSAN VOLL · VORAUSBLICK (Z1, 13.12.2026) — clé `josan:voll_handeln_1213`.
//  Le domaine « Was droht, was kommt » (zwilling_vorausblick) se disait « nur teilweise gemessen » : la prévision des
//  4 semaines (bedarfsprognose) ne recevait ni les documents du personnel, ni leurs types, ni les Schulungen, alors
//  que l'app les lit déjà (verwaltungRepository.uebersicht, la même lecture que la carte « Vorausblick » de la Lage).
//  Ici, sous la clé : ces trois sources passent à la prévision, la pièce qui expire AVANT une Schicht planifiée est
//  comptée (ablaufVorschau, comme la carte de la Lage), et ce qui manque encore est NOMMÉ au lieu de « teilweise ».
//  Les pièces « medizinisch » ne passent jamais (même règle que la source r_verwaltung) : aucune donnée de santé.
//  Pur : lit `welt.wissen.zVorausblickVoll` (modules/assistent/wissen/quellen-zwilling.js), n'écrit rien.
// ============================================================
import { vollHandelnAn } from "./vollHandeln.js";
import { ablaufVorschau } from "../../vorschauAblauf.js";
import { ablaufGegenPlan } from "../../../modules/zwillingRegler/etape6/vorausblick.js";

export const VORAUSBLICK_QUELLE = "zVorausblickVoll";
export const QUELLE_TEXT = Object.freeze({ weeks: "Wochenplan", maDokumente: "Dokumente", qualis: "Nachweise", antraege: "Anträge",
  schulungen: "Schulungen", verf: "Verfügbarkeit", stammdaten: "Stammdaten" });

/** Ce que la prévision reçoit en plus, sous la clé ; `{}` (rien) AUS ou si la source n'est pas lue. */
export function vorausblickZusatz(welt) {
  if (!vollHandelnAn()) return {};
  const q = welt && welt.wissen ? welt.wissen[VORAUSBLICK_QUELLE] : null;
  if (!q || typeof q !== "object") return {};
  return {
    ...(Array.isArray(q.maDokumente) && Array.isArray(q.dokumentTypen) ? { maDokumente: q.maDokumente, dokumentTypen: q.dokumentTypen, ...(q.maFunktionen ? { maFunktionen: q.maFunktionen } : {}) } : {}),
    ...(Array.isArray(q.schulungen) ? { schulungen: q.schulungen } : {}),
  };
}

/** La phrase de limite, sous la clé : les sources encore absentes, par leur nom. `null` AUS (la phrase d'hier reste). */
export function teilweiseText(abdeckung) {
  if (!vollHandelnAn() || !abdeckung || abdeckung.stand !== "teilweise") return null;
  const f = Array.isArray(abdeckung.fehlend) ? abdeckung.fehlend.map((x) => QUELLE_TEXT[x] || x) : [];
  return f.length ? `Die Vorschau rechnet ohne: ${f.join(", ")} (auf diesem Gerät nicht geladen oder nicht in deinem Bereich).` : null;
}

/** Les Schichten déjà planifiées qu'une pièce expirée toucherait (nombre seulement, sans nom de pièce ni de personne). */
export function ablaufZeile(welt) {
  if (!vollHandelnAn()) return null;
  const z = vorausblickZusatz(welt);
  const data = welt && welt.data;
  if (!z.maDokumente || !data || !Array.isArray(data.weeks)) return null;
  let r;
  try {
    r = ablaufGegenPlan(ablaufVorschau({ weeks: data.weeks, sd: data.stammdaten || null, maDokumente: z.maDokumente, dokumentTypen: z.dokumentTypen,
      maFunktionen: (welt.maFunktionen) || null, qualis: Array.isArray(welt.qualis) ? welt.qualis : null, jetzt: (welt && welt.jetzt) || new Date() }));
  } catch { return null; }
  if (!r || r.stand !== "gemessen") return null;
  return r.schichten
    ? { text: `Vor geplanten Schichten laufen Nachweise ab: ${r.schichten} ${r.schichten === 1 ? "Schicht ist" : "Schichten sind"} betroffen`, ziel: { view: "dokumente" } }
    : { text: "Kein Nachweis läuft vor einer geplanten Schicht ab.", ziel: { view: "dokumente" } };
}
