// ============================================================
//  AUDIT2-1113 · A2-outils-05 · moyenne — DÉCISION DU PROPRIÉTAIRE 13.11 05:00Z :
//  le MA touche « Urlaub beantragen » sans date → le formulaire Urlaub S'OUVRE
//  et il y choisit ses dates. Rouge sur ee18 (brouillon bloqué « welcher Tag ? »,
//  pas de bouton Ja) ; vert quand le oui ouvre le formulaire.
//  Tout ceci vit sous `josan.handeln` (AUS par défaut) : AUS, rien ne change.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

let KARTE = {};
vi.mock("../../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE }));
const { handelnBefehl, PRUEFUNG } = await import("../../../modules/assistent/handeln.js");
const { zuAuftrag } = await import("../../../lib/assistent/auftragKatalog.js");
const { auftragAusfuehren } = await import("../../../lib/assistent/auftragLauf.js");

const URLAUB_OHNE = { verb: "melde", objekt: "urlaub", zeit: null };
const befehl = () => ({ ...zuAuftrag(URLAUB_OHNE, { tueren: ["gehZu", "logEreignis"] }), titel: null, lesart: URLAUB_OHNE });
function speicher() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }

describe("A2-outils-05 · Urlaub sans date : le formulaire s'ouvre", () => {
  beforeEach(() => { KARTE = { "josan.handeln": "ein" }; });
  it("EIN : pas bloqué, le contrôle dit où se choisit le jour, le oui ouvre le formulaire", async () => {
    const ruf = { antrag: [] };
    const t = { antragVorbereiten: async (args) => { ruf.antrag.push(args); return { ok: true }; }, logEreignis: async () => {}, gehZu: async () => ({ ok: true }) };
    const b = await handelnBefehl(befehl(), { tueren: t });
    expect(b.blockiert, "le chip mène à un brouillon bloqué").toBe(false);
    const z = b.pruefungen.find((p) => p.art === "zeit");
    expect(z && z.stand).not.toBe(PRUEFUNG.VERWEIGERT);
    const lauf = await auftragAusfuehren(b.auftrag, { akteur: { name: "MA Test", rolle: null }, tueren: t, speicher: speicher(), frage: "Urlaub beantragen" });
    expect(lauf.ok).toBe(true);
    expect(ruf.antrag).toHaveLength(1);
    expect(ruf.antrag[0].art).toBe("urlaub");
  });
  it("AUS : le befehl reste tel quel (rien ne change)", async () => {
    KARTE = {};
    const b0 = befehl();
    expect(await handelnBefehl(b0, { tueren: { antragVorbereiten: async () => ({ ok: true }) } })).toBe(b0);
  });
});
