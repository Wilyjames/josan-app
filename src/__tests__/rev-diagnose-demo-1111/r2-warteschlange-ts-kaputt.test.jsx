// ============================================================
//  REVUE diagnose-demo (11.11.2026) — bancs de COMPORTEMENT des fautes
//  trouvées au second audit. Mondes inventés.
//
//  R1 · le contrôle « Sync » lisait `e.text` ; le journal (errorLog.js,
//       pushFehler) écrit `message`. Une vraie erreur « 409 conflict »
//       capturée ne faisait donc jamais rougir le contrôle : « sauber ».
//  R2 · SystemLupe / Warteschlange : un `ts` illisible sur le disque
//       (« kaputt ») faisait lever `toISOString()` → RangeError, et tout
//       l'écran Diagnose tombait.
//  R3 · Seiten-Abdeckung, détail d'une fonction : une suite FAIL sans
//       `beweis` (registre du banc) faisait lever `c.beweis.statut`.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

describe("R2 · un horodatage abîmé dans la file ne fait pas tomber la Diagnose", () => {
  it("Warteschlange se rend avec ts = « kaputt »", async () => {
    const { Warteschlange } = await import("../../modules/diagnose/components/SystemLupe.jsx");
    const html = renderToStaticMarkup(h(Warteschlange, {
      wartend: [{ key: "state:x", ts: "kaputt", grund: "netz" }, { key: "state:y", ts: Date.UTC(2026, 10, 9, 8, 0), grund: "netz" }],
      fremd: [], verworfen: [],
    }));
    expect(html).toContain("—");
    expect(html).not.toContain("Invalid Date");
  });
});
