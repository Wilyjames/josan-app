// ============================================================
//  11.11.2026 · REV-AUDIT 3 — la scène « plan lent » de l'Audit-Mappe
//  (rev-audit-1111-mappe-geste-schnell-browser.test.js) : le VRAI écran, mode
//  démo sans réseau, et une lecture du plan qui prend 3 s (comme 30 semaines
//  lues en production). Données INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { planungRepository } from "../../../../data/repositories/planung.js";
import { auditMappeRepository as MAGASIN } from "../../../../data/repositories/auditMappe.js";
import AuditMappe from "../../components/AuditMappe.jsx";

setDemo(true);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
window.__planLesungen = 0;
planungRepository.listWeeks = async () => { window.__planLesungen += 1; await new Promise((r) => setTimeout(r, 3000)); return []; };
const gleisOrig = MAGASIN.gleisSetzen; MAGASIN.gleisSetzen = async (...a) => { await new Promise((r) => setTimeout(r, 1500)); return gleisOrig(...a); };   // REV-AUDIT 4 : un envoi qui dure
const angelegt = await MAGASIN.anlegen({ titel: "DB-Audit (Bank)" });
await MAGASIN.umfangSetzen({ id: angelegt.mappe.id, baustellen: [{ aNummer: "A-431", name: "Musterstadt Hbf", kunde: "DB InfraGO" }], auswahl: {} });
const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
qc.setQueryData(["projekte"], []);
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}><div style={{ padding: 12 }}><AuditMappe drole="qm" /></div></QueryClientProvider>);
