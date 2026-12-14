// ============================================================
//  DOK · 14.12.2026 — SCÈNE « Mein digitaler Zwilling » du MA (clé ma:mein_zwilling_sichtbar_1214), états fixés, aucun réseau.
//  La VRAIE carte (DeinStandKetteKarte + maKette) dans la coque du MA (.maapp). Données inventées.
//  ?z=ohne (aucune Schicht) · ?z=morgen (Schicht demain, tout prêt) · ?z=ablauf (pièce qui expire, Schicht perdue) ·
//  ?z=offen (tout prêt mais une tâche ouverte) · ?aus=1 (clé éteinte : la carte d'aujourd'hui) · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { DeinStandKetteKarte } from "../../../modules/maHeute/components/DeinStand.jsx";
import { maKette } from "../../../modules/maHeute/maKette.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);
const KARTE = q.get("aus") === "1" ? { "zwilling:ma_erweitert_1208": "an" } : { "zwilling:ma_erweitert_1208": "an", "ma:mein_zwilling_sichtbar_1214": "an" };
schalterLeserSetzen(() => KARTE);

const MORGEN = { datum: "2026-12-14", von: "06:30", ort: "Karlsruhe Gbf (erfunden)", duFaehrst: true };
const GUT = { schicht: MORGEN, fahrt: null, fahrzeug: { kennzeichen: "KA-JS 214" }, fuehrerschein: { status: "gueltig" },
  unterkunft: { name: "Pension Muster (erfunden)", bis: "2026-12-16" }, material: [{ name: "Warnweste" }], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 } };
const WELTEN = {
  ohne: { ...GUT, schicht: null, fahrzeug: null, unterkunft: null, material: [] },
  morgen: GUT,
  ablauf: { ...GUT, dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-12", schichtTage: ["2026-12-14", "2026-12-15"] }], unterschreiben: 0, aushaenge: 0 } },
  offen: GUT,
};
const z = q.get("z") || "morgen";
const jetzt = z === "offen" ? { verb: "Schichten bestätigen", zahl: 2, sub: "ab heute", tuer: () => {} } : null;
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute"><div className="mx-page">
    <DeinStandKetteKarte kette={maKette({ ...(WELTEN[z] || GUT), heute: "2026-12-13" })} jetzt={jetzt} tueren={{ chat: () => {}, profil: () => {} }} />
  </div></div></div></div>);
setTimeout(() => { window.__bereit = true; }, 300);
