// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.5 (OFFEN-Liste, fausse alerte de
//  `wocheNochFrisch`) : un geste du MÊME poste pas encore écrit (file à
//  400 ms) ne doit pas bloquer « Duplizieren ». La garde attend une écriture
//  de la semaine et relit ; un autre poste reste refusé. Rouge sans le fix.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { wocheNochFrisch } from "../../lib/duplikationFrisch.js";

const kasten = (t, n) => { const b = emptyBlock(); b.titles = Array(7).fill(t); b.days = b.days.map((d, i) => ({ ...d, sid: `s-${n}-${i}` })); return b; };
const woche = (namen) => ({ tag: "2026-11-23", monday: "2026-11-23T00:00:00.000Z", blocks: namen.map(([t, n]) => kasten(t, n)) });
function bus() { const h = new Set(); return { abonnieren: (f) => { h.add(f); return () => h.delete(f); }, feuer: (t) => [...h].forEach((f) => f(t)), zahl: () => h.size }; }

describe("EXT-26 · 3.5.5 · wocheNochFrisch attend sa propre écriture", () => {
  const ECRAN = woche([["Alpha", 0], ["Neu", 5], ["Beta", 1]]);   // « Neu » posé ici, pas encore écrit

  it("magasin en retard, puis l'écriture du même poste arrive → oui (plus de fausse alerte)", async () => {
    const b = bus(); let stand = woche([["Alpha", 0], ["Beta", 1]]);
    const p = wocheNochFrisch(ECRAN, { lesen: async () => stand, abonnieren: b.abonnieren, warten: 2000 });
    await new Promise((r) => setTimeout(r, 10));
    stand = woche([["Alpha", 0], ["Neu", 5], ["Beta", 1]]);
    b.feuer("2026-11-30"); b.feuer(ECRAN.tag);
    expect(await p).toBe(true);
    expect(b.zahl()).toBe(0);
  });

  it("l'écriture arrive mais porte le Kasten d'un AUTRE poste → non ; aucune écriture dans le délai → non", async () => {
    const b = bus(); let stand = woche([["Alpha", 0], ["Beta", 1]]);
    const p = wocheNochFrisch(ECRAN, { lesen: async () => stand, abonnieren: b.abonnieren, warten: 2000 });
    await new Promise((r) => setTimeout(r, 10));
    stand = woche([["Eil", 7], ["Alpha", 0], ["Neu", 5], ["Beta", 1]]); b.feuer(ECRAN.tag);
    expect(await p).toBe(false);
    const b2 = bus();
    expect(await wocheNochFrisch(ECRAN, { lesen: async () => woche([["Alpha", 0], ["Beta", 1]]), abonnieren: b2.abonnieren, warten: 30 })).toBe(false);
    expect(b2.zahl()).toBe(0);
  });

  it("déjà à jour → oui sans attendre", async () => {
    const t0 = Date.now();
    expect(await wocheNochFrisch(ECRAN, { lesen: async () => woche([["Alpha", 0], ["Neu", 5], ["Beta", 1]]), abonnieren: bus().abonnieren, warten: 5000 })).toBe(true);
    expect(Date.now() - t0).toBeLessThan(1000);
  });
});
