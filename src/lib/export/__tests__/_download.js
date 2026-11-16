// Outil des bancs de la revue 11.11 (A.l-pdf) : un faux « téléchargement » de
// navigateur (Blob → <a download>.click()) qui garde le nom et les octets.
import { vi } from "vitest";

export function downloadFalle() {
  const geladen = [];   // [{ name, blob }]
  const blobs = new Map();
  vi.stubGlobal("URL", Object.assign(function () {}, {
    createObjectURL: (b) => { const u = `blob:${blobs.size + 1}`; blobs.set(u, b); return u; },
    revokeObjectURL: () => {},
  }));
  vi.stubGlobal("document", {
    createElement: () => { const a = { href: "", download: "", click() { geladen.push({ name: a.download, blob: blobs.get(a.href) }); } }; return a; },
  });
  return geladen;
}

export async function arbeitsmappe(blob) {
  const Mod = await import("exceljs");
  const ExcelJS = Mod.default || Mod;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await blob.arrayBuffer());
  return wb;
}
