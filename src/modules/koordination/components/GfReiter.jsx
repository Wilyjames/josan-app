// ============================================================
//  GF-04 · gf38 L6 (train 41, C1a, M2.a2-durch, 14.11.2026 ; décision M4 …44fl) — les 4 écrans
//  de la Geschäftsführung en ONGLETS de la vue gfcockpit : Aufgabenblick, Lagebild, Abteilungen
//  im Blick, Steuerung & Leitlinien. Même vue, même droit (ansicht.gfcockpit) : rien de neuf dans
//  DISPO_ALLOW, aucune migration. Monté seulement sous read_from["gf:profil_v2"] = "an", pour
//  chefin, quand App.jsx montre le menu GF (gfReiterAktiv, prop `gfReiter`) ; AUS : GfCockpit rend le cockpit d'aujourd'hui, sans ce fichier.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { GF_REITER, GF_REITER_START } from "../gfKontrolle.js";

export default function GfReiter({ Innen = null, p = null } = {}) {
  const [reiter, setReiter] = useState(GF_REITER_START);
  return (
    <div data-anker="gf38.reiter">
      <div role="tablist" aria-label={tt("Geschäftsführung")} style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "0 0 10px" }}>
        {GF_REITER.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={reiter === id} data-anker={"gf38.reiter." + id}
            className={reiter === id ? "btn-prim" : "btn-ghost"} style={{ minHeight: 44 }} onClick={() => setReiter(id)}>{tt(label)}</button>
        ))}
      </div>
      {typeof Innen === "function" ? <Innen key={reiter} {...(p || {})} view={reiter} /> : null}   {/* sans gastgeber (rendu seul, banc audit-schirm-rendu) : les onglets, rien dessous */}
    </div>
  );
}
