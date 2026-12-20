/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  M3 (08.12.2026) HOTFIX — scène du VRAI LeitstandBelege (Kraftstoff · Belege) pour le rognage des Tankbelege.
//  Cadre de App (.shell > main.main > .content), feuille RÉELLE (styles.js), mode démo (magasin en mémoire), aucun
//  réseau : src/supabase.js est doublé (supabase-stub.js, par le banc). ?an=1 : clé kraftstoff:beleg_zuschneiden_1208 ;
//  ?dunkel=1 : thème sombre. Trois Anfragen inventées :
//   A — Beleg eingereicht, une PHOTO (d-foto : un ticket blanc sur une table sombre) → ✂ au Tankbeleg ;
//   B — Beleg geprüft, un PDF de deux pages (d-pdf), ligne Lexoffice « Wartet auf Freigabe » ;
//   C — Beleg geprüft, une photo (d-foto2), ligne Lexoffice « Wartet auf Freigabe ».
//   D — (2e passage) Beleg geprüft, une photo DÉJÀ rognée (d-foto3 + d-foto3-zuschnitt), « Wartet auf Freigabe » ;
//   E — (2e passage) Beleg geprüft, ligne Lexoffice « aufgegeben » (letzter_fehler datei:typ).
//  window.__remount() remonte le Leitstand (une carte qui revient). Pose window.__fertig quand le magasin est rempli et la
//  scène montée. DONNÉES INVENTÉES.
// ============================================================
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import { setDemo, MEM } from "../../../../lib/storage.js";
import { saveFile } from "../../../../lib/files.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schriftAnwenden } from "../../../../lib/ui-schrift.js";
import LeitstandBelege from "../../components/LeitstandBelege.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
_readFromFuerBank({ "kraftstoff:lexoffice_status_1201": "an", ...(q.get("an") === "1" ? { "kraftstoff:beleg_zuschneiden_1208": "an" } : {}) });
document.documentElement.dataset.theme = q.get("dunkel") === "1" ? "dark" : "light";
document.documentElement.dataset.fs = "norm"; schriftAnwenden(document.documentElement, {});
window.__MEM = MEM; window.__toasts = []; window.__rpc = [];

/** Une photo de ticket : un ticket blanc (lignes de texte) posé de travers sur une table sombre. */
function fotoTicket(breite = 1200, hoehe = 1600) {
  const c = document.createElement("canvas"); c.width = breite; c.height = hoehe;
  const g = c.getContext("2d");
  g.fillStyle = "#3b3f46"; g.fillRect(0, 0, breite, hoehe);
  g.fillStyle = "#fbfaf5"; g.fillRect(breite * 0.25, hoehe * 0.12, breite * 0.5, hoehe * 0.74);
  g.fillStyle = "#222";
  g.font = "bold 44px sans-serif"; g.fillText("TANKSTELLE MUSTER", breite * 0.29, hoehe * 0.2);
  g.font = "34px sans-serif";
  ["Diesel  41,20 l", "1,799 EUR/l", "SUMME  74,12 EUR", "MwSt 19%  11,83", "08.12.2026 07:41"].forEach((t, i) => g.fillText(t, breite * 0.29, hoehe * (0.3 + i * 0.08)));
  return c.toDataURL("image/jpeg", 0.9);
}

/** Un PDF de deux pages A4 : un ticket scanné en haut à gauche de chaque page (le reste : du blanc à rogner). */
async function pdfTicket() {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create();
  const f = await doc.embedFont(StandardFonts.Helvetica);
  for (const [i, summe] of [["1", "52,30"], ["2", "18,90"]]) {
    const p = doc.addPage([595.28, 841.89]);
    p.drawRectangle({ x: 60, y: 420, width: 220, height: 360, color: rgb(0.93, 0.93, 0.9), borderColor: rgb(0.2, 0.2, 0.2), borderWidth: 2 });
    p.drawText("TANKSTELLE BEISPIEL", { x: 72, y: 740, size: 14, font: f });
    p.drawText("Seite " + i, { x: 72, y: 710, size: 12, font: f });
    p.drawText("SUMME " + summe + " EUR", { x: 72, y: 680, size: 12, font: f });
  }
  return doc.saveAsBase64({ dataUri: true });
}

