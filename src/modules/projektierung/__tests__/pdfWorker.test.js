// ============================================================
//  17.11.2026 · PROJEKTIERUNG · LA LECTURE RAPIDE
//
//  Mesuré dans le navigateur sur les 35 plans réels : 990 ms → 352 ms par plan
//  en moyenne, résultat identique. Deux causes, épinglées ici :
//    ① le worker pdf.js est GARDÉ d'une lecture à l'autre (pdfWorker.js) au
//       lieu d'être redémarré à chaque fichier (0,43 s) — et une lecture qui
//       échoue avec lui est reprise UNE fois avec un worker neuf ;
//    ② les pages sont demandées à la file, le document est refermé à la fin,
//       et le résultat est le même, à l'octet près, que page après page.
//  Données inventées (pages fabriquées avec pdf-lib).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { mitPdfWorker, pdfWorker, pdfWorkerVerwerfen, pdfWorkerVorwaermen } from "../pdfWorker.js";
import { SEITEN_ZUGLEICH, siplaSeiten } from "../siplaLesen.js";
import { betraPdfLesen } from "../betraLesen.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** Un pdf.js de banc : `PDFWorker` compte ses démarrages. */
function falschesPdfjs({ workerSrc = "/worker.mjs", workerPort = null } = {}) {
  const gestartet = [];
  class PDFWorker { constructor(p) { this.name = p && p.name; this.destroyed = false; this.promise = Promise.resolve(); gestartet.push(this); } destroy() { this.destroyed = true; } }
  return { GlobalWorkerOptions: { workerSrc, workerPort }, PDFWorker, gestartet };
}
const imNavigateur = () => { globalThis.window = globalThis.window || {}; globalThis.Worker = globalThis.Worker || function Worker() {}; };

afterEach(() => { pdfWorkerVerwerfen(); delete globalThis.window; delete globalThis.Worker; });

describe("① le worker gardé", () => {
  it("sous Node (bancs) : rien à garder, pdf.js fait comme avant", () => {
    const f = falschesPdfjs();
    expect(pdfWorker(f)).toBeNull();
    expect(f.gestartet).toHaveLength(0);
  });

  it("dans le navigateur : UN worker pour toutes les lectures, démarré une fois", () => {
    imNavigateur();
    const f = falschesPdfjs();
    const a = pdfWorker(f);
    expect(a).not.toBeNull();
    expect(a.name).toBe("projektierung");
    expect(pdfWorker(f)).toBe(a);
    expect(pdfWorker(f)).toBe(a);
    expect(f.gestartet).toHaveLength(1);
  });

  it("un worker arrêté est remplacé ; un worker partagé de la maison (workerPort) ou pas de script : null", () => {
    imNavigateur();
    const f = falschesPdfjs();
    const a = pdfWorker(f);
    a.destroyed = true;
    const b = pdfWorker(f);
    expect(b).not.toBe(a);
    expect(f.gestartet).toHaveLength(2);
    expect(pdfWorker(falschesPdfjs({ workerPort: {} }))).toBeNull();
    expect(pdfWorker(falschesPdfjs({ workerSrc: "" }))).toBeNull();
    expect(pdfWorker({ GlobalWorkerOptions: { workerSrc: "/w.mjs" } })).toBeNull();
    expect(pdfWorker(null)).toBeNull();
  });

  it("une lecture réussie passe une fois, avec le worker gardé", async () => {
    imNavigateur();
    const f = falschesPdfjs();
    const appels = [];
    expect(await mitPdfWorker(f, async (w) => { appels.push(w); return "lu"; })).toBe("lu");
    expect(appels).toEqual([pdfWorker(f)]);
  });

  it("une lecture qui échoue avec le worker gardé : il est lâché, UNE reprise avec un worker neuf", async () => {
    imNavigateur();
    const f = falschesPdfjs();
    const gardé = pdfWorker(f);
    const appels = [];
    const r = await mitPdfWorker(f, async (w) => { appels.push(w); if (w) throw new Error("worker mort"); return "lu à la reprise"; });
    expect(r).toBe("lu à la reprise");
    expect(appels).toEqual([gardé, null]);
    expect(gardé.destroyed).toBe(true);
    expect(pdfWorker(f)).not.toBe(gardé);
    // L'échec de la reprise remonte tel quel : un fichier illisible reste illisible.
    await expect(mitPdfWorker(f, async () => { throw new Error("pas un PDF"); })).rejects.toThrow("pas un PDF");
  });

  it("sans worker gardé : une seule lecture, l'erreur remonte", async () => {
    const f = falschesPdfjs();
    const appels = [];
    await expect(mitPdfWorker(f, async (w) => { appels.push(w); throw new Error("pas un PDF"); })).rejects.toThrow("pas un PDF");
    expect(appels).toEqual([null]);
  });

  it("l'échauffement ne lève jamais", async () => {
    expect(await pdfWorkerVorwaermen(async () => { throw new Error("bibliothèque absente"); })).toBe(false);
    expect(await pdfWorkerVorwaermen(async () => falschesPdfjs())).toBe(false);          // sous Node
    imNavigateur();
    const f = falschesPdfjs();
    expect(await pdfWorkerVorwaermen(async () => f)).toBe(true);
    expect(f.gestartet).toHaveLength(1);
  });
});

