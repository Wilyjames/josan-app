// F29 (rev-bestaetigung H3) — `antworte` (réponse du Mitarbeiter à une Schicht) avalait l'échec sans
// rien rendre : l'appelant ne savait pas si la réponse était enregistrée. Attendu : true / false.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";

const code = block("const antworte=async(e2,status,grund)=>{", "finally{bstLaufend.current.delete(schluessel);setBstBusy(false);}};");
function antworte({ wirft = null }) {
  const toasts = [];
  const fn = ausfuehren(`${code}\nreturn antworte;`, { nurLesen: false, wocheFreigegeben: true, sperrHinweis: () => {}, BST_SPERRE: { plan: "x" }, tt: (x) => x,
    toast: (t, a) => { toasts.push([t, a]); }, bstLaufend: { current: new Set() }, setBstBusy: () => {},
    best: { antworten: async () => { if (wirft) throw new Error(wirft); } }, week: { monday: "2026-11-09" }, dayDate: () => null, setMsgs: () => {},
    wartetInSchlange: () => false, CONF2_KEY: "k", WARTET_TEXT: "w", DAYS: [], dateLabel: () => "", uid: () => "u", me: null, name: "Test Person" });
  return fn({ tag: 0, block: 0, baustelle: "Teststelle" }, "bestaetigt", "").then((r) => ({ r, toasts }));
}
describe("LOT C · F29 — la réponse à une Schicht dit si elle est enregistrée", () => {
  it("succès → true, avec le toast d'avant", async () => {
    expect(await antworte({})).toEqual({ r: true, toasts: [["Schicht bestätigt ✓", undefined]] });
  });
  it("échec → false, l'erreur reste dite", async () => {
    expect(await antworte({ wirft: "Netz weg" })).toEqual({ r: false, toasts: [["Netz weg", "err"]] });
  });
});
