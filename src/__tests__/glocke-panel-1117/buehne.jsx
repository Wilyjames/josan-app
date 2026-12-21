// HOTFIX CLOCHE (17.11.2026) — scène du banc : le VRAI NotificationCenter, dans un panneau
// de la forme que monte NotificationBell (clé EIN : `.nbell-panel[data-gl2]`, portail sur <body>,
// clé posée par le lecteur pur lib/schalterKarte.js), avec les cartes de la capture du propriétaire (kritisch, 10 jours,
// « Zur Kenntnis genommen » + « Öffnen » + « Erinnerung »). Chargée dans la page par le banc.
import { createRoot } from "react-dom/client";
import NotificationCenter from "../../modules/notifications/components/NotificationCenter.jsx";
import { GLOCKE_PANEL_SCHALTER } from "../../modules/notifications/components/glockePanelLage.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const tage = (n) => new Date(Date.now() - n * 864e5).toISOString();
export const LISTE = [
  { id: "k1", typ: "hinweis_dokument", prioritaet: "kritisch", titel: "Unterweisung ArbSchG", an: "dispo",
    text: "Unterweisung für das Team ist abgelaufen — bitte bestätigen, dass sie neu geplant ist.",
    created_at: tage(10), ziel: { view: "stammdaten" } },
  { id: "w1", typ: "info", prioritaet: "wichtig", titel: "Fahrzeug-Check", an: "dispo",
    text: "Der TÜV für ein Fahrzeug läuft in 14 Tagen ab.", created_at: tage(2), ziel: { view: "fuhrpark" } },
  { id: "i1", typ: "info", prioritaet: "info", titel: "Wochenplan", an: "dispo",
    text: "Aus dem Wochenplan abgeleitet: 11 Leistungsnachweise.", created_at: tage(1), gelesen_am: tage(1) },
];

export function zeigen(neu = true) {
  schalterLeserSetzen(neu ? () => ({ [GLOCKE_PANEL_SCHALTER]: "an" }) : null);
  const d = document.createElement("div");
  d.className = "nbell-panel";
  if (neu) d.setAttribute("data-gl2", "");
  d.setAttribute("data-anker", "buehne-panel");
  d.style.setProperty("--gl2-top", "70px");
  document.body.appendChild(d);
  createRoot(d).render(
    <NotificationCenter list={LISTE} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />);
  return true;
}
