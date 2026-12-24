// ============================================================
//  08.11.2026 · KOMM-10 — ordre de A (12:41Z) : toute entrée ⑨ de
//  audit-schirm-rendu doit avoir un banc NOURRI qui PEINT l'écran, et le
//  mutant `return null` (posé en tête du composant) doit le rendre ROUGE.
//
//  Cinq écrans MA dont les bancs cités ne peignaient pas le composant
//  lui-même (mutant EXIT 0) : MaFuerDich, FuerDichPlatz, MaGesendet,
//  HeuteHeld, SchichtFahrgemeinschaft. Ce banc les rend NOURRIS, sans
//  toucher leurs fichiers.
//
//  Le dépôt n'a pas de DOM : au rendu serveur, les effets ne tournent pas,
//  donc la lecture asynchrone (repo.fuerDich, sGet) ne revient jamais. Ici
//  `useState` reçoit l'état que la lecture aurait posé (file SAAT, dans
//  l'ordre des appels du composant) ; tout le reste de React est réel.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KEIN = Symbol("kein");
let SAAT = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const v = SAAT.length ? SAAT.shift() : KEIN;
    return R.useState(v === KEIN ? init : v);
  };
  return { ...R, useState, default: { ...R.default, useState } };
});
const SA = { checkins: [], laedt: false, checkinBuchen: async () => ({}) };
vi.mock("../../antraege/hooks.js", () => ({ useSonstigeAntraege: () => SA }));

const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const { fuerDichKarte } = await import("../../anforderungen/fuerDichAnsicht.js");
const { gesendetAnsicht } = await import("../../chat/gesendetAnsicht.js");
const MaFuerDich = (await import("../../anforderungen/components/MaFuerDich.jsx")).default;
const FuerDichPlatz = (await import("../../maHeute/components/FuerDichPlatz.jsx")).default;
const MaGesendet = (await import("../../chat/components/MaGesendet.jsx")).default;
const HeuteHeld = (await import("../../maHeute/components/HeuteHeld.jsx")).default;
const SchichtFahrgemeinschaft = (await import("../../maHeute/components/SchichtFahrgemeinschaft.jsx")).default;

beforeEach(() => { SAAT = []; SA.checkins = []; });

const ANSICHT = {
  offen: 1, erledigt: 0, ueberfaellig: 0,
  gruppen: [{ gruppe: "dringend", label: "Dringend", karten: [fuerDichKarte({
    id: "anf-1", typ: "kraftstoff", titel: "Tankbeleg hochladen", von_name: "Disposition Nord",
    details: { text: "Beleg vom Montag" }, faelligkeit: { etikett: "heute", gruppe: "dringend" }, fluss: "kraftstoff",
  })] }],
};
const TAUSCH = [{ id: "t-1", titel: "Tauschanfrage", von: "Erika Muster", schicht: "Di 07:00", grund: "Arzttermin" }];
// MaFuerDich : useState ×6 — tausch, sendet, ansicht, offen, haken, nachlauf
const fuerDichSaat = () => [TAUSCH, KEIN, ANSICHT];

describe("⑨ nourri · écrans MA peints (mutant `return null` = rouge)", () => {
  it("MaFuerDich peint « Für dich » avec la carte et le Tausch", () => {
    SAAT = fuerDichSaat();
    const html = renderToStaticMarkup(h(MaFuerDich, { repo: {}, tauschRepo: {} }));
    expect(html).toContain('data-anker="heute.fuer-dich"');
    expect(html).toContain('data-anker="fuer-dich-karte"');
    expect(html).toContain('data-anker="fuer-dich-tausch"');
    expect(html).toContain("Erika Muster");
    expect(html).toContain("Beleg vom Montag");
  });

  it("MaFuerDich en lecture seule ne peint rien (la garde reste)", () => {
    SAAT = fuerDichSaat();
    expect(renderToStaticMarkup(h(MaFuerDich, { repo: {}, tauschRepo: {}, nurLesen: true }))).toBe("");
  });

  it("FuerDichPlatz monte MaFuerDich et le peint", () => {
    SAAT = fuerDichSaat();
    const html = renderToStaticMarkup(h(FuerDichPlatz, { onZiel: () => {} }));
    expect(html).toContain('data-anker="heute.fuer-dich"');
    expect(html).toContain("Tankbeleg");
  });

  it("MaGesendet peint ses envois et leurs étapes", () => {
    SAAT = [gesendetAnsicht([
      { id: "a-1", typ: "urlaub", name: "Erika Muster", status: "genehmigt", von: "2026-11-20", bis: "2026-11-22", erstellt: "2026-11-05" },
      { id: "a-2", typ: "vorschuss", name: "Erika Muster", status: "pruefung", erstellt: "2026-11-06" },
    ], () => true)];
    const html = renderToStaticMarkup(h(MaGesendet, { name: "Erika Muster" }));
    expect(html).toContain('data-anker="team.gesendet"');
    expect((html.match(/data-anker="gesendet-karte"/g) || []).length).toBe(2);
    expect(html).toContain("Urlaubsantrag");
    expect(html).toContain("20.11. – 22.11.");
  });

  it("MaGesendet sans envoi dit « Noch nichts gesendet. »", () => {
    SAAT = [[]];
    expect(renderToStaticMarkup(h(MaGesendet, { name: "X" }))).toContain("Noch nichts gesendet.");
  });

  it("HeuteHeld peint la Schicht du jour, le check-in et les gestes", () => {
    const schicht = { ref: "KW46:1:1:ma-1", dd: "2026-11-10", von: "07:00", bis: "16:00", baustelle: "BS-014 Hafen",
      team: [{ name: "Jonas Beispiel", funktion: "150" }], sakra: "Jonas Beispiel" };
    const html = renderToStaticMarkup(h(HeuteHeld, { schicht, me: { id: "ma-1", name: "Erika Muster" }, jetzt: new Date("2026-11-10T06:30:00+01:00"),
      onFahrgemeinschaft: () => {}, onChat: () => {} }));
    expect(html).toContain('data-anker="heute.held"');
    expect(html).toContain('data-phase="vor"');
    expect(html).toContain("07:00 – 16:00");
    expect(html).toContain("BS-014 Hafen");
    expect(html).toContain("Jonas Beispiel (150)");
    expect(html).toContain('data-anker="heute.fahrgemeinschaft"');
    expect(html).toContain('data-anker="heute.schicht-chat"');
  });

  it("SchichtFahrgemeinschaft peint la voiture de la Schicht et ses gestes", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], [{
      id: "fg-1", datum: "2026-11-10", status: "Bestätigt", baustelle: "BS-014 Hafen", abfahrtZeit: "06:15",
      fahrer: { maId: "ma-2", name: "Jonas Beispiel" }, mitfahrer: [{ maId: "ma-1", name: "Erika Muster" }], empfangen: {}, absagen: {},
    }]);
    const html = renderToStaticMarkup(h(QueryClientProvider, { client: qc },
      h(SchichtFahrgemeinschaft, { me: { id: "ma-1" }, name: "Erika Muster", datum: "2026-11-10", baustelle: "BS-014 Hafen" })));
    expect(html).toContain('data-anker="ma-plan-fahrgemeinschaft"');
    expect(html).toContain('data-id="fg-1"');
    expect(html).toContain("Jonas Beispiel");
    expect(html).toContain("06:15");
    expect(html).toContain('data-anker="ma-plan-fg-komme"');
    expect(html).toContain('data-anker="ma-plan-fg-absage"');
  });
});
