// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LE BRANCHEMENT DANS LA VILLE d'aujourd'hui : le bouton à côté de la semaine, le mode « Vorschau » commun
//  (leben/modus.js : un seul mode à la fois), la couche de la carte. Rien n'est remplacé. Idempotent.
// ============================================================
import { createRoot } from "react-dom/client";
import { modusStarten } from "../leben/modus.js";
import { PROGNOSE } from "./speicher.js";
import { kartenPlan, vorschauMaler } from "./karte.js";
import { Leiste } from "./Leiste.jsx";
import { PROGNOSE_CSS } from "./stil.js";
import { PROGNOSE_ORT } from "./schalter.js";

export function inDieStadt(app, { fenster = window, speicher = PROGNOSE } = {}) {
  const PL = fenster.PL, K = PL && PL.karte, dok = fenster.document, wurzel = fenster.PL_WURZEL || dok.querySelector(".ps1215");
  const pl = wurzel && wurzel.querySelector(".pl"), zeit = pl && pl.querySelector(".pl-kopf .pl-zeit");
  if (!K || typeof K.svg !== "function" || !K.svg() || !fenster.PL_SEITE || fenster.PL_BEREIT !== true || !pl) return null;
  if (!zeit || !zeit.firstChild) return null;   // l'hôte du Zeitregler vide sa place à son premier rendu : on vient après
  if (!dok.getElementById("vpg-stil")) { const st = dok.createElement("style"); st.id = "vpg-stil"; st.textContent = PROGNOSE_CSS; dok.head.appendChild(st); }
  const el = dok.createElement("div"); el.className = "vpg-platz"; zeit.appendChild(el); zeit.setAttribute("data-vpg", "");   // un nom sur la place, pas « :has() » : le style de toute la page ne se recalcule pas
  for (const n of ["pointerdown", "wheel"]) el.addEventListener(n, (e) => e.stopPropagation());
  const root = createRoot(el), maler = vorschauMaler(K, { panele: () => panele() }); let modus = null, takt = 0;
  speicher.app(app);
  const karte = () => { const s = speicher.stand(), h = modus && s.tafel ? s.tafel.horizonte.find((x) => x.key === s.horizont) : null; maler.setzen(h ? kartenPlan(h) : null); if (modus && h) modus.aendern({ titel: h.name, uhr: h.text, stand: s.tafel.standText }); };
  const bild = () => { root.render(<Leiste s={speicher.stand()} offen={!!modus} t={t} />); };
  const fokus = (geste) => fenster.setTimeout(() => { const b = el.querySelector(`[data-geste="${geste}"]`); if (b) b.focus({ preventScroll: true }); }, 60);
  const t = {
    auf() { modus = modusStarten("vorschau", { beenden: () => { modus = null; karte(); bild(); platz(); } }); speicher.oeffnen(app); karte(); bild(); platz(); fokus("vorschau-aus"); },
    zu() { if (modus) modus.beenden(); fokus("vorschau-an"); },
    waehlen: (k) => speicher.waehlen(k), neu: () => speicher.neu(),
    haus: () => { speicher.rueck({ ansicht: "kommt" }); fenster.PL_SEITE.innen(PROGNOSE_ORT); }, bedarf: () => { speicher.rueck({ ansicht: "bedarf" }); fenster.PL_SEITE.innen(PROGNOSE_ORT); }, war: () => { speicher.rueck({ ansicht: "war" }); fenster.PL_SEITE.innen(PROGNOSE_ORT); }, dienst: (ort) => fenster.PL_SEITE.oeffne(ort),
  };
  const ab = speicher.abonnieren(() => { karte(); bild(); platz(); });
  // la carte redessinée (caméra, lecture) : nos traits et nos pastilles reviennent à leur place
  const spaet = () => { if (!maler.an() || takt) return; takt = fenster.setTimeout(() => { takt = 0; maler.malen(); }, 120); };
  for (const n of ["neuZeichnen", "bauNeu"]) { const alt = K[n]; if (typeof alt === "function") K[n] = (...x) => { const r = alt(...x); spaet(); return r; }; }
  if (typeof K.an === "function") K.an("kamera", spaet);
  // les étiquettes de la ville laissent la place au panneau ouvert, comme aux autres panneaux (p9-design.js)
  const decken = K.decken, buehne = pl.querySelector("#pl-buehne"); let andere = [];
  const mitUns = () => { const x = modus && el.querySelector(".vpg-leiste"), a = x && x.getBoundingClientRect(), b = buehne && buehne.getBoundingClientRect(); return a && b && a.width ? [{ l: a.left - b.left - 4, r: a.right - b.left + 4, o: a.top - b.top - 4, u: a.bottom - b.top + 4 }] : []; };
  const panele = () => { const b = buehne && buehne.getBoundingClientRect(); return b ? [...andere, ...mitUns()].map((d) => ({ left: b.left + d.l, right: b.left + d.r, top: b.top + d.o, bottom: b.top + d.u })) : []; };
  if (typeof decken === "function") K.decken = (l) => { andere = Array.isArray(l) ? l : []; return decken([...andere, ...mitUns()]); };
  const platz = () => { if (typeof decken === "function") fenster.requestAnimationFrame(() => { decken([...andere, ...mitUns()]); spaet(); }); };
  bild();
  return { app: (a) => { app = a; speicher.app(a); }, lebt: () => el.isConnected, aufhoeren() { ab(); if (modus) modus.beenden(); maler.setzen(null); setTimeout(() => root.unmount(), 0); el.remove(); }, t };
}
