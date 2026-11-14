// ============================================================
//  11.11.2026 · M2 — la scène du parcours guidé de l'Audit-Mappe
//  (m2-audit-parcours-1111-browser.test.js) : le VRAI écran, interrupteur EIN
//  par la propriété des bancs (`parcours`), des données INVENTÉES, sans réseau
//  (mode démo, tout vit dans la mémoire de l'onglet).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import AuditMappe from "../../components/AuditMappe.jsx";

setDemo(true);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
setVerlaufAkteur({ name: "Theo Muster", drole: "qm" });

// Trois chantiers inventés en octobre 2026, un en novembre (hors période).
const PROJEKTE = [
  { id: "p1", titel: "Musterstadt Hbf", kunde: "InfraGo", anrs: ["A-431"], zeitraum: { von: "2026-10-05", bis: "2026-10-09" } },
  { id: "p2", titel: "Beispieldorf Brücke", kunde: "InfraGo", anrs: ["A-118"], zeitraum: { von: "2026-10-12", bis: "2026-10-13" } },
  { id: "p3", titel: "Probestadt Gleis 4", kunde: "Regionalbahn Muster", anrs: ["A-207"], zeitraum: { von: "2026-10-20", bis: "2026-10-22" } },
  { id: "p4", titel: "Späterdorf", kunde: "InfraGo", anrs: ["A-990"], zeitraum: { von: "2026-11-20", bis: "2026-11-21" } },
];
// Une semaine de plan pour A-431 : trois jours, LN coché les deux premiers,
// du matériel le lundi, une personne par jour.
const tag = (anr, ln) => ({ anr, kunde: "InfraGo", uhrzeit: "07:00-15:00", ln: ln ? "X" : "" });
const WOCHE = {
  tag: "KW41-2026", monday: "2026-10-05",
  blocks: [{
    titles: ["Musterstadt Hbf", "Musterstadt Hbf", "Musterstadt Hbf", "", "", "", ""],
    days: [tag("A-431", true), tag("A-431", true), tag("A-431", false), {}, {}, {}, {}],
    pers: [{ perDay: [{ gemeldet: "Erwin Beispiel" }, { gemeldet: "Erwin Beispiel" }, { gemeldet: "Erwin Beispiel" }, {}, {}, {}, {}] }],
    mat: [{ name: "Absperrgitter", tag: 0 }],
  }],
};
const QUELLEN = { weeks: [WOCHE], wochenFehlend: 0, lnState: {}, durchfuehrung: {}, elkontrolle: {}, nks: null, qualis: null, dokumente: [] };
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
qc.setQueryData(["projekte"], PROJEKTE);
qc.setQueryData(["audit", "mappe-quellen"], QUELLEN);
// Les relectures après un geste gardent la même scène : le démo n'a pas de
// plan, et relire les sources (mappeQuellenLaden) les viderait. Seule la scène
// saute cette relecture ; la Mappe et le registre se relisent normalement.
const relire = qc.invalidateQueries.bind(qc);
qc.invalidateQueries = (f, o) => (f && Array.isArray(f.queryKey) && f.queryKey[0] === "audit" ? Promise.resolve() : relire(f, o));

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}>
    <div className="shell" style={{ display: "block" }}><main style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      <AuditMappe drole="qm" parcours onGehZu={() => {}} heute="2026-11-11" />
    </main></div>
  </QueryClientProvider>);
