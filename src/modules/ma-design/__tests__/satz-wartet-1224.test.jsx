// MA-3 · 24.12.2026 (J8 von MA-RECETTE) — neben « wartet auf Netz » sagte der Satz darunter « liegt beim Büro ». Erst wenn die Anfrage angekommen ist, steht, bei wem sie liegt.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const file = { ids: new Set() };
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), zeileWartet: (k, id, liste) => file.ids.has([k, liste || "", id].join("|")) }));
let antraege = [];
vi.mock("../../antraege/hooks.js", async (o) => ({ ...(await o()), useSonstigeAntraege: () => ({ antraege, laedt: false }) }));
const { default: MaAntragAktionen } = await import("../../abwesenheit/components/MaAntragAktionen.jsx");
const { default: MaSonstigeKurz } = await import("../../antraege/components/MaSonstigeKurz.jsx");
const HANDY = "Noch auf deinem Telefon. Geht raus, sobald du Netz hast.", heute = () => new Date().toISOString();
const BEHAUPTET = /beim Büro|wartet die Anfrage|Gemeldet|gemeldet\.|bestätigt|Noch keine Antwort/;
beforeEach(() => file.ids.clear());
describe("der Satz unter der Anfrage behauptet keine Ankunft, solange sie wartet", () => {
  it.each(["urlaub", "krank", "gespraech", "sonstiges"])("%s", (typ) => {
    const a = { id: "x1", typ, status: "eingereicht", erstellt: heute(), von: "2099-01-04" }, bild = () => renderToStaticMarkup(<MaAntragAktionen antrag={a} />);
    file.ids.add("state:antraege||x1"); expect(bild()).toContain(HANDY); expect(bild()).not.toMatch(BEHAUPTET);
    file.ids.clear(); expect(bild()).not.toContain(HANDY); expect(bild()).toMatch(BEHAUPTET);
  });
  it.each([["vorschuss", "beantragt"], ["tausch", "kollege"], ["tausch", "beantragt"]])("%s, %s", (typ, status) => {
    antraege = [{ id: "s1", typ, status, mitarbeiterId: "m1", maId: "m1", createdAt: heute(), schichtRef: { label: "Frühschicht" }, zielMitarbeiterId: "m2" }];
    const bild = () => renderToStaticMarkup(<MaSonstigeKurz me={{ id: "m1" }} mitarbeiter={[{ id: "m2", name: "Joris Fernbach" }]} onOeffnen={() => {}} />);
    file.ids.add("state:sonstige_antraege|antraege|s1"); expect(bild()).toContain(HANDY); expect(bild()).not.toMatch(BEHAUPTET);
    file.ids.clear(); expect(bild()).not.toContain(HANDY); expect(bild()).toMatch(BEHAUPTET);
  });
});
