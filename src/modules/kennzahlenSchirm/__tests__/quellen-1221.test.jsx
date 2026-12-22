// C2-NICHT-GELESEN P8a (22.12.2026, compte 2) — banc de fix:audit_kennzahlen_quellen_1221. Données INVENTÉES. TZ=UTC et Europe/Berlin.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { kennzahlenQuellen } from "../../audit/parcours.js";
import KennzahlenSchirm, { KennzahlenAnsicht } from "../KennzahlenSchirm.jsx";
import { AUDIT_KENNZAHLEN_QUELLEN as K, quellenAn, seiteMitQuellen, vorschlaegeAus } from "../quellen1221.jsx";

afterEach(() => { schalterLeserSetzen(null); vi.restoreAllMocks(); });
const JETZT = "2026-11-12T08:00:00.000Z";
const NKS = [{ id: "nk1", erfasstAm: "2026-11-01", massnahmen: [
  { id: "m1", frist: "2026-11-05" }, { id: "m2", frist: "2026-11-06", gemeldetAm: "2026-11-06T10:00:00Z" },
  { id: "m3", frist: "2026-11-20" }, { id: "m4", frist: "2026-11-02", zurueckgezogenAm: "2026-11-03T10:00:00Z" }, { id: "m5" }] }];
const U = { leseFehler: false, entscheidungAufschuebe: [{ id: "a", art: "vertagt", grund: "g1", bis: "2026-11-20" }, { id: "b", art: "abgelehnt", grund: "g2" },
  { id: "c", art: "vertagt", grund: "g3", zurueckgezogen: true }, { id: "d", art: "fremd" }, null] };
const k = (s, key) => s.kennzahlen.find((x) => x.schluessel === key);

describe("les deux sources", () => {
  it("Verzug : Maßnahmen échues non gemeldet, non retirées, avec Frist (règle de la QM-Übersicht) ; l'écran dit « nur Maßnahmen »", () => {
    const s = seiteMitQuellen({ nks: NKS, uebersicht: null, jetzt: JETZT });
    expect(k(s, "rueckstaende")).toMatchObject({ nichtGemessen: false, wert: 1, gesamt: kennzahlenQuellen({ nks: NKS }).rueckstaende.length });
    expect(renderToStaticMarkup(<KennzahlenAnsicht seite={s} />)).toContain("Grundgesamtheit: 4 · nur Maßnahmen aus Nichtkonformitäten");
  });
  it("Vorschläge : vertagt et abgelehnt non retirés ; angenommen, geändert : « keine Quelle », jamais 0", () => {
    const s = seiteMitQuellen({ nks: null, uebersicht: U, jetzt: JETZT });
    expect(k(s, "vorschlaege")).toMatchObject({ wert: 2, gesamt: 2, zusatz: "vertagt 1 · abgelehnt 1 · angenommen, geändert: keine Quelle" });
    expect(k(s, "rueckstaende").nichtGemessen).toBe(true);
  });
  it("lu et vide : 0 vrai ; refusé, en échec, en cours : « nicht gemessen », jamais 0", () => {
    const leer = seiteMitQuellen({ nks: [], uebersicht: { entscheidungAufschuebe: [], leseFehler: false }, jetzt: JETZT });
    expect(k(leer, "rueckstaende").wert).toBe(0); expect(k(leer, "vorschlaege").wert).toBe(0);
    for (const u of [null, undefined, {}, { leseFehler: true, entscheidungAufschuebe: [] }]) expect(vorschlaegeAus(u)).toBe(null);
    const nichts = seiteMitQuellen({ jetzt: JETZT });
    expect(nichts.kennzahlen.every((x) => x.nichtGemessen && x.wert === null && !x.zusatz)).toBe(true);
    expect(renderToStaticMarkup(<KennzahlenAnsicht seite={nichts} />)).not.toMatch(/data-wert="0"/);
  });
  it("les quatre autres restent « nicht gemessen » ; aucun motif ni id à l'écran", () => {
    const s = seiteMitQuellen({ nks: NKS, uebersicht: U, jetzt: JETZT });
    expect(s.kennzahlen.filter((x) => x.nichtGemessen).map((x) => x.schluessel)).toEqual(["ln_annahme", "vorlauf", "paket_dauer", "ergebnisse"]);
    expect(renderToStaticMarkup(<KennzahlenAnsicht seite={s} />)).not.toMatch(/\bg[123]\b|\bnk1\b/);
  });
});

describe("la clé", () => {
  const rendu = (karte) => {
    schalterLeserSetzen(() => karte);
    const lesen = vi.spyOn(koordinationRepository, "uebersicht").mockResolvedValue(U);
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(NK_QK, NKS); qc.setQueryData(["koordination", "kennzahlen1221", "chefin"], U);
    return { html: renderToStaticMarkup(<QueryClientProvider client={qc}><KennzahlenSchirm drole="chefin" an /></QueryClientProvider>), lesen, qc };
  };
  it("AUS (absente, « AN », « aus ») : l'écran d'hier à l'octet, la Koordination n'est pas lue", () => {
    const basis = rendu({});
    expect((basis.html.match(/Quelle nicht gelesen/g) || []).length).toBe(6);
    for (const w of ["AN", "aus", true]) { const x = rendu({ [K]: w }); expect(quellenAn()).toBe(false); expect(x.html).toBe(basis.html); }
    expect(basis.lesen).not.toHaveBeenCalled();
  });
  it("AN : six « Quelle nicht gelesen » deviennent quatre ; autre profil : rien", () => {
    const x = rendu({ [K]: "an" });
    expect((x.html.match(/Quelle nicht gelesen/g) || []).length).toBe(4);
    expect(x.html).toContain("vertagt 1 · abgelehnt 1");
    expect(renderToStaticMarkup(<KennzahlenSchirm drole="qm" an />)).toBe("");
  });
});
