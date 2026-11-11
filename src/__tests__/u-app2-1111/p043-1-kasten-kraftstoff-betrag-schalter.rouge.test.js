// P043-1 — le Kasten du Wochenplan (« ⛽ Kraftstoff & Tankbelege ») montre les € à un profil qui lit « ••• » pour
// le MÊME chiffre au Baustellen-Postfach (règle `betragFormat`, modules/dateien/postfachGeld.js, décision du 10.11).
// Masquer RÉDUIT ce qu'un profil voit → interrupteur AUS (PROTOCOLE §5) :
//   app_config.read_from["kasten_kraftstoff_betrag"] = "ein"  → la règle du Postfach vaut aussi au Kasten ;
//   absent / autre valeur (AUS, défaut)                          → l'écran d'aujourd'hui, à l'octet.
// Le banc exécute la vraie ligne `const leer=…` et le vrai élément <div className="k2-fuel"> d'App.jsx.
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
    tt: (x) => x, euro, drole, betragFormat, readFromKarte: () => karte,
  });
  return textVon(baum);
}
const EIN = { kasten_kraftstoff_betrag: "ein" };

describe("A.u-app2 · P043-1 — les € du Kasten suivent la règle du Baustellen-Postfach (interrupteur)", () => {
  it("interrupteur EIN, Verwaltung (pas un profil argent) : « ••• » aux quatre montants, km et litres restent", async () => {
    const t = await kasten("verwaltung", EIN);
    expect(t).toContain("220,0 km");
    expect(t).toContain("17,6 L");
    expect(t).not.toContain("€");
    expect(t.split("•••").length - 1).toBe(4);   // Σ Verbrauch, Σ Pauschal, deux Tankbelege
  });
  it("interrupteur EIN, Geschäftsführung (profil argent) : les montants restent", async () => {
    const t = await kasten("chefin", EIN);
    for (const s of ["87,40 €", "12,50 €", "64,90 €", "30,00 €"]) expect(t).toContain(s);
    expect(t).not.toContain("•••");
  });
  it("interrupteur AUS (carte absente, vide, autre valeur) : l'écran d'aujourd'hui, même pour Verwaltung", async () => {
    for (const karte of [null, {}, { kasten_kraftstoff_betrag: "aus" }]) {
      const t = await kasten("verwaltung", karte);
      for (const s of ["220,0 km", "17,6 L", "87,40 €", "12,50 €", "64,90 €", "30,00 €"]) expect(t).toContain(s);
      expect(t).not.toContain("•••");
    }
  });
});
