// « Zurück » : la feuille, puis le détail dessous (« Schritt öffnen »), puis la page. Un appui par niveau. Historique imité, aucune page.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
let H;
function fenster() {
  const l = [{ state: { josanOrt: "/mein_zwilling" } }], hoerer = []; let i = 0;
  const w = { location: { href: "http://x/mein_zwilling" }, addEventListener: (n, f) => { if (n === "popstate") hoerer.push(f); },
    history: { get state() { return l[i].state; }, pushState: (s) => { l.splice(i + 1); l.push({ state: s }); i += 1; }, back: () => { if (i > 0) { i -= 1; hoerer.forEach((f) => f()); } } } };
  return { w, tiefe: () => i };
}
beforeEach(() => { vi.resetModules(); H = fenster(); globalThis.window = H.w; });
afterEach(() => { delete globalThis.window; });
const lade = async () => (await import("../blattWeg.js")).blattAuf;
// comme les composants : fermer démonte, et le démontage rend son entrée
const auf = (blattAuf, name, log) => { const weg = blattAuf(() => { log.push(name); weg(); }); return weg; };

it("détail seul : « Zurück » le ferme, la page reste", async () => { const b = await lade(), log = []; auf(b, "detail", log); expect(H.tiefe()).toBe(1); H.w.history.back(); expect(log).toEqual(["detail"]); expect(H.tiefe()).toBe(0); });
it("feuille ouverte sur le détail : un « Zurück » ferme la feuille, le suivant le détail", async () => { const b = await lade(), log = []; auf(b, "detail", log); auf(b, "blatt", log); H.w.history.back(); expect(log).toEqual(["blatt"]); H.w.history.back(); expect(log).toEqual(["blatt", "detail"]); });
it("feuille fermée par son bouton : un seul « Zurück » ferme le détail, jamais un appui mort", async () => { const b = await lade(), log = []; auf(b, "detail", log); const weg = auf(b, "blatt", log); weg(); H.w.history.back(); expect(log).toEqual(["detail"]); H.w.history.back(); expect(H.tiefe()).toBe(0); });

// Banc, Verwaltung à 390 : « Schritt öffnen », puis « Zurück » du téléphone → la liste revenait par le haut (carte à 3543 px). Le navigateur retient la hauteur
// au moment où l'entrée se pose : elle se pose donc AVANT que le détail remonte la page.
it("mein : l'entrée « Zurück » du détail se pose avant de remonter en haut", async () => {
  const { readFileSync } = await import("node:fs"), q = readFileSync("src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx", "utf8");
  const setzen = q.indexOf("useLayoutEffect(() => (einzeln ? blattAuf("), oben = q.indexOf("hoeheSetzen(flaecheVon(wurzel.current), einzeln ? 0");
  expect(setzen).toBeGreaterThan(0); expect(oben).toBeGreaterThan(setzen);
});
