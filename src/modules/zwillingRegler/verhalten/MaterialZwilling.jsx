// ============================================================
//  Z1 · F5b (13.12.2026) — MATERIAL et MATERIAL-QR à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu,
//  rien calculé). Règles : materialZwilling.js. Le stock « verfügbar » et les retours dus viennent des fonctions de
//  l'écran (lagerInventar, offeneRueckgaben) : le Zwilling ne recompte rien.
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { lagerInventar, materialVerlauf, offeneRueckgaben } from "../../material/logic.js";
import { modulVerhaltenAn } from "./schalter.js";
import { materialBefund } from "./materialZwilling.js";
import { planSchichten } from "./UnterkunftZwilling.jsx";
import ZwillingBefund from "./ZwillingBefund.jsx";

export default function MaterialZwillingPanel({ mat, weeks, nurRueckgaben = false, zuSeg = null, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => {
    if (!ein || !mat || mat.gelesen === false || !Array.isArray(mat.inventar)) return null;   // A4 (23.12) : pas encore lu ≠ « keine Rückgabe überfällig »
    const w = Array.isArray(weeks) ? weeks : [];
    const bewegungen = mat.bewegungen || [];
    let inventar, rueckgaben;
    try { inventar = nurRueckgaben ? [] : lagerInventar(mat.inventar, materialVerlauf(w, { inventar: mat.inventar, bewegungen, rueckgaben: mat.rueckgaben || [] }), { bewegungen, verbrauch: mat.verbrauch || null }); } catch { inventar = null; }
    try { rueckgaben = offeneRueckgaben(mat.inventar, bewegungen, w, new Date(), mat.rueckgaben || []); } catch { rueckgaben = null; }
    return { inventar, rueckgaben, bewegungen, schichten: planSchichten(w), heute: heute || heuteIso(), nurRueckgaben, zuSeg };
  }, [ein, mat, weeks, nurRueckgaben, zuSeg, heute]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={rechne} daten={daten} ueber={nurRueckgaben ? "Zwilling · Rückgaben" : "Zwilling · Material"} anker="zwilling.material" />;
}
const rechne = (d) => { if (d.inventar === null || d.rueckgaben === null) throw new Error("material"); return materialBefund(d); };
