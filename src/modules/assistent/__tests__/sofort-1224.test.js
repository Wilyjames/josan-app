// Un appui suffit, mais jamais pour quelqu'un que la réponse ne montrait pas. Noms INVENTÉS.
import { describe, it, expect } from "vitest";
import { aufGezeigte, nurGezeigt } from "../sofort1224.js";
import { vorJaNeuLesen } from "../handelnFrisch.js";   // chargé AVANT les essais : le traduire (un grand module) prenait à lui seul les 20 s de l'essai sous charge
const welt = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Testmann" }, { id: "m2", name: "Joris Probe" }, { id: "m11", name: "Kira Muster" }] } } };
const ordre = (...an) => ({ auftrag: { schritte: an.map(([id, name]) => ({ porte: "sende", args: { an: `ma:${id}`, ...(name ? { anName: name } : {}) } })) } });
const nur = ["Alba Testmann: Freitag, 25.12.2026", "Joris Probe: Freitag, 25.12.2026"];
describe("nurGezeigt", () => {
  it("les personnes montrées, ou une partie : part", () => { expect(nurGezeigt({ nur }, ordre(["m1", "Alba Testmann"], ["m2", "Joris Probe"]), welt)).toBe(true); expect(nurGezeigt({ nur }, ordre(["m2"]), welt)).toBe(true); });
  it("quelqu'un de plus, nommé ou par son numéro : la carte d'abord", () => { expect(nurGezeigt({ nur }, ordre(["m1", "Alba Testmann"], ["m11", "Kira Muster"]), welt)).toBe(false); expect(nurGezeigt({ nur }, ordre(["m1"], ["m11"]), welt)).toBe(false); });
  it("personne de reconnaissable, aucune liste, rien : la carte d'abord", () => { expect(nurGezeigt({ nur }, ordre(["zz"]), welt)).toBe(false); expect(nurGezeigt({ nur }, ordre(["m1"]), null)).toBe(false); expect(nurGezeigt(null, ordre(["m1"]), welt)).toBe(false); expect(nurGezeigt({ nur: [] }, ordre(["m1"]), welt)).toBe(false); });
  it("l'effet entier était déjà dit (une tâche, une demande)", () => expect(nurGezeigt(true, {}, null)).toBe(true));
  it("un rappel se réduit aux personnes montrées, dans l'envoi, la note et le brouillon ; il part alors", () => {
    const senden = (id, name) => ({ porte: "sende", args: { an: `ma:${id}`, anName: name } }), b = { gruppe: { art: "x" }, pruefungen: [{ art: "empfaenger", stand: "ok", text: "Empfänger gefunden: 3" }], entwurf: { zeilen: [["Woche", "KW 52"], ["An (3)", "Alba Testmann, Joris Probe, Kira Muster"]] },
      auftrag: { schritte: [senden("m1", "Alba Testmann"), senden("m2", "Joris Probe"), senden("m11", "Kira Muster"), { porte: "note", args: { woche: "kw52", namen: ["Alba Testmann", "Joris Probe", "Kira Muster"] } }], vorschau: ["Je eine Nachricht an 3 Personen senden", "Die Erinnerung vermerken"] } };
    const r = aufGezeigte({ nur }, b, welt); expect(JSON.stringify(r)).not.toMatch(/Kira|m11/); expect(r.entwurf.zeilen[1]).toEqual(["An (2)", "Alba Testmann, Joris Probe"]); expect(r.auftrag.vorschau[0]).toBe("Je eine Nachricht an 2 Personen senden"); expect(r.auftrag.schritte.at(-1).args).toEqual({ woche: "kw52", namen: ["Alba Testmann", "Joris Probe"] }); expect(nurGezeigt({ nur }, r, welt)).toBe(true);
    expect(aufGezeigte({ nur: [...nur, "Oda Test: x"], wer: ["Alba Testmann", "Joris Probe", "Oda Test"] }, b, welt).pruefungen.at(-1).text).toMatch(/^Keine Nachricht an Oda Test:/);
    expect(aufGezeigte({ nur: ["Niemand: x"] }, b, welt)).toBe(b); expect(aufGezeigte(true, b, welt)).toBe(b); const x = { ...b, gruppe: undefined }; expect(aufGezeigte({ nur }, x, welt)).toBe(x);
  });
  it("la relecture avant l'envoi réduit de la même façon ; une personne montrée qui n'est plus à rappeler arrête", async () => {
    const senden = (id, name) => ({ porte: "sende", args: { an: `ma:${id}`, anName: name }, text: name }), b = (...l) => ({ gruppe: { art: "x" }, pruefungen: [], entwurf: { zeilen: [["An", l.map((x) => x[1]).join(", ")]] }, auftrag: { id: "erinnern", schritte: l.map((x) => senden(...x)), vorschau: ["x"] } });
    const A = ["m1", "Alba Testmann"], J = ["m2", "Joris Probe"], K = ["m11", "Kira Muster"], r = aufGezeigte({ nur }, b(A, J, K), welt);
    expect(await vorJaNeuLesen(r, { welt }, { gruppe: async () => b(A, J, K) })).toBe(null); expect((await vorJaNeuLesen(r, { welt }, { gruppe: async () => b(A, K) })).befehl.auftrag.schritte).toHaveLength(1);
  });
});
