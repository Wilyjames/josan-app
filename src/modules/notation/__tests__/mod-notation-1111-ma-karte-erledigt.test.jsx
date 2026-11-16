// ============================================================
//  MOD-NOTATION 1111 · ⑧ — LA CARTE DU TÉLÉPHONE RÉCLAMAIT UNE RÉPONSE POUR UNE AFFAIRE CLOSE.
//     Une affaire close à la main par la Disposition (« ✓ Erledigt ») sans
//     que l'homme ait répondu restait, sur SON écran, orange et marquée
//     « Antwort steht aus » — pour toujours, pendant que le titre de la
//     section comptait (0). La carte dit maintenant « erledigt ». RIEN
//     N'EST RETIRÉ : le champ reste, il peut toujours verser sa version au
//     dossier (la porte l'accepte, S65).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const LISTE = { wert: [] };
vi.mock("../hooks.js", () => ({
  useNotation: () => ({ laedt: true }),
  useMeineStellungnahmen: () => ({ laedt: false, liste: LISTE.wert,
    offen: LISTE.wert.filter((s) => s.status === "offen" && !s.beantwortet), antworten: async () => ({}) }),
}));
vi.mock("../../bestaetigung/index.js", () => ({
  useBestaetigung: () => ({ statusMap: {} }), alleSchichtenVon: () => [], offeneVon: () => [],
}));
const { default: MaStellungnahme } = await import("../components/MaStellungnahme.jsx");

const karte = (extra) => ({ id: "s1", betreff: "Vorfall", baustelle: "Gleis 4",
  angefragtAm: "2026-11-03T08:00:00.000Z", status: "offen", beantwortet: false, antwort: null, ...extra });
const zeige = (s) => { LISTE.wert = [s]; return renderToStaticMarkup(<MaStellungnahme me={{ id: "m1" }} />); };

describe("mod-notation 1111 ⑧ · la carte du Mitarbeiter", () => {
  it("affaire ouverte, pas de réponse : « Antwort steht aus », orange", () => {
    const html = zeige(karte());
    expect(html).toContain("Antwort steht aus");
    expect(html).toContain("kf-item orange");
  });
  it("affaire CLOSE sans réponse : « erledigt », plus de réclamation — et le champ reste", () => {
    const html = zeige(karte({ status: "erledigt" }));
    expect(html).not.toContain("Antwort steht aus");
    expect(html).toContain("erledigt");
    expect(html).not.toContain("kf-item orange");
    expect(html, "il peut toujours verser sa version").toContain("<textarea");
  });
  it("affaire répondue : inchangée", () => {
    const html = zeige(karte({ status: "erledigt", beantwortet: true,
      antwort: { text: "Der Zug fiel aus.", sprache: "de", beantwortetAm: "2026-11-04T08:00:00.000Z" } }));
    expect(html).toContain("beantwortet");
    expect(html).toContain("kf-item gruen");
    expect(html).not.toContain("<textarea");
  });
});
