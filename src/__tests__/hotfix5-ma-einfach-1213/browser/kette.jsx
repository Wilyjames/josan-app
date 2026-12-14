// ============================================================
//  Z1 · HOTFIX 5 bis (13.12.2026) — SCÈNE « Dein Stand » = sa chaîne (concept ch. 6), états fixés, aucun réseau.
//  La VRAIE carte (DeinStandKetteKarte + maKette) dans la coque du MA (.maapp), sous la VRAIE feuille.
//  ?z=gut (tout prêt : une ligne) · ?z=voll (permis qui expire, pièce qui ferait perdre une Schicht, matériel à prendre,
//  2 à signer) · ?z=unbekannt (rien de lu : « noch nicht bekannt ») · ?z=fehlt (permis non hinterlegt + 2 à signer) · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { DeinStandKetteKarte } from "../../../modules/maHeute/components/DeinStand.jsx";
import { maKette } from "../../../modules/maHeute/maKette.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);

const SCHICHT = { datum: "2026-12-14", von: "07:00", ort: "Karlsruhe Gbf", duFaehrst: true };
export const WELTEN = {
  gut: { schicht: SCHICHT, fahrt: null, fahrzeug: { kennzeichen: "KA-JS 214" }, fuehrerschein: { status: "gueltig" },
    unterkunft: { name: "Pension Muster", bis: "2026-12-16" }, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 } },
  voll: { schicht: SCHICHT, fahrt: null, fahrzeug: { kennzeichen: "KA-JS 214" }, fuehrerschein: { status: "laeuft_ab", tage: 9 },
    unterkunft: { name: "Pension Muster", bis: "2026-12-16" }, material: [{ name: "Warnweste" }, { name: "Signalhorn", menge: 2 }],
    dokumente: { ablauf: [{ name: "Sehtest G25", bis: "2026-12-12", schichtTage: ["2026-12-14", "2026-12-15"] }], unterschreiben: 2, aushaenge: 1 } },
  unbekannt: { schicht: SCHICHT, fahrt: undefined, fahrzeug: undefined, fuehrerschein: undefined, unterkunft: undefined, material: undefined,
    dokumente: { ablauf: undefined, unterschreiben: undefined, aushaenge: undefined } },
  // Z1 13.12 : le permis non hinterlegt fait tomber la Fahrt → il passe avant la signature
  fehlt: { schicht: SCHICHT, fahrt: null, fahrzeug: { kennzeichen: "KA-JS 214" }, fuehrerschein: { status: "fehlt" },
    unterkunft: null, material: [], dokumente: { ablauf: [], unterschreiben: 2, aushaenge: 0 } },
};
const z = q.get("z") || "voll";
const jetzt = z === "gut" ? null : { verb: "Dokumente zur Unterschrift", zahl: 2, sub: "Leistungsnachweis BS-021 · Checkliste BS-014", tuer: () => {} };
createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="heute"><div className="mx-page">
    <DeinStandKetteKarte kette={maKette({ ...(WELTEN[z] || WELTEN.voll), heute: "2026-12-13" })} jetzt={jetzt} tueren={{ chat: () => {}, profil: () => {} }} />
  </div></div></div></div>);
setTimeout(() => { window.__bereit = true; }, 300);
