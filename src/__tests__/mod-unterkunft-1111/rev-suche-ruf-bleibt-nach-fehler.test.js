// REV-1111 — « Haus zuordnen » depuis la ligne de recherche : une réponse
// perdue après l'écriture, puis un second clic, ne posent pas DEUX séjours.
import { describe, it, expect } from "vitest";
import { hausZuordnenMitRuf } from "../../modules/unterkunft/sucheUnterbringung.js";

function serveur({ verliereErsteAntwort }) {
  const belegungen = new Map(); let aufrufe = 0;
  const zuordnen = async ({ belegung }) => {
    aufrufe += 1;
    if (!belegungen.has(belegung.clientRequestId)) belegungen.set(belegung.clientRequestId, belegung);   // clef = idempotence du serveur
    if (verliereErsteAntwort && aufrufe === 1) throw new Error("Netzwerkfehler");
    return { auswirkungen: [] };
  };
  return { zuordnen, belegungen };
}
const suche = { belegung: { maId: "ma-x", name: "Testa Muster", von: "2026-11-16", bis: "2026-11-20" } };
let n = 0; const neuerRuf = () => `r-${++n}`;

describe("REV-1111 · clef du geste « Haus zuordnen »", () => {
  it("échec réseau après écriture puis second clic → un seul séjour", async () => {
    const s = serveur({ verliereErsteAntwort: true }); const ruf = { current: "" };
    const arg = { rufHalter: ruf, neuerRuf, suche, haus: "h1", haeuser: [], akteur: "t", drole: "admin", zuordnen: s.zuordnen };
    await expect(hausZuordnenMitRuf(arg)).rejects.toThrow("Netzwerkfehler");
    expect(ruf.current).not.toBe("");            // la clef reste
    const r = await hausZuordnenMitRuf(arg);
    expect(r.zugeordnet).toBe(true);
    expect(s.belegungen.size).toBe(1);
    expect(ruf.current).toBe("");                 // effacée au succès
  });
  it("après un succès, le geste suivant reçoit une clef neuve", async () => {
    const s = serveur({ verliereErsteAntwort: false }); const ruf = { current: "" };
    const arg = { rufHalter: ruf, neuerRuf, suche, haus: "h1", haeuser: [], akteur: "t", drole: "admin", zuordnen: s.zuordnen };
    await hausZuordnenMitRuf(arg); await hausZuordnenMitRuf({ ...arg, suche: { belegung: { ...suche.belegung, von: "2026-11-23", bis: "2026-11-27" } } });
    expect(s.belegungen.size).toBe(2);
  });
  it("refus dans la boîte (conflit, raison vide) : rien d'écrit, la clef reste pour le même geste", async () => {
    const s = serveur({ verliereErsteAntwort: false }); const ruf = { current: "" };
    const haeuser = [{ id: "h2", name: "Anderes Haus", belegungen: [{ maId: "ma-x", name: "Testa Muster", von: "2026-11-15", bis: "2026-11-30" }] }];
    const r = await hausZuordnenMitRuf({ rufHalter: ruf, neuerRuf, suche, haus: "h1", haeuser, akteur: "t", drole: "admin",
      zuordnen: s.zuordnen, fragen: async () => ({ ok: false }) });
    expect(r.zugeordnet).toBe(false); expect(s.belegungen.size).toBe(0);
  });
});