const anfrage = (id, beleg, x = {}) => ({ id: "an-" + id, maId: "ma-" + id, name: "Probe Fahrer " + id.toUpperCase(), status: beleg.status === "geprueft" ? "abgeschlossen" : "beleg_erhalten",
  createdAt: "2026-12-08T06:00:00Z", betragVorschlag: 80, betragFreigegeben: 80,
  transaktion: { id: "tx-" + id, anfrageId: "an-" + id, betrag: 80, gesendetAm: "2026-12-08T06:30:00Z" }, beleg: { transaktionId: "tx-" + id, ...beleg }, ...x });
const LT = {
  anfragen: [
    anfrage("a", { id: "bl-a", status: "eingereicht", betragGesendet: 80, belegBetrag: 74.12, dateien: ["d-foto"], createdAt: "2026-12-08T07:45:00Z" }),
    anfrage("b", { id: "bl-b", status: "geprueft", betragGesendet: 80, belegBetrag: 71.2, geprueftAm: "2026-12-08T09:00:00Z", dateien: ["d-pdf"], verbuchtDifferenz: -8.8 }),
    anfrage("c", { id: "bl-c", status: "geprueft", betragGesendet: 80, belegBetrag: 74.12, geprueftAm: "2026-12-08T09:10:00Z", dateien: ["d-foto2"], verbuchtDifferenz: -5.88 }),
    anfrage("d", { id: "bl-d", status: "geprueft", betragGesendet: 80, belegBetrag: 35, geprueftAm: "2026-12-08T09:20:00Z", dateien: ["d-foto3"], verbuchtDifferenz: -45 }),
    anfrage("e", { id: "bl-e", status: "geprueft", betragGesendet: 80, belegBetrag: 60, geprueftAm: "2026-12-08T09:30:00Z", dateien: ["d-foto4"], verbuchtDifferenz: -20 }),
  ],
  bewegungen: [], konten: {}, chats: [], belegverluste: [],
  belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {}, chatSenden: () => {},
};
window.__lexZeilen = [
  { id: 1, beleg_id: "bl-b", teil_id: null, status: "wartet_freigabe", betrag_gesendet: "71.20", betrag_aktuell: "71.20", beleg_datum: "2026-12-08", datei_ids: ["d-pdf"] },
  { id: 2, beleg_id: "bl-c", teil_id: null, status: "wartet_freigabe", betrag_gesendet: "74.12", betrag_aktuell: "74.12", beleg_datum: "2026-12-08", datei_ids: ["d-foto2"] },
  { id: 3, beleg_id: "bl-d", teil_id: null, status: "wartet_freigabe", betrag_gesendet: "35.00", betrag_aktuell: "35.00", beleg_datum: "2026-12-08", datei_ids: ["d-foto3"] },
  { id: 4, beleg_id: "bl-e", teil_id: null, status: "aufgegeben", betrag_gesendet: "60.00", betrag_aktuell: "60.00", beleg_datum: "2026-12-08", datei_ids: ["d-foto4"],
    letzter_fehler: "datei:typ", versuche: 8, freigegeben_am: "2026-12-08T10:00:00Z" },
];

function Buehne() {
  const [n, setN] = useState(0);
  useEffect(() => { window.__remount = () => setN((x) => x + 1); }, []);
  return (
    <div className="shell"><aside className="side no-print" aria-hidden="true" /><main className="main"><div className="content">
      <QueryClientProvider client={queryClient}>
        <LeitstandBelege key={n} lt={LT} drole="kraftstoff" wer="Probe KM" mitarbeiter={[]} toast={(t) => { window.__toasts.push(String(t)); }} />
      </QueryClientProvider>
    </div></main></div>
  );
}
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
(async () => {
  await saveFile("d-foto", { name: "tankbeleg.jpg", type: "image/jpeg", data: fotoTicket() });
  await saveFile("d-foto2", { name: "quittung.jpg", type: "image/jpeg", data: fotoTicket(1000, 1500) });
  await saveFile("d-pdf", { name: "scan.pdf", type: "application/pdf", data: await pdfTicket() });
  await saveFile("d-foto3", { name: "beleg3.jpg", type: "image/jpeg", data: fotoTicket(900, 1400) });
  await saveFile("d-foto3-zuschnitt", { name: "beleg3-zugeschnitten.pdf", type: "application/pdf", data: await pdfTicket(), quelle: "d-foto3" });
  await saveFile("d-foto4", { name: "beleg4.jpg", type: "image/jpeg", data: fotoTicket(900, 1400) });
  window.__original = { foto: MEM["file:d-foto"].data, foto2: MEM["file:d-foto2"].data, pdf: MEM["file:d-pdf"].data };
  createRoot(document.getElementById("root")).render(<Buehne />);
  window.__fertig = true;
})();
