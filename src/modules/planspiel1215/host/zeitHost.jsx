// ============================================================
//  PLANSPIEL 1215 · ZEIT 1218 (clé planspiel:zeit_1218) — l'hôte du Zeitregler de la ville. Chargé par import() depuis
//  appDaten.jsx, seulement clé AN (zeitAn) : clé AUS, ce module n'est jamais chargé, rien n'est posé.
//   · à chaque lecture (première, relecture ciblée du pouls, « Ja ») : garde les champs de « Jetzt » tels que appDatenLaden
//     vient de les lire, puis repose la semaine choisie (host/zeit.js) ;
//   · une autre semaine : les MÊMES lecteurs (alleLesen, ficheLeser, projekteDerWoche, innenQuellen) sur la lecture du Leitstand
//     et le plan de la ville, la chaîne par la fonction du Leitstand pour cette semaine (ketteAus → zeitraum) ;
//   · monte la barre (ZeitLeiste.jsx : le Zeitregler du Leitstand + le bandeau) dans la place de la ville (PL.zeitPlatz) ;
//   · hors « Jetzt » : le Steuerpult sous la ville (section.ps-pult) est inerte — aucune écriture possible hors de « Jetzt ».
// ============================================================
import { createRoot } from "react-dom/client";
import { neuMalen } from "./neuMalen.js";
import { zeitAnwenden, zeitVonMontag, ZEIT_FELDER } from "./zeit.js";
import { ZeitLeiste, ZEIT_CSS } from "./ZeitLeiste.jsx";
import { alleLesen, ficheLeser } from "./leser.js";
import { projekteDerWoche } from "./quellenLeser.js";
import { innenMotorAn, innenQuellen } from "./innen.js";
import { lesezeit } from "./baustellenQuelle.js";

const STIL_ID = "ps1215-zeit";
const PULT_CSS = ".ps1215-tor .ps-pult[data-zeit-nur-lesen]{opacity:.5;filter:saturate(.4)}";

/** « 18.12. 21:40 » (Europe/Berlin), l'heure de lecture du Leitstand ; illisible : null (« Stand nicht gelesen »). */
export function standText(iso) {
  try {
    const d = new Date(iso);
    if (!iso || !Number.isFinite(d.getTime())) return null;
    return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Berlin" }).format(d).replace(",", "");
  } catch { return null; }
}

function stilSetzen() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return;
  const s = document.createElement("style"); s.id = STIL_ID; s.textContent = ZEIT_CSS + PULT_CSS; document.head.appendChild(s);
}

/** Hors « Jetzt » : le Steuerpult (PUPITRE 1217) ne reçoit ni clic ni focus ; « Jetzt » : rendu tel quel. */
export function pultSperren(an, doc = typeof document !== "undefined" ? document : null) {
  if (!doc) return;
  try {
    doc.querySelectorAll(".ps1215-tor .ps-pult").forEach((p) => {
      if (an) { p.setAttribute("inert", ""); p.setAttribute("data-zeit-nur-lesen", "1"); }
      else if (p.hasAttribute("data-zeit-nur-lesen")) { p.removeAttribute("inert"); p.removeAttribute("data-zeit-nur-lesen"); }
    });
  } catch { /* pas de pupitre */ }
}

/**
 * Pose le Zeitregler sur `app` (PL_APP) après une lecture. `lesenFiche` : le lecteur O7 déjà chargé par appDatenLaden.
 * Pose app.zeit (la lage), app.zeitSetzen(wert), app.zeitMontag(montag) ; rend app.zeit.
 */
export function zeitBauen(app, { profil, heute, lesenFiche = null, wurzelBauen = createRoot, malen = neuMalen } = {}) {
  app._jetzt = Object.fromEntries(ZEIT_FELDER.map((k) => [k, app[k]]));   // « Jetzt » : ce qui vient d'être lu
  const ableiten = (qz, zeitraum) => {
    let projekte = null; try { projekte = projekteDerWoche(qz.leitstand || null, heute, zeitraum); } catch { projekte = null; }
    let innenQ = null;
    if (innenMotorAn()) { const st = qz.innenStamm || {}; try { innenQ = innenQuellen(qz, { stammdatenMitarbeiter: st.mitarbeiter || null, baustellenNamen: st.carnet || null }); } catch { innenQ = null; } }
    return { lesen: alleLesen(qz, { profil, heute, zeitraum }), fiche: ficheLeser(lesenFiche, qz, { profil, heute, zeitraum }), projekte, _innenQ: innenQ };
  };
  const zeigen = () => {
    if (typeof window === "undefined") return;
    stilSetzen();
    pultSperren(!!(app.zeit && app.zeit.jetzt === false));
    let platz = null; try { platz = window.PL && typeof window.PL.zeitPlatz === "function" ? window.PL.zeitPlatz() : null; } catch { platz = null; }
    if (!platz) return;
    if (!app._zeitWurzel || app._zeitPlatz !== platz) {
      try { if (app._zeitWurzel) app._zeitWurzel.unmount(); } catch { /* déjà démonté */ }
      app._zeitWurzel = wurzelBauen(platz); app._zeitPlatz = platz;
    }
    const stand = standText(lesezeit((app._q && app._q.leitstand) || null));
    try { app._zeitWurzel.render(<ZeitLeiste lage={app.zeit} heute={heute} setzen={app.zeitSetzen} stand={stand} tempo={"tempo" in app ? () => { if (window.PL && typeof window.PL.tempoOeffnen === "function") window.PL.tempoOeffnen(); } : null} />); } catch (e) { console.error(e); }
  };
  app.zeitSetzen = (wert) => {
    zeitAnwenden(app, wert, { heute, jetztFelder: app._jetzt, ableiten });
    zeigen();
    try { if (window.PL && typeof window.PL.zeitGesetzt === "function") window.PL.zeitGesetzt(app.zeit); } catch { /* ville quittée */ }
    // H5 (un seul curseur de KW) : l'intérieur ouvert suit la semaine — sa KW devient celle de la ville et il se relit au MÊME niveau
    // (app.innen.neu : la pile reste, la réponse d'avant est ignorée par la couche si elle arrive après)
    if (app._innenSchicht && app.innen && typeof app.innen.neu === "function") { if (app.zeit && app.zeit.montag) app._innenKw = app.zeit.montag; try { app.innen.neu(); } catch { /* couche fermée */ } }
    // FIL 1218 · E3 : le journal « Seit deinem letzten Blick » suit la semaine — hors « Jetzt », le Verlauf (lu pour maintenant) n'est
    // pas passé : « Verlauf nicht gelesen » (CV:937) ; en « Jetzt », le journal revient (clé AUS : app._seitZeigen n'existe pas)
    if (app._seit && typeof app._seitZeigen === "function") { try { app._seitZeigen(); } catch { /* ville quittée */ } }
    malen();
    return app.zeit;
  };
  app.zeitMontag = (montag) => app.zeitSetzen(montag ? zeitVonMontag(montag, heute) : null);
  zeitAnwenden(app, app.zeit ? app.zeit.wert : null, { heute, jetztFelder: app._jetzt, ableiten });   // la semaine gardée d'une lecture à l'autre
  zeigen();
  return app.zeit;
}
