// MA-1 · 24.12.2026 (J2) — sans réseau, « Du hast abgesagt » ne dit pas que l'Einsatzleitung organise déjà.
import { readFileSync } from "node:fs";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
let wartet = false;
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), zeileWartet: (k, id, liste) => wartet && k === "state:fahrgemeinschaften" && liste === "fahrgemeinschaften" && id === "fg1" }));
import FgWartet from "../../modules/fahrgemeinschaft/components/FgWartet.jsx";
const text = (id) => renderToStaticMarkup(<FgWartet id={id}>Die Einsatzleitung organisiert neu.</FgWartet>).replace(/<[^>]*>/g, "");

describe("la réponse encore sur le téléphone", () => {
  it("en attente : wartet auf Netz ; partie, ou une autre voiture : la phrase d'avant", () => {
    wartet = true; expect(text("fg1")).toBe("⏳ wartet auf Netz, die Einsatzleitung weiß es noch nicht"); expect(text("fg2")).toBe("Die Einsatzleitung organisiert neu.");
    wartet = false; expect(text("fg1")).toBe("Die Einsatzleitung organisiert neu.");
  });
  it("les trois écrans passent par là, plus une phrase nue", () => {
    for (const f of ["maDesign2/plan/Plan.jsx", "maHeute/components/SchichtFahrgemeinschaft.jsx", "ma-profil/ProfilMaquette.jsx"]) {
      const q = readFileSync(`src/modules/${f}`, "utf8"), nackt = q.split("\n").filter((z) => /organisiert neu\."/.test(z) && !/<FgWartet/.test(z));
      expect(nackt).toEqual([]); expect(q).toMatch(/<FgWartet id=/);
    }
  });
});
