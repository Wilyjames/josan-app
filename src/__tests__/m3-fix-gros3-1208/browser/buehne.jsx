// ============================================================
//  M3 · 08.12.2026 — gros-3 : la scène des captures CSS (avant / après, 440 et 1280 px, clair et sombre).
//  ?sicht=parcours5|nk|projekte · ?an=1 (projekte:fix_gros3_1208) · ?theme=dark. Mode démo, DONNÉES INVENTÉES.
//  N'importe rien du correctif : la même scène tourne sur la base.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { nichtkonformitaetenRepository as REGISTER, NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../../data/repositories/auditMappe.js";
import { PROJEKTE_QK } from "../../../modules/projekte/repository.js";
import NkRegister from "../../../modules/audit/components/NkRegister.jsx";
import AuditMappe from "../../../modules/audit/components/AuditMappe.jsx";
import ProjekteBereich from "../../../modules/projekte/components/ProjekteBereich.jsx";

const p = new URLSearchParams(location.search);
setDemo(true);
_readFromFuerBank(p.get("an") === "1" ? { "projekte:fix_gros3_1208": "an" } : {});
if (p.get("theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
setVerlaufAkteur({ name: "Gerda Muster", drole: "qm" });
const MAS = [{ id: "M-1", name: "Anna Beispiel" }, { id: "M-2", name: "Doppel Name" }, { id: "M-3", name: "Doppel Name" }];
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
const sicht = p.get("sicht") || "parcours5";
let inhalt;
if (sicht === "nk") {
  const e = await REGISTER.erfassen({ herkunft: "kontrolle", herkunftRef: "K-1", ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" }, titel: "Absperrung fehlte" });
  await REGISTER.massnahmeHinzufuegen({ id: e.nichtkonformitaet.id, art: "korrektur", text: "Absperrung stellen", verantwortlich: "Anna Beispiel", frist: "2026-12-12" });
  inhalt = <NkRegister drole="qm" person={{ name: "Gerda Muster" }} mitarbeiter={MAS} baustellen={[{ id: "Musterstadt Hbf", name: "Musterstadt Hbf" }]} />;
} else if (sicht === "projekte") {
  qc.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p1", titel: "Musterstadt Hbf", kunde: "InfraGo", pnr: "P-1", budget: { gesamt: 1000 }, baustellen: [], anrs: ["A-431"] }], nachtraege: [], kataloge: {} });
  inhalt = <ProjekteBereich data={{ weeks: [] }} drole="master" toast={() => {}} />;
} else {
  const MAPPE = mappeNormalisieren({
    id: "AM-20261008-0001", titel: "Audit (Bühne)", version: 3, versionen: [{ version: 1, am: "2026-10-08T08:00:00.000Z", von: "Theo Muster", geste: "angelegt" }],
    rahmen: { art: "auftraggeber", anforderungen: ["V4"] }, auswahl: { zeitraum: { von: "2026-09-01", bis: "2026-10-07" }, kunde: "InfraGo", stichprobe: null, graine: null },
    umfang: { kunde: "InfraGo", graine: null, ausWievielen: 1 }, baustellen: [{ aNummer: "A-431", name: "Musterstadt Hbf" }],
  });
  qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]); qc.setQueryData(["projekte"], []); qc.setQueryData(NK_QK, []);
  qc.setQueryData(["audit", "mappe-quellen"], { weeks: null, wochenFehlend: 0, lnState: null, durchfuehrung: null, elkontrolle: null, nks: null, qualis: null, dokumente: null });
  const rel = qc.invalidateQueries.bind(qc); qc.invalidateQueries = (f, o) => (f && Array.isArray(f.queryKey) && f.queryKey[0] === "audit" ? Promise.resolve() : rel(f, o));
  inhalt = <AuditMappe drole="qm" parcours heute="2026-10-08" anfangsSchritt={5} mitarbeiter={MAS} />;
}
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}><div className="shell" style={{ display: "block" }}><main style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>{inhalt}</main></div></QueryClientProvider>);
