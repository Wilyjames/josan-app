// MA-3 24.12 (S8, S9) — Tank : vor der Antwort und ohne Antwort nie « 0,00 € », « Kein offener Betrag », « noch nichts ausgezahlt ».
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { _leseFehlerVergessen, leseFehlerMelden } from "../../../lib/leseFehler.js";
const stand = vi.hoisted(() => ({ kf: {} }));
vi.mock("../../kraftstoff/hooks.js", async (o) => ({ ...(await o()), useKraftstoff: () => stand.kf }));
import { queryClient } from "../../../data/queryClient.js";
import TankMa from "../TankMa.jsx";
import { meineWocheKacheln } from "../../kraftstoff/meineWoche.js";

const leer = { anfragen: [], bewegungen: [], saldo: 0, chats: [], lohnabzuege: [] };
const zeig = (kf) => { stand.kf = { ...leer, ...kf }; return renderToStaticMarkup(<QueryClientProvider client={queryClient}><TankMa me={{ id: "m1", name: "Elif Übungsberg" }} name="Elif Übungsberg" sd={{}} /></QueryClientProvider>).replace(/<[^>]+>/g, "|"); };
const FALSCH = /0,00|Kein offener Betrag|noch keine Buchung|noch nichts ausgezahlt/;
beforeEach(() => _leseFehlerVergessen()); afterEach(() => _leseFehlerVergessen());

describe("Tank, solange nichts gelesen ist", () => {
  it("die Antwort ist unterwegs : « Wird geladen … »", () => { const t = zeig({ laedt: true, gelesen: false }); expect(t).not.toMatch(FALSCH); expect(t).toContain("Wird geladen …"); });
  it("die Lesung ist gefallen : keine Null", () => { leseFehlerMelden("state:fuelreq", new Error("503")); expect(zeig({ laedt: false, gefallen: true, gelesen: false })).not.toMatch(FALSCH); });
  it("nur die Buchungen fehlen : die Anfragen bleiben, das Konto sagt es", () => { const t = zeig({ laedt: false, gefallen: true, gelesen: true, anfragen: [{ id: "a", status: "eingereicht", nummer: "KA-1" }] }); expect(t).not.toMatch(/Kein offener Betrag|noch keine Buchung/); expect(t).toContain("Dein Konto konnte gerade nicht geladen werden."); });
  it("gelesen und leer : wie bisher", () => { expect(zeig({ laedt: false, gelesen: true })).toMatch(/Kein offener Betrag/); });
  it("Meine Woche : ungewiss → « – » und « nicht gelesen » ; ein gelesener Betrag bleibt", () => {
    const z = { schaetzung: { fahrten: 1, km: 40, eur: 5, vollstaendig: true, offen: 0 }, ausgezahlt: 0, ohneAuto: 0, ausserhalb: { summe: 0 }, rest: 0, restOhneBeleg: [] };
    const k = (x, o) => meineWocheKacheln(x, o).filter((c) => c.key !== "schaetz").map((c) => c.wert + " " + c.sub).join(" | ");
    expect(k(z)).toMatch(/noch nichts ausgezahlt/); expect(k(z, { ungewiss: true })).not.toMatch(FALSCH); expect(k(z, { ungewiss: true })).toContain("– nicht gelesen");
    expect(k({ ...z, ausgezahlt: 12 }, { ungewiss: true })).toMatch(/12,00\s€ ausgezahlt/);
  });
});
