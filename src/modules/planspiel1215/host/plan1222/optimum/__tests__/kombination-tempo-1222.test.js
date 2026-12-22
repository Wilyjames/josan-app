// OPTIMUM P1 — LA VITESSE : une grande entreprise inventée, 420 Schichten, 160 personnes, 6 malades toute la semaine, 2 pannes.
import { describe, it, expect } from "vitest";
import { besteKombination } from "../kombination.js";
import { plusTage } from "../../../../../v2/kern/zeit.js";
import { MO, person, schicht, auto, welt, zugeordnet, zufall } from "./_welt.js";

export function grosseWoche(samen = 7) {
  const z = zufall(samen), w = (n) => Math.floor(z() * n), F = ["SI", "SA", "R", "BE"];
  const personen = Array.from({ length: 160 }, (_, i) => person(`p${String(i).padStart(3, "0")}`, F.filter((f, j) => i % 4 === j || z() < 0.25), { fuehrerschein: z() < 0.6 ? "gueltig" : "ungueltig" }));
  const fahrzeuge = Array.from({ length: 70 }, (_, i) => auto(`F${i}`, { sitze: 3 + w(5) }));
  const belegt = Array.from({ length: 55 }, (_, i) => zugeordnet(`F${i}`, personen[i * 2].id));
  const ZEIT = [["06:00", "14:00"], ["14:00", "22:00"], ["22:00", "06:00"]];
  const schichten = [], plan = {}, letzte = new Map();
  for (let d = 0; d < 7; d += 1) for (let n = 0; n < 60; n += 1) {
    const id = `S${d}-${n}`, [von, bis] = ZEIT[n % 3], fn = [F[w(4)], F[w(4)]];
    const s = schicht(id, plusTage(MO, d), von, bis, fn[0] === fn[1] ? { [fn[0]]: 2 } : { [fn[0]]: 1, [fn[1]]: 1 }, { baustelle: `Bau ${n % 25}`, ...(n % 2 ? { fahrzeug: {} } : {}), ...(n % 5 === 0 ? { bett: { naechte: [plusTage(MO, d)] } } : {}) });
    plan[id] = [];
    for (const f of fn) {
      const p = personen.find((x, i) => i % 7 !== d && x.eigenschaften.funktionen[f] && !plan[id].some(([y]) => y === x.id) && !((letzte.get(x.id) || -1e9) + 660 > s.segment.von));
      if (p) { plan[id].push([p.id, f]); letzte.set(p.id, s.segment.bis); }
    }
    schichten.push(s);
  }
  const unterkuenfte = Array.from({ length: 12 }, (_, i) => ({ id: `H${i}`, baustelle: i < 9 ? `Bau ${i * 5 % 25}` : "", plaetze: 2 + w(5), belegungen: [] }));
  const wege = (pid, e) => ({ minuten: (Number(pid.slice(1)) * 37 + Number(e.baustelle.slice(4)) * 53) % 240, quelle: "Banc" });
  return { w: welt(schichten, personen, plan, { fahrzeug: { fahrzeuge, belegt, quellen: {} }, betten: { unterkuenfte, quellen: {} } }), wege };
}

describe("grande semaine", () => {
  it("420 Schichten : une réponse en moins de 5 secondes, avec des heures sauvées", () => {
    const { w, wege } = grosseWoche();
    besteKombination(w, { ohnePersonen: ["p000"] }, { wege });                 // à chaud
    const t = performance.now();
    const r = besteKombination(w, { ohnePersonen: ["p000", "p001", "p002", "p003", "p005", "p008"], ohneFahrzeuge: ["F0", "F9"] }, { wege });
    const ms = performance.now() - t;
    expect(w.engagements).toHaveLength(420);
    expect(r.betroffen.length).toBeGreaterThan(15);
    expect(r.optionen).toHaveLength(3);
    expect(r.optionen[0].minuten.entsperrt).toBeGreaterThan(0);
    expect(r.optionen[0].minuten.verloren).toBeLessThan(r.vorher.minutenVerloren);
    if (process.env.OPTIMUM_MESSEN) process.stderr.write(`${JSON.stringify({ ms: Math.round(ms), betroffen: r.betroffen.length, vorher: r.vorher.stunden, option1: r.optionen[0].stunden, suche: r.suche, kandidaten: r.kandidaten.length })}\n`);
    expect(ms).toBeLessThan(5000);
  }, 30000);
});
