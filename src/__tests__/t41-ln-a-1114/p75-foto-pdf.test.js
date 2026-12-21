// ============================================================
//  TRAIN 41 · P3 P75 D9 — PHOTO → PDF POUR LES DÉPÔTS SAKRA, POSTFACH ET MA
//  (QCM 30.10.2026 ; décision M3 (a) 14.11 12:01Z : un seul convertisseur,
//  lnPapier.js#lnBildAlsPdf, sous ln:foto_pdf AUS).
//   ① AUS (défaut) : la photo passe telle quelle, nurPdfPruefen la refuse comme hier ;
//   ② AN : une photo PNG devient un PDF d'une page, qui passe nurPdfPruefen ;
//   ③ AN : un PDF et un texte passent tels quels (le texte est refusé ensuite) ;
//   ④ AN : la forme reçue est rendue (liste → liste, pièce → pièce) ;
//   ⑤ les dépôts lisent la clé : accept et conversion sous lnFotoPdfAn, aucun second convertisseur.
//  Données inventées. Aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import { Buffer } from "node:buffer";
import { lnFotoPdfSetzen, lnFotosAlsPdf, LN_FOTO_ACCEPT } from "../../lib/lnPapier.js";
import { nurPdfPruefen, PDF_ACCEPT } from "../../lib/dokument/nurPdf.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

// Un PNG valide 2×1, sans fichier image dans le dépôt.
function png() {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (typ, daten) => { const t = Buffer.from(typ); const l = Buffer.alloc(4); l.writeUInt32BE(daten.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, daten]))); return Buffer.concat([l, t, daten, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(1, 4); ihdr[8] = 8; ihdr[9] = 2;
  const roh = Buffer.from([0, 255, 0, 0, 0, 0, 255]);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(roh)), chunk("IEND", Buffer.alloc(0))]);
}
const foto = () => new File([png()], "TEST-ln-foto.png", { type: "image/png" });
// Hors navigateur, prepFile ne sait pas réduire une image : le banc donne la data URL telle quelle.
const vorbereiten = async (f) => ({ name: f.name, type: f.type, data: "data:image/png;base64," + Buffer.from(await f.arrayBuffer()).toString("base64") });

afterEach(() => lnFotoPdfSetzen(null));

describe("P3 P75 D9 · photo → PDF sous ln:foto_pdf", () => {
  it("① AUS (défaut) : la photo passe telle quelle, et la Prüfung la refuse comme hier", async () => {
    lnFotoPdfSetzen(false);
    const f = foto();
    const r = await lnFotosAlsPdf([f], { vorbereiten });
    expect(r[0]).toBe(f);
    await expect(nurPdfPruefen(r)).rejects.toThrow();
  });
  it("② AN : une photo PNG devient un PDF d'une page, qui passe la MÊME Prüfung", async () => {
    lnFotoPdfSetzen(true);
    const [pdf] = await lnFotosAlsPdf([foto()], { vorbereiten });
    expect(pdf.type).toBe("application/pdf");
    expect(pdf.name).toBe("TEST-ln-foto.pdf");
    expect(new TextDecoder().decode(new Uint8Array(await pdf.arrayBuffer()).slice(0, 5))).toBe("%PDF-");
    await nurPdfPruefen([pdf]);   // lève si le PDF ne passe pas
  });
  it("③ AN : un PDF et un texte passent tels quels ; le texte reste refusé", async () => {
    lnFotoPdfSetzen(true);
    const p = new File([new TextEncoder().encode("%PDF-1.4\n%%EOF")], "TEST.pdf", { type: "application/pdf" });
    const t = new File([new TextEncoder().encode("TEST")], "TEST.txt", { type: "text/plain" });
    const r = await lnFotosAlsPdf([p, t], { vorbereiten });
    expect(r[0]).toBe(p); expect(r[1]).toBe(t);
    await expect(nurPdfPruefen([t])).rejects.toThrow();
  });
  it("④ AN : une pièce seule rend une pièce", async () => {
    lnFotoPdfSetzen(true);
    const r = await lnFotosAlsPdf(foto(), { vorbereiten });
    expect(Array.isArray(r)).toBe(false);
    expect(r.type).toBe("application/pdf");
  });
  it("⑤ les dépôts Sakra et Postfach lisent la clé ; LN_FOTO_ACCEPT sans image/* ; pas de second convertisseur", () => {
    expect(LN_FOTO_ACCEPT.endsWith(PDF_ACCEPT)).toBe(true);
    expect(LN_FOTO_ACCEPT).not.toContain("image/*");
    const sakra = lies("src/modules/ln/components/SakraLnBereich.jsx");
    expect(sakra).toContain("const pdfs = await lnFotosAlsPdf(fs); await nurPdfPruefen(pdfs);");
    expect(sakra).toContain("accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT}");
    const postfach = lies("src/modules/ln/components/LnPostfach.jsx");
    expect(postfach).toContain("const fPdf = await lnFotosAlsPdf(f); await nurPdfPruefen(fPdf);");
    expect(lies("src/modules/ln/hooks.js")).toContain("const files = await lnFotosAlsPdf(");
    expect(existsSync(join(RACINE, "src/lib/dokument/fotoPdf.js"))).toBe(false);
  });
});
