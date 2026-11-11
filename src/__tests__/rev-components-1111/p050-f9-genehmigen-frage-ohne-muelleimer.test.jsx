// (repris de a/parcours-050-1111, vert depuis rev-components 13 / 757f2e2552 — TRANCHÉ : 🗑 seulement pour une suppression, ⚠ sinon ; plus prudent que « ⚠ partout » car la suppression garde son signe, banc P062 témoin) — était ROUGE VOULU : la boîte « Antrag genehmigen? » (Kommunikation › Anträge › Genehmigen) porte en tête une
// CORBEILLE 🗑 sur fond rouge : la boîte de la maison dessine 🗑 pour TOUTE question `gefahr` (et `gefahr`
// vaut true par défaut), alors qu'on approuve un congé, on ne supprime rien. Le signe ment sur l'acte
// (128 appels `gefahr:true`, dont des validations, des envois et des clôtures) — à verdir par la correction
// dans src/components/Bestaetigen.jsx:81, recommandation la plus prudente (aucun appelant touché) :
//   {gefahr ? "⚠" : "?"}
// (⚠ dit « attention, conséquence » et reste juste pour une suppression ; la feuille palette MA masque déjà
// le glyphe, ma-shell.css « .antrag-ic{font-size:0;color:transparent} », donc l'app MA ne change pas.)
//
// PARCOURS 050 (Verwaltung, téléphone 390×844, 11.11.2026), monde de banc local : Anträge › Urlaub d'un
// MA inventé › « Genehmigen » → « 🗑 Antrag genehmigen? … Ja, genehmigen ».
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Bestaetigen from "../../components/Bestaetigen.jsx";

const kopfIcon = (p) => {
  const html = renderToStaticMarkup(createElement(Bestaetigen, { onOk: () => {}, onAbbrechen: () => {}, ...p }));
  const m = /<span class="antrag-ic"[^>]*>([^<]*)<\/span>/.exec(html);
  return m ? m[1].trim() : null;
};

describe("PARCOURS 050 · une approbation ne s'annonce pas par une corbeille", () => {
  it("« Antrag genehmigen? » (gefahr) → pas de 🗑", () => {
    const ic = kopfIcon({ titel: "Antrag genehmigen?", text: "Dorian Probe · Urlaub", gefahr: true, okLabel: "Ja, genehmigen" });
    expect(ic).not.toBeNull();
    expect(ic).not.toBe("🗑");
  });
  it("témoin : une question sans danger garde « ? »", () => {
    expect(kopfIcon({ titel: "Baustelle archivieren?", gefahr: false })).toBe("?");
  });
});
