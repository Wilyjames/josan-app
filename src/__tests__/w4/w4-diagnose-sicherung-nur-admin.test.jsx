// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — A11 (Rollen-Prüfung) : la Diagnose en
//  LECTURE SEULE (QM) ne dit pas « keine Sicherung » quand le serveur cache
//  backup:* (config.write) ; elle dit que le contenu est au seul Administrator.
//  Rendu statique : les effets ne tournent pas, resetBackup reste null —
//  exactement ce que lit un compte sans config.write.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
// DiagnoseView touche `window` à l'import (supabase.js) : un window minimal, en mémoire.
const mem = new Map();
globalThis.window = globalThis.window || Object.assign(globalThis, {
  localStorage: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k), clear: () => mem.clear() },
  addEventListener: () => {}, removeEventListener: () => {}, location: { href: "http://localhost/", search: "", hash: "" },
});
const { default: DiagnoseView } = await import("../../modules/diagnose/components/DiagnoseView.jsx");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { queryClient } = await import("../../data/queryClient.js");
const zeige = (p) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(DiagnoseView, p)));

const props = { week: { blocks: [] }, lnState: {}, mitarbeiter: [], antraege: [], toast: () => {} };

describe("W4 A11 — Diagnose nurLesen: Sicherung nur für den Administrator", () => {
  it("nurLesen nennt den Grund, der Administrator sieht den Strich wie bisher", () => {
    const qm = zeige({ ...props, nurLesen: true });
    expect(qm).toContain("Inhalt nur für den Administrator");
    expect(qm).toContain("dg-sicherung-nur-admin");
    const admin = zeige({ ...props, nurLesen: false });
    expect(admin).not.toContain("Inhalt nur für den Administrator");
  });
});
