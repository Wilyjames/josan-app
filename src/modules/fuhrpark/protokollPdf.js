// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — LE PROTOCOLE SIGNÉ, TÉLÉCHARGÉ POUR
//  ÊTRE CLASSÉ. Sous `fuhrpark:fahrzeug_akte` (l'appelant lit la clé).
//
//  Construit CÔTÉ CLIENT, à partir de la pièce déjà au dossier : rien n'est
//  écrit, rien n'est envoyé. Le nom se range (protokollDateiname) :
//  « KENNZEICHEN_AAAA-MM-JJ_Uebergabe.pdf ».
//  `bilder` : { unterschrift: dataURL|null, fotos: [dataURL] } — lus par
//  l'appelant (getFile), pour que ce fichier reste sans stockage.
// ============================================================
import { winAnsiSchuetzen } from "../../lib/export/winansi.js";
import { protokollDateiname, zeitText } from "./fahrzeugAkte.js"; import { dateiAusgeben, ausgabeBlob } from "../../lib/dateiAusgabe.js";   // MOBIL-B : la porte de sortie commune

const s = (x) => String(x == null ? "" : x).trim();
const bildFormat = (d) => (/^data:image\/png/i.test(String(d || "")) ? "PNG" : /^data:image\/jpe?g/i.test(String(d || "")) ? "JPEG" : null);

/** Les lignes du protocole (pures : le banc les relit sans jsPDF). */
export function protokollZeilen(p, fahrzeug = null) {
  const art = p && p.art === "rueckgabe" ? "Fahrzeug-Rückgabe" : "Fahrzeug-Übergabe";
  return [
    ["Protokoll", art + (p && p.widerrufen ? " — WIDERRUFEN" : "")],
    ["Fahrzeug", [s(p && p.kennzeichen), s(fahrzeug && fahrzeug.name)].filter(Boolean).join(" · ") || "—"],
    ["Mitarbeiter", s(p && p.maName) || "—"],
    ["Protokolliert von", s(p && p.wer) || (p && p.selbstAbholung ? "QR (ohne Manager)" : "Fuhrpark")],
    ["Zeitpunkt", zeitText(p && (p.zeitpunkt || p.ts))],
    ...(p && p.zeitpunkt ? [["Erfasst", zeitText(p.ts)], ["Grund der Nacherfassung", s(p.zeitpunktGrund) || "—"]] : []),
    ["Kilometerstand", Number.isFinite(+(p && p.km)) ? `${p.km} km` : "—"],
    ["Tankstand", s(p && p.tank) || "—"],
    ["Zustand", s(p && p.zustand) || "—"],
    ["Mängel", s(p && p.maengel) || "keine"],
    ["Ort", s(p && p.ort) || "Betrieb"],
    ["Bedingungen", s(p && p.bedingungen) || "—"],
    ["Schäden/Strafen übernommen", p && p.schaedenUebernahme ? "ja" : "nein"],
    ...(p && p.selbstAbholung ? [["Selbstabholung", "per Fahrzeug-QR, ohne Manager"]] : []),
    ...(p && p.widerrufen ? [["Widerruf", [s(p.widerrufGrund), s(p.widerrufVon)].filter(Boolean).join(" · ") || "—"]] : []),
    ["Protokoll-Nr.", s(p && p.id)],
  ];
}

/** Rend le PDF (jsPDF, chargé à la demande) et le propose au téléchargement.
 *  @returns le nom du fichier. */
export async function protokollPdfLaden(p, fahrzeug = null, bilder = {}) {
  const { jsPDF } = await import("jspdf");
  const doc = winAnsiSchuetzen(new jsPDF({ unit: "mm", format: "a4" }));   // „Łukasz“ kam als „Aukasz“ heraus
  const R = 16, B = 210 - 2 * R;
  let y = 18;
  doc.setFont("helvetica", "bold"); doc.setFontSize(15);
  doc.text("JOSAN · Fuhrpark", R, y);
  doc.setFontSize(11); doc.setFont("helvetica", "normal");
  doc.text(p && p.art === "rueckgabe" ? "Rückgabeprotokoll" : "Übergabeprotokoll", 210 - R, y, { align: "right" });
  y += 4; doc.setDrawColor(180); doc.line(R, y, 210 - R, y); y += 7;
  doc.setFontSize(10);
  for (const [k, v] of protokollZeilen(p, fahrzeug)) {
    const zeilen = doc.splitTextToSize(String(v), B - 58);
    if (y + zeilen.length * 5 > 280) { doc.addPage(); y = 18; }
    doc.setFont("helvetica", "bold"); doc.text(k, R, y);
    doc.setFont("helvetica", "normal");
    // Ein Text höher als eine Seite läuft auf der nächsten weiter; vorher fiel sein Ende unter den Blattrand.
    for (let i = 0; i < zeilen.length;) { const teil = zeilen.slice(i, i + Math.max(1, Math.floor((280 - y) / 5))); doc.text(teil, R + 58, y); i += teil.length; if (i < zeilen.length) { doc.addPage(); y = 18; } else y += teil.length * 5 + 1.5; }
    if (!zeilen.length) y += 6.5;
  }
  const fotos = (bilder.fotos || []).filter((d) => bildFormat(d));
  if (fotos.length) {
    y += 3; if (y > 230) { doc.addPage(); y = 18; }
    doc.setFont("helvetica", "bold"); doc.text("Fotos", R, y); y += 3;
    let x = R;
    for (const d of fotos) {
      if (x + 42 > 210 - R) { x = R; y += 34; }
      if (y + 32 > 280) { doc.addPage(); y = 18; x = R; }
      try { doc.addImage(d, bildFormat(d), x, y, 40, 30); } catch { /* image illisible : on continue */ }
      x += 44;
    }
    y += 36;
  }
  if (y > 240) { doc.addPage(); y = 18; }
  y += 4; doc.setFont("helvetica", "bold"); doc.text("Unterschrift", R, y); y += 3;
  if (bildFormat(bilder.unterschrift)) {
    try { doc.addImage(bilder.unterschrift, bildFormat(bilder.unterschrift), R, y, 70, 28); } catch { /* idem */ }
    y += 30;
  } else { doc.setFont("helvetica", "normal"); doc.text(p && p.unterschriftId ? "(Unterschrift nicht lesbar)" : "(keine digitale Unterschrift)", R, y + 5); y += 9; }
  doc.setDrawColor(180); doc.line(R, y, R + 70, y);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8);
  doc.text(`${s(p && p.maName)} · ${zeitText(p && (p.zeitpunkt || p.ts))}`, R, y + 4);
  doc.text(`Erstellt aus dem unterschriebenen Protokoll ${s(p && p.id)} · ${zeitText(new Date().toISOString())}`, R, 290);
  const name = protokollDateiname(p, "pdf");
  doc.save(name);
  return name;
}

/** Télécharge un fichier d'origine (Papier-Protokoll) sous un nom rangeable. */
export function dateiHerunterladen(datei, name) {
  if (!datei || !datei.data || typeof document === "undefined") return false;
  // MOBIL-B (30.11.2026) : la pièce décodée part par la porte commune (partage au téléphone,
  // lien `download` au bureau) ; une data-URL illisible garde le lien d'hier.
  if (ausgabeBlob({ dataUrl: datei.data })) { dateiAusgeben({ dataUrl: datei.data, name: name || datei.name || "Protokoll" }).catch(() => {}); return true; }
  const a = document.createElement("a");
  a.href = datei.data; a.download = name || datei.name || "Protokoll";
  document.body.appendChild(a); a.click(); a.remove();
  return true;
}
