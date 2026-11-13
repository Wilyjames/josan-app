// g3 · audit 3e tour — akte.js : « ein Mensch entscheidet » sans geste pour décider.
// Deux Baustellen ont chacune leur Akte ; le plan pose ensuite la même A-Nummer
// sur les deux (baustellenRegister les fusionne). La grappe touche deux dossiers :
// akteKonsolidieren rend `mehrdeutig`, la Checkliste affiche l'alerte rouge et
// cache « Entwurf speichern » (Checkliste.jsx:699) — mais aucun écran n'offre de
// trancher (pas de bouton, akteNummerKorrigieren / aktenRepository.setzen sans appelant).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenRegister } from "../../../modules/projekte/logic.js";
import { akteKonsolidieren, akteFuerGruppe } from "../../../lib/akte.js";

const jetzt = new Date("2026-11-13T10:00:00Z");
function kasten(name, anr) {
  const b = emptyBlock();
  b.titles[0] = name;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde X", anr };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "300 SAS", gemeldet: "MA-FIKTIV-1", abgerechnet: "", auto: "" } : null)) }];
  return b;
}
const woche = (blocks) => ({ tag: "09.11-15.11.26", monday: new Date("2026-11-09T00:00:00Z").toISOString(), blocks });
const grappen = (weeks) => baustellenRegister({ weeks }).flatMap((g) => g.eintraege);

describe("g3 · akte — une grappe « mehrdeutig » doit avoir une issue", () => {
  it("prémisse (chemin réel) : deux Akten, puis une A-Nr commune → mehrdeutig, plus de dossier", () => {
    let reg = { eintraege: [], zaehler: {} };
    for (const g of grappen([woche([kasten("BAU-NORD-FIKTIV", "A-1001"), kasten("BAU-SUED-FIKTIV", "A-2002")])])) {
      reg = akteKonsolidieren(reg, { gruppe: g, jetzt }).register;
    }
    expect(reg.eintraege.length).toBe(2);
    const spaeter = grappen([woche([kasten("BAU-NORD-FIKTIV", "A-1001"), kasten("BAU-SUED-FIKTIV", "A-2002"), kasten("BAU-NORD-FIKTIV", "A-2002")])]);
    expect(spaeter.length, "le registre fusionne les deux par l'A-Nr commune").toBe(1);
    const r = akteKonsolidieren(reg, { gruppe: spaeter[0], jetzt });
    expect(r.mehrdeutig.length).toBe(2);
    expect(akteFuerGruppe(reg, spaeter[0])).toBe(null);
  });
  it("attendu : l'alerte « ein Mensch entscheidet » de la Checkliste porte un geste pour décider", () => {
    const src = readFileSync("src/modules/projekte/components/Checkliste.jsx", "utf8");
    const i = src.indexOf("abgleich.stand === ABGLEICH.MEHRDEUTIG && (");
    expect(i).toBeGreaterThan(0);
    const block = src.slice(i, src.indexOf(")}", i));
    expect(block, "un bouton (rattacher / fusionner / choisir le dossier) dans le bloc MEHRDEUTIG").toMatch(/<button/);
  });
});
