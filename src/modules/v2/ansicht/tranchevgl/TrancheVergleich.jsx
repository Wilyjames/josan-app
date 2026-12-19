// ============================================================
//  V2 · « ERSTE TRANCHE » DANS LE VERGLEICH (concept 17.2 ⑤ ; audit B K4) — sous les variantes du Vergleich
//  (ansicht/V2Vergleich.jsx, ligne existante complétée) : la question de la tranche, par Baustelle la MÊME Kennung que dans
//  Lage, Wochenplan et Dossier, einzeln / zusammen, puis ohne / mit Verstärkung Y. Sur COPIE, rien n'est écrit.
//  Clé concept:v2_vergleich_tranche_1218 AUS → null (octet).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { VerdiktChip } from "../Teile.jsx";
import { trancheVergleich } from "./modell.js";
import { vergleichTrancheAn } from "./schalter.js";
import { TV_CSS } from "./stil.js";

// RECETTE VISUELLE 19.12 (PRIORITÉ 1) : à 390, le tableau forcé à 100 % de largeur faisait sortir les en-têtes de ligne et
// les pastilles (sans retour à la ligne) de leur cellule, sur la voisine : il prend sa largeur et son cadre .v2e-scroll défile. Rendu seulement par cet écran (clé AN) : AUS → null, rien ne change.
export const TRANCHE_CSS = ".v2e [data-v2-tranche-vergleich] .v2e-scroll>table{width:max-content;min-width:100%}";
export function TrancheVergleich() {
  const t = useMemo(() => trancheVergleich(), []);
  return (
    <div className="v2e-karte" data-v2-tranche-vergleich=""><style>{TV_CSS}</style><style>{TRANCHE_CSS}</style>
      <p className="v2e-ueber">{tt("Erste Tranche · gleiche Kennung wie Lage, Wochenplan und Dossier")}</p>
      <h3>{tt(t.frage)}</h3>
      <p className="v2e-leise">{tt(t.tag)} · {tt("Kopie")}</p>
      <div className="v2e-scroll"><table data-tabelle="tranche-einzeln-zusammen">
        <thead><tr><th scope="col">{tt("Baustelle")}</th><th scope="col">{tt("Kennung")}</th><th scope="col">{tt("heute (einzeln)")}</th><th scope="col">{tt("zusammen (V2)")}</th></tr></thead>
        <tbody>{t.zeilen.map((z) => (
          <tr key={z.baustelle} data-baustelle={z.baustelle} data-verdikt-id={z.verdiktId || ""}>
            <th scope="row">{tt("Baustelle")} {z.baustelle} · {z.funktion}</th>
            <td data-label={tt("Kennung")}>{z.zustand ? <VerdiktChip v={{ id: z.verdiktId, zustand: z.zustand }} /> : null} <span className="v2e-id" title={z.verdiktId || ""}>{z.kurz || tt("nicht gelesen")}</span></td>
            <td data-label={tt("heute (einzeln)")}>{tt(z.einzeln)}</td><td data-label={tt("zusammen (V2)")}>{tt(z.zusammen)}</td>
          </tr>
        ))}</tbody>
      </table></div>
      <div className="v2e-scroll"><table data-tabelle="tranche-verstaerkung">
        <thead><tr><th scope="col" /><th scope="col">{tt("ohne Verstärkung")}</th><th scope="col">{tt("mit Verstärkung Y (Kopie)")}</th></tr></thead>
        <tbody>{t.mitVerstaerkung.map((z) => <tr key={z.was}><th scope="row">{tt(z.was)}</th><td data-label={tt("ohne Verstärkung")}>{tt(z.ohne)}</td><td data-label={tt("mit Verstärkung Y (Kopie)")}>{z.mit === "nicht gemessen" ? <span className="v2e-ng">{tt(z.mit)}</span> : tt(z.mit)}</td></tr>)}</tbody>
      </table></div>
    </div>
  );
}

export function trancheVergleichDazu({ an = vergleichTrancheAn } = {}) {
  if (!an()) return null;
  return <TrancheVergleich />;
}
