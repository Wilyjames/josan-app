// 24.12.2026 — la question avant la Freigabe dit ce que la Freigabe fait : un autre Brutto la rend caduque, seul le Büro est verrouillé.
import fs from "node:fs";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const MAG = vi.hoisted(() => new Map());
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (MAG.has(k) ? MAG.get(k) : d) }));
import { sammelRueckfrage } from "../../modules/lohn/components/sammelRueckfrage.jsx";
import { istFreigegeben, lohnRepository, LOHN_FREIGABE_KEY } from "../../modules/lohn/repository.js";

describe("la phrase et la règle", () => {
  const F = { "2026-11|m1": { status: "freigegeben", brutto: 160 } };
  it("Stunden ou Satz changés : la Freigabe ne vaut plus ; l'heure Büro, elle, est refusée", async () => {
    expect(istFreigegeben(F, "2026-11", "m1", { brutto: 160 })).toBe(true); expect(istFreigegeben(F, "2026-11", "m1", { brutto: 180 })).toBe(false);
    MAG.set(LOHN_FREIGABE_KEY, F); expect(await lohnRepository.freigabeSperre({ monat: "2026-11", mitarbeiterId: "m1" })).toMatch(/erst Freigabe zurücknehmen/);
  });
  it("les deux questions (une personne, toutes) le disent ainsi", () => {
    const alle = renderToStaticMarkup(sammelRueckfrage({ frei: [{ mitarbeiterId: "m1", name: "MA-Probe", auszahlung: 160 }] }, "2026-11").details), eine = fs.readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    for (const t of [alle, eine]) { expect(t).not.toMatch(/sind Stunden und Sätze dieses Monats .{0,30} gesperrt/); expect(t).toMatch(/Ändern sich danach Stunden oder Sätze, gilt sie nicht mehr/); expect(t).toMatch(/Nur Büro-Stunden sind gesperrt/); }
  });
});
