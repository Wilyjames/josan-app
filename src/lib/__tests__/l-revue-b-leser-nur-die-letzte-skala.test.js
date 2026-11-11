// ============================================================
//  l-revue-b (11.11.2026) — LE LECTEUR PLEIN ÉCRAN POUVAIT FINIR SUR UNE
//  ÉCHELLE DÉPASSÉE : LA PAGE RESTAIT FLOUE APRÈS UN AGRANDISSEMENT.
//
//  CE QUE LA PERSONNE VOYAIT. Wortlaut 475 : « au moment de la signature le
//  sakra comme le bauüberwacher doivent pouvoir voir le leistungsnachweis dans
//  toute sa taille ». `pdfLeserOeffnen` promet, en toutes lettres : « `malen`
//  annule la peinture précédente encore en vol : seule la dernière échelle
//  demandée arrive à l'écran. » Un agrandissement au doigt lance plusieurs
//  `malen` coup sur coup — et la promesse n'était pas tenue.
//
//  CAUSE. L'annulation s'appuyait sur `laufend`, qui n'est posé qu'APRÈS deux
//  `await` (`doc.getPage`, puis la construction de la vue). Deux demandes qui
//  se croisent dans cette fenêtre ne s'annulent donc pas : la petite échelle
//  n'était pas encore enregistrée quand la grande a voulu l'annuler, les deux
//  ont peint, et c'est celle qui FINIT la dernière qui arrivait à l'écran —
//  la petite, quand la grande (plus lourde) met plus longtemps. La page
//  restait étirée depuis une image trop petite : exactement ce que la clause
//  475 interdit.
//
//  CE QUE LA CORRECTION FAIT. Chaque demande prend un numéro ; après chaque
//  `await`, une demande dépassée s'arrête et rend `null` — « rien à montrer,
//  garde ce que tu as ». La dernière demandée est la seule qui rend un canvas.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// pdf.js, doublé : chaque page rend une vue dont la largeur suit l'échelle, et
// la peinture ne se termine que quand LE BANC le dit.
const Q = vi.hoisted(() => ({ peintures: [], loesen: [] }));
vi.mock("../pdfjsLaden.js", () => ({
  pdfjsLaden: async () => ({
    getDocument: () => ({
      destroy: async () => {},
      promise: Promise.resolve({
        numPages: 1,
        getPage: async () => ({
          getViewport: ({ scale }) => ({ width: 600 * scale, height: 800 * scale }),
          render: ({ canvas }) => {
            const eintrag = { breite: canvas.width, abgebrochen: false };
            Q.peintures.push(eintrag);
            return {
              cancel: () => { eintrag.abgebrochen = true; },
              promise: new Promise((ok, nein) => Q.loesen.push(() => (eintrag.abgebrochen ? nein(new Error("cancel")) : ok()))),
            };
          },
        }),
      }),
    }),
  }),
}));

const PDF = { name: "LN.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };

beforeEach(() => {
  Q.peintures.length = 0; Q.loesen.length = 0;
  vi.stubGlobal("document", {
    createElement: () => ({ width: 0, height: 0, getContext: () => ({}) }),
    body: { appendChild: () => {} },
  });
  vi.stubGlobal("atob", (s) => Buffer.from(s, "base64").toString("binary"));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("pdfLeserOeffnen · seule la dernière échelle demandée arrive à l'écran", () => {
  it("deux agrandissements qui se croisent : la petite échelle ne revient pas à l'écran", async () => {
    const { pdfLeserOeffnen } = await import("../dokument/geraet.js");
    const leser = await pdfLeserOeffnen(PDF);

    // Le doigt écarte : 400 px, puis tout de suite 1600 px. Les deux demandes
    // partent sans que la première ait eu le temps de s'enregistrer.
    const petite = leser.malen(1, 400);
    const grande = leser.malen(1, 1600);

    // les deux peintures sont lancées, puis la GRANDE finit la première et la
    // petite seulement après (elle a moins à peindre, mais le réseau, le
    // décodage des polices ou le ramasse-miettes décident de l'ordre réel).
    await new Promise((r) => setTimeout(r, 0));
    for (const l of [...Q.loesen].reverse()) l();

    const [a, b] = await Promise.all([petite, grande]);
    expect(b, "la grande échelle arrive à l'écran").toBeTruthy();
    expect(b.width).toBe(1600);
    expect(a, "la petite échelle, dépassée, ne montre rien : l'écran garde la grande").toBeNull();
    await leser.schliessen();
  });

  it("témoin — une demande seule rend bien son canvas, à la largeur bornée", async () => {
    const { pdfLeserOeffnen, leserMalBreite } = await import("../dokument/geraet.js");
    const leser = await pdfLeserOeffnen(PDF);
    const p = leser.malen(1, 900);
    await new Promise((r) => setTimeout(r, 0));
    Q.loesen.forEach((l) => l());
    const c = await p;
    expect(c && c.width).toBe(900);
    const p2 = leser.malen(1, 99999);
    await new Promise((r) => setTimeout(r, 0));
    Q.loesen.slice(1).forEach((l) => l());
    const c2 = await p2;
    // la page du banc fait 600 × 800 points : c'est le plafond de SURFACE
    // (16 millions de pixels, Safari) qui borne, avant celui de largeur.
    expect(c2 && c2.width, "le plafond du canvas tient").toBe(leserMalBreite(99999, 600, 800));
    await leser.schliessen();
  });

  it("témoin — après `schliessen`, plus rien n'est peint", async () => {
    const { pdfLeserOeffnen } = await import("../dokument/geraet.js");
    const leser = await pdfLeserOeffnen(PDF);
    await leser.schliessen();
    expect(await leser.malen(1, 800)).toBeNull();
    expect(Q.peintures.length).toBe(0);
  });
});
