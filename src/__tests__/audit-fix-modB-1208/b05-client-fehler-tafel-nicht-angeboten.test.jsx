// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B05 — DIAGNOSE « FEHLER · SQLSTATE » : ANGEBOTEN,
//  DANN ABGELEHNT.
//  Die Diagnose öffnet sich seit W4 auch für « qm » (ansicht.diagnose,
//  nurLesen). Die Karte bot jedem « Laden » an ; die RPC
//  client_fehler_uebersicht verlangt config.write (20261130040000) → 42501,
//  und der Schirm zeigte nur « ⚠ 42501 ». Jetzt : ohne config.write kein
//  Knopf, ein Satz ; ein Refus des Servers wird ein deutscher Satz.
//  ROT auf c7856fce90.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: [], error: null }) } }));
const { default: ClientFehlerTafel } = await import("../../modules/diagnose/components/ClientFehlerTafel.jsx");
const CF = await import("../../modules/diagnose/clientFehler.js");

describe("B05 · die Karte bietet nur an, was der Server erlaubt", () => {
  it("ohne config.write : kein « Laden », ein Satz", () => {
    const html = renderToStaticMarkup(<ClientFehlerTafel darf={false} />);
    expect(html).not.toContain(">Laden<");
    expect(html).toContain(CF.UEBERSICHT_NICHT_ERLAUBT);
  });
  it("mit config.write : « Laden » wie bisher", () => {
    expect(renderToStaticMarkup(<ClientFehlerTafel darf />)).toContain(">Laden<");
  });
  it("darfUebersicht spiegelt config.write (master, chefin) — qm nicht", () => {
    expect(CF.darfUebersicht("master")).toBe(true);
    expect(CF.darfUebersicht("chefin")).toBe(true);
    expect(CF.darfUebersicht("qm")).toBe(false);
  });
  it("ein 42501 wird ein deutscher Satz, kein nackter Code", () => {
    expect(CF.uebersichtFehlerText({ code: "42501", message: "client_fehler_uebersicht: nur Administration und Geschäftsführung" })).toBe(CF.UEBERSICHT_NICHT_ERLAUBT);
    expect(CF.uebersichtFehlerText({ code: "42501" })).not.toBe("42501");
  });
  it("DiagnoseView reicht das Recht an die Karte", () => {
    const s = readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    expect(s).toMatch(/<ClientFehlerTafel darf=\{darfUebersicht\(/);
  });
});
