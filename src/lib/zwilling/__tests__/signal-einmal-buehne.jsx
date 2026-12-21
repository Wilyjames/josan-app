// NETZ · LOT T3 (M10-A6, 04.12) — scène du banc visuel signal-einmal-1204-browser : le VRAI NotificationCenter, dans le
// panneau que monte NotificationBell, avec la liste d'UNE personne telle que la Glocke la rend sous netz:signal_einmal_1204
// AN, c'est-à-dire passée par `einmalFalten` (le chemin exact de `list(who)`). DONNÉES INVENTÉES (aucun véhicule, salarié
// ni chantier réel). Chargée dans la page par le banc ; n'entre dans aucun paquet de l'app.
import { createRoot } from "react-dom/client";
import NotificationCenter from "../../../modules/notifications/components/NotificationCenter.jsx";
import { GLOCKE_PANEL_SCHALTER } from "../../../modules/notifications/components/glockePanelLage.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { einmalFalten, SIGNAL_EINMAL_SCHALTER } from "../signalEinmal.js";

const vor = (stunden) => new Date(Date.now() - stunden * 36e5).toISOString();
/** La boîte du Fuhrpark, brute : le même fait arrive par deux adresses et deux paliers (c'est ce que le lot replie) ;
 *  le refus de Tankanfrage pour TÜV reste un fait à part (décision M10 n° 73). */
export const ROH = [
  { id: "fz-tuev-anfrage:fz-t3-1", typ: "fahrzeug_tuev", prioritaet: "kritisch", an: "dispo:fuhrpark", created_at: vor(2),
    titel: "Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen", text: "T3-AB 100 — bitte TÜV-Termin vereinbaren.", ziel: { view: "fuhrpark" } },
  { id: "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark", typ: "fz_tuev", prioritaet: "wichtig", an: "dispo:fuhrpark", created_at: vor(26),
    titel: "TÜV-Termin planen", text: "T3-AB 100 — TÜV läuft in 30 Tagen ab (31.01.2027).", ziel: { view: "fuhrpark" } },
  { id: "fz-tuev:fz-t3-1:2027-01-31:30:dispo", typ: "fz_tuev", prioritaet: "wichtig", an: "dispo", created_at: vor(26),
    titel: "TÜV-Termin planen", text: "T3-AB 100 — TÜV läuft in 30 Tagen ab (31.01.2027).", ziel: { view: "fuhrpark" } },
  { id: "ks-beleg-mahnung:bel-t3-1:7", typ: "tankbeleg_mahnung", prioritaet: "wichtig", an: "dispo:fuhrpark", created_at: vor(5),
    titel: "Tankbeleg fehlt seit 7 Tagen", text: "Beleg zu 40 € fehlt (Tankstelle Nord).", ziel: { view: "kraftstoff" } },
  { id: "ks-beleg-mahnung:bel-t3-1:3", typ: "tankbeleg_mahnung", prioritaet: "info", an: "dispo:fuhrpark", created_at: vor(96),
    titel: "Tankbeleg fehlt seit 3 Tagen", text: "Beleg zu 40 € fehlt (Tankstelle Nord).", gelesen_am: vor(90), ziel: { view: "kraftstoff" } },
  { id: "fz-tuev:fz-t3-2:2027-02-28:60:dispo:fuhrpark", typ: "fz_tuev", prioritaet: "info", an: "dispo:fuhrpark", created_at: vor(30),
    titel: "TÜV-Termin planen", text: "T3-AB 200 — TÜV läuft in 60 Tagen ab (28.02.2027).", ziel: { view: "fuhrpark" } },
  { id: "t3-nachricht-1", typ: "nachricht", prioritaet: "info", an: "dispo:fuhrpark", created_at: vor(3),
    titel: "Hinweis", text: "Bitte den Hof bis Freitag freihalten." },
];

/** an = la clé T3 ; panel = glocke:panel_v2 ; prod = les clés d'en-tête de la prod (PORTE-VISUELLE-1204). */
export function zeigen({ an = true, panel = true } = {}) {
  const karte = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an" };
  if (an) karte[SIGNAL_EINMAL_SCHALTER] = "an";
  if (panel) karte[GLOCKE_PANEL_SCHALTER] = "an";
  schalterLeserSetzen(() => karte);
  const liste = an ? einmalFalten(ROH) : ROH;
  const d = document.createElement("div");
  d.className = "nbell-panel";
  if (panel) d.setAttribute("data-gl2", "");
  d.setAttribute("data-anker", "buehne-panel");
  d.style.setProperty("--gl2-top", "70px");
  document.body.appendChild(d);
  createRoot(d).render(<NotificationCenter list={liste} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />);
  return liste.length;
}
