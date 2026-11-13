// ============================================================
//  T35 · 12.11.2026 — BANC : la Mappe se rend en PDF (la chaîne de la maison,
//  lib/export/pdf.js), et le bouton ne paraît qu'interrupteur allumé.
//  Rouge sur la base @bcf6e6d236 (mappePdf.js n'existe pas), vert avec.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../../data/repositories/auditMappe.js";
import { ketteFuer, luecken, mappeFuerPaket } from "../../../lib/audit/auditMappe.js";
import { pdfBytes } from "../../../lib/export/pdf.js";
import { mappePdfDokument, MAPPE_PDF_SCHALTER } from "../mappePdf.js";
import AuditMappe from "../components/AuditMappe.jsx";

const MAPPE = mappeNormalisieren({
  id: "AM-20261112-0001", titel: "Audit November", version: 3,
  auswahl: { zeitraum: { von: "2026-10-01", bis: "2026-10-31" }, kunde: "Kunde-1", stichprobe: 2, graine: "abc" },
  umfang: { kunde: "Kunde-1", graine: "abc", stichprobe: 2, ausWievielen: 5 },
  baustellen: [{ aNummer: "A-100", name: "Baustelle-1" }, { aNummer: "A-200", name: "Baustelle-2" }],
});
const KETTEN = [
  ketteFuer({ aNummer: "A-100", name: "Baustelle-1" }, { auftrag: true, betra: false, betra_quelle: "hand" }),
  ketteFuer({ aNummer: "A-200", name: "Baustelle-2" }, {}),
];
const ARGS = { mappe: MAPPE, ketten: KETTEN, lueckenListe: luecken(KETTEN),
  pakete: mappeFuerPaket({ umfang: MAPPE.umfang, ketten: KETTEN }), stichtag: "2026-10-31" };

const rendre = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]);
  qc.setQueryData(["projekte"], []);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(AuditMappe, { drole: "qm" })));
};

beforeEach(() => setDemo(true));
afterEach(() => { setDemo(false); _readFromFuerBank(null); });

describe("T35 — la Mappe en PDF", () => {
  it("① le modèle porte la Mappe telle que l'écran la montre", () => {
    const d = mappePdfDokument(ARGS);
    expect(d.titel).toBe("Audit-Mappe: Audit November");
    expect(d.dateiname).toBe("Audit-Mappe_Audit_November_v3.pdf");
    expect(d.meta).toContainEqual(["Version", "3"]);
    expect(d.meta).toContainEqual(["Stichtag", "31.10.2026"]);
    const tabellen = d.bloecke.filter((b) => b.typ === "tabelle");
    expect(tabellen).toHaveLength(3);   // deux chaînes + les lacunes
    expect(tabellen[0].zeilen).toHaveLength(13);
    expect(tabellen[0].zeilen[2]).toEqual(["Betra", "fehlt", "von Hand"]);
    // non mesuré reste « nicht gemessen », jamais « fehlt »
    expect(tabellen[1].zeilen.every((z) => z[1] === "nicht gemessen")).toBe(true);
    expect(tabellen[2].zeilen).toHaveLength(luecken(KETTEN).length);
  });

  it("② PDF généré : la chaîne de la maison rend un vrai PDF", async () => {
    const bytes = await pdfBytes(mappePdfDokument(ARGS));
    const kopf = new TextDecoder("latin1").decode(bytes.slice(0, 5));
    expect(kopf).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(3000);
    const fin = new TextDecoder("latin1").decode(bytes.slice(-1024));
    expect(fin).toContain("%%EOF");
  });

  it("③ sans Mappe, pas de document muet", () => {
    expect(() => mappePdfDokument({})).toThrow(/Keine Audit-Mappe/);
  });

  it("④ interrupteur AUS : pas de bouton ; allumé : le bouton paraît", () => {
    expect(MAPPE_PDF_SCHALTER).toBe("audit:mappe_pdf");
    _readFromFuerBank({});
    expect(rendre()).not.toContain('data-anker="auditmappe.pdf"');
    _readFromFuerBank({ [MAPPE_PDF_SCHALTER]: "an" });
    expect(rendre()).toContain('data-anker="auditmappe.pdf"');
  });
});
