// MA-TELEFON 23.12.2026 — une Rückgabe qui attend le réseau part seule : l'écran ne dit plus « Bitte erneut zurückgeben », et le même
// matériel ne se rend pas deux fois. Celle que le serveur n'a jamais prise (garée) garde sa phrase. Données inventées.
import { it, expect, beforeEach, afterEach, vi } from "vitest";
import { maRueckgabeAnzeige, mitWartenden, ausstehendMerken, ausstehendeRueckgaben } from "../rueckgabeTuer.js";
const r = (id, menge) => ({ id, status: "pruefung", artikelId: "a-1", baustelle: "Musterstadt", menge, maId: "m-1", maName: "Probe" }); const wo = { artikelId: "a-1", baustelle: "Musterstadt", maId: "m-1", maName: "Probe" };
beforeEach(() => { const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }); }); afterEach(() => vi.unstubAllGlobals());
it("① en attente : bouton fermé, « wartet auf Netz », pas « nicht gesendet »", () => {
  const a = maRueckgabeAnzeige({ rueckgaben: [r("w", 10)], ungesendet: new Set(["w"]), wartend: new Set(["w"]), menge: 10, ...wo });
  expect(a).toMatchObject({ pending: 0, ungesendet: 0, wartet: 10, gesperrt: true, knopf: "Rückgabe wartet auf Netz" });
});
it("② une partie seulement : le reste se rend encore ; une garée garde son mot et ne ferme rien", () => {
  expect(maRueckgabeAnzeige({ rueckgaben: [r("w", 4), r("g", 3)], ungesendet: new Set(["w", "g"]), wartend: new Set(["w"]), menge: 10, ...wo })).toMatchObject({ ungesendet: 3, wartet: 4, gesperrt: false, knopf: "Ins Lager zurückbringen" });
});
it("③ le contrôle de quantité compte celle qui attend, une seule fois", () => {
  expect(ausstehendMerken(r("w", 10))).toBe(true); expect(ausstehendeRueckgaben()).toHaveLength(1);
  expect(mitWartenden([]).map((x) => x.id)).toEqual(["w"]); expect(mitWartenden([r("w", 10)])).toHaveLength(1); expect(mitWartenden(null)).toHaveLength(1);
});
