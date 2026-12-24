// A4 · achtzehn freie Fragen zu Fuhrpark, Kraftstoff und Material, die S1 am 24.12.2026 ohne Antwort fand. Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, id, text, mit, W } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js"; import { schriftlich } from "../../../gesprochen.js";

const soll = (drole, F, w) => { for (const [t, ziel, ...teile] of F) it(`${drole} · ${t}`, () => { const e = frag(drole, t, w ? w() : welt()); expect(id(e)).toBe(ziel); for (const x of teile) expect(text(e)).toContain(x); }); };
const teil = (name, aendern) => () => { const wert = structuredClone(welt().fragen[name].wert); aendern(wert); return mit(name, wert); };

describe("Fuhrpark", () => {
  soll("fuhrpark", [
    ["Wann war die letzte Inspektion von MU-ST 1?", "fz-f10", "MU-ST 1 (Sprinter): Zuletzt Wartung am 02.12.2026"],
    ["Welche Fahrzeuge sind gemietet?", "koo-f7", "führt die App nicht"], ["Wann muss der Mietwagen zurück?", "koo-f7", "wann es zurück muss"],
    ["Wie viele Autos haben wir?", "fz-f8", "Im Fuhrpark sind 4 Fahrzeuge.", "Werkstatt: 1"],
    ["Welche Autos stehen am Wochenende?", "fz-f1", "Wochenende (19.12.2026 und 20.12.2026): 1 Fahrzeug ist frei.", "Frei: MU-ST 2 (Caddy)"],
    ["Welches Auto wird kaum benutzt?", "fz-f6", "Am wenigsten vergeben in den letzten 28 Tagen: MU-ST 2 (Caddy), MU-ST 3 (Vito), an keinem Tag.", "MU-ST 1 (Sprinter): an 28 von 28 Tagen", "misst die App nicht"],
    ["Wie hoch ist der Verbrauch der Fahrzeuge?", "fz-f15", "erbrauch"], ["Wie hoch ist der Verbrauch vom Sprinter?", "fz-f15", "MU-ST 1 (Sprinter)"],
    // wie bisher
    ["Welche Autos stehen in der Werkstatt?", "fz-f8", "in der Werkstatt"], ["Wie viele Autos haben wir frei?", "fz-f1", "frei"],
  ]);
  soll("lnb", [["Wie viele Autos haben wir?", "fz-f8", "gehört nicht zu deinem Bereich"]]);
});
describe("Kraftstoff", () => {
  soll("kraftstoff", [["Wer wartet auf Geld?", "fuel-f1", "Auf eine genehmigte Auszahlung wartet niemand. 1 Tankanfrage ist noch nicht entschieden.", "Beträge nenne ich hier nicht."], ["Was wurde abgelehnt?", "fuel-f9", "Keine Tankanfrage ist abgelehnt."]]);
  soll("kraftstoff", [["Wer hat sein Geld noch nicht bekommen?", "fuel-f1", "1 Person wartet auf eine genehmigte Auszahlung", "Beispiel Ben: genehmigt, nicht ausgezahlt"]], teil("kraftstoff", (k) => { const a = k.anfragen.find((e) => e.id === "f2"); a.status = "angenommen"; a.transaktion = null; }));
  soll("kraftstoff", [["Wie viel kostet der Liter im Schnitt?", "fuel-f8", "im Schnitt 2,00 € je Liter, aus 1 Beleg"], ["Wie hoch ist der Spritpreis?", "fuel-f8", "im Schnitt 2,00 € je Liter"]], teil("kraftstoff", (k) => { k.anfragen.find((e) => e.id === "f3").liter = 10; }));
  it("aucun montant d'une personne", () => { for (const t of ["Wer wartet auf Geld?", "Was wurde abgelehnt?"]) expect(text(frag("kraftstoff", t))).not.toContain("€"); });
});
describe("Material", () => {
  soll("material", [
    ["Wer hat das Funkgerät?", "mat-f12", "GSM-R 7: nichts im Lager, 1 Stück draußen.", "bei Beispiel Ben"], ["Wie viele Funkgeräte sind im Lager?", "mat-f9", "nichts im Lager"],
    ["Wie viele Warnwesten haben wir?", "mat-f9", "Einen Artikel „Warnwesten“ gibt es im Lager nicht."], ["Wie viele Warnbaken haben wir?", "mat-f9", "20 Stück im Bestand, davon 14 Stück im Lager"],
    ["Was wurde bestellt?", "koo-f7", "Bestellungen für Material führt die App nicht."], ["Welche Prüfung läuft bald ab?", "koo-f7", "Prüfung von Geräten führt die App nicht"],
    ["Was kam diese Woche zurück?", "mat-f13", "Es ist keine Rückgabe gebucht."], ["Was fehlt für nächste Woche?", "mat-f3", "KW 52"], ["Welche Schicht braucht Material am Freitag?", "mat-f1", "Freitag, 18.12.2026"],
  ]);
  soll("material", [["Was kam diese Woche zurück?", "mat-f13", "1 Rückgabe ist gebucht.", "Warnbake, 2 Stück, Bahnhof Muster, 15.12.2026", "1 Rückgabe wartet noch auf die Prüfung"]], teil("material", (m) => {
    const r = (i, mehr) => ({ id: `r${i}`, typ: "rueckgabe", artikelId: "i1", menge: 2, baustelle: "Bahnhof Muster", ts: "2026-12-15T09:00:00Z", ...mehr });
    m.bewegungen.push(r(1), r(2, { storniert: true }), r(3, { quelle: "transfer" }), r(4, { ts: "2026-12-02T09:00:00Z" })); m.rueckgaben.push({ id: "p1", status: "pruefung", artikelId: "i1", menge: 1 });
  }));
  soll("chefin", [["Wer hat das Funkgerät?", "mat-f12", "GSM-R 7"]]);
  it("ce qui n'est pas un article n'en devient pas un ; chez un autre profil, la phrase reste la sienne", () => {
    for (const t of ["Wer hat das gemacht?", "Wer hat die Rückgabe gebucht?", "Wo ist die Baustelle?", "Wer hat das Auto?", "Wie viele Schichten haben wir?", "Wie viele Leute haben wir?", "Wer hat das Material?"]) expect([t, schriftlich(t, W, "material")]).not.toEqual([t, expect.stringContaining("mat-f12")]);
    for (const [d, t] of [["chefin", "Was wurde abgelehnt?"], ["chefin", "Was wurde bestellt?"], ["lohn", "Wer wartet auf Geld?"], ["teamleiter", "Was fehlt für nächste Woche?"]]) expect([d, t, schriftlich(t, W, d)]).not.toEqual([d, t, expect.stringMatching(/fuel-|mat-|koo-f7/)]);
  });
});
