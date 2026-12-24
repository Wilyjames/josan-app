// Z3 24.12 (F2) — la réponse se perd, la personne appuie encore : la même marque part, le serveur n'écrit qu'une fois.
import { describe, it, expect } from "vitest";
import { gleicheMarke, MARKE_GILT_MS } from "../gleicheMarke.js";

function welt({ jetzt = Date.now } = {}) {
  let n = 0; const db = new Map(), gesehen = []; let art = "ok";
  const einmal = gleicheMarke({ neueMarke: () => "m" + (++n), ohneAntwort: (r) => !!(r && r.ohneNetz), jetzt });
  const senden = (inhalt) => einmal(inhalt, async (marke) => {
    gesehen.push(marke);
    if (art === "nein") return { fehler: "refusé", code: "22023" };
    if (art !== "weg") db.set(marke, inhalt);
    if (art === "wirft") throw new Error("Failed to fetch");
    return art === "ok" ? { id: marke } : { fehler: "Keine Verbindung", ohneNetz: true };
  });
  return { db, gesehen, senden, setz: (a) => { art = a; } };
}
describe("dieselbe Marke nach einer verlorenen Antwort", () => {
  it("arrivé, réponse perdue, deuxième appui : une seule ligne", async () => {
    const w = welt(); w.setz("verloren"); await w.senden(["Notiz"]); w.setz("ok"); await w.senden(["Notiz"]);
    expect(w.gesehen).toEqual(["m1", "m1"]); expect(w.db.size).toBe(1);
  });
  it("la même chose quand l'appel lève", async () => {
    const w = welt(); w.setz("wirft"); await expect(w.senden(["Notiz"])).rejects.toThrow(); w.setz("ok"); await w.senden(["Notiz"]);
    expect(w.db.size).toBe(1);
  });
  it("le serveur a répondu, oui ou non : le même texte plus tard est une nouvelle note", async () => {
    const w = welt(); await w.senden(["Notiz"]); await w.senden(["Notiz"]); w.setz("nein"); await w.senden(["x"]); await w.senden(["x"]);
    expect(w.gesehen).toEqual(["m1", "m2", "m3", "m4"]);
  });
  it("un autre texte : une autre marque ; après une demi-heure aussi", async () => {
    let t = 0; const w = welt({ jetzt: () => t }); w.setz("weg"); await w.senden(["a"]); await w.senden(["b"]); t = MARKE_GILT_MS; await w.senden(["a"]);
    expect(w.gesehen).toEqual(["m1", "m2", "m3"]);
  });
});
