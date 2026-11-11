// A.u-app2 · P023-D1 (décision M1 adoptée, bus 20261111T035556Z-M1-A-rpz0) — les € Kraftstoff du Wochenplan
// masqués à l'Einsatzleitung, derrière un interrupteur AUS. TRANCHÉ (PROTOCOLE §5, ordre du chef « même logique kEuro
// que P043-1, sans élargir P043-1 ») : les lignes visées (App.jsx:11099, 11104) passent déjà par `kEuro` de P043-1,
// dont la règle est `betragFormat` — celle que la décision cite. Un SECOND interrupteur sur les mêmes lignes ferait
// deux vérités pour un chiffre ; donc P023-D1 = interrupteur `kasten_kraftstoff_betrag` (fiche docs/schalter/
// kasten-kraftstoff-betrag.md). Si A.inter fixe un autre nom commun avec la part fuhrpark : 1 ligne (11089) + la fiche.
import { describe, it, expect } from "vitest";
import { APP, zeileNr, jsxAusfuehren, textVon } from "./_app.js";
import { euro } from "../../lib/format.js";
import { betragFormat } from "../../modules/dateien/postfachGeld.js";

async function kasten(drole, karte) {
  const zLeer = zeileNr("const leer=!kf.anfragen.length&&!tbs.length");
  const zDiv = zeileNr('<div className="k2-fuel">');
  expect(zDiv).toBe(zLeer + 1);
  let zEnde = zDiv;
  while (!APP[zEnde].includes("</div>);})()}")) zEnde++;
  expect(zEnde - zDiv).toBeLessThan(40);
  const rumpf = APP.slice(zDiv, zEnde + 1).join("\n").replace(/\}\)\(\)\}\s*$/, "");   // « return(<div className="k2-fuel">…</div>); »
  const baum = await jsxAusfuehren(`(()=>{${APP[zLeer]}\n${rumpf}})()`, {
    kf: { anfragen: [{}], km: 220, hatLiter: true, liter: 17.6, betrag: 87.4 },
    tbs: [{ belegId: "b1", maName: "Fahrer Eins", note: "Bank", belegBetrag: 64.9 }, { belegId: "b2", maName: "Fahrer Zwei", betragGesendet: 30 }],
    pauschalAnteil: 12.5, pauschal: { anzahlBaustellen: 3 },
    tt: (x) => x, euro, drole, betragFormat, kastenKarte: () => karte,
  });
  return textVon(baum);
}
const EIN = { kasten_kraftstoff_betrag: "ein" };


describe("A.u-app2 · P023-D1 — Einsatzleitung : les € Kraftstoff du Wochenplan derrière l'interrupteur", () => {
  it("EIN, Einsatzleitung : aucun €, « ••• » aux quatre montants ; km et litres restent", async () => {
    const t = await kasten("einsatzleiter", EIN);
    expect(t).not.toContain("€");
    expect(t.split("•••").length - 1).toBe(4);
    expect(t).toContain("220,0 km");
  });
  it("EIN, profil kraftstoff : les montants restent lisibles", async () => {
    const t = await kasten("kraftstoff", EIN);
    for (const s of ["87,40 €", "12,50 €"]) expect(t).toContain(s);
  });
  it("AUS (défaut) : l'Einsatzleitung voit l'écran d'aujourd'hui", async () => {
    const t = await kasten("einsatzleiter", {});
    for (const s of ["87,40 €", "12,50 €", "64,90 €", "30,00 €"]) expect(t).toContain(s);
    expect(t).not.toContain("•••");
  });
});
