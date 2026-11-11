// ============================================================
//  LOT L · client (11.11.2026) — l'aperçu d'une pièce « PDF » ouvrait un Blob
//  du type que la data-URL DÉCLARE : une pièce déposée comme
//  { type: "application/pdf", data: "data:text/html;base64,…" } s'ouvrait en
//  HTML à l'origine de l'application (iframe d'aperçu, « In neuem Tab öffnen »).
//  Correction : ce que l'aperçu PDF ouvre est un PDF, quoi que la data-URL dise.
//  Pas de DOM : rendu statique (le Blob se fabrique au rendu). Sans la correction, ① et ② sont rouges.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { dataUrlZuBlob } from "../../lib/data-url.js";
import DateiVorschau from "../../components/DateiVorschau.jsx";

const HTML = "data:text/html;base64," + btoa("<html><body>Bitte hier anmelden</body></html>");
const PDF = "data:application/pdf;base64," + btoa("%PDF-1.4 bank");
const urlVorher = { c: globalThis.URL.createObjectURL, r: globalThis.URL.revokeObjectURL };
afterEach(() => { globalThis.URL.createObjectURL = urlVorher.c; globalThis.URL.revokeObjectURL = urlVorher.r; vi.restoreAllMocks(); });

describe("lot L client · l'aperçu PDF n'ouvre qu'un PDF", () => {
  it("① le composant fabrique un Blob application/pdf pour une pièce dite PDF dont la data-URL dit text/html", () => {
    const blobs = [];
    globalThis.URL.createObjectURL = vi.fn((b) => { blobs.push(b); return "blob:bank/1"; });
    globalThis.URL.revokeObjectURL = vi.fn();
    renderToStaticMarkup(<DateiVorschau file={{ name: "vertrag.pdf", type: "application/pdf", data: HTML }} onClose={() => {}} />);
    expect(blobs.length).toBe(1);
    expect(blobs[0].type).toBe("application/pdf");
  });

  it("② la brique : un type imposé prime sur celui de la data-URL, les octets ne changent pas", async () => {
    const b = dataUrlZuBlob(HTML, "application/pdf");
    expect(b.type).toBe("application/pdf");
    expect(b.size).toBe(dataUrlZuBlob(HTML).size);
  });

  it("③ rien ne change ailleurs : sans type imposé, le type de la data-URL ; un vrai PDF reste un PDF", () => {
    expect(dataUrlZuBlob(HTML).type).toBe("text/html");
    expect(dataUrlZuBlob(PDF).type).toBe("application/pdf");
    expect(dataUrlZuBlob(PDF, "application/pdf").size).toBe(dataUrlZuBlob(PDF).size);
    expect(dataUrlZuBlob("kein data-url", "application/pdf")).toBe(null);
  });
});
