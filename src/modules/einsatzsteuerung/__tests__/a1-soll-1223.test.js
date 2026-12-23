// A1-WOCHENPLAN · 23.12.2026 — la Sollbesetzung dans la bande « Wirkung », DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { SCHICHT_STORNIERT } from "../../../lib/istStorniert.js";
import { leereZeile } from "../logic.js";
import { abdeckungWirkung } from "../planWirkung/wirkungRechnen.js";
import { sollLueckenDerWoche } from "../sollZuTun.js";

const kasten = (...tage) => {
  const b = emptyBlock(), z = leereZeile(); b.titles = b.titles.map(() => "Probeort");
  for (const d of tage) { b.days[d] = { ...b.days[d], active: true, uhrzeit: "07:00-15:00" }; z.perDay[d] = { ...z.perDay[d], funktion: "100 SI", gemeldet: "Anna Muster" }; }
  b.pers = [z]; return b;
};
const woche = (b) => ({ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [b] });
const ALLE = new Map([[0, new Set([0, 1, 2, 3, 4, 5, 6])]]);
const summe = (l) => l.reduce((s, x) => s + x.fehltNach, 0);

describe("Sollbesetzung posée : la bande compte comme le plan", () => {
  it("samedi et dimanche sans Schicht ne manquent de personne", () => {
    const alt = kasten(0, 1, 2, 3, 4), neu = { ...alt, soll: [{ funktion: "100 SI", anzahl: 3 }] };
    const w = abdeckungWirkung(woche(alt), woche(neu), ALLE);
    expect(w.map((x) => [x.tag, x.fehltVor, x.fehltNach])).toEqual([0, 1, 2, 3, 4].map((d) => [d, 0, 2]));
    expect(summe(w)).toBe(sollLueckenDerWoche(woche(neu)).reduce((s, l) => s + l.fehlt, 0));
  });
  it("une Schicht annulée non plus ; une personne retirée d'un jour planifié, si", () => {
    const soll = [{ funktion: "100 SI", anzahl: 1 }], voll = { ...kasten(0, 1), soll };
    const ohne = { ...voll, pers: [{ ...voll.pers[0], perDay: voll.pers[0].perDay.map((z, d) => (d < 2 ? { ...z, gemeldet: "" } : z)) }] };
    const storno = { ...ohne, days: ohne.days.map((D, d) => (d === 1 ? { ...D, status: SCHICHT_STORNIERT } : D)) };
    expect(abdeckungWirkung(woche(voll), woche(storno), ALLE).map((x) => [x.tag, x.fehltNach])).toEqual([[0, 1]]);
  });
});

it("Speichern sur une Sollbesetzung vide qui l'était déjà : ni écriture, ni procès-verbal, ni « entfernt »", () => {
  const app = fs.readFileSync("src/legacy/App.jsx", "utf8"), g = app.slice(app.indexOf("const sollSpeichern="), app.indexOf("const setMarke="));
  const spiel = (blocks, zeilen) => { const los = []; const w = { tag: "t", blocks };
    new Function("nurLesen", "sollNormalisieren", "week", "clean", "wi", "mut", "logEreignis", "sollText", "setSollBogen", "toastRueckgaengigAn", "setDupZurueck", "RUECKGAENGIG_MS", "toast", "tt", "bogen", `${g};sollSpeichern(bogen);`)(
      false, (z) => (z && z.length ? z : null), w, (x) => String(x || "").trim(), 0, (f) => { los.push("mut"); f(w); }, () => { los.push("log"); return Promise.resolve(); }, () => "", () => los.push("zu"), () => false, () => {}, 1, (m) => los.push(m), (x) => x, { bi: 0, zeilen });
    return los; };
  expect(spiel([{ zeile: "Z" }], [])).toEqual(["zu"]);
  expect(spiel([{ zeile: "Z" }, { zeile: "Z", soll: [1] }], [])).toEqual(["mut", "log", "zu", "Sollbesetzung entfernt"]);
  expect(spiel([{ zeile: "Z" }], [{ funktion: "100 SI", anzahl: 1 }])[0]).toBe("mut");
});
