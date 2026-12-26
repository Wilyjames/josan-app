import { describe, it, expect } from "vitest";
import { INSTRUMENTE, SCHWELLEN, instrument, trend, merken, gestern, alterT, stdT, eineLage } from "../instrumente1226.js";

const FAELLE = {
  fristen: [[{ heute: 0, woche: 0 }, "gut", "0"], [{ heute: 0, woche: 3 }, "achten", "3"], [{ heute: 1, woche: 3, vorbei: 2 }, "handeln", "1"], [{ heute: 0, woche: 0, vorbei: 1 }, "handeln", "1"]],
  wirkung: [[{ offen: 0 }, "gut", "0"], [{ offen: 4, gelesen: 4 }, "achten", "4"], [{ offen: 41, gelesen: 30, ueberfaellig: 28 }, "handeln", "41"]],
  machbarkeit: [[{ schichten: 0 }, "gut", "0"], [{ schichten: 102 }, "gut", "102"], [{ schichten: 102, ohneZusage: 1 }, "achten", "1"], [{ schichten: 102, ohneZusage: 9, gefahr: 1 }, "handeln", "1"]],
  ziel: [[{ offen: 0 }, "gut", "0"], [{ offen: 2, bis: "Fr. 14:00 Uhr" }, "achten", "2"], [{ offen: 2, heute: true }, "handeln", "2"], [{ offen: 1, geht: false }, "handeln", "1"]],
  empfehlung: [[{ noetig: false }, "gut", "0"], [{ noetig: true, geloest: 5 }, "achten", "5"], [{ noetig: true, geloest: 5, restMin: 60 }, "handeln", "5"], [{ noetig: true }, "handeln", "0"]],
  absicherung: [[{ geprueft: 0 }, "gut", "0"], [{ geprueft: 33 }, "gut", "33"], [{ geprueft: 33, ungefragt: 25 }, "achten", "25"], [{ geprueft: 33, ungefragt: 25, ohneErsatz: 1 }, "achten", "1"]],
  mehrkosten: [[{ geld: true }, "gut", "0"], [{ plan: true, geld: true, euro: 253.4 }, "gut", "253"], [{ plan: true, geld: true, euro: 253.4, ohneWechsel: 2 }, "achten", "253"], [{ plan: true, geld: true, euro: 253.4, grenze: 200 }, "handeln", "253"], [{ plan: true, geld: true, euro: 0, ohneKm: 1 }, "achten", ""], [{ plan: true, geld: false, km: 1200 }, "gut", "1.200"]],
  erfahrung: [[{ personen: 0 }, "gut", "0"], [{ personen: 18 }, "gut", "18"], [{ personen: 1, imPlan: 1 }, "achten", "1"]],
  autopilot: [[{ warten: 0 }, "gut", "0"], [{ warten: 119 }, "handeln", "119"], [{ warten: 0, pause: true }, "handeln", "0"]],
};

describe("Neun Instrumente, eine Form", () => {
  it("alle neun haben Fälle und eine geschriebene, begründete Schwelle", () => { expect(Object.keys(FAELLE).sort()).toEqual([...INSTRUMENTE].sort()); for (const a of INSTRUMENTE) for (const t of SCHWELLEN[a]) expect(t).toMatch(/^[A-ZÄÖÜ„].*\.$/); });
  for (const art of INSTRUMENTE) it(art + ": Stufe und Zahl an jeder Schwelle, dieselben Felder, höchstens fünf Wörter", () => {
    for (const [f, stufe, wert] of FAELLE[art]) {
      const q = instrument(art, f); expect([q.stufe, q.wert], JSON.stringify(f)).toEqual([stufe, wert]);
      expect(Object.keys(q).sort()).toEqual(["art", "dazu", "einheit", "luecken", "mass", "schwelle", "sinn", "stufe", "warum", "wert", "zahl"]);
      expect(q.sinn.split(" ").length, q.sinn).toBeLessThanOrEqual(5); expect(q.sinn).not.toMatch(/undefined|NaN|\bID\b/); if (q.wert) expect(q.einheit).not.toBe("");
    }
  });
  it("ohne Lesung, ohne Recht und beim Rechnen gibt es keine Zahl und nie „gut“", () => {
    for (const art of INSTRUMENTE) { for (const ohne of ["rechnet", "fehlt", "zu"]) { const q = instrument(art, { warten: 0 }, { ohne }); expect([q.stufe, q.wert, q.zahl]).toEqual([ohne, "", null]); } expect(instrument(art, null).stufe).toBe("fehlt"); }
  });
  it("jede Lücke nennt ihre Zahl und trägt einen Griff", () => {
    const q = instrument("mehrkosten", { plan: true, geld: true, euro: 100, ohneKm: 1, ohnePreis: 4, ohneBett: 2, ohneWechsel: 2 });
    expect(q.einheit).toBe("€ mindestens"); expect(q.luecken.map((l) => l.was)).toEqual(["1 Entfernung fehlt", "4 Fahrten ohne Preis", "2 Nächte ohne Bettpreis", "2 Fahrzeugwechsel ohne Betrag"]); for (const l of q.luecken) expect(l.griff && l.knopf).toBeTruthy();
    expect(instrument("wirkung", { offen: 41, gelesen: 30, ueberfaellig: 2 }).sinn).toBe("mindestens 2 überfällig");
  });
  it("wer keine Beträge sehen darf, bekommt nirgends einen Betrag und keine Preislücke", () => { const q = instrument("mehrkosten", { plan: true, geld: false, euro: 999, km: 80, ohnePreis: 4, grenze: 1 }); expect(JSON.stringify(q)).not.toMatch(/999|Preis/); expect([q.wert, q.einheit, q.stufe]).toEqual(["80", "km", "gut"]); });
});

