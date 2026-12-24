// ============================================================
//  Z1 · F5b (13.12.2026) — MATERIAL et MATERIAL-QR à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu,
//  rien calculé). Règles : materialZwilling.js. Le stock « verfügbar » et les retours dus viennent des fonctions de
//  l'écran (lagerInventar, offeneRueckgaben) : le Zwilling ne recompte rien.
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { keinMaterialAusgang, lagerInventar, materialEngpass, materialVerlauf, offeneRueckgaben } from "../../material/logic.js";
import { modulVerhaltenAn } from "./schalter.js";
import { materialBefund } from "./materialZwilling.js"; import { infoAn } from "./ressourcenInfo1223.js";
import { planSchichten } from "./UnterkunftZwilling.jsx";
import ZwillingBefund from "./ZwillingBefund.jsx"; import { planWochenFehlen } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js";

export default function MaterialZwillingPanel({ mat, weeks, nurRueckgaben = false, zuSeg = null, seg = "", an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const daten = useMemo(() => {
    if (!ein || !mat || mat.gelesen === false || !Array.isArray(mat.inventar)) return null;   // A4 (23.12) : pas encore lu ≠ « keine Rückgabe überfällig »
    const w = Array.isArray(weeks) ? weeks : [];
    const bewegungen = mat.bewegungen || [];
    let inventar, rueckgaben;
    try { inventar = nurRueckgaben ? [] : lagerInventar(mat.inventar, materialVerlauf(w, { inventar: mat.inventar, bewegungen, rueckgaben: mat.rueckgaben || [] }), { bewegungen, verbrauch: mat.verbrauch || null }); } catch { inventar = null; }
    try { rueckgaben = offeneRueckgaben(mat.inventar, bewegungen, w, new Date(), mat.rueckgaben || []); } catch { rueckgaben = null; }
    let engpass = null; if (infoAn() && !nurRueckgaben) try { const plan = materialVerlauf(w), tag = heute || heuteIso(); engpass = materialEngpass(mat.inventar, bewegungen, w).map((e) => ({ ...e, abTag: plan.filter((v) => String(v.dateIso || "").slice(0, 10) >= tag && v.baustelle === e.baustelle && [e.name, ...(e.planNamen || [])].includes(v.name) && !keinMaterialAusgang(v.dayStatus)).map((v) => v.dateIso.slice(0, 10)).sort()[0] || "" })); } catch { /* der Engpass zeigt sich selbst auf dem Schirm */ }   // ressourcen:info_1223 : welche Baustelle, ab wann
    return { engpass, inventar, rueckgaben, bewegungen, schichten: planSchichten(w), heute: heute || heuteIso(), nurRueckgaben, zuSeg, imAlarm: seg === "woche" };
  }, [ein, mat, weeks, nurRueckgaben, zuSeg, seg, heute]);
  usePlanUngelesen(); if (!daten || planWochenFehlen(weeks || [])) return null;   // A4 23.12 : plan non lu ≠ « 0 Stück pro Tag » ; le bandeau du plan le dit
  return <ZwillingBefund an rechne={rechne} daten={daten} ueber={nurRueckgaben ? "Zwilling · Rückgaben" : "Zwilling · Material"} anker="zwilling.material" />;
}
const rechne = (d) => { if (d.inventar === null || d.rueckgaben === null) throw new Error("material"); return materialBefund(d); };
