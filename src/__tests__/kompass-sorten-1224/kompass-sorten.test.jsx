// Z0 (24.12.2026) — le Kompass du Zahlen-Cockpit, une ligne par sorte. Noms inventés.
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { zeilenVon, faelleZahl } from "../../lib/entscheidungZeilen.js";
import { sortenVon, teileVon, VORN } from "../../lib/kompassSorten.js";
import KompassPremium from "../../modules/zwillingRegler/premium/KompassPremium.jsx";

const fall = (regel, i, text, mehr = {}) => ({ id: `${regel}:${i}`, regel, text, schwere: "orange", verantwortlichLabel: "Verwaltung", objekte: [], aktion: { view: "x", anker: null }, verantwortlichFehlt: false, fristFehlt: false, ...mehr });
const FAELLE = [
  fall("fahrzeug_tuev_laeuft_ab", 1, "TÜV eines Fahrzeugs läuft ab"), fall("fahrzeug_tuev_laeuft_ab", 2, "TÜV eines Fahrzeugs ist abgelaufen", { schwere: "rot" }),
  fall("bestand_niedrig", 1, "Bestand niedrig — nachbestellen", { schwere: "info" }), fall("bestand_niedrig", 2, "Bestand niedrig — nachbestellen", { schwere: "info", fristFehlt: true }),
  ...Array.from({ length: 9 }, (_, i) => fall("nachweis_laeuft_ab", i, "Nachweis läuft ab")),
  fall("ln_fehlt", 1, "LN fehlt"), fall("ln_fehlt", 2, "Frist heute: LN fehlt"), fall("kraftstoff_offen", 1, "Neue Tankanfrage", { anzahl: 2 }), fall("beleg_fehlt", 1, "Tankbeleg fehlt noch"), fall("abwesenheit_offen", 1, "Abwesenheit zu bearbeiten"),
  fall("ausfall", 1, "Schicht ohne Besetzung · 24.12.2026"), fall("ausfall", 2, "Schicht ohne Besetzung · 25.12.2026"),
  ...["2026-10-01", "2026-10-02", "2026-11-01", "2026-11-02"].map((tag, i) => fall("lohn_ist_abweichung", i, "Ist-Stunden", { tag, schwere: "info" })),
];
const s = sortenVon(zeilenVon(FAELLE));

describe("sortenVon", () => {
  it("aucun cas ne se perd, aucun n'est compté deux fois", () => {
    const ids = s.zeilen.flatMap((z) => (z.gruppe ? z.faelle : [z])).map((f) => f.id);
    expect([...ids].sort()).toEqual(FAELLE.map((f) => f.id).sort());
    expect(s.zeilen.reduce((n, z) => n + (z.gruppe ? z.anzahl : z.anzahl || 1), 0)).toBe(faelleZahl(FAELLE));
  });
  it("l'ordre : les jours sans équipe, les quatre sortes du 22.12., puis la plus urgente", () => {
    expect(s.zeilen.map((z) => z.regel)).toEqual(["ausfall", "ausfall", "abwesenheit_offen", "beleg_fehlt", "kraftstoff_offen", "ln_fehlt", "fahrzeug_tuev_laeuft_ab", "nachweis_laeuft_ab", "bestand_niedrig", "lohn_ist_abweichung"]);
    expect(s.sorten).toBe(9);
  });
  it("le nom d'une sorte n'adoucit pas son cas le plus urgent", () => {
    const tuev = s.zeilen.find((z) => z.regel === "fahrzeug_tuev_laeuft_ab"), ln = s.zeilen.find((z) => z.regel === "ln_fehlt"), best = s.zeilen.find((z) => z.regel === "bestand_niedrig");
    expect([tuev.schwere, tuev.dringend]).toEqual(["rot", "TÜV eines Fahrzeugs ist abgelaufen"]);
    expect(ln.text).toBe("LN fehlt"); expect(best).toMatchObject({ text: "Bestand niedrig — nachbestellen", dringend: null, fristFehlt: true, anzahl: 2 });
  });
  it("rien lu : rien", () => { expect(sortenVon(null)).toEqual({ zeilen: [], sorten: 0 }); });
});

describe("teileVon", () => {
  it("vorn, was am 22.12. da stand ; der Rest in einer Zeile, jeder Fall genau einmal", () => {
    const x = teileVon(s.zeilen), ids = [...x.vorn, ...x.weitere].flatMap((z) => (z.gruppe ? z.faelle : [z])).map((f) => f.id);
    expect(x.vorn.every((z) => VORN.includes(z.regel))).toBe(true); expect([...ids].sort()).toEqual(FAELLE.map((f) => f.id).sort());
    expect([x.sorten, x.faelle, x.dringend]).toEqual([4, 17, 1]);
  });
  it("nichts vorn : die weiteren bleiben offen", () => { const nur = s.zeilen.filter((z) => !VORN.includes(z.regel)); expect(teileVon(nur)).toMatchObject({ vorn: nur, weitere: [] }); });
});

describe("KompassPremium", () => {
  const K = { gelesen: true, aufgaben: FAELLE, vertagt: [], stumm: [], lohnMinuten: null };
  const text = (p) => renderToStaticMarkup(createElement(KompassPremium, { kompass: K, onGehZu: () => {}, ...p })).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  it("avec `sorten` : « 9 Sorten · 25 Fälle » ; sans : les lignes communes, comme partout", () => {
    expect(text({ sorten: true })).toMatch(/9 Sorten · 25 Fälle/);
    expect(text({})).toMatch(/14 Zeilen · 25 Fälle/); expect(text({})).not.toContain("Sorten");
    expect(text({ sorten: true })).toContain("4 weitere Sorten · 17 Fälle · 1 dringend"); expect(text({ sorten: true })).not.toContain("Bestand niedrig");
  });
});
