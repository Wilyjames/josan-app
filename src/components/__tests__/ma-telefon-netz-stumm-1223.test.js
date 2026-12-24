// MA-TELEFON 23.12.2026 — réseau annoncé mais mort : ce qui attend se dit après 5 s, et le geste ne retient plus l'écran (clé ma:netz_stumm_1223).
import { describe, it, expect } from "vitest";
import { eingabenVon, stummWartet, urteilOderGespeichert } from "../../lib/netzStumm1223.js";
const nie = () => new Promise(() => {});
describe("Netz antwortet nicht", () => {
  it("5 s d'attente du réseau : oui ; tout juste parti, à décider ou refusé : non", () => {
    const t = 100000;
    expect(stummWartet([{ grund: "netz", ts: t - 5001 }], t)).toBe(true);
    expect(stummWartet([{ grund: "netz", ts: t - 4000 }], t)).toBe(false);
    expect(stummWartet([{ grund: "netz", ts: 1, wartetAufBestaetigung: true }, { grund: "kollision", ts: 1 }, null, { grund: "netz", ts: null }], t)).toBe(false);
    expect(stummWartet([], t)).toBe(false);
  });
  it("Z3 24.12 · au bureau : une saisie qui attend se dit, les cloches et la présence non ; chez le Mitarbeiter, tout comme avant", () => {
    const t = 100000, z = (key) => ({ key, grund: "netz", ts: t - 6000 });
    expect(stummWartet(eingabenVon([z("state:lohnabschluss")], false), t)).toBe(true);
    expect(stummWartet(eingabenVon([z("state:notifstatus"), z("plan:praesenz:x"), z("state:eventlog"), null], false), t)).toBe(false);
    expect(stummWartet(eingabenVon([z("state:notifstatus")], true), t)).toBe(true);
    expect(eingabenVon(null, false)).toEqual([]);
  });
  it("clé AN : silence et saisie dans la file → rendu la main ; réponse à temps → la réponse, même « non »", async () => {
    expect(await urteilOderGespeichert(nie(), () => true, { ms: 5, an: true })).toBe(true);
    expect(await urteilOderGespeichert(Promise.resolve(false), () => true, { ms: 50, an: true })).toBe(false);
    await expect(urteilOderGespeichert(Promise.reject(new Error("x")), () => true, { ms: 50, an: true })).rejects.toThrow("x");
  });
  it("pas dans la file : on n'annonce rien ; clé AUS : la réponse seule", async () => {
    const o = Symbol("offen"); const warte = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r(o), 40))]);
    expect(await warte(urteilOderGespeichert(nie(), () => false, { ms: 5, an: true }))).toBe(o);
    expect(await warte(urteilOderGespeichert(nie(), () => true, { ms: 5, an: false }))).toBe(o);
  });
});
