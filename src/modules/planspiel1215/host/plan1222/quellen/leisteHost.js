// C2-PLAN-QUELLEN 1222 — pose la ligne « Quellen » sous la ville (chargé par import() depuis anlegen.js, clé AN seulement).
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QuellenLeiste } from "./leiste.jsx";

/** Pose la ligne sous la ville, une seule fois par place ; un onglet refermé puis rouvert (place neuve) démonte l'ancienne. */
export function leisteSetzen(app, { wurzel = createRoot } = {}) {
  const stadt = document.querySelector(".ps1215"), ort = stadt && stadt.parentNode;
  if (!ort) return false;
  const alt = app._quellenLeiste;
  if (alt && alt.el.parentNode === ort) return true;
  if (alt) { Promise.resolve().then(() => { try { alt.r.unmount(); } catch { /* déjà démontée */ } }); alt.el.remove(); }
  const el = document.createElement("div"); ort.appendChild(el);
  const r = wurzel(el); app._quellenLeiste = { el, r };
  r.render(h(QuellenLeiste, { app }));
  return true;
}
