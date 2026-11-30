// ============================================================
//  M9 (01.12) · LOT g ② — ProjektierungBereich : le PDF Material/Personal (bedarfPdfOeffnen).
//  Hier : `window.open(url, "_blank", "noopener")` APRÈS l'await de la fabrication — refusé sans un mot par la PWA iOS.
//  AN (`ui:fuenf_maengel_1201`) : la porte de sortie de MOBIL-B (pdfZeigen → lib/dateiAusgabe.js) :
//  au bureau l'onglet, synchrone dans l'appel ; au téléphone le partage, sinon le lecteur intégré.
//  AUS : le window.open d'hier, à l'identique.
//  Le banc exécute LE CORPS RÉEL de bedarfPdfOeffnen (extrait du fichier), avec la vraie porte (ergebnis.pdfZeigen).
//  ROUGE sans le correctif (AN ouvre encore window.open au téléphone, le lecteur ne reçoit rien). Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { geraet } from "../mobil-b/_geraet.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { dateiLeserWirtSetzen, AUSGABE } from "../../lib/dateiAusgabe.js";
import { pdfZeigen } from "../../modules/projektierung/ergebnis.js";
import { fuenfMaengelAn } from "../../lib/fuenfMaengel.js";

const QUELLE = readFileSync(new URL("../../modules/projektierung/components/ProjektierungBereich.jsx", import.meta.url), "utf8");
const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]);

/** Le corps de `bedarfPdfOeffnen`, tel qu'il est dans le fichier ; `import("pdf-lib")` remplacé par un faux. */
function oeffnenAusQuelle() {
  const i = QUELLE.indexOf("async function bedarfPdfOeffnen() {");
  const j = QUELLE.indexOf("\n  }\n", i);
  const koerper = QUELLE.slice(QUELLE.indexOf("{", i) + 1, j).replace('await import("pdf-lib")', "({ faux: true })");
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  const f = new AsyncFunction("bedarfPdf", "pdfZeigen", "fuenfMaengelAn", "dossier", "plan", "m", "firma", "bedarf", "toast", "tt", koerper);
  const toasts = [];
  const lauf = () => f(async () => ({ bytes: PDF, dateiname: "Bedarf-SP-0042.pdf" }), pdfZeigen, fuenfMaengelAn, {}, {}, {}, {}, {}, (t) => toasts.push(t), (s) => s);
  return { lauf, toasts };
}

let spur = null; let weg = null;
afterEach(() => { if (spur) spur.zurueck(); spur = null; if (weg) weg(); weg = null; schalterLeserSetzen(null); });
const karte = (an) => schalterLeserSetzen(() => (an ? { "ui:fuenf_maengel_1201": "an" } : {}));

describe("M9 ② · Projektierung — PDF Material/Personal", () => {
  it("AUS : le window.open d'hier, avec « noopener » (rien d'autre)", async () => {
    karte(false);
    spur = geraet({ mobil: false });
    const { lauf, toasts } = oeffnenAusQuelle();
    await lauf();
    expect(spur.geoeffnet).toEqual([{ url: "blob:banc/1", ziel: "_blank" }]);
    expect(toasts).toEqual([]);
  });
  it("AN, bureau : l'onglet, par la porte (synchrone), une seule fois", async () => {
    karte(true);
    spur = geraet({ mobil: false, open: () => ({}) });
    const { lauf, toasts } = oeffnenAusQuelle();
    await lauf();
    expect(spur.geoeffnet).toHaveLength(1);
    expect(spur.klicks).toEqual([]);
    expect(toasts).toEqual([]);
  });
  it("AN, téléphone sans partage : le lecteur intégré, AUCUN window.open", async () => {
    karte(true);
    spur = geraet({ mobil: true, teilen: false });
    const recu = [];
    weg = dateiLeserWirtSetzen((e) => recu.push(e));
    const { lauf } = oeffnenAusQuelle();
    await lauf();
    expect(spur.geoeffnet).toEqual([]);
    expect(recu.map((e) => e.name)).toEqual(["Bedarf-SP-0042.pdf"]);
  });
  it("AN, téléphone qui partage : la fenêtre de partage", async () => {
    karte(true);
    spur = geraet({ mobil: true, teilen: true });
    const { lauf } = oeffnenAusQuelle();
    await lauf();
    expect(spur.geoeffnet).toEqual([]);
    expect(spur.geteilt).toHaveLength(1);
    expect(spur.geteilt[0].files[0].name).toBe("Bedarf-SP-0042.pdf");
    expect(AUSGABE.GETEILT).toBe("geteilt");
  });
});
