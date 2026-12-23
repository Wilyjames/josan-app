// ============================================================
//  PLANSPIEL · WIRTSCHAFT JE PROJEKT (compte 2, 22.12.2026, C2-PLAN-WIRTSCHAFT, M.7) — le jumeau économique dans la ville existante.
//  Clé planspiel:wirtschaft_1222, livrée AUS (fiche docs/schalter/planspiel-wirtschaft-1222.md).
//  Où : le bloc « Wirtschaft » sous l'intérieur des lieux Finanzen et Projekte et sous celui de chaque Baustelle (registre des pieds,
//  host/pied1221/wirtschaft.js), et dans leur fiche (docs/planspiel-1215/plan/p9-wirtschaft.js → PL_APP.wirtschaft.montieren).
//  Ce fichier est la PORTE : la clé, les lieux, le droit aux montants. Lecture, calcul et écran (wirtschaftLesen1222.js,
//  wirtschaftModell1222.js, Wirtschaft1222.jsx) sont chargés par import() à la première ouverture, clé AN seulement.
//  Droit : la règle existante v2/ziel/rahmen.js#betraegeFuer avec la porte sonder.gewinn_sehen (repli : Geschäftsführung, Admin).
//  Sans ce droit, RIEN n'est lu. Rien n'est jamais écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { bauName, innenEintrag } from "./innen.js";

export const WIRTSCHAFT_SCHALTER = "planspiel:wirtschaft_1222";
export const wirtschaftAn = (an = schalterAn) => { try { return an(WIRTSCHAFT_SCHALTER) === true; } catch { return false; } };
/** « Weg des Geldes » et « Geplant und erreicht » : une clé à eux (23.12.2026), livrée AUS ; ils demandent aussi celle de la Wirtschaft. */
export const GELDWEG_SCHALTER = "planspiel:geldweg_1223";
export const geldwegAn = (an = schalterAn) => { try { return wirtschaftAn(an) && an(GELDWEG_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Le lieu d'un élément de la ville : { ort: "finanzen" | "projekte" | "baustelle", id } ; null = pas un lieu de la Wirtschaft.
 *  Finanzen et Projekte : la table unique des intérieurs (zuordnung.gen.json), les bâtiments seulement (ni les Abläufe, ni les repères de mesure posés dessus). */
export function wirtschaftOrt(id) {
  const s = txt(id);
  if (/^bau\./.test(s)) return s === "bau.ohne-name" ? null : { ort: "baustelle", id: s };
  if (!s || /^(abl|kette|dossier|hand|as|beobachter|frische|soll|totzeit|verh|stoer|weiche|ev)\./.test(s)) return null;
  let e; try { e = innenEintrag(s, undefined, () => false); } catch { e = null; }
  return e && e.art === "innen" && (e.domaene === "finanzen" || e.domaene === "projekte") ? { ort: e.domaene, id: s } : null;
}

/** Les props relues à chaque rendu : le profil de la ville et le nom de la Baustelle (celui de sa maison). */
export function wirtschaftProps(app, ort) {
  const o = ort || {};
  return { ort: o.ort || null, name: o.ort === "baustelle" ? bauName(o.id, app && app.baustellen) : null,
    profil: app && typeof app._profil === "string" ? app._profil : null, heute: app && typeof app._heute === "string" ? app._heute : null };
}

const LADEN = () => Promise.all([import("react"), import("react-dom/client"), import("./Wirtschaft1222.jsx")])
  .then(([R, D, W]) => ({ createElement: R.createElement, createRoot: D.createRoot, Ansicht: W.Wirtschaft }));

/** Pose sur PL_APP l'accesseur NON énumérable `wirtschaft` (clé AN seulement ; AUS : rien, l'app d'hier). `laden` : bancs. */
export function wirtschaftAnlegen(app, { an = wirtschaftAn, laden = LADEN } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "wirtschaft")) return app;
  if (!an()) return app;
  const kasten = new Map();   // lieu → { div, w } : la fiche redessinée (relecture de la ville) reprend le même bloc, la saisie d'une simulation reste
  Object.defineProperty(app, "wirtschaft", { enumerable: false, configurable: true, value: Object.freeze({
    ort: wirtschaftOrt,
    /** Monte le bloc dans l'emplacement que la fiche a posé ; un lieu quitté est démonté au montage suivant. */
    async montieren(el, id) {
      const ort = wirtschaftOrt(id); if (!el || !ort || el.firstChild) return false;
      let L; try { L = await laden(); } catch { return false; }
      if (!el.isConnected || el.firstChild) return false;
      let k = kasten.get(ort.id);
      if (!k) { const div = el.ownerDocument.createElement("div"); k = { div, w: L.createRoot(div) }; kasten.set(ort.id, k); }
      el.appendChild(k.div);
      for (const [i, x] of kasten) if (!x.div.isConnected) { kasten.delete(i); x.w.unmount(); }
      k.w.render(L.createElement(L.Ansicht, wirtschaftProps(app, ort)));
      return true;
    },
  }) });
  return app;
}
