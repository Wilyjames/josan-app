// MA-TELEFON 23.12.2026 — hors ligne, l'écran relit la saisie gardée sur le téléphone (data/queryClient.js, networkMode).
// ① une lecture locale est refaite et rendue ; ② une lecture du serveur attend sans erreur et garde l'ancienne donnée, puis repart.
import { describe, it, expect, afterEach } from "vitest";
import { onlineManager, QueryObserver } from "@tanstack/react-query";
import { queryClient } from "../queryClient.js"; import { spiegelLesungenNachholen } from "../spiegelLesung.js"; import { readFileSync } from "node:fs";

const warte = async (f, ms = 3000) => { const bis = Date.now() + ms; while (!f() && Date.now() < bis) await new Promise((r) => setTimeout(r, 10)); };
spiegelLesungenNachholen(queryClient); queryClient.mount();   // comme le Provider : écoute le retour du réseau
afterEach(() => { onlineManager.setOnline(true); queryClient.clear(); });

describe("Hors ligne, relire ce que le téléphone garde", () => {
  it("① le message mis en file apparaît tout de suite", async () => {
    let magasin = ["alt"];
    const o = new QueryObserver(queryClient, { queryKey: ["t1"], queryFn: async () => [...magasin] });
    const ab = o.subscribe(() => {}); await warte(() => o.getCurrentResult().data);
    onlineManager.setOnline(false); magasin = ["alt", "neu"];
    queryClient.invalidateQueries({ queryKey: ["t1"] }); await warte(() => o.getCurrentResult().data.length === 2, 800);
    expect(o.getCurrentResult().data).toEqual(["alt", "neu"]); ab();
  });
  it("② une lecture du serveur : pas d'erreur, l'ancienne donnée reste, puis elle repart", async () => {
    let netz = true;
    const o = new QueryObserver(queryClient, { queryKey: ["t2"], retryDelay: 1, queryFn: async () => { if (!netz) throw new TypeError("Failed to fetch"); return netz === 2 ? "neu" : "alt"; } });
    const ab = o.subscribe(() => {}); await warte(() => o.getCurrentResult().data);
    netz = false; onlineManager.setOnline(false); queryClient.invalidateQueries({ queryKey: ["t2"] });
    await warte(() => o.getCurrentResult().fetchStatus === "paused");
    expect(o.getCurrentResult()).toMatchObject({ data: "alt", isError: false, fetchStatus: "paused" });
    netz = 2; onlineManager.setOnline(true); await warte(() => o.getCurrentResult().data === "neu");
    expect(o.getCurrentResult().data).toBe("neu"); ab();
  });
  // Le miroir du téléphone répond hors ligne : cette réponse compterait 30 s comme fraîche. Coupure de 8 s = l'état d'avant montré comme neuf.
  for (const [nr, was, wieder] of [["③", "la lecture a fini pendant la coupure", 0], ["④", "la lecture finit après le retour", 60]]) it(`${nr} coupure courte, ${was} : au retour, l'écran relit le serveur, une seule fois`, async () => {
    let netz = true, server = "alt", rufe = 0; const spiegel = "alt";
    const o = new QueryObserver(queryClient, { queryKey: ["t3" + nr], queryFn: async () => { rufe += 1; const da = netz; if (!da) { await new Promise((r) => setTimeout(r, wieder)); return spiegel; } return server; } });
    const ab = o.subscribe(() => {}); await warte(() => o.getCurrentResult().data);
    netz = false; onlineManager.setOnline(false); queryClient.invalidateQueries({ queryKey: ["t3" + nr] });
    await new Promise((r) => setTimeout(r, wieder ? 20 : 40)); server = "neu"; netz = true; onlineManager.setOnline(true);
    await warte(() => o.getCurrentResult().data === "neu", 800);
    expect(o.getCurrentResult().data).toBe("neu"); expect(rufe).toBe(3); ab();
  });
  it("⑤ une lecture du serveur mise en pause n'est pas demandée deux fois ; une lecture faite en ligne n'est pas refaite", async () => {
    let netz = true; const rufe = { a: 0, b: 0 };
    const a = new QueryObserver(queryClient, { queryKey: ["t5a"], retryDelay: 1, queryFn: async () => { rufe.a += 1; if (!netz) throw new TypeError("Failed to fetch"); return rufe.a; } });
    const b = new QueryObserver(queryClient, { queryKey: ["t5b"], queryFn: async () => { rufe.b += 1; return "b"; } });
    const ab = a.subscribe(() => {}), bb = b.subscribe(() => {}); await warte(() => a.getCurrentResult().data && b.getCurrentResult().data);
    netz = false; onlineManager.setOnline(false); queryClient.invalidateQueries({ queryKey: ["t5a"] }); await warte(() => a.getCurrentResult().fetchStatus === "paused");
    netz = true; onlineManager.setOnline(true); await warte(() => a.getCurrentResult().data === 3); await new Promise((r) => setTimeout(r, 100));
    expect(rufe).toEqual({ a: 3, b: 1 }); ab(); bb();
  });
  it("⑥ main.jsx le branche", () => { expect(readFileSync(new URL("../../main.jsx", import.meta.url), "utf8")).toContain("spiegelLesungenNachholen(queryClient);"); });
});
