// MA-TELEFON 23.12.2026 — hors ligne, l'écran relit la saisie gardée sur le téléphone (data/queryClient.js, networkMode).
// ① une lecture locale est refaite et rendue ; ② une lecture du serveur attend sans erreur et garde l'ancienne donnée, puis repart.
import { describe, it, expect, afterEach } from "vitest";
import { onlineManager, QueryObserver } from "@tanstack/react-query";
import { queryClient } from "../queryClient.js";

const warte = async (f, ms = 3000) => { const bis = Date.now() + ms; while (!f() && Date.now() < bis) await new Promise((r) => setTimeout(r, 10)); };
queryClient.mount();   // comme le Provider : écoute le retour du réseau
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
});
