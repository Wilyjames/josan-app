// ============================================================
//  Z1 · ÉTAPE 6 — SCÈNE « Vorausblick » (captures). DONNÉES INVENTÉES, aucun réseau, sous la VRAIE feuille de l'app,
//  dans la colonne de la Lage (.lage.start-seite.sx). ?s=voll|ruhe|fehler|sinne|sinne-kurz|abw|o2 · ?dark=1 (sinne : Z1 fix 4, LV + inhabituel)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import Vorausblick from "../../components/Vorausblick.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "zwilling:ablauf_kontrolle_1213": "an", ...(q.get("s") === "o2" ? { "zwilling:q3_konzept_1213": "an" } : {}), ...(q.get("prem") === "1" ? { "zwilling:premium_ueberall_1213": "an" } : {}) });   // Z1 D1 : ?prem=1
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const W = (kw, bedarf, kapazitaet, funktionen = []) => { const defizit = Math.max(0, bedarf - kapazitaet);
  return { kw, isoJahr: kw > 50 ? 2026 : 2027, bedarf, kapazitaet, defizit, funktionen, ton: defizit >= 3 ? "gefahr" : defizit > 0 ? "warn" : "ok" }; };
const VOLL = {
  abdeckung: { stand: "teilweise", fehlend: ["verf"], wochen: [
    W(51, 14, 10, [{ funktion: "SAKRA", defizit: 3 }, { funktion: "Sipo", defizit: 1 }]), W(52, 9, 8, [{ funktion: "HFE", defizit: 1 }]), W(1, 11, 11), W(2, 12, 12)] },
  ablauf: { stand: "gemessen", schichten: 9, treffer: [
    { id: "a", stueck: "G1-Untersuchung", gueltigBis: "2026-12-18", schichten: 4, ersteTag: "2026-12-21", funktionen: ["SAKRA"] },
    { id: "b", stueck: "Sicherungsposten-Schulung", gueltigBis: "2026-12-22", schichten: 2, ersteTag: "2026-12-28", funktionen: ["Sipo"] },
    { id: "c", stueck: "Erste-Hilfe-Kurs", gueltigBis: "2026-12-31", schichten: 1, ersteTag: "2027-01-04", funktionen: [] },
    { id: "d", stueck: "Führerschein-Kontrolle", gueltigBis: "2027-01-02", schichten: 1, ersteTag: "2027-01-05", funktionen: [] },
    { id: "e", stueck: "Unterweisung Gleisbau", gueltigBis: "2027-01-03", schichten: 1, ersteTag: "2027-01-06", funktionen: [] }] },
};
const RUHE = { abdeckung: { stand: "gemessen", fehlend: [], wochen: [W(51, 8, 9), W(52, 7, 8), W(1, 9, 9), W(2, 8, 10)] }, ablauf: { stand: "gemessen", schichten: 6, treffer: [] } };
// Z1 fix 4 (zwilling:alle_sinne_1213) : l'enveloppe LV jusqu'à la fin (une prévision « geschätzt ») et l'inhabituel
const SINNE = { ...VOLL,
  lv: { stand: "gemessen", alarme: [
    { id: "lv-alarm:p1:l1:jetzt-erschoepft", titel: "Brückenneubau Nordring (erfunden) · Los 2: erschöpft — Nachtrag beantragen", prioritaet: "kritisch", geschaetzt: false },
    { id: "lv-alarm:p2:l1:jetzt", titel: "Gleiserneuerung Südkreuz (erfunden) · Los 1: Alarm — Nachtrag beantragen", prioritaet: "wichtig", geschaetzt: false },
    { id: "lv-alarm:p3:l4:prognose", titel: "Weichentausch Westbahnhof mit sehr langem Projektnamen (erfunden) · Los 4: Prognose — NT einplanen", prioritaet: "info", geschaetzt: true }] },
  ungewoehnlich: { stand: "gemessen", punkte: 8, ausreisser: [{ titel: "KW 50", wert: 48, richtung: "hoch" }], roh: { median: 20.5 } } };
const SINNE_KURZ = { ...RUHE, lv: { stand: "gemessen", alarme: [] }, ungewoehnlich: { stand: "zu_wenig_verlauf", punkte: 3, mindestens: 5, ausreisser: [] } };
// Z1 · Q2 (13.12) : ?s=abw — la prévision des absences (zwilling:q2_konzept_1213), même forme que abwesenheitPrognose
const AW = (kw, montag, sp, st, mp, md, sch) => ({ kw, montag, sicher: { personen: sp, tage: st }, moeglich: { personen: mp, tage: md }, schichten: sch });
const ABW = { ...VOLL, abwesenheit: { stand: "gemessen", planGelesen: true, wochen: [AW(51, "2026-12-14", 3, 11, 1, 2, 7), AW(52, "2026-12-21", 5, 19, 2, 6, 3), AW(53, "2026-12-28", 4, 15, 0, 0, 0), AW(1, "2027-01-04", 1, 3, 1, 5, 0)] } };
// Z1 · Q3 (13.12) : ?s=o2 — Machbarkeit et Kraftstoff des semaines à venir (zwilling:q3_konzept_1213), même forme que vorausO2.js
const MK = (kw, tag, posten, luecken) => ({ kw, weekTag: tag, gelesen: true, posten, luecken, ton: luecken > 0 ? "gefahr" : posten > 0 ? "warn" : "ok" });
const KS = (kw, tag, fahrten, km, liter, eur, offen = 0, geschaetzt = 0) => ({ kw, weekTag: tag, gemessen: true, fahrten, km, liter, eur, offen, geschaetzt, preisFehlt: false });
const O2 = { ...VOLL, o2: {
  machbarkeit: { stand: "gemessen", wochen: [MK(51, "a", 6, 2), MK(52, "b", 3, 0), MK(53, "c", 0, 0), { kw: 1, weekTag: "d", gelesen: false, posten: null, luecken: null, ton: "grau" }] },
  kraftstoff: { stand: "gemessen", wochen: [KS(51, "a", 38, 4210.5, 312.4, 524.8, 0, 3), KS(52, "b", 22, 2380, 176.1, 296.6, 2), KS(53, "c", 0, 0, 0, 0), { kw: 1, weekTag: "d", gemessen: false, fahrten: null, km: null, liter: null, eur: null, offen: null, geschaetzt: null, preisFehlt: false }] } } };
const szene = q.get("s") || "voll";
const start = szene === "ruhe" ? RUHE : szene === "fehler" ? { fehler: true } : szene === "sinne" ? SINNE : szene === "sinne-kurz" ? SINNE_KURZ : szene === "abw" ? ABW : szene === "o2" ? O2 : VOLL;
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <section className="lage start-seite sx"><Vorausblick start={start} /></section>
  </div></main></div>,
);
