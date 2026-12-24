// 24.12.2026 (ABNAHME-2) — Mitarbeiter-Verlauf : sans le taux, « 0,00 € » n'est pas un montant. Profil qui ne lit pas les taux : « nicht sichtbar » ;
// lecture tombée : « nicht gelesen » ; taux lu mais absent de la fiche : « ohne Satz » / « kein Satz » ; taux présent : les montants. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const welt = vi.hoisted(() => ({ fehler: false }));
vi.mock("../../lib/leseFehlerHook.js", async (o) => ({ ...(await o()), useLeseFehler: (q) => (welt.fehler && [].concat(q).includes("state:lohnsaetze") ? { key: "state:lohnsaetze" } : null) }));
const { VerlaufTab } = await import("../../modules/lohn/components/LohnBereich.jsx");
const { normSd, statusWirkung, ZUSCHLAG_DEF } = await import("../../lib/lohn.js");
const { saetzeLesbar } = await import("../../lib/lohnsaetze.js");

const h = new Date(), tag = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-02`, datum = new Date(`${tag}T12:00:00`);
const einsaetze = [{ id: "e1", maId: "m1", date: datum, tag: (datum.getDay() + 6) % 7, name: "Nora Falkenbach (erfunden)", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), funktion: "100 SI", baustelle: "Prüfstand (erfunden)" }];
const sd = (std) => normSd({ mitarbeiter: [{ id: "m1", name: "Nora Falkenbach (erfunden)" }], loehne: std ? { m1: { std } } : {}, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF } });
const zeigen = (drole, std) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(VerlaufTab, { einsaetze, sd: sd(std), konfig: { nurBestaetigt: false }, ist: {}, statusMap: null, toast: () => {}, suche: "", drole })));
beforeEach(() => { welt.fehler = false; });

describe("Mitarbeiter-Verlauf ohne Satz", () => {
  it("Teamleiter ohne das Recht auf Sätze : « nicht sichtbar », keine 0,00 €, die Stunden bleiben", () => {
    expect(saetzeLesbar("teamleiter")).toBe(false); const t = zeigen("teamleiter", 0);
    expect(t).toContain("nicht sichtbar"); expect(t).not.toMatch(/0,00\s*€/); expect(t).toMatch(/8:00|8,0/); expect(t).not.toContain("nicht gelesen");
  });
  it("die Sätze sind gefallen : « nicht gelesen » und ein Satz warum", () => {
    welt.fehler = true; const t = zeigen("lohn", 0); expect(t).toContain("nicht gelesen"); expect(t).toContain("lohn-verlauf-ungelesen"); expect(t).not.toMatch(/0,00\s*€/);
  });
  it("gelesen, aber nicht eingetragen : « ohne Satz » in der Zeile, « kein Satz » im Detail", () => {
    const t = zeigen("lohn", 0); expect(t).toContain("ohne Satz"); expect(t).toContain("kein Satz"); expect(t).not.toMatch(/0,00\s*€/); expect(t).not.toMatch(/nicht gelesen|nicht sichtbar/);
  });
  it("mit Satz : die Beträge stehen da, auch wenn eine andere Lesung fiel", () => {
    welt.fehler = true; const t = zeigen("lohn", 20); expect(t).toMatch(/160,00\s*€/); expect(t).not.toContain("nicht gelesen");
  });
});
