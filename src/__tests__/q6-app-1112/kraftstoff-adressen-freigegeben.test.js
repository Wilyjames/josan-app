// Q6 (12.11, PATCH App.jsx posé par A.chef-uniques) — Kraftstoff › Adressen : « Freigegeben für dich ».
// Le banc rend la VRAIE expression d'App.jsx (ligne data-anker="kraftstoff-adressen.nur-lesen") pour deux comptes Kraftstoff :
// avec une ligne rechte_je_konto (le droit vient SEULEMENT du compte) → le petit texte ; sans ligne → le motif « Nur lesen » d'aujourd'hui.
// Et pour un rôle qui a le droit par sa liste (master) → rien, comme avant. Sous AUS, jeKontoFreigabe rend false : DOM d'aujourd'hui.
import { describe, it, expect } from "vitest";
import { jsxAusfuehren, zeile, klammerAb } from "../lot-c-app-1111/_app.js";

const Z = zeile('data-anker="kraftstoff-adressen.nur-lesen"');
const AUSDRUCK = klammerAb(Z, Z.indexOf("{!darfBaustellenAdresseBearbeiten(drole)")).slice(1, -1);

async function rendu({ darf, freigabe, drole = "kraftstoff" }) {
  const gefragt = [];
  const el = await jsxAusfuehren(AUSDRUCK, { drole, tt: (x) => x,
    darfBaustellenAdresseBearbeiten: () => darf,
    jeKontoFreigabe: (name, d) => { gefragt.push([name, d]); return freigabe; } });
  return { el, gefragt };
}
const anker = (el) => (el && el.props ? el.props["data-anker"] : null);

describe("Q6 — Kraftstoff › Adressen dit « Freigegeben für dich »", () => {
  it("compte Kraftstoff AVEC sa ligne (droit par le compte seul) : « Freigegeben für dich »", async () => {
    const { el, gefragt } = await rendu({ darf: true, freigabe: true });
    expect(anker(el)).toBe("kraftstoff-adressen.freigegeben");
    expect(el.kinder).toEqual(["Freigegeben für dich"]);
    expect(gefragt).toEqual([["baustellen.adresse_bearbeiten", "kraftstoff"]]);
  });
  it("compte Kraftstoff SANS ligne : le motif « Nur lesen » d'aujourd'hui, la ligne du compte n'est pas lue", async () => {
    const { el, gefragt } = await rendu({ darf: false, freigabe: false });
    expect(anker(el)).toBe("kraftstoff-adressen.nur-lesen");
    expect(String(el.kinder[0])).toContain("🔒 Nur lesen");
    expect(gefragt).toEqual([]);
  });
  it("droit par la liste du rôle (master) ou interrupteur AUS : rien de neuf", async () => {
    const { el } = await rendu({ darf: true, freigabe: false, drole: "master" });
    expect(el).toBe(false);
  });
  it("l'import vient de lib/rechte.js, sur la même ligne (aucune ligne insérée)", () => {
    expect(zeile('from "../lib/rechte.js"')).toContain("import { rechteGeladen, schreibListeSetzen, jeKontoFreigabe } from \"../lib/rechte.js\"");
  });
});
