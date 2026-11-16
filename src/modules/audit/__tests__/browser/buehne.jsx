// ============================================================
//  11.11.2026 · MOD-AUDIT 6 — la scène du banc navigateur de l'Audit-Mappe
//  (mod-audit-1111-gleis-saisie-browser.test.js) : le VRAI écran, des données
//  INVENTÉES (« Musterstadt Hbf », « Theo Muster »), sans réseau (mode démo).
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../../lib/verlauf.js";
import { auditMappeRepository as MAGASIN, AUDIT_MAPPE_QK } from "../../../../data/repositories/auditMappe.js";
import AuditMappe from "../../components/AuditMappe.jsx";

setDemo(true);   // AUCUN réseau : tout vit dans la mémoire de l'onglet
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
const A = "A-431";
const angelegt = await MAGASIN.anlegen({ titel: "DB-Audit (Bank)" });
await MAGASIN.umfangSetzen({ id: angelegt.mappe.id, baustellen: [{ aNummer: A, name: "Musterstadt Hbf", kunde: "DB InfraGO" }], auswahl: {} });
const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
qc.setQueryData(["projekte"], []);
qc.setQueryData(["audit", "mappe-quellen"], { weeks: null, lnState: null, durchfuehrung: null, elkontrolle: null, nks: null, qualis: null, dokumente: null });
// Ce qu'un COLLÈGUE enregistre entre-temps pour le même chantier (sans `basis` : sa version était fraîche).
window.__bank = {
  kollege: async (name) => MAGASIN.gleisSetzen({ id: angelegt.mappe.id, aNummer: A, sicherungsplan: { erwartet: "", vorhanden: "" },
    posten: [{ id: "px", name, funktion: "", fortbildung: "", nachweisArt: "" }] }),
  gespeichert: async () => { const l = await MAGASIN.liste(); return ((l[0].gleis[A] || {}).posten || []).map((p) => p.name); },
  neuLesen: () => qc.invalidateQueries({ queryKey: AUDIT_MAPPE_QK }),
};
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}><div style={{ padding: 12 }}><AuditMappe drole="qm" /></div></QueryClientProvider>);
