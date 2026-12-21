// ============================================================
//  Z1 · LIGNE 150 (13.12.2026) — SCÈNE (captures) de la Bilanz en heures mesurées. DONNÉES INVENTÉES, aucun réseau.
//  La VRAIE carte (BilanzStunden → BilanzGemessen) sous la VRAIE feuille, avec un plan et des Ist-Zeiten inventés.
//  ?dark=1   ?an=0 (clé zwilling:bilanz_gemessen_1213 éteinte : la carte d'hier)   ?leer=1 (sources non lues)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { emptyBlock } from "../../../../lib/woche.js";
import BilanzStunden from "../../r36/BilanzStunden.jsx";
import BilanzGemessen from "../../r36/BilanzGemessen.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const AN = q.get("an") !== "0";
_readFromFuerBank({ "zwilling:raccord_36_1213": "an", "zwilling:premium_ueberall_1213": "an", ...(AN ? { "zwilling:bilanz_gemessen_1213": "an" } : {}) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
const b = emptyBlock(); b.titles[0] = "Baustelle Nord"; b.titles[3] = "Baustelle Nord";
b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:30", sid: "s1-nord-mo" }; b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:30", sid: "s1-nord-do" };
b.pers = [0, 1, 2].map(() => ({ perDay: PERDAY() }));
for (const [i, n] of ["Testperson A", "Testperson B", "Testperson C"].entries()) { b.pers[i].perDay[0] = { funktion: "100 SI", gemeldet: n }; b.pers[i].perDay[3] = { funktion: "100 SI", gemeldet: n }; }
const n = emptyBlock(); n.titles[1] = "Baustelle Ost"; n.days[1] = { ...n.days[1], uhrzeit: "22:00-06:00", sid: "s1-ost-di" };
n.pers = [{ perDay: PERDAY() }]; n.pers[0].perDay[1] = { funktion: "150 SA", gemeldet: "Testperson D" };
const WEEKS = [{ tag: "KW-Szene", monday: new Date(2026, 11, 7).toISOString(), blocks: [b, n] }];
const IST = {
  "KW-Szene_0_0_0": { von: "07:00", bis: "15:30", st: "ok" }, "KW-Szene_0_0_1": { von: "07:00", bis: "16:00", st: "ok" }, "KW-Szene_0_0_2": { von: "07:00", bis: "15:00", abgleich: "abweichung" },
  "KW-Szene_1_1_0": { von: "22:00", bis: "06:00", st: "ok" },
};
const BILANZ = { zeitraum: { von: "2026-12-07", bis: "2026-12-09" }, angenommen: { gelesen: true, liste: [
  { id: "schicht_unbesetzt:s1-nord-mo", regel: "schicht_unbesetzt", text: "Schicht ohne vollständige Besetzung" },
  { id: "schicht_unbestaetigt:s1-ost-di", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt" },
  { id: "schicht_unbesetzt:s1-nord-do", regel: "schicht_unbesetzt", text: "Schicht ohne vollständige Besetzung" },
  { id: "ln_fehlt:baustelle nord", regel: "ln_fehlt", text: "Leistungsnachweis fehlt" },
  { id: "unterkunft_fehlt:s1-alt", regel: "unterkunft_fehlt", text: "Unterkunft fehlt" },
] } };
const lesen = async () => (q.get("leer") === "1" ? { weeks: null, ist: null } : { weeks: WEEKS, ist: IST });
createRoot(document.getElementById("root")).render(AN
  ? <BilanzGemessen bilanz={BILANZ} lesen={lesen} heute="2026-12-09" />
  : <BilanzStunden bilanz={BILANZ} vorher={[]} />);
