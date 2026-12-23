// C4-PROGNOSE (23.12.2026) — SCÈNE « Festgehaltene Prognosen » (captures). DONNÉES INVENTÉES, aucun réseau. ?dark=1 · ?leer=1 · ?fehler=1
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import PrognoseDatiertKarte from "../../q2rest/PrognoseDatiertKarte.jsx";
const q = new URLSearchParams(location.search); setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
const MO = "2026-12-21", plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const HOEHE = [620, 600, 590, 560, 480, 450, 410], basis = (g) => Array.from({ length: 8 }, (_, i) => [plus(MO, 7 * (i - 8)), HOEHE[g - 1] + ((i * 37 + g * 13) % 60)]);
const zeilen = [];
for (let w = 0; w < 7; w += 1) for (const [h, n] of [[7, 1], [30, 4], [90, 13]]) for (let g = 1; g <= 7; g += 1) {
  const woche = plus(MO, -7 * w), bis = plus(woche, 6 + 7 * n), faellig = bis < MO, luecke = g === 7 && w === 3, p = HOEHE[g - 1] * n;
  zeilen.push({ woche, genommen_am: plus(woche, 1), glied: g, horizont: h, wochen: n, von: plus(woche, 7), bis, stunden: g === 7 && w > 4 ? null : p, spanne_von: p * 0.93, spanne_bis: p * 1.08, einfach: p * 1.05, faellig, gemessen: faellig ? n - (luecke ? 1 : 0) : 0,
    ist: faellig && !luecke ? p + ((w * 31 + g * 17) % 90) - 40 : null, berichtigt: g === 4 && w === 2 ? 1 : 0, annahmen: { basis: g === 7 && w > 4 ? basis(g).slice(0, 2) : basis(g), gelesen: g === 7 && w > 4 ? 2 : 8, mindestens: 3, fehlend: g === 5 ? [plus(MO, -63)] : [] } });
}
let mal = 0;
const lesen = async () => { mal += 1; if (q.get("fehler") === "1" && mal === 1) throw new Error("erfunden"); return { heute: "2026-12-23", montag_heute: MO, zeilen: q.get("leer") === "1" ? [] : zeilen }; };
createRoot(document.getElementById("root") || document.body.appendChild(document.createElement("div"))).render(<PrognoseDatiertKarte lesen={lesen} />);
