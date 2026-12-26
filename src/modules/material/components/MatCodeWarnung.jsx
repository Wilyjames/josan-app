// ============================================================
//  EXT-02b · M1 · 28.10.2026 — LES CODES D'ARTICLE EN DOUBLE, NOMMÉS DANS
//  L'INVENTAIRE. Lecture seule : règle du propriétaire, on montre, on ne
//  fusionne pas, on n'efface rien. La collision vient de `matCodeKollisionen`
//  (n°287) — une seule autorité.
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { tt } from "../../../i18n.js";
import { matCodeKollisionen } from "../logic.js";

export default function MatCodeWarnung({ inventar = [] }) {
  const doppelt = [...matCodeKollisionen(inventar)];
  if (!doppelt.length) return null;
  return (
    <div className="warnrow" data-anker="mat.inventar.code-doppelt">
      {zeichen("⚠")} {tt("Artikelcode nicht eindeutig — Etikett und Scan treffen mehrere Artikel")}:{" "}
      {doppelt.map(([code, arr]) => `${code} (${arr.map((a) => a.name || a.id).join(" / ")})`).join(" · ")}
    </div>
  );
}
