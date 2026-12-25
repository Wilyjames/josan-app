// Groupe 3 · 7 (ma-design H5) — `sendProblem` : deux taps avant le re-rendu écrivaient DEUX messages.
import { describe, it, expect } from "vitest";
import { block, ausfuehren, zustand } from "./_app.js";

const code = block("const sendProblem=async()=>{if(nurLesen)return sperrHinweis();", "Benachrichtigung nicht gesendet");

function welt() {
  const msgs = zustand([]);
  let n = 0; const gesendet = []; const frei = [];
  const sendProblem = ausfuehren(`${code}\nreturn sendProblem;`, { nurLesen: false, sperrHinweis: () => {}, clean: (s) => String(s || "").trim(),
    ptxt: "Absperrung fehlt", me: { id: "m1" }, prob: { baustelle: "Teststelle", tag: 0, date: null }, name: "Testperson Eins",
    dateLabel: () => "", uid: () => "id" + (++n), tt: (x) => x, DAYS: ["Montag"], setMsgs: msgs.setzen, setProb: () => {}, setPtxt: () => {},
    bstLaufend: { current: new Set() }, notificationsRepository: {}, toast: () => {}, wartetInSchlange: () => false, WARTET_TEXT: "",
    maMeldungSenden: (_r, _t, x) => new Promise((ok) => { gesendet.push(x.msgId); frei.push(() => ok(true)); }) });
  return { msgs, gesendet, frei, sendProblem };
}

// AUDIT A1 (30.11.2026) : la cloche attend désormais le verdict de setMsgs (quelques micro-tâches) — on attend qu'elle soit demandée.
const bis = async (w, n) => { for (let i = 0; i < 50 && w.frei.length < n; i++) await Promise.resolve(); };

describe("LOT C · groupe 3 n°7 — un Problem, un message", () => {
  it("deux taps dans le même rendu → un seul message, une seule cloche", async () => {
    const w = welt();
    const a = w.sendProblem(); const b = w.sendProblem();
    await bis(w, 1); w.frei.forEach((f) => f()); await Promise.all([a, b]);
    expect(w.msgs.wert).toHaveLength(1);
    expect(w.gesendet).toEqual(["id1"]);
  });
  it("après l'envoi, un NOUVEAU Problem part bien", async () => {
    const w = welt();
    const a = w.sendProblem(); await bis(w, 1); w.frei[0](); await a;
    const b = w.sendProblem(); await bis(w, 2); w.frei[1](); await b;
    expect(w.msgs.wert).toHaveLength(2);
  });
});
