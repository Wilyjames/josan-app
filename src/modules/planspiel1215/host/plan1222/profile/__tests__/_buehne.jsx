// Scène de banc du plan B (bancs et captures) : les vraies vues, la donnée INVENTÉE de STUNDE (_probe.js), le catalogue public du dépôt.
// Aucune base, aucun réseau. Jamais importée par l'app.
import { createRoot } from "react-dom/client";
import katalog from "../../../../../../../docs/planspiel-1215/katalog-1213.json";
import { probeStand } from "../../stunde/_probe.js";
import { PLAN_DESIGN_CSS } from "../../design/stil.js";
import { zustandSetzen } from "../../../../../zwillingZustand/zustand.js";
import PlanB from "../PlanB.jsx";
import MeinZwilling from "../MeinZwilling.jsx";
import { modell } from "../teil.js";
import { PROFILE } from "../daten.js";
import { FUNKTIONEN } from "../funktionen.js";
import { spielLeeren, spielSetzen } from "../spiel.js";

const HEUTE = "2026-12-22";
const VERTRETUNG = { einsatzleiter: "teamleiter", teamleiter: "einsatzleiter", lnb: "projektmanager", lohn: "verwaltung", fuhrpark: "material", chefin: "master" };
const app = { _heute: HEUTE, _q: { karte: {}, katalog: { zeilen: katalog.zeilen, vertretungen: PROFILE.map((p) => ({ profil: p, abwesend: false, vertretung: VERTRETUNG[p] || null })) },
  autonomie: { zeilen: katalog.zeilen.map((z, i) => ({ id: z.id, stufe: 1 + (i % 4), grenze: 4 })) } } };
// un plan de Vertretung INVENTÉ : personnes « Person A » … ; deux trous, trois remplacements
const planProbe = () => { const ids = FUNKTIONEN.map((f) => f.id), wer = (i) => `u${i % 9}`;
  return { von: HEUTE, bis: "2027-01-18", funktionen: ids.map((id) => ({ id, name: "" })), kann_nicht: [], fenster: [{ profil_id: "u1", von: "2026-12-21", bis: "2026-12-30" }],
    raenge: ids.map((id, i) => ({ funktion_id: id, profil_id: wer(i + 4), rang: 1, gueltig_ab: "2026-01-01" })),
    tage: ids.map((id, i) => ({ funktion_id: id, datum: HEUTE, werktag: true, konflikt: false, traeger: i === 5 ? null : wer(i) === "u1" ? wer(i + 4) : wer(i), art: i === 5 ? "ungedeckt" : wer(i) === "u1" ? "vertretung" : "haupt" })) }; };
const stammProbe = () => ({ zuordnungen: FUNKTIONEN.map((f, i) => ({ funktion_id: f.id, profil_id: `u${i % 9}`, art: "haupt", gueltig_ab: "2026-01-01" })) });
const NAMEN = Object.fromEntries("ABCDEFGHI".split("").map((b, i) => [`u${i}`, `Person ${b}`]));
const FAKTEN = [["Zwei Leistungsnachweise fehlen seit drei Tagen", 2], ["Unterschrift am Leistungsnachweis fehlt", 1], ["Rücklauf vom Auftraggeber beantworten", 1], ["Zeitbefund weicht vom Leistungsnachweis ab", 1]]
  .map(([titel, anzahl], i) => ({ id: `kompass:${i}`, quelle: "kompass", regel: "probe", titel, daten: { anzahl, ziel: "ln" } }));

let was = "planb", o = {};
const kBauen = () => ({ app: o.leer ? { _q: {}, _heute: HEUTE } : app, profil: o.profil || "chefin", stand: o.leer ? null : probeStand(), zoom: { stufe: "profil", id: o.id || null },
  zoomen: (s, id) => { window.ZOOM = [s, id]; }, neu: () => { window.NEU = (window.NEU || 0) + 1; zeichnen(); } });
const zeichnen = () => { const k = kBauen(); wurzel.render(was === "mein" ? <MeinZwilling k={k} /> : <PlanB k={k} />); };
window.modell = () => modell(kBauen());
let wurzel = null;
window.malen = (was1, o1 = {}) => {
  was = was1; o = o1;
  spielLeeren(); zustandSetzen(o.fakten === false ? null : { fakten: o.fakten || FAKTEN, ich: ["chefin", "lnb"], gelesenAm: null });
  spielSetzen({ funktionen: o.leer ? { heute: HEUTE } : { heute: HEUTE, vertretungsplan: planProbe(), stamm: stammProbe(), namen: NAMEN }, ...(o.wahl || {}) });
  if (!document.getElementById("d")) { const s = document.createElement("style"); s.id = "d"; s.textContent = PLAN_DESIGN_CSS; document.head.append(s); }
  if (wurzel) wurzel.unmount(); document.body.innerHTML = '<div class="psd-wurzel" data-nacht style="background:var(--psd-grund);padding:1rem"></div>';
  wurzel = createRoot(document.body.firstChild); zeichnen();
};
window.waehlen = (x) => spielSetzen(x);