describe("Seit gestern", () => {
  const i = (zahl, mass = "gefahr") => ({ art: "machbarkeit", zahl, mass });
  it("nur bei gleichem Maß und einem früheren Tag", () => {
    expect(trend(i(3), { zahl: 5, mass: "gefahr", tag: "2026-12-25" }, "2026-12-26")).toMatchObject({ d: -2, besser: true, text: "2 weniger als gestern" });
    expect(trend(i(6), { zahl: 5, mass: "gefahr", tag: "2026-12-23" }, "2026-12-26")).toMatchObject({ besser: false, text: "1 mehr als am 23.12." });
    expect(trend(i(5), { zahl: 5, mass: "gefahr", tag: "2026-12-25" }, "2026-12-26").text).toBe("wie gestern"); expect(trend(i(9, "geloest"), { zahl: 5, mass: "geloest", tag: "2026-12-25" }, "2026-12-26").besser).toBe(true);
    for (const war of [null, { zahl: 5, mass: "zusage", tag: "2026-12-25" }, { zahl: 5, mass: "gefahr", tag: "2026-12-26" }, { mass: "gefahr", tag: "2026-12-25" }]) expect(trend(i(3), war, "2026-12-26")).toBe(null);
  });
  it("gemerkt wird der letzte Stand des Tages, nie ein Betrag; morgen ist er „gestern“", () => {
    let a = merken(null, [i(7), { art: "mehrkosten", zahl: 253, mass: "euro" }], "2026-12-25"); a = merken(a, [i(5)], "2026-12-25"); expect(gestern(a, "machbarkeit")).toBe(null); expect(JSON.stringify(a)).not.toContain("253");
    a = merken(a, [i(3)], "2026-12-26"); expect(gestern(a, "machbarkeit")).toEqual({ zahl: 5, mass: "gefahr", tag: "2026-12-25" }); a = merken(a, [i(2)], "2026-12-26"); expect(gestern(a, "machbarkeit").zahl).toBe(5);
    expect(merken({ heute: "kaputt" }, [i(1)], "2026-12-26").war).toBe(null);
  });
});

describe("Alter und Stunden", () => { it("in Worten", () => { expect([0, 0.9, 12.7, 60, 125, 1440, 3000, NaN, -1].map(alterT)).toEqual(["gerade gelesen", "gerade gelesen", "vor 12 Min. gelesen", "vor 1 Std. gelesen", "vor 2 Std. gelesen", "vor 1 Tag gelesen", "vor 2 Tagen gelesen", "", ""]); expect([0, 45, 60, 1318].map(stdT)).toEqual(["0 Min.", "45 Min.", "1 Std.", "21 Std. 58 Min."]); }); });

describe("Eine Lage der Woche", () => {
  const s = (d, von = d) => ({ d, von, bn: "B" + d });
  it("eine offene Schicht steht nie unter „sicher“ oder „ohne Zusage“, und keine zählt doppelt", () => {
    const l = { rot: [s(1), s(9)], gelb: [s(2), s(3)], ok: [s(4), s(5), s(6)], n: 7 }, q = eineLage(l, [s(1), s(3), s(5), s(5), { d: -1 }]);
    expect([q.rot.map((x) => x.d), q.gelb.map((x) => x.d), q.ok.map((x) => x.d), q.n]).toEqual([[1, 3, 5, 9], [2], [4, 6], 7]); expect(l.rot.length).toBe(2);
    expect(eineLage({ ...l, ok: 3 }, [s(5)]).ok).toBe(2);
  });
  it("nichts Neues: dasselbe Objekt; ohne Lage bleibt es dabei", () => { const l = { rot: [s(1)], gelb: [], ok: 0, n: 1 }; expect(eineLage(l, [s(1)])).toBe(l); expect(eineLage(l, null)).toBe(l); expect(eineLage(null, [s(1)])).toBe(null); });
});

describe("diese Woche endet am Sonntag", () => {
  const x = (d, tag) => ({ d, bn: "Musterbau", tag, von: d, bis: d + 1 });
  it("die Schicht des nächsten Montags steht daneben, nicht in der Zahl ; ohne Sonntag bleibt alles", () => {
    const lage = { rot: [x(1, "2026-12-24"), x(2, "2026-12-28")], gelb: [x(3, "2026-12-25")], ok: [], n: 3 }, offen = [x(3, "2026-12-25"), x(9, "2026-12-29")];
    const l = eineLage(lage, offen, { sonntag: "2026-12-27" }); expect([l.rot.map((s) => s.d), l.gelb.length, l.n, l.spaeter.map((s) => s.d)]).toEqual([[1, 3], 0, 2, [2]]);
    expect(eineLage(lage, []).rot).toHaveLength(2);
  });
});
