// ============================================================
//  03.11.2026 · Der Kopf des Moduls Material und seine vier Bereiche
//  (matBereiche.js). Liest nur, was MaterialView schon gerechnet hat.
// ============================================================
import { tt } from "../../../i18n.js";
import ModulKopf from "../../gemeinsam/ModulKopf.jsx";
import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx";
import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js";
import { MAT_BEREICHE, MAT_REITER_LABEL, rueckgabenInPruefung, artikelUnterMindest } from "../matBereiche.js";
import { useMemo } from "react";
import { DAYS_S } from "../../../lib/dates.js";
// 09.11.2026 · SUCHE-MODULE L2b : la recherche du module, sous ses Bereiche (positions de la semaine, Artikel).
import SucheKopf from "../../suche/SucheKopf.jsx";
import { zuSchirm } from "../../suche/ziel.js";
import { materialSuchQuellen } from "../sucheQuellen.js";

export default function MaterialModulKopf({ seg, setSeg, mat = {}, engpass = [], total = 0, wocheText = "", week = null }) {
  const suchQuellen = useMemo(() => materialSuchQuellen({ week, inventar: mat.inventar, label: { tag: (i) => tt(DAYS_S[i] || "") },
    oeffnen: (ziel, k) => { setSeg(ziel); zuSchirm("material", k, { aktuelleView: "material" }); } }), [week, mat.inventar, setSeg]);
  const pruef = rueckgabenInPruefung(mat.rueckgaben);
  const knapp = (engpass || []).length;
  const unterMindest = artikelUnterMindest(mat.inventar);
  const artikel = (mat.inventar || []).length;
  const satz = [`${total} ${tt("Positionen")}`, knapp ? `${knapp} ${tt("Engpässe")}` : "", pruef ? `${pruef} ${tt(pruef === 1 ? "Rückgabe zu prüfen" : "Rückgaben zu prüfen")}` : "",
    `${artikel} ${tt("Artikel im Inventar")}`].filter(Boolean).join(" · ");
  return (<>
    <ModulKopf anker="material" ueber={`${tt("Material")}${wocheText ? ` · ${wocheText}` : ""}`} titel="Material" satz={satz}
      kennzahl={{ wert: total, label: "Positionen" }}
      aktionen={[
        pruef > 0 && { text: `${pruef} ${tt(pruef === 1 ? "Rückgabe prüfen" : "Rückgaben prüfen")} →`, onClick: () => setSeg("ar"), anker: "material.kopf-rueckgaben" },
        knapp > 0 && { text: `${knapp} ${tt("Engpässe ansehen")}`, onClick: () => setSeg("woche"), art: pruef > 0 ? "ghost" : "dark", anker: "material.kopf-engpass" },
        { text: tt("QR-Verfolgung"), onClick: () => setSeg("verfolgung"), art: "ghost", anker: "material.kopf-qr" },
      ]} />
    <ModulBereiche anker="material" bereiche={MAT_BEREICHE} aktiv={bereichVonSeg(MAT_BEREICHE, seg, "planung")} onWahl={setSeg}
      reiterLabel={MAT_REITER_LABEL} zahlen={{ planung: knapp + pruef, lager: unterMindest }} />
    <SucheKopf modulId="material" quellen={suchQuellen} views={["material"]} view="material" label={tt("Material durchsuchen")}
      platzhalter={tt("Material, Baustelle, Standort oder Artikel suchen")} kurz={tt("Material durchsuchen")} />
  </>);
}
