// ============================================================
//  03.11.2026 · Der Kopf des Moduls Material und seine vier Bereiche
//  (matBereiche.js). Liest nur, was MaterialView schon gerechnet hat.
// ============================================================
import { tt } from "../../../i18n.js";
import ModulKopf from "../../gemeinsam/ModulKopf.jsx";
import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx";
import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js";
import { MAT_BEREICHE, MAT_REITER_LABEL, rueckgabenInPruefung, artikelUnterMindest } from "../matBereiche.js";

export default function MaterialModulKopf({ seg, setSeg, mat = {}, engpass = [], total = 0, wocheText = "" }) {
  const pruef = rueckgabenInPruefung(mat.rueckgaben);
  const knapp = (engpass || []).length;
  const unterMindest = artikelUnterMindest(mat.inventar);
  const artikel = (mat.inventar || []).length;
  const satz = [`${total} ${tt("Positionen")}`, knapp ? `${knapp} ${tt("Engpässe")}` : "", pruef ? `${pruef} ${tt(pruef === 1 ? "Rückgabe zu prüfen" : "Rückgaben zu prüfen")}` : "",
    `${artikel} ${tt("Artikel im Inventar")}`].filter(Boolean).join(" · ");
  return (<>
    <ModulKopf anker="material" ueber={`${tt("Material")}${wocheText ? ` · ${wocheText}` : ""}`} titel="Material-Zentrale" satz={satz}
      kennzahl={{ wert: total, label: "Positionen" }}
      aktionen={[
        pruef > 0 && { text: `${pruef} ${tt(pruef === 1 ? "Rückgabe prüfen" : "Rückgaben prüfen")} →`, onClick: () => setSeg("ar"), anker: "material.kopf-rueckgaben" },
        knapp > 0 && { text: `${knapp} ${tt("Engpässe ansehen")}`, onClick: () => setSeg("woche"), art: pruef > 0 ? "ghost" : "dark", anker: "material.kopf-engpass" },
        { text: `📷 ${tt("QR-Verfolgung")}`, onClick: () => setSeg("verfolgung"), art: "ghost", anker: "material.kopf-qr" },
      ]} />
    <ModulBereiche anker="material" bereiche={MAT_BEREICHE} aktiv={bereichVonSeg(MAT_BEREICHE, seg, "planung")} onWahl={setSeg}
      reiterLabel={MAT_REITER_LABEL} zahlen={{ planung: knapp + pruef, lager: unterMindest }} />
  </>);
}
