// Groupe 3 · 10 (navigation) — `updateWeek` appelait `toast` DANS la fonction de mise à jour de
// `setData` : React peut la jouer deux fois (deux messages), et le texte ne passait pas par `tt`.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";

const code = block("const updateWeek=useCallback((i,mut)=>{", "return{...d,weeks};});},[toast]);");

function welt(weeks) {
  const toasts = []; const uebersetzt = []; const gespeichert = [];
  let d = { weeks };
  // React en mode strict : la fonction de mise à jour est jouée DEUX fois, le premier résultat est jeté
  const setData = (f) => { f(d); d = f(d); };
  const updateWeek = ausfuehren(`${code}\nreturn updateWeek;`, { useCallback: (f) => f, setData,
    wochenIndex: (ws, i) => ws.findIndex((w) => w.tag === i), toast: (t, a) => toasts.push([t, a]),
    tt: (x) => { uebersetzt.push(x); return "T:" + x; }, wocheAendern: (w, mut) => { const n = { ...w }; mut(n); return n; },
    saveWeekDebounced: (w) => gespeichert.push(w.tag) });
  return { toasts, uebersetzt, gespeichert, updateWeek, lies: () => d };
}

describe("LOT C · groupe 3 n°10 — le message d'une semaine qui n'est plus chargée", () => {
  it("un seul message, traduit, hors de la fonction de mise à jour ; rien n'est écrit", async () => {
    const w = welt([{ tag: "KW-A", x: 1 }]);
    w.updateWeek("KW-WEG", (n) => { n.x = 2; });
    expect(w.toasts, "rien pendant la mise à jour elle-même").toEqual([]);
    await Promise.resolve();
    expect(w.toasts).toHaveLength(1);
    expect(w.toasts[0][1]).toBe("err");
    expect(w.toasts[0][0].startsWith("T:Diese Woche ist nicht mehr geladen")).toBe(true);
    expect(w.gespeichert).toEqual([]);
    expect(w.lies().weeks).toEqual([{ tag: "KW-A", x: 1 }]);
  });
  it("semaine chargée : la mutation s'applique, aucun message (inchangé)", async () => {
    const w = welt([{ tag: "KW-A", x: 1 }]);
    w.updateWeek("KW-A", (n) => { n.x = 2; });
    await Promise.resolve();
    expect(w.toasts).toEqual([]);
    expect(w.lies().weeks[0].x).toBe(2);
  });
});
