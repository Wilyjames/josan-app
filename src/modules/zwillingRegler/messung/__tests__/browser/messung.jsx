// ============================================================
//  MESURE (Z1, 13.12.2026) — SCÈNE « Mein Regelkreis » avec la mesure (clé zwilling:messung_alles_1213) pour un profil
//  principal. ?p=<profil> · ?dark=1 · ?klassik=1 (vue d'hier, sans premium) · ?leer=1 (sources vides). DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../../styles.js";
import { setDemo } from "../../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { ProfilZieleVollAnsicht } from "../../../leitstand/ProfilZieleVoll.jsx";
import { profilZieleVoll } from "../../../leitstand/ziele.js";
import { MESSUNG } from "../messungDaten.js";

const q = new URLSearchParams(location.search);
const p = q.get("p") || "unterkunft";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:leitstand_voll_1213": "an", "zwilling:messung_alles_1213": "an", ...(q.get("klassik") === "1" ? {} : { "zwilling:premium_ueberall_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const leer = q.get("leer") === "1";
const messung = leer ? { ...MESSUNG, quellen: Object.fromEntries(Object.entries(MESSUNG.quellen).map(([k, v]) => [k, { ...v, basis: 0, faelle: [] }])) } : MESSUNG;
const r = profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13", jetzt: "2026-12-13T09:00:00Z", messung });
const porten = { gesteSetzen: async () => ({ ok: true }) };
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content" data-messung-profil={p}>
    <ProfilZieleVollAnsicht drole={p} r={r} onGehZu={() => {}} porten={porten} />
  </div></main></div>,
);
