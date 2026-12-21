// ============================================================
//  OF-1 · Offenbach (M9, 03.12) — LE QR DU RETOUR (variante Büro seule, clé ln:projekt_buero_1203).
//   ① aller-retour : le QR DESSINÉ dans le PDF (rectangles relus du flux de la page, pdf-lib) est rasterisé
//     puis DÉCODÉ par jsqr → `JOSAN-LN:<id>:v<version>` ; + la matrice seule ;
//   ② Infrago standard : aucun QR, md5 épinglés inchangés ;
//   ③ version qui n'est pas celle en vigueur : dite, rien rattaché ;
//   ④ QR illisible / étranger → la Zuordnung manuelle ; un bon QR → la porte de retour existante.
//  Aucune dépendance neuve (qrcode, jsqr, pdf-lib, pdfjs-dist déjà présents). Fixtures P-.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import jsQR from "jsqr";
import { PDFDocument, PDFName, decodePDFRawStream, PDFRawStream, PDFArray } from "pdf-lib";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { neuesDokument, neueVersion } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { gabaritFuerDokument } from "../gabarite.js";
import { BUERO_QR } from "../original/lnw.js";
import { lnQrText, lnQrLesen, lnQrZuordnung, lnQrMatrix, lnQrRueckgabeVersuchen, LN_QR_TEXT } from "../../../modules/ln/lnQr.js";

