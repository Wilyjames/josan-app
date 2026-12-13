// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 103 (6.T5), CÔTÉ MITARBEITER : après « Kann nicht mitfahren », le retour
//  à l'employé. La recomposition est au bureau (F5b) ; ici on prouve ce que le MA LIT :
//  ① la règle pure : son nouveau groupe ce jour-là (Mitfahrer ou Fahrer), jamais le groupe abandonné, jamais un autre jour ;
//  ② Heute (vraie SchichtFahrgemeinschaft), clé AN : « Neu organisiert: du fährst mit … » ; pas encore de groupe → la phrase d'avant ;
//  ③ clé AUS : la phrase d'avant, même quand un nouveau groupe existe ;
//  ④ l'Absage d'un collègue : groupe reconfirmé → « Gruppe neu organisiert », sinon la phrase d'avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SchichtFahrgemeinschaft from "../../modules/maHeute/components/SchichtFahrgemeinschaft.jsx";
import { neueFahrgemeinschaft, eigeneAbsageWeiterText, kollegenAbsageWeiterText } from "../../modules/fahrgemeinschaft/absageWeiter.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const BS = "BS-014 · Nordring · Gleis 3";
const ALT = { id: "fg-alt", datum: "2026-12-15", baustelle: BS, status: "Problem", abfahrtZeit: "06:15",
  fahrer: { name: "MA-14", maId: "ma-14" }, mitfahrer: [{ name: "MA-13", maId: "ma-13" }, { name: "MA-15", maId: "ma-15" }],
  absagen: { "ma-13": { ts: "2026-12-13T08:00:00Z", grund: "Termin", name: "MA-13" } } };
const NEU = { id: "fg-neu", datum: "2026-12-15", baustelle: BS, status: "Bestätigt", abfahrtZeit: "05:50",
  fahrer: { name: "MA-20", maId: "ma-20" }, mitfahrer: [{ name: "MA-13", maId: "ma-13" }] };
const ANDERER_TAG = { ...NEU, id: "fg-morgen", datum: "2026-12-16" };
const ICH = { maId: "ma-13", name: "MA-13" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const rend = (fg) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fg);
  return renderToStaticMarkup(<QueryClientProvider client={qc}><SchichtFahrgemeinschaft me={{ id: "ma-13" }} name="MA-13" datum="2026-12-15" baustelle={BS} /></QueryClientProvider>);
};

describe("Tableau C l. 103 · le retour au MA après son Absage", () => {
  it("① la règle : son nouveau groupe du même jour ; ni l'ancien, ni un autre jour, ni un groupe où il a aussi décliné", () => {
    expect(neueFahrgemeinschaft([ALT, NEU], ALT, ICH).fg.id).toBe("fg-neu");
    expect(eigeneAbsageWeiterText([ALT, NEU], ALT, ICH)).toBe("Neu organisiert: du fährst mit MA-20, Abfahrt 05:50.");
    expect(eigeneAbsageWeiterText([ALT, { ...NEU, fahrer: { name: "MA-13", maId: "ma-13" }, mitfahrer: [] }], ALT, ICH)).toBe("Neu organisiert: du fährst selbst, Abfahrt 05:50.");
    expect(neueFahrgemeinschaft([ALT], ALT, ICH)).toBe(null);
    expect(neueFahrgemeinschaft([ALT, ANDERER_TAG], ALT, ICH)).toBe(null);
    expect(neueFahrgemeinschaft([ALT, { ...NEU, absagen: { "ma-13": { grund: "x" } } }], ALT, ICH)).toBe(null);
    expect(neueFahrgemeinschaft([ALT, { ...NEU, status: "Beendet" }], ALT, ICH)).toBe(null);
    expect(neueFahrgemeinschaft(undefined, ALT, ICH)).toBe(null);
  });
  it("② Heute, clé AN : le nouveau groupe ; pas encore → « Die Einsatzleitung organisiert neu. »", () => {
    karte({ "ma:zwilling_einfach_1213": "an" });
    expect(rend([ALT, NEU])).toContain("Du hast abgesagt — Neu organisiert: du fährst mit MA-20, Abfahrt 05:50.");
    expect(rend([ALT])).toContain("Du hast abgesagt — Die Einsatzleitung organisiert neu.");
  });
  it("③ clé AUS : la phrase d'avant, même avec un nouveau groupe", () => {
    karte({});
    const h = rend([ALT, NEU]);
    expect(h).toContain("Du hast abgesagt — Die Einsatzleitung organisiert neu.");
    expect(h).not.toContain("Neu organisiert");
  });
  it("④ l'Absage d'un collègue : groupe reconfirmé → « Gruppe neu organisiert », sinon la phrase d'avant", () => {
    expect(kollegenAbsageWeiterText({ status: "Bestätigt" })).toBe("Gruppe neu organisiert; deine Zusage gilt weiter.");
    expect(kollegenAbsageWeiterText({ status: "Problem" }, "vorher")).toBe("vorher");
    expect(kollegenAbsageWeiterText(null)).toBe("Die Einsatzleitung organisiert neu.");
  });
});
