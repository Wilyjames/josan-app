// A1 · 23.12.2026 — « gesendet » / « gespeichert » seulement après la réponse du serveur.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
const file = vi.hoisted(() => ({ offen: [] }));
vi.mock("../../../lib/storage.js", async (echt) => ({ ...(await echt()), ausstehendeSchreibungen: () => file.offen }));
import { erstNachAntwort } from "../erstNachAntwort.js";
const lauf = async (p, k) => { const l = []; const r = await erstNachAntwort(p, (t, art) => l.push([t, art]), "3 Erinnerung(en) gesendet", k); return { r, l }; };
beforeEach(() => { file.offen = []; });
describe("erstNachAntwort", () => {
  it("avant la réponse, rien ; après, la phrase", async () => {
    const l = []; let ja; const w = erstNachAntwort(new Promise((r) => { ja = r; }), (t) => l.push(t), "gesendet"); await Promise.resolve(); expect(l).toEqual([]); ja(true); expect(await w).toBe(true); expect(l).toEqual(["gesendet"]);
  });
  it("refusé : l'écran l'a déjà dit, jamais « gesendet »", async () => { expect(await lauf(Promise.resolve(false))).toEqual({ r: false, l: [] }); });
  it("tombé : dit en clair", async () => { const x = await lauf(Promise.reject(new Error("x"))); expect(x.r).toBe(false); expect(x.l[0][0]).toMatch(/^Nicht gesendet/); });
  it("hors ligne : « Noch nicht gesendet », seulement si c'est CETTE donnée qui attend", async () => {
    file.offen = [{ key: "state:ln" }]; expect((await lauf(Promise.resolve(true))).l[0][0]).toBe("3 Erinnerung(en) gesendet");
    const x = await lauf(Promise.resolve(true), "state:ln"); expect(x.r).toBe(true); expect(x.l[0]).toEqual([expect.stringMatching(/^Noch nicht gesendet/), "warn"]);
  });
});
describe("App.jsx : les phrases attendent leur écriture", () => {
  const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
  it("aucune des phrases du lot ne part d'un toast( direct", () => {
    for (const t of ["LN-Status gespeichert", "LN als per WhatsApp erhalten markiert ✓", "LN geprüft — LN-Haken gesetzt", "An das Team gesendet", "Private Nachricht gesendet"]) { const i = app.indexOf(`tt("${t}")`); expect(i, t).toBeGreaterThan(0); expect(app.slice(i - 6, i), t).not.toBe("toast("); expect(app.slice(app.lastIndexOf("\n", i), i), t).toContain("erstNachAntwort("); }
    expect(app.includes("${v} am Kasten gespeichert")).toBe(false);
  });
});
