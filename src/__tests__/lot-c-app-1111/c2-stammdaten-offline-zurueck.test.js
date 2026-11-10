// C2 (audit stammdaten) — hors ligne : l'écriture Stammdaten échoue ET la relecture aussi.
// L'état optimiste restait à l'écran comme s'il était enregistré. Attendu : l'état d'avant la mutation.
import { describe, it, expect } from "vitest";
import { block, ausfuehren, zustand } from "./_app.js";

const code = block("const mutiereStammdaten=useCallback((mutation)=>{", "},[session?.drole]);");

function welt({ lesen, schreiben }) {
  const data = zustand({ stammdaten: { mitarbeiter: [{ id: "m1", name: "Testperson Eins" }] }, weeks: [] });
  const mutiere = ausfuehren(`${code}\nreturn mutiereStammdaten;`, { useCallback: (f) => f, setData: data.setzen,
    mitarbeiterAlphabetisch: (l) => l, sSeriell: (_k, f) => f(), normSd: (x) => x, stammdatenLesen: lesen,
    stammdatenSchreiben: schreiben, sSet: () => {}, session: { drole: "master" } });
  return { data, mutiere };
}
const dazu = (sd) => ({ ...sd, mitarbeiter: [...sd.mitarbeiter, { id: "m2", name: "Testperson Zwei" }] });

describe("LOT C · C2 — Stammdaten hors ligne", () => {
  it("écriture ET relecture en échec → l'écran revient à l'état d'avant, l'appelant reçoit l'erreur", async () => {
    const { data, mutiere } = welt({ lesen: async () => { throw new Error("Failed to fetch"); }, schreiben: async () => true });
    const p = mutiere(dazu);
    expect(data.wert.stammdaten.mitarbeiter.map((m) => m.id), "optimiste, pendant l'envoi").toEqual(["m1", "m2"]);
    await expect(p).rejects.toThrow("Failed to fetch");
    expect(data.wert.stammdaten.mitarbeiter.map((m) => m.id), "rien n'est enregistré : m2 ne reste pas à l'écran").toEqual(["m1"]);
  });
  it("refus du serveur, relecture réussie → l'écran prend la vérité du serveur (inchangé)", async () => {
    const server = { mitarbeiter: [{ id: "m1", name: "Testperson Eins" }, { id: "m9", name: "Testperson Neun" }] };
    const { data, mutiere } = welt({ lesen: async () => server, schreiben: async () => false });
    await expect(mutiere(dazu)).rejects.toThrow(/nicht gespeichert/);
    expect(data.wert.stammdaten.mitarbeiter.map((m) => m.id)).toEqual(["m1", "m9"]);
  });
  it("tout passe → l'état écrit reste (inchangé)", async () => {
    const { data, mutiere } = welt({ lesen: async () => ({ mitarbeiter: [{ id: "m1", name: "Testperson Eins" }] }), schreiben: async () => true });
    await mutiere(dazu);
    expect(data.wert.stammdaten.mitarbeiter.map((m) => m.id)).toEqual(["m1", "m2"]);
  });
});
