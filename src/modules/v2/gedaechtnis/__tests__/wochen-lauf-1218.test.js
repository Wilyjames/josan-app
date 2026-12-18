// V2 · R9.2 (fenêtre V2, 18.12.2026) — mémoire des semaines sur la chaîne lue : version de méthode, suggestions à revoir,
// signal seulement si une décision ouverte s'en sert, « +1 Woche Versatz » annoncé avant et rendu à part, changements de
// population. Concept 15.1 ; E2-236, E2-244, E2-246, E2-247.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { wochenLauf, versatzHypothese, populationWechsel } from "../wochenLauf.js";
import { wirkungAusgerichtet, METHODE, METHODE_ALT } from "../wochen.js";
import { plusTage } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const M = (k) => plusTage("2026-11-02", 7 * k);
// essai Q6 du concept : confirmations S1–S5, justificatifs S2–S6 → l'ancienne méthode voit +1, l'alignée −1
const Q6 = [];
const bes = [75, 90, 75, 90, 75], nach = [35, 60, 35, 60, 35];
for (let k = 0; k < 6; k += 1) Q6.push({ montag: M(k), glied: 1, stunden: 100 });
bes.forEach((v, k) => Q6.push({ montag: M(k), glied: 3, stunden: v }));
nach.forEach((v, k) => Q6.push({ montag: M(k + 1), glied: 5, stunden: v }));

describe("① wochenLauf sur la chaîne lue (E2-246, E2-247)", () => {
  it("non lue → « nicht gelesen », aucun calcul", () => {
    expect(wochenLauf({ zeilen: null })).toMatchObject({ gelesen: false, vergleich: null, zuPruefen: [], text: "Wochenkette nicht gelesen" });
  });
  it("essai Q6 : la suggestion de l'ancienne méthode est à revoir, versions dites, rien d'autonome", () => {
    const r = wochenLauf({ zeilen: Q6, nr: 3, hebel: { wirkt: [3, 5] } });
    expect(r.version).toMatchObject({ methode: METHODE, methodeAlt: METHODE_ALT, wochen: 6, bis: M(5) });
    expect(r.version.daten).toMatch(/^fp-[0-9a-f]{16}$/);
    expect(r.zuPruefen.map((z) => [z.nr, z.grund])).toEqual([[5, "gegenlaeufig"]]);
    expect(r.autonomErlaubt).toBe(false);
    expect(r.text).toBe("1 Vorschlag nach ausgerichteter Methode zu prüfen");
    expect(wochenLauf({ zeilen: [...Q6].reverse(), nr: 3 }).version.daten).not.toBe(r.version.daten);   // l'empreinte suit les lignes lues
  });
  it("le responsable n'est prévenu que si une décision ouverte s'appuie sur ce maillon", () => {
    const r = wochenLauf({ zeilen: Q6, nr: 3, offeneEntscheidungen: [
      { id: "D-1", glieder: [5], verantwortlich: "Disposition" }, { id: "D-2", glieder: [4], verantwortlich: "Disposition" }, { id: "D-3", glieder: [5] }] });
    expect(r.signale).toEqual([
      { entscheidung: "D-1", an: "Disposition", text: "Entscheidung D-1 stützt sich auf Glied 5 (Nachgewiesen): nach ausgerichteter Methode zu prüfen" },
      { entscheidung: "D-3", an: "nicht zugeordnet", text: "Entscheidung D-3 stützt sich auf Glied 5 (Nachgewiesen): nach ausgerichteter Methode zu prüfen" },
    ]);
  });
});

describe("② « +1 Woche Versatz » annoncé avant le calcul, rendu à part (E2-244)", () => {
  it("le décalage aligne la prestation S sur le justificatif S+1 ; le résultat principal ne bouge pas", () => {
    const g3 = [0.2, 0.8, 0.3, 0.9, 0.4, 0.7].map((wert, k) => ({ montag: M(k), wert }));
    const g5 = [0.2, 0.8, 0.3, 0.9, 0.4, 0.7].map((wert, k) => ({ montag: M(k + 1), wert }));
    const reihen = { 3: g3, 5: g5 };
    const haupt = wirkungAusgerichtet(reihen, 3);
    const h = versatzHypothese(reihen, 3, { wochen: 1 });
    expect(Object.keys(h)[0]).toBe("angekuendigt");
    expect(h.angekuendigt).toBe("Annahme vor der Rechnung: Wirkung 1 Woche später (Versatz), getrennt vom Hauptergebnis");
    expect(h.ergebnis.wirkt).toEqual([{ nr: 3 }, { nr: 5, r: 1, n: 6 }]);
    expect(haupt.wirkt.some((w) => w.nr === 5)).toBe(false);
    expect(wirkungAusgerichtet(reihen, 3)).toEqual(haupt);
  });
});

describe("③ changements de population (E2-236)", () => {
  it("périmètre, définition, dénominateur : chaque changement est dit avec sa semaine", () => {
    expect(populationWechsel([
      { montag: M(2), wert: 1, umfang: "betrieb", nenner: 120 }, { montag: M(0), wert: 1, umfang: "betrieb", definition: "a", nenner: 100 },
      { montag: M(1), wert: 1, umfang: "betrieb", definition: "b", nenner: 100 }, { montag: M(3), wert: 1, umfang: "Nord", nenner: 120 },
    ])).toEqual([
      { montag: M(1), was: "Definition", von: "a", nach: "b" },
      { montag: M(2), was: "Nenner", von: 100, nach: 120 },
      { montag: M(3), was: "Umfang", von: "betrieb", nach: "Nord" },
    ]);
  });
  it("pur", () => expect(reinheit(resolve(__dirname, "../wochenLauf.js"), { erlaubtUnter: resolve(__dirname, "../..") }).verboten).toEqual([]));
});
