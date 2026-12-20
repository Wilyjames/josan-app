// Groupe 3 · 10 (navigation) — `updateWeek` : le message d'une semaine qui n'est plus chargée ne passait
// pas par `tt` (texte allemand en dur pour tous les profils). Corrigé : il se traduit.
// NON CHANGÉ, et pourquoi : le message reste dit DANS la fonction de mise à jour, AVANT de rendre `d`
// — décision épinglée par six bancs (sim5-o1 ④, S018-3, lot8, perf-0311 : « la sortie dit sa perte puis
// rend d »). L'app ne tourne pas en StrictMode : la fonction n'est jouée qu'une fois.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { kontingentWocheSperre } from "../../lib/planung/kontingentDurchgehend.js"; import { planWirkungMerken } from "../../lib/planung/planWirkung.js";   // Z1 ligne 202 ⑤ (13.12) : updateWeek l'appelle après saveWeekDebounced (App.jsx l.2410) ; la vraie fonction, clé AUS → rien   // HF 22.11 (5) : updateWeek l'appelle (App.jsx l.2410) ; la vraie fonction, clé AUS → ""

const code = block("const updateWeek=useCallback((i,mut)=>{", "return{...d,weeks};});},[toast]);");

function welt(weeks) {
  const toasts = []; const gespeichert = [];
  let d = { weeks };
  const updateWeek = ausfuehren(`${code}\nreturn updateWeek;`, { useCallback: (f) => f, kontingentWocheSperre, planWirkungMerken, setData: (f) => { d = f(d); },
    wochenIndex: (ws, i) => ws.findIndex((w) => w.tag === i), toast: (t, a) => toasts.push([t, a]),
    tt: (x) => "T:" + x, wocheAendern: (w, mut) => { const n = { ...w }; mut(n); return n; },
    saveWeekDebounced: (w) => gespeichert.push(w.tag) });
  return { toasts, gespeichert, updateWeek, lies: () => d };
}

describe("LOT C · groupe 3 n°10 — le message d'une semaine qui n'est plus chargée", () => {
  it("un message, TRADUIT, en rouge ; rien n'est écrit", () => {
    const w = welt([{ tag: "KW-A", x: 1 }]);
    w.updateWeek("KW-WEG", (n) => { n.x = 2; });
    expect(w.toasts).toHaveLength(1);
    expect(w.toasts[0][1]).toBe("err");
    expect(w.toasts[0][0].startsWith("T:Diese Woche ist nicht mehr geladen")).toBe(true);
    expect(w.gespeichert).toEqual([]);
    expect(w.lies().weeks).toEqual([{ tag: "KW-A", x: 1 }]);
  });
  it("semaine chargée : la mutation s'applique, aucun message (inchangé)", () => {
    const w = welt([{ tag: "KW-A", x: 1 }]);
    w.updateWeek("KW-A", (n) => { n.x = 2; });
    expect(w.toasts).toEqual([]);
    expect(w.lies().weeks[0].x).toBe(2);
  });
});
