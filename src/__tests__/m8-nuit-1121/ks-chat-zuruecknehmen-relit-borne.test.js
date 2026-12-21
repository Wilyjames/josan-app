// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, relecture de F3 580a) — LA RELECTURE DE LA PORTE chatZuruecknehmen NE PEND PAS.
//
//  Après son écriture, la porte lit l'hôte pour vérifier que la marque est gardée (banc PGlite voisin :
//  ks-chat-zuruecknehmen-relit-pglite.test.js). Cette lecture attendait SANS BORNE : un réseau qui pend (ni réponse
//  ni erreur) retenait le geste du Kraftstoff-Manager alors que son retrait était déjà posé. Règle de M6 (CONF2-1) :
//  toute lecture de vérification est bornée à 4 s. Lecture MUETTE ou qui LÈVE → la porte d'avant (pas de refus, le
//  retrait posé reste posé). Horloges factices ; l'hôte est une doublure.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("../../lib/storage.js", () => ({ DEMO: false, istTeamModus: () => true }));
vi.mock("../../data/backendFlag.js", () => ({ schalterAn: () => true }));

import { chatZuruecknehmenGehalten, CHAT_ZURUECKNEHMEN_NICHT_GEHALTEN } from "../../modules/kraftstoff/chatZuruecknehmen.js";

const KEY = "state:fuelreq";
const antwort = (chats) => ({ value: JSON.stringify({ chats }), version: 3 });
const MARKE = { am: "2026-11-21T02:00:00.000Z", von: "Kraftstoff-Bank", grund: "Falsch gesendet" };
let host;
/** Lance la vérification et note comment elle finit, sans l'attendre. */
const lauf = (args = {}) => { const z = { fertig: false, fehler: null }; chatZuruecknehmenGehalten({ id: "m1", key: KEY, ...args }).then(() => { z.fertig = true; }, (e) => { z.fertig = true; z.fehler = e; }); return z; };

beforeEach(() => {
  vi.useFakeTimers();
  host = { get: vi.fn() };
  vi.stubGlobal("window", { storage: host });
  vi.stubGlobal("navigator", { onLine: true });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("NUIT 21.11 · Kraftstoff-Chat — la relecture de la porte est bornée à 4 s", () => {
  it("lecture MUETTE (ne répond jamais) : le geste rend la main à 4 s, sans refus", async () => {
    host.get.mockReturnValue(new Promise(() => {}));
    const z = lauf();
    await vi.advanceTimersByTimeAsync(3999);
    expect(z.fertig).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(z.fertig).toBe(true);
    expect(z.fehler).toBe(null);
    expect(host.get).toHaveBeenCalledTimes(1);
    expect(host.get).toHaveBeenCalledWith(KEY, true);
  });

  it("lecture qui LÈVE : la porte d'avant, tout de suite, sans refus", async () => {
    host.get.mockRejectedValue(new TypeError("Failed to fetch"));
    const z = lauf();
    await vi.advanceTimersByTimeAsync(0);
    expect(z).toEqual({ fertig: true, fehler: null });
  });

  it("lecture qui répond APRÈS la borne avec un refus : trop tard, le geste a déjà rendu la main, rien ne lève", async () => {
    let antworten; host.get.mockReturnValue(new Promise((r) => { antworten = r; }));
    const z = lauf();
    await vi.advanceTimersByTimeAsync(4000);
    expect(z).toEqual({ fertig: true, fehler: null });
    antworten(antwort([{ id: "m1", text: "x" }]));
    await vi.advanceTimersByTimeAsync(10);
    expect(z.fehler).toBe(null);
  });

  it("témoin : le serveur porte la marque → rien ne lève, et aucune horloge ne reste armée", async () => {
    host.get.mockResolvedValue(antwort([{ id: "m1", text: "x", zurueckgenommen: MARKE }]));
    const z = lauf();
    await vi.advanceTimersByTimeAsync(0);
    expect(z).toEqual({ fertig: true, fehler: null });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("témoin : le serveur ne porte PAS la marque → le refus nommé, sans attendre la borne", async () => {
    host.get.mockResolvedValue(antwort([{ id: "m1", text: "x" }]));
    const z = lauf();
    await vi.advanceTimersByTimeAsync(0);
    expect(z.fertig).toBe(true);
    expect(z.fehler && z.fehler.message).toBe(CHAT_ZURUECKNEHMEN_NICHT_GEHALTEN);
    expect(z.fehler.message).toBe("Zurücknehmen wurde nicht gespeichert – die Nachricht steht weiter im Faden");
  });

  it("témoin : hors ligne, aucune lecture ne part (la porte d'avant)", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const z = lauf();
    await vi.advanceTimersByTimeAsync(0);
    expect(z).toEqual({ fertig: true, fehler: null });
    expect(host.get).not.toHaveBeenCalled();
  });
});
