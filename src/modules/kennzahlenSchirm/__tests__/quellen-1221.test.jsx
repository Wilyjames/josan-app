// C2-NICHT-GELESEN P8a (22.12.2026, compte 2) — banc de fix:audit_kennzahlen_quellen_1221. Données INVENTÉES. TZ=UTC et Europe/Berlin.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { kennzahlenQuellen } from "../../audit/parcours.js";
import KennzahlenSchirm, { KennzahlenAnsicht } from "../KennzahlenSchirm.jsx";
import { AUDIT_KENNZAHLEN_QUELLEN as K, quellenAn, seiteMitQuellen, vorschlaegeAus, lnDeckungAus, OHNE_QUELLE } from "../quellen1221.jsx";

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
  const LN = { "16.11-22.11.26|0|0": { st: "geprueft", pruefTs: "2026-11-20T09:00:00Z", ts: "2026-11-17T09:00:00Z", fileId: "f1" },   // lundi 16 → 20 : 4 jours
    "16.11-22.11.26|0|6": { st: "whatsapp", ts: "2026-11-24T09:00:00Z", fileId: "f2" },                                               // dimanche 22 → 24 : 2 jours
    "28.12-03.01.27|1|4": { st: "geprueft", pruefTs: "2027-01-05T09:00:00Z", fileId: "f3" },                                           // vendredi 01.01.2027 → 05 : 4 jours
    "16.11-22.11.26|1|1": { st: "geprueft", ts: "2026-11-18T09:00:00Z", fileId: "f4" },                                                 // accepté sans date : non mesuré
    "16.11-22.11.26|1|2": { st: "abgelehnt", pruefTs: "2026-11-19T09:00:00Z", fileId: "f5" }, "16.11-22.11.26|1|3": { st: "hochgeladen", ts: "2026-11-19T09:00:00Z", fileId: "f6" },
    "16.11-22.11.26|0|box": { bestaetigt: true }, fremd: { st: "geprueft" } };
  it("LN : du jour de la Schicht à l'acceptation ; accepté sans date, refusé, en attente : jamais 0 jour", () => {
    const d = lnDeckungAus(LN);
    expect(d.map((x) => x.festgestelltAm)).toEqual(["2026-11-16", "2026-11-22", "2027-01-01", "2026-11-17", "2026-11-18", "2026-11-19"]);
    expect(d.slice(4).every((x) => x.akzeptiertAm === null)).toBe(true);
    const z = k(seiteMitQuellen({ ln: LN, jetzt: JETZT }), "ln_annahme");
    expect(z).toMatchObject({ nichtGemessen: false, wert: 4, schlechtester: 4, gemessen: 3, gesamt: 6 });
    for (const x of [null, undefined, []]) expect(lnDeckungAus(x)).toBe(null);
    const leer = k(seiteMitQuellen({ ln: {}, jetzt: JETZT }), "ln_annahme");   // lu, aucun LN : pas de délai, pas de 0
    expect(leer.wert).toBe(null); expect(leer.gesamt).toBe(0);
  });
  it("sans source : « keine Quelle » et ce qu'il faudrait saisir ; non lu reste « Quelle nicht gelesen »", () => {
    const html = renderToStaticMarkup(<KennzahlenAnsicht seite={seiteMitQuellen({ jetzt: JETZT })} />);
    expect((html.match(/keine Quelle — zu erfassen wäre/g) || []).length).toBe(3);
    expect((html.match(/Quelle nicht gelesen/g) || []).length).toBe(4);   // LN, in Verzug, Vorschläge, Wirksamkeit : non lus
    expect(Object.keys(OHNE_QUELLE)).toEqual(["vorlauf", "paket_dauer", "ergebnisse"]);
  });
  it("les autres restent « nicht gemessen » ; aucun motif ni id à l'écran", () => {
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
    qc.setQueryData(NK_QK, NKS); qc.setQueryData(["koordination", "kennzahlen1221", "chefin"], U); qc.setQueryData(["ln", "kennzahlen1221"], {});
    return { html: renderToStaticMarkup(<QueryClientProvider client={qc}><KennzahlenSchirm drole="chefin" an /></QueryClientProvider>), lesen, qc };
  };
  it("AUS (absente, « AN », « aus ») : l'écran d'hier à l'octet, la Koordination n'est pas lue", () => {
    const basis = rendu({});
    expect((basis.html.match(/Quelle nicht gelesen/g) || []).length).toBe(6);
    for (const w of ["AN", "aus", true]) { const x = rendu({ [K]: w }); expect(quellenAn()).toBe(false); expect(x.html).toBe(basis.html); }
    expect(basis.lesen).not.toHaveBeenCalled();
  });
  it("AN : les six « Quelle nicht gelesen » disparaissent ; autre profil : rien", () => {
    const x = rendu({ [K]: "an" });
    expect(x.html).not.toContain("nicht gelesen"); expect((x.html.match(/keine Quelle — zu erfassen/g) || []).length).toBe(3);
    expect(x.html).toContain("vertagt 1 · abgelehnt 1");
    expect(renderToStaticMarkup(<KennzahlenSchirm drole="qm" an />)).toBe("");
  });
});
