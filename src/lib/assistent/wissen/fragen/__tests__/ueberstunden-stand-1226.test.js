// A6 · 26.12.2026 — « Überstunden, Stand jetzt ? » : der laufende Monat ; ohne « jetzt » sagt der erste Satz, dass er noch nicht dabei ist. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen, lohnGeldMonate } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster"], personen: ["Max Muster", "Beispiel Ben"] };
const azk = (mk, x = {}) => ({ mk, zukunft: [], stand: null, zeilen: [{ maId: "m1", name: "Max Muster", soll: 160, ist: 96, defizit: 64, vor: 12, nach: 12, aufbau: 0, abbau: 0, ausgezahlt: 0, einbehalten: 0, ...x }] });
/** Jede Quelle antwortet für den Monat, nach dem sie gefragt wird. */
const w = (x) => { const v = welt(), g = v.fragen.lohnGeld; return { ...v, fragen: new Proxy(v.fragen, { get: (t, k) => { const [n, mk] = String(k).split("|"); return n === "lohnAzk" ? { ...g, wert: azk(mk, x) } : n === "lohnGeld" ? { ...g, wert: { ...g.wert, mk, jetzt: { ...g.wert.jetzt, zeilen: g.wert.jetzt.zeilen.map((z) => ({ uezStd: 0, ...z })) } } } : t[k]; } }) }; };
const frag = (t, x) => { const e = fragenStellen(schriftlich(t, W, "chefin"), { drole: "chefin", person: { name: "Muster Chefin" } }, w(x), { roh: t }); return [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text)].join("\n"); };

describe("Überstunden : bis wann der Stand geht", () => {
  it("« Stand jetzt » : der laufende Monat, nie ein Minus für Tage, die noch kommen", () => {
    for (const t of ["max muster überstd stand jetzt?", "Wie viele Überstunden hat Max Muster aktuell?", "Was steht gerade auf dem Stundenkonto von Max Muster?", "stundenkonto max muster heute"]) {
      const a = frag(t); expect(a, t).toMatch(/^Dezember 2026, Stand heute:/); expect(a, t).toContain("12"); expect(a, t).toContain("aus Dezember 2026 ist noch nichts gebucht"); expect(a, t).toMatch(/Bis heute gearbeitet 96.*Soll im ganzen Monat 160/); expect(a, t).not.toContain("unter dem Soll");
    }
    expect(frag("max muster überstd stand jetzt?", { nach: 15, aufbau: 3 })).not.toContain("noch nichts gebucht");
  });
  it("ohne « jetzt » : der letzte fertige Monat, und der erste Satz sagt es", () => { for (const t of ["Wie viele Überstunden hat Max Muster?", "Was steht auf dem Stundenkonto von Max Muster?"]) expect(frag(t).split("\n")[0], t).toMatch(/^November 2026 \(Dezember 2026 ist noch nicht dabei\):/); });
  it("ein genannter Monat : genau der", () => { const a = frag("Wie viele Überstunden hat Max Muster im November?"); expect(a).toMatch(/^November 2026:/); });
  it("nur für Stunden : « jetzt » ändert den Monat der Beträge nicht", () => { const z = { heute: "2026-12-16", genannt: null }; expect(lohnGeldMonate({ zeit: z, text: "Was verdient Max Muster jetzt?" }).mk).toBe("2026-11"); expect(lohnGeldMonate({ zeit: z, text: "überstunden stand jetzt" }).mk).toBe("2026-12"); });
});
