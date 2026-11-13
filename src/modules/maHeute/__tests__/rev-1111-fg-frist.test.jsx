// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 6) — reste D1 de l'audit.
//  La ligne « Fahrgemeinschaft: Ich komme? » disait TOUJOURS « bis heute Abend » et comptait
//  « mit Frist heute » (Heute frei), même pour une voiture dans 5 jours.
//  Après : voiture d'aujourd'hui ou de demain → inchangé (la palette : lundi, voiture du mardi,
//  « bis heute Abend ») ; plus loin → « bis <veille> », hors du compte « mit Frist heute ».
// ============================================================
import { describe, it, expect, vi } from "vitest"; vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => k === "heute:fg_abgefahren_weg" && !!globalThis.__fgAbgefahren }));   // AUDIT2-1113 : l'interrupteur, AUS par défaut
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";
import { fristHeuteZahl } from "../logic.js"; import { ohneAbgefahrene } from "../fgAbgefahren.js";

const jetzt = new Date(2026, 10, 9, 9, 0);   // lundi 09.11
const fahrt = (datum) => [{ id: "f-" + datum, datum, status: "Bestätigt", fahrer: { name: "Max Probe", maId: "ma-2" }, abfahrtZeit: "06:15", mitfahrer: [{ name: "Erika Muster", maId: "ma-1" }] }];
function zeile(datum) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fahrt(datum));
  const aus = {};
  function Sonde() { aus.r = useHeuteAufgaben({ basis: [], me: { id: "ma-1", name: "Erika Muster" }, name: "Erika Muster", heute: [], jetzt, nurLesen: true }); return null; }
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  return aus.r.liste.find((z) => z.id === "fg");
}

describe("rev-maheute 6 · la Frist de « Ich komme? » suit la date de la voiture", () => {
  it("voiture de demain (palette) : « bis heute Abend », comptée « mit Frist heute »", () => {
    const z = zeile("2026-11-10");
    expect(z).toMatchObject({ due: "bis heute Abend", heute: true });
    expect(fristHeuteZahl({ aufgaben: [z], fuerDich: [], jetzt })).toBe(1);
  });
  it("voiture d'aujourd'hui partie (départ 06:15, vu à 09:00) : AUS inchangé ; EIN (heute:fg_abgefahren_weg) plus de « Ich komme? »", () => {   // AUDIT2-1113, OUI M1 08:10Z : épingle inversée sous EIN
    globalThis.__fgAbgefahren = false; expect(zeile("2026-11-09")).toMatchObject({ due: "bis heute Abend", heute: true }); globalThis.__fgAbgefahren = true; try { expect(zeile("2026-11-09")).toBeUndefined(); expect(zeile("2026-11-10")).toMatchObject({ due: "bis heute Abend", heute: true }); const f = (ab) => ({ datum: "2026-11-09", abfahrtZeit: ab }); expect(ohneAbgefahrene([f("06:15"), f("10:00"), { datum: "2026-11-09" }], jetzt, true).map((x) => x.abfahrtZeit)).toEqual(["10:00", undefined]); expect(ohneAbgefahrene([f("06:15")], jetzt, false)).toHaveLength(1); } finally { globalThis.__fgAbgefahren = false; }
  });
  it("voiture de samedi 14.11 : « bis Fr., 13.11. », pas « mit Frist heute »", () => {
    const z = zeile("2026-11-14");
    expect(z).toMatchObject({ due: "bis Fr., 13.11.", heute: false });
    expect(fristHeuteZahl({ aufgaben: [z], fuerDich: [], jetzt })).toBe(0);
  });
  it("fin de mois : voiture du 02.12 vue le 30.11 → « bis Di., 01.12. »", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
    qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fahrt("2026-12-02"));
    const aus = {};
    function Sonde() { aus.r = useHeuteAufgaben({ basis: [], me: { id: "ma-1" }, name: "Erika Muster", heute: [], jetzt: new Date(2026, 10, 30, 9), nurLesen: true }); return null; }
    renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
    expect(aus.r.liste.find((z) => z.id === "fg").due).toBe("bis Di., 01.12.");
  });
});
