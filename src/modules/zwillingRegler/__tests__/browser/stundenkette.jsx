// ============================================================
//  Z1 · ÉTAPE 3 (13.12.2026) — SCÈNE « Kette der Stunde » (captures). DONNÉES INVENTÉES, aucun réseau.
//  La VRAIE vue sous la VRAIE feuille de l'app, dans la coque. ?s=voll (deux chantiers, LN partiels, conditions)
//  | leer (plan non lu) · ?glied=5 un maillon ouvert · ?dark=1 · ?lesen=1 (Leitung en lecture seule)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { StundenKetteAnsicht } from "../../components/StundenKette.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:stundenkette_1213": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const leer = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const block = (titel, tage, n, sid0) => ({
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${sid0}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: Array.from({ length: n }, (_, i) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: `Person ${sid0}${i} (erfunden)`, funktion: "150" }])) })),
});
const WOCHE = { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [block("Baustelle Nord · Gleis 3", [0, 1, 2, 3], 4, "n"), block("Baustelle Süd · Weiche 12", [0, 1, 2], 3, "s")] };
// le magasin LN : la moitié des cases du chantier Nord prouvées
const LN = { "KW50-erfunden|0|0": { st: "akzeptiert" }, "KW50-erfunden|0|1": { st: "unterschrieben" }, "KW50-erfunden|1|0": { st: "akzeptiert" } };
// les constats de Durchführung (le magasin que l'app charge) : Nord lun–mer constatés, Süd lundi seulement
import { setDurchfuehrung } from "../../../../lib/woche.js";
import { namensSchluessel } from "../../../../lib/format.js";
const D = {};
const konstat = (sid0, bi, n, tage) => { for (let i = 0; i < n; i++) { const k = `KW50-erfunden_${namensSchluessel(`Person ${sid0}${i} (erfunden)`)}`; D[k] ||= { schichten: {} }; for (const t of tage) D[k].schichten[`b${bi}:t${t}:p${i}`] = { st: "durchgefuehrt" }; } };
konstat("n", 0, 4, [0, 1, 2]); konstat("s", 1, 3, [0]);
setDurchfuehrung(D);
const daten = q.get("s") === "leer" ? { weeks: null } : { weeks: [WOCHE], lnState: LN, soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt" }], darf_regeln: true }, stand: new Date(Date.now() - 18 * 60000).toISOString() };
const faelle = [{ regel: "einweisung_fehlt", sid: "s-n-1" }, { regel: "unterkunft_fehlt" }, { regel: "kraftstoff_offen", anzahl: 3 }, { regel: "fahrzeug_tuev_laeuft_ab", sid: "s-s-2" }];

function Szene() {
  return <StundenKetteAnsicht daten={daten} faelle={faelle} heute="2026-12-10" darf={q.get("lesen") !== "1"} setzen={async () => ({})} />;
}
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content"><Szene /></div></main></div>,
);
