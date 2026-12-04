// ============================================================
//  M10-B3 (04.12) · SCÈNE : le VRAI bloc « Zahlungseingang » d'un Nachtrag abgerechnet (données INVENTÉES).
//  Le dépôt est simulé : chaque appel est compté dans window.__rufe et répond après 600 ms (réseau lent).
// ============================================================
import { createRoot } from "react-dom/client";
import { setDemo } from "../../../../lib/storage.js";
import { projekteRepository } from "../../repository.js";
import NachtragZahlung from "../../components/NachtragZahlung.jsx";

setDemo(true);
window.__rufe = [];
projekteRepository.nachtragZahlung = (arg) => { window.__rufe.push(arg); return new Promise((r) => setTimeout(() => r({}), 600)); };
const n = { id: "nt-b3-1", nr: "N-B3-001", projektId: "p-b3", status: "abgerechnet", betrag: 1200, zahlungen: [] };
createRoot(document.getElementById("root")).render(<NachtragZahlung n={n} akteur="B3-Akteur" darfSchreiben toast={(m) => { window.__toast = m; }} />);
