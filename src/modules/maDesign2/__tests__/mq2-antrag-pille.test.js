// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:11Z / 00:29Z, recette APRÈS-A) — la pilule « Ein Antrag von dir wartet noch auf eine
//  Antwort » (bande Josan, fin de page) flottait seule sous la 1re carte (Plan, Material…), s'étirait au bureau et
//  passait sur la liste de Team. Le suivi d'un Antrag vit dans Team > Für dich > Gesendet : retirée des écrans MA.
//   ① beifahrerMitarbeiterBand({ …, ohneAntrag: true }) écarte la phrase, garde les autres ; sans l'option, rien ne
//      change ; la coque MA (App.jsx) passe ohneAntrag ;
//   ② sonde (scripts/css-mobil/ma-antrag-pille.mjs, monde démo enno-sandmark + sverre-morgental — un Antrag en attente
//      chacun —, six onglets, 390/1440, clair/sombre) : 0 ;
//   ③ mutants : option retirée → la phrase revient ; relevé du mutant (phrase remise dans la bande) rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { beifahrerMitarbeiterBand, BEIFAHRER_TEXT } from "../../../lib/smart/beifahrerMitarbeiter.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const RUF = "beifahrerMitarbeiterBand({data:{antraege},person:maPerson,welt:maWelt,vorschau:maVorschau,tab,ohneAntrag:true})";
const P = { data: { antraege: [{ id: "a1", typ: "urlaub", status: "beantragt", mitarbeiterId: "m1", mitarbeiterName: "Probe Muster" }] },
  person: { name: "Probe Muster", maId: "m1" }, welt: null, vorschau: null, tab: "plan" };
const texte = (b) => b.saetze.map((s) => s.text);

describe("MA-DESIGN-2c · la pilule « Antrag wartet » quitte les écrans MA", () => {
  it("① option ohneAntrag ; la coque la passe", () => {
    expect(texte(beifahrerMitarbeiterBand(P))).toContain(BEIFAHRER_TEXT.ANTRAG_OFFEN);
    const ohne = beifahrerMitarbeiterBand({ ...P, ohneAntrag: true });
    expect(texte(ohne)).not.toContain(BEIFAHRER_TEXT.ANTRAG_OFFEN);
    expect(texte(beifahrerMitarbeiterBand({ ...P, ohneAntrag: true, data: null }))).toEqual(texte(beifahrerMitarbeiterBand({ ...P, data: null })));
    expect(APP).toContain(RUF); // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("② sonde : 0 sur six onglets, réel et vide, 390/1440, clair/sombre", () => {
    const j = json("ma-antrag-pille.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(8);
  });
  it("③ mutants → rouge", () => {
    expect(APP.replace(RUF, RUF.replace(",ohneAntrag:true", ""))).not.toContain(RUF);
    const mu = json("ma-antrag-pille-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBe(48);
  });
});
