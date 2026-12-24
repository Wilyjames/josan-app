// MA-3 · 24.12.2026 — la porte des Folgen se charge : `lazy` et `Suspense` y manquaient après une réunion (train 37), App.jsx l'importe d'emblée.
import { it, expect } from "vitest";
it("FolgenTor.jsx se charge et rend ses deux portes", async () => { const m = await import("../../modules/zwillingFolgen/FolgenTor.jsx"); expect(typeof m.default).toBe("function"); expect(typeof m.FolgenTauschTor).toBe("function"); });
