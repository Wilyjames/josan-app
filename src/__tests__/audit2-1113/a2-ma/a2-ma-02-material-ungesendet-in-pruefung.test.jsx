// AUDIT2-1113 · A2-ma-02 (MAJEUR) — Material du Mitarbeiter (maB3/MaterialMa.jsx), « Mein Verlauf ».
// Une Rückgabe que le serveur n'a JAMAIS reçue (garée sur le téléphone : « Nicht gesendet — liegt nur auf diesem Gerät »,
// material/rueckgabeTuer.js) entre dans la liste par mitGeparkten (MaterialMa.jsx:44). Le compteur « in Prüfung » l'exclut
// (ohneUngesendete, l.65), mais meinVerlauf reçoit la liste NON filtrée (l.68) et verlaufEtikett l'appelle « Rückgabe in Prüfung »
// (verlaufFenster.js:25) : le MA lit qu'elle est envoyée et en examen, alors qu'elle n'existe que sur son appareil.
// ROUGE sur ee18deeb2c ; VERT quand la ligne dit « Nicht gesendet … » (ou n'est plus présentée comme « in Prüfung »). Cas inventé.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const jetzt = new Date().toISOString();
const GEPARKT = { id: "r1", artikelId: "lam", baustelle: "BS-1", menge: 1, maId: "ma-13", maName: "MA-13", status: "pruefung", createdAt: jetzt };
vi.mock("../../../modules/material/hooks.js", () => ({ useMaterial: () => ({ laedt: false,
  inventar: [{ id: "lam", name: "Lampe", einheit: "Stück", kategorie: "sonstiges", bestand: 5 }],
  bewegungen: [{ id: "b3", typ: "ausgabe", artikelId: "lam", baustelle: "BS-1", menge: 2, empfaenger: "MA-13", empfaengerId: "ma-13", ts: jetzt, empfangBestaetigt: true }],
  rueckgaben: [] }) }));
vi.mock("../../../modules/material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
// La file du téléphone : UNE Rückgabe garée, jamais arrivée au serveur (ce que geparkteRueckgaben lit dans le stockage local).
vi.mock("../../../modules/material/rueckgabeTuer.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    mitGeparkten: (l) => [...(Array.isArray(l) ? l : []), GEPARKT],
    nichtGesendetIds: () => new Set(["r1"]),
    ausstehendeRueckgaben: () => [] };
});
import MaterialMa from "../../../modules/maB3/MaterialMa.jsx";
import { NICHT_GESENDET_WORT } from "../../../modules/material/rueckgabeTuer.js";

describe("A2-ma-02 · Material : une Rückgabe non envoyée ne se dit jamais « in Prüfung »", () => {
  const h = renderToStaticMarkup(<MaterialMa maName="MA-13" maId="ma-13" />);
  it("le Verlauf ne présente pas la Rückgabe garée comme « Rückgabe in Prüfung »", () => {
    expect(h).not.toContain("Rückgabe in Prüfung");
  });
  it("s'il la montre, il dit qu'elle n'est pas envoyée", () => {
    if (h.includes("Lampe · 1 Stück")) expect(h).toContain(NICHT_GESENDET_WORT);
  });
});