describe("② les pages à la file, le document refermé", () => {
  /** Un document de `n` pages : une ligne propre à chaque page, et quelques tracés. */
  async function dokument(n) {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 1; i <= n; i += 1) {
      const page = doc.addPage([595, 842]);
      page.drawText(`Sicherungsplan Nr. XX9-26-0000${i % 10}  Seite ${i}`, { x: 40, y: 780, size: 10, font });
      page.drawText(`Gleis Beispiel ${i}, km ${10 + i},500`, { x: 40, y: 700 - i * 7, size: 9, font });
      for (let k = 0; k < 4; k += 1) page.drawLine({ start: { x: 100, y: 300 + k * 30 + i }, end: { x: 400, y: 300 + k * 30 + i }, thickness: 1 });
    }
    return doc.save();
  }
  /** pdf.js avec ses tâches de chargement à l'œil. */
  const beobachtet = () => { const aufgaben = []; return { aufgaben, pdfjs: { ...pdfjs, OPS: pdfjs.OPS, getDocument: (p) => { const a = pdfjs.getDocument(p); aufgaben.push(a); return a; } } }; };

  it("23 pages : le même résultat page après page, à la file par 6, ou toutes à la fois — rangé par numéro", async () => {
    const bytes = await dokument(23);
    const eine = await siplaSeiten(pdfjs, bytes, { zugleich: 1 });
    expect(eine.seiten.map((s) => s.nr)).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
    expect(eine.seiten[16].zeilen.map((z) => z.text).join(" ")).toContain("Seite 17");
    expect(SEITEN_ZUGLEICH).toBe(6);
    expect(await siplaSeiten(pdfjs, bytes)).toEqual(eine);
    expect(await siplaSeiten(pdfjs, bytes, { zugleich: 23 })).toEqual(eine);
    expect(await siplaSeiten(pdfjs, bytes, { zugleich: 0 })).toEqual(eine);
  });

  it("le document est refermé après la lecture, et les octets de l'appelant lui restent", async () => {
    const bytes = await dokument(3);
    const puffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const b = beobachtet();
    const r = await siplaSeiten(b.pdfjs, puffer);
    expect(r.seiten).toHaveLength(3);
    expect(b.aufgaben).toHaveLength(1);
    expect(b.aufgaben[0].destroyed).toBe(true);
    expect(puffer.byteLength).toBe(bytes.byteLength);
    // Le même tampon se relit (reprise après un worker lâché).
    expect(await siplaSeiten(pdfjs, puffer)).toEqual(r);
  });

  it("un fichier illisible : l'erreur remonte, la tâche est refermée quand même", async () => {
    const b = beobachtet();
    await expect(siplaSeiten(b.pdfjs, new Uint8Array([1, 2, 3, 4, 5]))).rejects.toThrow();
    expect(b.aufgaben[0].destroyed).toBe(true);
  });

  it("le worker gardé est passé à pdf.js, pour le Sicherungsplan comme pour la Betra", async () => {
    const gesehen = [];
    const falsch = { OPS: pdfjs.OPS, getDocument: (p) => { gesehen.push(p); return { promise: Promise.resolve({ numPages: 0 }), destroy: async () => { gesehen.push("zu"); } }; } };
    const worker = { name: "projektierung" };
    expect(await siplaSeiten(falsch, new Uint8Array([1]), { worker })).toEqual({ seiten: [], unklareKaestchen: [] });
    expect(gesehen[0].worker).toBe(worker);
    expect(gesehen[1]).toBe("zu");
    const betra = await betraPdfLesen(falsch, new Uint8Array([1]), { worker });
    expect(betra.seiten).toBe(0);
    expect(betra.hinweise).toEqual([{ code: "betra_pdf_ohne_text" }]);
    expect(gesehen[2].worker).toBe(worker);
    expect(gesehen[3]).toBe("zu");
    // Sans worker gardé, aucun champ `worker` : pdf.js choisit, comme avant.
    await siplaSeiten(falsch, new Uint8Array([1]));
    expect("worker" in gesehen[4]).toBe(false);
  });

  it("la Betra : le document est refermé, la lecture est celle d'avant", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const page = doc.addPage([595, 842]);
    page.drawText("Ein Blatt ohne Bezug zu einer Betra", { x: 40, y: 780, size: 10, font });
    const b = beobachtet();
    const r = await betraPdfLesen(b.pdfjs, await doc.save());
    expect(r.seiten).toBe(1);
    expect(r.hinweise.map((h) => h.code)).toContain("betra_nichts_erkannt");
    expect(b.aufgaben[0].destroyed).toBe(true);
  });
});
