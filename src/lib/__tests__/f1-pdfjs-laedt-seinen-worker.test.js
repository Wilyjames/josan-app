// ============================================================
//  F1 · 30.09.2026 — pdf.js ET SON WORKER, UNE SEULE RÈGLE (Wortlaut 258).
//
//  LE FAIT, mesuré au navigateur sur 0f6696ea. Au serveur de développement de
//  Vite 8, `import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")` rendait le
//  script du worker lui-même : `default` valait `undefined`, et pdf.js 6
//  refusait (« Invalid `workerSrc` type »). L'aperçu du PDF et la lecture des
//  tickets de carburant en PDF tombaient tous deux en local. Au build, le même
//  import rend l'adresse du fichier émis (mesuré par une construction
//  minimale : « /assets/pdf.worker.min-….mjs »).
//
//  CE QUE CE BANC MESURE : la règle de `lib/pdfjsLaden.js`, contre des
//  doublures des trois modules qu'elle charge. Qu'un navigateur peigne
//  vraiment les pages ne se prouve pas ici : un banc n'est pas un navigateur.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import process from "node:process";

const URL_ID = "pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker&url";   // 18.12 COMPAT-IOS : le worker passe par la cible safari14
const WORKER_ID = "pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker";

afterEach(() => {
  vi.doUnmock("pdfjs-dist/legacy/build/pdf.mjs");
  vi.doUnmock(URL_ID);
  vi.doUnmock(WORKER_ID);
  vi.resetModules();
});

describe("UNITÉ · Wortlaut 258 — le worker de pdf.js se pose selon ce que l'outil rend", () => {
  it("au build : l'adresse du fichier émis va dans `workerSrc`, et rien d'autre", async () => {
    const G = {};
    vi.doMock("pdfjs-dist/legacy/build/pdf.mjs", () => ({ GlobalWorkerOptions: G }));
    vi.doMock(URL_ID, () => ({ default: "/assets/pdf.worker.min-ABC123.mjs" }));
    const { pdfjsLaden } = await import("../pdfjsLaden.js");
    const pdfjs = await pdfjsLaden();
    expect(pdfjs.GlobalWorkerOptions).toBe(G);
    expect(G.workerSrc).toBe("/assets/pdf.worker.min-ABC123.mjs");
    expect(G.workerPort, "pas de second worker au build").toBeUndefined();
  });

  it("au serveur de Vite 8 : sans adresse, le worker passe par `?worker` (développement seulement)", async () => {
    const G = {};
    class Doublure { constructor() { this.doublure = true; } }
    vi.doMock("pdfjs-dist/legacy/build/pdf.mjs", () => ({ GlobalWorkerOptions: G }));
    vi.doMock(URL_ID, () => ({ default: undefined }));
    vi.doMock(WORKER_ID, () => ({ default: Doublure }));
    const { pdfjsLaden } = await import("../pdfjsLaden.js");
    await pdfjsLaden();
    expect(import.meta.env.DEV, "le banc tourne en mode développement").toBe(true);
    expect(G.workerPort).toBeInstanceOf(Doublure);
    expect(G.workerSrc, "jamais `undefined` posé dans `workerSrc` : pdf.js 6 le refuse").toBeUndefined();
  });

  it("UNE fois : deux lecteurs (l'aperçu, les tickets) ne posent pas deux workers", async () => {
    const G = {};
    const zaehler = { url: 0 };
    vi.doMock("pdfjs-dist/legacy/build/pdf.mjs", () => ({ GlobalWorkerOptions: G }));
    vi.doMock(URL_ID, () => { zaehler.url += 1; return { default: "/assets/w.mjs" }; });
    const { pdfjsLaden } = await import("../pdfjsLaden.js");
    const [a, b] = await Promise.all([pdfjsLaden(), pdfjsLaden()]);
    expect(a).toBe(b);
    expect(zaehler.url).toBe(1);
  });

  it("un worker déjà posé par un autre lecteur est respecté", async () => {
    const G = { workerSrc: "/assets/schon-da.mjs" };
    vi.doMock("pdfjs-dist/legacy/build/pdf.mjs", () => ({ GlobalWorkerOptions: G }));
    vi.doMock(URL_ID, () => { throw new Error("ne doit pas être chargé"); });
    const { pdfjsLaden } = await import("../pdfjsLaden.js");
    await pdfjsLaden();
    expect(G.workerSrc).toBe("/assets/schon-da.mjs");
  });

  it("les deux lecteurs passent par la règle — plus un seul `workerSrc = ` écrit à la main", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const src = path.resolve(process.cwd(), "src");
    for (const f of ["lib/dokument/geraet.js", "modules/kraftstoff/ocr.js"]) {
      const code = fs.readFileSync(path.join(src, f), "utf8");
      expect(code, f).toContain("pdfjsLaden()");
      expect(code.replace(/\/\/.*$/gm, ""), `${f} pose encore son worker à la main`).not.toMatch(/workerSrc\s*=/);
    }
  });
});
