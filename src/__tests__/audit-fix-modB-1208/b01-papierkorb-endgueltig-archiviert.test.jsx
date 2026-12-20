// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B01 — PAPIERKORB : « ENDGÜLTIG LÖSCHEN » SAGTE
//  « KEINE SICHERUNG », DER SERVER ARCHIVIERT ABER.
//
//  Seit 20261111302000 (PK-7, Entscheid n° 23 : « on archive, jamais de
//  DELETE ») kopieren `papierkorb_leeren` UND `papierkorb_endgueltig_archivieren`
//  die GANZE Zeile nach `papierkorb_verfallen` (art = 'endgueltig'), bevor sie
//  den Papierkorb verlässt. Der Schirm schrieb weiter « dieser Griff schreibt
//  keine Sicherung » und die Rückfrage « Er kommt nicht in die Sicherung » —
//  falsch, und genau die Sätze, auf die sich der Administrator stützt.
//  ROT auf c7856fce90 : die Sätze stehen im Schirm, die Konstanten fehlen.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), from: () => { throw new Error("keine Lesung"); } } }));
import PapierkorbAnsicht from "../../modules/papierkorb/components/PapierkorbAnsicht.jsx";
import * as logic from "../../modules/papierkorb/logic.js";
import { PAPIERKORB_QK } from "../../modules/papierkorb/repository.js";

const SQL = readFileSync("supabase/migrations/20261111302000_papierkorb_endgueltig_archiviert.sql", "utf8");
const SCHIRM = readFileSync("src/modules/papierkorb/components/PapierkorbAnsicht.jsx", "utf8");

function zeige(drole) {
  const qc = new QueryClient();
  qc.setQueryData(PAPIERKORB_QK, []);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(PapierkorbAnsicht, { drole, lesen: async () => [] })));
}

describe("B01 · die endgültige Löschung archiviert — der Schirm sagt es", () => {
  it("der Server archiviert vor dem Entfernen (Voraussetzung)", () => {
    expect(SQL).toMatch(/insert into public\.papierkorb_verfallen[\s\S]*'endgueltig'/);
    expect(SQL).toMatch(/delete from public\.papierkorb where id = p\.id;/);
  });
  it("die Kopfzeile behauptet nicht mehr « keine Sicherung »", () => {
    const html = zeige("master");
    expect(html).not.toContain("schreibt keine Sicherung");
    expect(html).toContain(logic.PAPIERKORB_HINWEIS);
    expect(logic.PAPIERKORB_HINWEIS).toMatch(/Archiv/);
  });
  it("die Rückfrage behauptet nicht mehr « nicht in die Sicherung »", () => {
    expect(SCHIRM).not.toContain("Er kommt nicht in die Sicherung");
    expect(SCHIRM).toContain("PAPIERKORB_ENDGUELTIG_DETAILS");
    expect(logic.PAPIERKORB_ENDGUELTIG_DETAILS).toMatch(/Archiv/);
    expect(logic.PAPIERKORB_ENDGUELTIG_DETAILS).toMatch(/nicht mehr wiederhergestellt/);
  });
});