await import("jspdf");
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const VORLAGE = new Uint8Array(readFileSync("src/assets/vorlagen/lnw-infrago.pdf"));
const md5 = (b) => createHash("md5").update(b).digest("hex");
const MD5_INFRAGO_SIGNIERT = "5a4703603bea1f6fd660a4895df4e520";
const MD5_INFRAGO_LEER = "1d9c2c208e4815da2d3e96bc0a514402";
const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", sapIh: "5201260922", interneNr: "4711", auftraggeber: "P-Muster Bahn GmbH" };
function lnw(unterschriften = []) {
  const kunde = normKunde({ name: "P-Kunde", lnwTyp: LNW_INFRAGO, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = [];
  for (const d of ["2026-06-15", "2026-06-16", "2026-06-17"]) {
    es.push({ id: `S-${d}`, sid: `s1-s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    es.push({ id: `A-${d}`, sid: `s1-a-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  const ist = Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
  const v = lnwVorbereiten({ kunde, einsaetze: es, ist, kopf: KOPF, material: [], akte: "AKTE-2026-1203" }).vorbereitungen[0];
  return { gabarit: v.gabarit, dok: { ...neuesDokument({ id: "dok-of1-1203", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf }), unterschriften } };
}
const sig = (zone, name) => ({ zone, name, zeit: "2026-06-18T05:10:00.000Z", bild: STRICH, angaben: zone === "auftraggeber" ? { organisation: "P-Auftraggeber AG" } : null });
const ausgabe = (g, d) => dokumentPdfAusgabe(g, d, { erstelltAm: "18.06.2026", vorlage: VORLAGE });

/** Les rectangles NOIRS remplis du flux de la page 1 (ceux que pdf-lib écrit : `0 0 0 rg … x y w h re f`). */
async function schwarzeRechtecke(bytes) {
  const pdf = await PDFDocument.load(bytes);
  const page = pdf.getPage(0);
  const c = page.node.get(PDFName.of("Contents"));
  const refs = c instanceof PDFArray ? c.asArray() : [c];
  let text = "";
  for (const r of refs) {
    const s = pdf.context.lookup(r);
    text += "\n" + Buffer.from(s instanceof PDFRawStream ? decodePDFRawStream(s).decode() : s.getContents()).toString("latin1");
  }
  // pdf-lib écrit chaque rectangle en bloc : q · r g b rg · 1 0 0 1 X Y cm · 0 0 m · … l · h · f · Q
  const out = [];
  for (const block of text.split(/\nq\n/)) {
    if (!/(^|\n)0 0 0 rg\n/.test(block) || !/\nf\n/.test(block + "\n")) continue;
    const cm = /1 0 0 1 (-?[\d.]+) (-?[\d.]+) cm/.exec(block);
    const ls = [...block.matchAll(/(-?[\d.]+) (-?[\d.]+) l\n/g)].map((m) => [Number(m[1]), Number(m[2])]);
    if (!cm || !ls.length) continue;
    out.push([Number(cm[1]), Number(cm[2]), Math.max(...ls.map((q) => q[0])), Math.max(...ls.map((q) => q[1]))]);
  }
  return out;
}
/** Rasterise une zone (en points PDF) à `skala` pixels/point et décode avec jsqr. */
function dekodieren(rechtecke, { x, y, seite }, skala = 8) {
  const W = Math.round((seite + 20) * skala);
  const px = new Uint8ClampedArray(W * W * 4).fill(255);
  const x0 = x - 10, y0 = y - 10;
  for (const [rx, ry, rw, rh] of rechtecke) {
    if (rx < x0 || ry < y0 || rx > x0 + seite + 20 || ry > y0 + seite + 20) continue;
    for (let py = Math.round((ry - y0) * skala); py < Math.round((ry - y0 + rh) * skala); py++)
      for (let pxx = Math.round((rx - x0) * skala); pxx < Math.round((rx - x0 + rw) * skala); pxx++) {
        const i = ((W - 1 - py) * W + pxx) * 4; px[i] = px[i + 1] = px[i + 2] = 0;
      }
  }
  const r = jsQR(px, W, W);
  return r ? r.data : null;
}

beforeEach(() => { setPausenregel(PAUSE_DEF()); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-03T10:00:00.000Z")); });
afterEach(() => vi.useRealTimers());

describe("OF-1 QR · ① aller-retour", () => {
  it("texte, lecture : JOSAN-LN:<id>:v<version>, rien d'autre", () => {
    expect(lnQrText({ id: "dok-of1-1203", version: 2 })).toBe("JOSAN-LN:dok-of1-1203:v2");
    expect(lnQrLesen("JOSAN-LN:dok-of1-1203:v2")).toEqual({ id: "dok-of1-1203", version: 2 });
    for (const x of ["", null, "https://josan-cockpit.de/?mat=1", "JOSAN-LN:dok:v0", "JOSAN-LN:a b:v1", "JOSAN-LN:dok:2"]) expect(lnQrLesen(x)).toBeNull();
    expect(lnQrText({ id: "a b", version: 1 })).toBeNull();
    expect(lnQrText({ id: "dok", version: 0 })).toBeNull();
  });
  it("la matrice seule se décode", () => {
    const text = "JOSAN-LN:dok-of1-1203:v7";
    const m = lnQrMatrix(text);
    const k = 6, W = (m.groesse + 8) * k;
    const px = new Uint8ClampedArray(W * W * 4).fill(255);
    for (let r = 0; r < m.groesse; r++) for (let c = 0; c < m.groesse; c++) if (m.dunkel(r, c))
      for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) { const i = (((r + 4) * k + dy) * W + (c + 4) * k + dx) * 4; px[i] = px[i + 1] = px[i + 2] = 0; }
    expect(jsQR(px, W, W).data).toBe(text);
  });
  it("le QR DESSINÉ dans le PDF Büro (relu du flux de la page) se décode ; l'id en clair dessous ; ≈ 18 mm, sous le cadre", async () => {
    const { dok } = lnw([sig("ln_management", "P-Buero Muster")]);
    const a = await ausgabe(gabaritFuerDokument(dok, { variante: "infrago_buero" }), dok);
    const prot = Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort, g.text]));
    expect(prot["buero.qr.text"]).toBe("dok-of1-1203:v1");
    const rechtecke = await schwarzeRechtecke(a.bytes);
    expect(dekodieren(rechtecke, BUERO_QR)).toBe("JOSAN-LN:dok-of1-1203:v1");
    expect(BUERO_QR.seite / 72 * 25.4).toBeGreaterThan(17);
    expect(BUERO_QR.seite / 72 * 25.4).toBeLessThan(19);
    expect(BUERO_QR.y + BUERO_QR.seite).toBeLessThan(170);   // sous le cadre du tableau (bas à ≈ 173 pt)
    // une version neuve porte SON QR
    const v2 = neueVersion(dok, { id: "dok-of1-1203-v2", jetzt: "2026-06-19T06:00:00.000Z", von: "P-LN" }).dokument;
    const b = await ausgabe(gabaritFuerDokument({ ...v2, variante: "infrago_buero" }), { ...v2, variante: "infrago_buero" });
    expect(dekodieren(await schwarzeRechtecke(b.bytes), BUERO_QR)).toBe("JOSAN-LN:dok-of1-1203-v2:v2");
  }, 90000);
});

describe("OF-1 QR · ② l'Infrago standard n'a pas de QR", () => {
  it("md5 épinglés inchangés ; aucun texte « buero.qr » ; rien ne se décode", async () => {
    const s = lnw([sig("sakra", "P-Sakra Muster"), sig("auftraggeber", "P-Bauer Max")]);
    const a = await ausgabe(s.gabarit, s.dok);
    expect(md5(a.bytes)).toBe(MD5_INFRAGO_SIGNIERT);
    expect(md5((await ausgabe(s.gabarit, lnw().dok)).bytes)).toBe(MD5_INFRAGO_LEER);
    expect(a.protokoll.geschrieben.some((g) => g.ort.startsWith("buero."))).toBe(false);
    expect(dekodieren(await schwarzeRechtecke(a.bytes), BUERO_QR)).toBeNull();
  }, 90000);
});

describe("OF-1 QR · ③ ④ le retour déposé", () => {
  const D1 = { id: "dok-a", wurzel: "dok-a", version: 1, vorlage: "LNW-INFRAGO", zustand: "gesendet", zeitraum: { von: "2026-06-15", bis: "2026-06-21", woche: "KW25" } };
  const D2 = { id: "dok-a2", wurzel: "dok-a", vorgaenger: "dok-a", version: 2, vorlage: "LNW-INFRAGO", zustand: "gesendet" };
  it("③ une version qui n'est pas celle en vigueur : dite, jamais rattachée d'office", async () => {
    const z = lnQrZuordnung(lnQrLesen("JOSAN-LN:dok-a:v1"), [D1, D2]);
    expect(z.art).toBe("version_abweichend");
    expect(z.text).toContain("v1");
    expect(z.text).toContain("aktuelle Fassung: v2");
    const ablage = { rueckgabe: vi.fn() };
    const r = await lnQrRueckgabeVersuchen({ datei: { data: "data:application/pdf;base64,AA" }, dokumente: [D1, D2], ablage, lesen: async () => "JOSAN-LN:dok-a:v1" });
    expect(r.art).toBe("version_abweichend");
    expect(ablage.rueckgabe).not.toHaveBeenCalled();
    // un QR qui annonce une version que le document n'a pas
    expect(lnQrZuordnung({ id: "dok-a2", version: 3 }, [D1, D2]).art).toBe("version_abweichend");
  });
  it("④ illisible, étranger, inconnu → Zuordnung manuelle ; un bon QR → la porte de retour existante (dokument, woche, version)", async () => {
    const ablage = { rueckgabe: vi.fn(async (id) => ({ dokument: { id } })) };
    for (const gelesen of [null, "https://josan-cockpit.de/?mat=9", "JOSAN-LN:dok-x:v1"]) {
      const r = await lnQrRueckgabeVersuchen({ datei: {}, dokumente: [D1], ablage, lesen: async () => gelesen });
      expect(r.art, String(gelesen)).toBe("zuordnen");
    }
    expect(ablage.rueckgabe).not.toHaveBeenCalled();
    const datei = { name: "ln.pdf", data: "data:application/pdf;base64,AA" };
    const ok = await lnQrRueckgabeVersuchen({ datei, dokumente: [D1], ablage, von: "P-LN", lesen: async () => "JOSAN-LN:dok-a:v1" });
    expect(ok.art).toBe("treffer");
    expect(ablage.rueckgabe).toHaveBeenCalledWith("dok-a", { datei, woche: "KW25", version: 1, von: "P-LN" });
    expect(LN_QR_TEXT.bestaetigen).toBe("Unterschrift Bauüberwacher vorhanden ✓");
  });
});
