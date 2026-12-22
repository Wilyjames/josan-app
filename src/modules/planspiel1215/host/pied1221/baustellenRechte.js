// C2-KONZEPT-RECHTE P1 · 22.12.2026 — le pied du bâtiment « Administrator » (registre host/innenPied1221.js) : les droits par chantier se
// posent depuis la ville. Clé concept:v2_baustelle_rechte_1222.
import { baustelleRechteAn, V2_BAUSTELLE_RECHTE } from "../../../v2/anschluss/baustelleRechte1222.js";
export const RECHTE_ORT = "prof.master";
export const passt = (id) => (id != null && String(id).trim() === RECHTE_ORT ? { ort: RECHTE_ORT } : null);
export const an = (k) => (k ? k(V2_BAUSTELLE_RECHTE) === true : baustelleRechteAn());
export const laden = () => import("../plan1222/rechte/RechteOrt.jsx").then((m) => m.RechteOrt);
