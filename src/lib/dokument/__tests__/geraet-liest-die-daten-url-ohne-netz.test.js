// ============================================================
//  02.10.2026 — LE PDF D'UN DOCUMENT NE DESCENDAIT PAS EN LIGNE.
//
//  LE FAIT, mesuré le 01.10 sur le staging par la sonde u-dokument-ansicht :
//  « aucun PDF n est descendu en 45 s apres dokument.pdf », et à la console
//  « Connecting to 'data:application/pdf…' violates … Content Security
//  Policy ». `geraet.js#alsBlob` lisait la data URL par `fetch` ; la politique
//  de l'application (`connect-src`) ne nomme pas `data:`.
//
//  Banc d'unité : il prouve que la pièce se décode SANS appel réseau, et que
//  la politique n'a pas été élargie pour faire passer le détour. Il ne prouve
//  pas qu'un fichier descend sur un téléphone : cela se regarde à l'écran,
//  en ligne, après la bascule.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { alsDatei, pdfOctets } from "../geraet.js";

const OCTETS = Uint8Array.from([37, 80, 68, 70, 45, 49, 46, 55, 10, 0, 255, 128, 7]);   // « %PDF-1.7 » puis du binaire
const DATEI = { name: "Josan_Probe_v1.pdf", type: "application/pdf",
  data: "data:application/pdf;base64," + globalThis.Buffer.from(OCTETS).toString("base64") };

afterEach(() => { vi.restoreAllMocks(); });

describe("le PDF quitte l'appareil sans passer par fetch", () => {
  it("la pièce devient un fichier, octet pour octet, et fetch n'est JAMAIS appelé", async () => {
    const netz = vi.spyOn(globalThis, "fetch").mockImplementation(() => { throw new Error("fetch appelé sur une data URL"); });
    const file = await alsDatei(DATEI);
    expect(netz, "aucun appel réseau pour lire une data URL").not.toHaveBeenCalled();
    expect(file.name).toBe("Josan_Probe_v1.pdf");
    expect(file.type).toBe("application/pdf");
    expect([...new Uint8Array(await file.arrayBuffer())]).toEqual([...OCTETS]);
    expect([...pdfOctets(DATEI)]).toEqual([...OCTETS]);
  });

  it("une pièce absente LÈVE, elle ne rend pas un fichier vide", async () => {
    await expect(alsDatei(null)).rejects.toThrow();
    await expect(alsDatei({ name: "x.pdf", data: "" })).rejects.toThrow();
  });

  it("source : plus aucun fetch dans geraet.js, et la politique ne s'est pas ouverte à data:", () => {
    const quelle = readFileSync(new URL("../geraet.js", import.meta.url), "utf8")
      .split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(quelle).not.toMatch(/\bfetch\s*\(/);
    const kopf = readFileSync(new URL("../../../../public/_headers", import.meta.url), "utf8");
    const csp = kopf.split("\n").find((l) => l.includes("Content-Security-Policy:"));
    const connect = /connect-src ([^;]+);/.exec(csp)[1];
    expect(connect, "le détour est retiré, la porte n'est pas élargie").not.toContain("data:");
  });
});
