// WILY · QR-ETIKETTEN ALS PDF (Z1, 25.12.2026) : dieselben Links, Codes und dasselbe Logo wie der Knopf « Etiketten drucken » im Material-QR, aber als Datei. Ein Druckfenster nach dem « Ja » würde der Browser sperren. Schreibt nichts.
import QRCode from "qrcode"; import { LOGO } from "../../../lib/logo.js";
const B = 60, H = 66, X0 = 12, Y0 = 12, SPALTEN = 3, ZEILEN = 4, QR = 42, RATIO = 169 / 96;
export const JE_SEITE = SPALTEN * ZEILEN;
/** items : [{ value, name, sub, code }] → Bytes der PDF-Datei. */
export async function etikettenPdf(items, { titel = "QR-Etiketten" } = {}) {
  const { jsPDF } = await import("jspdf"), d = new jsPDF({ unit: "mm", format: "a4", compress: true }); d.setProperties({ title: titel });
  items.forEach((it, i) => {
    if (i && i % JE_SEITE === 0) d.addPage(); const k = i % JE_SEITE, x = X0 + (k % SPALTEN) * (B + 3), y = Y0 + Math.floor(k / SPALTEN) * (H + 3); d.setDrawColor(200); d.roundedRect(x, y, B, H, 2, 2);
    const q = QRCode.create(String(it.value), { errorCorrectionLevel: "H" }).modules, n = q.size, m = QR / (n + 4), qx = x + (B - QR) / 2 + m * 2, qy = y + 3 + m * 2; d.setFillColor(16, 24, 40);
    for (let r = 0; r < n; r += 1) for (let c = 0; c < n; c += 1) if (q.data[r * n + c]) { let e = c; while (e + 1 < n && q.data[r * n + e + 1]) e += 1; d.rect(qx + c * m, qy + r * m, (e - c + 1) * m, m + 0.02, "F"); c = e; }
    const lw = QR * 0.28, lh = lw / RATIO, mx = x + B / 2, my = y + 3 + QR / 2; d.setFillColor(255, 255, 255); d.rect(mx - lw / 2 - 0.8, my - lh / 2 - 0.8, lw + 1.6, lh + 1.6, "F"); try { d.addImage(LOGO, "PNG", mx - lw / 2, my - lh / 2, lw, lh); } catch { /* das Etikett bleibt lesbar, nur ohne Logo */ }
    d.setTextColor(16, 24, 40); d.setFont("helvetica", "bold"); d.setFontSize(10); const z = d.splitTextToSize(String(it.name || ""), B - 6).slice(0, 2); d.text(z, mx, y + QR + 7, { align: "center" }); d.setFont("helvetica", "normal"); d.setFontSize(8); if (it.sub) d.text(d.splitTextToSize(String(it.sub), B - 6)[0], mx, y + QR + 8 + z.length * 4.2, { align: "center" }); d.setFont("courier", "normal"); if (it.code) d.text(String(it.code), mx, y + H - 2.5, { align: "center" });
  });
  return new Uint8Array(d.output("arraybuffer"));
}
