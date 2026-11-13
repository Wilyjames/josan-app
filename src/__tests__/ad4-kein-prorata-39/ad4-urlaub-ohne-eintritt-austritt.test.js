// AD-4 LAISSÉ (refus écrit du propriétaire du 11.11, verdict M4 …qwim ; ordre M2.chef-37 …644h) —
// CE BANC FIGE LE FAIT : aucun calcul de congés ne lit la date d'entrée ni de sortie.
// urlaubRest, urlaubRestAnzeige, urlaubAnspruchAnzeige et le défaut du contrat
// (urlaubsAnspruchStandard) rendent le MÊME résultat quelle que soit l'entrée ou la sortie posée
// sur la fiche (ma.eintritt / ma.austritt, et les mêmes champs recopiés sur le compte).
// Si un jour un prorata d'entrée/sortie arrive, ce banc rougit : c'est voulu, il faut alors
// une décision du propriétaire. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { urlaubRest, urlaubRestAnzeige, urlaubAnspruchAnzeige } from "../../modules/verwaltung/logic.js";
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js";

const NOW = new Date("2026-11-13T10:00:00.000Z");
const DATEN = [
  {},
  { eintritt: "2026-01-01" },
  { eintritt: "2026-07-01" },
  { eintritt: "2026-10-15", austritt: "2026-12-31" },
  { eintritt: "2025-03-01", austritt: "2026-04-30" },
  { austritt: "2026-02-28" },
];
const MAS = [
  { name: "Vollzeit Erfunden", vertrag: "vollzeit" },
  { name: "Teilzeit Erfunden", vertrag: "teilzeit" },
  { name: "Eigen Erfunden", vertrag: "vollzeit", urlaubTage: 30 },
];
const KONTEN = [
  { jahr: 2026, anspruch: 24, uebertrag: 3, genommen: 5 },
  { jahr: 2026, anspruch: "", uebertrag: 0, genommen: 2 },
  { jahr: 2025, anspruch: 24, uebertrag: 0, genommen: 4 },
];

function alles(ma, konto) {
  const standard = urlaubsAnspruchStandard(ma);
  return {
    standard,
    rest: urlaubRest(konto, NOW, standard),
    anzeige: urlaubRestAnzeige(konto, NOW, standard),
    anspruch: urlaubAnspruchAnzeige(konto, standard),
  };
}

describe("AD-4 laissé — aucun prorata d'entrée ou de sortie sur les congés", () => {
  for (const ma of MAS) for (const konto of KONTEN) {
    it(`${ma.name}, compte ${JSON.stringify(konto)} : même résultat pour toute entrée/sortie`, () => {
      const ref = alles(ma, konto);
      for (const d of DATEN) {
        expect(alles({ ...ma, ...d }, { ...konto, ...d })).toEqual(ref);
      }
    });
  }
  it("témoin : le défaut du contrat se lit bien (24 Vollzeit, 12 Teilzeit, 30 saisi)", () => {
    expect(MAS.map((m) => urlaubsAnspruchStandard(m))).toEqual([24, 12, 30]);
  });
});
