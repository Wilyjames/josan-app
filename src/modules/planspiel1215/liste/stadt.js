// ============================================================
//  FENÊTRE P · H6 (clé planspiel:liste_1218) — ce que la vue Liste prend dans la ville DÉJÀ chargée (window.PL_APP, PL, PL_SEITE),
//  et l'ouverture d'une ligne comme un clic dans la ville. Rien n'est relu, aucun réseau.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ABLAUF_OHNE_PFAD_SCHALTER = "fix:planspiel_ablauf_ohne_pfad_1220";   // = lesen/innen/_innen.js ; le banc vérifie l'égalité
export const ABLAUF_INNEN_SCHALTER = "planspiel:ablauf_innen_1218";   // = lesen/innen/ablauf.js (PLANSPIEL-2) ; le banc vérifie l'égalité
const versuch = (f, sonst) => { try { return f(); } catch { return sonst; } };

const uhr = (iso) => {
  if (typeof iso !== "string" || !iso) return null;
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return null;
  try { return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(d); } catch { return null; }
};

/** Ce que l'hôte a déjà, lu dans la ville en cours (window.PL_APP, window.PL, window.PL_SEITE). Rien n'est relu. */
export function ausDerStadt(w = typeof window !== "undefined" ? window : {}, an = schalterAn) {
  const app = w.PL_APP || {}, PL = w.PL || {}, S = w.PL_SEITE || null;
  const kw = versuch(() => (typeof PL.bauWoche === "function" ? PL.bauWoche() : null), null);
  const elemente = versuch(() => (typeof PL.ids === "function" ? PL.ids() : null), null);
  const spielt = versuch(() => !!(S && typeof S.stand === "function" && S.stand().spielt), false);
  const lesen = app.lesen || {};
  const q = app._q && typeof app._q === "object" ? app._q : {};
  return {
    quellen: { baustellen: app.baustellen || null, kw, ablaeufe: lesen.ablaeufe || null, signale: lesen.signale || null, elemente,
      ablaufInnenAn: versuch(() => an(ABLAUF_INNEN_SCHALTER) === true, false),
      ...(versuch(() => an(ABLAUF_OHNE_PFAD_SCHALTER) === true, false) ? { ablaufOhnePfadAn: true } : {}),   // fix:planspiel_ablauf_ohne_pfad_1220 (AUS : la même entrée)
      dossiers: q.dossiers || null, ereignisStarts: q.ereignisStarts || null,
      namen: (id) => { try { const i = typeof PL.info === "function" ? PL.info(id) : null; return i && i.name ? i.name : null; } catch { return null; } },
      ...(typeof app.ablaufInnen === "function" ? { ablaufInnen: app.ablaufInnen } : {}), ...(app.selbst ? { selbst: app.selbst } : {}) },
    heute: typeof app._heute === "string" ? app._heute : null,
    modus: spielt ? "spiel" : "echt",
    stand: uhr(app.gelesenAm || (app.baustellen && app.baustellen.gelesenAm) || null),
  };
}

/** Ouvre ce qu'ouvre un clic dans la ville : l'intérieur, sinon la fiche. */
export function inDerStadtOeffnen(id, w = typeof window !== "undefined" ? window : {}) {
  const S = w.PL_SEITE; if (!S || !id) return false;
  try { if (typeof S.innen === "function" && S.innen(id)) return true; } catch { /* la fiche d'hier */ }
  try { if (typeof S.oeffne === "function") { S.oeffne(id); return true; } } catch { return false; }
  return false;
}

/** Choisit la KW dans la ville (son curseur, PL.bauWoche) : la ville repeint, aucune lecture. Sans ville : rien. */
export function kwInDerStadt(montag, w = typeof window !== "undefined" ? window : {}) {
  const PL = w.PL; if (!PL || typeof PL.bauWoche !== "function" || typeof montag !== "string" || !montag) return false;
  try { PL.bauWoche(montag); return true; } catch { return false; }
}
