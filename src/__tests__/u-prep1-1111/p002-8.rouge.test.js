// P002-8, part App.jsx (PATCHS-APPJSX/P002-8.md) — `saveIst` rend `false` sur chacun de ses refus,
// pour que la feuille de Schicht (Plan.jsx) garde le formulaire ouvert. Un succès ne rend pas `false`.
import { describe, it, expect } from "vitest";
import { APP, zeileNr, klammerAb, ausfuehrenStumm } from "./_app.js";

const i = zeileNr("const saveIst=async(e,dd,von,bis)=>{");
const text = APP.slice(i, i + 80).join("\n");
const KOERPER = klammerAb(text, text.indexOf("=>{") + 2);
const E = { id: "w_0_1_0", net: 480, von: "07:00", bis: "15:00", baustelle: "Karlsruhe Gbf", block: 0, tag: 1 };
function welt({ nurLesen = false, geschlossen = false, frageAntwort = null, torOk = true } = {}) {
  const toasts = []; const geschrieben = [];
  const saveIst = ausfuehrenStumm(`return async(e,dd,von,bis)=>${KOERPER};`, { nurLesen, sperrHinweis: () => toasts.push("sperre"), istHM: (s) => /^\d{2}:\d{2}$/.test(String(s || "")),
    toast: (t, a) => { toasts.push([t, a]); }, tt: (s) => s, netMinutes: () => 480, ist: {}, tol: 15, monthKey: () => "2026-11", monthLabel: () => "November 2026",
    abschlussRepository: { istGeschlossen: async () => geschlossen }, frage: async () => frageAntwort, istMeldung: () => ({ neu: true, vorherText: "", nachherText: "", abw: null }),
    setIst: (f) => { geschrieben.push(f); return Promise.resolve(); }, rueckmeldung: async () => ({ ok: torOk }), me: { id: "m1" }, name: "Dorian Hellmann", week: { tag: "w" }, isoDay: () => "2026-11-10" });
  return { saveIst, toasts, geschrieben };
}
const DD = new Date(2026, 10, 10);
describe("A.u-prep1 · P002-8 — saveIst dit quand il a refusé", () => {
  it("② heures illisibles : toast « Zeiten im Format HH:MM », retour `false`, rien d'écrit", async () => {
    const w = welt();
    expect(await w.saveIst(E, DD, "", "15:00")).toBe(false);
    expect(w.toasts).toEqual([["Zeiten im Format HH:MM", "warn"]]);
    expect(w.geschrieben).toEqual([]);
  });
  it("① lecture seule : le mot de la serrure, retour `false`", async () => {
    const w = welt({ nurLesen: true });
    expect(await w.saveIst(E, DD, "07:00", "15:00")).toBe(false);
    expect(w.toasts).toEqual(["sperre"]);
  });
  it("③ mois clos, « Korrektur anfragen? » annulée : retour `false`, rien d'écrit", async () => {
    const w = welt({ geschlossen: true, frageAntwort: null });
    expect(await w.saveIst(E, DD, "07:00", "15:00")).toBe(false);
    expect(w.geschrieben).toEqual([]);
  });
  it("④ la porte du serveur refuse : retour `false`", async () => {
    const w = welt({ torOk: false });
    expect(await w.saveIst(E, DD, "07:00", "15:30")).toBe(false);
  });
  it("témoin : une saisie acceptée s'écrit et ne rend pas `false`", async () => {
    const w = welt();
    expect(await w.saveIst(E, DD, "07:00", "15:30")).not.toBe(false);
    expect(w.geschrieben.length).toBe(1);
    expect(w.geschrieben[0]({})[E.id]).toMatchObject({ von: "07:00", bis: "15:30", st: "offen" });
  });
});
