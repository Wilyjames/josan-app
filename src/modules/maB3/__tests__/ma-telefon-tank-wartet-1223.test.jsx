// MA-TELEFON (23.12.2026) — une demande de carburant encore sur le téléphone dit « wartet auf Netz », pas « eingereicht »
// (ni « wartet auf die Prüfung » : le bureau ne l'a pas).
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import TankBlattDetail from "../TankBlattDetail.jsx";
const A = { id: "wartend-x", clientRequestId: "x", status: "eingereicht", besonderheit: true, besonderheitGrund: "Material holen", createdAt: "2026-12-23T08:00:00Z", start: { adresse: "A" }, ziel: { adresse: "B" } };
const bild = (a) => renderToStaticMarkup(<TankBlattDetail anfrage={a} onClose={() => {}} />);
describe("Tank ohne Netz", () => {
  it("la feuille d'une demande en file dit qu'elle attend ; une demande arrivée garde son mot", () => {
    expect(bild({ ...A, offlineWartend: true })).toMatch(/⏳ wartet auf Netz/);
    expect(bild(A)).not.toMatch(/wartet auf Netz/);
    expect(bild(A)).toMatch(/eingereicht/);
  });
  it("la liste « Meine Anfragen » et la phrase de la semaine la distinguent aussi", () => {
    const t = fs.readFileSync("src/modules/maB3/TankMa.jsx", "utf8");
    expect(t).toMatch(/a\.offlineWartend \|\| a\.belegWartet \? "⏳ " \+ WARTET_AUF_NETZ : st\.label/);
    expect(t).toMatch(/x\.status === "eingereicht" && !x\.offlineWartend/);
  });
});
describe("la marque vient de la vraie file", () => {
  it("neuve en file : attend ; déjà au serveur ou file vide : non ; clé éteinte : rien", async () => {
    const S = await import("../../../lib/storage.js"); const { wartendeMarkieren, OFFLINE_SCHALTER } = await import("../../kraftstoff/offlineWartend.js");
    const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
    const ls = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
    try {
      S.setDemo(false); schalterLeserSetzen(() => ({ [OFFLINE_SCHALTER]: "ein" }));
      const alt = { id: "1", clientRequestId: "c-alt" }, neu = { id: "2", clientRequestId: "c-neu" };
      ls.set("ausstand:schreiben", JSON.stringify({ "state:fuelreq": { json: JSON.stringify({ anfragen: [alt, neu] }), ts: 1, grund: "netz" } }));
      ls.set("ausstand:basis", JSON.stringify({ "state:fuelreq": JSON.stringify({ anfragen: [alt] }) }));
      const lies = () => S.neueInDerSchlange("state:fuelreq", "anfragen", "clientRequestId");
      expect(lies()).toBe("c-neu");
      expect(wartendeMarkieren([alt, neu], lies()).map((a) => !!a.offlineWartend)).toEqual([false, true]);
      schalterLeserSetzen(() => ({})); expect(wartendeMarkieren([neu], lies())[0].offlineWartend).toBeUndefined();
      ls.set("ausstand:schreiben", "{}"); expect(lies()).toBe("");
    } finally { vi.unstubAllGlobals(); schalterLeserSetzen(() => ({})); }
  });
});
